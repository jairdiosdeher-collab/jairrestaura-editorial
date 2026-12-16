import { jsPDF } from 'jspdf';
import {
  Book,
  ConceptResource,
  EditorialSettings,
  ResearchSource,
} from '../types/editorial';
import { formatSourceAPA7 } from '../utils/apa7';

export type PdfPageSizeKey = 'letter' | 'a4' | 'editorial_6x9' | 'half_letter';

export interface PdfGenerationOptions {
  pageSize: PdfPageSizeKey;
  fontSizePt: number;
  lineHeightFactor: number;
  includeHeadersFooters: boolean;
  includeCoverImage: boolean;
  includeReflectionBoxes: boolean;
  includeBibliography: boolean;
  includeAuthorBio: boolean;
}

export interface PdfGenerationResult {
  blob: Blob;
  filename: string;
  pageCount: number;
  tocEntries: Array<{ label: string; page: number; level: 'part' | 'chapter' | 'section' }>;
}

const PAGE_DIMENSIONS: Record<PdfPageSizeKey, [number, number]> = {
  letter: [215.9, 279.4],
  a4: [210, 297],
  editorial_6x9: [152.4, 228.6],
  half_letter: [139.7, 215.9],
};

async function loadImageAsDataUrl(url: string): Promise<string | null> {
  if (!url) return null;
  if (url.startsWith('data:image/')) return url;
  try {
    const response = await fetch(url);
    if (!response.ok) return null;
    const blob = await response.blob();
    return await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () =>
        resolve(typeof reader.result === 'string' ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

export async function generateBookPdf(
  book: Book,
  sources: ResearchSource[],
  resources: ConceptResource[],
  settings: EditorialSettings,
  options: PdfGenerationOptions
): Promise<PdfGenerationResult> {
  const [pageW, pageH] = PAGE_DIMENSIONS[options.pageSize];
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: [pageW, pageH],
    compress: true,
  });

  const marginX = pageW < 160 ? 18 : 24;
  const marginTop = 24;
  const marginBottom = 22;
  const contentW = pageW - marginX * 2;
  const lineH = (options.fontSizePt * 0.352778) * options.lineHeightFactor;

  const NAVY: [number, number, number] = [15, 33, 62];
  const GOLD: [number, number, number] = [166, 132, 56];
  const INK: [number, number, number] = [28, 32, 39];
  const MUTED: [number, number, number] = [92, 99, 112];

  const tocEntries: Array<{
    label: string;
    page: number;
    level: 'part' | 'chapter' | 'section';
  }> = [];

  // 1. PORTADA
  doc.setFillColor(...NAVY);
  doc.rect(0, 0, pageW, pageH, 'F');

  if (options.includeCoverImage && book.coverImage) {
    const coverData = await loadImageAsDataUrl(book.coverImage);
    if (coverData) {
      try {
        doc.addImage(coverData, 'JPEG', 0, 0, pageW, pageH);
        // Dark translucent readability band using solid navy header/footer blocks
        doc.setFillColor(12, 26, 48);
        doc.rect(0, 0, pageW, 38, 'F');
        doc.rect(0, pageH * 0.34, pageW, pageH * 0.36, 'F');
        doc.rect(0, pageH - 36, pageW, 36, 'F');
      } catch {
        // Fallback to pure typographic navy cover
      }
    }
  }

  // Gold editorial border frame on cover
  doc.setDrawColor(...GOLD);
  doc.setLineWidth(0.6);
  doc.rect(12, 12, pageW - 24, pageH - 24);

  doc.setTextColor(218, 193, 124);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text(settings.editorialName.toUpperCase(), pageW / 2, 26, { align: 'center' });

  doc.setTextColor(255, 255, 255);
  doc.setFont('times', 'bold');
  const titleFontSize = pageW < 160 ? 22 : 27;
  doc.setFontSize(titleFontSize);
  const wrappedTitle = doc.splitTextToSize(book.title, pageW - 44);
  let titleY = pageH * 0.43;
  for (const line of wrappedTitle) {
    doc.text(line, pageW / 2, titleY, { align: 'center' });
    titleY += titleFontSize * 0.45;
  }

  if (book.subtitle) {
    doc.setFont('times', 'italic');
    doc.setFontSize(12);
    doc.setTextColor(232, 226, 212);
    const wrappedSub = doc.splitTextToSize(book.subtitle, pageW - 48);
    titleY += 4;
    for (const line of wrappedSub) {
      doc.text(line, pageW / 2, titleY, { align: 'center' });
      titleY += 5.5;
    }
  }

  doc.setDrawColor(...GOLD);
  doc.setLineWidth(0.5);
  doc.line(pageW / 2 - 18, pageH - 44, pageW / 2 + 18, pageH - 44);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(250, 248, 243);
  doc.text(book.author, pageW / 2, pageH - 30, { align: 'center' });

  doc.setFont('times', 'italic');
  doc.setFontSize(9);
  doc.setTextColor(218, 193, 124);
  doc.text(`«${settings.motto}»`, pageW / 2, pageH - 21, { align: 'center' });

  // Helper to add a new text page
  let cursorY = marginTop;
  const newPage = () => {
    doc.addPage([pageW, pageH], 'portrait');
    cursorY = marginTop;
  };

  const ensureSpace = (neededMm: number) => {
    if (cursorY + neededMm > pageH - marginBottom) {
      newPage();
    }
  };

  const writeParagraphs = (text: string, fontStyle: 'normal' | 'italic' | 'bold' = 'normal', indentFirst = false) => {
    const paragraphs = text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
    doc.setFont('times', fontStyle);
    doc.setFontSize(options.fontSizePt);
    doc.setTextColor(...INK);

    for (const para of paragraphs) {
      const cleanPara = para.replace(/\s+/g, ' ');
      const lines = doc.splitTextToSize(cleanPara, contentW - (indentFirst ? 5 : 0));
      for (let i = 0; i < lines.length; i++) {
        ensureSpace(lineH + 1);
        const xPos = i === 0 && indentFirst ? marginX + 5 : marginX;
        doc.text(lines[i], xPos, cursorY);
        cursorY += lineH;
      }
      cursorY += lineH * 0.55;
    }
  };

  // 2. PÁGINA LEGAL
  newPage();
  cursorY = pageH * 0.42;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(...NAVY);
  doc.text('PÁGINA LEGAL Y CRÉDITOS EDITORIALES', marginX, cursorY);
  cursorY += 7;
  doc.setFont('times', 'bold');
  doc.setFontSize(11);
  doc.text(`${book.title}`, marginX, cursorY);
  cursorY += 5.5;
  doc.setFont('times', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(...MUTED);
  doc.text(`Autor: ${book.author}`, marginX, cursorY);
  cursorY += 5;
  doc.text(`Línea editorial: ${book.editorialLine}`, marginX, cursorY);
  cursorY += 5;
  doc.text(`Dirección editorial: ${settings.directorName}`, marginX, cursorY);
  cursorY += 5;
  doc.text(`${settings.editorialName} · ${settings.city}`, marginX, cursorY);
  cursorY += 8;
  const legalLines = doc.splitTextToSize(book.frontMatter.legalPage || settings.defaultLegalNotice, contentW);
  for (const line of legalLines) {
    ensureSpace(4.8);
    doc.text(line, marginX, cursorY);
    cursorY += 4.6;
  }

  // 3. DEDICATORIA
  if (book.frontMatter.dedication.trim()) {
    newPage();
    cursorY = pageH * 0.36;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(...GOLD);
    doc.text('DEDICATORIA', pageW / 2, cursorY, { align: 'center' });
    cursorY += 10;
    doc.setFont('times', 'italic');
    doc.setFontSize(options.fontSizePt + 1);
    doc.setTextColor(...INK);
    const dedLines = doc.splitTextToSize(book.frontMatter.dedication.trim(), contentW - 24);
    for (const line of dedLines) {
      doc.text(line, pageW / 2, cursorY, { align: 'center' });
      cursorY += lineH + 1;
    }
  }

  // 4. PRÓLOGO
  if (book.frontMatter.prologue.trim()) {
    newPage();
    tocEntries.push({ label: 'Prólogo', page: doc.getNumberOfPages(), level: 'section' });
    doc.setFont('times', 'bold');
    doc.setFontSize(18);
    doc.setTextColor(...NAVY);
    doc.text('Prólogo', marginX, cursorY);
    cursorY += 4;
    doc.setDrawColor(...GOLD);
    doc.setLineWidth(0.4);
    doc.line(marginX, cursorY, marginX + 24, cursorY);
    cursorY += 9;
    writeParagraphs(book.frontMatter.prologue, 'normal', true);
  }

  // 5. INTRODUCCIÓN
  if (book.frontMatter.introduction.trim()) {
    newPage();
    tocEntries.push({ label: 'Introducción', page: doc.getNumberOfPages(), level: 'section' });
    doc.setFont('times', 'bold');
    doc.setFontSize(18);
    doc.setTextColor(...NAVY);
    doc.text('Introducción', marginX, cursorY);
    cursorY += 4;
    doc.setDrawColor(...GOLD);
    doc.setLineWidth(0.4);
    doc.line(marginX, cursorY, marginX + 24, cursorY);
    cursorY += 9;
    writeParagraphs(book.frontMatter.introduction, 'normal', true);
  }

  // 6. RESERVE TOC PAGES (calculated safely based on entries count)
  const expectedTocLines = book.parts.length + book.chapters.length + 4;
  const linesPerTocPage = Math.max(14, Math.floor((pageH - marginTop - marginBottom - 24) / 6.2));
  const tocPageCount = Math.max(1, Math.ceil(expectedTocLines / linesPerTocPage));
  const tocStartPage = doc.getNumberOfPages() + 1;
  for (let p = 0; p < tocPageCount; p++) {
    newPage();
  }

  // 7. PARTES Y CAPÍTULOS
  const sortedChapters = [...book.chapters].sort((a, b) => a.number - b.number);
  let lastPartId = '';

  for (const ch of sortedChapters) {
    const part = book.parts.find((p) => p.id === ch.partId);
    if (part && part.id !== lastPartId) {
      lastPartId = part.id;
      newPage();
      const partPage = doc.getNumberOfPages();
      tocEntries.push({
        label: `${part.romanNumeral}. ${part.title}`,
        page: partPage,
        level: 'part',
      });

      cursorY = pageH * 0.34;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(...GOLD);
      doc.text(part.romanNumeral, pageW / 2, cursorY, { align: 'center' });
      cursorY += 9;

      doc.setFont('times', 'bold');
      doc.setFontSize(20);
      doc.setTextColor(...NAVY);
      const partTitleLines = doc.splitTextToSize(part.title, contentW - 14);
      for (const l of partTitleLines) {
        doc.text(l, pageW / 2, cursorY, { align: 'center' });
        cursorY += 8.5;
      }

      if (part.summary) {
        cursorY += 5;
        doc.setFont('times', 'italic');
        doc.setFontSize(10.5);
        doc.setTextColor(...MUTED);
        const sumLines = doc.splitTextToSize(part.summary, contentW - 22);
        for (const l of sumLines) {
          doc.text(l, pageW / 2, cursorY, { align: 'center' });
          cursorY += 5.2;
        }
      }
    }

    // Start each chapter on a fresh page
    newPage();
    const chPage = doc.getNumberOfPages();
    tocEntries.push({
      label: `${ch.number}. ${ch.title}`,
      page: chPage,
      level: 'chapter',
    });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(...GOLD);
    doc.text(`CAPÍTULO ${ch.number}`, marginX, cursorY);
    cursorY += 6;

    doc.setFont('times', 'bold');
    doc.setFontSize(17);
    doc.setTextColor(...NAVY);
    const chTitleLines = doc.splitTextToSize(ch.title, contentW);
    for (const l of chTitleLines) {
      doc.text(l, marginX, cursorY);
      cursorY += 7.2;
    }

    doc.setDrawColor(...GOLD);
    doc.setLineWidth(0.35);
    doc.line(marginX, cursorY + 1, marginX + 26, cursorY + 1);
    cursorY += 9;

    if (ch.content.trim()) {
      writeParagraphs(ch.content, 'normal', true);
    } else {
      writeParagraphs('Sección en desarrollo editorial.', 'italic', false);
    }

    // Subchapters
    for (const sub of ch.subchapters) {
      ensureSpace(16);
      cursorY += 2;
      doc.setFont('times', 'bold');
      doc.setFontSize(options.fontSizePt + 1.5);
      doc.setTextColor(...NAVY);
      const subLines = doc.splitTextToSize(sub.title, contentW);
      for (const l of subLines) {
        ensureSpace(6);
        doc.text(l, marginX, cursorY);
        cursorY += 5.8;
      }
      cursorY += 2;
      if (sub.content.trim()) {
        writeParagraphs(sub.content, 'normal', false);
      }
    }

    // Embedded Chapter Images
    for (const img of ch.images) {
      const imgData = await loadImageAsDataUrl(img.dataUrl);
      if (imgData) {
        const imgH = Math.min(72, contentW * 0.62);
        ensureSpace(imgH + 14);
        try {
          doc.addImage(imgData, 'JPEG', marginX, cursorY, contentW, imgH);
          cursorY += imgH + 4;
          if (img.caption) {
            doc.setFont('times', 'italic');
            doc.setFontSize(9);
            doc.setTextColor(...MUTED);
            const capLines = doc.splitTextToSize(img.caption, contentW);
            for (const c of capLines) {
              doc.text(c, marginX, cursorY);
              cursorY += 4.2;
            }
          }
          cursorY += 4;
        } catch {
          // Ignore malformed image silently
        }
      }
    }

    // Linked Comparative Tables or Glossaries
    const linkedResources = resources.filter((r) => ch.linkedResourceIds.includes(r.id));
    for (const res of linkedResources) {
      if (res.tableHeaders && res.tableRows && res.tableRows.length > 0) {
        ensureSpace(26);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9.5);
        doc.setTextColor(...NAVY);
        doc.text(`Recurso didáctico: ${res.title}`, marginX, cursorY);
        cursorY += 5;

        const colW = contentW / res.tableHeaders.length;
        doc.setFillColor(240, 236, 224);
        doc.rect(marginX, cursorY, contentW, 7, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.2);
        res.tableHeaders.forEach((h, idx) => {
          doc.text(h.slice(0, 32), marginX + idx * colW + 2, cursorY + 4.8);
        });
        cursorY += 7;

        doc.setFont('times', 'normal');
        doc.setFontSize(8.8);
        doc.setTextColor(...INK);
        for (const row of res.tableRows) {
          const cellLines = row.map((cell) => doc.splitTextToSize(cell, colW - 4));
          const maxLines = Math.max(...cellLines.map((c) => c.length));
          const rowH = maxLines * 4.2 + 3;
          ensureSpace(rowH + 2);
          doc.setDrawColor(218, 212, 198);
          doc.rect(marginX, cursorY, contentW, rowH);
          cellLines.forEach((lines, idx) => {
            lines.forEach((line: string, lIdx: number) => {
              doc.text(line, marginX + idx * colW + 2, cursorY + 4 + lIdx * 4.2);
            });
          });
          cursorY += rowH;
        }
        cursorY += 6;
      }
    }

    // Reflection Questions Box
    if (options.includeReflectionBoxes && ch.reflectionQuestions.length > 0) {
      ensureSpace(24);
      cursorY += 3;
      doc.setDrawColor(...GOLD);
      doc.setFillColor(250, 248, 243);
      const qHeaderH = 7;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(...NAVY);
      doc.text('PREGUNTAS DE REFLEXIÓN PERSONAL Y DIÁLOGO', marginX, cursorY);
      cursorY += qHeaderH - 1;
      doc.setFont('times', 'italic');
      doc.setFontSize(8.3);
      doc.setTextColor(...MUTED);
      doc.text(
        'Nota: Estas preguntas fomentan la reflexión; no constituyen un instrumento de diagnóstico clínico.',
        marginX,
        cursorY
      );
      cursorY += 5.5;

      doc.setFont('times', 'normal');
      doc.setFontSize(options.fontSizePt - 0.5);
      doc.setTextColor(...INK);
      ch.reflectionQuestions.forEach((q, idx) => {
        const qLines = doc.splitTextToSize(`${idx + 1}. ${q}`, contentW - 6);
        for (const l of qLines) {
          ensureSpace(5);
          doc.text(l, marginX + 3, cursorY);
          cursorY += lineH * 0.92;
        }
        cursorY += 2;
      });
    }
  }

  // 8. BIBLIOGRAFÍA CIENTÍFICA APA 7
  const bookSources = sources
    .filter((s) => s.bookId === book.id)
    .sort((a, b) =>
      (a.authors[0] || a.title).localeCompare(b.authors[0] || b.title, 'es')
    );

  if (options.includeBibliography) {
    newPage();
    tocEntries.push({
      label: 'Bibliografía científica (APA 7)',
      page: doc.getNumberOfPages(),
      level: 'section',
    });
    doc.setFont('times', 'bold');
    doc.setFontSize(18);
    doc.setTextColor(...NAVY);
    doc.text('Bibliografía científica (APA 7)', marginX, cursorY);
    cursorY += 4;
    doc.setDrawColor(...GOLD);
    doc.setLineWidth(0.4);
    doc.line(marginX, cursorY, marginX + 30, cursorY);
    cursorY += 10;

    if (bookSources.length === 0) {
      writeParagraphs(
        'Aún no se han vinculado referencias bibliográficas verificadas a este proyecto en el módulo de Investigación Documental.',
        'italic',
        false
      );
    } else {
      doc.setFont('times', 'normal');
      doc.setFontSize(options.fontSizePt - 0.5);
      doc.setTextColor(...INK);
      for (const src of bookSources) {
        const apa = formatSourceAPA7(src);
        const firstLineLines = doc.splitTextToSize(apa, contentW - 8);
        for (let i = 0; i < firstLineLines.length; i++) {
          ensureSpace(lineH);
          const xPos = i === 0 ? marginX : marginX + 8; // Sangría francesa APA 7
          doc.text(firstLineLines[i], xPos, cursorY);
          cursorY += lineH * 0.95;
        }
        cursorY += 2.5;
      }
    }
  }

  // 9. BIOGRAFÍA DEL AUTOR
  if (options.includeAuthorBio && book.frontMatter.authorBiography.trim()) {
    newPage();
    tocEntries.push({
      label: 'Sobre el autor y la editorial',
      page: doc.getNumberOfPages(),
      level: 'section',
    });
    doc.setFont('times', 'bold');
    doc.setFontSize(18);
    doc.setTextColor(...NAVY);
    doc.text('Sobre el autor y la editorial', marginX, cursorY);
    cursorY += 4;
    doc.setDrawColor(...GOLD);
    doc.setLineWidth(0.4);
    doc.line(marginX, cursorY, marginX + 26, cursorY);
    cursorY += 10;
    writeParagraphs(book.frontMatter.authorBiography, 'normal', false);
  }

  // 10. POPULATE RESERVED TOC PAGES WITH CLICKABLE INTERNAL LINKS
  let currentTocPage = tocStartPage;
  doc.setPage(currentTocPage);
  let tocY = marginTop;

  const drawTocHeader = () => {
    doc.setFont('times', 'bold');
    doc.setFontSize(18);
    doc.setTextColor(...NAVY);
    doc.text('Índice general', marginX, tocY);
    tocY += 4;
    doc.setDrawColor(...GOLD);
    doc.setLineWidth(0.4);
    doc.line(marginX, tocY, marginX + 24, tocY);
    tocY += 9;
  };
  drawTocHeader();

  for (const entry of tocEntries) {
    if (tocY > pageH - marginBottom - 6) {
      if (currentTocPage < tocStartPage + tocPageCount - 1) {
        currentTocPage += 1;
        doc.setPage(currentTocPage);
        tocY = marginTop;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.5);
        doc.setTextColor(...MUTED);
        doc.text('ÍNDICE GENERAL (CONTINUACIÓN)', marginX, tocY);
        tocY += 8;
      } else {
        break;
      }
    }

    if (entry.level === 'part') {
      tocY += 2;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.8);
      doc.setTextColor(...NAVY);
    } else if (entry.level === 'section') {
      doc.setFont('times', 'italic');
      doc.setFontSize(10);
      doc.setTextColor(...INK);
    } else {
      doc.setFont('times', 'normal');
      doc.setFontSize(9.8);
      doc.setTextColor(...INK);
    }

    const indent = entry.level === 'chapter' ? 4 : 0;
    const maxLabelW = contentW - 16 - indent;
    const truncated = doc.splitTextToSize(entry.label, maxLabelW)[0] || entry.label;
    doc.text(truncated, marginX + indent, tocY);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(...MUTED);
    doc.text(String(entry.page), pageW - marginX, tocY, { align: 'right' });

    // Real clickable PDF hyperlink to destination page
    doc.link(marginX, tocY - 4, contentW, 5.5, { pageNumber: entry.page });
    tocY += entry.level === 'part' ? 6.2 : 5.6;
  }

  // 11. ENCABEZADOS, PIES DE PÁGINA Y NUMERACIÓN EN TODAS LAS PÁGINAS DE CONTENIDO
  const totalPages = doc.getNumberOfPages();
  if (options.includeHeadersFooters) {
    for (let p = 2; p <= totalPages; p++) {
      doc.setPage(p);
      doc.setDrawColor(218, 212, 198);
      doc.setLineWidth(0.25);
      doc.line(marginX, 15, pageW - marginX, 15);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(...MUTED);
      doc.text(book.title.slice(0, 48), marginX, 12.5);
      doc.text(settings.editorialName, pageW - marginX, 12.5, { align: 'right' });

      doc.line(marginX, pageH - 15, pageW - marginX, pageH - 15);
      doc.text(`${book.author}`, marginX, pageH - 10.5);
      doc.text(`Página ${p} de ${totalPages}`, pageW - marginX, pageH - 10.5, {
        align: 'right',
      });
    }
  }

  const blob = doc.output('blob');
  if (!blob || blob.size < 1500 || totalPages < 3) {
    throw new Error(
      'La compilación del PDF no superó la validación de integridad. Verifica que el libro tenga contenido válido.'
    );
  }

  const safeSlug = book.title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

  return {
    blob,
    filename: `${safeSlug || 'libro-jairrestaura'}.pdf`,
    pageCount: totalPages,
    tocEntries,
  };
}
