import test from 'node:test';
import assert from 'node:assert/strict';
import { BIBLE_CANON_BOOKS, formatCanonicalReference } from '../data/bibleCanon';
import {
  BIBBIA_MEDIA_STORAGE_KEY,
  convertLegacyArchivioCardToBibbiaMediaEntry,
  extractSourceYear,
  filterBibbiaMediaEntries,
  LEGACY_ARCHIVIO_MEDIA_STORAGE_KEY,
  loadBibbiaMediaEntries,
  mergeEntriesNonDestructively,
  parseSourceDateSortKey,
  searchAndFilterBibbiaMediaEntries,
  sortEntriesCanonically,
  sortLinksChronologically,
  validateImportedBibbiaMediaJson,
} from './bibbiaMediaStorage';
import type { BibbiaMediaEntry } from '../types/bibbiaMedia';

test('BIBLE_CANON_BOOKS spans all 66 canonical books from Genesi (1) to Rivelazione (66)', () => {
  assert.equal(BIBLE_CANON_BOOKS.length, 66);
  assert.equal(BIBLE_CANON_BOOKS[0].name, 'Genesi');
  assert.equal(BIBLE_CANON_BOOKS[0].chapters, 50);
  assert.equal(BIBLE_CANON_BOOKS[65].name, 'Rivelazione');
  assert.equal(BIBLE_CANON_BOOKS[65].chapters, 22);
  assert.equal(formatCanonicalReference('Genesi', 1, 1), 'Genesi 1:1');
  assert.equal(
    formatCanonicalReference('Rivelazione', 22, 20, 21),
    'Rivelazione 22:20-21'
  );
});

test('sortLinksChronologically orders links from oldest to newest and puts undated last', () => {
  const sorted = sortLinksChronologically([
    { id: '3', type: 'video', url: 'https://example.com/no-date' },
    {
      id: '2',
      type: 'adorazione_mattutina',
      url: 'https://example.com/2023',
      sourceDate: '2023-06-15',
    },
    {
      id: '1',
      type: 'adorazione_mattutina',
      url: 'https://example.com/1998',
      sourceDate: '1998-03-10',
    },
    {
      id: '4',
      type: 'link',
      url: 'https://example.com/2015',
      sourceDate: '14 maggio 2015',
    },
  ]);

  assert.deepEqual(
    sorted.map((l) => l.id),
    ['1', '4', '2', '3']
  );
  assert.equal(parseSourceDateSortKey('14 maggio 2015'), 20150514);
  assert.equal(extractSourceYear('1998-03-10'), 1998);
});

test('sortEntriesCanonically orders Genesi 1:1 before Salmi and Rivelazione 22:21', () => {
  const raw: BibbiaMediaEntry[] = [
    {
      id: 'rev',
      bookIndex: 66,
      bookName: 'Rivelazione',
      chapter: 22,
      verseStart: 21,
      referenceLabel: 'Rivelazione 22:21',
      links: [{ id: 'a', type: 'link', url: 'https://example.com/rev' }],
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-01T00:00:00Z',
    },
    {
      id: 'gen',
      bookIndex: 1,
      bookName: 'Genesi',
      chapter: 1,
      verseStart: 1,
      referenceLabel: 'Genesi 1:1',
      links: [{ id: 'b', type: 'video', url: 'https://example.com/gen' }],
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-01T00:00:00Z',
    },
  ];

  const sorted = sortEntriesCanonically(raw);
  assert.deepEqual(
    sorted.map((e) => e.referenceLabel),
    ['Genesi 1:1', 'Rivelazione 22:21']
  );
});

test('morning worship 2000+ filter excludes pre-2000 items while keeping 2000+ items and validating JSON', () => {
  const validated = validateImportedBibbiaMediaJson({
    entries: [
      {
        bookIndex: 1,
        bookName: 'Genesi',
        chapter: 1,
        verseStart: 1,
        links: [
          {
            id: 'old-mw',
            type: 'adorazione_mattutina',
            url: 'https://example.com/mw-1999',
            sourceDate: '1999-11-20',
            title: 'Adorazione 1999',
          },
          {
            id: 'new-mw',
            type: 'adorazione_mattutina',
            url: 'https://example.com/mw-2021',
            sourceDate: '2021-04-05',
            title: 'Adorazione 2021',
          },
        ],
      },
    ],
  });

  assert.equal(validated.ok, true);
  if (!validated.ok) return;

  const filtered = filterBibbiaMediaEntries(validated.entries, {
    testament: 'ALL',
    bookIndex: 'ALL',
    chapter: 'ALL',
    verseQuery: '',
    searchQuery: '',
    resourceType: 'adorazione_mattutina',
    morningWorshipSince2000Only: true,
  });

  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].links.length, 1);
  assert.equal(filtered[0].links[0].id, 'new-mw');
});

