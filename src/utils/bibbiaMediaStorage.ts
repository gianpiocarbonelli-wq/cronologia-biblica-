import {
  BIBLE_BOOK_BY_INDEX,
  BIBLE_CANON_BOOKS,
  formatCanonicalReference,
  getCanonicalSortKey,
} from '../data/bibleCanon';
import type {
  BibbiaMediaEntry,
  BibbiaMediaFilterType,
  BibbiaMediaLinkItem,
  BibbiaMediaLinkType,
  BibleTestament,
} from '../types/bibbiaMedia';

export const BIBBIA_MEDIA_STORAGE_KEY = 'bibbia_media_db_v1';
export const BIBBIA_MEDIA_UNDO_SNAPSHOT_KEY = 'bibbia_media_undo_snapshot_v1';

const ITALIAN_MONTHS: Record<string, number> = {
  gennaio: 1,
  gen: 1,
  febbraio: 2,
  feb: 2,
  marzo: 3,
  mar: 3,
  aprile: 4,
  apr: 4,
  maggio: 5,
  mag: 5,
  giugno: 6,
  giu: 6,
  luglio: 7,
  lug: 7,
  agosto: 8,
  ago: 8,
  settembre: 9,
  set: 9,
  sett: 9,
  ottobre: 10,
  ott: 10,
  novembre: 11,
  nov: 11,
  dicembre: 12,
  dic: 12,
};

export function sanitizeOptionalString(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

export function isValidMediaUrl(value: string): boolean {
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function extractSourceYear(sourceDate?: string): number | null {
  if (!sourceDate) return null;
  const trimmed = sourceDate.trim();
  if (!trimmed) return null;

  const isoMatch = trimmed.match(/^(\d{4})(?:[-/.]\d{1,2}(?:[-/.]\d{1,2})?)?$/);
  if (isoMatch) {
    return Number(isoMatch[1]);
  }

  const dmyMatch = trimmed.match(/^\d{1,2}[-/.]\d{1,2}[-/.](\d{4})$/);
  if (dmyMatch) {
    return Number(dmyMatch[1]);
  }

  const anyYear = trimmed.match(/\b(1[0-9]{3}|2[0-9]{3})\b/);
  if (anyYear) {
    return Number(anyYear[1]);
  }

  return null;
}

/**
 * Parses sourceDate strings into YYYYMMDD integer for chronological sorting (oldest -> newest).
 * Returns +Infinity when no date is present so dated links always precede undated links.
 */
export function parseSourceDateSortKey(sourceDate?: string): number {
  if (!sourceDate) return Number.POSITIVE_INFINITY;
  const trimmed = sourceDate.trim().toLowerCase();
  if (!trimmed) return Number.POSITIVE_INFINITY;

  // YYYY-MM-DD or YYYY/MM/DD
  const ymd = trimmed.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);
  if (ymd) {
    return Number(ymd[1]) * 10000 + Number(ymd[2]) * 100 + Number(ymd[3]);
  }

  // DD/MM/YYYY or DD-MM-YYYY
  const dmy = trimmed.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/);
  if (dmy) {
    return Number(dmy[3]) * 10000 + Number(dmy[2]) * 100 + Number(dmy[1]);
  }

  // YYYY-MM
  const ym = trimmed.match(/^(\d{4})[-/.](\d{1,2})$/);
  if (ym) {
    return Number(ym[1]) * 10000 + Number(ym[2]) * 100 + 1;
  }

  // "14 maggio 2019" or "maggio 2019"
  const italianDayMonthYear = trimmed.match(
    /^(\d{1,2})\s+([a-zàèéìòù]+)\s+(\d{4})$/
  );
  if (italianDayMonthYear) {
    const month = ITALIAN_MONTHS[italianDayMonthYear[2]] ?? 1;
    return (
      Number(italianDayMonthYear[3]) * 10000 +
      month * 100 +
      Number(italianDayMonthYear[1])
    );
  }

  const italianMonthYear = trimmed.match(/^([a-zàèéìòù]+)\s+(\d{4})$/);
  if (italianMonthYear) {
    const month = ITALIAN_MONTHS[italianMonthYear[1]] ?? 1;
    return Number(italianMonthYear[2]) * 10000 + month * 100 + 1;
  }

  // Plain year YYYY
  const yearOnly = trimmed.match(/\b(1[0-9]{3}|2[0-9]{3})\b/);
  if (yearOnly) {
    return Number(yearOnly[1]) * 10000 + 101;
  }

  return Number.POSITIVE_INFINITY;
}

export function isMorningWorshipExcludedBy2000Filter(
  link: BibbiaMediaLinkItem
): boolean {
  if (link.type !== 'adorazione_mattutina') return false;
  const year = extractSourceYear(link.sourceDate);
  return year !== null && year < 2000;
}

export function sortLinksChronologically(
  links: BibbiaMediaLinkItem[]
): BibbiaMediaLinkItem[] {
  return links
    .map((item, idx) => ({ item, idx, key: parseSourceDateSortKey(item.sourceDate) }))
    .sort((a, b) => {
      if (a.key !== b.key) return a.key - b.key;
      return a.idx - b.idx;
    })
    .map(({ item }) => item);
}

