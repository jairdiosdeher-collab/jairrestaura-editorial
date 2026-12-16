import { openDB, DBSchema, IDBPDatabase } from 'idb';
import {
  AiLabNote,
  BackupBundle,
  Book,
  BookVersion,
  ConceptResource,
  EditorialSettings,
  ResearchDocument,
  ResearchSource,
} from '../types/editorial';
import {
  DEFAULT_SETTINGS,
  FLAGSHIP_BOOK,
  SECONDARY_TEMPLATE_BOOK,
  SEED_CONCEPT_RESOURCES,
  SEED_SOURCES,
} from '../data/seedFlagshipBook';
import { countBookWords } from '../utils/apa7';

interface JairrestauraDB extends DBSchema {
  books: {
    key: string;
    value: Book;
  };
  versions: {
    key: string;
    value: BookVersion;
    indexes: { 'by-bookId': string };
  };
  sources: {
    key: string;
    value: ResearchSource;
    indexes: { 'by-bookId': string };
  };
  documents: {
    key: string;
    value: ResearchDocument;
    indexes: { 'by-bookId': string };
  };
  resources: {
    key: string;
    value: ConceptResource;
    indexes: { 'by-bookId': string };
  };
  aiNotes: {
    key: string;
    value: AiLabNote;
  };
  settings: {
    key: string;
    value: EditorialSettings;
  };
}

const DB_NAME = 'jairrestaura-editorial-db';
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<JairrestauraDB>> | null = null;

export function getDB(): Promise<IDBPDatabase<JairrestauraDB>> {
  if (!dbPromise) {
    dbPromise = openDB<JairrestauraDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('books')) {
          db.createObjectStore('books', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('versions')) {
          const store = db.createObjectStore('versions', { keyPath: 'id' });
          store.createIndex('by-bookId', 'bookId');
        }
        if (!db.objectStoreNames.contains('sources')) {
          const store = db.createObjectStore('sources', { keyPath: 'id' });
          store.createIndex('by-bookId', 'bookId');
        }
        if (!db.objectStoreNames.contains('documents')) {
          const store = db.createObjectStore('documents', { keyPath: 'id' });
          store.createIndex('by-bookId', 'bookId');
        }
        if (!db.objectStoreNames.contains('resources')) {
          const store = db.createObjectStore('resources', { keyPath: 'id' });
          store.createIndex('by-bookId', 'bookId');
        }
        if (!db.objectStoreNames.contains('aiNotes')) {
          db.createObjectStore('aiNotes', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings', { keyPath: 'id' });
        }
      },
    });
  }
  return dbPromise;
}

export async function initializeDatabase(): Promise<{
  settings: EditorialSettings;
  books: Book[];
  versions: BookVersion[];
  sources: ResearchSource[];
  documents: ResearchDocument[];
  resources: ConceptResource[];
  aiNotes: AiLabNote[];
}> {
  const db = await getDB();
  let settings = await db.get('settings', 'default');
  if (!settings) {
    settings = DEFAULT_SETTINGS;
    await db.put('settings', settings);
  }

  let books = await db.getAll('books');
  if (books.length === 0) {
    const tx = db.transaction(
      ['books', 'sources', 'resources', 'versions'],
      'readwrite'
    );
    await tx.objectStore('books').put(FLAGSHIP_BOOK);
    await tx.objectStore('books').put(SECONDARY_TEMPLATE_BOOK);
    for (const s of SEED_SOURCES) {
      await tx.objectStore('sources').put(s);
    }
    for (const r of SEED_CONCEPT_RESOURCES) {
      await tx.objectStore('resources').put(r);
    }
    const initialVersion: BookVersion = {
      id: `ver-init-${Date.now()}`,
      bookId: FLAGSHIP_BOOK.id,
      label: 'Versión inicial estructurada (30 capítulos)',
      wordCount: countBookWords(FLAGSHIP_BOOK),
      createdAt: FLAGSHIP_BOOK.createdAt,
      snapshot: FLAGSHIP_BOOK,
    };
    await tx.objectStore('versions').put(initialVersion);
    await tx.done;
    books = [FLAGSHIP_BOOK, SECONDARY_TEMPLATE_BOOK];
  }

  const [versions, sources, documents, resources, aiNotes] = await Promise.all([
    db.getAll('versions'),
    db.getAll('sources'),
    db.getAll('documents'),
    db.getAll('resources'),
    db.getAll('aiNotes'),
  ]);

  return { settings, books, versions, sources, documents, resources, aiNotes };
}

