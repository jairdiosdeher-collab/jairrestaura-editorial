import React, { useRef, useState } from 'react';
import {
  Download,
  Network,
  Plus,
  Trash2,
  Wand2,
} from 'lucide-react';
import {
  Book,
  ConceptResource,
  ConceptResourceType,
  MapEdge,
  MapNode,
} from '../types/editorial';
import { ConfirmModal } from './PWAControls';

interface ConceptMapsModuleProps {
  books: Book[];
  activeBookId: string;
  resources: ConceptResource[];
  onSaveResource: (res: ConceptResource) => Promise<void>;
  onDeleteResource: (id: string) => Promise<void>;
}

const RESOURCE_TYPES: Array<{ id: ConceptResourceType; label: string }> = [
  { id: 'mapa_conceptual', label: 'Mapa conceptual / mental' },
  { id: 'esquema', label: 'Esquema de capítulo' },
  { id: 'cuadro_comparativo', label: 'Cuadro comparativo' },
  { id: 'glosario', label: 'Glosario académico' },
  { id: 'linea_tiempo', label: 'Línea de tiempo' },
  { id: 'preguntas_estudio', label: 'Preguntas de estudio' },
  { id: 'resumen_academico', label: 'Resumen académico' },
];

export const ConceptMapsModule: React.FC<ConceptMapsModuleProps> = ({
  books,
  activeBookId,
  resources,
  onSaveResource,
  onDeleteResource,
}) => {
  const activeBook = books.find((b) => b.id === activeBookId) ?? books[0];
  const [selectedId, setSelectedId] = useState<string>(resources[0]?.id || '');
  const selected = resources.find((r) => r.id === selectedId) ?? resources[0];

  const [newType, setNewType] = useState<ConceptResourceType>('mapa_conceptual');
  const [newTitle, setNewTitle] = useState('');
  const [sourceChapterId, setSourceChapterId] = useState(
    activeBook?.chapters[0]?.id || ''
  );
  const [newNodeLabel, setNewNodeLabel] = useState('');
  const [newNodeSub, setNewNodeSub] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<ConceptResource | null>(null);

  const svgRef = useRef<SVGSVGElement | null>(null);

  // Offline automatic generator from real chapter structure & prose
  const handleAutoGenerateFromChapter = async () => {
    if (!activeBook) return;
    const ch =
      activeBook.chapters.find((c) => c.id === sourceChapterId) ??
      activeBook.chapters[0];
    if (!ch) return;

    const now = new Date().toISOString();
    const id = `res-${Date.now()}`;

    if (newType === 'mapa_conceptual') {
      const subTitles =
        ch.subchapters.length > 0
          ? ch.subchapters.map((s) => s.title)
          : ch.content
              .split(/\n\s*\n/)
              .map((p) => p.trim().split(/[.!?]/)[0].slice(0, 46))
              .filter(Boolean)
              .slice(0, 4);

      const branchLabels =
        subTitles.length > 0
          ? subTitles
          : [
              'Concepto central',
              'Dimensión clínica',
              'Vivencia humana',
              'Orientación práctica',
            ];

      const positions = [
        { x: 140, y: 75 },
        { x: 580, y: 75 },
        { x: 140, y: 295 },
        { x: 580, y: 295 },
        { x: 360, y: 55 },
        { x: 360, y: 315 },
      ];

      const nodes: MapNode[] = [
        {
          id: 'n-center',
          label: ch.title.slice(0, 34),
          sublabel: `Cap. ${ch.number}`,
          x: 360,
          y: 185,
          level: 'central',
        },
        ...branchLabels.slice(0, 6).map((lbl, idx) => ({
          id: `n-${idx + 1}`,
          label: lbl.slice(0, 34),
          sublabel: 'Eje temático',
          x: positions[idx].x,
          y: positions[idx].y,
          level: 'primario' as const,
        })),
      ];

      const edges: MapEdge[] = nodes
        .filter((n) => n.id !== 'n-center')
        .map((n, idx) => ({
          id: `e-${idx + 1}`,
          from: 'n-center',
          to: n.id,
          relation: 'desarrolla',
        }));

      const created: ConceptResource = {
        id,
        bookId: activeBook.id,
        chapterId: ch.id,
        type: 'mapa_conceptual',
        title: newTitle.trim() || `Mapa conceptual: ${ch.title}`,
        description: `Generado a partir de la estructura y contenido del Capítulo ${ch.number}.`,
        nodes,
        edges,
        createdAt: now,
        updatedAt: now,
      };
      await onSaveResource(created);
      setSelectedId(created.id);
      setNewTitle('');
      return;
    }

    if (newType === 'cuadro_comparativo') {
      const created: ConceptResource = {
        id,
        bookId: activeBook.id,
        chapterId: ch.id,
        type: 'cuadro_comparativo',
        title: newTitle.trim() || `Cuadro comparativo: ${ch.title}`,
        description: `Matriz analítica para el Capítulo ${ch.number}.`,
        tableHeaders: ['Criterio de análisis', 'Observación clínica', 'Acompañamiento humano'],
        tableRows: [
          ['Comprensión inicial', 'Evaluar historia evolutiva y contexto', 'Escucha empática sin estigmatización'],
          ['Necesidades de apoyo', 'Identificar sobrecarga o barreras', 'Acuerdos claros y ajustes razonables'],
        ],
        createdAt: now,
        updatedAt: now,
      };
      await onSaveResource(created);
      setSelectedId(created.id);
      setNewTitle('');
      return;
    }

    const paragraphs = ch.content
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);

    const items =
      newType === 'preguntas_estudio'
        ? (ch.reflectionQuestions.length > 0
            ? ch.reflectionQuestions
            : [
                `¿Cuál es la tesis central desarrollada en el capítulo "${ch.title}"?`,
                '¿Qué distinción ética y científica conviene recordar al aplicar este tema?',
              ]
          ).map((q, idx) => ({
            id: `it-${idx}`,
            heading: `Pregunta ${idx + 1}`,
            detail: q,
          }))
        : paragraphs.slice(0, 5).map((p, idx) => ({
            id: `it-${idx}`,
            heading:
              newType === 'linea_tiempo'
                ? `Hito ${idx + 1}`
                : newType === 'glosario'
                ? `Término ${idx + 1}`
                : `Núcleo ${idx + 1}`,
            detail: p.slice(0, 260),
          }));

    const created: ConceptResource = {
      id,
      bookId: activeBook.id,
      chapterId: ch.id,
      type: newType,
      title:
        newTitle.trim() ||
        `${RESOURCE_TYPES.find((r) => r.id === newType)?.label}: ${ch.title}`,
      description: `Recurso didáctico asociado al Capítulo ${ch.number}.`,
      items:
        items.length > 0
          ? items
          : [
              {
                id: 'it-0',
                heading: ch.title,
                detail: 'Añade contenido al capítulo o edita este elemento directamente.',
              },
            ],
      createdAt: now,
      updatedAt: now,
    };

    await onSaveResource(created);
    setSelectedId(created.id);
    setNewTitle('');
  };

  const handleExportSvg = () => {
    if (!svgRef.current || !selected) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svgRef.current);
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selected.id}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleAddNode = async () => {
    if (!selected || selected.type !== 'mapa_conceptual' || !newNodeLabel.trim())
      return;
    const nodes = selected.nodes ?? [];
    const edges = selected.edges ?? [];
    const count = nodes.length;
    const angle = (count * 1.15) % (Math.PI * 2);
    const x = Math.round(360 + Math.cos(angle) * 210);
    const y = Math.round(185 + Math.sin(angle) * 125);
    const id = `n-${Date.now()}`;
    const rootId = nodes[0]?.id;

    await onSaveResource({
      ...selected,
      nodes: [
        ...nodes,
        {
          id,
          label: newNodeLabel.trim(),
          sublabel: newNodeSub.trim() || undefined,
          x: Math.max(85, Math.min(635, x)),
          y: Math.max(45, Math.min(325, y)),
          level: 'primario',
        },
      ],
      edges: rootId
        ? [...edges, { id: `e-${Date.now()}`, from: rootId, to: id }]
        : edges,
    });
    setNewNodeLabel('');
    setNewNodeSub('');
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DDD5C4] pb-4">
        <p className="text-xs tracking-[0.14em] uppercase text-[#A68438] font-medium">
          Módulo de Recursos Didácticos
        </p>
        <h1 className="mt-1 font-editorial text-3xl font-semibold text-[#0F213E]">
          Mapas conceptuales, esquemas y cuadros comparativos
        </h1>
        <p className="mt-1 text-xs text-[#5A6170]">
          Genera recursos visuales y académicos desde los capítulos de tus libros, edítalos sin conexión y vincúlalos a la exportación PDF.
        </p>
      </div>

      {/* Generator Bar */}
      <div className="rounded-lg border border-[#DDD5C4] bg-white p-5 space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#0F213E]">
          Generador automático de recurso didáctico
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <select
            aria-label="Tipo de recurso"
            value={newType}
            onChange={(e) => setNewType(e.target.value as ConceptResourceType)}
            className="rounded-md border border-[#D8D0BE] px-3 py-2 text-xs text-[#0F213E]"
          >
            {RESOURCE_TYPES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Capítulo base"
            value={sourceChapterId}
            onChange={(e) => setSourceChapterId(e.target.value)}
            className="rounded-md border border-[#D8D0BE] px-3 py-2 text-xs text-[#0F213E]"
          >
            {activeBook?.chapters.map((ch) => (
              <option key={ch.id} value={ch.id}>
                Cap. {ch.number}. {ch.title}
              </option>
            ))}
          </select>

          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Título personalizado (opcional)..."
            className="rounded-md border border-[#D8D0BE] px-3 py-2 text-xs"
          />

          <button
            type="button"
            onClick={handleAutoGenerateFromChapter}
            className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[#0F213E] px-4 py-2 text-xs font-medium text-[#FAF8F3] hover:bg-[#19335E] cursor-pointer"
          >
            <Wand2 className="w-3.5 h-3.5 text-[#C4A255]" />
            Crear desde capítulo
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Resource List */}
        <aside className="lg:col-span-4 rounded-lg border border-[#DDD5C4] bg-white p-4 space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#0F213E] border-b border-[#ECE6D8] pb-2">
            Recursos guardados ({resources.length})
          </h3>
          {resources.length === 0 ? (
            <p className="text-xs text-[#5A6170] py-4">
              Crea tu primer mapa conceptual o cuadro comparativo arriba.
            </p>
          ) : (
            <div className="space-y-1.5">
              {resources.map((res) => (
                <div
                  key={res.id}
                  className={`rounded-md border p-2.5 flex items-start justify-between gap-2 ${
                    selected?.id === res.id
                      ? 'border-[#0F213E] bg-[#FAF8F3]'
                      : 'border-transparent hover:bg-[#FAF8F3]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedId(res.id)}
                    className="text-left flex-1 cursor-pointer"
                  >
                    <p className="text-xs font-semibold text-[#0F213E]">{res.title}</p>
                    <p className="text-[11px] text-[#5A6170] mt-0.5">
                      {RESOURCE_TYPES.find((t) => t.id === res.type)?.label}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(res)}
                    className="p-1 text-[#7A8190] hover:text-[#9A3412] cursor-pointer"
                    aria-label={`Eliminar ${res.title}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </aside>

        {/* Active Resource Canvas */}
        <div className="lg:col-span-8 rounded-lg border border-[#DDD5C4] bg-white p-6 space-y-5">
          {!selected ? (
            <div className="py-12 text-center text-xs text-[#5A6170]">
              <Network className="w-8 h-8 text-[#A68438] mx-auto mb-2" />
              Selecciona o genera un recurso didáctico para visualizarlo y editarlo.
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#ECE6D8] pb-3">
                <div>
                  <p className="text-xs text-[#A68438] uppercase tracking-[0.12em]">
                    {RESOURCE_TYPES.find((t) => t.id === selected.type)?.label}
                  </p>
                  <h2 className="font-editorial text-2xl font-semibold text-[#0F213E]">
                    {selected.title}
                  </h2>
                  <p className="text-xs text-[#5A6170] mt-0.5">{selected.description}</p>
                </div>
                {selected.type === 'mapa_conceptual' && (
                  <button
                    type="button"
                    onClick={handleExportSvg}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#D8D0BE] px-3 py-1.5 text-xs font-medium text-[#0F213E] hover:bg-[#FAF8F3] cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Descargar SVG
                  </button>
                )}
              </div>

              {/* Interactive SVG Concept Map */}
              {selected.type === 'mapa_conceptual' && (
                <div className="space-y-4">
                  <div className="overflow-x-auto rounded-lg border border-[#E5DEC9] bg-[#FAF8F3] p-2">
                    <svg
                      ref={svgRef}
                      viewBox="0 0 720 370"
                      className="w-full min-w-[540px] h-auto"
                    >
                      <rect width="720" height="370" fill="#FAF8F3" />
                      {(selected.edges ?? []).map((edge) => {
                        const from = selected.nodes?.find((n) => n.id === edge.from);
                        const to = selected.nodes?.find((n) => n.id === edge.to);
                        if (!from || !to) return null;
                        return (
                          <g key={edge.id}>
                            <line
                              x1={from.x}
                              y1={from.y}
                              x2={to.x}
                              y2={to.y}
                              stroke="#A68438"
                              strokeWidth="1.5"
                              strokeOpacity="0.7"
                            />
                            {edge.relation && (
                              <text
                                x={(from.x + to.x) / 2}
                                y={(from.y + to.y) / 2 - 4}
                                textAnchor="middle"
                                fontSize="9.5"
                                fill="#5A6170"
                                fontFamily="Plus Jakarta Sans, sans-serif"
                              >
                                {edge.relation}
                              </text>
                            )}
                          </g>
                        );
                      })}
                      {(selected.nodes ?? []).map((node) => {
                        const isCentral = node.level === 'central';
                        const w = isCentral ? 186 : 164;
                        const h = isCentral ? 58 : 50;
                        return (
                          <g key={node.id} transform={`translate(${node.x - w / 2}, ${node.y - h / 2})`}>
                            <rect
                              width={w}
                              height={h}
                              rx="6"
                              fill={isCentral ? '#0F213E' : '#FFFFFF'}
                              stroke={isCentral ? '#C4A255' : '#0F213E'}
                              strokeWidth={isCentral ? '2' : '1.2'}
                            />
                            <text
                              x={w / 2}
                              y={node.sublabel ? 22 : 29}
                              textAnchor="middle"
                              fontSize={isCentral ? '12.5' : '11.5'}
                              fontWeight="600"
                              fill={isCentral ? '#FAF8F3' : '#0F213E'}
                              fontFamily="Plus Jakarta Sans, sans-serif"
                            >
                              {node.label.slice(0, 26)}
                            </text>
                            {node.sublabel && (
                              <text
                                x={w / 2}
                                y={39}
                                textAnchor="middle"
                                fontSize="9.5"
                                fill={isCentral ? '#E6D3A3' : '#5A6170'}
                                fontFamily="Plus Jakarta Sans, sans-serif"
                              >
                                {node.sublabel.slice(0, 28)}
                              </text>
                            )}
                          </g>
                        );
                      })}
                    </svg>
                  </div>

                  <div className="flex flex-wrap gap-2 items-center">
                    <input
                      type="text"
                      value={newNodeLabel}
                      onChange={(e) => setNewNodeLabel(e.target.value)}
                      placeholder="Nuevo nodo conceptual..."
                      className="flex-1 min-w-[180px] rounded-md border border-[#D8D0BE] px-3 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      value={newNodeSub}
                      onChange={(e) => setNewNodeSub(e.target.value)}
                      placeholder="Subtítulo breve..."
                      className="w-44 rounded-md border border-[#D8D0BE] px-3 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={handleAddNode}
                      className="inline-flex items-center gap-1 rounded-md bg-[#0F213E] px-3.5 py-1.5 text-xs font-medium text-white cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5 text-[#C4A255]" />
                      Añadir nodo
                    </button>
                  </div>
                </div>
              )}

              {/* Comparative Table */}
              {selected.type === 'cuadro_comparativo' &&
                selected.tableHeaders &&
                selected.tableRows && (
                  <div className="space-y-3">
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse text-xs">
                        <thead>
                          <tr className="bg-[#0F213E] text-[#FAF8F3]">
                            {selected.tableHeaders.map((h, i) => (
                              <th key={i} className="p-2.5 text-left font-medium border border-[#0F213E]">
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {selected.tableRows.map((row, rIdx) => (
                            <tr key={rIdx} className="bg-white even:bg-[#FAF8F3]">
                              {row.map((cell, cIdx) => (
                                <td key={cIdx} className="p-2 border border-[#DDD5C4]">
                                  <input
                                    type="text"
                                    value={cell}
                                    onChange={(e) => {
                                      const nextRows = selected.tableRows!.map((r) => [...r]);
                                      nextRows[rIdx][cIdx] = e.target.value;
                                      onSaveResource({ ...selected, tableRows: nextRows });
                                    }}
                                    className="w-full bg-transparent text-xs focus:outline-none"
                                  />
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onSaveResource({
                          ...selected,
                          tableRows: [
                            ...(selected.tableRows ?? []),
                            selected.tableHeaders!.map(() => 'Nuevo criterio'),
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1 rounded border border-[#D8D0BE] px-3 py-1.5 text-xs text-[#0F213E] hover:bg-[#FAF8F3] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Añadir fila
                    </button>
                  </div>
                )}

              {/* Structured List Items (Esquema, Glosario, Línea de tiempo, Preguntas, Resumen) */}
              {selected.items && (
                <div className="space-y-3">
                  {selected.items.map((it, idx) => (
                    <div
                      key={it.id}
                      className="rounded-md border border-[#ECE6D8] bg-[#FAF8F3] p-3.5 space-y-2"
                    >
                      <input
                        type="text"
                        value={it.heading}
                        onChange={(e) => {
                          const next = [...selected.items!];
                          next[idx] = { ...it, heading: e.target.value };
                          onSaveResource({ ...selected, items: next });
                        }}
                        className="w-full rounded border border-[#D8D0BE] bg-white px-2.5 py-1 text-xs font-semibold text-[#0F213E]"
                      />
                      <textarea
                        rows={2}
                        value={it.detail}
                        onChange={(e) => {
                          const next = [...selected.items!];
                          next[idx] = { ...it, detail: e.target.value };
                          onSaveResource({ ...selected, items: next });
                        }}
                        className="w-full rounded border border-[#D8D0BE] bg-white p-2 text-xs leading-relaxed"
                      />
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      onSaveResource({
                        ...selected,
                        items: [
                          ...(selected.items ?? []),
                          {
                            id: `it-${Date.now()}`,
                            heading: 'Nuevo elemento',
                            detail: 'Descripción académica...',
                          },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 rounded border border-[#D8D0BE] px-3 py-1.5 text-xs text-[#0F213E] hover:bg-[#FAF8F3] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Añadir elemento
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <ConfirmModal
        open={!!deleteTarget}
        title="Eliminar recurso didáctico"
        description={`¿Confirmas eliminar "${deleteTarget?.title}"?`}
        confirmLabel="Eliminar"
        danger
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (deleteTarget) {
            await onDeleteResource(deleteTarget.id);
          }
          setDeleteTarget(null);
        }}
      />
    </div>
  );
};
