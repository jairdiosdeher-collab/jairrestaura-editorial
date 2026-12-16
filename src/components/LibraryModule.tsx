import React, { useState } from 'react';
import {
  BookOpen,
  Download,
  Eye,
  Search,
  X,
} from 'lucide-react';
import {
  Book,
  ConceptResource,
  EditorialSettings,
  LibraryCategory,
  ResearchSource,
} from '../types/editorial';
import { estimateBookPages, getBookStatusLabel } from '../utils/apa7';
import { generateBookPdf } from '../services/pdfGenerator';
import { BookCoverVisual } from './PWAControls';

interface LibraryModuleProps {
  books: Book[];
  sources: ResearchSource[];
  resources: ConceptResource[];
  settings: EditorialSettings;
}

const CATEGORIES: Array<'Todas' | LibraryCategory> = [
  'Todas',
  'Psicología',
  'Filosofía',
  'Neurodiversidad',
  'Psicoanálisis',
  'Espiritualidad',
  'Familia',
  'Restauración humana',
];

export const LibraryModule: React.FC<LibraryModuleProps> = ({
  books,
  sources,
  resources,
  settings,
}) => {
  const [selectedCategory, setSelectedCategory] =
    useState<'Todas' | LibraryCategory>('Todas');
  const [search, setSearch] = useState('');
  const [includeDrafts, setIncludeDrafts] = useState(true);
  const [sampleBook, setSampleBook] = useState<Book | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const visibleBooks = books.filter((b) => {
    if (!includeDrafts && b.status !== 'publicado') return false;
    if (selectedCategory !== 'Todas' && b.libraryCategory !== selectedCategory)
      return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        b.title.toLowerCase().includes(q) ||
        b.subtitle.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleDownloadPdf = async (book: Book) => {
    setDownloadingId(book.id);
    try {
      const res = await generateBookPdf(book, sources, resources, settings, {
        pageSize: 'editorial_6x9',
        fontSizePt: 11,
        lineHeightFactor: 1.45,
        includeHeadersFooters: true,
        includeCoverImage: true,
        includeReflectionBoxes: true,
        includeBibliography: true,
        includeAuthorBio: true,
      });
      const url = URL.createObjectURL(res.blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = res.filename;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DDD5C4] pb-4">
        <p className="text-xs tracking-[0.14em] uppercase text-[#A68438] font-medium">
          Biblioteca Digital JAIRRESTAURA
        </p>
        <h1 className="mt-1 font-editorial text-3xl font-semibold text-[#0F213E]">
          Catálogo de psicología, filosofía y restauración humana
        </h1>
        <p className="mt-1 text-xs text-[#5A6170]">
          Explora las colecciones temáticas, consulta el índice y muestra gratuita de cada obra o descarga su edición en PDF.
        </p>
      </div>

      {/* Category Filter Tabs */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-1.5 rounded-lg bg-[#EDE7D9] p-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-white text-[#0F213E] shadow-sm'
                  : 'text-[#4A505E] hover:text-[#0F213E]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="w-3.5 h-3.5 text-[#7A8190] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar libro o autor en biblioteca..."
              className="w-full rounded-md border border-[#D8D0BE] bg-white pl-8 pr-3 py-1.5 text-xs"
            />
          </div>
          <label className="flex items-center gap-2 text-xs text-[#4A505E] cursor-pointer">
            <input
              type="checkbox"
              checked={includeDrafts}
              onChange={(e) => setIncludeDrafts(e.target.checked)}
            />
            Mostrar también manuscritos en elaboración
          </label>
        </div>
      </div>

      {visibleBooks.length === 0 ? (
        <div className="rounded-lg border border-[#DDD5C4] bg-white p-10 text-center text-xs text-[#5A6170]">
          No hay libros disponibles en esta categoría con los filtros actuales.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {visibleBooks.map((book) => {
            const pages = estimateBookPages(book);
            const sortedChapters = [...book.chapters].sort(
              (a, b) => a.number - b.number
            );
            return (
              <article
                key={book.id}
                className="rounded-lg border border-[#DDD5C4] bg-white p-6 flex flex-col sm:flex-row gap-5"
              >
                <div className="w-36 shrink-0 mx-auto sm:mx-0">
                  <BookCoverVisual
                    title={book.title}
                    subtitle={book.subtitle}
                    author={book.author}
                    coverImage={book.coverImage}
                  />
                </div>

                <div className="flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <p className="text-xs text-[#5A6170]">
                      {book.libraryCategory}
                      <span aria-hidden="true"> · </span>
                      {getBookStatusLabel(book.status)}
                      <span aria-hidden="true"> · </span>
                      <span className="tabular-nums">~{pages} páginas</span>
                    </p>
                    <h2 className="mt-1 font-editorial text-2xl font-semibold text-[#0F213E]">
                      {book.title}
                    </h2>
                    <p className="text-xs font-medium text-[#A68438] mt-0.5">
                      {book.author}
                    </p>
                    <p className="mt-2 text-xs text-[#3A404D] leading-relaxed">
                      {book.commercial.publicSummary || book.subtitle}
                    </p>

                    <div className="mt-3 pt-2 border-t border-[#ECE6D8]">
                      <p className="text-[11px] font-semibold text-[#0F213E]">
                        Índice destacado ({sortedChapters.length} capítulos):
                      </p>
                      <p className="text-[11px] text-[#5A6170] mt-0.5 line-clamp-2">
                        {sortedChapters
                          .slice(0, 5)
                          .map((c) => `${c.number}. ${c.title}`)
                          .join(' · ')}
                        {sortedChapters.length > 5 ? ' …' : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setSampleBook(book)}
                      className="inline-flex items-center gap-1.5 rounded-md border border-[#D8D0BE] bg-[#FAF8F3] px-3.5 py-2 text-xs font-medium text-[#0F213E] hover:bg-[#F2ECE0] cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5 text-[#A68438]" />
                      Leer muestra gratuita
                    </button>
                    <button
                      type="button"
                      disabled={downloadingId === book.id}
                      onClick={() => handleDownloadPdf(book)}
                      className="inline-flex items-center gap-1.5 rounded-md bg-[#0F213E] px-3.5 py-2 text-xs font-medium text-[#FAF8F3] hover:bg-[#19335E] disabled:opacity-60 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 text-[#C4A255]" />
                      {downloadingId === book.id ? 'Generando PDF...' : 'Descargar PDF'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Free Sample Reader Modal */}
      {sampleBook && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-3xl max-h-[88vh] flex flex-col rounded-lg border border-[#DDD5C4] bg-[#FAF8F3] shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between gap-4 border-b border-[#DDD5C4] bg-white px-6 py-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.12em] text-[#A68438]">
                  Muestra gratuita de lectura · {sampleBook.author}
                </p>
                <h3 className="font-editorial text-2xl font-semibold text-[#0F213E]">
                  {sampleBook.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSampleBook(null)}
                className="p-1.5 text-[#5A6170] hover:text-[#0F213E] cursor-pointer"
                aria-label="Cerrar lector de muestra"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 sm:p-8 overflow-y-auto space-y-6">
              {sampleBook.frontMatter.prologue && (
                <section className="space-y-2">
                  <h4 className="font-editorial text-xl font-semibold text-[#0F213E]">
                    Prólogo
                  </h4>
                  <p className="editorial-prose whitespace-pre-wrap">
                    {sampleBook.frontMatter.prologue}
                  </p>
                </section>
              )}

              {[...sampleBook.chapters]
                .sort((a, b) => a.number - b.number)
                .slice(0, Math.max(1, sampleBook.commercial.sampleChapterCount || 2))
                .map((ch) => (
                  <section
                    key={ch.id}
                    className="space-y-2 border-t border-[#E4DEC9] pt-5"
                  >
                    <p className="text-xs uppercase tracking-[0.12em] text-[#A68438]">
                      Capítulo {ch.number}
                    </p>
                    <h4 className="font-editorial text-2xl font-semibold text-[#0F213E]">
                      {ch.title}
                    </h4>
                    <p className="editorial-prose whitespace-pre-wrap">
                      {ch.content || 'Capítulo en desarrollo.'}
                    </p>
                  </section>
                ))}

              <div className="rounded-lg border border-[#DDD5C4] bg-white p-4 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-[#4A505E] flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-[#A68438]" />
                  Fin de la muestra gratuita ({sampleBook.chapters.length} capítulos en la obra completa).
                </span>
                <button
                  type="button"
                  onClick={() => handleDownloadPdf(sampleBook)}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#0F213E] px-4 py-2 text-xs font-medium text-white cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-[#C4A255]" />
                  Descargar edición PDF
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
