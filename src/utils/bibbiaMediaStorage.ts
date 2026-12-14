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
  BibbiaTopicTag,
  BibleTestament,
} from '../types/bibbiaMedia';

export const BIBBIA_MEDIA_STORAGE_KEY = 'bibbia_media_db_v1';
export const BIBBIA_MEDIA_UNDO_SNAPSHOT_KEY = 'bibbia_media_undo_snapshot_v1';
export const LEGACY_ARCHIVIO_MEDIA_STORAGE_KEY =
  'archivio_scritturale_media_v1';
export const LEGACY_ARCHIVIO_UNDO_KEY = 'archivio_scritturale_media_undo_v1';

export const BIBBIA_TOPIC_PRESET_COLORS = [
  { label: 'Ottanio', hex: '#0F766E' },
  { label: 'Indaco', hex: '#4F46E5' },
  { label: 'Ambra', hex: '#D97706' },
  { label: 'Turchese', hex: '#0D9488' },
  { label: 'Blu', hex: '#1E3A8A' },
  { label: 'Smeraldo', hex: '#14532D' },
  { label: 'Terracotta', hex: '#9A3412' },
  { label: 'Ardesia', hex: '#475569' },
];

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

export function normalizeBibbiaSearchText(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/\bapocalisse\b/g, 'rivelazione')
    .replace(/\bap\b/g, 'ri');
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

function normalizeTopicTags(rawTags: unknown): BibbiaTopicTag[] {
  if (!Array.isArray(rawTags)) return [];
  const cleaned: BibbiaTopicTag[] = [];
  const seen = new Set<string>();
  for (let i = 0; i < rawTags.length; i++) {
    const t = rawTags[i] as Partial<BibbiaTopicTag> | null;
    if (!t || typeof t.label !== 'string') continue;
    const label = t.label.trim();
    if (!label) continue;
    const key = label.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    cleaned.push({
      id:
        typeof t.id === 'string' && t.id.trim()
          ? t.id.trim()
          : `bm-tag-${Date.now()}-${i}`,
      label,
      color:
        typeof t.color === 'string' && t.color.trim()
          ? t.color.trim()
          : '#0F766E',
    });
  }
  return cleaned;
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
    (raw.links ?? [])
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
    entryTitle: sanitizeOptionalString(raw.entryTitle),
    sourceDate: sanitizeOptionalString(raw.sourceDate),
    publicationRef: sanitizeOptionalString(raw.publicationRef),
    duration: sanitizeOptionalString(raw.duration),
    speaker: sanitizeOptionalString(raw.speaker),
    topicTags: normalizeTopicTags(raw.topicTags),
    linkedVerses: sanitizeOptionalString(raw.linkedVerses),
    mainTheme: sanitizeOptionalString(raw.mainTheme),
    keywords: sanitizeOptionalString(raw.keywords),
    personalNotes:
      typeof raw.personalNotes === 'string' ? raw.personalNotes : undefined,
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
  topicTag?: string | 'ALL';
  onlyWithVideo?: boolean;
  onlyWithNotes?: boolean;
  morningWorshipSince2000Only: boolean;
}

export interface BibbiaMediaMatchedEntry {
  entry: BibbiaMediaEntry;
  matchedLinkIds: Set<string>;
}

