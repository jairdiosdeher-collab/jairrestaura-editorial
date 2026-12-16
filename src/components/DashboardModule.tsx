import React from 'react';
import {
  ArrowRight,
  BookOpen,
  FileText,
  FlaskConical,
  Library,
  Sparkles,
  Network,
} from 'lucide-react';
import {
  Book,
  ConceptResource,
  EditorialSettings,
  NavModule,
  ResearchSource,
} from '../types/editorial';
import {
  countBookWords,
  estimateBookPages,
  getBookStatusLabel,
} from '../utils/apa7';
import { BookCoverVisual } from './PWAControls';

interface DashboardModuleProps {
  settings: EditorialSettings;
  books: Book[];
  sources: ResearchSource[];
  resources: ConceptResource[];
  activeBookId: string;
  onSelectBook: (bookId: string) => void;
  onNavigate: (mod: NavModule) => void;
}

export const DashboardModule: React.FC<DashboardModuleProps> = ({
  settings,
  books,
  sources,
  resources,
  activeBookId,
  onSelectBook,
  onNavigate,
}) => {
  const totalBooks = books.length;
  const inProgressCount = books.filter(
    (b) => b.status === 'en_elaboracion' || b.status === 'revision'
  ).length;
  const finishedCount = books.filter(
    (b) => b.status === 'terminado' || b.status === 'publicado'
  ).length;
  const publishedCount = books.filter((b) => b.status === 'publicado').length;
  const pendingCount = books.filter((b) => b.status === 'pendiente').length;

  const activeBook = books.find((b) => b.id === activeBookId) ?? books[0];
  const activeBookWords = activeBook ? countBookWords(activeBook) : 0;
  const activeBookPages = activeBook ? estimateBookPages(activeBook) : 0;
  const completedChapters = activeBook
    ? activeBook.chapters.filter(
        (c) => c.status === 'revisado' || c.status === 'completo'
      ).length
    : 0;

  return (
    <div className="space-y-10">
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch rounded-lg border border-[#DDD5C4] bg-white overflow-hidden">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <p className="text-xs tracking-[0.16em] uppercase text-[#A68438] font-medium">
              {settings.editorialName} · Dirección: {settings.directorName}
            </p>
            <h1 className="mt-3 font-editorial text-3xl sm:text-4xl lg:text-[2.65rem] font-semibold leading-[1.12] text-[#0F213E] [text-wrap:balance]">
              Centro editorial de psicología, filosofía y restauración humana
            </h1>
            <p className="mt-3 text-sm sm:text-base text-[#4A505E] leading-relaxed max-w-2xl">
              «{settings.motto}». Investiga literatura científica verificable,
              redacta capítulos rigurosos, diseña mapas conceptuales y compila
              libros digitales profesionales en PDF desde un entorno autónomo
              con funcionamiento sin conexión.
            </p>
          </div>

          <div className="mt-6 pt-5 border-t border-[#ECE6D8] flex flex-wrap items-center gap-3">
            {activeBook && (
              <button
                type="button"
                onClick={() => onNavigate('editor')}
                className="inline-flex items-center gap-2 rounded-md bg-[#0F213E] px-5 py-2.5 text-xs font-medium text-[#FAF8F3] hover:bg-[#19335E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Continuar manuscrito activo
                <ArrowRight className="w-3.5 h-3.5 text-[#C4A255]" />
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('investigacion')}
              className="inline-flex items-center gap-2 rounded-md border border-[#D8D0BE] bg-[#FAF8F3] px-4 py-2.5 text-xs font-medium text-[#0F213E] hover:bg-[#F2ECE0] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Explorar investigación documental
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[220px] lg:min-h-full bg-[#0F213E]">
          <img
            src="/src/assets/images/editorial_study_hero_1797431324052.jpg"
            alt="Sala de estudio e investigación de JAIRRESTAURA EDITORIAL"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B172B]/80 via-transparent to-transparent" />
          <div className="absolute bottom-4 left-4 right-4 text-[#FAF8F3]">
            <p className="text-[11px] tracking-[0.14em] uppercase text-[#E6D3A3]">
              Archivo e Investigación Académica
            </p>
            <p className="font-editorial text-lg font-medium">
              Producción intelectual autónoma y preservación local de manuscritos
            </p>
          </div>
        </div>
      </section>

      <section aria-label="Indicadores editoriales">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {[
            { label: 'Libros creados', value: totalBooks, sub: 'Catálogo total local' },
            { label: 'En elaboración', value: inProgressCount, sub: 'Borradores y revisión' },
            { label: 'Libros terminados', value: finishedCount, sub: 'Listos para edición final' },
            { label: 'Publicaciones disponibles', value: publishedCount, sub: 'Visibles en Biblioteca' },
            { label: 'Proyectos pendientes', value: pendingCount, sub: 'En cola de inicio' },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-lg border border-[#DDD5C4] bg-white p-4"
            >
              <p className="text-xs text-[#5A6170]">{stat.label}</p>
              <p className="mt-1.5 font-mono-tabular text-2xl font-semibold text-[#0F213E] tabular-nums">
                {stat.value}
              </p>
              <p className="mt-1 text-[11px] text-[#7A8190]">{stat.sub}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {activeBook && (
          <div className="lg:col-span-7 rounded-lg border border-[#DDD5C4] bg-white p-6">
            <div className="flex items-center justify-between gap-4 border-b border-[#ECE6D8] pb-4">
              <div>
                <p className="text-xs text-[#5A6170]">
                  Proyecto editorial activo · {activeBook.editorialLine}
                </p>
                <h2 className="mt-1 font-editorial text-2xl font-semibold text-[#0F213E]">
                  {activeBook.title}
                </h2>
              </div>
              <span className="text-xs font-medium text-[#0F213E] tabular-nums whitespace-nowrap shrink-0">
                {getBookStatusLabel(activeBook.status)}
              </span>
            </div>

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-12 gap-5 items-start">
              <div className="sm:col-span-4">
                <BookCoverVisual
                  title={activeBook.title}
                  subtitle={activeBook.subtitle}
                  author={activeBook.author}
                  coverImage={activeBook.coverImage}
                />
              </div>

              <div className="sm:col-span-8 space-y-4">
                <p className="text-sm text-[#3A404D] leading-relaxed">
                  {activeBook.subtitle}. Estructurado en{' '}
                  <span className="font-medium tabular-nums">{activeBook.parts.length} partes</span>{' '}
                  y{' '}
                  <span className="font-medium tabular-nums">{activeBook.chapters.length} capítulos</span>.
                </p>

                <dl className="grid grid-cols-2 gap-x-4 gap-y-3 border-t border-b border-[#ECE6D8] py-3 text-xs">
                  <div>
                    <dt className="text-[#6B7280]">Capítulos revisados/completos</dt>
                    <dd className="mt-0.5 font-mono-tabular text-sm font-semibold text-[#0F213E] tabular-nums">
                      {completedChapters} / {activeBook.chapters.length}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#6B7280]">Extensión actual</dt>
                    <dd className="mt-0.5 font-mono-tabular text-sm font-semibold text-[#0F213E] tabular-nums">
                      {activeBookWords.toLocaleString('es-ES')} palabras (~{activeBookPages} págs.)
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#6B7280]">Fuentes verificadas</dt>
                    <dd className="mt-0.5 font-mono-tabular text-sm font-semibold text-[#0F213E] tabular-nums">
                      {sources.filter((s) => s.bookId === activeBook.id).length} referencias APA 7
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#6B7280]">Recursos didácticos</dt>
                    <dd className="mt-0.5 font-mono-tabular text-sm font-semibold text-[#0F213E] tabular-nums">
                      {resources.filter((r) => r.bookId === activeBook.id).length} mapas / cuadros
                    </dd>
                  </div>
                </dl>

                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => onNavigate('editor')}
                    className="inline-flex items-center gap-1.5 rounded-md bg-[#0F213E] px-3.5 py-2 text-xs font-medium text-[#FAF8F3] hover:bg-[#19335E] cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5 text-[#C4A255]" />
                    Abrir en Editor
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('pdf')}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#D8D0BE] bg-[#FAF8F3] px-3.5 py-2 text-xs font-medium text-[#0F213E] hover:bg-[#F2ECE0] cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5 text-[#A68438]" />
                    Compilar PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('laboratorio')}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#D8D0BE] bg-white px-3.5 py-2 text-xs font-medium text-[#0F213E] hover:bg-[#FAF8F3] cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#A68438]" />
                    Asistente IA
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-lg border border-[#DDD5C4] bg-white p-6">
            <h3 className="font-editorial text-xl font-semibold text-[#0F213E]">
              Accesos de producción editorial
            </h3>
            <div className="mt-4 divide-y divide-[#ECE6D8]">
              {[
                {
                  mod: 'investigacion' as NavModule,
                  icon: FlaskConical,
                  title: 'Investigación documental',
                  desc: `${sources.length} fuentes registradas con distinción epistémica y citas APA 7.`,
                },
                {
                  mod: 'mapas' as NavModule,
                  icon: Network,
                  title: 'Mapas conceptuales y recursos',
                  desc: `${resources.length} recursos didácticos creados para capítulos y estudio.`,
                },
                {
                  mod: 'biblioteca' as NavModule,
                  icon: Library,
                  title: 'Biblioteca digital JAIRRESTAURA',
                  desc: `${publishedCount} publicación(es) disponibles con lectura de muestra y PDF.`,
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.mod}
                    type="button"
                    onClick={() => onNavigate(item.mod)}
                    className="w-full py-3.5 flex items-start justify-between gap-3 text-left hover:bg-[#FAF8F3] px-2 -mx-2 rounded transition-colors cursor-pointer"
                  >
                    <div className="flex items-start gap-3">
                      <Icon className="w-4 h-4 text-[#A68438] mt-0.5 shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-[#0F213E]">
                          {item.title}
                        </p>
                        <p className="text-xs text-[#5A6170] mt-0.5">{item.desc}</p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#7A8190] shrink-0 mt-1" />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-lg border border-[#DDD5C4] bg-[#F4F0E6] p-5">
            <h3 className="text-xs font-semibold tracking-[0.08em] uppercase text-[#0F213E]">
              Estadísticas de lectura y comercialización
            </h3>
            <p className="mt-2 text-xs text-[#3A404D] leading-relaxed">
              Las métricas de lectura externa y ventas solo se registrarán cuando
              exista una pasarela o plataforma analítica real conectada a tus
              enlaces de comercialización en el módulo{' '}
              <strong>Editorial y ventas</strong>. No se muestran cifras
              simuladas ni estimaciones artificiales.
            </p>
            <div className="mt-3 flex items-center justify-between text-xs text-[#5A6170]">
              <span>Proyecto activo:</span>
              <select
                aria-label="Seleccionar libro activo"
                value={activeBook?.id || ''}
                onChange={(e) => onSelectBook(e.target.value)}
                className="rounded border border-[#D8D0BE] bg-white px-2.5 py-1 text-xs text-[#0F213E] max-w-[210px]"
              >
                {books.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.title}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
