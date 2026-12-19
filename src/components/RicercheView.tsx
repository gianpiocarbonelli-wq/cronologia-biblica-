import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  BookText,
  Compass,
  Download,
  ExternalLink,
  Eye,
  Image as ImageIcon,
  Network,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import type {
  ConceptMapData,
  RicercheCategory,
  RicercheEntry,
  RicercheFilterCategory,
  RicercheImage,
  RicercheTag,
} from '../types/ricerche';
import type { ComputedTimelineEvent } from '../types/timeline';
import {
  RICERCHE_CATEGORIES,
  RICERCHE_CATEGORY_MAP,
  clearRicercheUndoSnapshot,
  filterRicercheEntries,
  isLikelyImageUrl,
  isSafeExternalUrl,
  loadRicercheEntries,
  loadRicercheUndoSnapshot,
  saveRicercheEntries,
  saveRicercheUndoSnapshot,
  validateImportedRicercheJson,
} from '../utils/ricercheStorage';
import { ConfirmDialog } from './ConfirmDialog';
import { RicercheConceptMapModal } from './RicercheConceptMapModal';
import { RicercheLightbox } from './RicercheLightbox';
import { RicercheModal } from './RicercheModal';

interface RicercheViewProps {
  timelineEvents: ComputedTimelineEvent[];
  externalOpenAddSignal?: number;
  isDesktopExpanded?: boolean;
}

const CATEGORY_ICONS: Record<RicercheCategory, typeof Compass> = {
  mappe: Compass,
  personaggi: Users,
  grafici: BarChart3,
  descrizioni: BookText,
};

