import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Download,
  RefreshCw,
  Save,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { BackupBundle, EditorialSettings } from '../types/editorial';
import { exportAllData } from '../services/db';
import { ConfirmModal, PWAInstallButton } from './PWAControls';

interface SettingsModuleProps {
  settings: EditorialSettings;
  onSaveSettings: (next: EditorialSettings) => Promise<void>;
  onImportBundle: (bundle: BackupBundle, mode: 'merge' | 'replace') => Promise<void>;
}

export const SettingsModule: React.FC<SettingsModuleProps> = ({
  settings,
  onSaveSettings,
  onImportBundle,
}) => {
  const [form, setForm] = useState<EditorialSettings>(settings);
  const [savedMsg, setSavedMsg] = useState('');
  const [backupMsg, setBackupMsg] = useState('');
  const [backupError, setBackupError] = useState('');
  const [pendingBundle, setPendingBundle] = useState<BackupBundle | null>(null);
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');

  const [serverStatus, setServerStatus] = useState<{
    checked: boolean;
    online: boolean;
    aiConfigured: boolean;
  }>({ checked: false, online: false, aiConfigured: false });

  const checkServer = async () => {
    try {
      const res = await fetch('/api/health');
      if (!res.ok) throw new Error('offline');
      const data = await res.json();
      setServerStatus({
        checked: true,
        online: true,
        aiConfigured: Boolean(data.aiConfigured),
      });
    } catch {
      setServerStatus({ checked: true, online: false, aiConfigured: false });
    }
  };

  useEffect(() => {
    checkServer();
  }, []);

  const handleSaveIdentity = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSaveSettings(form);
    setSavedMsg('Configuración editorial guardada en almacenamiento local.');
    setTimeout(() => setSavedMsg(''), 2500);
  };

  const handleExportAll = async () => {
    setBackupError('');
    const bundle = await exportAllData();
    const blob = new Blob([JSON.stringify(bundle, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `respaldo-jairrestaura-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupMsg(
      `Respaldo exportado con ${bundle.books.length} libro(s), ${bundle.sources.length} fuentes y ${bundle.versions.length} versiones.`
    );
  };

  const handleSelectImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    setBackupError('');
    setBackupMsg('');
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}')) as BackupBundle;
        if (
          !parsed ||
          parsed.format !== 'jairrestaura-editorial-backup' ||
          !Array.isArray(parsed.books)
        ) {
          throw new Error(
            'El archivo seleccionado no tiene el formato válido de respaldo JAIRRESTAURA.'
          );
        }
        setPendingBundle(parsed);
      } catch (err) {
        setBackupError(
          err instanceof Error ? err.message : 'No se pudo leer el archivo JSON.'
        );
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DDD5C4] pb-4">
        <p className="text-xs tracking-[0.14em] uppercase text-[#A68438] font-medium">
          Identidad, Respaldo y Seguridad
        </p>
        <h1 className="mt-1 font-editorial text-3xl font-semibold text-[#0F213E]">
          Configuración de JAIRRESTAURA EDITORIAL
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Identity Form */}
        <form
          onSubmit={handleSaveIdentity}
          className="lg:col-span-7 rounded-lg border border-[#DDD5C4] bg-white p-6 space-y-4"
        >
          <h2 className="font-editorial text-xl font-semibold text-[#0F213E]">
            Identidad institucional y créditos por defecto
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#3A404D] mb-1">
                Nombre de la editorial
              </label>
              <input
                type="text"
                value={form.editorialName}
                onChange={(e) =>
                  setForm({ ...form, editorialName: e.target.value })
                }
                className="w-full rounded-md border border-[#D8D0BE] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#3A404D] mb-1">
                Director editorial
              </label>
              <input
                type="text"
                value={form.directorName}
                onChange={(e) =>
                  setForm({ ...form, directorName: e.target.value })
                }
                className="w-full rounded-md border border-[#D8D0BE] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#3A404D] mb-1">
                Lema editorial
              </label>
              <input
                type="text"
                value={form.motto}
                onChange={(e) => setForm({ ...form, motto: e.target.value })}
                className="w-full rounded-md border border-[#D8D0BE] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#3A404D] mb-1">
                Sede / Pie de edición
              </label>
              <input
                type="text"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full rounded-md border border-[#D8D0BE] px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#3A404D] mb-1">
              Nota legal y ética por defecto
            </label>
            <textarea
              rows={3}
              value={form.defaultLegalNotice}
              onChange={(e) =>
                setForm({ ...form, defaultLegalNotice: e.target.value })
              }
              className="w-full rounded-md border border-[#D8D0BE] bg-[#FAF8F3] p-3 text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#3A404D] mb-1">
              Biografía base del autor / director
            </label>
            <textarea
              rows={4}
              value={form.defaultAuthorBio}
              onChange={(e) =>
                setForm({ ...form, defaultAuthorBio: e.target.value })
              }
              className="w-full rounded-md border border-[#D8D0BE] bg-[#FAF8F3] p-3 text-xs"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            <span className="text-xs text-[#14532D]">{savedMsg}</span>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-md bg-[#0F213E] px-4 py-2 text-xs font-medium text-white hover:bg-[#19335E] cursor-pointer"
            >
              <Save className="w-3.5 h-3.5 text-[#C4A255]" />
              Guardar identidad
            </button>
          </div>
        </form>

        {/* Right Column: Backups, PWA, Security */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-lg border border-[#DDD5C4] bg-white p-6 space-y-4">
            <h2 className="font-editorial text-xl font-semibold text-[#0F213E]">
              Respaldo e importación de proyectos (JSON)
            </h2>
            <p className="text-xs text-[#5A6170] leading-relaxed">
              Exporta toda tu biblioteca (libros, capítulos, versiones, fuentes APA 7, documentos PDF adjuntos y mapas conceptuales) en un archivo portátil para conservarlo o trasladarlo a otro equipo.
            </p>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleExportAll}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#0F213E] px-4 py-2 text-xs font-medium text-white hover:bg-[#19335E] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-[#C4A255]" />
                Exportar respaldo completo
              </button>

              <label className="inline-flex items-center gap-1.5 rounded-md border border-[#D8D0BE] bg-[#FAF8F3] px-4 py-2 text-xs font-medium text-[#0F213E] hover:bg-[#F2ECE0] cursor-pointer">
                <Upload className="w-3.5 h-3.5 text-[#A68438]" />
                Importar respaldo
                <input
                  type="file"
                  accept="application/json,.json"
                  onChange={handleSelectImportFile}
                  className="sr-only"
                />
              </label>
            </div>

            {backupMsg && (
              <p className="text-xs text-[#14532D] bg-[#F0FDF4] border border-[#BBF7D0] rounded p-2.5">
                {backupMsg}
              </p>
            )}
            {backupError && (
              <p className="text-xs text-[#9A3412] bg-[#FEF2F2] border border-[#FECACA] rounded p-2.5">
                {backupError}
              </p>
            )}
          </div>

          <div className="rounded-lg border border-[#DDD5C4] bg-white p-6 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-editorial text-lg font-semibold text-[#0F213E]">
                Aplicación Web Progresiva y servicios
              </h3>
              <button
                type="button"
                onClick={checkServer}
                className="p-1.5 text-[#5A6170] hover:text-[#0F213E] cursor-pointer"
                aria-label="Comprobar servicios del servidor"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-2 text-xs text-[#3A404D]">
              <p className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#14532D]" />
                Almacenamiento local IndexedDB activo sin conexión.
              </p>
              <p className="flex items-center gap-2">
                <CheckCircle2
                  className={`w-3.5 h-3.5 ${
                    serverStatus.online ? 'text-[#14532D]' : 'text-[#A68438]'
                  }`}
                />
                {serverStatus.online
                  ? 'Buscador científico (OpenAlex/Crossref) disponible.'
                  : 'Trabajando en modo local sin conexión al servidor.'}
              </p>
              <p className="flex items-center gap-2">
                <CheckCircle2
                  className={`w-3.5 h-3.5 ${
                    serverStatus.aiConfigured ? 'text-[#14532D]' : 'text-[#A68438]'
                  }`}
                />
                {serverStatus.aiConfigured
                  ? 'Asistente de escritura con IA configurado en servidor.'
                  : 'Asistente IA opcional pendiente de clave de servidor (funciones locales 100% operativas).'}
              </p>
            </div>

            <div className="pt-2">
              <PWAInstallButton />
            </div>
          </div>

          <div className="rounded-lg border border-[#DDD5C4] bg-[#F4F0E6] p-5 space-y-2">
            <div className="flex items-center gap-2 text-[#0F213E]">
              <ShieldCheck className="w-4 h-4 text-[#A68438]" />
              <h3 className="text-xs font-semibold uppercase tracking-[0.08em]">
                Seguridad y ética editorial
              </h3>
            </div>
            <p className="text-xs text-[#3A404D] leading-relaxed">
              No registres datos reales de pacientes ni información clínica personal identificable. Los casos ilustrativos deben ser siempre composiciones ficticias pedagógicas.
            </p>
          </div>
        </div>
      </div>

      <ConfirmModal
        open={!!pendingBundle}
        title="Confirmar importación de respaldo"
        description={`Se detectaron ${pendingBundle?.books.length || 0} libro(s) y ${pendingBundle?.sources.length || 0} fuente(s). Elige si deseas fusionar con tus proyectos actuales o reemplazar la base local.`}
        confirmLabel={
          importMode === 'replace'
            ? 'Reemplazar base local'
            : 'Fusionar sin borrar actuales'
        }
        danger={importMode === 'replace'}
        onCancel={() => setPendingBundle(null)}
        onConfirm={async () => {
          if (pendingBundle) {
            await onImportBundle(pendingBundle, importMode);
            setBackupMsg('Respaldo importado y aplicado correctamente.');
          }
          setPendingBundle(null);
        }}
      />
      {pendingBundle && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] rounded-md border border-[#DDD5C4] bg-white px-4 py-2 shadow-lg flex items-center gap-3 text-xs">
          <span>Modo de importación:</span>
          <label className="flex items-center gap-1 cursor-pointer">
            <input
              type="radio"
              checked={importMode === 'merge'}
              onChange={() => setImportMode('merge')}
            />
            Fusionar (seguro)
          </label>
          <label className="flex items-center gap-1 cursor-pointer">
            <input
              type="radio"
              checked={importMode === 'replace'}
              onChange={() => setImportMode('replace')}
            />
            Reemplazar todo
          </label>
        </div>
      )}
    </div>
  );
};
