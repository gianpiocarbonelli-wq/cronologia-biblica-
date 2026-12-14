import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Calendar,
  Check,
  Copy,
  Download,
  ExternalLink,
  Filter,
  Link2,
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
  BibleTestament,
} from '../types/bibbiaMedia';
import {
  clearBibbiaMediaUndoSnapshot,
  extractSourceYear,
  filterBibbiaMediaEntries,
  loadBibbiaMediaEntries,
  loadBibbiaMediaUndoSnapshot,
  saveBibbiaMediaEntries,
  saveBibbiaMediaUndoSnapshot,
  sortEntriesCanonically,
  validateImportedBibbiaMediaJson,
} from '../utils/bibbiaMediaStorage';
import { BibbiaMediaModal } from './BibbiaMediaModal';
import { ConfirmDialog } from './ConfirmDialog';

interface BibbiaMediaViewProps {
  externalOpenAddSignal?: number;
}

const LINK_TYPE_META: Record<
  BibbiaMediaLinkType,
  { label: string; dotColor: string; badgeClass: string; Icon: typeof Video }
> = {
  adorazione_mattutina: {
    label: 'Adorazione mattutina',
    dotColor: '#B45309',
    badgeClass:
      'border-[#B45309]/35 bg-[#B45309]/10 text-[#92400E] dark:border-[#F59E0B]/40 dark:bg-[#F59E0B]/15 dark:text-[#FCD34D]',
    Icon: Sun,
  },
  video: {
    label: 'Video',
    dotColor: '#1E3A8A',
    badgeClass:
      'border-[#1E3A8A]/35 bg-[#1E3A8A]/10 text-[#1E3A8A] dark:border-[#60A5FA]/40 dark:bg-[#3B82F6]/15 dark:text-[#93C5FD]',
    Icon: Video,
  },
  link: {
    label: 'Link',
    dotColor: '#14532D',
    badgeClass:
      'border-[#14532D]/35 bg-[#14532D]/10 text-[#14532D] dark:border-[#22C55E]/40 dark:bg-[#22C55E]/15 dark:text-[#86EFAC]',
    Icon: Link2,
  },
};

