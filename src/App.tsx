import React, { useEffect, useState } from 'react';
import {
  BookCopy,
  BookOpen,
  FileText,
  FlaskConical,
  Home,
  Library,
  Megaphone,
  Menu,
  Network,
  Settings,
  Sparkles,
  X,
} from 'lucide-react';
import {
  AiLabNote,
  BackupBundle,
  Book,
  BookVersion,
  ConceptResource,
  EditorialSettings,
  NavModule,
  ResearchDocument,
  ResearchSource,
} from './types/editorial';
import { DEFAULT_SETTINGS } from './data/seedFlagshipBook';
import {
  deleteAiNoteById,
  deleteBookById,
  deleteConceptResourceById,
  deleteDocumentById,
  deleteSourceById,
  importBackupBundle,
  initializeDatabase,
  saveAiNote,
  saveBook,
  saveBookVersion,
  saveConceptResource,
  saveDocument,
  saveSettings,
  saveSource,
} from './services/db';
import { OfflineIndicator, PWAInstallButton } from './components/PWAControls';
import { DashboardModule } from './components/DashboardModule';
import { ResearchModule } from './components/ResearchModule';
import { AiLabModule } from './components/AiLabModule';
import { BooksManagerModule } from './components/BooksManagerModule';
import { BookEditorModule } from './components/BookEditorModule';
import { ConceptMapsModule } from './components/ConceptMapsModule';
import { PdfGeneratorModule } from './components/PdfGeneratorModule';
import { LibraryModule } from './components/LibraryModule';
import { PublishingModule } from './components/PublishingModule';
import { SettingsModule } from './components/SettingsModule';

const NAV_ITEMS: Array<{ id: NavModule; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'inicio', label: 'Inicio', icon: Home },
  { id: 'investigacion', label: 'Investigación', icon: FlaskConical },
  { id: 'laboratorio', label: 'Laboratorio IA', icon: Sparkles },
  { id: 'libros', label: 'Mis libros', icon: BookCopy },
  { id: 'editor', label: 'Editor', icon: BookOpen },
  { id: 'mapas', label: 'Mapas conceptuales', icon: Network },
  { id: 'pdf', label: 'Generador PDF', icon: FileText },
  { id: 'biblioteca', label: 'Biblioteca', icon: Library },
  { id: 'editorial', label: 'Editorial y ventas', icon: Megaphone },
  { id: 'configuracion', label: 'Configuración', icon: Settings },
];

