import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Eye,
  History,
  ImagePlus,
  Plus,
  RotateCcw,
  Save,
  Trash2,
} from 'lucide-react';
import {
  Book,
  BookVersion,
  Chapter,
  ChapterStatus,
  ConceptResource,
  ResearchSource,
} from '../types/editorial';
import { countWordsInText, formatSourceAPA7 } from '../utils/apa7';
import { BookCoverVisual, ConfirmModal } from './PWAControls';

interface BookEditorModuleProps {
  book: Book;
  books: Book[];
  versions: BookVersion[];
  sources: ResearchSource[];
  resources: ConceptResource[];
  onSelectBook: (id: string) => void;
  onSaveBook: (book: Book) => Promise<void>;
  onSaveVersion: (book: Book, label: string) => Promise<void>;
  onRestoreVersion: (version: BookVersion) => Promise<void>;
}

type EditorSection =
  | 'capitulos'
  | 'portada'
  | 'preliminares'
  | 'indice'
  | 'bibliografia'
  | 'versiones';

export const BookEditorModule: React.FC<BookEditorModuleProps> = ({
  book,
  books,
  versions,
  sources,
  resources,
  onSelectBook,
  onSaveBook,
  onSaveVersion,
  onRestoreVersion,
}) => {
  const [section, setSection] = useState<EditorSection>('capitulos');
  const [activeChapterId, setActiveChapterId] = useState<string>(
    book.chapters[0]?.id || ''
  );
  const [readingMode, setReadingMode] = useState(false);
  const [savingMsg, setSavingMsg] = useState('');
  const [versionLabel, setVersionLabel] = useState('');
  const [newQuestion, setNewQuestion] = useState('');
  const [restoreConfirm, setRestoreConfirm] = useState<BookVersion | null>(null);
  const [deleteChapterConfirm, setDeleteChapterConfirm] = useState<Chapter | null>(
    null
  );

  const sortedChapters = [...book.chapters].sort((a, b) => a.number - b.number);
  const activeChapter =
    sortedChapters.find((c) => c.id === activeChapterId) ?? sortedChapters[0];

  const bookVersions = versions
    .filter((v) => v.bookId === book.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const bookSources = sources.filter((s) => s.bookId === book.id);
  const bookResources = resources.filter((r) => r.bookId === book.id);

  const notifySaved = (msg = 'Cambios guardados en almacenamiento local.') => {
    setSavingMsg(msg);
    setTimeout(() => setSavingMsg(''), 2500);
  };

  const updateBook = async (next: Book, msg?: string) => {
    await onSaveBook(next);
    notifySaved(msg);
  };

  const updateChapter = async (updatedChapter: Chapter) => {
    const nextChapters = book.chapters.map((c) =>
      c.id === updatedChapter.id
        ? { ...updatedChapter, updatedAt: new Date().toISOString() }
        : c
    );
    await updateBook({ ...book, chapters: nextChapters });
  };

  const handleMoveChapter = async (chapterId: string, direction: -1 | 1) => {
    const ordered = [...sortedChapters];
    const idx = ordered.findIndex((c) => c.id === chapterId);
    const swapIdx = idx + direction;
    if (idx < 0 || swapIdx < 0 || swapIdx >= ordered.length) return;

    const current = ordered[idx];
    const target = ordered[swapIdx];
    ordered[idx] = { ...target, number: current.number };
    ordered[swapIdx] = { ...current, number: target.number };

    await updateBook(
      { ...book, chapters: ordered },
      'Orden de capítulos actualizado.'
    );
  };

  const handleAddChapter = async () => {
    const nextNum =
      sortedChapters.length > 0
        ? Math.max(...sortedChapters.map((c) => c.number)) + 1
        : 1;
    const newChap: Chapter = {
      id: `ch-${Date.now()}`,
      partId: book.parts[book.parts.length - 1]?.id || 'part-1',
      number: nextNum,
      title: `Nuevo capítulo ${nextNum}`,
      status: 'borrador',
      content: '',
      subchapters: [],
      reflectionQuestions: [],
      images: [],
      linkedResourceIds: [],
      updatedAt: new Date().toISOString(),
    };
    await updateBook(
      { ...book, chapters: [...book.chapters, newChap] },
      'Capítulo añadido.'
    );
    setActiveChapterId(newChap.id);
  };

  const handleUploadChapterImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeChapter) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;
      await updateChapter({
        ...activeChapter,
        images: [
          ...activeChapter.images,
          {
            id: `img-${Date.now()}`,
            caption: `Figura ${activeChapter.images.length + 1} · ${file.name}`,
            dataUrl,
          },
        ],
      });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleUploadCustomCover = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;
      await updateBook({ ...book, coverImage: dataUrl }, 'Portada personalizada actualizada.');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-5">
      {/* Top Editor Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#DDD5C4] pb-4">
        <div className="flex items-center gap-3 flex-wrap">
          <div>
            <p className="text-xs tracking-[0.14em] uppercase text-[#A68438] font-medium">
              Editor Integral de Libros
            </p>
            <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#0F213E]">
              {book.title}
            </h1>
          </div>
          <select
            aria-label="Cambiar libro en el editor"
            value={book.id}
            onChange={(e) => {
              onSelectBook(e.target.value);
              const next = books.find((b) => b.id === e.target.value);
              if (next?.chapters[0]) setActiveChapterId(next.chapters[0].id);
            }}
            className="rounded-md border border-[#D8D0BE] bg-white px-2.5 py-1.5 text-xs text-[#0F213E]"
          >
            {books.map((b) => (
              <option key={b.id} value={b.id}>
                {b.title}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {savingMsg && (
            <span className="text-xs text-[#14532D] font-medium mr-2">
              {savingMsg}
            </span>
          )}
          <button
            type="button"
            onClick={() => setReadingMode(!readingMode)}
            className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium cursor-pointer ${
              readingMode
                ? 'bg-[#0F213E] text-white border-[#0F213E]'
                : 'bg-white text-[#0F213E] border-[#D8D0BE] hover:bg-[#FAF8F3]'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            {readingMode ? 'Volver a edición' : 'Modo lectura'}
          </button>
          <button
            type="button"
            onClick={async () => {
              const label =
                versionLabel.trim() ||
                `Respaldo manual (${new Date().toLocaleTimeString('es-ES', {
                  hour: '2-digit',
                  minute: '2-digit',
                })})`;
              await onSaveVersion(book, label);
              setVersionLabel('');
              notifySaved('Instantánea guardada en historial de versiones.');
            }}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#0F213E] px-3.5 py-1.5 text-xs font-medium text-[#FAF8F3] hover:bg-[#19335E] cursor-pointer"
          >
            <Save className="w-3.5 h-3.5 text-[#C4A255]" />
            Guardar versión
          </button>
        </div>
      </div>

      {/* Editor Sub-Navigation Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto rounded-lg bg-[#EDE7D9] p-1">
        {[
          { id: 'capitulos', label: 'Capítulos y subcapítulos' },
          { id: 'portada', label: 'Portada' },
          { id: 'preliminares', label: 'Legal, Dedicatoria, Prólogo e Intro' },
          { id: 'indice', label: 'Índice automático y Partes' },
          { id: 'bibliografia', label: `Bibliografía (${bookSources.length})` },
          { id: 'versiones', label: `Versiones (${bookVersions.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSection(t.id as EditorSection)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              section === t.id
                ? 'bg-white text-[#0F213E] shadow-sm'
                : 'text-[#4A505E] hover:text-[#0F213E]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* SECTION 1: CHAPTERS & SUBCHAPTERS */}
      {section === 'capitulos' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Chapter Sidebar */}
          {!readingMode && (
            <aside className="lg:col-span-4 rounded-lg border border-[#DDD5C4] bg-white p-4 space-y-3 max-h-[75vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-[#ECE6D8] pb-2.5">
                <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#0F213E]">
                  Capítulos ({sortedChapters.length})
                </h2>
                <button
                  type="button"
                  onClick={handleAddChapter}
                  className="inline-flex items-center gap-1 rounded bg-[#0F213E] px-2.5 py-1 text-[11px] font-medium text-white hover:bg-[#19335E] cursor-pointer"
                >
                  <Plus className="w-3 h-3 text-[#C4A255]" />
                  Añadir
                </button>
              </div>

              <div className="space-y-1.5">
                {sortedChapters.map((ch, idx) => {
                  const selected = activeChapter?.id === ch.id;
                  return (
                    <div
                      key={ch.id}
                      className={`rounded-md border p-2.5 transition-colors ${
                        selected
                          ? 'border-[#0F213E] bg-[#FAF8F3]'
                          : 'border-transparent hover:bg-[#FAF8F3]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setActiveChapterId(ch.id)}
                          className="text-left flex-1 cursor-pointer"
                        >
                          <p className="text-xs font-semibold text-[#0F213E] leading-snug">
                            <span className="font-mono-tabular text-[#A68438] mr-1">
                              {ch.number}.
                            </span>
                            {ch.title}
                          </p>
                          <p className="mt-1 text-[11px] text-[#6B7280] tabular-nums">
                            {ch.status} · {countWordsInText(ch.content)} pal.
                          </p>
                        </button>
                        <div className="flex items-center gap-0.5 shrink-0">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => handleMoveChapter(ch.id, -1)}
                            className="p-1 text-[#7A8190] hover:text-[#0F213E] disabled:opacity-30 cursor-pointer"
                            aria-label={`Subir capítulo ${ch.number}`}
                          >
                            <ArrowUp className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === sortedChapters.length - 1}
                            onClick={() => handleMoveChapter(ch.id, 1)}
                            className="p-1 text-[#7A8190] hover:text-[#0F213E] disabled:opacity-30 cursor-pointer"
                            aria-label={`Bajar capítulo ${ch.number}`}
                          >
                            <ArrowDown className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </aside>
          )}

          {/* Main Chapter Workspace */}
          {activeChapter && (
            <div
              className={`${
                readingMode ? 'lg:col-span-12 max-w-3xl mx-auto w-full' : 'lg:col-span-8'
              } rounded-lg border border-[#DDD5C4] bg-white p-6 sm:p-8 space-y-6`}
            >
              {readingMode ? (
                <article className="space-y-6">
                  <p className="text-xs tracking-[0.14em] uppercase text-[#A68438]">
                    Capítulo {activeChapter.number}
                  </p>
                  <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#0F213E]">
                    {activeChapter.title}
                  </h2>
                  <div className="border-t border-[#ECE6D8] pt-6 editorial-prose-serif whitespace-pre-wrap">
                    {activeChapter.content || 'Capítulo aún sin redacción.'}
                  </div>
                  {activeChapter.subchapters.map((sub) => (
                    <section key={sub.id} className="pt-4 space-y-2">
                      <h3 className="font-editorial text-2xl font-semibold text-[#0F213E]">
                        {sub.title}
                      </h3>
                      <p className="editorial-prose whitespace-pre-wrap">{sub.content}</p>
                    </section>
                  ))}
                  {activeChapter.reflectionQuestions.length > 0 && (
                    <section className="rounded-lg border border-[#DDD5C4] bg-[#FAF8F3] p-5 space-y-2">
                      <h4 className="text-xs font-semibold uppercase tracking-[0.1em] text-[#0F213E]">
                        Preguntas de reflexión (No diagnósticas)
                      </h4>
                      <ol className="list-decimal pl-5 space-y-1.5 text-sm text-[#242832]">
                        {activeChapter.reflectionQuestions.map((q, i) => (
                          <li key={i}>{q}</li>
                        ))}
                      </ol>
                    </section>
                  )}
                </article>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 border-b border-[#ECE6D8] pb-4">
                    <div className="md:col-span-6">
                      <label className="block text-xs font-medium text-[#3A404D] mb-1">
                        Título del capítulo {activeChapter.number}
                      </label>
                      <input
                        type="text"
                        value={activeChapter.title}
                        onChange={(e) =>
                          updateChapter({ ...activeChapter, title: e.target.value })
                        }
                        className="w-full rounded-md border border-[#D8D0BE] px-3 py-2 text-sm font-medium text-[#0F213E]"
                      />
                    </div>
                    <div className="md:col-span-3">
                      <label className="block text-xs font-medium text-[#3A404D] mb-1">
                        Parte
                      </label>
                      <select
                        value={activeChapter.partId}
                        onChange={(e) =>
                          updateChapter({ ...activeChapter, partId: e.target.value })
                        }
                        className="w-full rounded-md border border-[#D8D0BE] px-2.5 py-2 text-xs"
                      >
                        {book.parts.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.romanNumeral}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="md:col-span-3">
                      <label className="block text-xs font-medium text-[#3A404D] mb-1">
                        Estado
                      </label>
                      <select
                        value={activeChapter.status}
                        onChange={(e) =>
                          updateChapter({
                            ...activeChapter,
                            status: e.target.value as ChapterStatus,
                          })
                        }
                        className="w-full rounded-md border border-[#D8D0BE] px-2.5 py-2 text-xs"
                      >
                        <option value="pendiente">Pendiente</option>
                        <option value="borrador">Borrador</option>
                        <option value="revisado">Revisado</option>
                        <option value="completo">Completo</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-medium text-[#3A404D]">
                        Cuerpo académico del capítulo
                      </label>
                      <span className="text-[11px] text-[#6B7280] font-mono-tabular tabular-nums">
                        {countWordsInText(activeChapter.content)} palabras
                      </span>
                    </div>
                    <textarea
                      rows={13}
                      value={activeChapter.content}
                      onChange={(e) =>
                        updateChapter({ ...activeChapter, content: e.target.value })
                      }
                      placeholder="Redacta aquí el desarrollo principal del capítulo..."
                      className="w-full rounded-md border border-[#D8D0BE] bg-[#FAF8F3] p-4 editorial-prose text-sm focus:outline-none focus:border-[#0F213E]"
                    />
                  </div>

                  {/* Subchapters */}
                  <div className="space-y-3 border-t border-[#ECE6D8] pt-5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#0F213E]">
                        Subcapítulos ({activeChapter.subchapters.length})
                      </h3>
                      <button
                        type="button"
                        onClick={() =>
                          updateChapter({
                            ...activeChapter,
                            subchapters: [
                              ...activeChapter.subchapters,
                              {
                                id: `sub-${Date.now()}`,
                                title: `${activeChapter.number}.${
                                  activeChapter.subchapters.length + 1
                                } Nuevo apartado`,
                                content: '',
                              },
                            ],
                          })
                        }
                        className="inline-flex items-center gap-1 rounded border border-[#D8D0BE] px-2.5 py-1 text-xs text-[#0F213E] hover:bg-[#FAF8F3] cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                        Añadir subcapítulo
                      </button>
                    </div>

                    {activeChapter.subchapters.map((sub, sIdx) => (
                      <div
                        key={sub.id}
                        className="rounded-md border border-[#E5DEC9] bg-[#FAF8F3] p-4 space-y-2.5"
                      >
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={sub.title}
                            onChange={(e) => {
                              const nextSubs = [...activeChapter.subchapters];
                              nextSubs[sIdx] = { ...sub, title: e.target.value };
                              updateChapter({ ...activeChapter, subchapters: nextSubs });
                            }}
                            className="flex-1 rounded border border-[#D8D0BE] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0F213E]"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateChapter({
                                ...activeChapter,
                                subchapters: activeChapter.subchapters.filter(
                                  (x) => x.id !== sub.id
                                ),
                              })
                            }
                            className="p-1 text-[#7A8190] hover:text-[#9A3412] cursor-pointer"
                            aria-label="Eliminar subcapítulo"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <textarea
                          rows={4}
                          value={sub.content}
                          onChange={(e) => {
                            const nextSubs = [...activeChapter.subchapters];
                            nextSubs[sIdx] = { ...sub, content: e.target.value };
                            updateChapter({ ...activeChapter, subchapters: nextSubs });
                          }}
                          className="w-full rounded border border-[#D8D0BE] bg-white p-3 text-xs leading-relaxed"
                          placeholder="Contenido del subcapítulo..."
                        />
                      </div>
                    ))}
                  </div>

                  {/* Images & Linked Concept Resources */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 border-t border-[#ECE6D8] pt-5">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#0F213E]">
                          Imágenes del capítulo ({activeChapter.images.length})
                        </h3>
                        <label className="inline-flex items-center gap-1 rounded border border-[#D8D0BE] px-2.5 py-1 text-xs text-[#0F213E] hover:bg-[#FAF8F3] cursor-pointer">
                          <ImagePlus className="w-3.5 h-3.5 text-[#A68438]" />
                          Insertar imagen
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleUploadChapterImage}
                            className="sr-only"
                          />
                        </label>
                      </div>
                      {activeChapter.images.map((img, iIdx) => (
                        <div
                          key={img.id}
                          className="rounded border border-[#E5DEC9] p-2.5 space-y-2"
                        >
                          <img
                            src={img.dataUrl}
                            alt={img.caption}
                            className="w-full h-32 object-cover rounded"
                          />
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={img.caption}
                              onChange={(e) => {
                                const nextImgs = [...activeChapter.images];
                                nextImgs[iIdx] = { ...img, caption: e.target.value };
                                updateChapter({ ...activeChapter, images: nextImgs });
                              }}
                              className="flex-1 rounded border border-[#D8D0BE] px-2 py-1 text-[11px]"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                updateChapter({
                                  ...activeChapter,
                                  images: activeChapter.images.filter(
                                    (x) => x.id !== img.id
                                  ),
                                })
                              }
                              className="p-1 text-[#7A8190] hover:text-[#9A3412] cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="space-y-3">
                      <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#0F213E]">
                        Mapas y cuadros vinculados al capítulo
                      </h3>
                      {bookResources.length === 0 ? (
                        <p className="text-xs text-[#5A6170]">
                          Crea recursos en el módulo Mapas conceptuales para vincularlos aquí.
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {bookResources.map((res) => {
                            const checked = activeChapter.linkedResourceIds.includes(
                              res.id
                            );
                            return (
                              <label
                                key={res.id}
                                className="flex items-start gap-2 rounded border border-[#ECE6D8] p-2.5 text-xs cursor-pointer hover:bg-[#FAF8F3]"
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => {
                                    const nextIds = checked
                                      ? activeChapter.linkedResourceIds.filter(
                                          (x) => x !== res.id
                                        )
                                      : [...activeChapter.linkedResourceIds, res.id];
                                    updateChapter({
                                      ...activeChapter,
                                      linkedResourceIds: nextIds,
                                    });
                                  }}
                                />
                                <span>
                                  <strong className="text-[#0F213E]">{res.title}</strong>
                                  <span className="block text-[11px] text-[#5A6170]">
                                    {res.type.replace('_', ' ')}
                                  </span>
                                </span>
                              </label>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Reflection Exercises */}
                  <div className="space-y-3 border-t border-[#ECE6D8] pt-5">
                    <div>
                      <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#0F213E]">
                        Ejercicios y preguntas de reflexión
                      </h3>
                      <p className="text-[11px] text-[#5A6170]">
                        Orientados a la comprensión humana y el diálogo; nunca se redactan como autodiagnóstico clínico.
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newQuestion}
                        onChange={(e) => setNewQuestion(e.target.value)}
                        placeholder="Escribe una pregunta reflexiva para este capítulo..."
                        className="flex-1 rounded-md border border-[#D8D0BE] px-3 py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!newQuestion.trim()) return;
                          updateChapter({
                            ...activeChapter,
                            reflectionQuestions: [
                              ...activeChapter.reflectionQuestions,
                              newQuestion.trim(),
                            ],
                          });
                          setNewQuestion('');
                        }}
                        className="rounded-md bg-[#0F213E] px-3 py-1.5 text-xs font-medium text-white cursor-pointer"
                      >
                        Agregar
                      </button>
                    </div>
                    {activeChapter.reflectionQuestions.map((q, qIdx) => (
                      <div
                        key={qIdx}
                        className="flex items-center justify-between gap-2 rounded bg-[#FAF8F3] border border-[#ECE6D8] px-3 py-2 text-xs"
                      >
                        <span>
                          {qIdx + 1}. {q}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateChapter({
                              ...activeChapter,
                              reflectionQuestions:
                                activeChapter.reflectionQuestions.filter(
                                  (_, i) => i !== qIdx
                                ),
                            })
                          }
                          className="text-[#7A8190] hover:text-[#9A3412] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>

                  {book.chapters.length > 1 && (
                    <div className="flex justify-end border-t border-[#ECE6D8] pt-4">
                      <button
                        type="button"
                        onClick={() => setDeleteChapterConfirm(activeChapter)}
                        className="inline-flex items-center gap-1.5 text-xs text-[#9A3412] hover:underline cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Eliminar este capítulo
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      )}

      {/* SECTION 2: PORTADA */}
      {section === 'portada' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 rounded-lg border border-[#DDD5C4] bg-white p-6">
          <div className="lg:col-span-4 max-w-xs mx-auto w-full">
            <BookCoverVisual
              title={book.title}
              subtitle={book.subtitle}
              author={book.author}
              coverImage={book.coverImage}
            />
          </div>
          <div className="lg:col-span-8 space-y-4">
            <h2 className="font-editorial text-2xl font-semibold text-[#0F213E]">
              Identidad de portada
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#3A404D] mb-1">
                  Título principal
                </label>
                <input
                  type="text"
                  value={book.title}
                  onChange={(e) => updateBook({ ...book, title: e.target.value })}
                  className="w-full rounded-md border border-[#D8D0BE] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#3A404D] mb-1">
                  Autor
                </label>
                <input
                  type="text"
                  value={book.author}
                  onChange={(e) => updateBook({ ...book, author: e.target.value })}
                  className="w-full rounded-md border border-[#D8D0BE] px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#3A404D] mb-1">
                  Subtítulo
                </label>
                <input
                  type="text"
                  value={book.subtitle}
                  onChange={(e) => updateBook({ ...book, subtitle: e.target.value })}
                  className="w-full rounded-md border border-[#D8D0BE] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="pt-2 space-y-2">
              <p className="text-xs font-medium text-[#3A404D]">
                Seleccionar fondo de colección o cargar imagen propia
              </p>
              <div className="flex flex-wrap gap-2">
                {[
                  {
                    label: 'Neurodiversidad',
                    url: '/src/assets/images/cover_autismo_adultos_1797431321073.jpg',
                  },
                  {
                    label: 'Trauma y Apego',
                    url: '/src/assets/images/cover_trauma_apego_1797431323915.jpg',
                  },
                  {
                    label: 'Filosofía Existencial',
                    url: '/src/assets/images/cover_filosofia_existencial_1797431324121.jpg',
                  },
                ].map((preset) => (
                  <button
                    key={preset.url}
                    type="button"
                    onClick={() => updateBook({ ...book, coverImage: preset.url })}
                    className={`rounded-md border px-3 py-1.5 text-xs cursor-pointer ${
                      book.coverImage === preset.url
                        ? 'border-[#0F213E] bg-[#0F213E] text-white'
                        : 'border-[#D8D0BE] bg-[#FAF8F3] text-[#0F213E]'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
                <label className="inline-flex items-center gap-1.5 rounded-md border border-[#D8D0BE] bg-white px-3 py-1.5 text-xs text-[#0F213E] cursor-pointer hover:bg-[#FAF8F3]">
                  <ImagePlus className="w-3.5 h-3.5 text-[#A68438]" />
                  Subir imagen propia
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleUploadCustomCover}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 3: PRELIMINARES Y BIOGRAFÍA */}
      {section === 'preliminares' && (
        <div className="rounded-lg border border-[#DDD5C4] bg-white p-6 space-y-5">
          {[
            { key: 'legalPage', label: 'Página legal y créditos editoriales', rows: 4 },
            { key: 'dedication', label: 'Dedicatoria', rows: 3 },
            { key: 'prologue', label: 'Prólogo', rows: 6 },
            { key: 'introduction', label: 'Introducción general', rows: 6 },
            { key: 'authorBiography', label: 'Biografía del autor', rows: 4 },
          ].map((field) => (
            <div key={field.key}>
              <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#0F213E] mb-1.5">
                {field.label}
              </label>
              <textarea
                rows={field.rows}
                value={
                  book.frontMatter[field.key as keyof Book['frontMatter']]
                }
                onChange={(e) =>
                  updateBook({
                    ...book,
                    frontMatter: {
                      ...book.frontMatter,
                      [field.key]: e.target.value,
                    },
                  })
                }
                className="w-full rounded-md border border-[#D8D0BE] bg-[#FAF8F3] p-3.5 editorial-prose text-sm"
              />
            </div>
          ))}
        </div>
      )}

      {/* SECTION 4: ÍNDICE AUTOMÁTICO */}
      {section === 'indice' && (
        <div className="rounded-lg border border-[#DDD5C4] bg-white p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-[#ECE6D8] pb-3">
            <div>
              <h2 className="font-editorial text-2xl font-semibold text-[#0F213E]">
                Índice automático y estructura por partes
              </h2>
              <p className="text-xs text-[#5A6170]">
                Este índice se actualiza en tiempo real y genera hipervínculos internos en el PDF compilado.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                updateBook({
                  ...book,
                  parts: [
                    ...book.parts,
                    {
                      id: `part-${Date.now()}`,
                      romanNumeral: `PARTE ${book.parts.length + 1}`,
                      title: 'NUEVA SECCIÓN TEMÁTICA',
                      summary: '',
                    },
                  ],
                })
              }
              className="inline-flex items-center gap-1 rounded-md border border-[#D8D0BE] px-3 py-1.5 text-xs font-medium text-[#0F213E] hover:bg-[#FAF8F3] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Añadir Parte
            </button>
          </div>

          <div className="space-y-6">
            {book.parts.map((part, pIdx) => {
              const partChapters = sortedChapters.filter(
                (c) => c.partId === part.id
              );
              return (
                <div key={part.id} className="space-y-2.5 border-b border-[#ECE6D8] pb-4">
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                    <input
                      type="text"
                      value={part.romanNumeral}
                      onChange={(e) => {
                        const nextParts = [...book.parts];
                        nextParts[pIdx] = { ...part, romanNumeral: e.target.value };
                        updateBook({ ...book, parts: nextParts });
                      }}
                      className="sm:col-span-2 rounded border border-[#D8D0BE] px-2.5 py-1 text-xs font-semibold text-[#A68438]"
                    />
                    <input
                      type="text"
                      value={part.title}
                      onChange={(e) => {
                        const nextParts = [...book.parts];
                        nextParts[pIdx] = { ...part, title: e.target.value };
                        updateBook({ ...book, parts: nextParts });
                      }}
                      className="sm:col-span-10 rounded border border-[#D8D0BE] px-2.5 py-1 text-xs font-semibold text-[#0F213E]"
                    />
                  </div>
                  <ul className="pl-4 space-y-1 text-xs text-[#242832]">
                    {partChapters.map((c) => (
                      <li key={c.id} className="flex items-center justify-between py-1">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveChapterId(c.id);
                            setSection('capitulos');
                          }}
                          className="hover:underline text-left cursor-pointer"
                        >
                          <span className="font-mono-tabular text-[#5A6170] mr-2">
                            {c.number}.
                          </span>
                          {c.title}
                        </button>
                        <span className="text-[11px] text-[#7A8190] tabular-nums">
                          {countWordsInText(c.content)} palabras
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SECTION 5: BIBLIOGRAFÍA */}
      {section === 'bibliografia' && (
        <div className="rounded-lg border border-[#DDD5C4] bg-white p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-[#ECE6D8] pb-3">
            <BookOpen className="w-4 h-4 text-[#A68438]" />
            <h2 className="font-editorial text-2xl font-semibold text-[#0F213E]">
              Bibliografía científica compilada (APA 7)
            </h2>
          </div>
          {bookSources.length === 0 ? (
            <p className="text-xs text-[#5A6170]">
              Agrega fuentes en el módulo Investigación documental vinculadas a este libro para compilarlas automáticamente aquí y en el PDF.
            </p>
          ) : (
            <div className="space-y-3">
              {bookSources
                .sort((a, b) =>
                  (a.authors[0] || a.title).localeCompare(
                    b.authors[0] || b.title,
                    'es'
                  )
                )
                .map((src) => (
                  <p
                    key={src.id}
                    className="text-xs text-[#242832] pl-6 -indent-6 leading-relaxed"
                  >
                    {formatSourceAPA7(src)}
                  </p>
                ))}
            </div>
          )}
        </div>
      )}

      {/* SECTION 6: VERSIONES Y RECUPERACIÓN */}
      {section === 'versiones' && (
        <div className="rounded-lg border border-[#DDD5C4] bg-white p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#ECE6D8] pb-4">
            <div>
              <h2 className="font-editorial text-2xl font-semibold text-[#0F213E]">
                Historial de versiones y recuperación de borradores
              </h2>
              <p className="text-xs text-[#5A6170]">
                Crea puntos de restauración antes de reorganizar capítulos o realizar revisiones mayores.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={versionLabel}
                onChange={(e) => setVersionLabel(e.target.value)}
                placeholder="Etiqueta de versión..."
                className="rounded-md border border-[#D8D0BE] px-3 py-1.5 text-xs"
              />
              <button
                type="button"
                onClick={async () => {
                  await onSaveVersion(
                    book,
                    versionLabel.trim() || `Instantánea ${bookVersions.length + 1}`
                  );
                  setVersionLabel('');
                  notifySaved('Versión registrada.');
                }}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#0F213E] px-3.5 py-1.5 text-xs font-medium text-white cursor-pointer"
              >
                <History className="w-3.5 h-3.5 text-[#C4A255]" />
                Crear instantánea
              </button>
            </div>
          </div>

          {bookVersions.length === 0 ? (
            <p className="text-xs text-[#5A6170]">Aún no hay versiones guardadas para este libro.</p>
          ) : (
            <div className="divide-y divide-[#ECE6D8]">
              {bookVersions.map((ver) => (
                <div
                  key={ver.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-medium text-[#0F213E]">{ver.label}</p>
                    <p className="text-xs text-[#5A6170] font-mono-tabular tabular-nums">
                      {new Date(ver.createdAt).toLocaleString('es-ES')} ·{' '}
                      {ver.wordCount.toLocaleString('es-ES')} palabras ·{' '}
                      {ver.snapshot.chapters.length} capítulos
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRestoreConfirm(ver)}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#D8D0BE] px-3 py-1.5 text-xs font-medium text-[#0F213E] hover:bg-[#FAF8F3] cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Recuperar este borrador
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <ConfirmModal
        open={!!restoreConfirm}
        title="Restaurar versión anterior"
        description={`¿Deseas restaurar el manuscrito a la versión "${restoreConfirm?.label}"? Se guardará automáticamente un respaldo del estado actual antes de restaurar.`}
        confirmLabel="Restaurar versión"
        onCancel={() => setRestoreConfirm(null)}
        onConfirm={async () => {
          if (restoreConfirm) {
            await onSaveVersion(book, 'Respaldo automático previo a restauración');
            await onRestoreVersion(restoreConfirm);
          }
          setRestoreConfirm(null);
        }}
      />

      <ConfirmModal
        open={!!deleteChapterConfirm}
        title="Eliminar capítulo"
        description={`¿Confirmas eliminar el capítulo "${deleteChapterConfirm?.title}"?`}
        confirmLabel="Eliminar capítulo"
        danger
        onCancel={() => setDeleteChapterConfirm(null)}
        onConfirm={async () => {
          if (deleteChapterConfirm) {
            const remaining = book.chapters
              .filter((c) => c.id !== deleteChapterConfirm.id)
              .sort((a, b) => a.number - b.number)
              .map((c, idx) => ({ ...c, number: idx + 1 }));
            await updateBook({ ...book, chapters: remaining }, 'Capítulo eliminado.');
            if (remaining[0]) setActiveChapterId(remaining[0].id);
          }
          setDeleteChapterConfirm(null);
        }}
      />
    </div>
  );
};
