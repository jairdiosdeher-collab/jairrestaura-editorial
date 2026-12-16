import React, { useState } from 'react';
import { Download, Smartphone, WifiOff, AlertTriangle, X, BookOpen } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const PWAInstallButton: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex items-center gap-2 rounded-md bg-[#0F213E] px-3.5 py-2 text-xs font-medium text-[#FAF8F3] hover:bg-[#19335E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Download className="w-3.5 h-3.5 text-[#C4A255]" />
        {compact ? 'Instalar app' : 'Instalar aplicación'}
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuide(true)}
        className="inline-flex items-center gap-2 rounded-md border border-[#D8D0BE] bg-white px-3 py-1.5 text-xs font-medium text-[#0F213E] hover:bg-[#F4F0E6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Smartphone className="w-3.5 h-3.5 text-[#A68438]" />
        {compact ? 'App sin conexión' : 'Instalar PWA'}
      </button>

      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="w-full max-w-md rounded-lg border border-[#DDD5C4] bg-[#FAF8F3] p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-editorial text-2xl font-semibold text-[#0F213E]">
                  Instalar JAIRRESTAURA EDITORIAL
                </h3>
                <p className="mt-1 text-xs text-[#5A6170]">
                  Aplicación Web Progresiva con acceso sin conexión
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="p-1.5 text-[#5A6170] hover:text-[#0F213E] cursor-pointer"
                aria-label="Cerrar guía de instalación"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-sm text-[#242832] leading-relaxed">
              {isIOS ? (
                <ol className="list-decimal pl-5 space-y-2">
                  <li>Toca el botón <strong>Compartir</strong> en la barra inferior de Safari.</li>
                  <li>Desplázate y selecciona <strong>Agregar a pantalla de inicio</strong>.</li>
                  <li>Confirma el nombre <strong>JAIRRESTAURA</strong> para usarla sin conexión.</li>
                </ol>
              ) : (
                <ol className="list-decimal pl-5 space-y-2">
                  <li>En Chrome, Edge o navegador móvil, abre el menú del navegador o busca el icono de instalación en la barra de direcciones.</li>
                  <li>Selecciona <strong>Instalar aplicación</strong> o <strong>Agregar a pantalla de inicio</strong>.</li>
                  <li>Tus manuscritos, fuentes y mapas permanecerán guardados localmente en IndexedDB.</li>
                </ol>
              )}
            </div>
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="rounded-md bg-[#0F213E] px-4 py-2 text-xs font-medium text-[#FAF8F3] hover:bg-[#19335E] cursor-pointer"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed bottom-4 right-4 z-40 flex items-center gap-2 rounded-md border border-[#A68438]/40 bg-[#0F213E] px-3.5 py-2 text-xs font-medium text-[#FAF8F3] shadow-lg">
      <WifiOff className="w-3.5 h-3.5 text-[#C4A255]" />
      <span>Modo sin conexión · Edición local activa</span>
    </div>
  );
};

interface ConfirmModalProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  open,
  title,
  description,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  danger = false,
  onConfirm,
  onCancel,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
      <div className="w-full max-w-md rounded-lg border border-[#DDD5C4] bg-white p-6 shadow-xl">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 rounded-md bg-[#F4F0E6] p-2 text-[#0F213E]">
            <AlertTriangle className={`w-5 h-5 ${danger ? 'text-[#9A3412]' : 'text-[#A68438]'}`} />
          </div>
          <div>
            <h3 className="font-editorial text-xl font-semibold text-[#0F213E]">
              {title}
            </h3>
            <p className="mt-2 text-sm text-[#4A505E] leading-relaxed">{description}</p>
          </div>
        </div>
        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-md border border-[#DDD5C4] bg-white px-4 py-2 text-xs font-medium text-[#242832] hover:bg-[#FAF8F3] cursor-pointer"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`rounded-md px-4 py-2 text-xs font-medium text-white cursor-pointer ${
              danger
                ? 'bg-[#9A3412] hover:bg-[#7C2D12]'
                : 'bg-[#0F213E] hover:bg-[#19335E]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export const BookCoverVisual: React.FC<{
  title: string;
  subtitle?: string;
  author: string;
  coverImage?: string;
  className?: string;
}> = ({ title, subtitle, author, coverImage, className = '' }) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div
      className={`relative overflow-hidden rounded-md border border-[#D8D0BE] bg-[#0F213E] aspect-[3/4] flex flex-col justify-between p-4 text-[#FAF8F3] ${className}`}
    >
      {coverImage && !imgFailed ? (
        <>
          <img
            src={coverImage}
            alt={`Portada de ${title}`}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B172B]/92 via-[#0F213E]/48 to-[#0F213E]/72" />
        </>
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-[#0F213E] via-[#152D52] to-[#0A1629]" />
      )}

      <div className="relative z-10 flex items-center justify-between text-[10px] tracking-[0.18em] uppercase text-[#E6D3A3]">
        <span>JAIRRESTAURA</span>
        <BookOpen className="w-3.5 h-3.5 text-[#C4A255]" />
      </div>

      <div className="relative z-10 my-auto py-3">
        <div className="w-8 h-px bg-[#C4A255] mb-3" />
        <h4 className="font-editorial text-lg sm:text-xl font-semibold leading-tight text-white [text-wrap:balance]">
          {title}
        </h4>
        {subtitle && (
          <p className="mt-1.5 text-[11px] leading-snug text-[#E2DDD1] line-clamp-2">
            {subtitle}
          </p>
        )}
      </div>

      <div className="relative z-10 border-t border-[#C4A255]/35 pt-2">
        <p className="text-[11px] font-medium text-[#F5EFE0] truncate">{author}</p>
      </div>
    </div>
  );
};