export default function App() {
  const [loading, setLoading] = useState(true);
  const [activeModule, setActiveModule] = useState<NavModule>('inicio');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [settings, setSettings] = useState<EditorialSettings>(DEFAULT_SETTINGS);
  const [books, setBooks] = useState<Book[]>([]);
  const [versions, setVersions] = useState<BookVersion[]>([]);
  const [sources, setSources] = useState<ResearchSource[]>([]);
  const [documents, setDocuments] = useState<ResearchDocument[]>([]);
  const [resources, setResources] = useState<ConceptResource[]>([]);
  const [aiNotes, setAiNotes] = useState<AiLabNote[]>([]);
  const [activeBookId, setActiveBookId] = useState<string>('');

  const loadAll = async () => {
    const data = await initializeDatabase();
    setSettings(data.settings);
    setBooks(data.books);
    setVersions(data.versions);
    setSources(data.sources);
    setDocuments(data.documents);
    setResources(data.resources);
    setAiNotes(data.aiNotes);
    setActiveBookId((prev) =>
      prev && data.books.some((b) => b.id === prev)
        ? prev
        : data.books[0]?.id || ''
    );
    setLoading(false);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const activeBook = books.find((b) => b.id === activeBookId) ?? books[0];

  const handleSaveBook = async (book: Book) => {
    const saved = await saveBook(book);
    setBooks((prev) => {
      const exists = prev.some((b) => b.id === saved.id);
      return exists
        ? prev.map((b) => (b.id === saved.id ? saved : b))
        : [...prev, saved];
    });
  };

  const handleDeleteBook = async (id: string) => {
    await deleteBookById(id);
    setBooks((prev) => {
      const next = prev.filter((b) => b.id !== id);
      if (activeBookId === id && next[0]) setActiveBookId(next[0].id);
      return next;
    });
  };

  const handleSaveVersion = async (book: Book, label: string) => {
    const ver = await saveBookVersion(book, label);
    setVersions((prev) => [...prev, ver]);
  };

  const handleRestoreVersion = async (ver: BookVersion) => {
    const restored = await saveBook({
      ...structuredClone(ver.snapshot),
      updatedAt: new Date().toISOString(),
    });
    setBooks((prev) => prev.map((b) => (b.id === restored.id ? restored : b)));
  };

  const handleAddSource = async (src: ResearchSource) => {
    const saved = await saveSource(src);
    setSources((prev) => [saved, ...prev]);
  };

  const handleDeleteSource = async (id: string) => {
    await deleteSourceById(id);
    setSources((prev) => prev.filter((s) => s.id !== id));
  };

  const handleAddDocument = async (doc: ResearchDocument) => {
    const saved = await saveDocument(doc);
    setDocuments((prev) => [saved, ...prev]);
  };

  const handleDeleteDocument = async (id: string) => {
    await deleteDocumentById(id);
    setDocuments((prev) => prev.filter((d) => d.id !== id));
  };

  const handleSaveResource = async (res: ConceptResource) => {
    const saved = await saveConceptResource(res);
    setResources((prev) => {
      const exists = prev.some((r) => r.id === saved.id);
      return exists
        ? prev.map((r) => (r.id === saved.id ? saved : r))
        : [saved, ...prev];
    });
  };

  const handleDeleteResource = async (id: string) => {
    await deleteConceptResourceById(id);
    setResources((prev) => prev.filter((r) => r.id !== id));
  };

  const handleSaveAiNote = async (note: AiLabNote) => {
    const saved = await saveAiNote(note);
    setAiNotes((prev) => [saved, ...prev]);
  };

  const handleDeleteAiNote = async (id: string) => {
    await deleteAiNoteById(id);
    setAiNotes((prev) => prev.filter((n) => n.id !== id));
  };

  const handleApplyAiToChapter = async (
    bookId: string,
    chapterId: string,
    mode: 'append' | 'replace',
    text: string
  ) => {
    const targetBook = books.find((b) => b.id === bookId);
    if (!targetBook) return;
    const nextChapters = targetBook.chapters.map((ch) => {
      if (ch.id !== chapterId) return ch;
      const updatedText =
        mode === 'append' && ch.content.trim()
          ? `${ch.content.trim()}\n\n${text.trim()}`
          : text.trim();
      return {
        ...ch,
        content: updatedText,
        status: ch.status === 'pendiente' ? ('borrador' as const) : ch.status,
        updatedAt: new Date().toISOString(),
      };
    });
    await handleSaveBook({ ...targetBook, chapters: nextChapters });
  };

  const handleSaveSettings = async (next: EditorialSettings) => {
    const saved = await saveSettings(next);
    setSettings(saved);
  };

  const handleImportBundle = async (
    bundle: BackupBundle,
    mode: 'merge' | 'replace'
  ) => {
    await importBackupBundle(bundle, mode);
    await loadAll();
  };

  const navigateTo = (mod: NavModule) => {
    setActiveModule(mod);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF8F3] flex items-center justify-center p-6">
        <div className="text-center space-y-2">
          <p className="text-xs tracking-[0.18em] uppercase text-[#A68438]">
            JAIRRESTAURA EDITORIAL
          </p>
          <p className="font-editorial text-2xl text-[#0F213E]">
            Abriendo biblioteca y manuscritos locales…
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F3] text-[#1A1D24] flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-[260px] lg:shrink-0 lg:flex-col bg-[#0F213E] text-[#FAF8F3] border-r border-[#19335E] min-h-screen sticky top-0 h-screen">
        <div className="p-6 border-b border-white/10">
          <p className="text-[10px] tracking-[0.2em] uppercase text-[#C4A255] font-medium">
            Casa Editorial
          </p>
          <span className="mt-1 block font-editorial text-2xl font-semibold tracking-tight text-white">
            JAIRRESTAURA
          </span>
          <p className="mt-1 text-[11px] text-[#C8D0DC] leading-snug">
            Psicología, Filosofía y Restauración Humana
          </p>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto" aria-label="Menú principal">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeModule === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                className={`w-full flex items-center gap-3 rounded-md px-3.5 py-2.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-white/12 text-white border border-[#C4A255]/45'
                    : 'text-[#D7DCE6] hover:bg-white/8 hover:text-white border border-transparent'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    active ? 'text-[#C4A255]' : 'text-[#9BA6B8]'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2 text-[11px] text-[#C8D0DC]">
          <p className="font-medium text-white truncate">{settings.directorName}</p>
          <p className="text-[#9BA6B8] italic leading-snug">
            «{settings.motto}»
          </p>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-[#0F213E] text-[#FAF8F3] flex flex-col h-full">
            <div className="p-5 flex items-center justify-between border-b border-white/10">
              <span className="font-editorial text-xl font-semibold text-white">
                JAIRRESTAURA
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 text-[#C8D0DC] hover:text-white cursor-pointer"
                aria-label="Cerrar menú"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeModule === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateTo(item.id)}
                    className={`w-full flex items-center gap-3 rounded-md px-3.5 py-3 text-sm font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-white/12 text-white border border-[#C4A255]/45'
                        : 'text-[#D7DCE6] hover:bg-white/8'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        active ? 'text-[#C4A255]' : 'text-[#9BA6B8]'
                      }`}
                    />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Clean 3-Zone Top Bar */}
        <header className="sticky top-0 z-30 bg-[#FAF8F3]/95 backdrop-blur border-b border-[#DDD5C4] px-4 sm:px-8 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-md text-[#0F213E] hover:bg-[#EDE7D9] cursor-pointer"
              aria-label="Abrir menú de navegación"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="font-editorial text-lg font-semibold text-[#0F213E] whitespace-nowrap shrink-0 lg:hidden">
              JAIRRESTAURA EDITORIAL
            </span>
            <span className="hidden lg:inline text-xs font-medium text-[#4A505E] truncate">
              {NAV_ITEMS.find((n) => n.id === activeModule)?.label}
              {activeBook ? ` · ${activeBook.title}` : ''}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <PWAInstallButton compact />
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-8 py-6 sm:py-8 max-w-6xl w-full mx-auto">
          {activeModule === 'inicio' && (
            <DashboardModule
              settings={settings}
              books={books}
              sources={sources}
              resources={resources}
              activeBookId={activeBookId}
              onSelectBook={setActiveBookId}
              onNavigate={navigateTo}
            />
          )}

          {activeModule === 'investigacion' && (
            <ResearchModule
              books={books}
              activeBookId={activeBookId}
              sources={sources}
              documents={documents}
              onAddSource={handleAddSource}
              onDeleteSource={handleDeleteSource}
              onAddDocument={handleAddDocument}
              onDeleteDocument={handleDeleteDocument}
            />
          )}

          {activeModule === 'laboratorio' && (
            <AiLabModule
              books={books}
              activeBookId={activeBookId}
              sources={sources}
              aiNotes={aiNotes}
              onSaveAiNote={handleSaveAiNote}
              onDeleteAiNote={handleDeleteAiNote}
              onApplyToChapter={handleApplyAiToChapter}
            />
          )}

          {activeModule === 'libros' && (
            <BooksManagerModule
              settings={settings}
              books={books}
              activeBookId={activeBookId}
              onSelectBook={setActiveBookId}
              onSaveBook={handleSaveBook}
              onDeleteBook={handleDeleteBook}
              onNavigate={navigateTo}
            />
          )}

          {activeModule === 'editor' && activeBook && (
            <BookEditorModule
              book={activeBook}
              books={books}
              versions={versions}
              sources={sources}
              resources={resources}
              onSelectBook={setActiveBookId}
              onSaveBook={handleSaveBook}
              onSaveVersion={handleSaveVersion}
              onRestoreVersion={handleRestoreVersion}
            />
          )}

          {activeModule === 'mapas' && (
            <ConceptMapsModule
              books={books}
              activeBookId={activeBookId}
              resources={resources}
              onSaveResource={handleSaveResource}
              onDeleteResource={handleDeleteResource}
            />
          )}

          {activeModule === 'pdf' && (
            <PdfGeneratorModule
              books={books}
              activeBookId={activeBookId}
              sources={sources}
              resources={resources}
              settings={settings}
              onSelectBook={setActiveBookId}
            />
          )}

          {activeModule === 'biblioteca' && (
            <LibraryModule
              books={books}
              sources={sources}
              resources={resources}
              settings={settings}
            />
          )}

          {activeModule === 'editorial' && (
            <PublishingModule
              books={books}
              activeBookId={activeBookId}
              settings={settings}
              onSelectBook={setActiveBookId}
              onSaveBook={handleSaveBook}
            />
          )}

          {activeModule === 'configuracion' && (
            <SettingsModule
              settings={settings}
              onSaveSettings={handleSaveSettings}
              onImportBundle={handleImportBundle}
            />
          )}
        </main>

        <footer className="border-t border-[#E4DEC9] px-4 sm:px-8 py-4 text-xs text-[#5A6170] flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            {settings.editorialName} · Dirección: {settings.directorName}
          </span>
          <span>«{settings.motto}»</span>
        </footer>
      </div>

      <OfflineIndicator />
    </div>
  );
}