export function searchAndFilterBibbiaMediaEntries(
  entries: BibbiaMediaEntry[],
  options: BibbiaMediaFilterOptions
): BibbiaMediaMatchedEntry[] {
  const rawQuery = options.searchQuery.trim();
  const normalizedQuery = normalizeBibbiaSearchText(rawQuery);
  const rawLower = rawQuery.toLowerCase();
  const verseNum = options.verseQuery.trim()
    ? Number(options.verseQuery.trim())
    : null;

  const out: BibbiaMediaMatchedEntry[] = [];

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
    if (
      options.topicTag &&
      options.topicTag !== 'ALL' &&
      !(entry.topicTags ?? []).some(
        (t) => t.label.toLowerCase() === options.topicTag!.toLowerCase()
      )
    ) {
      continue;
    }
    if (options.onlyWithNotes && !(entry.personalNotes ?? '').trim()) {
      continue;
    }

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

    if (options.onlyWithVideo && visibleLinks.length === 0) {
      continue;
    }

    // Exclude link-filtered entries if the user specifically asked for a link type or 2000+ filter and none remain
    const linkFilterActive =
      options.resourceType !== 'ALL' || options.morningWorshipSince2000Only;
    if (linkFilterActive && visibleLinks.length === 0) {
      continue;
    }

    const matchedLinkIds = new Set<string>();

    if (normalizedQuery) {
      const abbrRef = book
        ? `${book.abbr.toLowerCase()} ${entry.chapter}:${entry.verseStart}`
        : '';
      const refHaystack = `${entry.referenceLabel.toLowerCase()} ${entry.bookName.toLowerCase()} ${abbrRef} ${
        book?.abbr.toLowerCase() ?? ''
      }`;
      const matchedInReference =
        refHaystack.includes(normalizedQuery) || refHaystack.includes(rawLower);

      const entryFieldsHaystack = [
        entry.entryTitle ?? '',
        entry.sourceDate ?? '',
        entry.publicationRef ?? '',
        entry.duration ?? '',
        entry.speaker ?? '',
        entry.linkedVerses ?? '',
        entry.mainTheme ?? '',
        entry.keywords ?? '',
        entry.personalNotes ?? '',
        ...(entry.topicTags ?? []).map((t) => t.label),
      ]
        .join(' ')
        .toLowerCase();

      const matchedInEntryFields =
        entryFieldsHaystack.includes(normalizedQuery) ||
        entryFieldsHaystack.includes(rawLower);

      for (const link of visibleLinks) {
        const linkHaystack = [
          link.url,
          link.title ?? '',
          link.mainTheme ?? '',
          link.keywords ?? '',
          link.publicationRef ?? '',
          link.speaker ?? '',
          link.sourceDate ?? '',
          link.duration ?? '',
        ]
          .join(' ')
          .toLowerCase();
        if (
          linkHaystack.includes(rawLower) ||
          linkHaystack.includes(normalizedQuery)
        ) {
          matchedLinkIds.add(link.id);
        }
      }

      if (
        !matchedInReference &&
        !matchedInEntryFields &&
        matchedLinkIds.size === 0
      ) {
        continue;
      }
    }

    out.push({
      entry: {
        ...entry,
        links: visibleLinks,
      },
      matchedLinkIds,
    });
  }

  return out;
}

export function filterBibbiaMediaEntries(
  entries: BibbiaMediaEntry[],
  options: BibbiaMediaFilterOptions
): BibbiaMediaEntry[] {
  return searchAndFilterBibbiaMediaEntries(entries, options).map(
    (item) => item.entry
  );
}