test('searchAndFilterBibbiaMediaEntries matches link URLs, Gv 3:16 abbreviations, Apocalisse alias, topic tags, and note-only cards', () => {
  const entries = sortEntriesCanonically([
    {
      id: 'john316',
      bookIndex: 43,
      bookName: 'Giovanni',
      chapter: 3,
      verseStart: 16,
      referenceLabel: 'Giovanni 3:16',
      entryTitle: 'Amore di Dio',
      topicTags: [{ id: 't1', label: 'Riscatto', color: '#0F766E' }],
      personalNotes: 'Nota personale riscatto',
      links: [
        {
          id: 'vid-jw',
          type: 'video',
          url: 'https://www.jw.org/it/biblioteca/video/#it/mediaitems/VODBiblePrinciples/pub-jwbvod_202205_1_VIDEO',
          title: 'Video sul riscatto',
        },
      ],
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-01T00:00:00Z',
    },
    {
      id: 'rev2221',
      bookIndex: 66,
      bookName: 'Rivelazione',
      chapter: 22,
      verseStart: 21,
      referenceLabel: 'Rivelazione 22:21',
      personalNotes: 'Nota finale senza video',
      links: [],
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-01T00:00:00Z',
    },
  ]);

  const urlMatch = searchAndFilterBibbiaMediaEntries(entries, {
    testament: 'ALL',
    bookIndex: 'ALL',
    chapter: 'ALL',
    verseQuery: '',
    searchQuery: 'jwbvod_202205',
    resourceType: 'ALL',
    morningWorshipSince2000Only: false,
  });
  assert.equal(urlMatch.length, 1);
  assert.equal(urlMatch[0].entry.id, 'john316');
  assert.equal(urlMatch[0].matchedLinkIds.has('vid-jw'), true);

  const abbrMatch = searchAndFilterBibbiaMediaEntries(entries, {
    testament: 'ALL',
    bookIndex: 'ALL',
    chapter: 'ALL',
    verseQuery: '',
    searchQuery: 'Gv 3:16',
    resourceType: 'ALL',
    morningWorshipSince2000Only: false,
  });
  assert.equal(abbrMatch.length, 1);
  assert.equal(abbrMatch[0].entry.referenceLabel, 'Giovanni 3:16');

  const apocalisseMatch = searchAndFilterBibbiaMediaEntries(entries, {
    testament: 'ALL',
    bookIndex: 'ALL',
    chapter: 'ALL',
    verseQuery: '',
    searchQuery: 'Apocalisse 22:21',
    resourceType: 'ALL',
    morningWorshipSince2000Only: false,
  });
  assert.equal(apocalisseMatch.length, 1);
  assert.equal(apocalisseMatch[0].entry.referenceLabel, 'Rivelazione 22:21');

  const noteOnlyMatch = searchAndFilterBibbiaMediaEntries(entries, {
    testament: 'ALL',
    bookIndex: 'ALL',
    chapter: 'ALL',
    verseQuery: '',
    searchQuery: '',
    resourceType: 'ALL',
    onlyWithNotes: true,
    onlyWithVideo: false,
    topicTag: 'Riscatto',
    morningWorshipSince2000Only: false,
  });
  assert.equal(noteOnlyMatch.length, 1);
  assert.equal(noteOnlyMatch[0].entry.id, 'john316');
});

test('non-destructive migration merges archivio_scritturale_media_v1 into bibbia_media_db_v1 without duplicates or loss', () => {
  const store = new Map<string, string>();
  const origLocalStorage = (globalThis as { localStorage?: Storage }).localStorage;

  (globalThis as unknown as { localStorage: Storage }).localStorage = {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };

  try {
    const existingBibbiaEntry: BibbiaMediaEntry = {
      id: 'existing-1',
      bookIndex: 1,
      bookName: 'Genesi',
      chapter: 1,
      verseStart: 1,
      referenceLabel: 'Genesi 1:1',
      links: [
        {
          id: 'link-gen',
          type: 'adorazione_mattutina',
          url: 'https://example.com/gen1',
          sourceDate: '2020-01-01',
        },
      ],
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-01T00:00:00Z',
    };

    store.set(BIBBIA_MEDIA_STORAGE_KEY, JSON.stringify([existingBibbiaEntry]));
    store.set(
      LEGACY_ARCHIVIO_MEDIA_STORAGE_KEY,
      JSON.stringify([
        {
          id: 'arch-1',
          bookIndex: 43,
          bookName: 'Giovanni',
          chapter: 3,
          verseStart: 16,
          referenceLabel: 'Giovanni 3:16',
          videoLinks: [
            {
              id: 'v1',
              url: 'https://www.jw.org/it/video-giovanni-3-16',
              label: 'Adorazione mattutina Gv 3:16',
            },
          ],
          topicTags: [{ id: 't1', label: 'Riscatto', color: '#0F766E' }],
          fullDate: '2022-05-14',
          title: 'Dio ha tanto amato il mondo',
          speaker: 'Oratore Test',
          personalNote: 'Nota migrata intatta',
          createdAt: '2026-02-01T00:00:00Z',
          updatedAt: '2026-02-01T00:00:00Z',
        },
      ])
    );

    const loaded = loadBibbiaMediaEntries();
    assert.equal(loaded.error, null);
    assert.equal(loaded.migratedCount, 1);
    assert.equal(loaded.entries.length, 2);
    assert.equal(loaded.entries[0].referenceLabel, 'Genesi 1:1');
    assert.equal(loaded.entries[1].referenceLabel, 'Giovanni 3:16');
    assert.equal(loaded.entries[1].personalNotes, 'Nota migrata intatta');
    assert.equal(loaded.entries[1].topicTags?.[0]?.label, 'Riscatto');
    assert.equal(loaded.entries[1].links[0].type, 'adorazione_mattutina');
    assert.equal(store.get(LEGACY_ARCHIVIO_MEDIA_STORAGE_KEY), undefined);

    // Importing legacy { cards: [...] } JSON also succeeds
    const converted = convertLegacyArchivioCardToBibbiaMediaEntry({
      id: 'c2',
      bookIndex: 66,
      bookName: 'Rivelazione',
      chapter: 21,
      verseStart: 4,
      personalNote: 'Fine delle lacrime',
      videoLinks: [],
    });
    assert.ok(converted);
    const mergedAgain = mergeEntriesNonDestructively(loaded.entries, [
      converted!,
      loaded.entries[1],
    ]);
    assert.equal(mergedAgain.length, 3);
  } finally {
    if (origLocalStorage) {
      (globalThis as unknown as { localStorage: Storage }).localStorage =
        origLocalStorage;
    } else {
      delete (globalThis as { localStorage?: Storage }).localStorage;
    }
  }
});
