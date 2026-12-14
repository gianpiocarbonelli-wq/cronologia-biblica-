import { useEffect, useState, type FormEvent } from 'react';
import { Link2, Plus, Tag, Trash2, X } from 'lucide-react';
import {
  BIBLE_BOOK_BY_INDEX,
  BIBLE_CANON_BOOKS,
  formatCanonicalReference,
} from '../data/bibleCanon';
import type {
  BibbiaMediaEntry,
  BibbiaMediaLinkItem,
  BibbiaMediaLinkType,
  BibbiaTopicTag,
} from '../types/bibbiaMedia';
import {
  BIBBIA_TOPIC_PRESET_COLORS,
  isValidMediaUrl,
  normalizeBibbiaMediaEntry,
} from '../utils/bibbiaMediaStorage';

interface BibbiaMediaModalProps {
  isOpen: boolean;
  editingEntry: BibbiaMediaEntry | null;
  existingTopics: BibbiaTopicTag[];
  defaultBookIndex?: number;
  defaultChapter?: number;
  defaultVerseStart?: number;
  onSave: (entry: BibbiaMediaEntry) => void;
  onClose: () => void;
}

function createEmptyLink(
  defaultType: BibbiaMediaLinkType = 'adorazione_mattutina'
): BibbiaMediaLinkItem {
  return {
    id: `bm-link-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    type: defaultType,
    url: '',
    sourceDate: '',
    title: '',
    mainTheme: '',
    keywords: '',
    publicationRef: '',
    duration: '',
    speaker: '',
  };
}

export function BibbiaMediaModal({
  isOpen,
  editingEntry,
  existingTopics,
  defaultBookIndex = 1,
  defaultChapter = 1,
  defaultVerseStart = 1,
  onSave,
  onClose,
}: BibbiaMediaModalProps) {
  const [bookIndex, setBookIndex] = useState<number>(1);
  const [chapter, setChapter] = useState<number>(1);
  const [verseStart, setVerseStart] = useState<number>(1);
  const [verseEnd, setVerseEnd] = useState<string>('');

  const [entryTitle, setEntryTitle] = useState('');
  const [sourceDate, setSourceDate] = useState('');
  const [publicationRef, setPublicationRef] = useState('');
  const [duration, setDuration] = useState('');
  const [speaker, setSpeaker] = useState('');
  const [linkedVerses, setLinkedVerses] = useState('');
  const [mainTheme, setMainTheme] = useState('');
  const [keywords, setKeywords] = useState('');
  const [personalNotes, setPersonalNotes] = useState('');

  const [topicTags, setTopicTags] = useState<BibbiaTopicTag[]>([]);
  const [newTagLabel, setNewTagLabel] = useState('');
  const [newTagColor, setNewTagColor] = useState(
    BIBBIA_TOPIC_PRESET_COLORS[0].hex
  );

  const [links, setLinks] = useState<BibbiaMediaLinkItem[]>([createEmptyLink()]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    setNewTagLabel('');

    if (editingEntry) {
      setBookIndex(editingEntry.bookIndex);
      setChapter(editingEntry.chapter);
      setVerseStart(editingEntry.verseStart);
      setVerseEnd(
        editingEntry.verseEnd != null ? String(editingEntry.verseEnd) : ''
      );
      setEntryTitle(editingEntry.entryTitle ?? '');
      setSourceDate(editingEntry.sourceDate ?? '');
      setPublicationRef(editingEntry.publicationRef ?? '');
      setDuration(editingEntry.duration ?? '');
      setSpeaker(editingEntry.speaker ?? '');
      setLinkedVerses(editingEntry.linkedVerses ?? '');
      setMainTheme(editingEntry.mainTheme ?? '');
      setKeywords(editingEntry.keywords ?? '');
      setPersonalNotes(editingEntry.personalNotes ?? '');
      setTopicTags(editingEntry.topicTags ?? []);
      setLinks(
        editingEntry.links.length > 0
          ? editingEntry.links.map((l) => ({
              ...l,
              sourceDate: l.sourceDate ?? '',
              title: l.title ?? '',
              mainTheme: l.mainTheme ?? '',
              keywords: l.keywords ?? '',
              publicationRef: l.publicationRef ?? '',
              duration: l.duration ?? '',
              speaker: l.speaker ?? '',
            }))
          : []
      );
    } else {
      const safeBook =
        BIBLE_BOOK_BY_INDEX.get(defaultBookIndex) ?? BIBLE_CANON_BOOKS[0];
      setBookIndex(safeBook.index);
      setChapter(Math.max(1, Math.min(safeBook.chapters, defaultChapter)));
      setVerseStart(Math.max(1, defaultVerseStart));
      setVerseEnd('');
      setEntryTitle('');
      setSourceDate('');
      setPublicationRef('');
      setDuration('');
      setSpeaker('');
      setLinkedVerses('');
      setMainTheme('');
      setKeywords('');
      setPersonalNotes('');
      setTopicTags([]);
      setLinks([createEmptyLink()]);
    }
  }, [isOpen, editingEntry, defaultBookIndex, defaultChapter, defaultVerseStart]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const selectedBook =
    BIBLE_BOOK_BY_INDEX.get(bookIndex) ?? BIBLE_CANON_BOOKS[0];

  const handleBookChange = (nextIndex: number) => {
    const nextBook =
      BIBLE_BOOK_BY_INDEX.get(nextIndex) ?? BIBLE_CANON_BOOKS[0];
    setBookIndex(nextBook.index);
    setChapter((prev) => Math.max(1, Math.min(nextBook.chapters, prev)));
  };

  const handleUpdateLink = (
    linkId: string,
    patch: Partial<BibbiaMediaLinkItem>
  ) => {
    setLinks((prev) =>
      prev.map((item) => (item.id === linkId ? { ...item, ...patch } : item))
    );
  };

  const handleAddLinkRow = () => {
    setLinks((prev) => [...prev, createEmptyLink('link')]);
  };

  const handleRemoveLinkRow = (linkId: string) => {
    setLinks((prev) => prev.filter((l) => l.id !== linkId));
  };

  const handleAddTopicTag = (labelInput?: string, colorInput?: string) => {
    const label = (labelInput ?? newTagLabel).trim();
    if (!label) return;
    if (topicTags.some((t) => t.label.toLowerCase() === label.toLowerCase())) {
      setNewTagLabel('');
      return;
    }
    setTopicTags((prev) => [
      ...prev,
      {
        id: `bm-tag-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        label,
        color: colorInput ?? newTagColor,
      },
    ]);
    if (!labelInput) setNewTagLabel('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (
      !Number.isFinite(chapter) ||
      chapter < 1 ||
      chapter > selectedBook.chapters
    ) {
      setError(
        `Inserisci un capitolo valido per ${selectedBook.name} (1 – ${selectedBook.chapters}).`
      );
      return;
    }

    if (!Number.isFinite(verseStart) || verseStart < 1) {
      setError('Inserisci un numero di versetto iniziale valido (almeno 1).');
      return;
    }

    const parsedEnd = verseEnd.trim() ? Number(verseEnd.trim()) : undefined;
    if (
      parsedEnd !== undefined &&
      (!Number.isFinite(parsedEnd) || parsedEnd < verseStart)
    ) {
      setError(
        'Il versetto finale deve essere maggiore o uguale al versetto iniziale.'
      );
      return;
    }

    const nonEmptyLinks = links.filter((l) => l.url.trim().length > 0);
    for (let i = 0; i < nonEmptyLinks.length; i++) {
      if (!isValidMediaUrl(nonEmptyLinks[i].url)) {
        setError(
          `Link #${i + 1}: inserisci un URL valido che inizi con http:// o https://.`
        );
        return;
      }
    }

    const hasContent =
      nonEmptyLinks.length > 0 ||
      topicTags.length > 0 ||
      Boolean(
        entryTitle.trim() ||
          sourceDate.trim() ||
          publicationRef.trim() ||
          duration.trim() ||
          speaker.trim() ||
          linkedVerses.trim() ||
          mainTheme.trim() ||
          keywords.trim() ||
          personalNotes.trim()
      );

    if (!hasContent) {
      setError(
        'Inserisci almeno un link media, un argomento, un campo scheda o una nota personale.'
      );
      return;
    }

    const nowIso = new Date().toISOString();
    const normalized = normalizeBibbiaMediaEntry({
      id: editingEntry?.id ?? `bm-entry-${Date.now()}`,
      bookIndex: selectedBook.index,
      bookName: selectedBook.name,
      chapter,
      verseStart,
      verseEnd: parsedEnd,
      referenceLabel: formatCanonicalReference(
        selectedBook.name,
        chapter,
        verseStart,
        parsedEnd
      ),
      entryTitle,
      sourceDate,
      publicationRef,
      duration,
      speaker,
      topicTags,
      linkedVerses,
      mainTheme,
      keywords,
      personalNotes,
      links: nonEmptyLinks,
      createdAt: editingEntry?.createdAt ?? nowIso,
      updatedAt: nowIso,
    });

    onSave(normalized);
  };

  const hebrewBooks = BIBLE_CANON_BOOKS.filter(
    (b) => b.testament === 'Ebraiche'
  );
  const greekBooks = BIBLE_CANON_BOOKS.filter((b) => b.testament === 'Greche');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1120]/60 p-3 sm:p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bibbia-media-modal-title"
    >
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] shadow-2xl dark:border-[#334155] dark:bg-[#1E293B]">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F1F5F9] px-4 py-3 sm:px-5 dark:border-[#334155] dark:bg-[#111827]">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0F766E] dark:text-[#14B8A6]">
              Biblioteca Canonica · Bibbia Media
            </p>
            <h2
              id="bibbia-media-modal-title"
              className="font-serif text-lg sm:text-xl font-semibold text-[#0F172A] dark:text-[#F8FAFC]"
            >
              {editingEntry
                ? `Modifica scheda ${editingEntry.referenceLabel}`
                : 'Nuova Scheda / Risorsa Bibbia Media'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi finestra Bibbia Media"
            className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-md text-[#475569] hover:bg-[#E2E8F0] dark:text-[#94A3B8] dark:hover:bg-[#334155] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto bg-[#F8FAFC] p-4 sm:p-5 space-y-4 dark:bg-[#0B1120]"
        >
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-[#DC2626]/30 bg-[#DC2626]/10 px-3.5 py-2.5 text-xs font-medium text-[#B91C1C] dark:border-[#F87171]/40 dark:bg-[#EF4444]/15 dark:text-[#FCA5A5]"
            >
              {error}
            </div>
          )}

          {/* 1. Canonical Reference Selector */}
          <div className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] p-3.5 dark:border-[#334155] dark:bg-[#1E293B]">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#475569] dark:text-[#94A3B8]">
                Riferimento Canonico (Genesi 1:1 → Rivelazione 22:21)
              </span>
              <span className="rounded-full bg-[#0F766E] px-3 py-0.5 font-mono text-xs font-bold text-white dark:bg-[#14B8A6] dark:text-[#0B1120]">
                {formatCanonicalReference(
                  selectedBook.name,
                  chapter,
                  verseStart,
                  verseEnd.trim() ? Number(verseEnd.trim()) : undefined
                )}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
              <div className="sm:col-span-2">
                <label
                  htmlFor="bm-book"
                  className="block text-xs font-medium text-[#334155] dark:text-[#CBD5E1]"
                >
                  Libro (1 – 66)
                </label>
                <select
                  id="bm-book"
                  value={bookIndex}
                  onChange={(e) => handleBookChange(Number(e.target.value))}
                  className="mt-1 w-full min-h-[38px] rounded-md border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-1.5 text-sm text-[#0F172A] focus:border-[#0F766E] focus:outline-none dark:border-[#334155] dark:bg-[#111827] dark:text-[#F8FAFC]"
                >
                  <optgroup label="Scritture Ebraico-Aramaiche (39)">
                    {hebrewBooks.map((b) => (
                      <option key={b.index} value={b.index}>
                        {b.index}. {b.name} ({b.chapters} cap.)
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Scritture Greche Cristiane (27)">
                    {greekBooks.map((b) => (
                      <option key={b.index} value={b.index}>
                        {b.index}. {b.name} ({b.chapters} cap.)
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>

              <div>
                <label
                  htmlFor="bm-chapter"
                  className="block text-xs font-medium text-[#334155] dark:text-[#CBD5E1]"
                >
                  Capitolo (1–{selectedBook.chapters})
                </label>
                <select
                  id="bm-chapter"
                  value={chapter}
                  onChange={(e) => setChapter(Number(e.target.value))}
                  className="mt-1 w-full min-h-[38px] rounded-md border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-1.5 text-sm font-mono text-[#0F172A] focus:border-[#0F766E] focus:outline-none dark:border-[#334155] dark:bg-[#111827] dark:text-[#F8FAFC]"
                >
                  {Array.from(
                    { length: selectedBook.chapters },
                    (_, i) => i + 1
                  ).map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label
                    htmlFor="bm-verse-start"
                    className="block text-xs font-medium text-[#334155] dark:text-[#CBD5E1]"
                  >
                    Versetto
                  </label>
                  <input
                    id="bm-verse-start"
                    type="number"
                    min={1}
                    max={999}
                    value={verseStart}
                    onChange={(e) =>
                      setVerseStart(Math.max(1, Number(e.target.value) || 1))
                    }
                    className="mt-1 w-full min-h-[38px] rounded-md border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-1.5 text-sm font-mono text-[#0F172A] focus:border-[#0F766E] focus:outline-none dark:border-[#334155] dark:bg-[#111827] dark:text-[#F8FAFC]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="bm-verse-end"
                    className="block text-xs font-medium text-[#334155] dark:text-[#CBD5E1]"
                  >
                    A (opz.)
                  </label>
                  <input
                    id="bm-verse-end"
                    type="number"
                    min={verseStart}
                    max={999}
                    placeholder="—"
                    value={verseEnd}
                    onChange={(e) => setVerseEnd(e.target.value)}
                    className="mt-1 w-full min-h-[38px] rounded-md border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-1.5 text-sm font-mono text-[#0F172A] focus:border-[#0F766E] focus:outline-none dark:border-[#334155] dark:bg-[#111827] dark:text-[#F8FAFC]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 2. Topic Tags */}
          <div className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] p-3.5 space-y-2.5 dark:border-[#334155] dark:bg-[#1E293B]">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#4F46E5] dark:text-[#818CF8]">
              <Tag className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Etichette per Argomento</span>
            </div>

            {topicTags.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                {topicTags.map((tag) => (
                  <span
                    key={tag.id}
                    className="animate-tag-pop inline-flex items-center gap-1.5 rounded-full border border-[#4F46E5]/30 bg-[#4F46E5]/10 px-2.5 py-0.5 text-xs font-medium text-[#3730A3] dark:border-[#818CF8]/40 dark:bg-[#4F46E5]/20 dark:text-[#C7D2FE]"
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: tag.color }}
                      aria-hidden="true"
                    />
                    <span>{tag.label}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setTopicTags((prev) =>
                          prev.filter((t) => t.id !== tag.id)
                        )
                      }
                      aria-label={`Rimuovi argomento ${tag.label}`}
                      className="ml-0.5 rounded-full p-0.5 hover:bg-black/10 cursor-pointer"
                    >
                      <X className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={newTagLabel}
                onChange={(e) => setNewTagLabel(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddTopicTag();
                  }
                }}
                placeholder="Nuovo argomento (es. Riscatto, Creazione, Regno)..."
                className="min-w-[200px] flex-1 min-h-[34px] rounded-md border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-1 text-xs text-[#0F172A] focus:border-[#4F46E5] focus:outline-none dark:border-[#334155] dark:bg-[#111827] dark:text-[#F8FAFC]"
              />
              <div className="flex items-center gap-1">
                {BIBBIA_TOPIC_PRESET_COLORS.map((preset) => (
                  <button
                    key={preset.hex}
                    type="button"
                    onClick={() => setNewTagColor(preset.hex)}
                    title={preset.label}
                    aria-label={`Colore ${preset.label}`}
                    className={`h-5 w-5 rounded-full border-2 transition-transform cursor-pointer ${
                      newTagColor === preset.hex
                        ? 'scale-110 border-[#0F172A] dark:border-white'
                        : 'border-transparent opacity-80 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: preset.hex }}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => handleAddTopicTag()}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-md bg-[#4F46E5] px-3 py-1 text-xs font-semibold text-white hover:bg-[#4338CA] transition-colors cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Aggiungi argomento</span>
              </button>
            </div>

            {existingTopics.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                  Esistenti:
                </span>
                {existingTopics.map((topic) => (
                  <button
                    key={topic.label}
                    type="button"
                    onClick={() => handleAddTopicTag(topic.label, topic.color)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 text-[11px] text-[#334155] hover:border-[#4F46E5] dark:border-[#334155] dark:bg-[#111827] dark:text-[#CBD5E1] cursor-pointer"
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: topic.color }}
                    />
                    <span>+ {topic.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 3. Entry-level Metadata & Personal Note */}
          <div className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] p-3.5 space-y-3 dark:border-[#334155] dark:bg-[#1E293B]">
            <p className="text-[11px] font-medium text-[#64748B] dark:text-[#94A3B8]">
              Campi scheda opzionali (compila solo se presenti nella fonte):
            </p>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="bm-entry-date"
                  className="block text-[11px] font-medium text-[#334155] dark:text-[#CBD5E1]"
                >
                  Data completa scheda
                </label>
                <input
                  id="bm-entry-date"
                  type="text"
                  value={sourceDate}
                  onChange={(e) => setSourceDate(e.target.value)}
                  placeholder="es. 14 maggio 2022"
                  className="mt-1 w-full min-h-[34px] rounded-md border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-1 text-xs font-mono text-[#0F172A] focus:border-[#0F766E] focus:outline-none dark:border-[#334155] dark:bg-[#111827] dark:text-[#F8FAFC]"
                />
              </div>
              <div className="sm:col-span-2">
                <label
                  htmlFor="bm-entry-title"
                  className="block text-[11px] font-medium text-[#334155] dark:text-[#CBD5E1]"
                >
                  Titolo scheda
                </label>
                <input
                  id="bm-entry-title"
                  type="text"
                  value={entryTitle}
                  onChange={(e) => setEntryTitle(e.target.value)}
                  placeholder="Titolo generale della scheda"
                  className="mt-1 w-full min-h-[34px] rounded-md border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-1 text-xs text-[#0F172A] focus:border-[#0F766E] focus:outline-none dark:border-[#334155] dark:bg-[#111827] dark:text-[#F8FAFC]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="bm-main-theme"
                  className="block text-[11px] font-medium text-[#334155] dark:text-[#CBD5E1]"
                >
                  Tema principale
                </label>
                <input
                  id="bm-main-theme"
                  type="text"
                  value={mainTheme}
                  onChange={(e) => setMainTheme(e.target.value)}
                  placeholder="Solo se presente nella fonte"
                  className="mt-1 w-full min-h-[34px] rounded-md border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-1 text-xs text-[#0F172A] focus:border-[#0F766E] focus:outline-none dark:border-[#334155] dark:bg-[#111827] dark:text-[#F8FAFC]"
                />
              </div>
              <div>
                <label
                  htmlFor="bm-keywords"
                  className="block text-[11px] font-medium text-[#334155] dark:text-[#CBD5E1]"
                >
                  Parole chiave
                </label>
                <input
                  id="bm-keywords"
                  type="text"
                  value={keywords}
                  onChange={(e) => setKeywords(e.target.value)}
                  placeholder="es. fede, creazione, regno"
                  className="mt-1 w-full min-h-[34px] rounded-md border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-1 text-xs text-[#0F172A] focus:border-[#0F766E] focus:outline-none dark:border-[#334155] dark:bg-[#111827] dark:text-[#F8FAFC]"
                />
              </div>
              <div>
                <label
                  htmlFor="bm-linked-verses"
                  className="block text-[11px] font-medium text-[#334155] dark:text-[#CBD5E1]"
                >
                  Versetti collegati
                </label>
                <input
                  id="bm-linked-verses"
                  type="text"
                  value={linkedVerses}
                  onChange={(e) => setLinkedVerses(e.target.value)}
                  placeholder="es. Isa 45:18; Eb 11:3"
                  className="mt-1 w-full min-h-[34px] rounded-md border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-1 text-xs text-[#0F172A] focus:border-[#0F766E] focus:outline-none dark:border-[#334155] dark:bg-[#111827] dark:text-[#F8FAFC]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="bm-entry-pub"
                  className="block text-[11px] font-medium text-[#334155] dark:text-[#CBD5E1]"
                >
                  Pubblicazione e riferimento
                </label>
                <input
                  id="bm-entry-pub"
                  type="text"
                  value={publicationRef}
                  onChange={(e) => setPublicationRef(e.target.value)}
                  placeholder="es. w22.05 p. 8"
                  className="mt-1 w-full min-h-[34px] rounded-md border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-1 text-xs text-[#0F172A] focus:border-[#0F766E] focus:outline-none dark:border-[#334155] dark:bg-[#111827] dark:text-[#F8FAFC]"
                />
              </div>
              <div>
                <label
                  htmlFor="bm-entry-duration"
                  className="block text-[11px] font-medium text-[#334155] dark:text-[#CBD5E1]"
                >
                  Durata
                </label>
                <input
                  id="bm-entry-duration"
                  type="text"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  placeholder="es. 09:42"
                  className="mt-1 w-full min-h-[34px] rounded-md border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-1 text-xs font-mono text-[#0F172A] focus:border-[#0F766E] focus:outline-none dark:border-[#334155] dark:bg-[#111827] dark:text-[#F8FAFC]"
                />
              </div>
              <div>
                <label
                  htmlFor="bm-entry-speaker"
                  className="block text-[11px] font-medium text-[#334155] dark:text-[#CBD5E1]"
                >
                  Oratore o presentatore
                </label>
                <input
                  id="bm-entry-speaker"
                  type="text"
                  value={speaker}
                  onChange={(e) => setSpeaker(e.target.value)}
                  placeholder="Solo se indicato"
                  className="mt-1 w-full min-h-[34px] rounded-md border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-1 text-xs text-[#0F172A] focus:border-[#0F766E] focus:outline-none dark:border-[#334155] dark:bg-[#111827] dark:text-[#F8FAFC]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="bm-notes"
                className="block text-[11px] font-medium text-[#0F766E] dark:text-[#14B8A6]"
              >
                La tua nota personale (modificabile anche direttamente nella scheda)
              </label>
              <textarea
                id="bm-notes"
                rows={2}
                value={personalNotes}
                onChange={(e) => setPersonalNotes(e.target.value)}
                placeholder="Appunti personali collegati a questo versetto..."
                className="mt-1 w-full rounded-md border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-1.5 text-xs sm:text-sm text-[#0F172A] focus:border-[#0F766E] focus:outline-none dark:border-[#334155] dark:bg-[#111827] dark:text-[#F8FAFC]"
              />
            </div>
          </div>

          {/* 4. Multi-link / Media items */}
          <div className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] p-3.5 space-y-3 dark:border-[#334155] dark:bg-[#1E293B]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#D97706] dark:text-[#F59E0B]">
                  Link, Video e Adorazioni Mattutine ({links.length})
                </h3>
                <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                  Puoi aggiungere 0, 1 o più link; al salvataggio vengono ordinati dal più vecchio al più recente.
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddLinkRow}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-[#D97706]/35 bg-[#D97706]/10 px-3 py-1 text-xs font-semibold text-[#B45309] hover:bg-[#D97706]/20 dark:border-[#F59E0B]/40 dark:bg-[#F59E0B]/15 dark:text-[#FBBF24] transition-colors cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Aggiungi link</span>
              </button>
            </div>

            {links.length === 0 ? (
              <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                Nessun link collegato (puoi salvare una scheda di sole note o aggiungere link video qui sopra).
              </p>
            ) : (
              links.map((link, idx) => (
                <div
                  key={link.id}
                  className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3 dark:border-[#334155] dark:bg-[#111827]"
                >
                  <div className="mb-2.5 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                      <Link2
                        className="h-3.5 w-3.5 text-[#0F766E] dark:text-[#14B8A6]"
                        aria-hidden="true"
                      />
                      <span>Risorsa #{idx + 1}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveLinkRow(link.id)}
                      aria-label={`Rimuovi risorsa #${idx + 1}`}
                      className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-[#DC2626] hover:bg-[#DC2626]/10 dark:text-[#F87171] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Rimuovi</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    <div>
                      <label className="block text-[11px] font-medium text-[#334155] dark:text-[#CBD5E1]">
                        Tipo di risorsa
                      </label>
                      <select
                        value={link.type}
                        onChange={(e) =>
                          handleUpdateLink(link.id, {
                            type: e.target.value as BibbiaMediaLinkType,
                          })
                        }
                        className="mt-1 w-full min-h-[36px] rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-2.5 py-1 text-xs sm:text-sm text-[#0F172A] focus:border-[#0F766E] focus:outline-none dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC]"
                      >
                        <option value="adorazione_mattutina">
                          Adorazione mattutina
                        </option>
                        <option value="video">Video</option>
                        <option value="link">Link / Articolo</option>
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-medium text-[#334155] dark:text-[#CBD5E1]">
                        URL risorsa
                      </label>
                      <input
                        type="url"
                        value={link.url}
                        onChange={(e) =>
                          handleUpdateLink(link.id, { url: e.target.value })
                        }
                        placeholder="https://..."
                        className="mt-1 w-full min-h-[36px] rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-2.5 py-1 text-xs sm:text-sm font-mono text-[#0F172A] focus:border-[#0F766E] focus:outline-none dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC]"
                      />
                    </div>
                  </div>

                  <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    <div>
                      <label className="block text-[11px] font-medium text-[#334155] dark:text-[#CBD5E1]">
                        Data completa (es. 2018-05-14)
                      </label>
                      <input
                        type="text"
                        value={link.sourceDate ?? ''}
                        onChange={(e) =>
                          handleUpdateLink(link.id, {
                            sourceDate: e.target.value,
                          })
                        }
                        placeholder="AAAA-MM-GG o AAAA"
                        className="mt-1 w-full min-h-[34px] rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-2.5 py-1 text-xs font-mono text-[#0F172A] focus:border-[#0F766E] focus:outline-none dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC]"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-medium text-[#334155] dark:text-[#CBD5E1]">
                        Titolo / Etichetta link (opzionale)
                      </label>
                      <input
                        type="text"
                        value={link.title ?? ''}
                        onChange={(e) =>
                          handleUpdateLink(link.id, { title: e.target.value })
                        }
                        placeholder="Titolo esatto presente nella fonte"
                        className="mt-1 w-full min-h-[34px] rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-2.5 py-1 text-xs text-[#0F172A] focus:border-[#0F766E] focus:outline-none dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC]"
                      />
                    </div>
                  </div>

                  <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    <div>
                      <label className="block text-[11px] font-medium text-[#334155] dark:text-[#CBD5E1]">
                        Oratore / Presentatore (opz.)
                      </label>
                      <input
                        type="text"
                        value={link.speaker ?? ''}
                        onChange={(e) =>
                          handleUpdateLink(link.id, { speaker: e.target.value })
                        }
                        placeholder="Solo se indicato"
                        className="mt-1 w-full min-h-[34px] rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-2.5 py-1 text-xs text-[#0F172A] focus:border-[#0F766E] focus:outline-none dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[#334155] dark:text-[#CBD5E1]">
                        Pubblicazione / Riferimento (opz.)
                      </label>
                      <input
                        type="text"
                        value={link.publicationRef ?? ''}
                        onChange={(e) =>
                          handleUpdateLink(link.id, {
                            publicationRef: e.target.value,
                          })
                        }
                        placeholder="es. w20.05 p. 12"
                        className="mt-1 w-full min-h-[34px] rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-2.5 py-1 text-xs text-[#0F172A] focus:border-[#0F766E] focus:outline-none dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[#334155] dark:text-[#CBD5E1]">
                        Durata (opz.)
                      </label>
                      <input
                        type="text"
                        value={link.duration ?? ''}
                        onChange={(e) =>
                          handleUpdateLink(link.id, { duration: e.target.value })
                        }
                        placeholder="es. 09:42"
                        className="mt-1 w-full min-h-[34px] rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-2.5 py-1 text-xs font-mono text-[#0F172A] focus:border-[#0F766E] focus:outline-none dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC]"
                      />
                    </div>
                  </div>

                  <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <div>
                      <label className="block text-[11px] font-medium text-[#334155] dark:text-[#CBD5E1]">
                        Tema principale risorsa (opz.)
                      </label>
                      <input
                        type="text"
                        value={link.mainTheme ?? ''}
                        onChange={(e) =>
                          handleUpdateLink(link.id, {
                            mainTheme: e.target.value,
                          })
                        }
                        placeholder="Tema specifico del video/adorazione"
                        className="mt-1 w-full min-h-[34px] rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-2.5 py-1 text-xs text-[#0F172A] focus:border-[#0F766E] focus:outline-none dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[#334155] dark:text-[#CBD5E1]">
                        Parole chiave risorsa (opz.)
                      </label>
                      <input
                        type="text"
                        value={link.keywords ?? ''}
                        onChange={(e) =>
                          handleUpdateLink(link.id, { keywords: e.target.value })
                        }
                        placeholder="Parole chiave dalla fonte"
                        className="mt-1 w-full min-h-[34px] rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-2.5 py-1 text-xs text-[#0F172A] focus:border-[#0F766E] focus:outline-none dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC]"
                      />
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[38px] rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-4 py-1.5 text-xs font-medium text-[#0F172A] hover:bg-[#F1F5F9] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC] cursor-pointer"
            >
              Annulla
            </button>
            <button
              type="submit"
              className="min-h-[38px] rounded-md bg-[#0F766E] px-5 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-[#0D5F59] dark:bg-[#14B8A6] dark:text-[#0B1120] dark:hover:bg-[#2DD4BF] transition-colors cursor-pointer"
            >
              {editingEntry ? 'Salva Modifiche' : 'Salva in Bibbia Media'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