export function normalizeBibbiaMediaEntry(
  raw: BibbiaMediaEntry
): BibbiaMediaEntry {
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

  const cleanedLinks: BibbiaMediaLinkItem[] = sortLinksChronologically(
    raw.links
      .filter((l) => l && typeof l.url === 'string' && l.url.trim().length > 0)
      .map((l, idx) => ({
        id:
          typeof l.id === 'string' && l.id.trim()
            ? l.id.trim()
            : `bm-link-${Date.now()}-${idx}`,
        type:
          l.type === 'adorazione_mattutina' ||
          l.type === 'video' ||
          l.type === 'link'
            ? l.type
            : 'link',
        url: l.url.trim(),
        sourceDate: sanitizeOptionalString(l.sourceDate),
        title: sanitizeOptionalString(l.title),
        mainTheme: sanitizeOptionalString(l.mainTheme),
        keywords: sanitizeOptionalString(l.keywords),
        publicationRef: sanitizeOptionalString(l.publicationRef),
        duration: sanitizeOptionalString(l.duration),
        speaker: sanitizeOptionalString(l.speaker),
      }))
  );

  const nowIso = new Date().toISOString();

  return {
    id:
      typeof raw.id === 'string' && raw.id.trim()
        ? raw.id.trim()
        : `bm-entry-${bookSpec.index}-${safeChapter}-${safeStart}-${Date.now()}`,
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
    linkedVerses: sanitizeOptionalString(raw.linkedVerses),
    mainTheme: sanitizeOptionalString(raw.mainTheme),
    keywords: sanitizeOptionalString(raw.keywords),
    personalNotes: sanitizeOptionalString(raw.personalNotes),
    links: cleanedLinks,
    createdAt: sanitizeOptionalString(raw.createdAt) ?? nowIso,
    updatedAt: sanitizeOptionalString(raw.updatedAt) ?? nowIso,
  };
}

