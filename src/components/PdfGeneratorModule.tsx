import React, { useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileText,
  Share2,
} from 'lucide-react';
import {
  Book,
  ConceptResource,
  EditorialSettings,
  ResearchSource,
} from '../types/editorial';
import {
  generateBookPdf,
  PdfGenerationOptions,
  PdfGenerationResult,
  PdfPageSizeKey,
} from '../services/pdfGenerator';
import { countBookWords, estimateBookPages } from '../utils/apa7';
import { BookCoverVisual } from './PWAControls';

interface PdfGeneratorModuleProps {
  books: Book[];
  activeBookId: string;
  sources: ResearchSource[];
  resources: ConceptResource[];
  settings: EditorialSettings;
  onSelectBook: (id: string) => void;
}

export const PdfGeneratorModule: React.FC<PdfGeneratorModuleProps> = ({
  books,
  activeBookId,
  sources,
  resources,
  settings,
  onSelectBook,
}) => {
  const book = books.find((b) => b.id === activeBookId) ?? books[0];

  const [options, setOptions] = useState<PdfGenerationOptions>({
    pageSize: 'editorial_6x9',
    fontSizePt: 11,
    lineHeightFactor: 1.45,
    includeHeadersFooters: true,
    includeCoverImage: true,
    includeReflectionBoxes: true,
    includeBibliography: true,
    includeAuthorBio: true,
  });

  const [compiling, setCompiling] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [result, setResult] = useState<PdfGenerationResult | null>(null);

  if (!book) return null;

  const handleCompile = async () => {
    setCompiling(true);
    setErrorMsg('');
    try {
      const compiled = await generateBookPdf(
        book,
        sources,
        resources,
        settings,
        options
      );
      setResult(compiled);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Error inesperado al compilar el archivo PDF.'
      );
    } finally {
      setCompiling(false);
    }
  };

  const handleDownload = () => {
    if (!result) return;
    const url = URL.createObjectURL(result.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = result.filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleShare = async () => {
    if (!result) return;
    const file = new File([result.blob], result.filename, {
      type: 'application/pdf',
    });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          title: book.title,
          text: `${book.title} — ${book.author} (${settings.editorialName})`,
          files: [file],
        });
        return;
      } catch {
        // Fallback to download if user cancels share sheet
      }
    }
    handleDownload();
  };

  const words = countBookWords(book);
  const estPages = estimateBookPages(book);
  const bookSourcesCount = sources.filter((s) => s.bookId === book.id).length;

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DDD5C4] pb-4">
        <p className="text-xs tracking-[0.14em] uppercase text-[#A68438] font-medium">
          Módulo de Maquetación y Exportación
        </p>
        <h1 className="mt-1 font-editorial text-3xl font-semibold text-[#0F213E]">
          Generador profesional de PDF editorial
        </h1>
        <p className="mt-1 text-xs text-[#5A6170]">
          Produce archivos PDF con texto seleccionable y buscable, portada, página legal, índice navegable con hipervínculos internos, numeración y bibliografía APA 7.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Configuration Panel */}
        <div className="lg:col-span-5 rounded-lg border border-[#DDD5C4] bg-white p-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#3A404D] mb-1">
              Obra a compilar
            </label>
            <select
              value={book.id}
              onChange={(e) => {
                onSelectBook(e.target.value);
                setResult(null);
              }}
              className="w-full rounded-md border border-[#D8D0BE] px-3 py-2 text-xs text-[#0F213E]"
            >
              {books.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.title}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#3A404D] mb-1">
                Formato de página
              </label>
              <select
                value={options.pageSize}
                onChange={(e) =>
                  setOptions({
                    ...options,
                    pageSize: e.target.value as PdfPageSizeKey,
                  })
                }
                className="w-full rounded-md border border-[#D8D0BE] px-2.5 py-2 text-xs"
              >
                <option value="editorial_6x9">Editorial 6 × 9 in</option>
                <option value="half_letter">Media Carta (5.5 × 8.5 in)</option>
                <option value="letter">Carta (Letter)</option>
                <option value="a4">A4 Internacional</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#3A404D] mb-1">
                Cuerpo tipográfico (pt)
              </label>
              <select
                value={options.fontSizePt}
                onChange={(e) =>
                  setOptions({ ...options, fontSizePt: Number(e.target.value) })
                }
                className="w-full rounded-md border border-[#D8D0BE] px-2.5 py-2 text-xs font-mono-tabular"
              >
                <option value={10}>10 pt (Compacto)</option>
                <option value={11}>11 pt (Académico estándar)</option>
                <option value={12}>12 pt (Lectura cómoda)</option>
              </select>
            </div>
          </div>

          <div className="space-y-2 text-xs text-[#242832] pt-2">
            {[
              { key: 'includeCoverImage', label: 'Incluir arte de portada personalizada' },
              { key: 'includeHeadersFooters', label: 'Encabezados, pies de página y numeración' },
              { key: 'includeReflectionBoxes', label: 'Incluir preguntas de reflexión por capítulo' },
              { key: 'includeBibliography', label: 'Compilar bibliografía científica APA 7' },
              { key: 'includeAuthorBio', label: 'Incluir biografía del autor al cierre' },
            ].map((opt) => (
              <label key={opt.key} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(options[opt.key as keyof PdfGenerationOptions])}
                  onChange={(e) =>
                    setOptions({ ...options, [opt.key]: e.target.checked })
                  }
                />
                {opt.label}
              </label>
            ))}
          </div>

          <button
            type="button"
            onClick={handleCompile}
            disabled={compiling}
            className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-[#0F213E] px-4 py-2.5 text-xs font-medium text-[#FAF8F3] hover:bg-[#19335E] disabled:opacity-60 cursor-pointer"
          >
            <FileText className="w-4 h-4 text-[#C4A255]" />
            {compiling ? 'Maquetando páginas...' : 'Generar PDF completo'}
          </button>

          {errorMsg && (
            <p className="text-xs text-[#9A3412] bg-[#FEF2F2] border border-[#FECACA] rounded p-3">
              {errorMsg}
            </p>
          )}
        </div>

        {/* Preview & Output Summary */}
        <div className="lg:col-span-7 space-y-5">
          <div className="rounded-lg border border-[#DDD5C4] bg-white p-6 flex flex-col sm:flex-row gap-5 items-start">
            <div className="w-32 shrink-0">
              <BookCoverVisual
                title={book.title}
                subtitle={book.subtitle}
                author={book.author}
                coverImage={book.coverImage}
              />
            </div>

            <div className="flex-1 space-y-3">
              <h2 className="font-editorial text-2xl font-semibold text-[#0F213E]">
                {book.title}
              </h2>
              <p className="text-xs text-[#5A6170]">
                {book.author} · {book.editorialLine}
              </p>
              <dl className="grid grid-cols-3 gap-3 border-t border-b border-[#ECE6D8] py-3 text-xs">
                <div>
                  <dt className="text-[#6B7280]">Capítulos</dt>
                  <dd className="font-mono-tabular font-semibold text-[#0F213E] tabular-nums">
                    {book.chapters.length}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#6B7280]">Palabras</dt>
                  <dd className="font-mono-tabular font-semibold text-[#0F213E] tabular-nums">
                    {words.toLocaleString('es-ES')}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#6B7280]">Estimado / Fuentes</dt>
                  <dd className="font-mono-tabular font-semibold text-[#0F213E] tabular-nums">
                    ~{estPages} p. · {bookSourcesCount} APA
                  </dd>
                </div>
              </dl>

              {result ? (
                <div className="space-y-3 pt-1">
                  <div className="flex items-center gap-2 text-xs font-medium text-[#14532D]">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>
                      PDF verificado: {result.pageCount} páginas ·{' '}
                      {(result.blob.size / 1024).toFixed(1)} KB ({result.filename})
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={handleDownload}
                      className="inline-flex items-center gap-1.5 rounded-md bg-[#0F213E] px-4 py-2 text-xs font-medium text-[#FAF8F3] hover:bg-[#19335E] cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 text-[#C4A255]" />
                      Descargar PDF
                    </button>
                    <button
                      type="button"
                      onClick={handleShare}
                      className="inline-flex items-center gap-1.5 rounded-md border border-[#D8D0BE] bg-[#FAF8F3] px-4 py-2 text-xs font-medium text-[#0F213E] hover:bg-[#F2ECE0] cursor-pointer"
                    >
                      <Share2 className="w-3.5 h-3.5 text-[#A68438]" />
                      Compartir archivo
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-[#5A6170]">
                  Pulsa «Generar PDF completo» para compilar la obra sin conexión y habilitar la descarga directa.
                </p>
              )}
            </div>
          </div>

          {result && (
            <div className="rounded-lg border border-[#DDD5C4] bg-white p-6 space-y-3">
              <h3 className="font-editorial text-xl font-semibold text-[#0F213E]">
                Mapa de páginas e hipervínculos generados en el índice
              </h3>
              <div className="max-h-64 overflow-y-auto divide-y divide-[#ECE6D8] text-xs">
                {result.tocEntries.map((entry, idx) => (
                  <div
                    key={idx}
                    className={`py-1.5 flex items-center justify-between gap-4 ${
                      entry.level === 'part'
                        ? 'font-semibold text-[#0F213E]'
                        : entry.level === 'chapter'
                        ? 'pl-4 text-[#242832]'
                        : 'italic text-[#5A6170]'
                    }`}
                  >
                    <span className="truncate">{entry.label}</span>
                    <span className="font-mono-tabular text-[#5A6170] tabular-nums shrink-0">
                      pág. {entry.page}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
