import React, { useState } from 'react';
import {
  BookOpen,
  CopyPlus,
  Download,
  FileText,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  Book,
  BookStatus,
  EditorialLine,
  EditorialSettings,
  LibraryCategory,
  NavModule,
} from '../types/editorial';
import {
  countBookWords,
  estimateBookPages,
  getBookStatusLabel,
} from '../utils/apa7';
import { BookCoverVisual, ConfirmModal } from './PWAControls';

interface BooksManagerModuleProps {
  settings: EditorialSettings;
  books: Book[];
  activeBookId: string;
  onSelectBook: (id: string) => void;
  onSaveBook: (book: Book) => Promise<void>;
  onDeleteBook: (id: string) => Promise<void>;
  onNavigate: (mod: NavModule) => void;
}

const EDITORIAL_LINES: EditorialLine[] = [
  'Psicología clínica y psicología positiva',
  'Psicoanálisis y psicología profunda',
  'Neuropsicología y neurodiversidad',
  'Autismo en adultos',
  'Trauma, apego y relaciones humanas',
  'Filosofía existencial',
  'Psicología de la religión',
  'Espiritualidad y condición humana',
  'Acompañamiento pastoral y restauración familiar',
];

const LIBRARY_CATEGORIES: LibraryCategory[] = [
  'Psicología',
  'Filosofía',
  'Neurodiversidad',
  'Psicoanálisis',
  'Espiritualidad',
  'Familia',
  'Restauración humana',
];

const COVER_PRESETS = [
  {
    label: 'Autismo / Neurodiversidad (Azul & Oro)',
    url: '/src/assets/images/cover_autismo_adultos_1797431321073.jpg',
  },
  {
    label: 'Trauma y Restauración (Kintsugi)',
    url: '/src/assets/images/cover_trauma_apego_1797431323915.jpg',
  },
  {
    label: 'Filosofía Existencial (Arcos y Luz)',
    url: '/src/assets/images/cover_filosofia_existencial_1797431324121.jpg',
  },
];