function RicercheImagePreview({
  url,
  caption,
  title,
}: {
  url: string;
  caption?: string;
  title: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed || !isLikelyImageUrl(url)) {
    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-between gap-2 rounded-md border border-[#E5DFD3] bg-[#FBF9F5] px-3 py-2 text-xs font-medium text-[#1E3A8A] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#93C5FD] dark:hover:bg-[#212834] transition-colors"
      >
        <span className="inline-flex min-w-0 items-center gap-2">
          <ImageIcon className="h-4 w-4 shrink-0 opacity-75" aria-hidden="true" />
          <span className="truncate">{caption || 'Apri risorsa esterna'}</span>
        </span>
        <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      </a>
    );
  }

  return (
    <figure className="overflow-hidden rounded-md border border-[#E5DFD3] bg-[#FBF9F5] dark:border-[#2A313C] dark:bg-[#0D1117]">
      <img
        src={url}
        alt={caption || title}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-44 w-full object-cover"
      />
      <figcaption className="flex items-center justify-between gap-2 px-3 py-1.5 text-[11px] text-[#57534E] dark:text-[#9CA3AF]">
        <span className="truncate">{caption || title}</span>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Apri "${caption || title}" in una nuova scheda`}
          className="shrink-0 text-[#1E3A8A] hover:underline dark:text-[#93C5FD]"
        >
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </figcaption>
    </figure>
  );
}

function RicercheCardGallery({
  entryTitle,
  images,
  onOpenLightbox,
}: {
  entryTitle: string;
  images: RicercheImage[];
  onOpenLightbox: (index: number) => void;
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const safeIdx = Math.min(activeIdx, Math.max(0, images.length - 1));
  const current = images[safeIdx];
  if (!current) return null;

  return (
    <div
      className="space-y-1.5"
      data-testid="ricerche-card-gallery"
    >
      <figure className="overflow-hidden rounded-md border border-[#E5DFD3] bg-[#FBF9F5] dark:border-[#2A313C] dark:bg-[#0D1117]">
        <button
          type="button"
          onClick={() => onOpenLightbox(safeIdx)}
          aria-label={`Apri immagine ${safeIdx + 1} di ${images.length} di "${entryTitle}" a schermo intero`}
          data-testid="ricerche-card-cover-btn"
          className="group relative block w-full overflow-hidden bg-[#F2EEE6] dark:bg-[#11161F] cursor-zoom-in"
        >
          <img
            src={current.dataUrl}
            alt={current.caption || current.name || entryTitle}
            className="h-44 w-full object-contain transition-transform duration-200 group-hover:scale-[1.02]"
          />
          <span
            data-testid="ricerche-card-gallery-counter"
            className="absolute right-2 top-2 rounded bg-[#1C1917]/75 px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-white shadow-xs"
          >
            {safeIdx + 1}/{images.length}
          </span>
        </button>
        {(current.caption || images.length > 1) && (
          <figcaption className="flex items-center justify-between gap-2 px-2.5 py-1.5 text-[11px] text-[#57534E] dark:text-[#9CA3AF]">
            <span className="truncate">
              {current.caption || current.name}
            </span>
            <button
              type="button"
              onClick={() => onOpenLightbox(safeIdx)}
              className="shrink-0 font-semibold text-[#1E3A8A] hover:underline dark:text-[#FCD34D] cursor-pointer"
            >
              Ingrandisci
            </button>
          </figcaption>
        )}
      </figure>

      {images.length > 1 && (
        <div
          className="timeline-scroll flex items-center gap-1.5 overflow-x-auto pb-0.5"
          aria-label="Miniature immagini della scheda"
        >
          {images.map((img, idx) => {
            const active = idx === safeIdx;
            return (
              <button
                key={img.id}
                type="button"
                onClick={() => setActiveIdx(idx)}
                aria-label={`Anteprima immagine ${idx + 1}: ${img.caption || img.name}`}
                aria-pressed={active}
                data-testid={`ricerche-card-thumb-${idx}`}
                className={`relative h-11 w-14 shrink-0 overflow-hidden rounded border-2 transition-all cursor-pointer ${
                  active
                    ? 'border-[#1E3A8A] dark:border-[#FBBF24] opacity-100'
                    : 'border-[#E5DFD3] dark:border-[#2A313C] opacity-70 hover:opacity-100'
                }`}
              >
                <img
                  src={img.dataUrl}
                  alt=""
                  className="h-full w-full object-cover"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function RicercheView({
  timelineEvents,
  externalOpenAddSignal = 0,
  isDesktopExpanded = false,
}: RicercheViewProps) {
  const initialLoad = useMemo(() => loadRicercheEntries(), []);
  const [entries, setEntries] = useState<RicercheEntry[]>(initialLoad.entries);
  const [activeCategory, setActiveCategory] =
    useState<RicercheFilterCategory>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | 'ALL'>('ALL');
  const [saveState, setSaveState] = useState<'saved' | 'saving' | 'error'>(
    initialLoad.error ? 'error' : 'saved'
  );
  const [storageError, setStorageError] = useState<string | null>(
    initialLoad.error
  );
  const [quotaWarning, setQuotaWarning] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [canUndoImport, setCanUndoImport] = useState<boolean>(() =>
    Boolean(loadRicercheUndoSnapshot())
  );

  const [modalOpen, setModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<RicercheEntry | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<RicercheEntry | null>(null);
  const [lightboxState, setLightboxState] = useState<{
    entryId: string;
    index: number;
  } | null>(null);
  const [conceptMapModalState, setConceptMapModalState] = useState<{
    entryId: string;
    mode: 'read' | 'edit';
  } | null>(null);

  const isFirstRender = useRef(true);
  const lastExternalSignal = useRef(externalOpenAddSignal);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Check browser storage quota (>80% warning)
  useEffect(() => {
    let cancelled = false;
    if (
      typeof navigator !== 'undefined' &&
      navigator.storage &&
      typeof navigator.storage.estimate === 'function'
    ) {
      navigator.storage
        .estimate()
        .then((estimate) => {
          if (cancelled || !estimate.quota || !estimate.usage) return;
          const ratio = estimate.usage / estimate.quota;
          if (ratio >= 0.8) {
            const pct = Math.round(ratio * 100);
            setQuotaWarning(
              `Spazio di archiviazione del browser al ${pct}%: scarica un backup JSON di Ricerche ed elimina eventuali record superflui.`
            );
          }
        })
        .catch(() => {
          // Ignore estimate failures cleanly
        });
    }
    return () => {
      cancelled = true;
    };
  }, [entries.length]);

  // Autosave to isolated key
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    setSaveState('saving');
    const result = saveRicercheEntries(entries);
    if (!result.ok) {
      setStorageError(result.error);
      setSaveState('error');
      return;
    }
    setStorageError(null);
    const timer = window.setTimeout(() => setSaveState('saved'), 160);
    return () => window.clearTimeout(timer);
  }, [entries]);

  // React to header "+ Nuova Scheda" click
  useEffect(() => {
    if (externalOpenAddSignal !== lastExternalSignal.current) {
      lastExternalSignal.current = externalOpenAddSignal;
      setEditingEntry(null);
      setModalOpen(true);
    }
  }, [externalOpenAddSignal]);

  const eventById = useMemo(
    () => new Map(timelineEvents.map((ev) => [ev.id, ev])),
    [timelineEvents]
  );

  const eventTitleLookup = useMemo(
    () => new Map(timelineEvents.map((ev) => [ev.id, `${ev.displayDate} ${ev.title}`])),
    [timelineEvents]
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<RicercheCategory, number> = {
      mappe: 0,
      personaggi: 0,
      grafici: 0,
      descrizioni: 0,
    };
    for (const entry of entries) {
      counts[entry.category] += 1;
    }
    return counts;
  }, [entries]);

  const availableTags = useMemo(() => {
    const map = new Map<string, { tag: RicercheTag; count: number }>();
    for (const entry of entries) {
      const seen = new Set<string>();
      for (const tag of entry.tags) {
        const key = tag.label.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        const existing = map.get(key);
        if (existing) {
          existing.count += 1;
        } else {
          map.set(key, { tag, count: 1 });
        }
      }
    }
    return Array.from(map.values()).sort((a, b) =>
      a.tag.label.localeCompare(b.tag.label, 'it')
    );
  }, [entries]);

  const filteredEntries = useMemo(
    () =>
      filterRicercheEntries(entries, {
        category: activeCategory,
        query: searchQuery,
        tagLabel: selectedTag,
        eventTitleLookup,
      }),
    [entries, activeCategory, searchQuery, selectedTag, eventTitleLookup]
  );

  const defaultModalCategory: RicercheCategory =
    activeCategory === 'ALL' ? 'mappe' : activeCategory;

  const handleSaveEntry = (saved: RicercheEntry) => {
    setEntries((prev) => {
      const exists = prev.some((item) => item.id === saved.id);
      if (exists) {
        return prev.map((item) => (item.id === saved.id ? saved : item));
      }
      return [saved, ...prev];
    });
    setModalOpen(false);
    setEditingEntry(null);
  };

  const handleInlineNoteChange = (id: string, note: string) => {
    const nowIso = new Date().toISOString();
    setEntries((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, personalNotes: note, updatedAt: nowIso } : item
      )
    );
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    setEntries((prev) => prev.filter((item) => item.id !== deleteTarget.id));
    if (lightboxState?.entryId === deleteTarget.id) {
      setLightboxState(null);
    }
    setDeleteTarget(null);
  };

  const handleRemoveImageFromEntry = (entryId: string, imageId: string) => {
    const nowIso = new Date().toISOString();
    setEntries((prev) =>
      prev.map((item) => {
        if (item.id !== entryId) return item;
        const remaining = (item.images ?? [])
          .filter((img) => img.id !== imageId)
          .map((img, idx) => ({ ...img, order: idx }));
        if (remaining.length === 0) {
          const rest = { ...item };
          delete rest.images;
          return { ...rest, updatedAt: nowIso };
        }
        return { ...item, images: remaining, updatedAt: nowIso };
      })
    );
  };

  const activeLightboxEntry = lightboxState
    ? entries.find((item) => item.id === lightboxState.entryId) ?? null
    : null;
  const activeLightboxImages = activeLightboxEntry?.images ?? [];

  const activeConceptMapEntry = conceptMapModalState
    ? entries.find((item) => item.id === conceptMapModalState.entryId) ?? null
    : null;

  const handleSaveEntryConceptMap = (entryId: string, updated: ConceptMapData) => {
    const nowIso = new Date().toISOString();
    setEntries((prev) =>
      prev.map((item) =>
        item.id === entryId
          ? { ...item, conceptMap: updated, updatedAt: nowIso }
          : item
      )
    );
    setConceptMapModalState(null);
  };

  const handleExportJson = () => {
    try {
      const payload = {
        exportedAt: new Date().toISOString(),
        library: 'Ricerche',
        version: 2,
        entries,
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: 'application/json;charset=utf-8',
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `cronologia-ricerche-backup-${new Date()
        .toISOString()
        .slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch {
      setImportError('Impossibile generare il file di esportazione JSON.');
    }
  };

  const handleImportJson = (file: File) => {
    setImportError(null);
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result ?? ''));
        const validation = validateImportedRicercheJson(parsed);
        if (!validation.ok) {
          setImportError(validation.error);
          return;
        }
        saveRicercheUndoSnapshot(entries);
        setCanUndoImport(true);
        setEntries(validation.entries);
        setSearchQuery('');
        setSelectedTag('ALL');
      } catch {
        setImportError(
          'Impossibile leggere il file JSON selezionato. Verifica che il formato sia valido.'
        );
      }
    };
    reader.onerror = () => {
      setImportError('Errore durante la lettura del file selezionato.');
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleUndoImport = () => {
    const snapshot = loadRicercheUndoSnapshot();
    if (!snapshot) {
      setCanUndoImport(false);
      return;
    }
    setEntries(snapshot);
    clearRicercheUndoSnapshot();
    setCanUndoImport(false);
  };

  const activeCategoryMeta =
    activeCategory === 'ALL' ? null : RICERCHE_CATEGORY_MAP[activeCategory];

  return (
    <div className="bg-[#FBF9F5] text-[#1C1917] dark:bg-[#0D1117] dark:text-[#F3F0E8]">
      <section
        aria-label="Ricerche: Mappe, Personaggi, Grafici e Descrizioni"
        data-testid="ricerche-view"
        className="mx-auto max-w-[1480px] space-y-4 px-3 py-4 sm:px-6 lg:max-w-none lg:w-full lg:px-6 xl:px-8"
      >
        {/* Editorial Section Header (hidden on expanded desktop mode) */}
        <div
          className={`rounded-lg border border-[#E5DFD3] bg-gradient-to-b from-[#FFFFFF] to-[#F7F3EA] p-4 sm:p-5 dark:border-[#2A313C] dark:from-[#161B22] dark:to-[#11161F] ${
            isDesktopExpanded ? 'lg:hidden' : ''
          }`}
        >
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E] dark:text-[#9CA3AF]">
                <span className="font-medium text-[#78350F] dark:text-[#FBBF24]">
                  Archivio autonomo di approfondimento
                </span>
                <span aria-hidden="true">·</span>
                <span data-testid="ricerche-save-status">
                  {saveState === 'saving'
                    ? 'Salvataggio...'
                    : saveState === 'error'
                    ? 'Errore salvataggio locale'
                    : 'Salvataggio automatico attivo'}
                </span>
              </div>
              <h1 className="mt-1 font-serif text-2xl sm:text-3xl font-semibold tracking-tight text-[#1C1917] dark:text-[#F3F0E8]">
                Ricerche
              </h1>
              <p className="mt-0.5 text-xs sm:text-sm text-[#57534E] dark:text-[#9CA3AF]">
                Raccogli mappe, personaggi, grafici e descrizioni in uno spazio separato dalla Cronologia e da Bibbia Media.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleExportJson}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#D6CEBE] bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#1C1917] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8] dark:hover:bg-[#212834] transition-colors cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Esporta JSON</span>
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                className="hidden"
                aria-label="Importa backup JSON di Ricerche"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    handleImportJson(file);
                    e.target.value = '';
                  }
                }}
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#D6CEBE] bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#1C1917] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8] dark:hover:bg-[#212834] transition-colors cursor-pointer"
              >
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Importa JSON</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setEditingEntry(null);
                  setModalOpen(true);
                }}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md bg-[#1E3A8A] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#172E6E] dark:bg-[#D97706] dark:text-[#0D1117] dark:hover:bg-[#F59E0B] transition-colors cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Nuova scheda</span>
              </button>
            </div>
          </div>

          <dl className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#EBE6DF] pt-3 text-xs dark:border-[#2A313C]">
            <div>
              <dt className="text-[11px] text-[#78716C] dark:text-[#9CA3AF]">
                Totale schede
              </dt>
              <dd
                data-testid="ricerche-total-count"
                className="font-mono text-base font-semibold tabular-nums text-[#1C1917] dark:text-[#F3F0E8]"
              >
                {entries.length}
              </dd>
            </div>
            {RICERCHE_CATEGORIES.map((cat) => (
              <div
                key={cat.id}
                className="border-l border-[#E5DFD3] pl-4 dark:border-[#2A313C]"
              >
                <dt className="text-[11px] text-[#78716C] dark:text-[#9CA3AF]">
                  {cat.label}
                </dt>
                <dd
                  className={`font-mono text-base font-semibold tabular-nums ${cat.textAccentClass}`}
                >
                  {categoryCounts[cat.id]}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Alerts: Storage / Quota / Import / Undo */}
        {quotaWarning && (
          <div
            role="status"
            className="flex items-center justify-between gap-3 rounded-md border border-[#B45309]/35 bg-[#B45309]/10 px-4 py-2.5 text-xs font-medium text-[#92400E] dark:border-[#F59E0B]/40 dark:bg-[#F59E0B]/15 dark:text-[#FCD34D]"
          >
            <span>{quotaWarning}</span>
            <button
              type="button"
              onClick={() => setQuotaWarning(null)}
              aria-label="Chiudi avviso spazio"
              className="rounded p-1 hover:bg-black/10 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        {storageError && (
          <div
            role="alert"
            className="rounded-md border border-[#9A3412]/35 bg-[#9A3412]/10 px-4 py-2.5 text-xs font-medium text-[#9A3412] dark:border-[#EA580C]/40 dark:bg-[#EA580C]/15 dark:text-[#FDBA74]"
          >
            {storageError}
          </div>
        )}

        {importError && (
          <div
            role="alert"
            className="flex items-center justify-between gap-3 rounded-md border border-[#9A3412]/35 bg-[#9A3412]/10 px-4 py-2.5 text-xs font-medium text-[#9A3412] dark:border-[#EA580C]/40 dark:bg-[#EA580C]/15 dark:text-[#FDBA74]"
          >
            <span>{importError}</span>
            <button
              type="button"
              onClick={() => setImportError(null)}
              aria-label="Chiudi errore importazione"
              className="rounded p-1 hover:bg-black/10 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        {canUndoImport && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#1E3A8A]/30 bg-[#1E3A8A]/8 px-4 py-2 text-xs text-[#1E3A8A] dark:border-[#60A5FA]/35 dark:bg-[#3B82F6]/12 dark:text-[#93C5FD]">
            <span>
              Importazione Ricerche completata. È disponibile uno snapshot temporaneo dei dati precedenti.
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleUndoImport}
                className="inline-flex items-center gap-1 rounded-md bg-[#1E3A8A] px-2.5 py-1 font-semibold text-white hover:bg-[#172E6E] dark:bg-[#3B82F6] dark:text-[#0D1117] cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>Annulla ultima importazione</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  clearRicercheUndoSnapshot();
                  setCanUndoImport(false);
                }}
                className="rounded px-2 py-1 hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
              >
                Mantieni
              </button>
            </div>
          </div>
        )}

        {/* Sub-Section Tabs + Internal Search + Tags */}
        <div className="space-y-3 rounded-lg border border-[#E5DFD3] bg-[#FFFFFF] p-3.5 sm:p-4 dark:border-[#2A313C] dark:bg-[#161B22]">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div
              role="tablist"
              aria-label="Sotto-sezioni di Ricerche"
              className="timeline-scroll flex items-center gap-1.5 overflow-x-auto pb-0.5"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeCategory === 'ALL'}
                onClick={() => setActiveCategory('ALL')}
                className={`inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold transition-all duration-150 whitespace-nowrap cursor-pointer ${
                  activeCategory === 'ALL'
                    ? 'border-[#1C1917]/75 bg-[#1C1917]/8 text-[#1C1917] dark:border-[#F3F0E8]/60 dark:bg-[#F3F0E8]/12 dark:text-[#F3F0E8]'
                    : 'border-[#E5DFD3] bg-[#FBF9F5] text-[#44403C] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#CBD5E1] dark:hover:bg-[#212834]'
                }`}
              >
                <span>Tutte</span>
                <span className="font-mono text-[11px] tabular-nums opacity-70">
                  {entries.length}
                </span>
              </button>

              {RICERCHE_CATEGORIES.map((cat) => {
                const Icon = CATEGORY_ICONS[cat.id];
                const active = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold transition-all duration-150 whitespace-nowrap cursor-pointer ${
                      active
                        ? cat.activeTabClass
                        : 'border-[#E5DFD3] bg-[#FBF9F5] text-[#44403C] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#CBD5E1] dark:hover:bg-[#212834]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{cat.label}</span>
                    <span className="font-mono text-[11px] tabular-nums opacity-70">
                      {categoryCounts[cat.id]}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:max-w-sm">
              <label htmlFor="ricerche-search" className="sr-only">
                Cerca in Ricerche
              </label>
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#57534E] dark:text-[#9CA3AF]"
                aria-hidden="true"
              />
              <input
                id="ricerche-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cerca titolo, anno, scritture, note..."
                className="w-full min-h-[38px] rounded-md border border-[#D6CEBE] bg-[#FBF9F5] py-1.5 pl-9 pr-8 text-xs sm:text-sm text-[#1C1917] placeholder:text-[#78716C] focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8] dark:placeholder:text-[#6B7280] dark:focus:border-[#D97706]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Cancella ricerca in Ricerche"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-[#57534E] hover:bg-[#EBE6DF] dark:text-[#9CA3AF] dark:hover:bg-[#212834] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {availableTags.length > 0 && (
            <div className="timeline-scroll flex items-center gap-1.5 overflow-x-auto border-t border-[#EBE6DF] pt-2.5 pb-0.5 dark:border-[#2A313C]">
              <span className="mr-1 shrink-0 text-[11px] font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF]">
                Etichette:
              </span>
              <button
                type="button"
                onClick={() => setSelectedTag('ALL')}
                aria-pressed={selectedTag === 'ALL'}
                className={`min-h-[30px] shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-medium cursor-pointer ${
                  selectedTag === 'ALL'
                    ? 'border-[#1C1917]/75 bg-[#1C1917]/8 text-[#1C1917] dark:border-[#F3F0E8]/60 dark:bg-[#F3F0E8]/12 dark:text-[#F3F0E8]'
                    : 'border-[#E5DFD3] bg-[#FBF9F5] text-[#57534E] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#9CA3AF]'
                }`}
              >
                Tutte
              </button>
              {availableTags.map(({ tag, count }) => {
                const active = selectedTag === tag.label;
                return (
                  <button
                    key={tag.label}
                    type="button"
                    onClick={() => setSelectedTag(active ? 'ALL' : tag.label)}
                    aria-pressed={active}
                    className={`inline-flex min-h-[30px] shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'border-[#1E3A8A]/55 bg-[#1E3A8A]/10 text-[#1E3A8A] dark:border-[#FBBF24]/55 dark:bg-[#FBBF24]/12 dark:text-[#FCD34D]'
                        : 'border-[#E5DFD3] bg-[#FBF9F5] text-[#44403C] hover:border-[#9CA3AF] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#CBD5E1]'
                    }`}
                  >
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: tag.color }}
                      aria-hidden="true"
                    />
                    <span>{tag.label}</span>
                    <span className="font-mono text-[11px] tabular-nums opacity-65">
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Entries Grid or Clean Empty State */}
        {filteredEntries.length === 0 ? (
          <div className="rounded-lg border border-[#E5DFD3] bg-[#FFFFFF] p-8 sm:p-12 text-center dark:border-[#2A313C] dark:bg-[#161B22]">
            <h2 className="font-serif text-2xl font-semibold text-[#1C1917] dark:text-[#F3F0E8]">
              {searchQuery.trim() || selectedTag !== 'ALL'
                ? 'Nessun risultato trovato'
                : activeCategoryMeta?.emptyTitle ?? 'Archivio Ricerche pronto'}
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-sm text-[#57534E] dark:text-[#9CA3AF]">
              {searchQuery.trim() || selectedTag !== 'ALL'
                ? 'Modifica la ricerca o azzera il filtro per visualizzare le altre schede salvate.'
                : activeCategoryMeta?.emptyHint ??
                  'Organizza i tuoi approfondimenti in Mappe, Personaggi, Grafici e Descrizioni. Ogni scheda viene salvata automaticamente in un archivio dedicato.'}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
              {(searchQuery.trim() || selectedTag !== 'ALL') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedTag('ALL');
                  }}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-4 py-2 text-xs font-semibold text-[#1C1917] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8] cursor-pointer"
                >
                  Azzera filtri
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setEditingEntry(null);
                  setModalOpen(true);
                }}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md bg-[#1E3A8A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#172E6E] dark:bg-[#D97706] dark:text-[#0D1117] dark:hover:bg-[#F59E0B] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {activeCategoryMeta
                    ? `Aggiungi in ${activeCategoryMeta.label}`
                    : 'Crea la prima scheda'}
                </span>
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredEntries.map((entry) => {
              const meta = RICERCHE_CATEGORY_MAP[entry.category];
              const maxChartVal = Math.max(
                1,
                ...(entry.chartPoints?.map((p) => Math.abs(p.value)) ?? [1])
              );
              return (
                <article
                  key={entry.id}
                  data-testid={`ricerche-card-${entry.id}`}
                  className={`flex min-w-0 flex-col justify-between rounded-lg border border-[#E5DFD3] bg-[#FFFFFF] p-4 shadow-xs transition-all duration-200 hover:shadow-sm dark:border-[#2A313C] dark:bg-[#161B22] ${meta.topHairlineClass}`}
                >
                  <div className="space-y-3">
                    {/* Quiet unboxed kicker metadata */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#57534E] dark:text-[#9CA3AF]">
                          <span className={`font-semibold ${meta.textAccentClass}`}>
                            {meta.label}
                          </span>
                          {entry.periodOrYear && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums text-[#1C1917] dark:text-[#E5E7EB]">
                                {entry.periodOrYear}
                              </span>
                            </>
                          )}
                          {entry.scriptureRefs && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-medium text-[#78350F] dark:text-[#FCD34D]">
                                {entry.scriptureRefs}
                              </span>
                            </>
                          )}
                        </div>
                        <h2 className="mt-1 font-serif text-xl font-semibold leading-snug text-[#1C1917] dark:text-[#F3F0E8] break-words">
                          {entry.title}
                        </h2>
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingEntry(entry);
                            setModalOpen(true);
                          }}
                          aria-label={`Modifica "${entry.title}"`}
                          className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-md text-[#57534E] hover:bg-[#F2EEE6] hover:text-[#1C1917] dark:text-[#9CA3AF] dark:hover:bg-[#212834] dark:hover:text-[#F3F0E8] cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(entry)}
                          aria-label={`Elimina "${entry.title}"`}
                          className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-md text-[#9A3412] hover:bg-[#9A3412]/10 dark:text-[#FDBA74] dark:hover:bg-[#EA580C]/15 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    {/* Tailored key metadata */}
                    {(entry.routeOrRegion ||
                      entry.roleOrEpoch ||
                      entry.relations ||
                      entry.keywords ||
                      entry.sourceRef) && (
                      <dl className="space-y-1 border-y border-[#F2EEE6] py-2 text-xs dark:border-[#212834]">
                        {entry.routeOrRegion && (
                          <div>
                            <dt className="inline font-semibold text-[#57534E] dark:text-[#9CA3AF]">
                              Rotta / Area:{' '}
                            </dt>
                            <dd className="inline text-[#1C1917] dark:text-[#E5E7EB]">
                              {entry.routeOrRegion}
                            </dd>
                          </div>
                        )}
                        {entry.roleOrEpoch && (
                          <div>
                            <dt className="inline font-semibold text-[#57534E] dark:text-[#9CA3AF]">
                              Ruolo / Epoca:{' '}
                            </dt>
                            <dd className="inline text-[#1C1917] dark:text-[#E5E7EB]">
                              {entry.roleOrEpoch}
                            </dd>
                          </div>
                        )}
                        {entry.relations && (
                          <div>
                            <dt className="inline font-semibold text-[#57534E] dark:text-[#9CA3AF]">
                              Relazioni:{' '}
                            </dt>
                            <dd className="inline text-[#1C1917] dark:text-[#E5E7EB]">
                              {entry.relations}
                            </dd>
                          </div>
                        )}
                        {entry.keywords && (
                          <div>
                            <dt className="inline font-semibold text-[#57534E] dark:text-[#9CA3AF]">
                              Parole chiave:{' '}
                            </dt>
                            <dd className="inline text-[#44403C] dark:text-[#CBD5E1]">
                              {entry.keywords}
                            </dd>
                          </div>
                        )}
                        {entry.sourceRef && (
                          <div>
                            <dt className="inline font-semibold text-[#57534E] dark:text-[#9CA3AF]">
                              Fonte:{' '}
                            </dt>
                            <dd className="inline text-[#44403C] dark:text-[#CBD5E1]">
                              {entry.sourceRef}
                            </dd>
                          </div>
                        )}
                      </dl>
                    )}

                    {/* Visual Concept Map / Annotations Summary */}
                    {entry.conceptMap && (
                      <div
                        data-testid="ricerche-card-concept-map"
                        className="overflow-hidden rounded-md border border-[#E5DFD3] bg-[#FBF9F5] p-2.5 dark:border-[#2A313C] dark:bg-[#0D1117]"
                      >
                        <div className="flex items-center gap-2.5">
                          {entry.conceptMap.centerImage ? (
                            <img
                              src={entry.conceptMap.centerImage}
                              alt={entry.conceptMap.centerImageName || entry.title}
                              className="h-12 w-16 shrink-0 rounded border border-[#D6CEBE] object-cover dark:border-[#2A313C]"
                            />
                          ) : (
                            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#1E3A8A]/10 text-[#1E3A8A] dark:bg-[#D97706]/20 dark:text-[#FCD34D]">
                              <Network className="h-4.5 w-4.5" aria-hidden="true" />
                            </span>
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-[#1C1917] dark:text-[#F3F0E8]">
                              Mappa Concettuale
                            </p>
                            <p className="text-[11px] text-[#57534E] dark:text-[#9CA3AF]">
                              {entry.conceptMap.nodes.length}{' '}
                              {entry.conceptMap.nodes.length === 1
                                ? 'riquadro annotato'
                                : 'riquadri annotati'}
                            </p>
                          </div>
                        </div>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setConceptMapModalState({
                                entryId: entry.id,
                                mode: 'read',
                              })
                            }
                            data-testid="ricerche-card-concept-read-btn"
                            className="inline-flex min-h-[32px] flex-1 items-center justify-center gap-1 rounded border border-[#D6CEBE] bg-[#FFFFFF] px-2.5 text-xs font-medium text-[#1C1917] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#161B22] dark:text-[#F3F0E8] cursor-pointer"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Visualizza Mappa</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setConceptMapModalState({
                                entryId: entry.id,
                                mode: 'edit',
                              })
                            }
                            data-testid="ricerche-card-concept-edit-btn"
                            className="inline-flex min-h-[32px] flex-1 items-center justify-center gap-1 rounded bg-[#1E3A8A] px-2.5 text-xs font-semibold text-white hover:bg-[#1D4ED8] dark:bg-[#D97706] dark:text-[#0D1117] cursor-pointer"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Modifica Mappa</span>
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Direct Multi-Image Gallery (offline, localStorage) */}
                    {entry.images && entry.images.length > 0 && (
                      <RicercheCardGallery
                        entryTitle={entry.title}
                        images={entry.images}
                        onOpenLightbox={(index) =>
                          setLightboxState({ entryId: entry.id, index })
                        }
                      />
                    )}

                    {/* Legacy external image or link preview */}
                    {entry.mediaUrl && isSafeExternalUrl(entry.mediaUrl) && (
                      <RicercheImagePreview
                        url={entry.mediaUrl}
                        caption={entry.mediaCaption}
                        title={entry.title}
                      />
                    )}

                    {/* Structured Chart Visualization */}
                    {entry.chartPoints && entry.chartPoints.length > 0 && (
                      <div className="space-y-2 border-t border-[#F2EEE6] pt-2.5 dark:border-[#212834]">
                        {entry.chartPoints.map((pt) => {
                          const widthPct = Math.max(
                            4,
                            Math.round((Math.abs(pt.value) / maxChartVal) * 100)
                          );
                          return (
                            <div key={pt.id} className="space-y-1 text-xs">
                              <div className="flex items-center justify-between gap-2">
                                <span className="truncate font-medium text-[#1C1917] dark:text-[#E5E7EB]">
                                  {pt.label}
                                </span>
                                <span className="shrink-0 font-mono tabular-nums text-[#57534E] dark:text-[#9CA3AF]">
                                  {pt.value.toLocaleString('it-IT')}
                                  {pt.unit ? ` ${pt.unit}` : ''}
                                </span>
                              </div>
                              <div className="h-2 w-full overflow-hidden rounded-full bg-[#EBE6DF] dark:bg-[#212834]">
                                <div
                                  className="h-full rounded-full transition-all duration-300"
                                  style={{
                                    width: `${widthPct}%`,
                                    backgroundColor: pt.color || meta.accentHex,
                                  }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Body text */}
                    {entry.bodyText && (
                      <p className="whitespace-pre-line text-sm leading-relaxed text-[#44403C] dark:text-[#CBD5E1]">
                        {entry.bodyText}
                      </p>
                    )}

                    {/* Read-only Cronologia event links */}
                    {((entry.linkedEventIds && entry.linkedEventIds.length > 0) ||
                      entry.linkedEventsNote) && (
                      <div className="space-y-1 border-t border-[#F2EEE6] pt-2 text-xs dark:border-[#212834]">
                        <span className="font-semibold text-[#57534E] dark:text-[#9CA3AF]">
                          Eventi collegati:
                        </span>
                        {entry.linkedEventIds && entry.linkedEventIds.length > 0 && (
                          <p className="text-[#1C1917] dark:text-[#E5E7EB]">
                            {entry.linkedEventIds
                              .map((id) => {
                                const ev = eventById.get(id);
                                return ev ? `${ev.displayDate} (${ev.title})` : id;
                              })
                              .join(' · ')}
                          </p>
                        )}
                        {entry.linkedEventsNote && (
                          <p className="text-[#57534E] dark:text-[#9CA3AF]">
                            {entry.linkedEventsNote}
                          </p>
                        )}
                      </div>
                    )}

                    {/* Interactive tag filter buttons */}
                    {entry.tags.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        {entry.tags.map((t) => (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() =>
                              setSelectedTag((curr) =>
                                curr === t.label ? 'ALL' : t.label
                              )
                            }
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#E5DFD3] bg-[#FBF9F5] px-2 py-0.5 text-[11px] font-medium text-[#44403C] hover:border-[#9CA3AF] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#CBD5E1] cursor-pointer"
                          >
                            <span
                              className="h-1.5 w-1.5 rounded-full"
                              style={{ backgroundColor: t.color }}
                              aria-hidden="true"
                            />
                            <span>{t.label}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Inline Auto-Saving Personal Notes */}
                  <div className="mt-4 border-t border-[#EBE6DF] pt-3 dark:border-[#2A313C]">
                    <label
                      htmlFor={`ricerche-inline-note-${entry.id}`}
                      className="block text-[11px] font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF]"
                    >
                      Note personali
                    </label>
                    <textarea
                      id={`ricerche-inline-note-${entry.id}`}
                      rows={2}
                      value={entry.personalNotes}
                      onChange={(e) =>
                        handleInlineNoteChange(entry.id, e.target.value)
                      }
                      placeholder="Aggiungi una nota (salvataggio automatico)..."
                      className="mt-1 w-full rounded-md border border-[#E5DFD3] bg-[#FBF9F5] p-2 text-xs text-[#1C1917] placeholder:text-[#78716C] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8] dark:focus:border-[#D97706]"
                    />
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <RicercheModal
        isOpen={modalOpen}
        defaultCategory={defaultModalCategory}
        editingEntry={editingEntry}
        existingTags={availableTags.map((item) => item.tag)}
        timelineEvents={timelineEvents}
        onSave={handleSaveEntry}
        onClose={() => {
          setModalOpen(false);
          setEditingEntry(null);
        }}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Eliminare questa scheda di ricerca?"
        message={
          deleteTarget
            ? `Stai per rimuovere "${deleteTarget.title}" dalla sotto-sezione ${RICERCHE_CATEGORY_MAP[deleteTarget.category].label}. La Cronologia e Bibbia Media non verranno toccate.`
            : ''
        }
        confirmLabel="Elimina scheda"
        danger
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      {lightboxState &&
        activeLightboxEntry &&
        activeLightboxImages.length > 0 && (
          <RicercheLightbox
            entryTitle={activeLightboxEntry.title}
            images={activeLightboxImages}
            activeIndex={lightboxState.index}
            onChangeIndex={(nextIdx) =>
              setLightboxState((curr) =>
                curr ? { ...curr, index: nextIdx } : null
              )
            }
            onRemoveImage={(imageId) => {
              const nextLen = activeLightboxImages.length - 1;
              handleRemoveImageFromEntry(activeLightboxEntry.id, imageId);
              if (nextLen <= 0) {
                setLightboxState(null);
              } else {
                setLightboxState((curr) =>
                  curr
                    ? { ...curr, index: Math.min(curr.index, nextLen - 1) }
                    : null
                );
              }
            }}
            onClose={() => setLightboxState(null)}
          />
        )}

      {conceptMapModalState &&
        activeConceptMapEntry &&
        activeConceptMapEntry.conceptMap && (
          <RicercheConceptMapModal
            isOpen={true}
            entryTitle={activeConceptMapEntry.title}
            categoryLabel={
              RICERCHE_CATEGORY_MAP[activeConceptMapEntry.category].label
            }
            initialData={activeConceptMapEntry.conceptMap}
            initialMode={conceptMapModalState.mode}
            onSave={(updated) =>
              handleSaveEntryConceptMap(activeConceptMapEntry.id, updated)
            }
            onClose={() => setConceptMapModalState(null)}
          />
        )}
    </div>
  );
}
