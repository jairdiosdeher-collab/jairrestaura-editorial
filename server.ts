import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '4mb' }));

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

// Health check for verifying connectivity & optional server capabilities
app.get('/api/health', (_req, res) => {
  const apiKey = process.env.GEMINI_API_KEY;
  const aiConfigured = Boolean(apiKey && apiKey !== 'MY_GEMINI_API_KEY');
  res.json({
    ok: true,
    aiConfigured,
    researchSearchAvailable: true,
    timestamp: new Date().toISOString(),
  });
});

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
    for (const pos of positions) {
      words.push({ pos, word });
    }
  }
  words.sort((a, b) => a.pos - b.pos);
  return words.map((w) => w.word).join(' ').slice(0, 650);
}

// Real scientific literature search proxy (OpenAlex + Crossref — never fabricated)
app.get('/api/research/search', async (req, res) => {
  const query = String(req.query.q || '').trim();
  const provider = String(req.query.provider || 'openalex').toLowerCase();

  if (!query || query.length < 2) {
    return res.status(400).json({ error: 'Ingresa un término de búsqueda académica válido.' });
  }

  try {
    const results: SearchWorkResult[] = [];

    if (provider === 'crossref') {
      const url = `https://api.crossref.org/works?query=${encodeURIComponent(query)}&rows=12&select=DOI,title,author,published-print,published-online,container-title,publisher,URL,abstract`;
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'JairrestauraEditorial/1.0 (mailto:editorial@jairrestaura.org)',
        },
      });
      if (!response.ok) {
        throw new Error(`Crossref respondió con estado ${response.status}`);
      }
      const data = await response.json();
      const items = data?.message?.items || [];
      for (const item of items) {
        const authors = Array.isArray(item.author)
          ? item.author
              .map((a: { family?: string; given?: string }) =>
                a.family ? `${a.family}${a.given ? `, ${a.given.charAt(0)}.` : ''}` : ''
              )
              .filter(Boolean)
          : [];
        const dateParts =
          item['published-print']?.['date-parts']?.[0] ||
          item['published-online']?.['date-parts']?.[0] ||
          [];
        const year = typeof dateParts[0] === 'number' ? dateParts[0] : null;
        const rawAbstract = typeof item.abstract === 'string'
          ? item.abstract.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 650)
          : '';

        results.push({
          id: item.DOI || item.URL || String(Math.random()),
          title: Array.isArray(item.title) && item.title[0] ? item.title[0] : 'Documento sin título',
          authors,
          year,
          journalOrPublisher:
            (Array.isArray(item['container-title']) && item['container-title'][0]) ||
            item.publisher ||
            'Fuente académica',
          doi: item.DOI ? `https://doi.org/${item.DOI}` : '',
          url: item.URL || (item.DOI ? `https://doi.org/${item.DOI}` : ''),
          abstract: rawAbstract,
          provider: 'Crossref',
        });
      }
    } else {
      const url = `https://api.openalex.org/works?search=${encodeURIComponent(query)}&per-page=12&sort=relevance_score:desc`;
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'JairrestauraEditorial/1.0',
        },
      });
      if (!response.ok) {
        throw new Error(`OpenAlex respondió con estado ${response.status}`);
      }
      const data = await response.json();
      const items = data?.results || [];
      for (const item of items) {
        const authors = Array.isArray(item.authorships)
          ? item.authorships
              .map((a: { author?: { display_name?: string } }) => a.author?.display_name || '')
              .filter(Boolean)
          : [];
        const sourceName =
          item.primary_location?.source?.display_name ||
          item.host_venue?.display_name ||
          'Publicación científica indexada';

        results.push({
          id: item.id || item.doi || String(Math.random()),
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

    return res.json({ query, provider, results });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al consultar la base bibliográfica';
    return res.status(502).json({ error: message });
  }
});

// Server-side Gemini Editorial Assistant using @google/genai Interactions API
app.post('/api/ai/editorial', async (req, res) => {
  const ai = getGeminiClient();
  if (!ai) {
    return res.status(503).json({
      error:
        'El asistente de escritura con IA no tiene configurada una clave GEMINI_API_KEY en el servidor. Puedes continuar trabajando localmente con todas las funciones editoriales sin conexión.',
    });
  }

  const {
    task,
    bookTitle,
    editorialLine,
    chapterTitle,
    currentText,
    instructions,
    sourcesSummary,
  } = req.body ?? {};

  if (!task || typeof task !== 'string') {
    return res.status(400).json({ error: 'Debes seleccionar una acción editorial para el asistente.' });
  }

  const systemInstruction = `Eres el asistente editorial académico de JAIRRESTAURA EDITORIAL (Biblioteca de Psicología, Filosofía y Restauración Humana), dirigida por el Pastor Psicólogo Jair Hernández.
Lema: «Leer, comprender y transformar la experiencia humana».

REGLAS ÉTICAS Y CIENTÍFICAS ESTRICTAS:
1. Escribe siempre en español académico claro, sobrio, cálido, respetuoso de la dignidad humana y riguroso.
2. NUNCA inventes autores, estudios, porcentajes estadísticos, publicaciones, DOI ni ISBN. Si mencionas conceptos clínicos o teóricos sin fuente verificada adjunta, indica explícitamente "[Verificar fuente bibliográfica]" para que el editor humano valide.
3. Cuando el tema sea el autismo o neurodiversidad: no presentes el autismo como una enfermedad que deba curarse, ni redactes ejercicios de autoevaluación como diagnóstico clínico.
4. Cuando propongas casos clínicos ilustrativos, decláralos explícitamente como casos ficticios pedagógicos compuestos, sin datos reales de pacientes.
5. Diferencia con claridad entre evidencia científica establecida, hipótesis teóricas, interpretación clínica/filosófica y reflexión pastoral o humana.
6. No presentes tu respuesta como investigación clínica validada; eres un asistente de redacción y estructuración editorial.`;

  const promptParts = [
    `Acción solicitada: ${task}`,
    bookTitle ? `Obra editorial: ${bookTitle}` : '',
    editorialLine ? `Línea editorial: ${editorialLine}` : '',
    chapterTitle ? `Capítulo o sección: ${chapterTitle}` : '',
    sourcesSummary ? `Fuentes verificadas aportadas por el editor:\n${sourcesSummary}` : '',
    currentText ? `Texto actual de trabajo:\n"""\n${String(currentText).slice(0, 12000)}\n"""` : '',
    instructions ? `Indicaciones específicas del autor/editor:\n${instructions}` : '',
  ]
    .filter(Boolean)
    .join('\n\n');

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      system_instruction: systemInstruction,
      input: promptParts,
      store: false,
    });

    const outputText = interaction.output_text?.trim();
    if (!outputText) {
      return res.status(502).json({
        error: 'El asistente no devolvió texto generado. Intenta reformular las indicaciones.',
      });
    }

    return res.json({
      text: outputText,
      model: 'gemini-4-hydrogen',
      disclaimer:
        'Borrador asistido por IA: requiere revisión científica, verificación bibliográfica APA 7 y criterio editorial del autor antes de publicarse.',
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al comunicarse con el asistente de IA.';
    return res.status(502).json({ error: message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`JAIRRESTAURA EDITORIAL activo en http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Error al iniciar el servidor:', err);
  process.exit(1);
});
