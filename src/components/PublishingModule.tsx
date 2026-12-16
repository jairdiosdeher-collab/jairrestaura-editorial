import React, { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Gift,
  Layers,
  MessageCircle,
  Save,
} from 'lucide-react';
import { Book, EditorialSettings } from '../types/editorial';
import { estimateBookPages } from '../utils/apa7';
import { BookCoverVisual } from './PWAControls';

interface PublishingModuleProps {
  books: Book[];
  activeBookId: string;
  settings: EditorialSettings;
  onSelectBook: (id: string) => void;
  onSaveBook: (book: Book) => Promise<void>;
}

export const PublishingModule: React.FC<PublishingModuleProps> = ({
  books,
  activeBookId,
  settings,
  onSelectBook,
  onSaveBook,
}) => {
  const book = books.find((b) => b.id === activeBookId) ?? books[0];
  const [savedNotice, setSavedNotice] = useState('');
  const [copiedWhatsApp, setCopiedWhatsApp] = useState(false);

  if (!book) return null;

  const updateCommercial = async (
    patch: Partial<Book['commercial']>
  ) => {
    await onSaveBook({
      ...book,
      commercial: { ...book.commercial, ...patch },
    });
  };

  const whatsappText = [
    `*${book.title}*`,
    book.subtitle ? `_${book.subtitle}_` : '',
    `Autor: ${book.author} · ${settings.editorialName}`,
    book.commercial.isFree
      ? 'Edición digital de acceso gratuito.'
      : `Disponibilidad: ${book.commercial.priceLabel || 'Consultar enlace editorial'}.`,
    book.commercial.publicSummary,
    book.commercial.externalPurchaseUrl
      ? `Más información y acceso: ${book.commercial.externalPurchaseUrl}`
      : '',
  ]
    .filter(Boolean)
    .join('\n\n');

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(whatsappText)}`;

  const handleDownloadBonus = () => {
    const content =
      book.commercial.bonusContent?.trim() ||
      `${book.commercial.bonusTitle || 'Bono editorial'}\n\n${book.commercial.bonusDescription}`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bono-${book.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Group books by collection & bundle
  const collections = Array.from(
    new Set(books.map((b) => b.commercial.collectionName).filter(Boolean))
  );

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DDD5C4] pb-4">
        <p className="text-xs tracking-[0.14em] uppercase text-[#A68438] font-medium">
          Módulo Editorial y Comercialización
        </p>
        <h1 className="mt-1 font-editorial text-3xl font-semibold text-[#0F213E]">
          Página de presentación, colecciones y distribución
        </h1>
        <p className="mt-1 text-xs text-[#5A6170]">
          Configura publicaciones gratuitas o de pago mediante enlaces externos reales, paquetes temáticos, bonos descargables y difusión por WhatsApp. Sin cobros simulados ni suscripciones obligatorias.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Configuration Form */}
        <div className="lg:col-span-6 rounded-lg border border-[#DDD5C4] bg-white p-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#3A404D] mb-1">
              Obra a configurar
            </label>
            <select
              value={book.id}
              onChange={(e) => onSelectBook(e.target.value)}
              className="w-full rounded-md border border-[#D8D0BE] px-3 py-2 text-xs text-[#0F213E]"
            >
              {books.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.title}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 rounded-lg bg-[#EDE7D9] p-1">
            <button
              type="button"
              onClick={() =>
                updateCommercial({
                  isFree: true,
                  priceLabel: 'Acceso abierto gratuito',
                })
              }
              className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                book.commercial.isFree
                  ? 'bg-white text-[#0F213E] shadow-sm'
                  : 'text-[#4A505E]'
              }`}
            >
              Publicación gratuita
            </button>
            <button
              type="button"
              onClick={() =>
                updateCommercial({
                  isFree: false,
                  priceLabel:
                    book.commercial.priceLabel === 'Acceso abierto gratuito'
                      ? 'Edición digital de pago'
                      : book.commercial.priceLabel,
                })
              }
              className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                !book.commercial.isFree
                  ? 'bg-white text-[#0F213E] shadow-sm'
                  : 'text-[#4A505E]'
              }`}
            >
              Publicación de pago (enlace externo)
            </button>
          </div>

          {!book.commercial.isFree && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#3A404D] mb-1">
                  Etiqueta de precio / edición
                </label>
                <input
                  type="text"
                  value={book.commercial.priceLabel}
                  onChange={(e) =>
                    updateCommercial({ priceLabel: e.target.value })
                  }
                  placeholder="Ej. $14 USD · Edición digital"
                  className="w-full rounded-md border border-[#D8D0BE] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#3A404D] mb-1">
                  Enlace real de compra externo
                </label>
                <input
                  type="url"
                  value={book.commercial.externalPurchaseUrl}
                  onChange={(e) =>
                    updateCommercial({ externalPurchaseUrl: e.target.value })
                  }
                  placeholder="https://tienda.jairrestaura.org/..."
                  className="w-full rounded-md border border-[#D8D0BE] px-3 py-2 text-xs"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-[#3A404D] mb-1">
              Sinopsis pública de presentación
            </label>
            <textarea
              rows={3}
              value={book.commercial.publicSummary}
              onChange={(e) =>
                updateCommercial({ publicSummary: e.target.value })
              }
              className="w-full rounded-md border border-[#D8D0BE] bg-[#FAF8F3] p-3 text-xs leading-relaxed"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#3A404D] mb-1">
                Colección temática
              </label>
              <input
                type="text"
                value={book.commercial.collectionName}
                onChange={(e) =>
                  updateCommercial({ collectionName: e.target.value })
                }
                placeholder="Ej. Colección Neurodiversidad"
                className="w-full rounded-md border border-[#D8D0BE] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#3A404D] mb-1">
                Paquete / Serie de libros
              </label>
              <input
                type="text"
                value={book.commercial.bundleTitle}
                onChange={(e) =>
                  updateCommercial({ bundleTitle: e.target.value })
                }
                placeholder="Ej. Paquete Psicología y Familia"
                className="w-full rounded-md border border-[#D8D0BE] px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="space-y-2 border-t border-[#ECE6D8] pt-3">
            <label className="block text-xs font-medium text-[#3A404D]">
              Bono descargable incluido
            </label>
            <input
              type="text"
              value={book.commercial.bonusTitle || ''}
              onChange={(e) => updateCommercial({ bonusTitle: e.target.value })}
              placeholder="Título del bono (ej. Guía de lectura familiar)"
              className="w-full rounded-md border border-[#D8D0BE] px-3 py-2 text-xs"
            />
            <textarea
              rows={3}
              value={book.commercial.bonusContent || book.commercial.bonusDescription}
              onChange={(e) =>
                updateCommercial({
                  bonusContent: e.target.value,
                  bonusDescription: e.target.value.slice(0, 140),
                })
              }
              placeholder="Contenido del bono descargable o notas complementarias..."
              className="w-full rounded-md border border-[#D8D0BE] bg-[#FAF8F3] p-3 text-xs"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            <span className="text-xs text-[#14532D]">
              {savedNotice}
            </span>
            <button
              type="button"
              onClick={() => {
                setSavedNotice('Ficha comercial guardada localmente.');
                setTimeout(() => setSavedNotice(''), 2200);
              }}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#0F213E] px-4 py-2 text-xs font-medium text-white cursor-pointer"
            >
              <Save className="w-3.5 h-3.5 text-[#C4A255]" />
              Confirmar ficha
            </button>
          </div>
        </div>

        {/* Live Presentation Page Preview */}
        <div className="lg:col-span-6 space-y-5">
          <div className="rounded-lg border border-[#DDD5C4] bg-white p-6 space-y-5">
            <p className="text-[11px] uppercase tracking-[0.14em] text-[#A68438]">
              Vista previa de página de presentación pública
            </p>

            <div className="flex flex-col sm:flex-row gap-5 items-start">
              <div className="w-36 shrink-0">
                <BookCoverVisual
                  title={book.title}
                  subtitle={book.subtitle}
                  author={book.author}
                  coverImage={book.coverImage}
                />
              </div>

              <div className="space-y-2.5 flex-1">
                {book.commercial.collectionName && (
                  <p className="text-xs text-[#5A6170]">
                    {book.commercial.collectionName}
                    {book.commercial.bundleTitle
                      ? ` · ${book.commercial.bundleTitle}`
                      : ''}
                  </p>
                )}
                <h2 className="font-editorial text-2xl font-semibold text-[#0F213E] leading-tight">
                  {book.title}
                </h2>
                <p className="text-xs text-[#5A6170]">
                  {book.author} · {book.chapters.length} capítulos · ~
                  {estimateBookPages(book)} páginas
                </p>
                <p className="text-sm text-[#242832] leading-relaxed">
                  {book.commercial.publicSummary}
                </p>
                <p className="text-sm font-semibold text-[#0F213E]">
                  {book.commercial.isFree
                    ? 'Distribución gratuita'
                    : book.commercial.priceLabel || 'Edición de pago'}
                </p>
              </div>
            </div>

            {(book.commercial.bonusTitle || book.commercial.bonusDescription) && (
              <div className="rounded-md border border-[#E5DEC9] bg-[#FAF8F3] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <Gift className="w-4 h-4 text-[#A68438] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-[#0F213E]">
                      {book.commercial.bonusTitle || 'Bono descargable incluido'}
                    </p>
                    <p className="text-xs text-[#5A6170]">
                      {book.commercial.bonusDescription}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleDownloadBonus}
                  className="inline-flex items-center gap-1.5 rounded border border-[#D8D0BE] bg-white px-3 py-1.5 text-xs font-medium text-[#0F213E] hover:bg-[#F4F0E6] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Descargar bono
                </button>
              </div>
            )}

            <div className="flex flex-wrap gap-2.5 pt-2 border-t border-[#ECE6D8]">
              {!book.commercial.isFree && book.commercial.externalPurchaseUrl && (
                <a
                  href={book.commercial.externalPurchaseUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#0F213E] px-4 py-2 text-xs font-medium text-white hover:bg-[#19335E]"
                >
                  Adquirir en enlace externo
                  <ExternalLink className="w-3.5 h-3.5 text-[#C4A255]" />
                </a>
              )}

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md border border-[#D8D0BE] bg-[#FAF8F3] px-4 py-2 text-xs font-medium text-[#0F213E] hover:bg-[#F2ECE0]"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#14532D]" />
                Compartir por WhatsApp
              </a>

              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(whatsappText);
                  setCopiedWhatsApp(true);
                  setTimeout(() => setCopiedWhatsApp(false), 1800);
                }}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#D8D0BE] px-3 py-2 text-xs text-[#0F213E] hover:bg-[#FAF8F3] cursor-pointer"
              >
                {copiedWhatsApp ? (
                  <Check className="w-3.5 h-3.5" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                {copiedWhatsApp ? 'Texto copiado' : 'Copiar ficha'}
              </button>
            </div>
          </div>

          {/* Collections Overview */}
          <div className="rounded-lg border border-[#DDD5C4] bg-white p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#A68438]" />
              <h3 className="font-editorial text-lg font-semibold text-[#0F213E]">
                Colecciones temáticas configuradas ({collections.length})
              </h3>
            </div>
            <div className="divide-y divide-[#ECE6D8] text-xs">
              {collections.map((col) => {
                const items = books.filter(
                  (b) => b.commercial.collectionName === col
                );
                return (
                  <div key={col} className="py-2.5 flex items-center justify-between gap-4">
                    <span className="font-medium text-[#0F213E]">{col}</span>
                    <span className="text-[#5A6170] tabular-nums">
                      {items.length} obra(s)
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
