import {
  BIBLE_BOOK_BY_INDEX,
  BIBLE_CANON_BOOKS,
  formatCanonicalReference,
  getCanonicalSortKey,
} from '../data/bibleCanon';
import type {
  ArchivioMediaCard,
  ArchivioTopicTag,
  ArchivioVideoLink,
} from '../types/archivioMedia';
import { isValidMediaUrl, sanitizeOptionalString } from './bibbiaMediaStorage';

export const ARCHIVIO_MEDIA_STORAGE_KEY = 'archivio_scritturale_media_v1';
export const ARCHIVIO_MEDIA_UNDO_SNAPSHOT_KEY =
  'archivio_scritturale_media_undo_v1';

export const TOPIC_TAG_PRESET_COLORS = [
  { label: 'Indaco Media', hex: '#4F46E5' },
  { label: 'Ottanio', hex: '#0F766E' },
  { label: 'Turchese', hex: '#0D9488' },
  { label: 'Ambra', hex: '#D97706' },
  { label: 'Cobalto', hex: '#2563EB' },
  { label: 'Viola', hex: '#7C3AED' },
  { label: 'Smeraldo', hex: '#059669' },
  { label: 'Corallo', hex: '#DC2626' },
];

export function normalizeArchivioSearchText(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/\bapocalisse\b/g, 'rivelazione')
    .replace(/\bap\b/g, 'ri');
}

export function normalizeArchivioCard(
  raw: ArchivioMediaCard
): ArchivioMediaCard {
  const bookSpec =
    BIBLE_BOOK_BY_INDEX.get(raw.bookIndex) ??
    BIBLE_CANON_BOOKS.find(
      (b) => b.name.toLowerCase() === raw.bookName.trim().toLowerCase()
    ) ??
    BIBLE_CANON_BOOKS[0];

  const safeChapter = Math.max(
    1,
    Math.min(bookSpec.chapters, Math.round(raw.chapter || 1))
  );
  const safeStart = Math.max(1, Math.round(raw.verseStart || 1));
  const safeEnd =
    raw.verseEnd != null && raw.verseEnd > safeStart
      ? Math.round(raw.verseEnd)
      : undefined;

  const cleanedLinks: ArchivioVideoLink[] = (raw.videoLinks ?? [])
    .filter((l) => l && typeof l.url === 'string' && l.url.trim().length > 0)
    .map((l, idx) => ({
      id:
        typeof l.id === 'string' && l.id.trim()
          ? l.id.trim()
          : `arch-vid-${Date.now()}-${idx}`,
      url: l.url.trim(),
      label: sanitizeOptionalString(l.label),
    }));

  const cleanedTags: ArchivioTopicTag[] = [];
  const seenTagKeys = new Set<string>();
  for (let i = 0; i < (raw.topicTags ?? []).length; i++) {
    const t = raw.topicTags[i];
    if (!t || typeof t.label !== 'string') continue;
    const label = t.label.trim();
    if (!label) continue;
    const key = label.toLowerCase();
    if (seenTagKeys.has(key)) continue;
    seenTagKeys.add(key);
    cleanedTags.push({
      id:
        typeof t.id === 'string' && t.id.trim()
          ? t.id.trim()
          : `arch-tag-${Date.now()}-${i}`,
      label,
      color:
        typeof t.color === 'string' && t.color.trim()
          ? t.color.trim()
          : '#4F46E5',
    });
  }

  const nowIso = new Date().toISOString();

  return {
    id:
      typeof raw.id === 'string' && raw.id.trim()
        ? raw.id.trim()
        : `arch-card-${bookSpec.index}-${safeChapter}-${safeStart}-${Date.now()}`,
    bookIndex: bookSpec.index,
    bookName: bookSpec.name,
    chapter: safeChapter,
    verseStart: safeStart,
    verseEnd: safeEnd,
    referenceLabel: formatCanonicalReference(
      bookSpec.name,
      safeChapter,
      safeStart,
      safeEnd
    ),
    videoLinks: cleanedLinks,
    topicTags: cleanedTags,
    fullDate: sanitizeOptionalString(raw.fullDate),
    title: sanitizeOptionalString(raw.title),
    mainTheme: sanitizeOptionalString(raw.mainTheme),
    keywords: sanitizeOptionalString(raw.keywords),
    publicationRef: sanitizeOptionalString(raw.publicationRef),
    duration: sanitizeOptionalString(raw.duration),
    speaker: sanitizeOptionalString(raw.speaker),
    linkedVerses: sanitizeOptionalString(raw.linkedVerses),
    personalNote:
      typeof raw.personalNote === 'string' ? raw.personalNote : '',
    createdAt: sanitizeOptionalString(raw.createdAt) ?? nowIso,
    updatedAt: sanitizeOptionalString(raw.updatedAt) ?? nowIso,
  };
}