interface LegacyArchivioCardShape {
  id?: unknown;
  bookIndex?: unknown;
  bookName?: unknown;
  chapter?: unknown;
  verseStart?: unknown;
  verseEnd?: unknown;
  videoLinks?: unknown;
  topicTags?: unknown;
  fullDate?: unknown;
  title?: unknown;
  mainTheme?: unknown;
  keywords?: unknown;
  publicationRef?: unknown;
  duration?: unknown;
  speaker?: unknown;
  linkedVerses?: unknown;
  personalNote?: unknown;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export function convertLegacyArchivioCardToBibbiaMediaEntry(
  rawCard: LegacyArchivioCardShape,
  fallbackIdx = 0
): BibbiaMediaEntry | null {
  if (!rawCard || typeof rawCard !== 'object') return null;

  const rawBookName =
    typeof rawCard.bookName === 'string'
      ? rawCard.bookName.trim().toLowerCase()
      : '';
  const bookSpec =
    (typeof rawCard.bookIndex === 'number'
      ? BIBLE_BOOK_BY_INDEX.get(rawCard.bookIndex)
      : undefined) ??
    (rawBookName
      ? BIBLE_CANON_BOOKS.find(
          (b) => b.name.toLowerCase() === rawBookName
        )
      : undefined);

  if (!bookSpec) return null;
  if (
    typeof rawCard.chapter !== 'number' ||
    !Number.isFinite(rawCard.chapter) ||
    rawCard.chapter < 1 ||
    typeof rawCard.verseStart !== 'number' ||
    !Number.isFinite(rawCard.verseStart) ||
    rawCard.verseStart < 1
  ) {
    return null;
  }

  const fullDate = sanitizeOptionalString(rawCard.fullDate);
  const title = sanitizeOptionalString(rawCard.title);
  const mainTheme = sanitizeOptionalString(rawCard.mainTheme);
  const keywords = sanitizeOptionalString(rawCard.keywords);
  const publicationRef = sanitizeOptionalString(rawCard.publicationRef);
  const duration = sanitizeOptionalString(rawCard.duration);
  const speaker = sanitizeOptionalString(rawCard.speaker);
  const linkedVerses = sanitizeOptionalString(rawCard.linkedVerses);
  const personalNote = sanitizeOptionalString(rawCard.personalNote);

  const rawLinks = Array.isArray(rawCard.videoLinks) ? rawCard.videoLinks : [];
  const links: BibbiaMediaLinkItem[] = [];

  for (let i = 0; i < rawLinks.length; i++) {
    const l = rawLinks[i] as { id?: unknown; url?: unknown; label?: unknown } | null;
    if (!l || typeof l.url !== 'string' || !isValidMediaUrl(l.url)) continue;
    const labelStr = sanitizeOptionalString(l.label);
    const inferredType: BibbiaMediaLinkType =
      labelStr && labelStr.toLowerCase().includes('adorazione')
        ? 'adorazione_mattutina'
        : 'video';
    links.push({
      id:
        typeof l.id === 'string' && l.id.trim()
          ? l.id.trim()
          : `bm-mig-link-${fallbackIdx}-${i}-${Date.now()}`,
      type: inferredType,
      url: l.url.trim(),
      title: labelStr ?? title,
      sourceDate: fullDate,
      mainTheme,
      keywords,
      publicationRef,
      duration,
      speaker,
    });
  }

  return normalizeBibbiaMediaEntry({
    id:
      typeof rawCard.id === 'string' && rawCard.id.trim()
        ? rawCard.id.trim()
        : `bm-mig-card-${bookSpec.index}-${rawCard.chapter}-${rawCard.verseStart}-${fallbackIdx}`,
    bookIndex: bookSpec.index,
    bookName: bookSpec.name,
    chapter: rawCard.chapter,
    verseStart: rawCard.verseStart,
    verseEnd:
      typeof rawCard.verseEnd === 'number' ? rawCard.verseEnd : undefined,
    referenceLabel: '',
    entryTitle: title,
    sourceDate: fullDate,
    publicationRef,
    duration,
    speaker,
    topicTags: normalizeTopicTags(rawCard.topicTags),
    linkedVerses,
    mainTheme,
    keywords,
    personalNotes: personalNote,
    links,
    createdAt: typeof rawCard.createdAt === 'string' ? rawCard.createdAt : '',
    updatedAt: typeof rawCard.updatedAt === 'string' ? rawCard.updatedAt : '',
  });
}

export function mergeEntriesNonDestructively(
  baseEntries: BibbiaMediaEntry[],
  incomingEntries: BibbiaMediaEntry[]
): BibbiaMediaEntry[] {
  const merged = baseEntries.map((e) => normalizeBibbiaMediaEntry(e));

  for (const incomingRaw of incomingEntries) {
    const incoming = normalizeBibbiaMediaEntry(incomingRaw);
    const existingByIdIdx = merged.findIndex((e) => e.id === incoming.id);
    if (existingByIdIdx !== -1) {
      // Exact ID match -> merge missing links, tags, and fields non-destructively
      const existing = merged[existingByIdIdx];
      const existingUrls = new Set(existing.links.map((l) => l.url));
      const newLinks = incoming.links.filter((l) => !existingUrls.has(l.url));
      const tagMap = new Map<string, BibbiaTopicTag>();
      for (const t of [...(existing.topicTags ?? []), ...(incoming.topicTags ?? [])]) {
        const key = t.label.toLowerCase();
        if (!tagMap.has(key)) tagMap.set(key, t);
      }
      const existingNote = (existing.personalNotes ?? '').trim();
      const incomingNote = (incoming.personalNotes ?? '').trim();
      const combinedNote =
        existingNote && incomingNote && !existingNote.includes(incomingNote)
          ? `${existingNote}\n${incomingNote}`
          : existingNote || incomingNote || undefined;

      merged[existingByIdIdx] = normalizeBibbiaMediaEntry({
        ...existing,
        entryTitle: existing.entryTitle ?? incoming.entryTitle,
        sourceDate: existing.sourceDate ?? incoming.sourceDate,
        publicationRef: existing.publicationRef ?? incoming.publicationRef,
        duration: existing.duration ?? incoming.duration,
        speaker: existing.speaker ?? incoming.speaker,
        mainTheme: existing.mainTheme ?? incoming.mainTheme,
        keywords: existing.keywords ?? incoming.keywords,
        linkedVerses: existing.linkedVerses ?? incoming.linkedVerses,
        personalNotes: combinedNote,
        topicTags: Array.from(tagMap.values()),
        links: [...existing.links, ...newLinks],
      });
      continue;
    }

    // Check if an identical signature already exists (same ref + same URLs + same note/title)
    const incomingUrlsKey = incoming.links
      .map((l) => l.url)
      .sort()
      .join('|');
    const duplicateSignature = merged.some((e) => {
      if (e.referenceLabel !== incoming.referenceLabel) return false;
      const existingUrlsKey = e.links
        .map((l) => l.url)
        .sort()
        .join('|');
      return (
        existingUrlsKey === incomingUrlsKey &&
        (e.entryTitle ?? '') === (incoming.entryTitle ?? '') &&
        (e.personalNotes ?? '') === (incoming.personalNotes ?? '')
      );
    });

    if (!duplicateSignature) {
      merged.push(incoming);
    }
  }

  return sortEntriesCanonically(merged);
}

export function loadBibbiaMediaEntries(): {
  entries: BibbiaMediaEntry[];
  error: string | null;
  migratedCount: number;
} {
  let primaryEntries: BibbiaMediaEntry[] = [];
  let loadError: string | null = null;

  try {
    const raw = localStorage.getItem(BIBBIA_MEDIA_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const validation = validateImportedBibbiaMediaJson(parsed);
      if (validation.ok) {
        primaryEntries = validation.entries;
      } else {
        loadError = validation.error;
      }
    }
  } catch {
    loadError = 'Errore nella lettura locale dell’archivio Bibbia Media.';
  }

  // Automatic non-destructive migration from legacy Archivio Media & Note key
  let migratedCount = 0;
  try {
    const rawLegacy = localStorage.getItem(LEGACY_ARCHIVIO_MEDIA_STORAGE_KEY);
    if (rawLegacy) {
      const parsedLegacy = JSON.parse(rawLegacy);
      const list = Array.isArray(parsedLegacy)
        ? parsedLegacy
        : parsedLegacy &&
          typeof parsedLegacy === 'object' &&
          Array.isArray((parsedLegacy as { cards?: unknown }).cards)
        ? (parsedLegacy as { cards: unknown[] }).cards
        : [];

      const converted: BibbiaMediaEntry[] = [];
      for (let i = 0; i < list.length; i++) {
        const entry = convertLegacyArchivioCardToBibbiaMediaEntry(
          list[i] as LegacyArchivioCardShape,
          i
        );
        if (entry) converted.push(entry);
      }

      if (converted.length > 0) {
        const merged = mergeEntriesNonDestructively(primaryEntries, converted);
        const saveResult = saveBibbiaMediaEntries(merged);
        if (saveResult.ok) {
          primaryEntries = merged;
          migratedCount = converted.length;
          localStorage.removeItem(LEGACY_ARCHIVIO_MEDIA_STORAGE_KEY);
          localStorage.removeItem(LEGACY_ARCHIVIO_UNDO_KEY);
        }
      } else {
        localStorage.removeItem(LEGACY_ARCHIVIO_MEDIA_STORAGE_KEY);
        localStorage.removeItem(LEGACY_ARCHIVIO_UNDO_KEY);
      }
    }
  } catch {
    // Ignore malformed legacy storage safely without losing primary entries
  }

  return { entries: primaryEntries, error: loadError, migratedCount };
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
  // Also allow importing legacy Archivio Media & Note backups ({ cards: [...] }) seamlessly
  if (
    raw &&
    typeof raw === 'object' &&
    !Array.isArray(raw) &&
    Array.isArray((raw as { cards?: unknown }).cards) &&
    !Array.isArray((raw as { entries?: unknown }).entries)
  ) {
    const cardsList = (raw as { cards: unknown[] }).cards;
    const converted: BibbiaMediaEntry[] = [];
    for (let i = 0; i < cardsList.length; i++) {
      const entry = convertLegacyArchivioCardToBibbiaMediaEntry(
        cardsList[i] as LegacyArchivioCardShape,
        i
      );
      if (!entry) {
        return {
          ok: false,
          error: `Scheda #${i + 1} non valida nel file JSON importato.`,
        };
      }
      converted.push(entry);
    }
    return { ok: true, entries: sortEntriesCanonically(converted) };
  }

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

    if (obj.links !== undefined && !Array.isArray(obj.links)) {
      return {
        ok: false,
        error: `Voce #${i + 1}: il campo "links" deve essere una lista.`,
      };
    }

    const linkList = obj.links ?? [];
    for (let j = 0; j < linkList.length; j++) {
      const link = linkList[j];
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

    const hasContent =
      linkList.length > 0 ||
      Boolean(
        sanitizeOptionalString(obj.entryTitle) ||
          sanitizeOptionalString(obj.mainTheme) ||
          sanitizeOptionalString(obj.keywords) ||
          sanitizeOptionalString(obj.personalNotes) ||
          (Array.isArray(obj.topicTags) && obj.topicTags.length > 0)
      );

    if (!hasContent) {
      return {
        ok: false,
        error: `Voce #${i + 1}: deve contenere almeno un link media, un argomento o una nota.`,
      };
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
        entryTitle: obj.entryTitle,
        sourceDate: obj.sourceDate,
        publicationRef: obj.publicationRef,
        duration: obj.duration,
        speaker: obj.speaker,
        topicTags: obj.topicTags,
        linkedVerses: obj.linkedVerses,
        mainTheme: obj.mainTheme,
        keywords: obj.keywords,
        personalNotes: obj.personalNotes,
        links: linkList,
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