export function sortEntriesCanonically(
  entries: BibbiaMediaEntry[]
): BibbiaMediaEntry[] {
  return [...entries]
    .map(normalizeBibbiaMediaEntry)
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

export interface BibbiaMediaFilterOptions {
  testament: BibleTestament | 'ALL';
  bookIndex: number | 'ALL';
  chapter: number | 'ALL';
  verseQuery: string;
  searchQuery: string;
  resourceType: BibbiaMediaFilterType;
  morningWorshipSince2000Only: boolean;
}

export function filterBibbiaMediaEntries(
  entries: BibbiaMediaEntry[],
  options: BibbiaMediaFilterOptions
): BibbiaMediaEntry[] {
  const q = options.searchQuery.trim().toLowerCase();
  const verseNum = options.verseQuery.trim()
    ? Number(options.verseQuery.trim())
    : null;

  const out: BibbiaMediaEntry[] = [];

  for (const entry of entries) {
    const book = BIBLE_BOOK_BY_INDEX.get(entry.bookIndex);
    if (options.testament !== 'ALL' && book?.testament !== options.testament) {
      continue;
    }
    if (options.bookIndex !== 'ALL' && entry.bookIndex !== options.bookIndex) {
      continue;
    }
    if (options.chapter !== 'ALL' && entry.chapter !== options.chapter) {
      continue;
    }
    if (verseNum !== null && Number.isFinite(verseNum) && verseNum > 0) {
      const end = entry.verseEnd ?? entry.verseStart;
      if (verseNum < entry.verseStart || verseNum > end) {
        continue;
      }
    }

    // Filter individual links if morningWorshipSince2000Only or type filter applies
    let visibleLinks = entry.links;

    if (options.morningWorshipSince2000Only) {
      visibleLinks = visibleLinks.filter(
        (link) => !isMorningWorshipExcludedBy2000Filter(link)
      );
    }

    if (options.resourceType === 'adorazione_mattutina') {
      visibleLinks = visibleLinks.filter(
        (link) => link.type === 'adorazione_mattutina'
      );
    } else if (options.resourceType === 'video') {
      visibleLinks = visibleLinks.filter((link) => link.type === 'video');
    } else if (options.resourceType === 'multi_link') {
      if (visibleLinks.length < 2) {
        continue;
      }
    }

    if (visibleLinks.length === 0) {
      continue;
    }

    if (q) {
      const entryHaystack = [
        entry.referenceLabel,
        entry.bookName,
        book?.abbr ?? '',
        entry.linkedVerses ?? '',
        entry.mainTheme ?? '',
        entry.keywords ?? '',
        entry.personalNotes ?? '',
        ...visibleLinks.flatMap((l) => [
          l.title ?? '',
          l.mainTheme ?? '',
          l.keywords ?? '',
          l.publicationRef ?? '',
          l.speaker ?? '',
          l.sourceDate ?? '',
          l.duration ?? '',
          l.url,
        ]),
      ]
        .join(' ')
        .toLowerCase();

      if (!entryHaystack.includes(q)) {
        continue;
      }
    }

    out.push({
      ...entry,
      links: visibleLinks,
    });
  }

  return out;
}

export function loadBibbiaMediaEntries(): {
  entries: BibbiaMediaEntry[];
  error: string | null;
} {
  try {
    const raw = localStorage.getItem(BIBBIA_MEDIA_STORAGE_KEY);
    if (!raw) {
      return { entries: [], error: null };
    }
    const parsed = JSON.parse(raw);
    const validation = validateImportedBibbiaMediaJson(parsed);
    if (!validation.ok) {
      return {
        entries: [],
        error: validation.error,
      };
    }
    return { entries: validation.entries, error: null };
  } catch {
    return {
      entries: [],
      error: 'Errore nella lettura locale dell’archivio Bibbia Media.',
    };
  }
}

export function saveBibbiaMediaEntries(entries: BibbiaMediaEntry[]): {
  ok: boolean;
  quotaExceeded: boolean;
  error?: string;
} {
  try {
    localStorage.setItem(BIBBIA_MEDIA_STORAGE_KEY, JSON.stringify(entries));
    return { ok: true, quotaExceeded: false };
  } catch (err) {
    const isQuota =
      err instanceof DOMException &&
      (err.name === 'QuotaExceededError' || err.code === 22);
    return {
      ok: false,
      quotaExceeded: isQuota,
      error: isQuota
        ? 'Spazio di archiviazione del browser esaurito: esporta un backup JSON di Bibbia Media ed elimina eventuali elementi superflui.'
        : 'Impossibile salvare i dati di Bibbia Media nel browser.',
    };
  }
}

export function saveBibbiaMediaUndoSnapshot(entries: BibbiaMediaEntry[]): void {
  try {
    localStorage.setItem(
      BIBBIA_MEDIA_UNDO_SNAPSHOT_KEY,
      JSON.stringify(entries)
    );
  } catch {
    // Ignore snapshot quota failures gracefully
  }
}

export function loadBibbiaMediaUndoSnapshot(): BibbiaMediaEntry[] | null {
  try {
    const raw = localStorage.getItem(BIBBIA_MEDIA_UNDO_SNAPSHOT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const validation = validateImportedBibbiaMediaJson(parsed);
    return validation.ok ? validation.entries : null;
  } catch {
    return null;
  }
}

export function clearBibbiaMediaUndoSnapshot(): void {
  try {
    localStorage.removeItem(BIBBIA_MEDIA_UNDO_SNAPSHOT_KEY);
  } catch {
    // Ignore
  }
}

export function validateImportedBibbiaMediaJson(
  raw: unknown
): { ok: true; entries: BibbiaMediaEntry[] } | { ok: false; error: string } {
  const candidateList = Array.isArray(raw)
    ? raw
    : raw &&
      typeof raw === 'object' &&
      Array.isArray((raw as { entries?: unknown }).entries)
    ? (raw as { entries: unknown[] }).entries
    : null;

  if (!candidateList) {
    return {
      ok: false,
      error:
        'Il file JSON di Bibbia Media deve contenere una lista "entries" valida.',
    };
  }

  const validTypes = new Set<BibbiaMediaLinkType>([
    'adorazione_mattutina',
    'video',
    'link',
  ]);
  const normalized: BibbiaMediaEntry[] = [];

  for (let i = 0; i < candidateList.length; i++) {
    const item = candidateList[i];
    if (!item || typeof item !== 'object') {
      return {
        ok: false,
        error: `Voce #${i + 1} non valida nel file JSON di Bibbia Media.`,
      };
    }

    const obj = item as Partial<BibbiaMediaEntry>;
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
        error: `Voce #${i + 1}: libro biblico non riconosciuto.`,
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
        error: `Voce #${i + 1}: capitolo o versetto mancante o non valido.`,
      };
    }

    if (!Array.isArray(obj.links) || obj.links.length === 0) {
      return {
        ok: false,
        error: `Voce #${i + 1}: deve contenere almeno un link o contenuto media.`,
      };
    }

    for (let j = 0; j < obj.links.length; j++) {
      const link = obj.links[j];
      if (
        !link ||
        typeof link !== 'object' ||
        typeof link.url !== 'string' ||
        !isValidMediaUrl(link.url)
      ) {
        return {
          ok: false,
          error: `Voce #${i + 1}, link #${j + 1}: URL mancante o non valido (usa http:// o https://).`,
        };
      }
      if (link.type && !validTypes.has(link.type)) {
        return {
          ok: false,
          error: `Voce #${i + 1}, link #${j + 1}: tipo risorsa non riconosciuto.`,
        };
      }
    }

    normalized.push(
      normalizeBibbiaMediaEntry({
        id: typeof obj.id === 'string' ? obj.id : `bm-imp-${i}-${Date.now()}`,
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
        linkedVerses: obj.linkedVerses,
        mainTheme: obj.mainTheme,
        keywords: obj.keywords,
        personalNotes: obj.personalNotes,
        links: obj.links,
        createdAt: typeof obj.createdAt === 'string' ? obj.createdAt : '',
        updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : '',
      })
    );
  }

  return {
    ok: true,
    entries: sortEntriesCanonically(normalized),
  };
}