export async function saveBook(book: Book): Promise<Book> {
  const db = await getDB();
  const updated: Book = { ...book, updatedAt: new Date().toISOString() };
  await db.put('books', updated);
  return updated;
}

export async function deleteBookById(bookId: string): Promise<void> {
  const db = await getDB();
  await db.delete('books', bookId);
}

export async function saveBookVersion(
  book: Book,
  label: string
): Promise<BookVersion> {
  const db = await getDB();
  const version: BookVersion = {
    id: `ver-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    bookId: book.id,
    label,
    wordCount: countBookWords(book),
    createdAt: new Date().toISOString(),
    snapshot: structuredClone(book),
  };
  await db.put('versions', version);
  return version;
}

export async function saveSource(source: ResearchSource): Promise<ResearchSource> {
  const db = await getDB();
  await db.put('sources', source);
  return source;
}

export async function deleteSourceById(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('sources', id);
}

export async function saveDocument(
  doc: ResearchDocument
): Promise<ResearchDocument> {
  const db = await getDB();
  await db.put('documents', doc);
  return doc;
}

export async function deleteDocumentById(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('documents', id);
}

export async function saveConceptResource(
  res: ConceptResource
): Promise<ConceptResource> {
  const db = await getDB();
  const updated = { ...res, updatedAt: new Date().toISOString() };
  await db.put('resources', updated);
  return updated;
}

export async function deleteConceptResourceById(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('resources', id);
}

export async function saveAiNote(note: AiLabNote): Promise<AiLabNote> {
  const db = await getDB();
  await db.put('aiNotes', note);
  return note;
}

export async function deleteAiNoteById(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('aiNotes', id);
}

export async function saveSettings(
  settings: EditorialSettings
): Promise<EditorialSettings> {
  const db = await getDB();
  await db.put('settings', settings);
  return settings;
}

export async function exportAllData(): Promise<BackupBundle> {
  const db = await getDB();
  const [settings, books, versions, sources, documents, resources, aiNotes] =
    await Promise.all([
      db.get('settings', 'default'),
      db.getAll('books'),
      db.getAll('versions'),
      db.getAll('sources'),
      db.getAll('documents'),
      db.getAll('resources'),
      db.getAll('aiNotes'),
    ]);

  return {
    format: 'jairrestaura-editorial-backup',
    version: 1,
    exportedAt: new Date().toISOString(),
    settings: settings ?? DEFAULT_SETTINGS,
    books,
    versions,
    sources,
    documents,
    resources,
    aiNotes,
  };
}

export async function importBackupBundle(
  bundle: BackupBundle,
  mode: 'merge' | 'replace'
): Promise<void> {
  if (
    !bundle ||
    bundle.format !== 'jairrestaura-editorial-backup' ||
    !Array.isArray(bundle.books)
  ) {
    throw new Error('El archivo seleccionado no corresponde a un respaldo válido de JAIRRESTAURA EDITORIAL.');
  }

  const db = await getDB();
  const tx = db.transaction(
    ['settings', 'books', 'versions', 'sources', 'documents', 'resources', 'aiNotes'],
    'readwrite'
  );

  if (mode === 'replace') {
    await Promise.all([
      tx.objectStore('books').clear(),
      tx.objectStore('versions').clear(),
      tx.objectStore('sources').clear(),
      tx.objectStore('documents').clear(),
      tx.objectStore('resources').clear(),
      tx.objectStore('aiNotes').clear(),
    ]);
  }

  if (bundle.settings) {
    await tx.objectStore('settings').put({ ...bundle.settings, id: 'default' });
  }
  for (const b of bundle.books ?? []) await tx.objectStore('books').put(b);
  for (const v of bundle.versions ?? []) await tx.objectStore('versions').put(v);
  for (const s of bundle.sources ?? []) await tx.objectStore('sources').put(s);
  for (const d of bundle.documents ?? []) await tx.objectStore('documents').put(d);
  for (const r of bundle.resources ?? []) await tx.objectStore('resources').put(r);
  for (const n of bundle.aiNotes ?? []) await tx.objectStore('aiNotes').put(n);

  await tx.done;
}
