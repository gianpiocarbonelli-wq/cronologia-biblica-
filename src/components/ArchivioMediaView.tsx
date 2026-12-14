import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  BookmarkCheck,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Film,
  Filter,
  NotebookPen,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  BIBLE_BOOK_BY_INDEX,
  BIBLE_CANON_BOOKS,
  formatCanonicalReference,
} from '../data/bibleCanon';
import type {
  ArchivioMediaCard,
  ArchivioTopicTag,
} from '../types/archivioMedia';
import {
  clearArchivioUndoSnapshot,
  loadArchivioMediaCards,
  loadArchivioUndoSnapshot,
  saveArchivioMediaCards,
  saveArchivioUndoSnapshot,
  searchAndFilterArchivioCards,
  sortArchivioCardsCanonically,
  validateImportedArchivioJson,
} from '../utils/archivioMediaStorage';
import { ArchivioMediaModal } from './ArchivioMediaModal';
import { ConfirmDialog } from './ConfirmDialog';

interface ArchivioMediaViewProps {
  externalOpenAddSignal?: number;
}

function HighlightMatch({
  text,
  query,
}: {
  text: string;
  query: string;
}): ReactNode {
  const q = query.trim();
  if (!q) return text;
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escaped})`, 'gi');
  const parts = text.split(regex);
  if (parts.length <= 1) return text;
  return parts.map((part, idx) =>
    idx % 2 === 1 ? (
      <mark
        key={idx}
        className="rounded bg-[#14B8A6]/25 px-0.5 font-semibold text-[#0F766E] dark:bg-[#14B8A6]/30 dark:text-[#5EEAD4]"
      >
        {part}
      </mark>
    ) : (
      part
    )
  );
}

export function ArchivioMediaView({
  externalOpenAddSignal = 0,
}: ArchivioMediaViewProps) {
  const [cards, setCards] = useState<ArchivioMediaCard[]>(() => {
    const loaded = loadArchivioMediaCards();
    return sortArchivioCardsCanonically(loaded.cards);
  });
  const [storageError, setStorageError] = useState<string | null>(() => {
    const loaded = loadArchivioMediaCards();
    return loaded.error;
  });
  const [saveBadgeText, setSaveBadgeText] = useState('Salvato automaticamente');
  const [importError, setImportError] = useState<string | null>(null);
  const [canUndoImport, setCanUndoImport] = useState<boolean>(() =>
    Boolean(loadArchivioUndoSnapshot())
  );

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBookIndex, setSelectedBookIndex] = useState<number | 'ALL'>(
    'ALL'
  );
  const [selectedChapter, setSelectedChapter] = useState<number | 'ALL'>('ALL');
  const [verseQuery, setVerseQuery] = useState('');
  const [selectedTopic, setSelectedTopic] = useState<string | 'ALL'>('ALL');
  const [onlyWithVideo, setOnlyWithVideo] = useState(false);
  const [onlyWithNote, setOnlyWithNote] = useState(false);

  // Modal & Action states
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<ArchivioMediaCard | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ArchivioMediaCard | null>(
    null
  );
  const [copiedLinkId, setCopiedLinkId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const isFirstRenderRef = useRef(true);
  const lastAddSignalRef = useRef(externalOpenAddSignal);

  useEffect(() => {
    if (externalOpenAddSignal !== lastAddSignalRef.current) {
      lastAddSignalRef.current = externalOpenAddSignal;
      setEditingCard(null);
      setModalOpen(true);
    }
  }, [externalOpenAddSignal]);

  // Real-time autosave strictly to archivio_scritturale_media_v1
  useEffect(() => {
    const res = saveArchivioMediaCards(cards);
    if (!res.ok && res.error) {
      setStorageError(res.error);
      setSaveBadgeText('Errore archiviazione');
      return;
    }
    setStorageError(null);

    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      setSaveBadgeText('Salvato automaticamente');
      return;
    }

    setSaveBadgeText('Salvataggio...');
    const timer = window.setTimeout(() => {
      setSaveBadgeText('Salvato automaticamente');
    }, 180);
    return () => window.clearTimeout(timer);
  }, [cards]);

  const availableTopics = useMemo(() => {
    const map = new Map<
      string,
      ArchivioTopicTag & { count: number }
    >();
    for (const card of cards) {
      const seen = new Set<string>();
      for (const tag of card.topicTags) {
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
  }, [cards]);

  const activeBookSpec = useMemo(() => {
    if (selectedBookIndex === 'ALL') return null;
    return BIBLE_BOOK_BY_INDEX.get(selectedBookIndex) ?? null;
  }, [selectedBookIndex]);

  const matchedResults = useMemo(
    () =>
      searchAndFilterArchivioCards(cards, {
        bookIndex: selectedBookIndex,
        chapter: selectedChapter,
        verseQuery,
        topicTag: selectedTopic,
        onlyWithVideo,
        onlyWithNote,
        searchQuery,
      }),
    [
      cards,
      selectedBookIndex,
      selectedChapter,
      verseQuery,
      selectedTopic,
      onlyWithVideo,
      onlyWithNote,
      searchQuery,
    ]
  );

  const stats = useMemo(() => {
    let totalVideoLinks = 0;
    let cardsWithNotes = 0;
    const populatedBooks = new Set<number>();
    for (const c of cards) {
      populatedBooks.add(c.bookIndex);
      totalVideoLinks += c.videoLinks.length;
      if (c.personalNote.trim()) cardsWithNotes += 1;
    }
    return {
      totalCards: cards.length,
      totalVideoLinks,
      cardsWithNotes,
      topicCount: availableTopics.length,
      populatedBooks,
    };
  }, [cards, availableTopics.length]);

  const handleSaveCard = (saved: ArchivioMediaCard) => {
    setCards((prev) => {
      const exists = prev.some((c) => c.id === saved.id);
      const next = exists
        ? prev.map((c) => (c.id === saved.id ? saved : c))
        : [...prev, saved];
      return sortArchivioCardsCanonically(next);
    });
    setModalOpen(false);
    setEditingCard(null);
  };

  const handleInlineNoteChange = (cardId: string, note: string) => {
    const nowIso = new Date().toISOString();
    setCards((prev) =>
      prev.map((c) =>
        c.id === cardId ? { ...c, personalNote: note, updatedAt: nowIso } : c
      )
    );
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    setCards((prev) => prev.filter((c) => c.id !== deleteTarget.id));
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
      // Ignore clipboard failure cleanly
    }
  };

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      archive: 'Archivio Media & Note',
      version: 1,
      cards,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `archivio-media-note-${new Date()
      .toISOString()
      .slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (file: File) => {
    setImportError(null);
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result ?? ''));
        const validation = validateImportedArchivioJson(parsed);
        if (!validation.ok) {
          setImportError(validation.error);
          return;
        }
        saveArchivioUndoSnapshot(cards);
        setCanUndoImport(true);
        setCards(validation.cards);
      } catch {
        setImportError(
          'Impossibile leggere il file JSON selezionato per Archivio Media & Note.'
        );
      }
    };
    reader.onerror = () => {
      setImportError('Errore durante la lettura del file selezionato.');
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleUndoImport = () => {
    const snapshot = loadArchivioUndoSnapshot();
    if (!snapshot) return;
    setCards(sortArchivioCardsCanonically(snapshot));
    clearArchivioUndoSnapshot();
    setCanUndoImport(false);
    setImportError(null);
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedBookIndex('ALL');
    setSelectedChapter('ALL');
    setVerseQuery('');
    setSelectedTopic('ALL');
    setOnlyWithVideo(false);
    setOnlyWithNote(false);
  };

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    selectedBookIndex !== 'ALL' ||
    selectedChapter !== 'ALL' ||
    Boolean(verseQuery.trim()) ||
    selectedTopic !== 'ALL' ||
    onlyWithVideo ||
    onlyWithNote;

  const activeSelectionLabel = activeBookSpec
    ? formatCanonicalReference(
        activeBookSpec.name,
        selectedChapter === 'ALL' ? 1 : selectedChapter,
        verseQuery.trim() ? Math.max(1, Number(verseQuery.trim()) || 1) : 1
      )
    : 'Genesi 1:1 → Rivelazione 22:21';

  return (
    <div
      data-testid="archivio-media-view"
      className="min-h-[calc(100vh-110px)] bg-[#F8FAFC] text-[#0F172A] dark:bg-[#0B1120] dark:text-[#F8FAFC]"
    >
      <section
        aria-label="Archivio Media & Note da Genesi 1:1 a Rivelazione 22:21"
        className="mx-auto max-w-[1480px] space-y-4 px-3 py-4 sm:px-6 lg:px-8"
      >
        {/* Media-Library Header Card */}
        <div className="rounded-xl border border-[#E2E8F0] bg-gradient-to-br from-[#FFFFFF] via-[#F8FAFC] to-[#F1F5F9] p-4 shadow-xs dark:border-[#1E293B] dark:from-[#111827] dark:via-[#0F172A] dark:to-[#1E293B]">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#0F766E]/30 bg-[#0F766E]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#0F766E] dark:border-[#14B8A6]/35 dark:bg-[#14B8A6]/15 dark:text-[#2DD4BF]">
                  <BookmarkCheck className="h-3 w-3" aria-hidden="true" />
                  <span>Archivio Multimediale Scritturale</span>
                </span>
                <span
                  role="status"
                  aria-live="polite"
                  data-testid="archivio-autosave-status"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#14B8A6]/30 bg-[#14B8A6]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#0F766E] dark:border-[#14B8A6]/35 dark:text-[#5EEAD4]"
                >
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full bg-[#14B8A6] ${
                      saveBadgeText.includes('Salvataggio')
                        ? 'animate-pulse'
                        : ''
                    }`}
                  />
                  <span>{saveBadgeText}</span>
                </span>
              </div>

              <h1 className="mt-1.5 font-serif text-xl sm:text-2xl font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                Archivio Media &amp; Note{' '}
                <span className="font-mono text-sm sm:text-base font-semibold text-[#0F766E] dark:text-[#14B8A6]">
                  (Genesi 1:1 → Rivelazione 22:21)
                </span>
              </h1>
              <p className="mt-0.5 text-xs text-[#475569] dark:text-[#94A3B8]">
                Catalogo indipendente per versetto con note personali, link video, argomenti colorati e ricerca istantanea anche all’interno degli URL.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <dl className="flex items-center gap-3 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-1.5 text-xs shadow-2xs dark:border-[#334155] dark:bg-[#1E293B]">
                <div>
                  <dt className="text-[10px] text-[#64748B] dark:text-[#94A3B8]">
                    Schede
                  </dt>
                  <dd
                    data-testid="archivio-cards-count"
                    className="font-mono font-bold tabular-nums text-[#0F766E] dark:text-[#14B8A6]"
                  >
                    {stats.totalCards}
                  </dd>
                </div>
                <div className="border-l border-[#E2E8F0] pl-3 dark:border-[#334155]">
                  <dt className="text-[10px] text-[#64748B] dark:text-[#94A3B8]">
                    Link Video
                  </dt>
                  <dd
                    data-testid="archivio-videos-count"
                    className="font-mono font-bold tabular-nums text-[#D97706] dark:text-[#F59E0B]"
                  >
                    {stats.totalVideoLinks}
                  </dd>
                </div>
                <div className="border-l border-[#E2E8F0] pl-3 dark:border-[#334155]">
                  <dt className="text-[10px] text-[#64748B] dark:text-[#94A3B8]">
                    Argomenti
                  </dt>
                  <dd className="font-mono font-bold tabular-nums text-[#4F46E5] dark:text-[#818CF8]">
                    {stats.topicCount}
                  </dd>
                </div>
              </dl>

              <button
                type="button"
                onClick={() => {
                  setEditingCard(null);
                  setModalOpen(true);
                }}
                data-testid="archivio-add-btn"
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#0F766E] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition-all duration-200 hover:scale-[1.02] hover:bg-[#0D5F59] active:scale-[0.98] dark:bg-[#14B8A6] dark:text-[#0B1120] dark:hover:bg-[#2DD4BF] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Nuova Scheda</span>
              </button>

              <button
                type="button"
                onClick={handleExportJson}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-2.5 py-1.5 text-xs font-medium text-[#0F172A] transition-all duration-200 hover:bg-[#F1F5F9] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC] dark:hover:bg-[#334155] cursor-pointer"
                title="Esporta JSON solo di Archivio Media & Note"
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
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-2.5 py-1.5 text-xs font-medium text-[#0F172A] transition-all duration-200 hover:bg-[#F1F5F9] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC] dark:hover:bg-[#334155] cursor-pointer"
                title="Importa JSON solo in Archivio Media & Note"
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
                aria-label="Importa JSON Archivio Media & Note"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    handleImportJson(file);
                    e.target.value = '';
                  }
                }}
              />
            </div>
          </div>
        </div>

        {/* Alerts & Undo Import */}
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
              aria-label="Chiudi errore importazione"
              className="rounded p-1 hover:bg-black/10 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        {canUndoImport && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#0F766E]/30 bg-[#0F766E]/10 px-4 py-2 text-xs text-[#0F766E] dark:border-[#14B8A6]/35 dark:bg-[#14B8A6]/15 dark:text-[#5EEAD4]">
            <span>
              Importazione completata. Puoi annullarla e ripristinare lo snapshot precedente.
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleUndoImport}
                className="inline-flex items-center gap-1 rounded-md bg-[#0F766E] px-2.5 py-1 font-semibold text-white hover:bg-[#0D5F59] dark:bg-[#14B8A6] dark:text-[#0B1120] cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>Annulla ultima importazione</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  clearArchivioUndoSnapshot();
                  setCanUndoImport(false);
                }}
                className="rounded px-2 py-1 hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
              >
                Mantieni
              </button>
            </div>
          </div>
        )}

        {/* General Search & Filters Panel */}
        <div className="space-y-3 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-3.5 sm:p-4 shadow-2xs dark:border-[#1E293B] dark:bg-[#1E293B]">
          {/* Row 1: General Search + Book + Chapter + Verse */}
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-12">
            <div className="relative md:col-span-6">
              <label htmlFor="archivio-general-search" className="sr-only">
                Ricerca generale per versetto, parola nei link o campi scheda
              </label>
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0F766E] dark:text-[#14B8A6]"
                aria-hidden="true"
              />
              <input
                id="archivio-general-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cerca versetto (es. Gv 3:16, Apocalisse 22:21) o parola anche dentro i link video..."
                className="w-full min-h-[40px] rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] py-1.5 pl-9 pr-8 text-xs sm:text-sm text-[#0F172A] placeholder:text-[#64748B] focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#14B8A6]/25 dark:border-[#334155] dark:bg-[#111827] dark:text-[#F8FAFC] dark:placeholder:text-[#64748B] dark:focus:border-[#14B8A6]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Cancella ricerca"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-[#64748B] hover:bg-[#E2E8F0] dark:hover:bg-[#334155] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="md:col-span-3">
              <label htmlFor="archivio-book-filter" className="sr-only">
                Filtra per Libro
              </label>
              <select
                id="archivio-book-filter"
                value={selectedBookIndex}
                onChange={(e) => {
                  const val = e.target.value;
                  setSelectedBookIndex(val === 'ALL' ? 'ALL' : Number(val));
                  setSelectedChapter('ALL');
                }}
                className="w-full min-h-[40px] rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-1.5 text-xs sm:text-sm text-[#0F172A] focus:border-[#0F766E] focus:outline-none dark:border-[#334155] dark:bg-[#111827] dark:text-[#F8FAFC]"
              >
                <option value="ALL">Tutti i 66 libri</option>
                {BIBLE_CANON_BOOKS.map((book) => (
                  <option key={book.index} value={book.index}>
                    {book.index}. {book.name}
                    {stats.populatedBooks.has(book.index) ? ' ●' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2 md:col-span-3">
              <div>
                <label htmlFor="archivio-chapter-filter" className="sr-only">
                  Capitolo
                </label>
                <select
                  id="archivio-chapter-filter"
                  disabled={!activeBookSpec}
                  value={selectedChapter}
                  onChange={(e) => {
                    const val = e.target.value;
                    setSelectedChapter(val === 'ALL' ? 'ALL' : Number(val));
                  }}
                  className="w-full min-h-[40px] rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-1.5 font-mono text-xs sm:text-sm text-[#0F172A] disabled:opacity-50 focus:border-[#0F766E] focus:outline-none dark:border-[#334155] dark:bg-[#111827] dark:text-[#F8FAFC]"
                >
                  <option value="ALL">
                    {activeBookSpec
                      ? `Cap. (1–${activeBookSpec.chapters})`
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
                <label htmlFor="archivio-verse-filter" className="sr-only">
                  Versetto
                </label>
                <input
                  id="archivio-verse-filter"
                  type="number"
                  min={1}
                  max={999}
                  value={verseQuery}
                  onChange={(e) => setVerseQuery(e.target.value)}
                  placeholder="Versetto"
                  className="w-full min-h-[40px] rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-1.5 font-mono text-xs sm:text-sm text-[#0F172A] focus:border-[#0F766E] focus:outline-none dark:border-[#334155] dark:bg-[#111827] dark:text-[#F8FAFC]"
                />
              </div>
            </div>
          </div>

          {/* Row 2: Quick Filter Toggles & Animated Topic Tags */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] pt-2.5 dark:border-[#334155]">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                <Filter className="h-3 w-3" aria-hidden="true" />
                <span>Filtri:</span>
              </span>

              <button
                type="button"
                onClick={() => setOnlyWithVideo((v) => !v)}
                aria-pressed={onlyWithVideo}
                className={`inline-flex min-h-[30px] items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-all duration-200 hover:scale-[1.03] active:scale-[0.98] cursor-pointer ${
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
                onClick={() => setOnlyWithNote((v) => !v)}
                aria-pressed={onlyWithNote}
                className={`inline-flex min-h-[30px] items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-all duration-200 hover:scale-[1.03] active:scale-[0.98] cursor-pointer ${
                  onlyWithNote
                    ? 'border-[#0F766E] bg-[#0F766E]/12 text-[#0F766E] shadow-xs dark:border-[#14B8A6] dark:bg-[#14B8A6]/20 dark:text-[#5EEAD4]'
                    : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:bg-[#F1F5F9] dark:border-[#334155] dark:bg-[#111827] dark:text-[#CBD5E1]'
                }`}
              >
                <NotebookPen className="h-3 w-3" aria-hidden="true" />
                <span>Solo con note</span>
              </button>

              {availableTopics.length > 0 && (
                <>
                  <span className="mx-1 text-[#CBD5E1] dark:text-[#475569]">
                    |
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedTopic('ALL')}
                    aria-pressed={selectedTopic === 'ALL'}
                    className={`min-h-[28px] rounded-full px-2.5 py-0.5 text-xs font-medium transition-all duration-200 cursor-pointer ${
                      selectedTopic === 'ALL'
                        ? 'bg-[#4F46E5] text-white shadow-xs'
                        : 'border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] dark:border-[#334155] dark:bg-[#111827] dark:text-[#CBD5E1]'
                    }`}
                  >
                    Tutti gli argomenti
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
                        className={`animate-tag-pop inline-flex min-h-[28px] items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-all duration-200 hover:scale-[1.03] active:scale-[0.98] cursor-pointer ${
                          active
                            ? 'border-[#4F46E5] bg-[#4F46E5]/15 text-[#3730A3] shadow-xs ring-2 ring-[#4F46E5]/20 dark:border-[#818CF8] dark:bg-[#4F46E5]/25 dark:text-[#C7D2FE]'
                            : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#334155] hover:border-[#4F46E5]/50 dark:border-[#334155] dark:bg-[#111827] dark:text-[#CBD5E1]'
                        }`}
                      >
                        <span
                          className={`h-2 w-2 rounded-full ${
                            active ? 'animate-pulse' : ''
                          }`}
                          style={{ backgroundColor: topic.color }}
                          aria-hidden="true"
                        />
                        <span>{topic.label}</span>
                        <span className="font-mono text-[10px] opacity-70">
                          {topic.count}
                        </span>
                      </button>
                    );
                  })}
                </>
              )}
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="inline-flex min-h-[30px] items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-[#0F766E] hover:underline dark:text-[#14B8A6] cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>Azzera filtri</span>
              </button>
            )}
          </div>
        </div>

        {/* Cards List or Empty State */}
        {matchedResults.length === 0 ? (
          <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-8 text-center shadow-2xs dark:border-[#1E293B] dark:bg-[#1E293B]">
            <Sparkles
              className="mx-auto h-7 w-7 text-[#0F766E] dark:text-[#14B8A6]"
              aria-hidden="true"
            />
            <h2 className="mt-2.5 font-serif text-xl font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              {cards.length === 0
                ? `Archivio pronto per ${activeSelectionLabel}`
                : 'Nessuna scheda corrisponde ai criteri cercati'}
            </h2>
            <p className="mx-auto mt-1.5 max-w-lg text-xs sm:text-sm text-[#475569] dark:text-[#94A3B8]">
              {cards.length === 0
                ? 'Crea la tua prima scheda da Genesi 1:1 a Rivelazione 22:21 con link video, argomenti colorati, riferimenti dalla fonte e una nota personale sempre salvata.'
                : 'Prova a cambiare la parola cercata, il libro biblico, l’argomento o i filtri video/note.'}
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setEditingCard(null);
                  setModalOpen(true);
                }}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#0F766E] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#0D5F59] dark:bg-[#14B8A6] dark:text-[#0B1120] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {activeBookSpec
                    ? `Crea scheda per ${activeSelectionLabel}`
                    : 'Crea prima scheda'}
                </span>
              </button>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] px-4 py-1.5 text-xs font-medium text-[#0F172A] hover:bg-[#F1F5F9] dark:border-[#334155] dark:text-[#F8FAFC] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Mostra tutte le schede</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-3" data-testid="archivio-cards-list">
            {matchedResults.map(({ card, matchedLinkIds }) => {
              const bookSpec = BIBLE_BOOK_BY_INDEX.get(card.bookIndex);
              const qTrimmed = searchQuery.trim();

              return (
                <article
                  key={card.id}
                  data-testid={`archivio-card-${card.id}`}
                  className="animate-fade-slide-up rounded-xl border border-l-4 border-[#E2E8F0] border-l-[#0F766E] bg-[#FFFFFF] p-4 shadow-xs transition-all duration-200 hover:shadow-md dark:border-[#334155] dark:border-l-[#14B8A6] dark:bg-[#1E293B]"
                >
                  {/* Card Header */}
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center rounded-full bg-[#0F766E] px-3 py-0.5 font-mono text-xs font-bold text-white dark:bg-[#14B8A6] dark:text-[#0B1120]">
                          <HighlightMatch
                            text={card.referenceLabel}
                            query={qTrimmed}
                          />
                        </span>
                        {bookSpec && (
                          <span className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
                            {bookSpec.testament} · Cap. {card.chapter}/
                            {bookSpec.chapters}
                          </span>
                        )}
                        {card.fullDate && (
                          <span className="rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#334155] dark:border-[#334155] dark:bg-[#111827] dark:text-[#CBD5E1]">
                            <HighlightMatch
                              text={card.fullDate}
                              query={qTrimmed}
                            />
                          </span>
                        )}
                        {card.duration && (
                          <span className="font-mono text-[11px] text-[#D97706] dark:text-[#F59E0B]">
                            ⏱ {card.duration}
                          </span>
                        )}
                      </div>

                      {card.title && (
                        <h2 className="mt-2 font-serif text-lg sm:text-xl font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                          <HighlightMatch text={card.title} query={qTrimmed} />
                        </h2>
                      )}

                      {/* Topic Tags */}
                      {card.topicTags.length > 0 && (
                        <div className="mt-2 flex flex-wrap items-center gap-1.5">
                          {card.topicTags.map((tag) => {
                            const active = selectedTopic === tag.label;
                            return (
                              <button
                                key={tag.id}
                                type="button"
                                onClick={() =>
                                  setSelectedTopic(active ? 'ALL' : tag.label)
                                }
                                className={`animate-tag-pop inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition-all duration-200 hover:scale-[1.04] active:scale-[0.97] cursor-pointer ${
                                  active
                                    ? 'border-[#4F46E5] bg-[#4F46E5]/15 text-[#3730A3] ring-2 ring-[#4F46E5]/25 dark:border-[#818CF8] dark:bg-[#4F46E5]/30 dark:text-[#C7D2FE]'
                                    : 'border-[#4F46E5]/25 bg-[#4F46E5]/8 text-[#3730A3] hover:bg-[#4F46E5]/15 dark:border-[#818CF8]/35 dark:bg-[#4F46E5]/20 dark:text-[#C7D2FE]'
                                }`}
                              >
                                <span
                                  className={`h-2 w-2 rounded-full ${
                                    active ? 'animate-pulse' : ''
                                  }`}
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
                          setEditingCard(card);
                          setModalOpen(true);
                        }}
                        aria-label={`Modifica scheda ${card.referenceLabel}`}
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-xs font-medium text-[#0F172A] hover:bg-[#F1F5F9] dark:border-[#334155] dark:bg-[#111827] dark:text-[#F8FAFC] dark:hover:bg-[#334155] cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Modifica</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(card)}
                        aria-label={`Elimina scheda ${card.referenceLabel}`}
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-[#DC2626] hover:bg-[#DC2626]/10 dark:text-[#F87171] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {/* Optional Metadata Details (only rendered when filled) */}
                  {(card.mainTheme ||
                    card.keywords ||
                    card.publicationRef ||
                    card.speaker ||
                    card.linkedVerses) && (
                    <div className="mt-3 grid grid-cols-1 gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs dark:border-[#334155] dark:bg-[#111827] sm:grid-cols-2 lg:grid-cols-3">
                      {card.mainTheme && (
                        <div>
                          <span className="font-semibold text-[#475569] dark:text-[#94A3B8]">
                            Tema principale:{' '}
                          </span>
                          <span className="text-[#0F172A] dark:text-[#F8FAFC]">
                            <HighlightMatch
                              text={card.mainTheme}
                              query={qTrimmed}
                            />
                          </span>
                        </div>
                      )}
                      {card.keywords && (
                        <div>
                          <span className="font-semibold text-[#475569] dark:text-[#94A3B8]">
                            Parole chiave:{' '}
                          </span>
                          <span className="text-[#0F172A] dark:text-[#F8FAFC]">
                            <HighlightMatch
                              text={card.keywords}
                              query={qTrimmed}
                            />
                          </span>
                        </div>
                      )}
                      {card.publicationRef && (
                        <div>
                          <span className="font-semibold text-[#475569] dark:text-[#94A3B8]">
                            Pubblicazione e rif.:{' '}
                          </span>
                          <span className="text-[#0F172A] dark:text-[#F8FAFC]">
                            <HighlightMatch
                              text={card.publicationRef}
                              query={qTrimmed}
                            />
                          </span>
                        </div>
                      )}
                      {card.speaker && (
                        <div>
                          <span className="font-semibold text-[#475569] dark:text-[#94A3B8]">
                            Oratore / Presentatore:{' '}
                          </span>
                          <span className="text-[#0F172A] dark:text-[#F8FAFC]">
                            <HighlightMatch
                              text={card.speaker}
                              query={qTrimmed}
                            />
                          </span>
                        </div>
                      )}
                      {card.linkedVerses && (
                        <div className="sm:col-span-2">
                          <span className="font-semibold text-[#475569] dark:text-[#94A3B8]">
                            Versetti collegati:{' '}
                          </span>
                          <span className="font-medium text-[#0F766E] dark:text-[#5EEAD4]">
                            <HighlightMatch
                              text={card.linkedVerses}
                              query={qTrimmed}
                            />
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Video Links with Match Highlighting */}
                  {card.videoLinks.length > 0 && (
                    <div className="mt-3 space-y-2">
                      {card.videoLinks.map((link) => {
                        const isLinkMatched = matchedLinkIds.has(link.id);
                        const isCopied = copiedLinkId === link.id;
                        return (
                          <div
                            key={link.id}
                            data-testid={`archivio-link-${link.id}`}
                            data-search-matched={
                              isLinkMatched ? 'true' : 'false'
                            }
                            className={`flex flex-col justify-between gap-2 rounded-lg border p-2.5 transition-all duration-200 sm:flex-row sm:items-center ${
                              isLinkMatched
                                ? 'border-[#14B8A6] bg-[#14B8A6]/10 ring-2 ring-[#14B8A6]/25 dark:border-[#14B8A6] dark:bg-[#14B8A6]/15'
                                : 'border-[#E2E8F0] bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#111827]'
                            }`}
                          >
                            <div className="min-w-0 flex-1 space-y-0.5">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="inline-flex items-center gap-1 rounded-full border border-[#D97706]/35 bg-[#D97706]/12 px-2 py-0.5 text-[10px] font-semibold text-[#B45309] dark:border-[#F59E0B]/40 dark:bg-[#F59E0B]/15 dark:text-[#FCD34D]">
                                  <Film className="h-3 w-3" aria-hidden="true" />
                                  <span>Link Video</span>
                                </span>
                                {link.label && (
                                  <span className="text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                                    <HighlightMatch
                                      text={link.label}
                                      query={qTrimmed}
                                    />
                                  </span>
                                )}
                                {isLinkMatched && (
                                  <span className="rounded-full bg-[#0F766E] px-2 py-0.5 text-[10px] font-semibold text-white dark:bg-[#14B8A6] dark:text-[#0B1120]">
                                    Corrispondenza nel link
                                  </span>
                                )}
                              </div>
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
                                className="inline-flex min-h-[32px] items-center gap-1 rounded-md border border-[#E2E8F0] bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium text-[#0F172A] hover:bg-[#F1F5F9] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC] cursor-pointer"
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
                                className="inline-flex min-h-[32px] items-center gap-1 rounded-md bg-[#0F766E] px-3 py-1 text-xs font-semibold text-white hover:bg-[#0D5F59] dark:bg-[#14B8A6] dark:text-[#0B1120] transition-colors"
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
                      htmlFor={`archivio-inline-note-${card.id}`}
                      className="flex items-center gap-1.5 text-[11px] font-semibold text-[#0F766E] dark:text-[#14B8A6]"
                    >
                      <FileText className="h-3 w-3" aria-hidden="true" />
                      <span>La tua nota personale</span>
                    </label>
                    <textarea
                      id={`archivio-inline-note-${card.id}`}
                      rows={2}
                      value={card.personalNote}
                      onChange={(e) =>
                        handleInlineNoteChange(card.id, e.target.value)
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

        <ArchivioMediaModal
          isOpen={modalOpen}
          editingCard={editingCard}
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
            verseQuery.trim()
              ? Math.max(1, Number(verseQuery.trim()) || 1)
              : 1
          }
          onSave={handleSaveCard}
          onClose={() => {
            setModalOpen(false);
            setEditingCard(null);
          }}
        />

        <ConfirmDialog
          isOpen={Boolean(deleteTarget)}
          title="Eliminare questa scheda da Archivio Media & Note?"
          message={
            deleteTarget
              ? `Stai per rimuovere la scheda "${deleteTarget.referenceLabel}" da Archivio Media & Note. La Cronologia Biblica non verrà modificata.`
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
