export type EditorialLine =
  | 'Psicología clínica y psicología positiva'
  | 'Psicoanálisis y psicología profunda'
  | 'Neuropsicología y neurodiversidad'
  | 'Autismo en adultos'
  | 'Trauma, apego y relaciones humanas'
  | 'Filosofía existencial'
  | 'Psicología de la religión'
  | 'Espiritualidad y condición humana'
  | 'Acompañamiento pastoral y restauración familiar';

export type LibraryCategory =
  | 'Psicología'
  | 'Filosofía'
  | 'Neurodiversidad'
  | 'Psicoanálisis'
  | 'Espiritualidad'
  | 'Familia'
  | 'Restauración humana';

export type BookStatus =
  | 'pendiente'
  | 'en_elaboracion'
  | 'revision'
  | 'terminado'
  | 'publicado';

export type ChapterStatus = 'pendiente' | 'borrador' | 'revisado' | 'completo';

export interface BookPart {
  id: string;
  romanNumeral: string;
  title: string;
  summary: string;
}

export interface Subchapter {
  id: string;
  title: string;
  content: string;
}

export interface ChapterImage {
  id: string;
  caption: string;
  dataUrl: string;
}

export interface Chapter {
  id: string;
  partId: string;
  number: number;
  title: string;
  status: ChapterStatus;
  content: string;
  subchapters: Subchapter[];
  reflectionQuestions: string[];
  images: ChapterImage[];
  linkedResourceIds: string[];
  updatedAt: string;
}

export interface FrontMatter {
  legalPage: string;
  dedication: string;
  prologue: string;
  introduction: string;
  authorBiography: string;
}

export interface CommercialConfig {
  isFree: boolean;
  priceLabel: string;
  externalPurchaseUrl: string;
  collectionName: string;
  bundleTitle: string;
  bonusDescription: string;
  bonusTitle?: string;
  bonusContent?: string;
  publicSummary: string;
  sampleChapterCount: number;
}

export interface Book {
  id: string;
  title: string;
  subtitle: string;
  author: string;
  editorialLine: EditorialLine;
  libraryCategory: LibraryCategory;
  status: BookStatus;
  coverImage: string;
  frontMatter: FrontMatter;
  parts: BookPart[];
  chapters: Chapter[];
  commercial: CommercialConfig;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
}

export interface BookVersion {
  id: string;
  bookId: string;
  label: string;
  wordCount: number;
  createdAt: string;
  snapshot: Book;
}

export type SourceType = 'libro' | 'articulo' | 'capitulo' | 'manual' | 'web';
export type CitationKind = 'cita_textual' | 'parafraseo' | 'referencia_general';
export type EpistemicType =
  | 'evidencia_cientifica'
  | 'hipotesis'
  | 'interpretacion'
  | 'reflexion_personal';

export interface ResearchSource {
  id: string;
  bookId: string;
  chapterId?: string;
  title: string;
  authors: string[];
  year: number | null;
  sourceType: SourceType;
  journalOrPublisher: string;
  volumeIssue?: string;
  pages?: string;
  doi?: string;
  url?: string;
  isbn?: string;
  citationKind: CitationKind;
  epistemicType: EpistemicType;
  excerpt: string;
  pageRef?: string;
  notes: string;
  verifiedByAuthor: boolean;
  createdAt: string;
}

export interface ResearchDocument {
  id: string;
  bookId: string;
  chapterId?: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  extractedNotes: string;
  dataUrl: string;
  addedAt: string;
}

export type ConceptResourceType =
  | 'mapa_conceptual'
  | 'esquema'
  | 'cuadro_comparativo'
  | 'glosario'
  | 'linea_tiempo'
  | 'preguntas_estudio'
  | 'resumen_academico';

export interface MapNode {
  id: string;
  label: string;
  sublabel?: string;
  x: number;
  y: number;
  level: 'central' | 'primario' | 'secundario';
}

export interface MapEdge {
  id: string;
  from: string;
  to: string;
  relation?: string;
}

export interface ResourceItem {
  id: string;
  heading: string;
  detail: string;
  tag?: string;
}

export interface ConceptResource {
  id: string;
  bookId: string;
  chapterId?: string;
  type: ConceptResourceType;
  title: string;
  description: string;
  nodes?: MapNode[];
  edges?: MapEdge[];
  tableHeaders?: string[];
  tableRows?: string[][];
  items?: ResourceItem[];
  createdAt: string;
  updatedAt: string;
}

export interface AiLabNote {
  id: string;
  bookId?: string;
  chapterId?: string;
  task: string;
  promptSummary: string;
  content: string;
  disclaimer: string;
  createdAt: string;
}

export interface EditorialSettings {
  id: 'default';
  editorialName: string;
  directorName: string;
  motto: string;
  city: string;
  defaultLegalNotice: string;
  defaultAuthorBio: string;
}

export interface BackupBundle {
  format: 'jairrestaura-editorial-backup';
  version: number;
  exportedAt: string;
  settings: EditorialSettings;
  books: Book[];
  versions: BookVersion[];
  sources: ResearchSource[];
  documents: ResearchDocument[];
  resources: ConceptResource[];
  aiNotes: AiLabNote[];
}

export type NavModule =
  | 'inicio'
  | 'investigacion'
  | 'laboratorio'
  | 'libros'
  | 'editor'
  | 'mapas'
  | 'pdf'
  | 'biblioteca'
  | 'editorial'
  | 'configuracion';