export function BibbiaMediaView({
  externalOpenAddSignal = 0,
}: BibbiaMediaViewProps) {
  const [entries, setEntries] = useState<BibbiaMediaEntry[]>(() => {
    const loaded = loadBibbiaMediaEntries();
    return sortEntriesCanonically(loaded.entries);
  });
  const [storageError, setStorageError] = useState<string | null>(() => {
    const loaded = loadBibbiaMediaEntries();
    return loaded.error;
  });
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

  useEffect(() => {
    if (externalOpenAddSignal !== lastAddSignalRef.current) {
      lastAddSignalRef.current = externalOpenAddSignal;
      setEditingEntry(null);
      setModalOpen(true);
    }
  }, [externalOpenAddSignal]);

  // Persist exclusively to isolated bibbia_media_db_v1
  useEffect(() => {
    const result = saveBibbiaMediaEntries(entries);
    if (!result.ok && result.error) {
      setStorageError(result.error);
    } else {
      setStorageError(null);
    }
  }, [entries]);

  const booksInSelectedTestament = useMemo(() => {
    if (testament === 'ALL') return BIBLE_CANON_BOOKS;
    return BIBLE_CANON_BOOKS.filter((b) => b.testament === testament);
  }, [testament]);

  const activeBookSpec = useMemo(() => {
    if (selectedBookIndex === 'ALL') return null;
    return BIBLE_BOOK_BY_INDEX.get(selectedBookIndex) ?? null;
  }, [selectedBookIndex]);

  const filteredEntries = useMemo(
    () =>
      filterBibbiaMediaEntries(entries, {
        testament,
        bookIndex: selectedBookIndex,
        chapter: selectedChapter,
        verseQuery,
        searchQuery,
        resourceType,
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
      morningWorshipSince2000Only,
    ]
  );

  // Stats strictly scoped to Bibbia Media
  const mediaStats = useMemo(() => {
    let totalLinks = 0;
    let morningSince2000 = 0;
    let videoCount = 0;
    const booksPopulated = new Set<number>();

    for (const entry of entries) {
      booksPopulated.add(entry.bookIndex);
      for (const link of entry.links) {
        totalLinks += 1;
        if (link.type === 'video') videoCount += 1;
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
      videoCount,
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
      // Fallback ignored cleanly if clipboard permission is unavailable
    }
  };

  const handleExportBibbiaMediaJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      library: 'Bibbia Media',
      version: 1,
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
    setMorningWorshipSince2000Only(false);
  };

  const hasActiveFilters =
    testament !== 'ALL' ||
    selectedBookIndex !== 'ALL' ||
    selectedChapter !== 'ALL' ||
    Boolean(verseQuery.trim()) ||
    Boolean(searchQuery.trim()) ||
    resourceType !== 'ALL' ||
    morningWorshipSince2000Only;

  const activeNavRefLabel = activeBookSpec
    ? formatCanonicalReference(
        activeBookSpec.name,
        selectedChapter === 'ALL' ? 1 : selectedChapter,
        verseQuery.trim() ? Math.max(1, Number(verseQuery.trim()) || 1) : 1
      )
    : 'Genesi 1:1 → Rivelazione 22:21';

  return (
    <section
      aria-label="Bibbia Media: Biblioteca canonica da Genesi 1:1 a Rivelazione 22:21"
      data-testid="bibbia-media-view"
      className="mx-auto max-w-[1280px] space-y-4 px-3 py-4 sm:px-6 lg:px-8"
    >
      {/* Compact Header & Isolated JSON Archive Actions */}
      <div className="rounded-lg border border-[#E5DFD3] bg-[#F7F4EE] p-4 dark:border-[#2A313C] dark:bg-[#11161F]">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full border border-[#1E3A8A]/25 bg-[#1E3A8A]/8 px-2.5 py-0.5 text-[11px] font-semibold text-[#1E3A8A] dark:border-[#93C5FD]/30 dark:bg-[#3B82F6]/15 dark:text-[#93C5FD]">
                <BookOpen className="h-3 w-3" aria-hidden="true" />
                <span>Canone Completo · 66 Libri</span>
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-[#14532D]/25 bg-[#14532D]/8 px-2.5 py-0.5 text-[11px] font-medium text-[#14532D] dark:border-[#22C55E]/30 dark:bg-[#22C55E]/15 dark:text-[#86EFAC]">
                Archivio separato · Zero interferenze con Cronologia
              </span>
            </div>

            <h1 className="mt-1.5 font-serif text-xl sm:text-2xl font-semibold text-[#1C1917] dark:text-[#F3F0E8]">
              Bibbia Media{' '}
              <span className="font-mono text-sm sm:text-base font-medium text-[#78350F] dark:text-[#FBBF24]">
                (Genesi 1:1 → Rivelazione 22:21)
              </span>
            </h1>
            <p className="mt-0.5 text-xs text-[#57534E] dark:text-[#9CA3AF]">
              Biblioteca personale dedicata a adorazioni mattutine, video e multi-link organizzati per versetto canonico e ordinati dal più vecchio al più recente.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <dl className="mr-1 flex items-center gap-3 rounded-md border border-[#E5DFD3] bg-[#FFFFFF] px-3 py-1.5 text-xs dark:border-[#2A313C] dark:bg-[#161B22]">
              <div>
                <dt className="text-[10px] text-[#57534E] dark:text-[#9CA3AF]">
                  Voci
                </dt>
                <dd
                  data-testid="bibbia-media-entries-count"
                  className="font-mono font-bold tabular-nums text-[#1C1917] dark:text-[#F3F0E8]"
                >
                  {mediaStats.totalEntries}
                </dd>
              </div>
              <div className="border-l border-[#E5DFD3] pl-3 dark:border-[#2A313C]">
                <dt className="text-[10px] text-[#57534E] dark:text-[#9CA3AF]">
                  Link/Media
                </dt>
                <dd
                  data-testid="bibbia-media-links-count"
                  className="font-mono font-bold tabular-nums text-[#1E3A8A] dark:text-[#93C5FD]"
                >
                  {mediaStats.totalLinks}
                </dd>
              </div>
              <div className="border-l border-[#E5DFD3] pl-3 dark:border-[#2A313C]">
                <dt className="text-[10px] text-[#57534E] dark:text-[#9CA3AF]">
                  Ador. ≥2000
                </dt>
                <dd className="font-mono font-bold tabular-nums text-[#92400E] dark:text-[#FBBF24]">
                  {mediaStats.morningSince2000}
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
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md bg-[#1E3A8A] px-3 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-[#172E6E] active:scale-[0.97] dark:bg-[#D97706] dark:text-[#0D1117] dark:hover:bg-[#F59E0B] transition-all cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Aggiungi Risorsa</span>
            </button>

            <button
              type="button"
              onClick={handleExportBibbiaMediaJson}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#E5DFD3] bg-[#FFFFFF] px-2.5 py-1.5 text-xs font-medium text-[#1C1917] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#161B22] dark:text-[#F3F0E8] dark:hover:bg-[#212834] transition-colors cursor-pointer"
              title="Esporta solo l'archivio JSON di Bibbia Media"
            >
              <Download className="h-3.5 w-3.5 text-[#1E3A8A] dark:text-[#93C5FD]" aria-hidden="true" />
              <span>Esporta JSON</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#E5DFD3] bg-[#FFFFFF] px-2.5 py-1.5 text-xs font-medium text-[#1C1917] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#161B22] dark:text-[#F3F0E8] dark:hover:bg-[#212834] transition-colors cursor-pointer"
              title="Importa JSON esclusivamente in Bibbia Media"
            >
              <Upload className="h-3.5 w-3.5 text-[#14532D] dark:text-[#86EFAC]" aria-hidden="true" />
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

      {/* Errors / Undo Snapshot Alerts */}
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
            className="rounded p-1 hover:bg-black/10 cursor-pointer"
            aria-label="Chiudi errore importazione Bibbia Media"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {canUndoImport && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#1E3A8A]/30 bg-[#1E3A8A]/8 px-4 py-2 text-xs text-[#1E3A8A] dark:border-[#60A5FA]/35 dark:bg-[#3B82F6]/12 dark:text-[#93C5FD]">
          <span>
            Importazione Bibbia Media completata. È disponibile uno snapshot temporaneo dei dati precedenti.
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleUndoLastImport}
              className="inline-flex items-center gap-1 rounded bg-[#1E3A8A] px-2.5 py-1 font-semibold text-white hover:bg-[#172E6E] dark:bg-[#D97706] dark:text-[#0D1117] cursor-pointer"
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

      {/* Canonical Selector + Search + Animated Filters */}
      <div className="space-y-3 rounded-lg border border-[#E5DFD3] bg-[#FFFFFF] p-3.5 sm:p-4 dark:border-[#2A313C] dark:bg-[#161B22]">
        {/* Row 1: Search + Book + Chapter + Verse */}
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <label htmlFor="bm-search" className="sr-only">
              Cerca in Bibbia Media
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#57534E] dark:text-[#9CA3AF]"
              aria-hidden="true"
            />
            <input
              id="bm-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cerca versetto, titolo, tema, parole chiave, oratore..."
              className="w-full min-h-[38px] rounded-md border border-[#D6CEBE] bg-[#FBF9F5] py-1.5 pl-9 pr-8 text-xs sm:text-sm text-[#1C1917] placeholder:text-[#78716C] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Cancella ricerca Bibbia Media"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-[#57534E] hover:bg-[#EBE6DF] dark:text-[#9CA3AF] cursor-pointer"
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
              className="w-full min-h-[38px] rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-2.5 py-1.5 text-xs sm:text-sm text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8]"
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
                className="w-full min-h-[38px] rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-2.5 py-1.5 text-xs sm:text-sm font-mono text-[#1C1917] disabled:opacity-50 focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8]"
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
                placeholder="Versetto (es. 1)"
                className="w-full min-h-[38px] rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-2.5 py-1.5 text-xs sm:text-sm font-mono text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8]"
              />
            </div>
          </div>
        </div>

        {/* Row 2: Testament + Animated Resource Type Tags + 2000+ Morning Worship Filter */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#F2EEE6] pt-2.5 dark:border-[#212834]">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF] mr-1">
              <Filter className="h-3 w-3" aria-hidden="true" />
              <span>Tipo:</span>
            </span>

            {(
              [
                { id: 'ALL', label: 'Tutti', dot: '#475569' },
                {
                  id: 'adorazione_mattutina',
                  label: 'Adorazione mattutina',
                  dot: '#B45309',
                },
                { id: 'video', label: 'Video', dot: '#1E3A8A' },
                { id: 'multi_link', label: 'Multi-link', dot: '#14532D' },
              ] as const
            ).map((opt) => {
              const active = resourceType === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setResourceType(opt.id)}
                  aria-pressed={active}
                  className={`animate-tag-pop inline-flex min-h-[30px] items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-all duration-200 hover:scale-[1.04] active:scale-[0.97] cursor-pointer ${
                    active
                      ? 'border-[#1E3A8A] bg-[#1E3A8A]/10 text-[#1E3A8A] shadow-sm ring-2 ring-[#1E3A8A]/20 dark:border-[#FBBF24] dark:bg-[#FBBF24]/15 dark:text-[#FCD34D] dark:ring-[#FBBF24]/25'
                      : 'border-[#E5DFD3] bg-[#FBF9F5] text-[#44403C] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#CBD5E1] dark:hover:bg-[#212834]'
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      active ? 'animate-pulse ring-2 ring-current/30' : ''
                    }`}
                    style={{ backgroundColor: opt.dot }}
                    aria-hidden="true"
                  />
                  <span>{opt.label}</span>
                </button>
              );
            })}

            {/* Morning worship >= 2000 toggle */}
            <button
              type="button"
              onClick={() =>
                setMorningWorshipSince2000Only((prev) => !prev)
              }
              aria-pressed={morningWorshipSince2000Only}
              data-testid="filter-morning-2000-btn"
              className={`inline-flex min-h-[30px] items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-all duration-200 hover:scale-[1.04] active:scale-[0.97] cursor-pointer ${
                morningWorshipSince2000Only
                  ? 'border-[#B45309] bg-[#B45309]/12 text-[#92400E] shadow-sm ring-2 ring-[#B45309]/25 dark:border-[#F59E0B] dark:bg-[#F59E0B]/20 dark:text-[#FCD34D]'
                  : 'border-[#E5DFD3] bg-[#FBF9F5] text-[#57534E] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#9CA3AF]'
              }`}
              title="Esclude le adorazioni mattutine con data anteriore al 2000"
            >
              <Calendar className="h-3 w-3" aria-hidden="true" />
              <span>Adorazioni dal 2000 a oggi</span>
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
                    ? 'bg-[#1C1917] text-[#FBF9F5] dark:bg-[#F3F0E8] dark:text-[#0D1117]'
                    : 'border border-[#E5DFD3] bg-[#FBF9F5] text-[#57534E] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#CBD5E1]'
                }`}
              >
                {t.label}
              </button>
            ))}

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="inline-flex min-h-[30px] items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-[#1E3A8A] hover:underline dark:text-[#FBBF24] cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>Azzera</span>
              </button>
            )}
          </div>
        </div>

        {/* Row 3: Quick Canonical Book Ribbon (Genesi 1:1 -> Rivelazione 22:21) */}
        <div className="timeline-scroll flex items-center gap-1.5 overflow-x-auto border-t border-[#F2EEE6] pt-2.5 pb-0.5 dark:border-[#212834]">
          <span className="mr-1 shrink-0 text-[10px] font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF]">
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
                    ? 'border-[#1E3A8A] bg-[#1E3A8A] text-white dark:border-[#D97706] dark:bg-[#D97706] dark:text-[#0D1117]'
                    : hasSaved
                    ? 'border-[#B45309]/45 bg-[#B45309]/10 text-[#92400E] hover:bg-[#B45309]/20 dark:border-[#F59E0B]/45 dark:bg-[#F59E0B]/15 dark:text-[#FCD34D]'
                    : 'border-[#E5DFD3] bg-[#FBF9F5] text-[#57534E] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#9CA3AF]'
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
      {filteredEntries.length === 0 ? (
        <div className="rounded-lg border border-[#E5DFD3] bg-[#FFFFFF] p-8 text-center dark:border-[#2A313C] dark:bg-[#161B22]">
          <Sparkles
            className="mx-auto h-7 w-7 text-[#B45309] dark:text-[#FBBF24]"
            aria-hidden="true"
          />
          <h2 className="mt-2.5 font-serif text-xl font-semibold text-[#1C1917] dark:text-[#F3F0E8]">
            {entries.length === 0
              ? `Biblioteca pronta per ${activeNavRefLabel}`
              : 'Nessuna risorsa trovata per i filtri selezionati'}
          </h2>
          <p className="mx-auto mt-1.5 max-w-lg text-xs sm:text-sm text-[#57534E] dark:text-[#9CA3AF]">
            {entries.length === 0
              ? 'L’archivio Bibbia Media copre tutti i 66 libri canonici da Genesi 1:1 a Rivelazione 22:21. Aggiungi adorazioni mattutine, video o più link sullo stesso versetto oppure importa un file JSON dedicato.'
              : 'Prova a modificare il libro, il capitolo, il tipo di risorsa o il filtro sulle adorazioni mattutine dal 2000 a oggi.'}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setEditingEntry(null);
                setModalOpen(true);
              }}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md bg-[#1E3A8A] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#172E6E] dark:bg-[#D97706] dark:text-[#0D1117] dark:hover:bg-[#F59E0B] cursor-pointer"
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
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#E5DFD3] px-4 py-1.5 text-xs font-medium text-[#1C1917] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:text-[#F3F0E8] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Mostra tutte le voci</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-3" data-testid="bibbia-media-list">
          {filteredEntries.map((entry) => {
            const bookSpec = BIBLE_BOOK_BY_INDEX.get(entry.bookIndex);
            const hasMultiLink = entry.links.length > 1;
            const distinctTypes = Array.from(
              new Set(entry.links.map((l) => l.type))
            );

            return (
              <article
                key={entry.id}
                data-testid={`bibbia-media-entry-${entry.id}`}
                className="animate-fade-slide-up rounded-lg border border-t-2 border-[#E5DFD3] border-t-[#1E3A8A] bg-[#FFFFFF] p-4 shadow-xs dark:border-[#2A313C] dark:border-t-[#D97706] dark:bg-[#161B22]"
              >
                {/* Entry Header */}
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center rounded-full bg-[#1C1917] px-3 py-0.5 font-mono text-xs font-bold text-[#FBF9F5] dark:bg-[#F3F0E8] dark:text-[#0D1117]">
                        {entry.referenceLabel}
                      </span>
                      {bookSpec && (
                        <span className="text-xs font-medium text-[#57534E] dark:text-[#9CA3AF]">
                          Scritture {bookSpec.testament} · Cap. {entry.chapter}/
                          {bookSpec.chapters}
                        </span>
                      )}
                    </div>

                    {/* Animated Resource Type Badges */}
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      {distinctTypes.map((typeKey) => {
                        const meta = LINK_TYPE_META[typeKey];
                        const Icon = meta.Icon;
                        return (
                          <span
                            key={typeKey}
                            className={`animate-tag-pop inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition-transform hover:scale-[1.03] ${meta.badgeClass}`}
                          >
                            <Icon className="h-3 w-3" aria-hidden="true" />
                            <span>{meta.label}</span>
                          </span>
                        );
                      })}
                      {hasMultiLink && (
                        <span className="animate-tag-pop inline-flex items-center gap-1 rounded-full border border-[#6D28D9]/35 bg-[#6D28D9]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#5B21B6] dark:border-[#A78BFA]/40 dark:bg-[#8B5CF6]/15 dark:text-[#DDD6FE]">
                          Multi-link ({entry.links.length})
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingEntry(entry);
                        setModalOpen(true);
                      }}
                      aria-label={`Modifica ${entry.referenceLabel}`}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded border border-[#E5DFD3] px-2.5 py-1 text-xs font-medium text-[#1C1917] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:text-[#F3F0E8] dark:hover:bg-[#212834] cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Modifica / +Link</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(entry)}
                      aria-label={`Elimina ${entry.referenceLabel}`}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded px-2 py-1 text-xs font-medium text-[#9A3412] hover:bg-[#9A3412]/10 dark:text-[#FDBA74] dark:hover:bg-[#EA580C]/15 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Optional Entry-level Metadata (only rendered if present) */}
                {(entry.mainTheme ||
                  entry.keywords ||
                  entry.linkedVerses ||
                  entry.personalNotes) && (
                  <div className="mt-3 grid grid-cols-1 gap-2 rounded-md border border-[#EBE6DF] bg-[#FBF9F5] p-3 text-xs dark:border-[#212834] dark:bg-[#0D1117] sm:grid-cols-2">
                    {entry.mainTheme && (
                      <div>
                        <span className="font-semibold text-[#57534E] dark:text-[#9CA3AF]">
                          Tema principale:{' '}
                        </span>
                        <span className="text-[#1C1917] dark:text-[#F3F0E8]">
                          {entry.mainTheme}
                        </span>
                      </div>
                    )}
                    {entry.keywords && (
                      <div>
                        <span className="font-semibold text-[#57534E] dark:text-[#9CA3AF]">
                          Parole chiave:{' '}
                        </span>
                        <span className="text-[#1C1917] dark:text-[#F3F0E8]">
                          {entry.keywords}
                        </span>
                      </div>
                    )}
                    {entry.linkedVerses && (
                      <div>
                        <span className="font-semibold text-[#57534E] dark:text-[#9CA3AF]">
                          Versetti collegati:{' '}
                        </span>
                        <span className="font-medium text-[#78350F] dark:text-[#FCD34D]">
                          {entry.linkedVerses}
                        </span>
                      </div>
                    )}
                    {entry.personalNotes && (
                      <div className="sm:col-span-2">
                        <span className="font-semibold text-[#57534E] dark:text-[#9CA3AF]">
                          Note personali:{' '}
                        </span>
                        <span className="text-[#44403C] dark:text-[#CBD5E1]">
                          {entry.personalNotes}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {/* Chronological List of Links (oldest -> newest) */}
                <div className="mt-3 space-y-2">
                  {entry.links.map((link) => {
                    const meta = LINK_TYPE_META[link.type];
                    const Icon = meta.Icon;
                    const yr = extractSourceYear(link.sourceDate);
                    const isCopied = copiedLinkId === link.id;

                    return (
                      <div
                        key={link.id}
                        data-testid={`bibbia-media-link-${link.id}`}
                        className="flex flex-col justify-between gap-2.5 rounded-md border border-[#E5DFD3] bg-[#FBF9F5] p-3 sm:flex-row sm:items-center dark:border-[#2A313C] dark:bg-[#0D1117]"
                      >
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}
                            >
                              <Icon className="h-3 w-3" aria-hidden="true" />
                              <span>{meta.label}</span>
                            </span>

                            {link.sourceDate && (
                              <span className="inline-flex items-center rounded-full border border-[#D6CEBE] bg-[#FFFFFF] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#1C1917] dark:border-[#2A313C] dark:bg-[#161B22] dark:text-[#F3F0E8]">
                                {link.sourceDate}
                              </span>
                            )}

                            {link.type === 'adorazione_mattutina' &&
                              yr !== null && (
                                <span
                                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                    yr >= 2000
                                      ? 'bg-[#14532D]/12 text-[#14532D] dark:bg-[#22C55E]/15 dark:text-[#86EFAC]'
                                      : 'bg-[#9A3412]/12 text-[#9A3412] dark:bg-[#EA580C]/15 dark:text-[#FDBA74]'
                                  }`}
                                >
                                  {yr >= 2000 ? 'Dal 2000+' : 'Pre-2000'}
                                </span>
                              )}

                            {link.duration && (
                              <span className="font-mono text-[11px] text-[#57534E] dark:text-[#9CA3AF]">
                                ⏱ {link.duration}
                              </span>
                            )}
                          </div>

                          {link.title && (
                            <p className="text-sm font-semibold text-[#1C1917] dark:text-[#F3F0E8]">
                              {link.title}
                            </p>
                          )}

                          {(link.speaker ||
                            link.publicationRef ||
                            link.mainTheme ||
                            link.keywords) && (
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#57534E] dark:text-[#9CA3AF]">
                              {link.speaker && (
                                <span>Oratore: {link.speaker}</span>
                              )}
                              {link.publicationRef && (
                                <span>Rif.: {link.publicationRef}</span>
                              )}
                              {link.mainTheme && (
                                <span>Tema: {link.mainTheme}</span>
                              )}
                              {link.keywords && (
                                <span>Parole chiave: {link.keywords}</span>
                              )}
                            </div>
                          )}

                          <p className="truncate font-mono text-[11px] text-[#1E3A8A] dark:text-[#93C5FD]">
                            {link.url}
                          </p>
                        </div>

                        <div className="flex shrink-0 items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleCopyUrl(link.id, link.url)}
                            className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-[#E5DFD3] bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium text-[#1C1917] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#161B22] dark:text-[#F3F0E8] dark:hover:bg-[#212834] cursor-pointer"
                          >
                            {isCopied ? (
                              <>
                                <Check
                                  className="h-3.5 w-3.5 text-[#16A34A]"
                                  aria-hidden="true"
                                />
                                <span>Copiato</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Copia</span>
                              </>
                            )}
                          </button>

                          <a
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[34px] items-center gap-1 rounded-md bg-[#1E3A8A] px-3 py-1 text-xs font-semibold text-white hover:bg-[#172E6E] dark:bg-[#D97706] dark:text-[#0D1117] dark:hover:bg-[#F59E0B] transition-colors"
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
              </article>
            );
          })}
        </div>
      )}

      <BibbiaMediaModal
        isOpen={modalOpen}
        editingEntry={editingEntry}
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
        title="Eliminare questa voce da Bibbia Media?"
        message={
          deleteTarget
            ? `Stai per rimuovere "${deleteTarget.referenceLabel}" (${deleteTarget.links.length} risorse collegate) dall'archivio Bibbia Media. La Cronologia Biblica non verrà modificata.`
            : ''
        }
        confirmLabel="Elimina da Bibbia Media"
        danger
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </section>
  );
}
