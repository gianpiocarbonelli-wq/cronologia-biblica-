import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import {
  Crosshair,
  Eye,
  EyeOff,
  GripHorizontal,
  ImagePlus,
  LayoutGrid,
  Link2,
  List,
  Move,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { ConceptMapData, ConceptMapNode } from '../types/ricerche';
import {
  CONCEPT_MAP_ARROW_COLORS,
  autoArrangeConceptMapNodes,
  clampPercent,
  createNextConceptMapNode,
} from '../utils/ricercheConceptMap';
import { processImageFileToRicercheImage } from '../utils/ricercheImageUtils';
import { isSafeExternalUrl } from '../utils/ricercheStorage';

interface RicercheConceptMapCanvasProps {
  data: ConceptMapData;
  mode: 'read' | 'edit';
  onChangeMode: (mode: 'read' | 'edit') => void;
  onChangeData: (next: ConceptMapData) => void;
}

type DragState =
  | { kind: 'node'; nodeId: string }
  | { kind: 'target'; nodeId: string }
  | {
      kind: 'center';
      startX: number;
      startY: number;
      originOffsetX: number;
      originOffsetY: number;
    }
  | null;

export function RicercheConceptMapCanvas({
  data,
  mode,
  onChangeMode,
  onChangeData,
}: RicercheConceptMapCanvasProps) {
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const centerFileInputRef = useRef<HTMLInputElement | null>(null);
  const nodeFileInputRef = useRef<HTMLInputElement | null>(null);

  const [canvasSize, setCanvasSize] = useState({ width: 1000, height: 680 });
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(
    data.nodes[0]?.id ?? null
  );
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [dragState, setDragState] = useState<DragState>(null);
  const [centerUrlDraft, setCenterUrlDraft] = useState('');
  const [showCenterUrlInput, setShowCenterUrlInput] = useState(false);
  const [nodeUrlDraft, setNodeUrlDraft] = useState('');
  const [feedback, setFeedback] = useState<{
    type: 'error' | 'info';
    text: string;
  } | null>(null);
  const [mobileListMode, setMobileListMode] = useState(false);

  const isEdit = mode === 'edit';

  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setCanvasSize({ width: rect.width, height: rect.height });
      }
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, [mobileListMode]);

  useEffect(() => {
    if (selectedNodeId && !data.nodes.some((n) => n.id === selectedNodeId)) {
      setSelectedNodeId(data.nodes[0]?.id ?? null);
    }
  }, [data.nodes, selectedNodeId]);

  const selectedNode =
    data.nodes.find((n) => n.id === selectedNodeId) ?? null;

  const updateNode = (nodeId: string, patch: Partial<ConceptMapNode>) => {
    onChangeData({
      ...data,
      nodes: data.nodes.map((n) => (n.id === nodeId ? { ...n, ...patch } : n)),
    });
  };

  const handleCanvasPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragState || !isEdit) return;
    const el = canvasRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    if (dragState.kind === 'center') {
      const dxPct = ((e.clientX - dragState.startX) / rect.width) * 100;
      const dyPct = ((e.clientY - dragState.startY) / rect.height) * 100;
      onChangeData({
        ...data,
        centerOffsetX: clampPercent(dragState.originOffsetX + dxPct * 1.4, -40, 40),
        centerOffsetY: clampPercent(dragState.originOffsetY + dyPct * 1.4, -40, 40),
      });
      return;
    }

    const px = clampPercent(((e.clientX - rect.left) / rect.width) * 100, 4, 96);
    const py = clampPercent(((e.clientY - rect.top) / rect.height) * 100, 5, 95);

    if (dragState.kind === 'node') {
      updateNode(dragState.nodeId, { x: px, y: py });
    } else if (dragState.kind === 'target') {
      updateNode(dragState.nodeId, { targetX: px, targetY: py });
    }
  };

  const handleCanvasPointerUp = () => {
    if (dragState) setDragState(null);
  };

  const handleAddNode = () => {
    const nextNode = createNextConceptMapNode(data.nodes);
    onChangeData({
      ...data,
      nodes: [...data.nodes, nextNode],
    });
    setSelectedNodeId(nextNode.id);
    setFeedback({
      type: 'info',
      text: `Aggiunto "${nextNode.title}". Trascinalo dove preferisci e punta la freccia sul dettaglio desiderato.`,
    });
  };

  const handleDeleteNode = (nodeId: string) => {
    const remaining = data.nodes.filter((n) => n.id !== nodeId);
    onChangeData({
      ...data,
      nodes: remaining,
    });
    if (selectedNodeId === nodeId) {
      setSelectedNodeId(remaining[0]?.id ?? null);
    }
  };

  const handleUploadCenterImage = async (file: File) => {
    setFeedback(null);
    const res = await processImageFileToRicercheImage(file, 0);
    if (!res.ok) {
      setFeedback({ type: 'error', text: res.error });
      return;
    }
    onChangeData({
      ...data,
      centerImage: res.image.dataUrl,
      centerImageName: res.image.name,
      centerScale: 100,
      centerOffsetX: 0,
      centerOffsetY: 0,
    });
    if (res.warning) {
      setFeedback({ type: 'info', text: res.warning });
    }
  };

  const handleApplyCenterUrl = () => {
    const clean = centerUrlDraft.trim();
    if (!clean) {
      setShowCenterUrlInput(false);
      return;
    }
    if (!isSafeExternalUrl(clean)) {
      setFeedback({
        type: 'error',
        text: 'Inserisci un URL valido che inizi con https:// oppure http://.',
      });
      return;
    }
    setFeedback(null);
    onChangeData({
      ...data,
      centerImage: clean,
      centerImageName: 'Immagine esterna',
      centerScale: 100,
      centerOffsetX: 0,
      centerOffsetY: 0,
    });
    setCenterUrlDraft('');
    setShowCenterUrlInput(false);
  };

  const handleUploadNodeImage = async (nodeId: string, file: File) => {
    setFeedback(null);
    const res = await processImageFileToRicercheImage(file, 0);
    if (!res.ok) {
      setFeedback({ type: 'error', text: res.error });
      return;
    }
    updateNode(nodeId, { secondaryImage: res.image.dataUrl });
    if (res.warning) {
      setFeedback({ type: 'info', text: res.warning });
    }
  };

  const handleApplyNodeUrl = (nodeId: string) => {
    const clean = nodeUrlDraft.trim();
    if (!clean) return;
    if (!isSafeExternalUrl(clean)) {
      setFeedback({
        type: 'error',
        text: 'Il link immagine del riquadro deve iniziare con https:// oppure http://.',
      });
      return;
    }
    setFeedback(null);
    updateNode(nodeId, { secondaryImage: clean });
    setNodeUrlDraft('');
  };

  const centerScale = data.centerScale ?? 100;
  const centerOffsetX = data.centerOffsetX ?? 0;
  const centerOffsetY = data.centerOffsetY ?? 0;

  return (
    <div className="flex flex-col gap-3" data-testid="concept-map-studio">
      {/* Studio Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E5DFD3] bg-[#FBF9F5] p-2.5 dark:border-[#2A313C] dark:bg-[#0D1117]">
        {/* Mode Switcher */}
        <div
          className="inline-flex rounded-md border border-[#D6CEBE] bg-[#FFFFFF] p-0.5 dark:border-[#2A313C] dark:bg-[#161B22]"
          role="group"
          aria-label="Modalità scheda visuale"
        >
          <button
            type="button"
            onClick={() => {
              onChangeMode('read');
              setMobileListMode(false);
            }}
            aria-pressed={!isEdit}
            data-testid="concept-mode-read"
            className={`inline-flex min-h-[34px] items-center gap-1.5 rounded px-3 text-xs font-semibold transition-colors cursor-pointer ${
              !isEdit
                ? 'bg-[#1E3A8A] text-white dark:bg-[#D97706] dark:text-[#0D1117]'
                : 'text-[#44403C] hover:bg-[#F2EEE6] dark:text-[#CBD5E1] dark:hover:bg-[#212834]'
            }`}
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Visualizzazione / Lettura</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onChangeMode('edit');
              setMobileListMode(false);
            }}
            aria-pressed={isEdit}
            data-testid="concept-mode-edit"
            className={`inline-flex min-h-[34px] items-center gap-1.5 rounded px-3 text-xs font-semibold transition-colors cursor-pointer ${
              isEdit
                ? 'bg-[#1E3A8A] text-white dark:bg-[#D97706] dark:text-[#0D1117]'
                : 'text-[#44403C] hover:bg-[#F2EEE6] dark:text-[#CBD5E1] dark:hover:bg-[#212834]'
            }`}
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Modifica</span>
          </button>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-1.5">
          {!isEdit && (
            <button
              type="button"
              onClick={() => setMobileListMode((v) => !v)}
              className="inline-flex md:hidden min-h-[34px] items-center gap-1.5 rounded-md border border-[#D6CEBE] bg-[#FFFFFF] px-2.5 text-xs font-medium text-[#1C1917] dark:border-[#2A313C] dark:bg-[#161B22] dark:text-[#F3F0E8] cursor-pointer"
            >
              <List className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{mobileListMode ? 'Mappa' : 'Elenco'}</span>
            </button>
          )}

          {/* Arrows Toggle */}
          <button
            type="button"
            onClick={() =>
              onChangeData({ ...data, showArrows: !data.showArrows })
            }
            aria-pressed={data.showArrows}
            data-testid="concept-toggle-arrows"
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-[#D6CEBE] bg-[#FFFFFF] px-2.5 text-xs font-medium text-[#1C1917] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#161B22] dark:text-[#F3F0E8] dark:hover:bg-[#212834] cursor-pointer"
          >
            {data.showArrows ? (
              <Eye className="h-3.5 w-3.5 text-[#1E3A8A] dark:text-[#FCD34D]" aria-hidden="true" />
            ) : (
              <EyeOff className="h-3.5 w-3.5 text-[#78716C]" aria-hidden="true" />
            )}
            <span>{data.showArrows ? 'Frecce visibili' : 'Frecce nascoste'}</span>
          </button>

          {isEdit && (
            <>
              {/* Arrow Color Palette */}
              <div
                className="flex items-center gap-1 rounded-md border border-[#D6CEBE] bg-[#FFFFFF] px-2 py-1 dark:border-[#2A313C] dark:bg-[#161B22]"
                aria-label="Colore frecce predefinito"
              >
                {CONCEPT_MAP_ARROW_COLORS.map((c) => {
                  const active =
                    data.arrowColor.toLowerCase() === c.hex.toLowerCase();
                  return (
                    <button
                      key={c.hex}
                      type="button"
                      title={`Colore frecce: ${c.label}`}
                      aria-label={`Colore frecce ${c.label}`}
                      onClick={() => onChangeData({ ...data, arrowColor: c.hex })}
                      className={`h-5 w-5 rounded-full transition-transform cursor-pointer ${
                        active
                          ? 'scale-110 ring-2 ring-offset-1 ring-[#1C1917]/50 dark:ring-[#F3F0E8]/70 dark:ring-offset-[#161B22]'
                          : 'opacity-80 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: c.hex }}
                    />
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() =>
                  onChangeData({
                    ...data,
                    nodes: autoArrangeConceptMapNodes(data.nodes),
                  })
                }
                title="Ridisponi automaticamente tutti i riquadri intorno al centro"
                className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-[#D6CEBE] bg-[#FFFFFF] px-2.5 text-xs font-medium text-[#1C1917] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#161B22] dark:text-[#F3F0E8] dark:hover:bg-[#212834] cursor-pointer"
              >
                <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Auto-disponi</span>
              </button>

              <button
                type="button"
                onClick={handleAddNode}
                data-testid="concept-add-node-btn"
                className="inline-flex min-h-[34px] items-center gap-1 rounded-md bg-[#1E3A8A] px-3 text-xs font-semibold text-white hover:bg-[#1D4ED8] dark:bg-[#D97706] dark:text-[#0D1117] dark:hover:bg-[#F59E0B] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Aggiungi Riquadro</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Central Image Controls Bar (Edit mode) */}
      {isEdit && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#EBE6DF] bg-[#FFFFFF] px-3 py-2 text-xs dark:border-[#2A313C] dark:bg-[#161B22]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-[#1C1917] dark:text-[#F3F0E8]">
              Immagine centrale:
            </span>
            <input
              ref={centerFileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml,.jpg,.jpeg,.png,.webp,.gif,.svg"
              className="hidden"
              aria-label="Carica immagine principale centrale"
              data-testid="concept-center-file-input"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  void handleUploadCenterImage(file);
                  e.target.value = '';
                }
              }}
            />
            <button
              type="button"
              onClick={() => centerFileInputRef.current?.click()}
              className="inline-flex min-h-[32px] items-center gap-1 rounded border border-[#D6CEBE] bg-[#FBF9F5] px-2.5 font-medium text-[#1C1917] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8] cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Carica file</span>
            </button>
            <button
              type="button"
              onClick={() => setShowCenterUrlInput((v) => !v)}
              className="inline-flex min-h-[32px] items-center gap-1 rounded border border-[#D6CEBE] bg-[#FBF9F5] px-2.5 font-medium text-[#1C1917] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8] cursor-pointer"
            >
              <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Da URL</span>
            </button>
            {data.centerImage && (
              <button
                type="button"
                onClick={() =>
                  onChangeData({
                    ...data,
                    centerImage: undefined,
                    centerImageName: undefined,
                    centerScale: 100,
                    centerOffsetX: 0,
                    centerOffsetY: 0,
                  })
                }
                className="inline-flex min-h-[32px] items-center gap-1 rounded border border-[#E5DFD3] px-2 text-[#9A3412] hover:bg-[#9A3412]/10 dark:border-[#2A313C] dark:text-[#FDBA74] cursor-pointer"
              >
                <Trash2 className="h-3 w-3" aria-hidden="true" />
                <span>Rimuovi</span>
              </button>
            )}
          </div>

          {data.centerImage && (
            <div className="flex flex-wrap items-center gap-2.5">
              <label className="inline-flex items-center gap-2 text-[11px] text-[#57534E] dark:text-[#9CA3AF]">
                <span>Zoom:</span>
                <input
                  type="range"
                  min={50}
                  max={180}
                  step={5}
                  value={centerScale}
                  onChange={(e) =>
                    onChangeData({
                      ...data,
                      centerScale: Number(e.target.value),
                    })
                  }
                  aria-label="Ridimensiona immagine centrale"
                  className="w-24 accent-[#1E3A8A] dark:accent-[#D97706]"
                />
                <span className="font-mono tabular-nums w-9 text-right">
                  {centerScale}%
                </span>
              </label>
              <button
                type="button"
                onClick={() =>
                  onChangeData({
                    ...data,
                    centerScale: 100,
                    centerOffsetX: 0,
                    centerOffsetY: 0,
                  })
                }
                title="Centra immagine principale"
                className="inline-flex min-h-[30px] items-center gap-1 rounded border border-[#E5DFD3] px-2 text-[11px] font-medium text-[#44403C] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:text-[#CBD5E1] cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>Centra</span>
              </button>
            </div>
          )}

          {showCenterUrlInput && (
            <div className="flex w-full items-center gap-2 pt-1.5 border-t border-[#F2EEE6] dark:border-[#212834]">
              <input
                type="url"
                value={centerUrlDraft}
                onChange={(e) => setCenterUrlDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleApplyCenterUrl();
                  }
                }}
                placeholder="https://esempio.it/immagine.jpg"
                aria-label="URL immagine principale centrale"
                className="flex-1 min-h-[34px] rounded border border-[#D6CEBE] bg-[#FBF9F5] px-2.5 text-xs text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8]"
              />
              <button
                type="button"
                onClick={handleApplyCenterUrl}
                className="min-h-[34px] rounded bg-[#1E3A8A] px-3 text-xs font-semibold text-white hover:bg-[#1D4ED8] dark:bg-[#D97706] dark:text-[#0D1117] cursor-pointer"
              >
                Applica
              </button>
            </div>
          )}
        </div>
      )}

      {feedback && (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={`flex items-center justify-between gap-2 rounded-md px-3 py-1.5 text-xs ${
            feedback.type === 'error'
              ? 'border border-[#9A3412]/35 bg-[#9A3412]/10 text-[#9A3412] dark:border-[#EA580C]/40 dark:bg-[#EA580C]/15 dark:text-[#FDBA74]'
              : 'border border-[#1E3A8A]/25 bg-[#1E3A8A]/8 text-[#1E3A8A] dark:border-[#60A5FA]/35 dark:bg-[#3B82F6]/12 dark:text-[#93C5FD]'
          }`}
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Chiudi avviso"
            className="rounded p-0.5 hover:bg-black/5 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Optional Mobile List Reading View */}
      {!isEdit && mobileListMode ? (
        <div className="space-y-3 md:hidden">
          {data.centerImage && (
            <figure className="overflow-hidden rounded-lg border border-[#E5DFD3] bg-[#FFFFFF] dark:border-[#2A313C] dark:bg-[#161B22]">
              <img
                src={data.centerImage}
                alt={data.centerImageName || 'Immagine centrale'}
                className="max-h-64 w-full object-contain bg-[#F2EEE6] dark:bg-[#0D1117]"
              />
            </figure>
          )}
          <div className="space-y-2.5">
            {data.nodes.map((node, idx) => (
              <div
                key={node.id}
                className="rounded-lg border border-[#E5DFD3] bg-[#FFFFFF] p-3 dark:border-[#2A313C] dark:bg-[#161B22]"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-bold text-white"
                    style={{
                      backgroundColor: node.arrowColor || data.arrowColor,
                    }}
                  >
                    {idx + 1}
                  </span>
                  <h4 className="font-serif text-sm font-semibold text-[#1C1917] dark:text-[#F3F0E8]">
                    {node.title || `Dettaglio ${idx + 1}`}
                  </h4>
                </div>
                {node.secondaryImage && (
                  <img
                    src={node.secondaryImage}
                    alt={node.title}
                    className="mt-2 h-28 w-full rounded object-cover"
                  />
                )}
                {node.description && (
                  <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-[#44403C] dark:text-[#CBD5E1]">
                    {node.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* Interactive Concept Map Canvas (scrollable on narrow mobile) */
        <div className="timeline-scroll overflow-x-auto rounded-lg border border-[#E5DFD3] bg-[#FFFFFF] dark:border-[#2A313C] dark:bg-[#161B22]">
          <div
            ref={canvasRef}
            onPointerMove={handleCanvasPointerMove}
            onPointerUp={handleCanvasPointerUp}
            onPointerLeave={handleCanvasPointerUp}
            data-testid="concept-map-canvas"
            className={`relative h-[640px] lg:h-[700px] w-full min-w-[960px] select-none overflow-hidden ${
              isEdit
                ? 'bg-[radial-gradient(#D6CEBE_1px,transparent_1px)] [background-size:20px_20px] dark:bg-[radial-gradient(#2A313C_1px,transparent_1px)] bg-[#FBF9F5] dark:bg-[#0F141C]'
                : 'bg-[#FBF9F5] dark:bg-[#0F141C]'
            }`}
          >
            {/* Central Main Image Frame */}
            <div
              className={`absolute left-1/2 top-1/2 z-[5] -translate-x-1/2 -translate-y-1/2 w-[31%] h-[39%] rounded-lg border-2 ${
                data.centerImage
                  ? 'border-[#D6CEBE] bg-[#FFFFFF] shadow-md dark:border-[#374151] dark:bg-[#161B22]'
                  : 'border-dashed border-[#B8AFA0] bg-[#FFFFFF]/90 dark:border-[#374151] dark:bg-[#161B22]/90'
              } overflow-hidden flex items-center justify-center`}
              data-testid="concept-center-frame"
            >
              {data.centerImage ? (
                <div
                  className={`relative h-full w-full overflow-hidden flex items-center justify-center ${
                    isEdit && centerScale > 100
                      ? 'cursor-grab active:cursor-grabbing'
                      : ''
                  }`}
                  onPointerDown={(e) => {
                    if (!isEdit) return;
                    if (e.target === e.currentTarget || (e.target as HTMLElement).tagName === 'IMG') {
                      e.currentTarget.setPointerCapture(e.pointerId);
                      setDragState({
                        kind: 'center',
                        startX: e.clientX,
                        startY: e.clientY,
                        originOffsetX: centerOffsetX,
                        originOffsetY: centerOffsetY,
                      });
                    }
                  }}
                >
                  <img
                    src={data.centerImage}
                    alt={data.centerImageName || 'Immagine centrale'}
                    draggable={false}
                    style={{
                      transform: `translate(${centerOffsetX}%, ${centerOffsetY}%) scale(${centerScale / 100})`,
                    }}
                    className="h-full w-full object-contain pointer-events-none select-none transition-transform duration-75"
                  />
                  {isEdit && (
                    <span className="pointer-events-none absolute bottom-1.5 right-1.5 inline-flex items-center gap-1 rounded bg-[#1C1917]/60 px-1.5 py-0.5 text-[10px] text-white">
                      <Move className="h-2.5 w-2.5" aria-hidden="true" />
                      Centra / trascina
                    </span>
                  )}
                </div>
              ) : (
                <div className="p-4 text-center">
                  <ImagePlus
                    className="mx-auto h-7 w-7 text-[#78716C] dark:text-[#6B7280]"
                    aria-hidden="true"
                  />
                  <p className="mt-1.5 font-serif text-sm font-semibold text-[#1C1917] dark:text-[#F3F0E8]">
                    Immagine principale
                  </p>
                  {isEdit ? (
                    <div className="mt-2 flex flex-wrap justify-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => centerFileInputRef.current?.click()}
                        className="rounded bg-[#1E3A8A] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#1D4ED8] dark:bg-[#D97706] dark:text-[#0D1117] cursor-pointer"
                      >
                        Carica
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowCenterUrlInput(true)}
                        className="rounded border border-[#D6CEBE] bg-[#FFFFFF] px-2.5 py-1 text-[11px] font-medium text-[#1C1917] dark:border-[#374151] dark:bg-[#0D1117] dark:text-[#F3F0E8] cursor-pointer"
                      >
                        URL
                      </button>
                    </div>
                  ) : (
                    <p className="mt-1 text-[11px] text-[#78716C]">
                      Passa a Modifica per inserire un’immagine
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Dynamic Interactive SVG Arrow Layer */}
            {data.showArrows && (
              <svg
                width={canvasSize.width}
                height={canvasSize.height}
                viewBox={`0 0 ${canvasSize.width} ${canvasSize.height}`}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-[15] h-full w-full"
              >
                <defs>
                  {data.nodes.map((node) => {
                    const color = node.arrowColor || data.arrowColor;
                    return (
                      <marker
                        key={`arrow-marker-${node.id}`}
                        id={`cm-arrow-${node.id}`}
                        markerWidth="10"
                        markerHeight="10"
                        refX="8"
                        refY="5"
                        orient="auto"
                        markerUnits="strokeWidth"
                      >
                        <path d="M0,1 L9,5 L0,9 L2,5 Z" fill={color} />
                      </marker>
                    );
                  })}
                </defs>

                {data.nodes.map((node) => {
                  const x1 = (node.x / 100) * canvasSize.width;
                  const y1 = (node.y / 100) * canvasSize.height;
                  const x2 = (node.targetX / 100) * canvasSize.width;
                  const y2 = (node.targetY / 100) * canvasSize.height;
                  const color = node.arrowColor || data.arrowColor;
                  const isHighlighted =
                    selectedNodeId === node.id || hoveredNodeId === node.id;

                  return (
                    <g key={`arrow-line-${node.id}`}>
                      <line
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke={color}
                        strokeWidth={isHighlighted ? 3 : 2}
                        strokeOpacity={
                          isHighlighted || (!selectedNodeId && !hoveredNodeId)
                            ? 0.92
                            : 0.45
                        }
                        markerEnd={`url(#cm-arrow-${node.id})`}
                      />
                    </g>
                  );
                })}
              </svg>
            )}

            {/* Draggable Arrow Target Handles (Edit Mode only) */}
            {isEdit &&
              data.showArrows &&
              data.nodes.map((node, idx) => {
                const color = node.arrowColor || data.arrowColor;
                const active =
                  selectedNodeId === node.id ||
                  (dragState?.kind === 'target' && dragState.nodeId === node.id);
                return (
                  <button
                    key={`target-${node.id}`}
                    type="button"
                    data-testid={`concept-target-${idx}`}
                    title={`Trascina la punta della freccia ${idx + 1} (${node.title})`}
                    aria-label={`Trascina punta freccia ${idx + 1}`}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      e.currentTarget.setPointerCapture(e.pointerId);
                      setSelectedNodeId(node.id);
                      setDragState({ kind: 'target', nodeId: node.id });
                    }}
                    onMouseEnter={() => setHoveredNodeId(node.id)}
                    onMouseLeave={() => setHoveredNodeId(null)}
                    style={{
                      left: `${node.targetX}%`,
                      top: `${node.targetY}%`,
                      borderColor: color,
                    }}
                    className={`absolute z-[30] -translate-x-1/2 -translate-y-1/2 inline-flex h-6 w-6 items-center justify-center rounded-full border-2 bg-[#FFFFFF] shadow-md transition-transform cursor-grab active:cursor-grabbing ${
                      active ? 'scale-125 ring-2 ring-[#1E3A8A]/35' : 'hover:scale-115'
                    }`}
                  >
                    <span
                      className="font-mono text-[10px] font-bold leading-none"
                      style={{ color }}
                    >
                      {idx + 1}
                    </span>
                  </button>
                );
              })}

            {/* Modular Annotation Cards */}
            {data.nodes.map((node, idx) => {
              const color = node.arrowColor || data.arrowColor;
              const isSelected = selectedNodeId === node.id;
              return (
                <div
                  key={node.id}
                  data-testid={`concept-node-${idx}`}
                  onClick={() => setSelectedNodeId(node.id)}
                  onMouseEnter={() => setHoveredNodeId(node.id)}
                  onMouseLeave={() => setHoveredNodeId(null)}
                  style={{
                    left: `${node.x}%`,
                    top: `${node.y}%`,
                    borderTopColor: color,
                  }}
                  className={`absolute z-[20] -translate-x-1/2 -translate-y-1/2 w-[178px] rounded-md border border-[#E5DFD3] border-t-2 bg-[#FFFFFF] shadow-sm transition-shadow dark:border-[#2A313C] dark:bg-[#161B22] ${
                    isSelected
                      ? 'ring-2 ring-[#1E3A8A]/40 shadow-md dark:ring-[#FBBF24]/45 z-[25]'
                      : 'hover:shadow-md'
                  }`}
                >
                  {isEdit && (
                    <div
                      data-testid={`concept-node-drag-${idx}`}
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        e.currentTarget.setPointerCapture(e.pointerId);
                        setSelectedNodeId(node.id);
                        setDragState({ kind: 'node', nodeId: node.id });
                      }}
                      title="Trascina per riposizionare il riquadro"
                      className="flex items-center justify-between gap-1 rounded-t border-b border-[#F2EEE6] bg-[#FBF9F5] px-1.5 py-0.5 cursor-grab active:cursor-grabbing dark:border-[#212834] dark:bg-[#0D1117]"
                    >
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-[#57534E] dark:text-[#9CA3AF]">
                        <GripHorizontal className="h-3 w-3" aria-hidden="true" />
                        <span>#{idx + 1}</span>
                      </span>
                      <button
                        type="button"
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteNode(node.id);
                        }}
                        aria-label={`Elimina riquadro ${node.title}`}
                        title="Elimina riquadro"
                        data-testid={`concept-node-delete-${idx}`}
                        className="rounded p-0.5 text-[#9A3412] hover:bg-[#9A3412]/10 dark:text-[#FDBA74] cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>
                  )}

                  <div className="p-2 space-y-1">
                    <div className="flex items-start gap-1.5">
                      {!isEdit && (
                        <span
                          className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full font-mono text-[9px] font-bold text-white"
                          style={{ backgroundColor: color }}
                        >
                          {idx + 1}
                        </span>
                      )}
                      <p className="min-w-0 flex-1 text-xs font-semibold leading-snug text-[#1C1917] dark:text-[#F3F0E8] line-clamp-2 break-words">
                        {node.title || `Dettaglio ${idx + 1}`}
                      </p>
                    </div>

                    {node.secondaryImage && (
                      <img
                        src={node.secondaryImage}
                        alt={node.title}
                        className="h-12 w-full rounded object-cover border border-[#EBE6DF] dark:border-[#2A313C]"
                      />
                    )}

                    {node.description ? (
                      <p className="text-[10.5px] leading-snug text-[#57534E] dark:text-[#9CA3AF] line-clamp-2 break-words">
                        {node.description}
                      </p>
                    ) : isEdit ? (
                      <p className="text-[10px] italic text-[#A8A29E] dark:text-[#6B7280]">
                        Clicca per scrivere la spiegazione
                      </p>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Selected Node Detail Panel (Reading & Editing) */}
      {selectedNode && (
        <div
          className="rounded-lg border border-[#E5DFD3] bg-[#FFFFFF] p-3.5 sm:p-4 dark:border-[#2A313C] dark:bg-[#161B22]"
          data-testid="concept-selected-panel"
        >
          {isEdit ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EBE6DF] pb-2 dark:border-[#2A313C]">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E3A8A] dark:text-[#FCD34D]">
                  <Crosshair className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    Riquadro #{data.nodes.findIndex((n) => n.id === selectedNode.id) + 1} di {data.nodes.length}
                  </span>
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] text-[#57534E] dark:text-[#9CA3AF]">
                    Freccia:
                  </span>
                  {CONCEPT_MAP_ARROW_COLORS.map((c) => {
                    const currentCol = selectedNode.arrowColor || data.arrowColor;
                    const active = currentCol.toLowerCase() === c.hex.toLowerCase();
                    return (
                      <button
                        key={c.hex}
                        type="button"
                        onClick={() => updateNode(selectedNode.id, { arrowColor: c.hex })}
                        title={`Colore freccia: ${c.label}`}
                        aria-label={`Colore freccia riquadro ${c.label}`}
                        className={`h-4.5 w-4.5 rounded-full cursor-pointer ${
                          active
                            ? 'ring-2 ring-offset-1 ring-[#1C1917]/50 dark:ring-[#F3F0E8]/70'
                            : 'opacity-75 hover:opacity-100'
                        }`}
                        style={{ backgroundColor: c.hex }}
                      />
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => handleDeleteNode(selectedNode.id)}
                    className="ml-2 inline-flex min-h-[30px] items-center gap-1 rounded border border-[#E5DFD3] px-2 text-[11px] font-medium text-[#9A3412] hover:bg-[#9A3412]/10 dark:border-[#2A313C] dark:text-[#FDBA74] cursor-pointer"
                  >
                    <Trash2 className="h-3 w-3" aria-hidden="true" />
                    <span>Elimina</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                <div className="md:col-span-2 space-y-2.5">
                  <div>
                    <label
                      htmlFor="cm-node-title"
                      className="block text-xs font-semibold text-[#1C1917] dark:text-[#F3F0E8]"
                    >
                      Titolo / Argomento
                    </label>
                    <input
                      id="cm-node-title"
                      type="text"
                      value={selectedNode.title}
                      onChange={(e) =>
                        updateNode(selectedNode.id, { title: e.target.value })
                      }
                      placeholder="es. Dettaglio architettonico, luogo, simbolo..."
                      data-testid="concept-node-title-input"
                      className="mt-1 w-full min-h-[38px] rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-3 text-sm text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="cm-node-desc"
                      className="block text-xs font-semibold text-[#1C1917] dark:text-[#F3F0E8]"
                    >
                      Spiegazione dettagliata
                    </label>
                    <textarea
                      id="cm-node-desc"
                      rows={4}
                      value={selectedNode.description}
                      onChange={(e) =>
                        updateNode(selectedNode.id, { description: e.target.value })
                      }
                      placeholder="Scrivi una spiegazione approfondita, citazioni bibliche o note storiche..."
                      data-testid="concept-node-desc-input"
                      className="mt-1 w-full resize-y rounded-md border border-[#D6CEBE] bg-[#FBF9F5] p-2.5 text-sm text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8]"
                    />
                  </div>
                </div>

                {/* Secondary Image inside selected box */}
                <div className="space-y-2">
                  <span className="block text-xs font-semibold text-[#1C1917] dark:text-[#F3F0E8]">
                    Immagine secondaria (opzionale)
                  </span>
                  {selectedNode.secondaryImage ? (
                    <div className="relative overflow-hidden rounded-md border border-[#E5DFD3] bg-[#FBF9F5] dark:border-[#2A313C] dark:bg-[#0D1117]">
                      <img
                        src={selectedNode.secondaryImage}
                        alt={selectedNode.title}
                        className="h-28 w-full object-contain"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateNode(selectedNode.id, {
                            secondaryImage: undefined,
                          })
                        }
                        aria-label="Rimuovi immagine secondaria"
                        className="absolute right-1.5 top-1.5 inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#1C1917]/75 text-white hover:bg-[#9A3412] cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex h-24 items-center justify-center rounded-md border border-dashed border-[#D6CEBE] bg-[#FBF9F5] text-[11px] text-[#78716C] dark:border-[#2A313C] dark:bg-[#0D1117]">
                      Nessuna foto di dettaglio
                    </div>
                  )}

                  <input
                    ref={nodeFileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml,.jpg,.jpeg,.png,.webp,.gif,.svg"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        void handleUploadNodeImage(selectedNode.id, file);
                        e.target.value = '';
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => nodeFileInputRef.current?.click()}
                    className="w-full min-h-[34px] inline-flex items-center justify-center gap-1.5 rounded border border-[#D6CEBE] bg-[#FBF9F5] px-2.5 text-xs font-medium text-[#1C1917] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8] cursor-pointer"
                  >
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Carica miniatura</span>
                  </button>
                  <div className="flex gap-1.5">
                    <input
                      type="url"
                      value={nodeUrlDraft}
                      onChange={(e) => setNodeUrlDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleApplyNodeUrl(selectedNode.id);
                        }
                      }}
                      placeholder="Oppure URL immagine..."
                      aria-label="URL immagine secondaria"
                      className="min-w-0 flex-1 min-h-[32px] rounded border border-[#D6CEBE] bg-[#FBF9F5] px-2 text-[11px] text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8]"
                    />
                    <button
                      type="button"
                      onClick={() => handleApplyNodeUrl(selectedNode.id)}
                      className="min-h-[32px] rounded bg-[#1E3A8A] px-2.5 text-[11px] font-semibold text-white hover:bg-[#1D4ED8] dark:bg-[#D97706] dark:text-[#0D1117] cursor-pointer"
                    >
                      OK
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* Clean Reading Mode Detail View */
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
              {selectedNode.secondaryImage && (
                <img
                  src={selectedNode.secondaryImage}
                  alt={selectedNode.title}
                  className="h-28 w-full sm:w-44 shrink-0 rounded-md border border-[#E5DFD3] object-cover dark:border-[#2A313C]"
                />
              )}
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <span
                    className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-bold text-white"
                    style={{
                      backgroundColor: selectedNode.arrowColor || data.arrowColor,
                    }}
                  >
                    {data.nodes.findIndex((n) => n.id === selectedNode.id) + 1}
                  </span>
                  <h4 className="font-serif text-lg font-semibold text-[#1C1917] dark:text-[#F3F0E8]">
                    {selectedNode.title}
                  </h4>
                </div>
                <p className="whitespace-pre-line text-sm leading-relaxed text-[#44403C] dark:text-[#CBD5E1]">
                  {selectedNode.description ||
                    'Nessuna spiegazione dettagliata inserita per questo riquadro.'}
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
