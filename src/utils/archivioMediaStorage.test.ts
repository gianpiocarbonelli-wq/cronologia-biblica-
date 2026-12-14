import test from 'node:test';
import assert from 'node:assert/strict';
import {
  searchAndFilterArchivioCards,
  sortArchivioCardsCanonically,
  validateImportedArchivioJson,
} from './archivioMediaStorage';
import type { ArchivioMediaCard } from '../types/archivioMedia';

test('sortArchivioCardsCanonically orders Genesi 1:1 through Rivelazione 22:21 and preserves multiple notes on same verse', () => {
  const cards: ArchivioMediaCard[] = [
    {
      id: 'rev-1',
      bookIndex: 66,
      bookName: 'Rivelazione',
      chapter: 22,
      verseStart: 21,
      referenceLabel: 'Rivelazione 22:21',
      videoLinks: [],
      topicTags: [],
      personalNote: 'Nota finale',
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-01T00:00:00Z',
    },
    {
      id: 'gen-2',
      bookIndex: 1,
      bookName: 'Genesi',
      chapter: 1,
      verseStart: 1,
      referenceLabel: 'Genesi 1:1',
      videoLinks: [],
      topicTags: [],
      personalNote: 'Seconda scheda Gen 1:1',
      createdAt: '2026-01-02T00:00:00Z',
      updatedAt: '2026-01-02T00:00:00Z',
    },
    {
      id: 'gen-1',
      bookIndex: 1,
      bookName: 'Genesi',
      chapter: 1,
      verseStart: 1,
      referenceLabel: 'Genesi 1:1',
      videoLinks: [],
      topicTags: [],
      personalNote: 'Prima scheda Gen 1:1',
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-01T00:00:00Z',
    },
  ];

  const sorted = sortArchivioCardsCanonically(cards);
  assert.deepEqual(
    sorted.map((c) => c.id),
    ['gen-1', 'gen-2', 'rev-1']
  );
});

test('searchAndFilterArchivioCards searches verse abbreviations, Apocalisse alias, and words inside specific video link URLs', () => {
  const validated = validateImportedArchivioJson({
    cards: [
      {
        id: 'john-3-16',
        bookIndex: 43,
        bookName: 'Giovanni',
        chapter: 3,
        verseStart: 16,
        title: 'Amore di Dio e riscatto',
        videoLinks: [
          {
            id: 'lnk-a',
            url: 'https://www.jw.org/it/biblioteca/video/#it/mediaitems/VODBiblePrinciples/pub-jwbvod_202205_1_VIDEO',
            label: 'Principi biblici sul riscatto',
          },
          {
            id: 'lnk-b',
            url: 'https://www.jw.org/it/ricerca/?q=fede',
            label: 'Altro approfondimento',
          },
        ],
        topicTags: [{ id: 't1', label: 'Riscatto', color: '#4F46E5' }],
        personalNote: 'Appunto su Giovanni 3:16',
      },
      {
        id: 'rev-22-21',
        bookIndex: 66,
        bookName: 'Rivelazione',
        chapter: 22,
        verseStart: 21,
        videoLinks: [],
        topicTags: [],
        personalNote: 'Conclusione canonica',
      },
    ],
  });

  assert.equal(validated.ok, true);
  if (!validated.ok) return;

  // Match inside specific URL slug/id
  const urlMatches = searchAndFilterArchivioCards(validated.cards, {
    bookIndex: 'ALL',
    chapter: 'ALL',
    verseQuery: '',
    topicTag: 'ALL',
    onlyWithVideo: false,
    onlyWithNote: false,
    searchQuery: 'jwbvod_202205',
  });
  assert.equal(urlMatches.length, 1);
  assert.equal(urlMatches[0].card.id, 'john-3-16');
  assert.equal(urlMatches[0].matchedLinkIds.has('lnk-a'), true);
  assert.equal(urlMatches[0].matchedLinkIds.has('lnk-b'), false);

  // Match abbreviation "Gv 3:16"
  const abbrMatches = searchAndFilterArchivioCards(validated.cards, {
    bookIndex: 'ALL',
    chapter: 'ALL',
    verseQuery: '',
    topicTag: 'ALL',
    onlyWithVideo: false,
    onlyWithNote: false,
    searchQuery: 'Gv 3:16',
  });
  assert.equal(abbrMatches.length, 1);
  assert.equal(abbrMatches[0].matchedInReference, true);

  // Match alias "Apocalisse 22:21" -> Rivelazione 22:21
  const aliasMatches = searchAndFilterArchivioCards(validated.cards, {
    bookIndex: 'ALL',
    chapter: 'ALL',
    verseQuery: '',
    topicTag: 'ALL',
    onlyWithVideo: false,
    onlyWithNote: false,
    searchQuery: 'Apocalisse 22:21',
  });
  assert.equal(aliasMatches.length, 1);
  assert.equal(aliasMatches[0].card.id, 'rev-22-21');
});
