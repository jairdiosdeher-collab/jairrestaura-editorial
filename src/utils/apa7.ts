import { Book, ResearchSource } from '../types/editorial';

export function formatAuthorsAPA7(authors: string[]): string {
  const clean = authors.map((a) => a.trim()).filter(Boolean);
  if (clean.length === 0) return 'Autor institucional o sin especificar';
  if (clean.length === 1) return clean[0];
  if (clean.length === 2) return `${clean[0]} y ${clean[1]}`;
  if (clean.length <= 20) {
    return `${clean.slice(0, -1).join(', ')} y ${clean[clean.length - 1]}`;
  }
  return `${clean.slice(0, 19).join(', ')} ... ${clean[clean.length - 1]}`;
}

export function formatSourceAPA7(source: ResearchSource): string {
  const authorStr = formatAuthorsAPA7(source.authors);
  const yearStr = source.year ? `(${source.year})` : '(s. f.)';
  const title = source.title.trim().replace(/\.$/, '');
  const publisher = source.journalOrPublisher.trim().replace(/\.$/, '');

  let base = `${authorStr} ${yearStr}. ${title}.`;

  if (source.sourceType === 'articulo') {
    const vol = source.volumeIssue ? `, ${source.volumeIssue}` : '';
    const pages = source.pages ? `, ${source.pages}` : '';
    base = `${authorStr} ${yearStr}. ${title}. ${publisher}${vol}${pages}.`;
  } else if (source.sourceType === 'capitulo') {
    const pages = source.pages ? ` (pp. ${source.pages})` : '';
    base = `${authorStr} ${yearStr}. ${title}. En ${publisher}${pages}.`;
  } else if (source.sourceType === 'manual' || source.sourceType === 'libro') {
    base = `${authorStr} ${yearStr}. ${title}. ${publisher}.`;
  } else if (source.sourceType === 'web') {
    base = `${authorStr} ${yearStr}. ${title}. ${publisher}.`;
  }

  if (source.doi && source.doi.trim()) {
    const cleanDoi = source.doi.trim().startsWith('http')
      ? source.doi.trim()
      : `https://doi.org/${source.doi.trim()}`;
    return `${base} ${cleanDoi}`;
  }

  if (source.url && source.url.trim()) {
    return `${base} ${source.url.trim()}`;
  }

  return base;
}

export function countWordsInText(text: string): number {
  if (!text || !text.trim()) return 0;
  return text.trim().split(/\s+/).length;
}

export function countBookWords(book: Book): number {
  let total = 0;
  total += countWordsInText(book.frontMatter.dedication);
  total += countWordsInText(book.frontMatter.prologue);
  total += countWordsInText(book.frontMatter.introduction);
  total += countWordsInText(book.frontMatter.authorBiography);
  for (const ch of book.chapters) {
    total += countWordsInText(ch.title);
    total += countWordsInText(ch.content);
    for (const sub of ch.subchapters) {
      total += countWordsInText(sub.title);
      total += countWordsInText(sub.content);
    }
    for (const q of ch.reflectionQuestions) {
      total += countWordsInText(q);
    }
  }
  return total;
}

export function estimateBookPages(book: Book): number {
  const words = countBookWords(book);
  const frontAndBack = 8; // portada, legal, dedicatoria, índice, bibliografía, bio
  const bodyPages = Math.max(1, Math.ceil(words / 275));
  return frontAndBack + bodyPages;
}

export function getBookStatusLabel(status: Book['status']): string {
  switch (status) {
    case 'pendiente':
      return 'Proyecto pendiente';
    case 'en_elaboracion':
      return 'En elaboración';
    case 'revision':
      return 'En revisión editorial';
    case 'terminado':
      return 'Terminado';
    case 'publicado':
      return 'Publicado en biblioteca';
  }
}

export function getEpistemicLabel(type: ResearchSource['epistemicType']): string {
  switch (type) {
    case 'evidencia_cientifica':
      return 'Evidencia científica';
    case 'hipotesis':
      return 'Hipótesis teórica';
    case 'interpretacion':
      return 'Interpretación clínica / filosófica';
    case 'reflexion_personal':
      return 'Reflexión personal';
  }
}
