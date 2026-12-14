import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  BookmarkCheck,
  Calendar,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Film,
  Filter,
  Link2,
  NotebookPen,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Sun,
  Trash2,
  Upload,
  Video,
  X,
} from 'lucide-react';
import {
  BIBLE_BOOK_BY_INDEX,
  BIBLE_CANON_BOOKS,
  formatCanonicalReference,
} from '../data/bibleCanon';
import type {
  BibbiaMediaEntry,
  BibbiaMediaFilterType,
  BibbiaMediaLinkType,
  BibbiaTopicTag,
  BibleTestament,
} from '../types/bibbiaMedia';
import {
  clearBibbiaMediaUndoSnapshot,
  extractSourceYear,
  loadBibbiaMediaEntries,
  loadBibbiaMediaUndoSnapshot,
  saveBibbiaMediaEntries,
  saveBibbiaMediaUndoSnapshot,
  searchAndFilterBibbiaMediaEntries,
  sortEntriesCanonically,
  validateImportedBibbiaMediaJson,
} from '../utils/bibbiaMediaStorage';
import { BibbiaMediaModal } from './BibbiaMediaModal';
import { ConfirmDialog } from './ConfirmDialog';

interface BibbiaMediaViewProps {
  externalOpenAddSignal?: number;
  isDesktopExpanded?: boolean;
}

const LINK_TYPE_META: Record<
  BibbiaMediaLinkType,
  { label: string; badgeClass: string; Icon: typeof Video }
> = {
  adorazione_mattutina: {
    label: 'Adorazione mattutina',
    badgeClass:
      'border-[#D97706]/35 bg-[#D97706]/12 text-[#B45309] dark:border-[#F59E0B]/40 dark:bg-[#F59E0B]/15 dark:text-[#FCD34D]',
    Icon: Sun,
  },
  video: {
    label: 'Video',
    badgeClass:
      'border-[#0F766E]/35 bg-[#0F766E]/10 text-[#0F766E] dark:border-[#14B8A6]/40 dark:bg-[#14B8A6]/15 dark:text-[#5EEAD4]',
    Icon: Video,
  },
  link: {
    label: 'Link',
    badgeClass:
      'border-[#4F46E5]/35 bg-[#4F46E5]/10 text-[#3730A3] dark:border-[#818CF8]/40 dark:bg-[#4F46E5]/20 dark:text-[#C7D2FE]',
    Icon: Link2,
  },
};