export function sortArchivioCardsCanonically(
  cards: ArchivioMediaCard[]
): ArchivioMediaCard[] {
  return [...cards]
    .map(normalizeArchivioCard)
    .sort((a, b) => {
      const ka = getCanonicalSortKey(
        a.bookIndex,
        a.chapter,
        a.verseStart,
        a.verseEnd
      );
      const kb = getCanonicalSortKey(
        b.bookIndex,
        b.chapter,
        b.verseStart,
        b.verseEnd
      );
      if (ka !== kb) return ka - kb;
      return a.createdAt.localeCompare(b.createdAt);
    });
}

export interface ArchivioFilterOptions {
  bookIndex: number | 'ALL';
  chapter: number | 'ALL';
  verseQuery: string;
  topicTag: string | 'ALL';
  onlyWithVideo: boolean;
  onlyWithNote: boolean;
  searchQuery: string;
}

export interface ArchivioSearchMatch {
  card: ArchivioMediaCard;
  matchedLinkIds: Set<string>;
  matchedInReference: boolean;
  matchedInFields: boolean;
}

export function searchAndFilterArchivioCards(
  cards: ArchivioMediaCard[],
  options: ArchivioFilterOptions
): ArchivioSearchMatch[] {
  const rawQuery = options.searchQuery.trim();
  const normalizedQuery = normalizeArchivioSearchText(rawQuery);
  const rawLower = rawQuery.toLowerCase();
  const verseNum = options.verseQuery.trim()
    ? Number(options.verseQuery.trim())
    : null;

  const results: ArchivioSearchMatch[] = [];

  for (const card of cards) {
    if (options.bookIndex !== 'ALL' && card.bookIndex !== options.bookIndex) {
      continue;
    }
    if (options.chapter !== 'ALL' && card.chapter !== options.chapter) {
      continue;
    }
    if (verseNum !== null && Number.isFinite(verseNum) && verseNum > 0) {
      const end = card.verseEnd ?? card.verseStart;
      if (verseNum < card.verseStart || verseNum > end) {
        continue;
      }
    }
    if (
      options.topicTag !== 'ALL' &&
      !card.topicTags.some(
        (t) => t.label.toLowerCase() === options.topicTag.toLowerCase()
      )
    ) {
      continue;
    }
    if (options.onlyWithVideo && card.videoLinks.length === 0) {
      continue;
    }
    if (options.onlyWithNote && !card.personalNote.trim()) {
      continue;
    }

    const matchedLinkIds = new Set<string>();
    let matchedInReference = false;
    let matchedInFields = false;

    if (normalizedQuery) {
      const book = BIBLE_BOOK_BY_INDEX.get(card.bookIndex);
      const abbrRef = book
        ? `${book.abbr.toLowerCase()} ${card.chapter}:${card.verseStart}`
        : '';
      const refHaystack = `${card.referenceLabel.toLowerCase()} ${abbrRef} ${
        book?.abbr.toLowerCase() ?? ''
      }`;

      matchedInReference =
        refHaystack.includes(normalizedQuery) || refHaystack.includes(rawLower);

      const fieldsHaystack = [
        card.title ?? '',
        card.mainTheme ?? '',
        card.keywords ?? '',
        card.publicationRef ?? '',
        card.duration ?? '',
        card.speaker ?? '',
        card.fullDate ?? '',
        card.linkedVerses ?? '',
        card.personalNote ?? '',
        ...card.topicTags.map((t) => t.label),
      ]
        .join(' ')
        .toLowerCase();

      matchedInFields =
        fieldsHaystack.includes(normalizedQuery) ||
        fieldsHaystack.includes(rawLower);

      for (const link of card.videoLinks) {
        const linkHaystack = `${link.url} ${link.label ?? ''}`.toLowerCase();
        if (
          linkHaystack.includes(rawLower) ||
          linkHaystack.includes(normalizedQuery)
        ) {
          matchedLinkIds.add(link.id);
        }
      }

      if (
        !matchedInReference &&
        !matchedInFields &&
        matchedLinkIds.size === 0
      ) {
        continue;
      }
    }

    results.push({
      card,
      matchedLinkIds,
      matchedInReference,
      matchedInFields,
    });
  }

  return results;
}

export function loadArchivioMediaCards(): {
  cards: ArchivioMediaCard[];
  error: string | null;
} {
  try {
    const raw = localStorage.getItem(ARCHIVIO_MEDIA_STORAGE_KEY);
    if (!raw) return { cards: [], error: null };
    const parsed = JSON.parse(raw);
    const validation = validateImportedArchivioJson(parsed);
    if (!validation.ok) {
      return { cards: [], error: validation.error };
    }
    return { cards: validation.cards, error: null };
  } catch {
    return {
      cards: [],
      error: 'Errore nella lettura locale di Archivio Media & Note.',
    };
  }
}

export function saveArchivioMediaCards(cards: ArchivioMediaCard[]): {
  ok: boolean;
  quotaExceeded: boolean;
  error?: string;
} {
  try {
    localStorage.setItem(ARCHIVIO_MEDIA_STORAGE_KEY, JSON.stringify(cards));
    return { ok: true, quotaExceeded: false };
  } catch (err) {
    const isQuota =
      err instanceof DOMException &&
      (err.name === 'QuotaExceededError' || err.code === 22);
    return {
      ok: false,
      quotaExceeded: isQuota,
      error: isQuota
        ? 'Spazio di archiviazione esaurito: scarica un backup JSON di Archivio Media & Note ed elimina eventuali schede superflue.'
        : 'Impossibile salvare Archivio Media & Note nel browser.',
    };
  }
}

