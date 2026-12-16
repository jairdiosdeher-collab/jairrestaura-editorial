import React, { useState } from 'react';
import {
  BookMarked,
  CheckCircle2,
  ExternalLink,
  FileUp,
  Plus,
  Search,
  Trash2,
  Download,
} from 'lucide-react';
import {
  Book,
  CitationKind,
  EpistemicType,
  ResearchDocument,
  ResearchSource,
  SourceType,
} from '../types/editorial';
import { formatSourceAPA7, getEpistemicLabel } from '../utils/apa7';
import { ConfirmModal } from './PWAControls';

interface ResearchModuleProps {
  books: Book[];
  activeBookId: string;
  sources: ResearchSource[];
  documents: ResearchDocument[];
  onAddSource: (src: ResearchSource) => Promise<void>;
  onDeleteSource: (id: string) => Promise<void>;
  onAddDocument: (doc: ResearchDocument) => Promise<void>;
  onDeleteDocument: (id: string) => Promise<void>;
}

interface RemoteSearchItem {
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

export const ResearchModule: React.FC<ResearchModuleProps> = ({
  books,
  activeBookId,
  sources,
  documents,
  onAddSource,
  onDeleteSource,
  onAddDocument,
  onDeleteDocument,
}) => {
  const activeBook = books.find((b) => b.id === activeBookId) ?? books[0];
  const [tab, setTab] = useState<'fuentes' | 'buscador' | 'documentos'>('fuentes');

  const [filterBookId, setFilterBookId] = useState<string>(activeBook?.id || 'all');
  const [filterChapterId, setFilterChapterId] = useState<string>('all');
  const [filterEpistemic, setFilterEpistemic] = useState<string>('all');
  const [localQuery, setLocalQuery] = useState('');

  const [searchQuery, setSearchQuery] = useState('autism adults camouflaging');
  const [provider, setProvider] = useState<'openalex' | 'crossref'>('openalex');
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [remoteResults, setRemoteResults] = useState<RemoteSearchItem[]>([]);

  const [showNewForm, setShowNewForm] = useState(false);
  const [title, setTitle] = useState('');
  const [authorsText, setAuthorsText] = useState('');
  const [year, setYear] = useState('');
  const [sourceType, setSourceType] = useState<SourceType>('articulo');
  const [journalOrPublisher, setJournalOrPublisher] = useState('');
  const [volumeIssue, setVolumeIssue] = useState('');
  const [pages, setPages] = useState('');
  const [doi, setDoi] = useState('');
  const [url, setUrl] = useState('');
  const [chapterId, setChapterId] = useState('');
  const [citationKind, setCitationKind] = useState<CitationKind>('parafraseo');
  const [epistemicType, setEpistemicType] =
    useState<EpistemicType>('evidencia_cientifica');
  const [excerpt, setExcerpt] = useState('');
  const [pageRef, setPageRef] = useState('');
  const [notes, setNotes] = useState('');

  const [confirmDelete, setConfirmDelete] = useState<{
    kind: 'source' | 'doc';
    id: string;
    label: string;
  } | null>(null);

  const [docNotes, setDocNotes] = useState('');
  const [docChapterId, setDocChapterId] = useState('');
  const [docError, setDocError] = useState('');

  const selectedBookForChapter =
    books.find((b) => b.id === (filterBookId === 'all' ? activeBook?.id : filterBookId)) ??
    activeBook;

  const filteredSources = sources.filter((s) => {
    if (filterBookId !== 'all' && s.bookId !== filterBookId) return false;
    if (filterChapterId !== 'all' && s.chapterId !== filterChapterId) return false;
    if (filterEpistemic !== 'all' && s.epistemicType !== filterEpistemic) return false;
    if (localQuery.trim()) {
      const q = localQuery.toLowerCase();
      return (
        s.title.toLowerCase().includes(q) ||
        s.authors.join(' ').toLowerCase().includes(q) ||
        s.excerpt.toLowerCase().includes(q) ||
        s.notes.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleRemoteSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearching(true);
    setSearchError('');
    try {
      const res = await fetch(
        `/api/research/search?q=${encodeURIComponent(searchQuery.trim())}&provider=${provider}`
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'No se pudo completar la búsqueda científica.');
      }
      setRemoteResults(data.results || []);
    } catch (err) {
      setSearchError(
        err instanceof Error
          ? err.message
          : 'Sin conexión o error de red al consultar la base académica.'
      );
    } finally {
      setSearching(false);
    }
  };

  const handleImportRemoteItem = async (item: RemoteSearchItem) => {
    if (!activeBook) return;
    const newSource: ResearchSource = {
      id: `src-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      bookId: activeBook.id,
      chapterId: chapterId || undefined,
      title: item.title,
      authors: item.authors.length > 0 ? item.authors : ['Autor sin especificar'],
      year: item.year,
      sourceType: 'articulo',
      journalOrPublisher: item.journalOrPublisher,
      doi: item.doi,
      url: item.url,
      citationKind: 'referencia_general',
      epistemicType: 'evidencia_cientifica',
      excerpt: item.abstract || 'Resumen no provisto por el índice remoto; revisar texto completo original.',
      notes: `Importado desde ${item.provider}. Verificar lectura directa antes de citar textualmente.`,
      verifiedByAuthor: true,
      createdAt: new Date().toISOString(),
    };
    await onAddSource(newSource);
    setTab('fuentes');
  };

  const handleCreateManualSource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeBook || !title.trim()) return;
    const parsedAuthors = authorsText
      .split(';')
      .map((a) => a.trim())
      .filter(Boolean);

    const newSource: ResearchSource = {
      id: `src-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      bookId: activeBook.id,
      chapterId: chapterId || undefined,
      title: title.trim(),
      authors: parsedAuthors.length > 0 ? parsedAuthors : ['Autor institucional'],
      year: year.trim() ? Number(year.trim()) || null : null,
      sourceType,
      journalOrPublisher: journalOrPublisher.trim() || 'Fuente editorial',
      volumeIssue: volumeIssue.trim() || undefined,
      pages: pages.trim() || undefined,
      doi: doi.trim() || undefined,
      url: url.trim() || undefined,
      citationKind,
      epistemicType,
      excerpt: excerpt.trim(),
      pageRef: pageRef.trim() || undefined,
      notes: notes.trim(),
      verifiedByAuthor: true,
      createdAt: new Date().toISOString(),
    };
    await onAddSource(newSource);
    setTitle('');
    setAuthorsText('');
    setYear('');
    setJournalOrPublisher('');
    setVolumeIssue('');
    setPages('');
    setDoi('');
    setUrl('');
    setExcerpt('');
    setPageRef('');
    setNotes('');
    setShowNewForm(false);
  };

  const handleUploadDocument = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDocError('');
    const file = e.target.files?.[0];
    if (!file || !activeBook) return;
    if (file.size > 12 * 1024 * 1024) {
      setDocError('El archivo supera el límite local recomendado de 12 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;
      const docItem: ResearchDocument = {
        id: `doc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        bookId: activeBook.id,
        chapterId: docChapterId || undefined,
        fileName: file.name,
        mimeType: file.type || 'application/pdf',
        sizeBytes: file.size,
        extractedNotes: docNotes.trim() || 'Documento PDF/texto incorporado al repositorio documental local.',
        dataUrl,
        addedAt: new Date().toISOString(),
      };
      await onAddDocument(docItem);
      setDocNotes('');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#DDD5C4] pb-4">
        <div>
          <p className="text-xs tracking-[0.14em] uppercase text-[#A68438] font-medium">
            Módulo de Investigación Documental
          </p>
          <h1 className="mt-1 font-editorial text-3xl font-semibold text-[#0F213E]">
            Fuentes científicas, citas APA 7 y documentos
          </h1>
          <p className="mt-1 text-xs text-[#5A6170]">
            Diferencia evidencia científica, hipótesis, interpretación y reflexión personal sin inventar referencias ni DOI.
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-[#EDE7D9] p-1 self-start">
          {[
            { id: 'fuentes', label: `Repositorio (${sources.length})` },
            { id: 'buscador', label: 'Buscador científico' },
            { id: 'documentos', label: `PDFs y archivos (${documents.length})` },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as typeof tab)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tab === item.id
                  ? 'bg-white text-[#0F213E] shadow-sm'
                  : 'text-[#4A505E] hover:text-[#0F213E]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'fuentes' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#DDD5C4] bg-white p-4">
            <div className="flex flex-wrap items-center gap-2.5 flex-1">
              <div className="relative min-w-[200px] flex-1 max-w-xs">
                <Search className="w-3.5 h-3.5 text-[#7A8190] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={localQuery}
                  onChange={(e) => setLocalQuery(e.target.value)}
                  placeholder="Buscar autor, título o cita..."
                  className="w-full rounded-md border border-[#D8D0BE] bg-[#FAF8F3] pl-8 pr-3 py-1.5 text-xs text-[#1A1D24] focus:outline-none focus:border-[#0F213E]"
                />
              </div>

              <select
                aria-label="Filtrar por libro"
                value={filterBookId}
                onChange={(e) => {
                  setFilterBookId(e.target.value);
                  setFilterChapterId('all');
                }}
                className="rounded-md border border-[#D8D0BE] bg-white px-2.5 py-1.5 text-xs text-[#0F213E]"
              >
                <option value="all">Todos los libros</option>
                {books.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.title}
                  </option>
                ))}
              </select>

              {selectedBookForChapter && (
                <select
                  aria-label="Filtrar por capítulo"
                  value={filterChapterId}
                  onChange={(e) => setFilterChapterId(e.target.value)}
                  className="rounded-md border border-[#D8D0BE] bg-white px-2.5 py-1.5 text-xs text-[#0F213E] max-w-[220px]"
                >
                  <option value="all">Todos los capítulos</option>
                  {selectedBookForChapter.chapters.map((ch) => (
                    <option key={ch.id} value={ch.id}>
                      Cap. {ch.number}: {ch.title}
                    </option>
                  ))}
                </select>
              )}

              <select
                aria-label="Filtrar por tipo epistémico"
                value={filterEpistemic}
                onChange={(e) => setFilterEpistemic(e.target.value)}
                className="rounded-md border border-[#D8D0BE] bg-white px-2.5 py-1.5 text-xs text-[#0F213E]"
              >
                <option value="all">Todo nivel epistémico</option>
                <option value="evidencia_cientifica">Evidencia científica</option>
                <option value="hipotesis">Hipótesis teórica</option>
                <option value="interpretacion">Interpretación clínica / filosófica</option>
                <option value="reflexion_personal">Reflexión personal</option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => setShowNewForm(!showNewForm)}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#0F213E] px-4 py-2 text-xs font-medium text-[#FAF8F3] hover:bg-[#19335E] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-[#C4A255]" />
              Registrar fuente APA 7
            </button>
          </div>

          {showNewForm && (
            <form
              onSubmit={handleCreateManualSource}
              className="rounded-lg border border-[#DDD5C4] bg-white p-6 space-y-4"
            >
              <h2 className="font-editorial text-xl font-semibold text-[#0F213E]">
                Registrar referencia bibliográfica verificada
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#3A404D] mb-1">
                    Título de la obra o artículo *
                  </label>
                  <input
                    required
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full rounded-md border border-[#D8D0BE] px-3 py-2 text-xs"
                    placeholder="Ej. NeuroTribes: The legacy of autism..."
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3A404D] mb-1">
                    Autores (separados por `;`) *
                  </label>
                  <input
                    required
                    type="text"
                    value={authorsText}
                    onChange={(e) => setAuthorsText(e.target.value)}
                    className="w-full rounded-md border border-[#D8D0BE] px-3 py-2 text-xs"
                    placeholder="Ej. Hull, L.; Mandy, W.; Petrides, K. V."
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#3A404D] mb-1">Año</label>
                    <input
                      type="number"
                      value={year}
                      onChange={(e) => setYear(e.target.value)}
                      className="w-full rounded-md border border-[#D8D0BE] px-3 py-2 text-xs font-mono-tabular"
                      placeholder="2022"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#3A404D] mb-1">Tipo</label>
                    <select
                      value={sourceType}
                      onChange={(e) => setSourceType(e.target.value as SourceType)}
                      className="w-full rounded-md border border-[#D8D0BE] px-3 py-2 text-xs"
                    >
                      <option value="articulo">Artículo científico</option>
                      <option value="libro">Libro</option>
                      <option value="capitulo">Capítulo de libro</option>
                      <option value="manual">Manual diagnóstico / institucional</option>
                      <option value="web">Documento digital / web</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3A404D] mb-1">
                    Revista, editorial o institución
                  </label>
                  <input
                    type="text"
                    value={journalOrPublisher}
                    onChange={(e) => setJournalOrPublisher(e.target.value)}
                    className="w-full rounded-md border border-[#D8D0BE] px-3 py-2 text-xs"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#3A404D] mb-1">Volumen / número</label>
                    <input
                      type="text"
                      value={volumeIssue}
                      onChange={(e) => setVolumeIssue(e.target.value)}
                      className="w-full rounded-md border border-[#D8D0BE] px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#3A404D] mb-1">Páginas</label>
                    <input
                      type="text"
                      value={pages}
                      onChange={(e) => setPages(e.target.value)}
                      className="w-full rounded-md border border-[#D8D0BE] px-3 py-2 text-xs"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#3A404D] mb-1">DOI real</label>
                    <input
                      type="text"
                      value={doi}
                      onChange={(e) => setDoi(e.target.value)}
                      className="w-full rounded-md border border-[#D8D0BE] px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#3A404D] mb-1">Capítulo</label>
                    <select
                      value={chapterId}
                      onChange={(e) => setChapterId(e.target.value)}
                      className="w-full rounded-md border border-[#D8D0BE] px-3 py-2 text-xs"
                    >
                      <option value="">General del libro</option>
                      {activeBook?.chapters.map((ch) => (
                        <option key={ch.id} value={ch.id}>
                          Cap. {ch.number}. {ch.title}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3A404D] mb-1">Naturaleza de la cita</label>
                  <select
                    value={citationKind}
                    onChange={(e) => setCitationKind(e.target.value as CitationKind)}
                    className="w-full rounded-md border border-[#D8D0BE] px-3 py-2 text-xs"
                  >
                    <option value="cita_textual">Cita textual</option>
                    <option value="parafraseo">Paráfrasis académica</option>
                    <option value="referencia_general">Referencia general</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3A404D] mb-1">Clasificación epistémica</label>
                  <select
                    value={epistemicType}
                    onChange={(e) => setEpistemicType(e.target.value as EpistemicType)}
                    className="w-full rounded-md border border-[#D8D0BE] px-3 py-2 text-xs"
                  >
                    <option value="evidencia_cientifica">Evidencia científica</option>
                    <option value="hipotesis">Hipótesis teórica</option>
                    <option value="interpretacion">Interpretación clínica / filosófica</option>
                    <option value="reflexion_personal">Reflexión personal</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#3A404D] mb-1">Extracto o paráfrasis</label>
                  <textarea
                    rows={3}
                    value={excerpt}
                    onChange={(e) => setExcerpt(e.target.value)}
                    className="w-full rounded-md border border-[#D8D0BE] px-3 py-2 text-xs"
                  />
                </div>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-[#3A404D] mb-1">Página de cita</label>
                    <input
                      type="text"
                      value={pageRef}
                      onChange={(e) => setPageRef(e.target.value)}
                      className="w-full rounded-md border border-[#D8D0BE] px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#3A404D] mb-1">Notas críticas</label>
                    <input
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full rounded-md border border-[#D8D0BE] px-3 py-2 text-xs"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewForm(false)}
                  className="rounded-md border border-[#D8D0BE] px-4 py-2 text-xs font-medium text-[#242832] cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-md bg-[#0F213E] px-4 py-2 text-xs font-medium text-[#FAF8F3] hover:bg-[#19335E] cursor-pointer"
                >
                  Guardar referencia verificada
                </button>
              </div>
            </form>
          )}

          {filteredSources.length === 0 ? (
            <div className="rounded-lg border border-[#DDD5C4] bg-white p-10 text-center">
              <BookMarked className="w-8 h-8 text-[#A68438] mx-auto" />
              <p className="mt-3 font-editorial text-xl font-semibold text-[#0F213E]">
                Sin fuentes coincidentes en este filtro
              </p>
              <p className="mt-1 text-xs text-[#5A6170]">
                Registra una referencia manual o importa resultados reales desde el Buscador científico.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredSources.map((src) => {
                const chapterObj = books
                  .find((b) => b.id === src.bookId)
                  ?.chapters.find((c) => c.id === src.chapterId);

                return (
                  <article
                    key={src.id}
                    className="rounded-lg border border-[#DDD5C4] bg-white p-5 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs text-[#5A6170]">
                          {getEpistemicLabel(src.epistemicType)}
                          <span aria-hidden="true"> · </span>
                          {src.citationKind === 'cita_textual'
                            ? 'Cita textual'
                            : src.citationKind === 'parafraseo'
                            ? 'Paráfrasis'
                            : 'Referencia general'}
                          {chapterObj && (
                            <>
                              <span aria-hidden="true"> · </span>
                              Cap. {chapterObj.number}: {chapterObj.title}
                            </>
                          )}
                        </p>
                        <h3 className="mt-1 text-base font-semibold text-[#0F213E]">
                          {src.title}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmDelete({
                            kind: 'source',
                            id: src.id,
                            label: src.title,
                          })
                        }
                        className="p-1.5 text-[#7A8190] hover:text-[#9A3412] cursor-pointer"
                        aria-label={`Eliminar referencia ${src.title}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {src.excerpt && (
                      <p className="text-sm text-[#242832] leading-relaxed bg-[#FAF8F3] p-3 rounded border border-[#ECE6D8]">
                        {src.citationKind === 'cita_textual' ? `«${src.excerpt}»` : src.excerpt}
                        {src.pageRef ? ` (${src.pageRef})` : ''}
                      </p>
                    )}

                    <div className="pt-1 border-t border-[#ECE6D8] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                      <p className="text-[#3A404D] font-mono text-[11px] leading-relaxed">
                        <strong>APA 7:</strong> {formatSourceAPA7(src)}
                      </p>
                      {src.url && (
                        <a
                          href={src.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[#0F213E] hover:underline whitespace-nowrap shrink-0"
                        >
                          Consultar enlace
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {tab === 'buscador' && (
        <div className="space-y-5">
          <form
            onSubmit={handleRemoteSearch}
            className="rounded-lg border border-[#DDD5C4] bg-white p-5 space-y-4"
          >
            <div>
              <h2 className="font-editorial text-xl font-semibold text-[#0F213E]">
                Buscador de literatura científica indexada
              </h2>
              <p className="mt-1 text-xs text-[#5A6170]">
                Consulta en tiempo real repositorios académicos abiertos (OpenAlex y Crossref) para obtener autores, años, revistas y DOIs auténticos. Requiere conexión a internet.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Ej. autism spectrum adults camouflaging mental health"
                className="flex-1 rounded-md border border-[#D8D0BE] bg-[#FAF8F3] px-3.5 py-2 text-sm text-[#1A1D24]"
              />
              <select
                aria-label="Base científica"
                value={provider}
                onChange={(e) => setProvider(e.target.value as 'openalex' | 'crossref')}
                className="rounded-md border border-[#D8D0BE] bg-white px-3 py-2 text-xs font-medium text-[#0F213E]"
              >
                <option value="openalex">OpenAlex (Artículos y citas)</option>
                <option value="crossref">Crossref (DOI oficial)</option>
              </select>
              <button
                type="submit"
                disabled={searching}
                className="inline-flex items-center justify-center gap-2 rounded-md bg-[#0F213E] px-5 py-2 text-xs font-medium text-[#FAF8F3] hover:bg-[#19335E] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Search className="w-3.5 h-3.5 text-[#C4A255]" />
                {searching ? 'Consultando...' : 'Buscar estudios'}
              </button>
            </div>

            {searchError && (
              <p className="text-xs text-[#9A3412] bg-[#FEF2F2] border border-[#FECACA] rounded p-3">
                {searchError}
              </p>
            )}
          </form>

          {remoteResults.length > 0 && (
            <div className="space-y-3">
              {remoteResults.map((item) => (
                <div
                  key={item.id}
                  className="rounded-lg border border-[#DDD5C4] bg-white p-5 space-y-2.5"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-[#5A6170]">
                        {item.provider}
                        {item.year ? ` · ${item.year}` : ''}
                        {item.journalOrPublisher ? ` · ${item.journalOrPublisher}` : ''}
                        {typeof item.citationCount === 'number'
                          ? ` · ${item.citationCount} citas registradas`
                          : ''}
                      </p>
                      <h3 className="mt-1 text-base font-semibold text-[#0F213E]">
                        {item.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-[#3A404D]">
                        {item.authors.slice(0, 6).join('; ') || 'Autores no listados'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleImportRemoteItem(item)}
                      className="inline-flex items-center gap-1.5 rounded-md border border-[#0F213E] px-3 py-1.5 text-xs font-medium text-[#0F213E] hover:bg-[#0F213E] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Incorporar a {activeBook?.title.slice(0, 20)}
                    </button>
                  </div>

                  {item.abstract && (
                    <p className="text-xs text-[#4A505E] leading-relaxed">
                      {item.abstract}
                    </p>
                  )}

                  {item.doi && (
                    <a
                      href={item.doi}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-[#A68438] hover:underline"
                    >
                      {item.doi}
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'documentos' && (
        <div className="space-y-5">
          <div className="rounded-lg border border-[#DDD5C4] bg-white p-6 space-y-4">
            <h2 className="font-editorial text-xl font-semibold text-[#0F213E]">
              Incorporar artículos y documentos PDF al repositorio local
            </h2>
            <p className="text-xs text-[#5A6170]">
              Los documentos cargados se almacenan en IndexedDB dentro de tu navegador para consulta sin conexión y respaldo en exportaciones. No subas historiales clínicos reales ni datos sensibles de pacientes.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#3A404D] mb-1">
                  Capítulo destino (opcional)
                </label>
                <select
                  value={docChapterId}
                  onChange={(e) => setDocChapterId(e.target.value)}
                  className="w-full rounded-md border border-[#D8D0BE] px-3 py-2 text-xs"
                >
                  <option value="">General de la obra</option>
                  {activeBook?.chapters.map((ch) => (
                    <option key={ch.id} value={ch.id}>
                      Cap. {ch.number}. {ch.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#3A404D] mb-1">
                  Notas de lectura / ideas principales
                </label>
                <input
                  type="text"
                  value={docNotes}
                  onChange={(e) => setDocNotes(e.target.value)}
                  placeholder="Hallazgos clave o secciones relevantes del documento..."
                  className="w-full rounded-md border border-[#D8D0BE] px-3 py-2 text-xs"
                />
              </div>
            </div>

            <label className="inline-flex items-center gap-2 rounded-md bg-[#0F213E] px-4 py-2.5 text-xs font-medium text-[#FAF8F3] hover:bg-[#19335E] cursor-pointer">
              <FileUp className="w-4 h-4 text-[#C4A255]" />
              Seleccionar archivo PDF, TXT o Markdown
              <input
                type="file"
                accept=".pdf,.txt,.md,application/pdf,text/plain,text/markdown"
                onChange={handleUploadDocument}
                className="sr-only"
              />
            </label>

            {docError && <p className="text-xs text-[#9A3412]">{docError}</p>}
          </div>

          {documents.length === 0 ? (
            <div className="rounded-lg border border-[#DDD5C4] bg-white p-8 text-center text-xs text-[#5A6170]">
              Todavía no has incorporado documentos PDF o archivos de lectura en este proyecto.
            </div>
          ) : (
            <div className="divide-y divide-[#ECE6D8] rounded-lg border border-[#DDD5C4] bg-white">
              {documents.map((docItem) => (
                <div
                  key={docItem.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-medium text-[#0F213E]">
                      {docItem.fileName}
                    </p>
                    <p className="text-xs text-[#5A6170] mt-0.5">
                      {(docItem.sizeBytes / 1024).toFixed(1)} KB · {docItem.extractedNotes}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <a
                      href={docItem.dataUrl}
                      download={docItem.fileName}
                      className="inline-flex items-center gap-1.5 rounded-md border border-[#D8D0BE] px-3 py-1.5 text-xs font-medium text-[#0F213E] hover:bg-[#FAF8F3]"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Descargar
                    </a>
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmDelete({
                          kind: 'doc',
                          id: docItem.id,
                          label: docItem.fileName,
                        })
                      }
                      className="p-1.5 text-[#7A8190] hover:text-[#9A3412] cursor-pointer"
                      aria-label={`Eliminar documento ${docItem.fileName}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <ConfirmModal
        open={!!confirmDelete}
        title="Confirmar eliminación"
        description={`¿Deseas eliminar "${confirmDelete?.label}" del repositorio documental? Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar definitivamente"
        danger
        onCancel={() => setConfirmDelete(null)}
        onConfirm={async () => {
          if (!confirmDelete) return;
          if (confirmDelete.kind === 'source') {
            await onDeleteSource(confirmDelete.id);
          } else {
            await onDeleteDocument(confirmDelete.id);
          }
          setConfirmDelete(null);
        }}
      />
    </div>
  );
};
