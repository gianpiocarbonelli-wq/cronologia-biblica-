import { useEffect, useState, type FormEvent } from 'react';
import { Link2, Plus, Trash2, X } from 'lucide-react';
import {
  BIBLE_BOOK_BY_INDEX,
  BIBLE_CANON_BOOKS,
  formatCanonicalReference,
} from '../data/bibleCanon';
import type {
  BibbiaMediaEntry,
  BibbiaMediaLinkItem,
  BibbiaMediaLinkType,
} from '../types/bibbiaMedia';
import {
  isValidMediaUrl,
  normalizeBibbiaMediaEntry,
} from '../utils/bibbiaMediaStorage';

interface BibbiaMediaModalProps {
  isOpen: boolean;
  editingEntry: BibbiaMediaEntry | null;
  defaultBookIndex?: number;
  defaultChapter?: number;
  defaultVerseStart?: number;
  onSave: (entry: BibbiaMediaEntry) => void;
  onClose: () => void;
}

function createEmptyLink(defaultType: BibbiaMediaLinkType = 'adorazione_mattutina'): BibbiaMediaLinkItem {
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
  const [linkedVerses, setLinkedVerses] = useState('');
  const [mainTheme, setMainTheme] = useState('');
  const [keywords, setKeywords] = useState('');
  const [personalNotes, setPersonalNotes] = useState('');
  const [links, setLinks] = useState<BibbiaMediaLinkItem[]>([createEmptyLink()]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);

    if (editingEntry) {
      setBookIndex(editingEntry.bookIndex);
      setChapter(editingEntry.chapter);
      setVerseStart(editingEntry.verseStart);
      setVerseEnd(
        editingEntry.verseEnd != null ? String(editingEntry.verseEnd) : ''
      );
      setLinkedVerses(editingEntry.linkedVerses ?? '');
      setMainTheme(editingEntry.mainTheme ?? '');
      setKeywords(editingEntry.keywords ?? '');
      setPersonalNotes(editingEntry.personalNotes ?? '');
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
          : [createEmptyLink()]
      );
    } else {
      const safeBook = BIBLE_BOOK_BY_INDEX.get(defaultBookIndex) ?? BIBLE_CANON_BOOKS[0];
      setBookIndex(safeBook.index);
      setChapter(Math.max(1, Math.min(safeBook.chapters, defaultChapter)));
      setVerseStart(Math.max(1, defaultVerseStart));
      setVerseEnd('');
      setLinkedVerses('');
      setMainTheme('');
      setKeywords('');
      setPersonalNotes('');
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
    setLinks((prev) => (prev.length > 1 ? prev.filter((l) => l.id !== linkId) : prev));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!Number.isFinite(chapter) || chapter < 1 || chapter > selectedBook.chapters) {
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

    if (links.length === 0) {
      setError('Aggiungi almeno un link o risorsa media.');
      return;
    }

    for (let i = 0; i < links.length; i++) {
      if (!links[i].url.trim() || !isValidMediaUrl(links[i].url)) {
        setError(
          `Link #${i + 1}: inserisci un URL valido che inizi con http:// o https://.`
        );
        return;
      }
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
      linkedVerses,
      mainTheme,
      keywords,
      personalNotes,
      links,
      createdAt: editingEntry?.createdAt ?? nowIso,
      updatedAt: nowIso,
    });

    onSave(normalized);
  };

  const hebrewBooks = BIBLE_CANON_BOOKS.filter((b) => b.testament === 'Ebraiche');
  const greekBooks = BIBLE_CANON_BOOKS.filter((b) => b.testament === 'Greche');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bibbia-media-modal-title"
    >
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-lg border border-[#E5DFD3] bg-[#FFFFFF] shadow-xl dark:border-[#2A313C] dark:bg-[#161B22]">
        <div className="flex items-center justify-between border-b border-[#E5DFD3] bg-[#F7F4EE] px-4 py-3 sm:px-5 dark:border-[#2A313C] dark:bg-[#11161F]">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#78350F] dark:text-[#FBBF24]">
              Archivio Indipendente · Bibbia Media
            </p>
            <h2
              id="bibbia-media-modal-title"
              className="font-serif text-lg sm:text-xl font-semibold text-[#1C1917] dark:text-[#F3F0E8]"
            >
              {editingEntry
                ? `Modifica ${editingEntry.referenceLabel}`
                : 'Aggiungi Voce / Multi-link a Bibbia Media'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi finestra Bibbia Media"
            className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-md text-[#57534E] hover:bg-[#EBE6DF] dark:text-[#9CA3AF] dark:hover:bg-[#212834] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
          {error && (
            <div
              role="alert"
              className="rounded-md border border-[#9A3412]/30 bg-[#9A3412]/10 px-3.5 py-2.5 text-xs font-medium text-[#9A3412] dark:border-[#EA580C]/40 dark:bg-[#EA580C]/15 dark:text-[#FDBA74]"
            >
              {error}
            </div>
          )}

          {/* Canonical Reference Selector */}
          <div className="rounded-lg border border-[#E5DFD3] bg-[#FBF9F5] p-3.5 dark:border-[#2A313C] dark:bg-[#0D1117]">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF]">
                Riferimento Canonico
              </span>
              <span className="rounded-full bg-[#1C1917] px-2.5 py-0.5 font-mono text-xs font-bold text-[#FBF9F5] dark:bg-[#F3F0E8] dark:text-[#0D1117]">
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
                  className="block text-xs font-medium text-[#44403C] dark:text-[#CBD5E1]"
                >
                  Libro (1 – 66)
                </label>
                <select
                  id="bm-book"
                  value={bookIndex}
                  onChange={(e) => handleBookChange(Number(e.target.value))}
                  className="mt-1 w-full min-h-[38px] rounded-md border border-[#D6CEBE] bg-[#FFFFFF] px-2.5 py-1.5 text-sm text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#161B22] dark:text-[#F3F0E8]"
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
                  className="block text-xs font-medium text-[#44403C] dark:text-[#CBD5E1]"
                >
                  Capitolo (1–{selectedBook.chapters})
                </label>
                <select
                  id="bm-chapter"
                  value={chapter}
                  onChange={(e) => setChapter(Number(e.target.value))}
                  className="mt-1 w-full min-h-[38px] rounded-md border border-[#D6CEBE] bg-[#FFFFFF] px-2.5 py-1.5 text-sm font-mono text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#161B22] dark:text-[#F3F0E8]"
                >
                  {Array.from({ length: selectedBook.chapters }, (_, i) => i + 1).map(
                    (c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    )
                  )}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label
                    htmlFor="bm-verse-start"
                    className="block text-xs font-medium text-[#44403C] dark:text-[#CBD5E1]"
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
                    className="mt-1 w-full min-h-[38px] rounded-md border border-[#D6CEBE] bg-[#FFFFFF] px-2.5 py-1.5 text-sm font-mono text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#161B22] dark:text-[#F3F0E8]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="bm-verse-end"
                    className="block text-xs font-medium text-[#44403C] dark:text-[#CBD5E1]"
                  >
                    Fino a (opz.)
                  </label>
                  <input
                    id="bm-verse-end"
                    type="number"
                    min={verseStart}
                    max={999}
                    placeholder="—"
                    value={verseEnd}
                    onChange={(e) => setVerseEnd(e.target.value)}
                    className="mt-1 w-full min-h-[38px] rounded-md border border-[#D6CEBE] bg-[#FFFFFF] px-2.5 py-1.5 text-sm font-mono text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#161B22] dark:text-[#F3F0E8]"
                  />
                </div>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="bm-main-theme"
                  className="block text-xs font-medium text-[#44403C] dark:text-[#CBD5E1]"
                >
                  Tema principale (opzionale)
                </label>
                <input
                  id="bm-main-theme"
                  type="text"
                  value={mainTheme}
                  onChange={(e) => setMainTheme(e.target.value)}
                  placeholder="Solo se presente nella fonte"
                  className="mt-1 w-full min-h-[36px] rounded-md border border-[#D6CEBE] bg-[#FFFFFF] px-2.5 py-1 text-xs sm:text-sm text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#161B22] dark:text-[#F3F0E8]"
                />
              </div>
              <div>
                <label
                  htmlFor="bm-keywords"
                  className="block text-xs font-medium text-[#44403C] dark:text-[#CBD5E1]"
                >
                  Parole chiave (opzionale)
                </label>
                <input
                  id="bm-keywords"
                  type="text"
                  value={keywords}
                  onChange={(e) => setKeywords(e.target.value)}
                  placeholder="es. fede, creazione, regno"
                  className="mt-1 w-full min-h-[36px] rounded-md border border-[#D6CEBE] bg-[#FFFFFF] px-2.5 py-1 text-xs sm:text-sm text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#161B22] dark:text-[#F3F0E8]"
                />
              </div>
              <div>
                <label
                  htmlFor="bm-linked-verses"
                  className="block text-xs font-medium text-[#44403C] dark:text-[#CBD5E1]"
                >
                  Versetti collegati (opzionale)
                </label>
                <input
                  id="bm-linked-verses"
                  type="text"
                  value={linkedVerses}
                  onChange={(e) => setLinkedVerses(e.target.value)}
                  placeholder="es. Isa 45:18; Eb 11:3"
                  className="mt-1 w-full min-h-[36px] rounded-md border border-[#D6CEBE] bg-[#FFFFFF] px-2.5 py-1 text-xs sm:text-sm text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#161B22] dark:text-[#F3F0E8]"
                />
              </div>
            </div>

            <div className="mt-3">
              <label
                htmlFor="bm-notes"
                className="block text-xs font-medium text-[#44403C] dark:text-[#CBD5E1]"
              >
                Note personali (opzionale)
              </label>
              <textarea
                id="bm-notes"
                rows={2}
                value={personalNotes}
                onChange={(e) => setPersonalNotes(e.target.value)}
                placeholder="Appunti personali collegati a questo versetto..."
                className="mt-1 w-full rounded-md border border-[#D6CEBE] bg-[#FFFFFF] px-2.5 py-1.5 text-xs sm:text-sm text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#161B22] dark:text-[#F3F0E8]"
              />
            </div>
          </div>

          {/* Multi-link / Media items */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1C1917] dark:text-[#F3F0E8]">
                  Link, Video e Adorazioni Mattutine ({links.length})
                </h3>
                <p className="text-[11px] text-[#57534E] dark:text-[#9CA3AF]">
                  I campi opzionali vanno compilati solo se presenti nella fonte; al salvataggio i link vengono ordinati dalla data più vecchia alla più recente.
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddLinkRow}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-[#1E3A8A]/35 bg-[#1E3A8A]/8 px-3 py-1 text-xs font-semibold text-[#1E3A8A] hover:bg-[#1E3A8A]/15 dark:border-[#FBBF24]/40 dark:bg-[#FBBF24]/10 dark:text-[#FCD34D] transition-colors cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Aggiungi un altro link</span>
              </button>
            </div>

            {links.map((link, idx) => (
              <div
                key={link.id}
                className="rounded-lg border border-[#E5DFD3] bg-[#FBF9F5] p-3.5 dark:border-[#2A313C] dark:bg-[#0D1117]"
              >
                <div className="mb-2.5 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1C1917] dark:text-[#F3F0E8]">
                    <Link2 className="h-3.5 w-3.5 text-[#1E3A8A] dark:text-[#93C5FD]" aria-hidden="true" />
                    <span>Risorsa #{idx + 1}</span>
                  </span>
                  {links.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveLinkRow(link.id)}
                      aria-label={`Rimuovi risorsa #${idx + 1}`}
                      className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-[#9A3412] hover:bg-[#9A3412]/10 dark:text-[#FDBA74] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Rimuovi</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  <div>
                    <label className="block text-[11px] font-medium text-[#44403C] dark:text-[#CBD5E1]">
                      Tipo di risorsa
                    </label>
                    <select
                      value={link.type}
                      onChange={(e) =>
                        handleUpdateLink(link.id, {
                          type: e.target.value as BibbiaMediaLinkType,
                        })
                      }
                      className="mt-1 w-full min-h-[36px] rounded-md border border-[#D6CEBE] bg-[#FFFFFF] px-2.5 py-1 text-xs sm:text-sm text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#161B22] dark:text-[#F3F0E8]"
                    >
                      <option value="adorazione_mattutina">
                        Adorazione mattutina
                      </option>
                      <option value="video">Video</option>
                      <option value="link">Link / Articolo</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-medium text-[#44403C] dark:text-[#CBD5E1]">
                      URL risorsa (obbligatorio)
                    </label>
                    <input
                      type="url"
                      required
                      value={link.url}
                      onChange={(e) =>
                        handleUpdateLink(link.id, { url: e.target.value })
                      }
                      placeholder="https://..."
                      className="mt-1 w-full min-h-[36px] rounded-md border border-[#D6CEBE] bg-[#FFFFFF] px-2.5 py-1 text-xs sm:text-sm font-mono text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#161B22] dark:text-[#F3F0E8]"
                    />
                  </div>
                </div>

                <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  <div>
                    <label className="block text-[11px] font-medium text-[#44403C] dark:text-[#CBD5E1]">
                      Data completa (opz., es. 2018-05-14)
                    </label>
                    <input
                      type="text"
                      value={link.sourceDate ?? ''}
                      onChange={(e) =>
                        handleUpdateLink(link.id, { sourceDate: e.target.value })
                      }
                      placeholder="AAAA-MM-GG o AAAA"
                      className="mt-1 w-full min-h-[34px] rounded-md border border-[#D6CEBE] bg-[#FFFFFF] px-2.5 py-1 text-xs font-mono text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#161B22] dark:text-[#F3F0E8]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-medium text-[#44403C] dark:text-[#CBD5E1]">
                      Titolo (opzionale)
                    </label>
                    <input
                      type="text"
                      value={link.title ?? ''}
                      onChange={(e) =>
                        handleUpdateLink(link.id, { title: e.target.value })
                      }
                      placeholder="Titolo esatto presente nella fonte"
                      className="mt-1 w-full min-h-[34px] rounded-md border border-[#D6CEBE] bg-[#FFFFFF] px-2.5 py-1 text-xs text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#161B22] dark:text-[#F3F0E8]"
                    />
                  </div>
                </div>

                <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  <div>
                    <label className="block text-[11px] font-medium text-[#44403C] dark:text-[#CBD5E1]">
                      Oratore / Presentatore (opz.)
                    </label>
                    <input
                      type="text"
                      value={link.speaker ?? ''}
                      onChange={(e) =>
                        handleUpdateLink(link.id, { speaker: e.target.value })
                      }
                      placeholder="Solo se indicato"
                      className="mt-1 w-full min-h-[34px] rounded-md border border-[#D6CEBE] bg-[#FFFFFF] px-2.5 py-1 text-xs text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#161B22] dark:text-[#F3F0E8]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#44403C] dark:text-[#CBD5E1]">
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
                      className="mt-1 w-full min-h-[34px] rounded-md border border-[#D6CEBE] bg-[#FFFFFF] px-2.5 py-1 text-xs text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#161B22] dark:text-[#F3F0E8]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#44403C] dark:text-[#CBD5E1]">
                      Durata (opz.)
                    </label>
                    <input
                      type="text"
                      value={link.duration ?? ''}
                      onChange={(e) =>
                        handleUpdateLink(link.id, { duration: e.target.value })
                      }
                      placeholder="es. 09:42"
                      className="mt-1 w-full min-h-[34px] rounded-md border border-[#D6CEBE] bg-[#FFFFFF] px-2.5 py-1 text-xs font-mono text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#161B22] dark:text-[#F3F0E8]"
                    />
                  </div>
                </div>

                <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div>
                    <label className="block text-[11px] font-medium text-[#44403C] dark:text-[#CBD5E1]">
                      Tema principale risorsa (opz.)
                    </label>
                    <input
                      type="text"
                      value={link.mainTheme ?? ''}
                      onChange={(e) =>
                        handleUpdateLink(link.id, { mainTheme: e.target.value })
                      }
                      placeholder="Tema specifico del video/adorazione"
                      className="mt-1 w-full min-h-[34px] rounded-md border border-[#D6CEBE] bg-[#FFFFFF] px-2.5 py-1 text-xs text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#161B22] dark:text-[#F3F0E8]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#44403C] dark:text-[#CBD5E1]">
                      Parole chiave risorsa (opz.)
                    </label>
                    <input
                      type="text"
                      value={link.keywords ?? ''}
                      onChange={(e) =>
                        handleUpdateLink(link.id, { keywords: e.target.value })
                      }
                      placeholder="Parole chiave dalla fonte"
                      className="mt-1 w-full min-h-[34px] rounded-md border border-[#D6CEBE] bg-[#FFFFFF] px-2.5 py-1 text-xs text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#161B22] dark:text-[#F3F0E8]"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#E5DFD3] pt-4 dark:border-[#2A313C]">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[38px] rounded-md border border-[#E5DFD3] bg-[#FFFFFF] px-4 py-1.5 text-xs font-medium text-[#1C1917] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8] cursor-pointer"
            >
              Annulla
            </button>
            <button
              type="submit"
              className="min-h-[38px] rounded-md bg-[#1E3A8A] px-5 py-1.5 text-xs font-semibold text-white hover:bg-[#172E6E] dark:bg-[#D97706] dark:text-[#0D1117] dark:hover:bg-[#F59E0B] cursor-pointer"
            >
              {editingEntry ? 'Salva Modifiche' : 'Salva in Bibbia Media'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