export const BooksManagerModule: React.FC<BooksManagerModuleProps> = ({
  settings,
  books,
  activeBookId,
  onSelectBook,
  onSaveBook,
  onDeleteBook,
  onNavigate,
}) => {
  const [filterMode, setFilterMode] = useState<'todos' | 'borradores' | 'publicados'>('todos');
  const [showCreate, setShowCreate] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSubtitle, setNewSubtitle] = useState('');
  const [newLine, setNewLine] = useState<EditorialLine>('Psicología clínica y psicología positiva');
  const [newCategory, setNewCategory] = useState<LibraryCategory>('Psicología');
  const [newCover, setNewCover] = useState(COVER_PRESETS[2].url);
  const [deleteTarget, setDeleteTarget] = useState<Book | null>(null);

  const drafts = books.filter((b) => b.status !== 'publicado');
  const published = books.filter((b) => b.status === 'publicado');
  const displayedBooks =
    filterMode === 'borradores'
      ? drafts
      : filterMode === 'publicados'
      ? published
      : books;

  const handleCreateBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const now = new Date().toISOString();
    const id = `book-${Date.now()}`;
    const created: Book = {
      id,
      title: newTitle.trim(),
      subtitle: newSubtitle.trim() || 'Ensayo de investigación y acompañamiento humano',
      author: settings.directorName,
      editorialLine: newLine,
      libraryCategory: newCategory,
      status: 'en_elaboracion',
      coverImage: newCover,
      frontMatter: {
        legalPage: settings.defaultLegalNotice,
        dedication: '',
        prologue: '',
        introduction: '',
        authorBiography: settings.defaultAuthorBio,
      },
      parts: [
        {
          id: `${id}-p1`,
          romanNumeral: 'PARTE I',
          title: 'FUNDAMENTOS TEÓRICOS Y COMPRENSIÓN INICIAL',
          summary: 'Primera sección estructural de la obra.',
        },
      ],
      chapters: [
        {
          id: `${id}-ch1`,
          partId: `${id}-p1`,
          number: 1,
          title: 'Planteamiento inicial y propósito de la obra',
          status: 'borrador',
          content: '',
          subchapters: [],
          reflectionQuestions: [],
          images: [],
          linkedResourceIds: [],
          updatedAt: now,
        },
      ],
      commercial: {
        isFree: true,
        priceLabel: 'En preparación',
        externalPurchaseUrl: '',
        collectionName: `Colección ${newCategory}`,
        bundleTitle: '',
        bonusDescription: '',
        publicSummary: newSubtitle.trim() || newTitle.trim(),
        sampleChapterCount: 1,
      },
      createdAt: now,
      updatedAt: now,
    };

    await onSaveBook(created);
    onSelectBook(created.id);
    setNewTitle('');
    setNewSubtitle('');
    setShowCreate(false);
  };

  const handleDuplicateBook = async (book: Book) => {
    const now = new Date().toISOString();
    const copy: Book = {
      ...structuredClone(book),
      id: `book-${Date.now()}`,
      title: `${book.title} (Copia editorial)`,
      status: 'en_elaboracion',
      publishedAt: undefined,
      createdAt: now,
      updatedAt: now,
    };
    await onSaveBook(copy);
  };

  const handleExportSingleBookJson = (book: Book) => {
    const blob = new Blob([JSON.stringify(book, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${book.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleStatusChange = async (book: Book, status: BookStatus) => {
    await onSaveBook({
      ...book,
      status,
      publishedAt:
        status === 'publicado'
          ? book.publishedAt || new Date().toISOString()
          : book.publishedAt,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#DDD5C4] pb-4">
        <div>
          <p className="text-xs tracking-[0.14em] uppercase text-[#A68438] font-medium">
            Gestión de Proyectos Editoriales
          </p>
          <h1 className="mt-1 font-editorial text-3xl font-semibold text-[#0F213E]">
            Mis libros y manuscritos
          </h1>
          <p className="mt-1 text-xs text-[#5A6170]">
            Separa con claridad los borradores en elaboración de las obras publicadas en la Biblioteca Digital.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreate(!showCreate)}
          className="inline-flex items-center gap-1.5 rounded-md bg-[#0F213E] px-4 py-2.5 text-xs font-medium text-[#FAF8F3] hover:bg-[#19335E] whitespace-nowrap shrink-0 self-start cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5 text-[#C4A255]" />
          Nuevo libro editorial
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-1 rounded-lg bg-[#EDE7D9] p-1">
          {[
            { id: 'todos', label: `Todos (${books.length})` },
            { id: 'borradores', label: `Borradores y en curso (${drafts.length})` },
            { id: 'publicados', label: `Publicados (${published.length})` },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilterMode(item.id as typeof filterMode)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filterMode === item.id
                  ? 'bg-white text-[#0F213E] shadow-sm'
                  : 'text-[#4A505E] hover:text-[#0F213E]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {showCreate && (
        <form
          onSubmit={handleCreateBook}
          className="rounded-lg border border-[#DDD5C4] bg-white p-6 space-y-4"
        >
          <h2 className="font-editorial text-xl font-semibold text-[#0F213E]">
            Crear nuevo proyecto editorial
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#3A404D] mb-1">
                Título del libro *
              </label>
              <input
                required
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Ej. Sentido, finitud y esperanza humana"
                className="w-full rounded-md border border-[#D8D0BE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#3A404D] mb-1">
                Subtítulo académico
              </label>
              <input
                type="text"
                value={newSubtitle}
                onChange={(e) => setNewSubtitle(e.target.value)}
                placeholder="Ej. Diálogos entre psicología existencial y acompañamiento pastoral"
                className="w-full rounded-md border border-[#D8D0BE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#3A404D] mb-1">
                Línea editorial JAIRRESTAURA
              </label>
              <select
                value={newLine}
                onChange={(e) => setNewLine(e.target.value as EditorialLine)}
                className="w-full rounded-md border border-[#D8D0BE] px-3 py-2 text-xs"
              >
                {EDITORIAL_LINES.map((line) => (
                  <option key={line} value={line}>
                    {line}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#3A404D] mb-1">
                Categoría de Biblioteca Digital
              </label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as LibraryCategory)}
                className="w-full rounded-md border border-[#D8D0BE] px-3 py-2 text-xs"
              >
                {LIBRARY_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-[#3A404D] mb-1">
                Arte base de portada
              </label>
              <select
                value={newCover}
                onChange={(e) => setNewCover(e.target.value)}
                className="w-full rounded-md border border-[#D8D0BE] px-3 py-2 text-xs"
              >
                {COVER_PRESETS.map((p) => (
                  <option key={p.url} value={p.url}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="rounded-md border border-[#D8D0BE] px-4 py-2 text-xs font-medium cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-md bg-[#0F213E] px-4 py-2 text-xs font-medium text-[#FAF8F3] hover:bg-[#19335E] cursor-pointer"
            >
              Crear y abrir en Editor
            </button>
          </div>
        </form>
      )}

      {/* Book Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {displayedBooks.map((book) => {
          const isActive = book.id === activeBookId;
          const words = countBookWords(book);
          const pages = estimateBookPages(book);

          return (
            <article
              key={book.id}
              className={`rounded-lg border bg-white p-5 flex flex-col sm:flex-row gap-5 ${
                isActive ? 'border-[#0F213E]' : 'border-[#DDD5C4]'
              }`}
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
                    {isActive && (
                      <>
                        <span aria-hidden="true"> · </span>
                        <span className="font-semibold text-[#0F213E]">Proyecto activo</span>
                      </>
                    )}
                  </p>
                  <h3 className="mt-1 font-editorial text-2xl font-semibold text-[#0F213E] leading-tight">
                    {book.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#4A505E]">{book.subtitle}</p>
                  <p className="mt-2 text-xs text-[#5A6170] font-mono-tabular tabular-nums">
                    {book.chapters.length} capítulos · {words.toLocaleString('es-ES')} palabras · ~{pages} págs.
                  </p>
                </div>

                <div className="space-y-3 pt-3 border-t border-[#ECE6D8]">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <label htmlFor={`status-${book.id}`} className="text-[#5A6170]">
                      Estado editorial:
                    </label>
                    <select
                      id={`status-${book.id}`}
                      value={book.status}
                      onChange={(e) =>
                        handleStatusChange(book, e.target.value as BookStatus)
                      }
                      className="rounded border border-[#D8D0BE] bg-[#FAF8F3] px-2 py-1 text-xs text-[#0F213E]"
                    >
                      <option value="pendiente">Proyecto pendiente</option>
                      <option value="en_elaboracion">En elaboración (Borrador)</option>
                      <option value="revision">En revisión editorial</option>
                      <option value="terminado">Terminado</option>
                      <option value="publicado">Publicado en Biblioteca</option>
                    </select>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectBook(book.id);
                        onNavigate('editor');
                      }}
                      className="inline-flex items-center gap-1.5 rounded-md bg-[#0F213E] px-3 py-1.5 text-xs font-medium text-[#FAF8F3] hover:bg-[#19335E] cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-[#C4A255]" />
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectBook(book.id);
                        onNavigate('pdf');
                      }}
                      className="inline-flex items-center gap-1.5 rounded-md border border-[#D8D0BE] px-3 py-1.5 text-xs font-medium text-[#0F213E] hover:bg-[#FAF8F3] cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      PDF
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDuplicateBook(book)}
                      className="p-1.5 rounded border border-[#D8D0BE] text-[#3A404D] hover:bg-[#FAF8F3] cursor-pointer"
                      title="Duplicar proyecto"
                      aria-label={`Duplicar ${book.title}`}
                    >
                      <CopyPlus className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleExportSingleBookJson(book)}
                      className="p-1.5 rounded border border-[#D8D0BE] text-[#3A404D] hover:bg-[#FAF8F3] cursor-pointer"
                      title="Exportar JSON del libro"
                      aria-label={`Exportar ${book.title}`}
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                    {books.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(book)}
                        className="p-1.5 rounded border border-[#D8D0BE] text-[#7A8190] hover:text-[#9A3412] cursor-pointer"
                        title="Eliminar libro"
                        aria-label={`Eliminar ${book.title}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <ConfirmModal
        open={!!deleteTarget}
        title="Confirmar eliminación de libro"
        description={`¿Deseas eliminar "${deleteTarget?.title}"? Se recomienda exportar un respaldo JSON antes de borrar un manuscrito.`}
        confirmLabel="Eliminar libro"
        danger
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (deleteTarget) {
            await onDeleteBook(deleteTarget.id);
          }
          setDeleteTarget(null);
        }}
      />
    </div>
  );
};
