interface SearchWorkResult {
  id: string;
  title: string;
  authors: string[];
  year: number | null;
  journalOrPublisher: string;
  doi: string;
  url: string;
  abstract: string;
  provider: 'OpenAlex' | 'Crossref';
  citationCount?: number;
}

function decodeOpenAlexAbstract(invertedIndex: Record<string, number[]> | null | undefined): string {
  if (!invertedIndex) return '';
  const words: Array<{ pos: number; word: string }> = [];
  for (const [word, positions] of Object.entries(invertedIndex)) {
    for (const pos of positions) words.push({ pos, word });
  }
  words.sort((a, b) => a.pos - b.pos);
  return words.map((w) => w.word).join(' ').slice(0, 650);
}

export default async function handler(req: any, res: any) {
  const query = String(req.query?.q || '').trim();
  const provider = String(req.query?.provider || 'openalex').toLowerCase();

  if (!query || query.length < 2) {
    return res.status(400).json({ error: 'Ingresa un término de búsqueda académica válido.' });
  }

  try {
    const results: SearchWorkResult[] = [];

    if (provider === 'crossref') {
      const url = `https://api.crossref.org/works?query=${encodeURIComponent(query)}&rows=12&select=DOI,title,author,published-print,published-online,container-title,publisher,URL,abstract`;
      const response = await fetch(url, {
        headers: { 'User-Agent': 'JAIRRESTAURA-EDITORIAL/1.0' },
      });
      if (!response.ok) throw new Error(`Crossref respondió con estado ${response.status}`);
      const data = await response.json();
      for (const item of data?.message?.items || []) {
        const authors = Array.isArray(item.author)
          ? item.author.map((a: any) => a.family ? `${a.family}${a.given ? `, ${a.given.charAt(0)}.` : ''}` : '').filter(Boolean)
          : [];
        const dateParts = item['published-print']?.['date-parts']?.[0] || item['published-online']?.['date-parts']?.[0] || [];
        const year = typeof dateParts[0] === 'number' ? dateParts[0] : null;
        const rawAbstract = typeof item.abstract === 'string'
          ? item.abstract.replace(/<[^>]+>/g, ' ').replace(/\\s+/g, ' ').trim().slice(0, 650)
          : '';
        results.push({
          id: item.DOI || item.URL || String(results.length),
          title: Array.isArray(item.title) && item.title[0] ? item.title[0] : 'Documento sin título',
          authors, year,
          journalOrPublisher: (Array.isArray(item['container-title']) && item['container-title'][0]) || item.publisher || 'Fuente académica',
          doi: item.DOI ? `https://doi.org/${item.DOI}` : '',
          url: item.URL || (item.DOI ? `https://doi.org/${item.DOI}` : ''),
          abstract: rawAbstract,
          provider: 'Crossref',
        });
      }
    } else {
      const url = `https://api.openalex.org/works?search=${encodeURIComponent(query)}&per-page=12&sort=relevance_score:desc`;
      const response = await fetch(url, { headers: { 'User-Agent': 'JAIRRESTAURA-EDITORIAL/1.0' } });
      if (!response.ok) throw new Error(`OpenAlex respondió con estado ${response.status}`);
      const data = await response.json();
      for (const item of data?.results || []) {
        const authors = Array.isArray(item.authorships)
          ? item.authorships.map((a: any) => a.author?.display_name || '').filter(Boolean)
          : [];
        const sourceName = item.primary_location?.source?.display_name || item.host_venue?.display_name || 'Publicación científica indexada';
        results.push({
          id: item.id || item.doi || String(results.length),
          title: item.display_name || item.title || 'Documento sin título',
          authors,
          year: typeof item.publication_year === 'number' ? item.publication_year : null,
          journalOrPublisher: sourceName,
          doi: item.doi || '',
          url: item.doi || item.id || '',
          abstract: decodeOpenAlexAbstract(item.abstract_inverted_index),
          provider: 'OpenAlex',
          citationCount: typeof item.cited_by_count === 'number' ? item.cited_by_count : undefined,
        });
      }
    }
    return res.status(200).json({ query, provider, results });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al consultar la base bibliográfica';
    return res.status(502).json({ error: message });
  }
}