export function saveArchivioUndoSnapshot(cards: ArchivioMediaCard[]): void {
  try {
    localStorage.setItem(
      ARCHIVIO_MEDIA_UNDO_SNAPSHOT_KEY,
      JSON.stringify(cards)
    );
  } catch {
    // Ignore quota failure on temporary undo snapshot
  }
}

export function loadArchivioUndoSnapshot(): ArchivioMediaCard[] | null {
  try {
    const raw = localStorage.getItem(ARCHIVIO_MEDIA_UNDO_SNAPSHOT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const validation = validateImportedArchivioJson(parsed);
    return validation.ok ? validation.cards : null;
  } catch {
    return null;
  }
}

export function clearArchivioUndoSnapshot(): void {
  try {
    localStorage.removeItem(ARCHIVIO_MEDIA_UNDO_SNAPSHOT_KEY);
  } catch {
    // Ignore
  }
}

export function validateImportedArchivioJson(
  raw: unknown
): { ok: true; cards: ArchivioMediaCard[] } | { ok: false; error: string } {
  const list = Array.isArray(raw)
    ? raw
    : raw &&
      typeof raw === 'object' &&
      Array.isArray((raw as { cards?: unknown }).cards)
    ? (raw as { cards: unknown[] }).cards
    : null;

  if (!list) {
    return {
      ok: false,
      error:
        'Il file JSON di Archivio Media & Note deve contenere un array "cards" valido.',
    };
  }

  const normalized: ArchivioMediaCard[] = [];

  for (let i = 0; i < list.length; i++) {
    const item = list[i];
    if (!item || typeof item !== 'object') {
      return {
        ok: false,
        error: `Scheda #${i + 1} non valida nel file JSON.`,
      };
    }

    const obj = item as Partial<ArchivioMediaCard>;
    const bookExists =
      (typeof obj.bookIndex === 'number' &&
        BIBLE_BOOK_BY_INDEX.has(obj.bookIndex)) ||
      (typeof obj.bookName === 'string' &&
        BIBLE_CANON_BOOKS.some(
          (b) => b.name.toLowerCase() === obj.bookName!.trim().toLowerCase()
        ));

    if (!bookExists) {
      return {
        ok: false,
        error: `Scheda #${i + 1}: libro biblico non valido o mancante.`,
      };
    }

    if (
      typeof obj.chapter !== 'number' ||
      !Number.isFinite(obj.chapter) ||
      obj.chapter < 1 ||
      typeof obj.verseStart !== 'number' ||
      !Number.isFinite(obj.verseStart) ||
      obj.verseStart < 1
    ) {
      return {
        ok: false,
        error: `Scheda #${i + 1}: capitolo o versetto non validi.`,
      };
    }

    if (obj.videoLinks !== undefined && !Array.isArray(obj.videoLinks)) {
      return {
        ok: false,
        error: `Scheda #${i + 1}: "videoLinks" deve essere una lista.`,
      };
    }

    for (let j = 0; j < (obj.videoLinks ?? []).length; j++) {
      const link = obj.videoLinks![j];
      if (
        !link ||
        typeof link !== 'object' ||
        typeof link.url !== 'string' ||
        !isValidMediaUrl(link.url)
      ) {
        return {
          ok: false,
          error: `Scheda #${i + 1}, link video #${j + 1}: URL non valido (richiede http:// o https://).`,
        };
      }
    }

    normalized.push(
      normalizeArchivioCard({
        id: typeof obj.id === 'string' ? obj.id : `arch-imp-${i}-${Date.now()}`,
        bookIndex:
          typeof obj.bookIndex === 'number'
            ? obj.bookIndex
            : BIBLE_CANON_BOOKS.find(
                (b) =>
                  b.name.toLowerCase() === obj.bookName!.trim().toLowerCase()
              )!.index,
        bookName: typeof obj.bookName === 'string' ? obj.bookName : '',
        chapter: obj.chapter,
        verseStart: obj.verseStart,
        verseEnd: typeof obj.verseEnd === 'number' ? obj.verseEnd : undefined,
        referenceLabel: '',
        videoLinks: obj.videoLinks ?? [],
        topicTags: Array.isArray(obj.topicTags) ? obj.topicTags : [],
        fullDate: obj.fullDate,
        title: obj.title,
        mainTheme: obj.mainTheme,
        keywords: obj.keywords,
        publicationRef: obj.publicationRef,
        duration: obj.duration,
        speaker: obj.speaker,
        linkedVerses: obj.linkedVerses,
        personalNote: typeof obj.personalNote === 'string' ? obj.personalNote : '',
        createdAt: typeof obj.createdAt === 'string' ? obj.createdAt : '',
        updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : '',
      })
    );
  }

  return {
    ok: true,
    cards: sortArchivioCardsCanonically(normalized),
  };
}
