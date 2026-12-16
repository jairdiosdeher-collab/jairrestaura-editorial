import React, { useState } from 'react';
import {
  Check,
  Copy,
  Save,
  Sparkles,
  Trash2,
  BookOpen,
} from 'lucide-react';
import { AiLabNote, Book, ResearchSource } from '../types/editorial';
import { formatSourceAPA7 } from '../utils/apa7';

interface AiLabModuleProps {
  books: Book[];
  activeBookId: string;
  sources: ResearchSource[];
  aiNotes: AiLabNote[];
  onSaveAiNote: (note: AiLabNote) => Promise<void>;
  onDeleteAiNote: (id: string) => Promise<void>;
  onApplyToChapter: (
    bookId: string,
    chapterId: string,
    mode: 'append' | 'replace',
    text: string
  ) => Promise<void>;
}

const EDITORIAL_TASKS = [
  'Proponer títulos y subtítulos académicos',
  'Diseñar o refinar índice del libro',
  'Redactar introducción o prólogo',
  'Desarrollar capítulo extenso con rigor',
  'Ampliar argumentos y explicar conceptos complejos',
  'Incorporar perspectivas de distintas corrientes o autores',
  'Proponer caso clínico ilustrativo ficticio (pedagógico)',
  'Crear conclusiones y preguntas de reflexión',
  'Revisar coherencia, estilo académico y evitar repeticiones',
  'Revisar presentación y consistencia de referencias APA 7',
];

