import test from 'node:test';
import assert from 'node:assert/strict';
import { BIBLE_CANON_BOOKS, formatCanonicalReference } from '../data/bibleCanon';
import {
  extractSourceYear,
  filterBibbiaMediaEntries,
  parseSourceDateSortKey,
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