function HighlightMatch({ text, query }: { text: string; query: string }): ReactNode {
  const q = query.trim();
  if (!q) return text;
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escaped})`, 'gi');
  const parts = text.split(regex);
  if (parts.length <= 1) return text;
  return parts.map((part, idx) =>
    part.toLowerCase() === q.toLowerCase() ? (
      <mark
        key={`${idx}-${part}`}
        className="rounded-xs bg-[#FDE68A] px-0.5 text-[#0F172A] dark:bg-[#F59E0B]/35 dark:text-[#FEF3C7]"
      >
        {part}
      </mark>
    ) : (
      part
    )
  );
}

export function BibbiaMediaView({
  externalOpenAddSignal = 0,
  isDesktopExpanded = false,
}: BibbiaMediaViewProps) {
  const initialLoad = useMemo(() => loadBibbiaMediaEntries(), []);
  const [entries, setEntries] = useState<BibbiaMediaEntry[]>(() =>
    sortEntriesCanonically(initialLoad.entries)
  );
  const [storageError, setStorageError] = useState<string | null>(
    initialLoad.error
  );
  const [migratedBannerCount, setMigratedBannerCount] = useState<number>(
    initialLoad.migratedCount
  );
  const [saveBadge, setSaveBadge] = useState<'idle' | 'saving' | 'saved'>('saved');
  const [importError, setImportError] = useState<string | null>(null);
  const [canUndoImport, setCanUndoImport] = useState<boolean>(() =>
    Boolean(loadBibbiaMediaUndoSnapshot())
  );

  // Filters & Canonical Navigation
  const [testament, setTestament] = useState<BibleTestament | 'ALL'>('ALL');
  const [selectedBookIndex, setSelectedBookIndex] = useState<number | 'ALL'>(
    'ALL'
  );
  const [selectedChapter, setSelectedChapter] = useState<number | 'ALL'>('ALL');
  const [verseQuery, setVerseQuery] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [resourceType, setResourceType] =
    useState<BibbiaMediaFilterType>('ALL');
  const [selectedTopic, setSelectedTopic] = useState<string | 'ALL'>('ALL');
  const [onlyWithVideo, setOnlyWithVideo] = useState(false);
  const [onlyWithNotes, setOnlyWithNotes] = useState(false);
  const [morningWorshipSince2000Only, setMorningWorshipSince2000Only] =
    useState(false);

  // Modal & Action states
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<BibbiaMediaEntry | null>(
    null
  );
  const [deleteTarget, setDeleteTarget] = useState<BibbiaMediaEntry | null>(
    null
  );
  const [copiedLinkId, setCopiedLinkId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const lastAddSignalRef = useRef(externalOpenAddSignal);
  const firstRenderRef = useRef(true);

  useEffect(() => {
    if (externalOpenAddSignal !== lastAddSignalRef.current) {
      lastAddSignalRef.current = externalOpenAddSignal;
      setEditingEntry(null);
      setModalOpen(true);
    }
  }, [externalOpenAddSignal]);

  // Real-time autosave strictly to bibbia_media_db_v1
  useEffect(() => {
    const result = saveBibbiaMediaEntries(entries);
    if (!result.ok && result.error) {
      setStorageError(result.error);
      return;
    }
    setStorageError(null);
    if (firstRenderRef.current) {
      firstRenderRef.current = false;
      setSaveBadge('saved');
      return;
    }
    setSaveBadge('saving');
    const t = window.setTimeout(() => setSaveBadge('saved'), 180);
    return () => window.clearTimeout(t);
  }, [entries]);

  const booksInSelectedTestament = useMemo(() => {
    if (testament === 'ALL') return BIBLE_CANON_BOOKS;
    return BIBLE_CANON_BOOKS.filter((b) => b.testament === testament);
  }, [testament]);

  const activeBookSpec = useMemo(() => {
    if (selectedBookIndex === 'ALL') return null;
    return BIBLE_BOOK_BY_INDEX.get(selectedBookIndex) ?? null;
  }, [selectedBookIndex]);

  const availableTopics = useMemo(() => {
    const map = new Map<string, BibbiaTopicTag & { count: number }>();
    for (const entry of entries) {
      const seen = new Set<string>();
      for (const tag of entry.topicTags ?? []) {
        const key = tag.label.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        const existing = map.get(key);
        if (existing) {
          existing.count += 1;
        } else {
          map.set(key, { ...tag, count: 1 });
        }
      }
    }
    return Array.from(map.values()).sort((a, b) =>
      a.label.localeCompare(b.label, 'it')
    );
  }, [entries]);

  const matchedResults = useMemo(
    () =>
      searchAndFilterBibbiaMediaEntries(entries, {
        testament,
        bookIndex: selectedBookIndex,
        chapter: selectedChapter,
        verseQuery,
        searchQuery,
        resourceType,
        topicTag: selectedTopic,
        onlyWithVideo,
        onlyWithNotes,
        morningWorshipSince2000Only,
      }),
    [
      entries,
      testament,
      selectedBookIndex,
      selectedChapter,
      verseQuery,
      searchQuery,
      resourceType,
      selectedTopic,
      onlyWithVideo,
      onlyWithNotes,
      morningWorshipSince2000Only,
    ]
  );

  // Stats strictly scoped to Bibbia Media
  const mediaStats = useMemo(() => {
    let totalLinks = 0;
    let morningSince2000 = 0;
    let entriesWithNotes = 0;
    const booksPopulated = new Set<number>();

    for (const entry of entries) {
      booksPopulated.add(entry.bookIndex);
      if ((entry.personalNotes ?? '').trim()) entriesWithNotes += 1;
      for (const link of entry.links) {
        totalLinks += 1;
        if (link.type === 'adorazione_mattutina') {
          const yr = extractSourceYear(link.sourceDate);
          if (yr === null || yr >= 2000) {
            morningSince2000 += 1;
          }
        }
      }
    }

    return {
      totalEntries: entries.length,
      totalLinks,
      morningSince2000,
      entriesWithNotes,
      booksPopulatedCount: booksPopulated.size,
      booksPopulated,
    };
  }, [entries]);

  const handleSaveEntry = (saved: BibbiaMediaEntry) => {
    setEntries((prev) => {
      const exists = prev.some((e) => e.id === saved.id);
      const next = exists
        ? prev.map((e) => (e.id === saved.id ? saved : e))
        : [...prev, saved];
      return sortEntriesCanonically(next);
    });
    setModalOpen(false);
    setEditingEntry(null);
  };

  const handleInlineNoteChange = (entryId: string, note: string) => {
    const nowIso = new Date().toISOString();
    setEntries((prev) =>
      prev.map((e) =>
        e.id === entryId ? { ...e, personalNotes: note, updatedAt: nowIso } : e
      )
    );
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    setEntries((prev) => prev.filter((e) => e.id !== deleteTarget.id));
    setDeleteTarget(null);
  };

  const handleCopyUrl = async (linkId: string, url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLinkId(linkId);
      window.setTimeout(() => {
        setCopiedLinkId((curr) => (curr === linkId ? null : curr));
      }, 1800);
    } catch {
      // Clipboard fallback ignored safely
    }
  };

  const handleExportBibbiaMediaJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      library: 'Bibbia Media',
      version: 2,
      entries,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `bibbia-media-backup-${new Date()
      .toISOString()
      .slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImportBibbiaMediaJson = (file: File) => {
    setImportError(null);
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result ?? ''));
        const validation = validateImportedBibbiaMediaJson(parsed);
        if (!validation.ok) {
          setImportError(validation.error);
          return;
        }
        saveBibbiaMediaUndoSnapshot(entries);
        setCanUndoImport(true);
        setEntries(validation.entries);
      } catch {
        setImportError(
          'Impossibile leggere il file JSON di Bibbia Media. Verifica che il formato sia valido.'
        );
      }
    };
    reader.onerror = () => {
      setImportError('Errore durante la lettura del file selezionato.');
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleUndoLastImport = () => {
    const snapshot = loadBibbiaMediaUndoSnapshot();
    if (!snapshot) return;
    setEntries(sortEntriesCanonically(snapshot));
    clearBibbiaMediaUndoSnapshot();
    setCanUndoImport(false);
    setImportError(null);
  };

  const handleClearFilters = () => {
    setTestament('ALL');
    setSelectedBookIndex('ALL');
    setSelectedChapter('ALL');
    setVerseQuery('');
    setSearchQuery('');
    setResourceType('ALL');
    setSelectedTopic('ALL');
    setOnlyWithVideo(false);
    setOnlyWithNotes(false);
    setMorningWorshipSince2000Only(false);
  };

  const hasActiveFilters =
    testament !== 'ALL' ||
    selectedBookIndex !== 'ALL' ||
    selectedChapter !== 'ALL' ||
    Boolean(verseQuery.trim()) ||
    Boolean(searchQuery.trim()) ||
    resourceType !== 'ALL' ||
    selectedTopic !== 'ALL' ||
    onlyWithVideo ||
    onlyWithNotes ||
    morningWorshipSince2000Only;

  const activeNavRefLabel = activeBookSpec
    ? formatCanonicalReference(
        activeBookSpec.name,
        selectedChapter === 'ALL' ? 1 : selectedChapter,
        verseQuery.trim() ? Math.max(1, Number(verseQuery.trim()) || 1) : 1
      )
    : 'Genesi 1:1 → Rivelazione 22:21';

  return (
    <div className="bg-[#F8FAFC] text-[#0F172A] dark:bg-[#0B1120] dark:text-[#F8FAFC]">
      <section
        aria-label="Bibbia Media: Biblioteca canonica unificata da Genesi 1:1 a Rivelazione 22:21"
        data-testid="bibbia-media-view"
        className="mx-auto max-w-[1480px] space-y-4 px-3 py-4 sm:px-6 lg:max-w-none lg:w-full lg:px-6 xl:px-8"
      >
        {/* Unified Media-Library Header */}
        <div
          className={`rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-4 shadow-xs dark:border-[#334155] dark:bg-[#111827] ${
            isDesktopExpanded ? 'lg:hidden' : ''
          }`}
        >
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#0F766E] dark:text-[#14B8A6]">
                  <Film className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Canone 66 Libri · Archivio Unificato</span>
                </span>
                <span aria-hidden="true" className="text-[#CBD5E1] dark:text-[#475569]">
                  ·
                </span>
                <span className="inline-flex items-center gap-1 font-medium text-[#475569] dark:text-[#94A3B8]">
                  <BookmarkCheck
                    className="h-3.5 w-3.5 text-[#14B8A6]"
                    aria-hidden="true"
                  />
                  <span>
                    {saveBadge === 'saving'
                      ? 'Salvataggio...'
                      : 'Salvato automaticamente'}
                  </span>
                </span>
              </div>

              <h1 className="mt-1 font-serif text-xl sm:text-2xl font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                Bibbia Media{' '}
                <span className="font-mono text-sm sm:text-base font-semibold text-[#D97706] dark:text-[#F59E0B]">
                  (Genesi 1:1 → Rivelazione 22:21)
                </span>
              </h1>
              <p className="mt-0.5 text-xs text-[#475569] dark:text-[#94A3B8]">
                Biblioteca multimediale e note scritturali: adorazioni mattutine dal 2000 a oggi, video e multi-link ordinati cronologicamente, etichette per argomento e ricerca anche negli URL.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <dl className="mr-1 flex items-center gap-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs dark:border-[#334155] dark:bg-[#1E293B]">
                <div>
                  <dt className="text-[10px] text-[#64748B] dark:text-[#94A3B8]">
                    Schede
                  </dt>
                  <dd
                    data-testid="bibbia-media-entries-count"
                    className="font-mono font-bold tabular-nums text-[#0F172A] dark:text-[#F8FAFC]"
                  >
                    {mediaStats.totalEntries}
                  </dd>
                </div>
                <div className="border-l border-[#E2E8F0] pl-3 dark:border-[#334155]">
                  <dt className="text-[10px] text-[#64748B] dark:text-[#94A3B8]">
                    Link/Video
                  </dt>
                  <dd
                    data-testid="bibbia-media-links-count"
                    className="font-mono font-bold tabular-nums text-[#D97706] dark:text-[#F59E0B]"
                  >
                    {mediaStats.totalLinks}
                  </dd>
                </div>
                <div className="border-l border-[#E2E8F0] pl-3 dark:border-[#334155]">
                  <dt className="text-[10px] text-[#64748B] dark:text-[#94A3B8]">
                    Ador. ≥2000
                  </dt>
                  <dd className="font-mono font-bold tabular-nums text-[#0F766E] dark:text-[#14B8A6]">
                    {mediaStats.morningSince2000}
                  </dd>
                </div>
                <div className="border-l border-[#E2E8F0] pl-3 dark:border-[#334155]">
                  <dt className="text-[10px] text-[#64748B] dark:text-[#94A3B8]">
                    Note
                  </dt>
                  <dd className="font-mono font-bold tabular-nums text-[#4F46E5] dark:text-[#818CF8]">
                    {mediaStats.entriesWithNotes}
                  </dd>
                </div>
              </dl>

              <button
                type="button"
                onClick={() => {
                  setEditingEntry(null);
                  setModalOpen(true);
                }}
                data-testid="bibbia-media-add-btn"
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#0F766E] px-3 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-[#0D5F59] active:scale-[0.98] dark:bg-[#14B8A6] dark:text-[#0B1120] dark:hover:bg-[#2DD4BF] transition-all duration-200 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Aggiungi Risorsa</span>
              </button>

              <button
                type="button"
                onClick={handleExportBibbiaMediaJson}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-2.5 py-1.5 text-xs font-medium text-[#0F172A] hover:bg-[#F1F5F9] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC] dark:hover:bg-[#334155] transition-colors cursor-pointer"
                title="Esporta l'archivio JSON di Bibbia Media"
              >
                <Download
                  className="h-3.5 w-3.5 text-[#0F766E] dark:text-[#14B8A6]"
                  aria-hidden="true"
                />
                <span>Esporta JSON</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-2.5 py-1.5 text-xs font-medium text-[#0F172A] hover:bg-[#F1F5F9] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC] dark:hover:bg-[#334155] transition-colors cursor-pointer"
                title="Importa JSON in Bibbia Media"
              >
                <Upload
                  className="h-3.5 w-3.5 text-[#4F46E5] dark:text-[#818CF8]"
                  aria-hidden="true"
                />
                <span>Importa JSON</span>
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                className="hidden"
                aria-label="Importa archivio JSON Bibbia Media"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    handleImportBibbiaMediaJson(file);
                    e.target.value = '';
                  }
                }}
              />
            </div>
          </div>
        </div>

        {/* Migration / Error / Undo Alerts */}
        {migratedBannerCount > 0 && (
          <div className="flex items-center justify-between gap-3 rounded-lg border border-[#0F766E]/30 bg-[#0F766E]/10 px-4 py-2 text-xs text-[#0F766E] dark:border-[#14B8A6]/35 dark:bg-[#14B8A6]/15 dark:text-[#5EEAD4]">
            <span>
              Unificazione completata: {migratedBannerCount}{' '}
              {migratedBannerCount === 1
                ? 'scheda salvata è stata unita'
                : 'schede salvate sono state unite'}{' '}
              automaticamente in Bibbia Media senza alcuna perdita.
            </span>
            <button
              type="button"
              onClick={() => setMigratedBannerCount(0)}
              aria-label="Chiudi avviso migrazione"
              className="rounded p-1 hover:bg-black/10 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        {storageError && (
          <div
            role="alert"
            className="rounded-lg border border-[#DC2626]/30 bg-[#DC2626]/10 px-4 py-2.5 text-xs font-medium text-[#B91C1C] dark:border-[#F87171]/40 dark:bg-[#EF4444]/15 dark:text-[#FCA5A5]"
          >
            {storageError}
          </div>
        )}

        {importError && (
          <div
            role="alert"
            className="flex items-center justify-between gap-3 rounded-lg border border-[#DC2626]/30 bg-[#DC2626]/10 px-4 py-2.5 text-xs font-medium text-[#B91C1C] dark:border-[#F87171]/40 dark:bg-[#EF4444]/15 dark:text-[#FCA5A5]"
          >
            <span>{importError}</span>
            <button
              type="button"
              onClick={() => setImportError(null)}
              className="rounded p-1 hover:bg-black/10 cursor-pointer"
              aria-label="Chiudi errore importazione Bibbia Media"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        {canUndoImport && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#0F766E]/30 bg-[#0F766E]/10 px-4 py-2 text-xs text-[#0F766E] dark:border-[#14B8A6]/35 dark:bg-[#14B8A6]/15 dark:text-[#5EEAD4]">
            <span>
              Importazione Bibbia Media completata. È disponibile uno snapshot temporaneo dei dati precedenti.
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleUndoLastImport}
                className="inline-flex items-center gap-1 rounded-md bg-[#0F766E] px-2.5 py-1 font-semibold text-white hover:bg-[#0D5F59] dark:bg-[#14B8A6] dark:text-[#0B1120] cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>Annulla ultima importazione</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  clearBibbiaMediaUndoSnapshot();
                  setCanUndoImport(false);
                }}
                className="rounded px-2 py-1 hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
              >
                Mantieni
              </button>
            </div>
          </div>
        )}

        {/* General Search + Canonical Selectors + Filters */}
        <div className="space-y-3 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-3.5 sm:p-4 shadow-2xs dark:border-[#334155] dark:bg-[#1E293B]">
          {/* Row 1: General Search (including URLs & abbreviations) + Book + Chapter + Verse */}
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-12">
            <div className="relative md:col-span-5">
              <label htmlFor="bm-search" className="sr-only">
                Cerca in Bibbia Media
              </label>
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0F766E] dark:text-[#14B8A6]"
                aria-hidden="true"
              />
              <input
                id="bm-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cerca versetto (es. Gv 3:16, Apocalisse 22:21) o parola anche nei link..."
                className="w-full min-h-[40px] rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] py-1.5 pl-9 pr-8 text-xs sm:text-sm text-[#0F172A] placeholder:text-[#64748B] focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#14B8A6]/25 dark:border-[#334155] dark:bg-[#111827] dark:text-[#F8FAFC] dark:placeholder:text-[#64748B]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Cancella ricerca Bibbia Media"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-[#64748B] hover:bg-[#E2E8F0] dark:hover:bg-[#334155] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="md:col-span-3">
              <label htmlFor="bm-filter-book" className="sr-only">
                Seleziona Libro Biblico
              </label>
              <select
                id="bm-filter-book"
                value={selectedBookIndex}
                onChange={(e) => {
                  const val = e.target.value;
                  setSelectedBookIndex(val === 'ALL' ? 'ALL' : Number(val));
                  setSelectedChapter('ALL');
                }}
                className="w-full min-h-[40px] rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-1.5 text-xs sm:text-sm text-[#0F172A] focus:border-[#0F766E] focus:outline-none dark:border-[#334155] dark:bg-[#111827] dark:text-[#F8FAFC]"
              >
                <option value="ALL">
                  Tutti i libri ({booksInSelectedTestament.length})
                </option>
                {booksInSelectedTestament.map((book) => {
                  const hasItems = mediaStats.booksPopulated.has(book.index);
                  return (
                    <option key={book.index} value={book.index}>
                      {book.index}. {book.name}
                      {hasItems ? ' ●' : ''}
                    </option>
                  );
                })}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2 md:col-span-4">
              <div>
                <label htmlFor="bm-filter-chapter" className="sr-only">
                  Seleziona Capitolo
                </label>
                <select
                  id="bm-filter-chapter"
                  disabled={!activeBookSpec}
                  value={selectedChapter}
                  onChange={(e) => {
                    const val = e.target.value;
                    setSelectedChapter(val === 'ALL' ? 'ALL' : Number(val));
                  }}
                  className="w-full min-h-[40px] rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-1.5 text-xs sm:text-sm font-mono text-[#0F172A] disabled:opacity-50 focus:border-[#0F766E] focus:outline-none dark:border-[#334155] dark:bg-[#111827] dark:text-[#F8FAFC]"
                >
                  <option value="ALL">
                    {activeBookSpec
                      ? `Tutti i cap. (${activeBookSpec.chapters})`
                      : 'Capitolo'}
                  </option>
                  {activeBookSpec &&
                    Array.from(
                      { length: activeBookSpec.chapters },
                      (_, i) => i + 1
                    ).map((ch) => (
                      <option key={ch} value={ch}>
                        Cap. {ch}
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label htmlFor="bm-filter-verse" className="sr-only">
                  Numero Versetto
                </label>
                <input
                  id="bm-filter-verse"
                  type="number"
                  min={1}
                  max={999}
                  value={verseQuery}
                  onChange={(e) => setVerseQuery(e.target.value)}
                  placeholder="Versetto (es. 16)"
                  className="w-full min-h-[40px] rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-1.5 text-xs sm:text-sm font-mono text-[#0F172A] focus:border-[#0F766E] focus:outline-none dark:border-[#334155] dark:bg-[#111827] dark:text-[#F8FAFC]"
                />
              </div>
            </div>
          </div>

          {/* Row 2: Resource Types + 2000+ Toggle + Solo Video/Note + Testament */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] pt-2.5 dark:border-[#334155]">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                <Filter className="h-3 w-3" aria-hidden="true" />
                <span>Filtri:</span>
              </span>

              {(
                [
                  { id: 'ALL', label: 'Tutti', dot: '#475569' },
                  {
                    id: 'adorazione_mattutina',
                    label: 'Adorazione mattutina',
                    dot: '#D97706',
                  },
                  { id: 'video', label: 'Video', dot: '#0F766E' },
                  { id: 'multi_link', label: 'Multi-link', dot: '#4F46E5' },
                ] as const
              ).map((opt) => {
                const active = resourceType === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setResourceType(opt.id)}
                    aria-pressed={active}
                    className={`inline-flex min-h-[30px] items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-all duration-200 hover:-translate-y-0.5 cursor-pointer ${
                      active
                        ? 'border-[#0F766E] bg-[#0F766E]/12 text-[#0F766E] shadow-xs dark:border-[#14B8A6] dark:bg-[#14B8A6]/20 dark:text-[#5EEAD4]'
                        : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:bg-[#F1F5F9] dark:border-[#334155] dark:bg-[#111827] dark:text-[#CBD5E1]'
                    }`}
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: opt.dot }}
                      aria-hidden="true"
                    />
                    <span>{opt.label}</span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() =>
                  setMorningWorshipSince2000Only((prev) => !prev)
                }
                aria-pressed={morningWorshipSince2000Only}
                data-testid="filter-morning-2000-btn"
                className={`inline-flex min-h-[30px] items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-all duration-200 hover:-translate-y-0.5 cursor-pointer ${
                  morningWorshipSince2000Only
                    ? 'border-[#D97706] bg-[#D97706]/15 text-[#B45309] shadow-xs dark:border-[#F59E0B] dark:bg-[#F59E0B]/20 dark:text-[#FCD34D]'
                    : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:bg-[#F1F5F9] dark:border-[#334155] dark:bg-[#111827] dark:text-[#CBD5E1]'
                }`}
                title="Esclude le adorazioni mattutine con data anteriore al 2000"
              >
                <Calendar className="h-3 w-3" aria-hidden="true" />
                <span>Adorazioni dal 2000 a oggi</span>
              </button>

              <button
                type="button"
                onClick={() => setOnlyWithVideo((v) => !v)}
                aria-pressed={onlyWithVideo}
                className={`inline-flex min-h-[30px] items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-all duration-200 hover:-translate-y-0.5 cursor-pointer ${
                  onlyWithVideo
                    ? 'border-[#D97706] bg-[#D97706]/15 text-[#B45309] shadow-xs dark:border-[#F59E0B] dark:bg-[#F59E0B]/20 dark:text-[#FCD34D]'
                    : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:bg-[#F1F5F9] dark:border-[#334155] dark:bg-[#111827] dark:text-[#CBD5E1]'
                }`}
              >
                <Film className="h-3 w-3" aria-hidden="true" />
                <span>Solo con video</span>
              </button>

              <button
                type="button"
                onClick={() => setOnlyWithNotes((v) => !v)}
                aria-pressed={onlyWithNotes}
                className={`inline-flex min-h-[30px] items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-all duration-200 hover:-translate-y-0.5 cursor-pointer ${
                  onlyWithNotes
                    ? 'border-[#0F766E] bg-[#0F766E]/12 text-[#0F766E] shadow-xs dark:border-[#14B8A6] dark:bg-[#14B8A6]/20 dark:text-[#5EEAD4]'
                    : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:bg-[#F1F5F9] dark:border-[#334155] dark:bg-[#111827] dark:text-[#CBD5E1]'
                }`}
              >
                <NotebookPen className="h-3 w-3" aria-hidden="true" />
                <span>Solo con note</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'ALL', label: 'Tutto il Canone' },
                  { id: 'Ebraiche', label: 'Ebraiche (39)' },
                  { id: 'Greche', label: 'Greche (27)' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setTestament(t.id);
                    setSelectedBookIndex('ALL');
                    setSelectedChapter('ALL');
                  }}
                  aria-pressed={testament === t.id}
                  className={`min-h-[30px] rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                    testament === t.id
                      ? 'bg-[#0F172A] text-white dark:bg-[#F8FAFC] dark:text-[#0B1120]'
                      : 'border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:bg-[#F1F5F9] dark:border-[#334155] dark:bg-[#111827] dark:text-[#CBD5E1]'
                  }`}
                >
                  {t.label}
                </button>
              ))}

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="inline-flex min-h-[30px] items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-[#0F766E] hover:underline dark:text-[#14B8A6] cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span>Azzera</span>
                </button>
              )}
            </div>
          </div>

          {/* Row 2b: Topic Tags Strip (when tags exist) */}
          {availableTopics.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 border-t border-[#E2E8F0] pt-2.5 dark:border-[#334155]">
              <span className="mr-1 text-[10px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                Argomenti:
              </span>
              <button
                type="button"
                onClick={() => setSelectedTopic('ALL')}
                aria-pressed={selectedTopic === 'ALL'}
                className={`min-h-[28px] rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors cursor-pointer ${
                  selectedTopic === 'ALL'
                    ? 'bg-[#4F46E5] text-white'
                    : 'border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] dark:border-[#334155] dark:bg-[#111827] dark:text-[#CBD5E1]'
                }`}
              >
                Tutti
              </button>
              {availableTopics.map((topic) => {
                const active = selectedTopic === topic.label;
                return (
                  <button
                    key={topic.label}
                    type="button"
                    onClick={() =>
                      setSelectedTopic(active ? 'ALL' : topic.label)
                    }
                    aria-pressed={active}
                    className={`animate-tag-pop inline-flex min-h-[28px] items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-all duration-200 hover:-translate-y-0.5 cursor-pointer ${
                      active
                        ? 'border-[#4F46E5] bg-[#4F46E5]/15 text-[#3730A3] shadow-xs dark:border-[#818CF8] dark:bg-[#4F46E5]/25 dark:text-[#C7D2FE]'
                        : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#334155] hover:border-[#4F46E5]/50 dark:border-[#334155] dark:bg-[#111827] dark:text-[#CBD5E1]'
                    }`}
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: topic.color }}
                      aria-hidden="true"
                    />
                    <span>{topic.label}</span>
                    <span className="font-mono text-[10px] opacity-75">
                      {topic.count}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Row 3: Quick Canonical Book Ribbon (Genesi 1:1 -> Rivelazione 22:21) */}
          <div className="timeline-scroll flex items-center gap-1.5 overflow-x-auto border-t border-[#E2E8F0] pt-2.5 pb-0.5 dark:border-[#334155]">
            <span className="mr-1 shrink-0 text-[10px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
              Canone:
            </span>
            {booksInSelectedTestament.map((book) => {
              const isSelected = selectedBookIndex === book.index;
              const hasSaved = mediaStats.booksPopulated.has(book.index);
              return (
                <button
                  key={book.index}
                  type="button"
                  onClick={() => {
                    if (isSelected) {
                      setSelectedBookIndex('ALL');
                      setSelectedChapter('ALL');
                    } else {
                      setSelectedBookIndex(book.index);
                      setSelectedChapter('ALL');
                    }
                  }}
                  aria-pressed={isSelected}
                  title={`${book.name} (${book.chapters} capitoli)`}
                  className={`inline-flex min-h-[26px] shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium transition-all duration-150 cursor-pointer ${
                    isSelected
                      ? 'border-[#0F766E] bg-[#0F766E] text-white dark:border-[#14B8A6] dark:bg-[#14B8A6] dark:text-[#0B1120]'
                      : hasSaved
                      ? 'border-[#D97706]/45 bg-[#D97706]/12 text-[#B45309] hover:bg-[#D97706]/20 dark:border-[#F59E0B]/45 dark:bg-[#F59E0B]/15 dark:text-[#FCD34D]'
                      : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:bg-[#F1F5F9] dark:border-[#334155] dark:bg-[#111827] dark:text-[#94A3B8]'
                  }`}
                >
                  {hasSaved && (
                    <span
                      className="h-1.5 w-1.5 rounded-full bg-current"
                      aria-hidden="true"
                    />
                  )}
                  <span>{book.abbr}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Results / Canonical Entries List */}
        {matchedResults.length === 0 ? (
          <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-8 text-center shadow-2xs dark:border-[#334155] dark:bg-[#1E293B]">
            <Sparkles
              className="mx-auto h-7 w-7 text-[#0F766E] dark:text-[#14B8A6]"
              aria-hidden="true"
            />
            <h2 className="mt-2.5 font-serif text-xl font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              {entries.length === 0
                ? `Biblioteca pronta per ${activeNavRefLabel}`
                : 'Nessuna risorsa trovata per i filtri selezionati'}
            </h2>
            <p className="mx-auto mt-1.5 max-w-lg text-xs sm:text-sm text-[#475569] dark:text-[#94A3B8]">
              {entries.length === 0
                ? 'Bibbia Media copre tutti i 66 libri canonici da Genesi 1:1 a Rivelazione 22:21. Aggiungi adorazioni mattutine, link video, etichette per argomento e note personali, oppure importa un backup JSON.'
                : 'Prova a modificare la parola cercata, il libro, il capitolo, l’argomento o il filtro sulle adorazioni dal 2000 a oggi.'}
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setEditingEntry(null);
                  setModalOpen(true);
                }}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#0F766E] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#0D5F59] dark:bg-[#14B8A6] dark:text-[#0B1120] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {activeBookSpec
                    ? `Aggiungi a ${activeNavRefLabel}`
                    : 'Aggiungi prima risorsa'}
                </span>
              </button>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] px-4 py-1.5 text-xs font-medium text-[#0F172A] hover:bg-[#F1F5F9] dark:border-[#334155] dark:text-[#F8FAFC] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Mostra tutte le voci</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-3" data-testid="bibbia-media-list">
            {matchedResults.map(({ entry, matchedLinkIds }) => {
              const bookSpec = BIBLE_BOOK_BY_INDEX.get(entry.bookIndex);
              const hasMultiLink = entry.links.length > 1;
              const distinctTypes = Array.from(
                new Set(entry.links.map((l) => l.type))
              );
              const qTrimmed = searchQuery.trim();

              return (
                <article
                  key={entry.id}
                  data-testid={`bibbia-media-entry-${entry.id}`}
                  className="animate-fade-slide-up rounded-xl border border-t-2 border-[#E2E8F0] border-t-[#0F766E] bg-[#FFFFFF] p-4 shadow-xs transition-all duration-200 hover:shadow-md dark:border-[#334155] dark:border-t-[#14B8A6] dark:bg-[#1E293B]"
                >
                  {/* Entry Header */}
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center rounded-full bg-[#0F766E] px-3 py-0.5 font-mono text-xs font-bold text-white dark:bg-[#14B8A6] dark:text-[#0B1120]">
                          <HighlightMatch
                            text={entry.referenceLabel}
                            query={qTrimmed}
                          />
                        </span>
                        {bookSpec && (
                          <span className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
                            Scritture {bookSpec.testament} · Cap. {entry.chapter}
                            /{bookSpec.chapters}
                          </span>
                        )}
                        {entry.sourceDate && (
                          <span className="rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#334155] dark:border-[#334155] dark:bg-[#111827] dark:text-[#CBD5E1]">
                            <HighlightMatch
                              text={entry.sourceDate}
                              query={qTrimmed}
                            />
                          </span>
                        )}
                        {entry.duration && (
                          <span className="font-mono text-[11px] text-[#D97706] dark:text-[#F59E0B]">
                            ⏱ {entry.duration}
                          </span>
                        )}
                      </div>

                      {entry.entryTitle && (
                        <h2 className="mt-2 font-serif text-lg sm:text-xl font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                          <HighlightMatch
                            text={entry.entryTitle}
                            query={qTrimmed}
                          />
                        </h2>
                      )}

                      {/* Resource Type Badges + Multi-link + Topic Tags */}
                      {(distinctTypes.length > 0 ||
                        hasMultiLink ||
                        (entry.topicTags?.length ?? 0) > 0) && (
                        <div className="mt-2 flex flex-wrap items-center gap-1.5">
                          {distinctTypes.map((typeKey) => {
                            const meta = LINK_TYPE_META[typeKey];
                            const Icon = meta.Icon;
                            return (
                              <span
                                key={typeKey}
                                className={`animate-tag-pop inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}
                              >
                                <Icon className="h-3 w-3" aria-hidden="true" />
                                <span>{meta.label}</span>
                              </span>
                            );
                          })}
                          {hasMultiLink && (
                            <span className="animate-tag-pop inline-flex items-center gap-1 rounded-full border border-[#4F46E5]/35 bg-[#4F46E5]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#3730A3] dark:border-[#818CF8]/40 dark:bg-[#4F46E5]/20 dark:text-[#C7D2FE]">
                              Multi-link ({entry.links.length})
                            </span>
                          )}
                          {(entry.topicTags ?? []).map((tag) => {
                            const active = selectedTopic === tag.label;
                            return (
                              <button
                                key={tag.id}
                                type="button"
                                onClick={() =>
                                  setSelectedTopic(active ? 'ALL' : tag.label)
                                }
                                className={`animate-tag-pop inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition-all duration-200 hover:-translate-y-0.5 cursor-pointer ${
                                  active
                                    ? 'border-[#4F46E5] bg-[#4F46E5]/20 text-[#3730A3] dark:border-[#818CF8] dark:bg-[#4F46E5]/30 dark:text-[#C7D2FE]'
                                    : 'border-[#4F46E5]/25 bg-[#4F46E5]/8 text-[#3730A3] hover:bg-[#4F46E5]/15 dark:border-[#818CF8]/35 dark:bg-[#4F46E5]/20 dark:text-[#C7D2FE]'
                                }`}
                              >
                                <span
                                  className="h-1.5 w-1.5 rounded-full"
                                  style={{ backgroundColor: tag.color }}
                                  aria-hidden="true"
                                />
                                <span>
                                  <HighlightMatch
                                    text={tag.label}
                                    query={qTrimmed}
                                  />
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingEntry(entry);
                          setModalOpen(true);
                        }}
                        aria-label={`Modifica ${entry.referenceLabel}`}
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-xs font-medium text-[#0F172A] hover:bg-[#F1F5F9] dark:border-[#334155] dark:bg-[#111827] dark:text-[#F8FAFC] dark:hover:bg-[#334155] cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Modifica / +Link</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(entry)}
                        aria-label={`Elimina ${entry.referenceLabel}`}
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-[#DC2626] hover:bg-[#DC2626]/10 dark:text-[#F87171] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {/* Optional Entry-level Metadata (only rendered when filled) */}
                  {(entry.mainTheme ||
                    entry.keywords ||
                    entry.publicationRef ||
                    entry.speaker ||
                    entry.linkedVerses) && (
                    <div className="mt-3 grid grid-cols-1 gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs dark:border-[#334155] dark:bg-[#111827] sm:grid-cols-2 lg:grid-cols-3">
                      {entry.mainTheme && (
                        <div>
                          <span className="font-semibold text-[#475569] dark:text-[#94A3B8]">
                            Tema principale:{' '}
                          </span>
                          <span className="text-[#0F172A] dark:text-[#F8FAFC]">
                            <HighlightMatch
                              text={entry.mainTheme}
                              query={qTrimmed}
                            />
                          </span>
                        </div>
                      )}
                      {entry.keywords && (
                        <div>
                          <span className="font-semibold text-[#475569] dark:text-[#94A3B8]">
                            Parole chiave:{' '}
                          </span>
                          <span className="text-[#0F172A] dark:text-[#F8FAFC]">
                            <HighlightMatch
                              text={entry.keywords}
                              query={qTrimmed}
                            />
                          </span>
                        </div>
                      )}
                      {entry.publicationRef && (
                        <div>
                          <span className="font-semibold text-[#475569] dark:text-[#94A3B8]">
                            Pubblicazione e rif.:{' '}
                          </span>
                          <span className="text-[#0F172A] dark:text-[#F8FAFC]">
                            <HighlightMatch
                              text={entry.publicationRef}
                              query={qTrimmed}
                            />
                          </span>
                        </div>
                      )}
                      {entry.speaker && (
                        <div>
                          <span className="font-semibold text-[#475569] dark:text-[#94A3B8]">
                            Oratore / Presentatore:{' '}
                          </span>
                          <span className="text-[#0F172A] dark:text-[#F8FAFC]">
                            <HighlightMatch
                              text={entry.speaker}
                              query={qTrimmed}
                            />
                          </span>
                        </div>
                      )}
                      {entry.linkedVerses && (
                        <div className="sm:col-span-2">
                          <span className="font-semibold text-[#475569] dark:text-[#94A3B8]">
                            Versetti collegati:{' '}
                          </span>
                          <span className="font-medium text-[#0F766E] dark:text-[#5EEAD4]">
                            <HighlightMatch
                              text={entry.linkedVerses}
                              query={qTrimmed}
                            />
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Chronological List of Links (oldest -> newest) with URL Match Flagging */}
                  {entry.links.length > 0 && (
                    <div className="mt-3 space-y-2">
                      {entry.links.map((link) => {
                        const meta = LINK_TYPE_META[link.type];
                        const Icon = meta.Icon;
                        const yr = extractSourceYear(link.sourceDate);
                        const isCopied = copiedLinkId === link.id;
                        const isLinkMatched = matchedLinkIds.has(link.id);

                        return (
                          <div
                            key={link.id}
                            data-testid={`bibbia-media-link-${link.id}`}
                            data-search-matched={
                              isLinkMatched ? 'true' : 'false'
                            }
                            className={`flex flex-col justify-between gap-2.5 rounded-lg border p-3 transition-all duration-200 sm:flex-row sm:items-center ${
                              isLinkMatched
                                ? 'border-[#14B8A6] bg-[#14B8A6]/10 ring-2 ring-[#14B8A6]/25 dark:border-[#14B8A6] dark:bg-[#14B8A6]/15'
                                : 'border-[#E2E8F0] bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#111827]'
                            }`}
                          >
                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span
                                  className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}
                                >
                                  <Icon
                                    className="h-3 w-3"
                                    aria-hidden="true"
                                  />
                                  <span>{meta.label}</span>
                                </span>

                                {link.sourceDate && (
                                  <span className="inline-flex items-center rounded-full border border-[#CBD5E1] bg-[#FFFFFF] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#0F172A] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC]">
                                    <HighlightMatch
                                      text={link.sourceDate}
                                      query={qTrimmed}
                                    />
                                  </span>
                                )}

                                {link.type === 'adorazione_mattutina' &&
                                  yr !== null && (
                                    <span
                                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                        yr >= 2000
                                          ? 'bg-[#0F766E]/12 text-[#0F766E] dark:bg-[#14B8A6]/15 dark:text-[#5EEAD4]'
                                          : 'bg-[#D97706]/12 text-[#B45309] dark:bg-[#F59E0B]/15 dark:text-[#FCD34D]'
                                      }`}
                                    >
                                      {yr >= 2000 ? 'Dal 2000+' : 'Pre-2000'}
                                    </span>
                                  )}

                                {link.duration && (
                                  <span className="font-mono text-[11px] text-[#D97706] dark:text-[#F59E0B]">
                                    ⏱ {link.duration}
                                  </span>
                                )}

                                {isLinkMatched && (
                                  <span className="rounded-full bg-[#0F766E] px-2 py-0.5 text-[10px] font-semibold text-white dark:bg-[#14B8A6] dark:text-[#0B1120]">
                                    Corrispondenza nel link
                                  </span>
                                )}
                              </div>

                              {link.title && (
                                <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                                  <HighlightMatch
                                    text={link.title}
                                    query={qTrimmed}
                                  />
                                </p>
                              )}

                              {(link.speaker ||
                                link.publicationRef ||
                                link.mainTheme ||
                                link.keywords) && (
                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#475569] dark:text-[#94A3B8]">
                                  {link.speaker && (
                                    <span>
                                      Oratore:{' '}
                                      <HighlightMatch
                                        text={link.speaker}
                                        query={qTrimmed}
                                      />
                                    </span>
                                  )}
                                  {link.publicationRef && (
                                    <span>
                                      Rif.:{' '}
                                      <HighlightMatch
                                        text={link.publicationRef}
                                        query={qTrimmed}
                                      />
                                    </span>
                                  )}
                                  {link.mainTheme && (
                                    <span>
                                      Tema:{' '}
                                      <HighlightMatch
                                        text={link.mainTheme}
                                        query={qTrimmed}
                                      />
                                    </span>
                                  )}
                                  {link.keywords && (
                                    <span>
                                      Parole chiave:{' '}
                                      <HighlightMatch
                                        text={link.keywords}
                                        query={qTrimmed}
                                      />
                                    </span>
                                  )}
                                </div>
                              )}

                              <p className="truncate font-mono text-[11px] text-[#0F766E] dark:text-[#5EEAD4]">
                                <HighlightMatch
                                  text={link.url}
                                  query={qTrimmed}
                                />
                              </p>
                            </div>

                            <div className="flex shrink-0 items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleCopyUrl(link.id, link.url)}
                                className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-[#E2E8F0] bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium text-[#0F172A] hover:bg-[#F1F5F9] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC] cursor-pointer"
                              >
                                {isCopied ? (
                                  <>
                                    <Check
                                      className="h-3.5 w-3.5 text-[#14B8A6]"
                                      aria-hidden="true"
                                    />
                                    <span>Copiato</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy
                                      className="h-3.5 w-3.5"
                                      aria-hidden="true"
                                    />
                                    <span>Copia</span>
                                  </>
                                )}
                              </button>

                              <a
                                href={link.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex min-h-[34px] items-center gap-1 rounded-md bg-[#0F766E] px-3 py-1 text-xs font-semibold text-white hover:bg-[#0D5F59] dark:bg-[#14B8A6] dark:text-[#0B1120] transition-colors"
                              >
                                <span>Apri</span>
                                <ExternalLink
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                              </a>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Always-Available Personal Note Box (Inline Auto-Saving) */}
                  <div className="mt-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-2.5 dark:border-[#334155] dark:bg-[#111827]">
                    <label
                      htmlFor={`bibbia-inline-note-${entry.id}`}
                      className="flex items-center gap-1.5 text-[11px] font-semibold text-[#0F766E] dark:text-[#14B8A6]"
                    >
                      <FileText className="h-3 w-3" aria-hidden="true" />
                      <span>La tua nota personale</span>
                    </label>
                    <textarea
                      id={`bibbia-inline-note-${entry.id}`}
                      rows={2}
                      value={entry.personalNotes ?? ''}
                      onChange={(e) =>
                        handleInlineNoteChange(entry.id, e.target.value)
                      }
                      placeholder="Scrivi o modifica qui la tua nota personale (salvataggio automatico)..."
                      className="mt-1.5 w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-2.5 py-1.5 text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0F766E] focus:outline-none dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC]"
                    />
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <BibbiaMediaModal
          isOpen={modalOpen}
          editingEntry={editingEntry}
          existingTopics={availableTopics.map(({ id, label, color }) => ({
            id,
            label,
            color,
          }))}
          defaultBookIndex={
            selectedBookIndex === 'ALL' ? 1 : selectedBookIndex
          }
          defaultChapter={selectedChapter === 'ALL' ? 1 : selectedChapter}
          defaultVerseStart={
            verseQuery.trim() ? Math.max(1, Number(verseQuery.trim()) || 1) : 1
          }
          onSave={handleSaveEntry}
          onClose={() => {
            setModalOpen(false);
            setEditingEntry(null);
          }}
        />

        <ConfirmDialog
          isOpen={Boolean(deleteTarget)}
          title="Eliminare questa scheda da Bibbia Media?"
          message={
            deleteTarget
              ? `Stai per rimuovere "${deleteTarget.referenceLabel}" da Bibbia Media. La Cronologia Biblica non verrà modificata.`
              : ''
          }
          confirmLabel="Elimina Scheda"
          danger
          onConfirm={handleConfirmDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      </section>
    </div>
  );
}