export const AiLabModule: React.FC<AiLabModuleProps> = ({
  books,
  activeBookId,
  sources,
  aiNotes,
  onSaveAiNote,
  onDeleteAiNote,
  onApplyToChapter,
}) => {
  const [selectedBookId, setSelectedBookId] = useState(
    activeBookId || books[0]?.id || ''
  );
  const selectedBook = books.find((b) => b.id === selectedBookId) ?? books[0];
  const [selectedChapterId, setSelectedChapterId] = useState(
    selectedBook?.chapters[0]?.id || ''
  );
  const selectedChapter = selectedBook?.chapters.find(
    (c) => c.id === selectedChapterId
  );

  const [task, setTask] = useState(EDITORIAL_TASKS[3]);
  const [instructions, setInstructions] = useState('');
  const [includeChapterDraft, setIncludeChapterDraft] = useState(true);
  const [includeVerifiedSources, setIncludeVerifiedSources] = useState(true);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [resultText, setResultText] = useState('');
  const [resultDisclaimer, setResultDisclaimer] = useState('');
  const [copied, setCopied] = useState(false);
  const [statusFeedback, setStatusFeedback] = useState('');

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    setStatusFeedback('');

    const bookSources = sources.filter(
      (s) =>
        s.bookId === selectedBook?.id &&
        (!selectedChapterId || !s.chapterId || s.chapterId === selectedChapterId)
    );
    const sourcesSummary = includeVerifiedSources
      ? bookSources
          .slice(0, 8)
          .map((s) => `- ${formatSourceAPA7(s)} (${s.excerpt.slice(0, 180)})`)
          .join('\n')
      : '';

    try {
      const response = await fetch('/api/ai/editorial', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          task,
          bookTitle: selectedBook?.title,
          editorialLine: selectedBook?.editorialLine,
          chapterTitle: selectedChapter
            ? `Capítulo ${selectedChapter.number}: ${selectedChapter.title}`
            : '',
          currentText: includeChapterDraft ? selectedChapter?.content || '' : '',
          instructions,
          sourcesSummary,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'No fue posible generar la propuesta editorial.');
      }
      setResultText(data.text || '');
      setResultDisclaimer(
        data.disclaimer ||
          'Borrador asistido por IA: requiere verificación científica y criterio editorial.'
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Error de conexión al consultar el asistente de escritura.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToLabNotes = async () => {
    if (!resultText.trim()) return;
    await onSaveAiNote({
      id: `ai-${Date.now()}`,
      bookId: selectedBook?.id,
      chapterId: selectedChapter?.id,
      task,
      promptSummary: instructions || selectedChapter?.title || task,
      content: resultText,
      disclaimer: resultDisclaimer,
      createdAt: new Date().toISOString(),
    });
    setStatusFeedback('Borrador guardado en el historial local del Laboratorio.');
  };

  const handleSendToChapter = async (mode: 'append' | 'replace') => {
    if (!selectedBook || !selectedChapter || !resultText.trim()) return;
    await onApplyToChapter(selectedBook.id, selectedChapter.id, mode, resultText);
    setStatusFeedback(
      mode === 'append'
        ? `Texto añadido al final del Capítulo ${selectedChapter.number}.`
        : `Contenido del Capítulo ${selectedChapter.number} actualizado con el borrador.`
    );
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DDD5C4] pb-4">
        <p className="text-xs tracking-[0.14em] uppercase text-[#A68438] font-medium">
          Módulo de Asistencia Editorial
        </p>
        <h1 className="mt-1 font-editorial text-3xl font-semibold text-[#0F213E]">
          Laboratorio de escritura con IA
        </h1>
        <p className="mt-1 text-xs text-[#5A6170]">
          La inteligencia artificial actúa como apoyo de estructuración y redacción. Nunca sustituye la verificación científica ni presenta resultados generados como investigación clínica validada.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleGenerate}
          className="lg:col-span-5 rounded-lg border border-[#DDD5C4] bg-white p-5 space-y-4 self-start"
        >
          <div>
            <label className="block text-xs font-medium text-[#3A404D] mb-1">
              Proyecto editorial
            </label>
            <select
              value={selectedBook?.id || ''}
              onChange={(e) => {
                const nextId = e.target.value;
                setSelectedBookId(nextId);
                const nextBook = books.find((b) => b.id === nextId);
                setSelectedChapterId(nextBook?.chapters[0]?.id || '');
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

          <div>
            <label className="block text-xs font-medium text-[#3A404D] mb-1">
              Capítulo de trabajo
            </label>
            <select
              value={selectedChapterId}
              onChange={(e) => setSelectedChapterId(e.target.value)}
              className="w-full rounded-md border border-[#D8D0BE] px-3 py-2 text-xs text-[#0F213E]"
            >
              {selectedBook?.chapters.map((ch) => (
                <option key={ch.id} value={ch.id}>
                  Cap. {ch.number}. {ch.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#3A404D] mb-1">
              Función editorial solicitada
            </label>
            <select
              value={task}
              onChange={(e) => setTask(e.target.value)}
              className="w-full rounded-md border border-[#D8D0BE] px-3 py-2 text-xs text-[#0F213E]"
            >
              {EDITORIAL_TASKS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#3A404D] mb-1">
              Indicaciones académicas y enfoque deseado
            </label>
            <textarea
              rows={4}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="Ej. Desarrolla tres subapartados claros sobre el impacto emocional del diagnóstico tardío..."
              className="w-full rounded-md border border-[#D8D0BE] bg-[#FAF8F3] px-3 py-2 text-xs text-[#1A1D24]"
            />
          </div>

          <div className="space-y-2 text-xs text-[#3A404D]">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={includeChapterDraft}
                onChange={(e) => setIncludeChapterDraft(e.target.checked)}
              />
              Incluir el borrador actual del capítulo como contexto
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={includeVerifiedSources}
                onChange={(e) => setIncludeVerifiedSources(e.target.checked)}
              />
              Incluir fuentes APA 7 verificadas del proyecto
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-[#0F213E] px-4 py-2.5 text-xs font-medium text-[#FAF8F3] hover:bg-[#19335E] disabled:opacity-60 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#C4A255]" />
            {loading ? 'Generando propuesta editorial...' : 'Generar borrador asistido'}
          </button>

          {errorMsg && (
            <p className="text-xs text-[#9A3412] bg-[#FEF2F2] border border-[#FECACA] rounded p-3 leading-relaxed">
              {errorMsg}
            </p>
          )}
        </form>

        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-lg border border-[#DDD5C4] bg-white p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ECE6D8] pb-3">
              <h2 className="font-editorial text-xl font-semibold text-[#0F213E]">
                Mesa de trabajo del asistente
              </h2>
              {resultText && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(resultText);
                      setCopied(true);
                      setTimeout(() => setCopied(false), 1800);
                    }}
                    className="inline-flex items-center gap-1 rounded border border-[#D8D0BE] px-2.5 py-1 text-xs text-[#0F213E] hover:bg-[#FAF8F3] cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? 'Copiado' : 'Copiar'}
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveToLabNotes}
                    className="inline-flex items-center gap-1 rounded border border-[#D8D0BE] px-2.5 py-1 text-xs text-[#0F213E] hover:bg-[#FAF8F3] cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    Guardar nota
                  </button>
                  {selectedChapter && (
                    <button
                      type="button"
                      onClick={() => handleSendToChapter('append')}
                      className="inline-flex items-center gap-1 rounded bg-[#0F213E] px-3 py-1 text-xs text-[#FAF8F3] hover:bg-[#19335E] cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-[#C4A255]" />
                      Añadir a Cap. {selectedChapter.number}
                    </button>
                  )}
                </div>
              )}
            </div>

            {resultText ? (
              <>
                <textarea
                  rows={14}
                  value={resultText}
                  onChange={(e) => setResultText(e.target.value)}
                  className="w-full rounded-md border border-[#E5DEC9] bg-[#FAF8F3] p-4 editorial-prose text-sm focus:outline-none focus:border-[#0F213E]"
                />
                {resultDisclaimer && (
                  <p className="text-[11px] text-[#5A6170] italic">{resultDisclaimer}</p>
                )}
              </>
            ) : (
              <div className="py-14 text-center text-xs text-[#5A6170]">
                Selecciona una función editorial, define tus indicaciones y genera un borrador para editarlo aquí o enviarlo al libro.
              </div>
            )}

            {statusFeedback && (
              <p className="text-xs font-medium text-[#14532D] bg-[#F0FDF4] border border-[#BBF7D0] rounded px-3 py-2">
                {statusFeedback}
              </p>
            )}
          </div>

          <div className="rounded-lg border border-[#DDD5C4] bg-white p-5 space-y-3">
            <h3 className="font-editorial text-lg font-semibold text-[#0F213E]">
              Textos guardados para continuar posteriormente ({aiNotes.length})
            </h3>
            {aiNotes.length === 0 ? (
              <p className="text-xs text-[#5A6170]">
                Los borradores guardados en el laboratorio aparecerán aquí para reutilizarlos sin conexión.
              </p>
            ) : (
              <div className="divide-y divide-[#ECE6D8]">
                {aiNotes.map((note) => (
                  <div key={note.id} className="py-3 flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setResultText(note.content);
                        setResultDisclaimer(note.disclaimer);
                      }}
                      className="text-left flex-1 cursor-pointer"
                    >
                      <p className="text-xs font-semibold text-[#0F213E]">{note.task}</p>
                      <p className="text-xs text-[#5A6170] line-clamp-2 mt-0.5">{note.content}</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteAiNote(note.id)}
                      className="p-1 text-[#7A8190] hover:text-[#9A3412] cursor-pointer"
                      aria-label="Eliminar borrador guardado"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
