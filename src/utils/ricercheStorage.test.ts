import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  RICERCHE_STORAGE_KEY,
  RICERCHE_UNDO_SNAPSHOT_KEY,
  clearRicercheUndoSnapshot,
  filterRicercheEntries,
  isLikelyImageUrl,
  isSafeExternalUrl,
  loadRicercheEntries,
  loadRicercheUndoSnapshot,
  normalizeRicercheEntry,
  saveRicercheEntries,
  saveRicercheUndoSnapshot,
  validateImportedRicercheJson,
} from './ricercheStorage.ts';
import type { RicercheEntry } from '../types/ricerche.ts';

function createMemoryStorage() {
  const store = new Map<string, string>();
  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => {
      store.clear();
    },
  };
}

test('Ricerche storage persists in dedicated key without touching Cronologia or Bibbia Media keys', () => {
  const memory = createMemoryStorage();
  const prevStorage = globalThis.localStorage;
  Object.defineProperty(globalThis, 'localStorage', {
    value: memory,
    configurable: true,
  });

  try {
    memory.setItem('cronologia_biblica_events_v2', 'KEEP_TIMELINE');
    memory.setItem('bibbia_media_db_v1', 'KEEP_MEDIA');

    const sample: RicercheEntry[] = [
      {
        id: 'map_1',
        category: 'mappe',
        title: 'Viaggio di Abraamo da Ur a Canaan',
        periodOrYear: '1943 a.E.V.',
        routeOrRegion: 'Mesopotamia → Haran → Sichem',
        scriptureRefs: 'Gen 11:31; 12:4-6',
        mediaUrl: 'https://example.org/mappa-abraamo.png',
        personalNotes: 'Nota geografica personale',
        tags: [{ id: 't1', label: 'Itinerari', color: '#0F766E' }],
        createdAt: '2026-01-01T10:00:00.000Z',
        updatedAt: '2026-01-02T10:00:00.000Z',
      },
      {
        id: 'chart_1',
        category: 'grafici',
        title: 'Confronto intervalli chiave',
        chartPoints: [
          { id: 'c1', label: 'Creazione → Diluvio', value: 1656, unit: 'anni' },
          { id: 'c2', label: 'Patto → Esodo', value: 430, unit: 'anni' },
        ],
        personalNotes: '',
        tags: [],
        createdAt: '2026-01-03T10:00:00.000Z',
        updatedAt: '2026-01-03T10:00:00.000Z',
      },
    ];

    const saved = saveRicercheEntries(sample);
    assert.equal(saved.ok, true);
    assert.equal(memory.getItem('cronologia_biblica_events_v2'), 'KEEP_TIMELINE');
    assert.equal(memory.getItem('bibbia_media_db_v1'), 'KEEP_MEDIA');
    assert.ok(memory.getItem(RICERCHE_STORAGE_KEY));

    const loaded = loadRicercheEntries();
    assert.equal(loaded.error, null);
    assert.equal(loaded.entries.length, 2);
    assert.equal(loaded.entries[1].chartPoints?.length, 2);

    saveRicercheUndoSnapshot([sample[0]]);
    assert.ok(memory.getItem(RICERCHE_UNDO_SNAPSHOT_KEY));
    assert.equal(loadRicercheUndoSnapshot()?.length, 1);
    clearRicercheUndoSnapshot();
    assert.equal(loadRicercheUndoSnapshot(), null);
  } finally {
    Object.defineProperty(globalThis, 'localStorage', {
      value: prevStorage,
      configurable: true,
    });
  }
});

test('validateImportedRicercheJson accepts valid backups and rejects malformed entries', () => {
  const valid = validateImportedRicercheJson({
    library: 'Ricerche',
    version: 1,
    entries: [
      {
        id: 'p1',
        category: 'personaggi',
        title: 'Daniele',
        roleOrEpoch: 'Profeta in Babilonia (617–536 a.E.V.)',
        scriptureRefs: 'Da 1:1-6',
        relations: 'Contemporaneo di Ezechiele',
        personalNotes: 'Fedeltà sotto prova',
        tags: [{ id: 't1', label: 'Profeti', color: '#1E3A8A' }],
      },
    ],
  });
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.entries.length, 1);
    assert.equal(valid.entries[0].category, 'personaggi');
  }

  const invalidCat = validateImportedRicercheJson({
    entries: [{ id: 'bad', category: 'altro', title: 'Non valido' }],
  });
  assert.equal(invalidCat.ok, false);

  const invalidRoot = validateImportedRicercheJson({ foo: 'bar' });
  assert.equal(invalidRoot.ok, false);
});

test('isSafeExternalUrl blocks dangerous schemes and normalizer strips unsafe URLs', () => {
  assert.equal(isSafeExternalUrl('https://example.org/map.jpg'), true);
  assert.equal(isSafeExternalUrl('http://example.org/map'), true);
  assert.equal(isSafeExternalUrl('javascript:alert(1)'), false);
  assert.equal(isSafeExternalUrl('data:text/html,<script>1</script>'), false);
  assert.equal(isLikelyImageUrl('https://example.org/map.webp'), true);
  assert.equal(isLikelyImageUrl('https://example.org/article'), false);

  const cleaned = normalizeRicercheEntry({
    category: 'descrizioni',
    title: 'Glossario Anno Zero',
    mediaUrl: 'javascript:alert(1)',
    bodyText: 'Nessun anno zero tra 1 a.E.V. e 1 E.V.',
  });
  assert.ok(cleaned);
  assert.equal(cleaned?.mediaUrl, undefined);
});

test('filterRicercheEntries filters by category, tag, note, scripture, and linked Cronologia title', () => {
  const entries: RicercheEntry[] = [
    {
      id: '1',
      category: 'mappe',
      title: 'Rotta Esodo',
      periodOrYear: '1513 a.E.V.',
      personalNotes: 'Mar Rosso',
      tags: [{ id: 't1', label: 'Esodo', color: '#0F766E' }],
      linkedEventIds: ['ev_esodo'],
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-02T00:00:00Z',
    },
    {
      id: '2',
      category: 'descrizioni',
      title: 'Patto Davidico',
      scriptureRefs: '2Sa 7:12-16',
      keywords: 'regno, patto',
      personalNotes: 'Approfondimento messianico',
      tags: [{ id: 't2', label: 'Patti', color: '#9A3412' }],
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-03T00:00:00Z',
    },
  ];

  const lookup = new Map([['ev_esodo', 'Liberazione dall’Egitto']]);

  assert.equal(
    filterRicercheEntries(entries, {
      category: 'mappe',
      query: '',
      tagLabel: 'ALL',
      eventTitleLookup: lookup,
    }).length,
    1
  );

  assert.equal(
    filterRicercheEntries(entries, {
      category: 'ALL',
      query: 'Liberazione',
      tagLabel: 'ALL',
      eventTitleLookup: lookup,
    }).length,
    1
  );

  assert.equal(
    filterRicercheEntries(entries, {
      category: 'ALL',
      query: 'messianico',
      tagLabel: 'Patti',
      eventTitleLookup: lookup,
    }).length,
    1
  );
});

test('multi-image validation, normalization, JSON round-trip, and caption search work safely', async () => {
  const { isSafeImageDataUrl } = await import('./ricercheStorage.ts');
  const { reorderImages, sanitizeDownloadFilename } = await import(
    './ricercheImageUtils.ts'
  );

  const samplePng =
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
  const sampleWebp =
    'data:image/webp;base64,UklGRh4AAABXRUJQVlA4TBEAAAAvAAAAAAfQ//73v/+BiOh/AAA=';

  assert.equal(isSafeImageDataUrl(samplePng), true);
  assert.equal(isSafeImageDataUrl(sampleWebp), true);
  assert.equal(isSafeImageDataUrl('data:text/html;base64,PHNjcmlwdD4='), false);
  assert.equal(isSafeImageDataUrl('javascript:alert(1)'), false);

  const normalized = normalizeRicercheEntry({
    id: 'multi_1',
    category: 'mappe',
    title: 'Mappe Paolo',
    images: [
      { id: 'b', dataUrl: sampleWebp, name: 'seconda.webp', caption: 'Secondo viaggio', order: 2 },
      { id: 'bad', dataUrl: 'data:text/html;base64,PHNjcmlwdD4=', name: 'bad.html', order: 1 },
      { id: 'a', dataUrl: samplePng, name: 'prima.png', caption: 'Primo viaggio', order: 0 },
    ],
    personalNotes: '',
    tags: [],
  });

  assert.ok(normalized);
  assert.equal(normalized?.images?.length, 2);
  assert.equal(normalized?.images?.[0].id, 'a');
  assert.equal(normalized?.images?.[0].order, 0);
  assert.equal(normalized?.images?.[1].id, 'b');
  assert.equal(normalized?.images?.[1].order, 1);

  const reordered = reorderImages(normalized!.images!, 1, 0);
  assert.equal(reordered[0].id, 'b');
  assert.equal(reordered[0].order, 0);
  assert.equal(reordered[1].id, 'a');
  assert.equal(reordered[1].order, 1);

  const imported = validateImportedRicercheJson({
    library: 'Ricerche',
    version: 2,
    entries: [normalized],
  });
  assert.equal(imported.ok, true);
  if (imported.ok) {
    assert.equal(imported.entries[0].images?.length, 2);
    assert.equal(
      filterRicercheEntries(imported.entries, {
        category: 'ALL',
        query: 'Secondo viaggio',
        tagLabel: 'ALL',
      }).length,
      1
    );
  }

  assert.equal(sanitizeDownloadFilename('Mappa / Esodo?.png', samplePng), 'Mappa _ Esodo_.png');
});

test('conceptMap creation, clamping, unsafe image rejection, JSON round-trip, and node search work properly', async () => {
  const {
    createEmptyConceptMap,
    createNextConceptMapNode,
    autoArrangeConceptMapNodes,
  } = await import('./ricercheConceptMap.ts');

  const empty = createEmptyConceptMap();
  assert.equal(empty.nodes.length, 10);
  for (const node of empty.nodes) {
    assert.ok(node.x >= 4 && node.x <= 96, `node x out of bounds: ${node.x}`);
    assert.ok(node.y >= 4 && node.y <= 96, `node y out of bounds: ${node.y}`);
    assert.ok(node.targetX >= 4 && node.targetX <= 96, `targetX out of bounds: ${node.targetX}`);
    assert.ok(node.targetY >= 4 && node.targetY <= 96, `targetY out of bounds: ${node.targetY}`);
  }

  const node11 = createNextConceptMapNode(empty.nodes);
  assert.equal(empty.nodes.length, 10);
  assert.ok(node11.x >= 4 && node11.x <= 96);
  assert.ok(node11.y >= 4 && node11.y <= 96);

  const arranged10 = autoArrangeConceptMapNodes(empty.nodes);
  assert.equal(arranged10.length, 10);
  const arranged12 = autoArrangeConceptMapNodes([
    ...empty.nodes,
    node11,
    createNextConceptMapNode([...empty.nodes, node11]),
  ]);
  assert.equal(arranged12.length, 12);
  for (const node of arranged12) {
    assert.ok(node.x >= 4 && node.x <= 96);
    assert.ok(node.y >= 4 && node.y <= 96);
  }

  const samplePng =
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

  const normalized = normalizeRicercheEntry({
    id: 'cm_1',
    category: 'descrizioni',
    title: 'Tabernacolo nel deserto',
    personalNotes: '',
    tags: [],
    conceptMap: {
      centerImage: samplePng,
      centerImageName: 'tabernacolo.png',
      centerScale: 999,
      centerOffsetX: -500,
      centerOffsetY: 500,
      showArrows: true,
      arrowColor: 'not-a-color',
      nodes: [
        {
          id: 'n1',
          title: "Arca dell'Alleanza",
          description: 'Dettaglio storico nel Santissimo',
          x: -20,
          y: 150,
          targetX: 200,
          targetY: -5,
          secondaryImage: 'javascript:alert(1)',
          arrowColor: '#1E3A8A',
        },
        {
          id: 'n2',
          title: 'Altare di rame',
          description: 'Cortile esterno',
          x: 20,
          y: 80,
          targetX: 40,
          targetY: 60,
          secondaryImage: 'https://example.org/altare.jpg',
        },
        {
          id: 'n3',
          title: 'Candeliere',
          description: 'Oro battuto',
          x: 80,
          y: 50,
          targetX: 60,
          targetY: 50,
          secondaryImage: 'data:text/html;base64,PHNjcmlwdD4=',
        },
      ],
    },
  });

  assert.ok(normalized?.conceptMap);
  const cm = normalized!.conceptMap!;
  assert.equal(cm.centerImage, samplePng);
  assert.equal(cm.centerScale, 180);
  assert.equal(cm.centerOffsetX, -40);
  assert.equal(cm.centerOffsetY, 40);
  assert.equal(cm.arrowColor, '#1E3A8A');
  assert.equal(cm.nodes.length, 3);
  assert.equal(cm.nodes[0].x, 4);
  assert.equal(cm.nodes[0].y, 96);
  assert.equal(cm.nodes[0].targetX, 96);
  assert.equal(cm.nodes[0].targetY, 4);
  assert.equal(cm.nodes[0].secondaryImage, undefined);
  assert.equal(cm.nodes[0].arrowColor, '#1E3A8A');
  assert.equal(cm.nodes[1].secondaryImage, 'https://example.org/altare.jpg');
  assert.equal(cm.nodes[2].secondaryImage, undefined);

  // Reject unsafe centerImage too
  const badCenter = normalizeRicercheEntry({
    id: 'cm_bad',
    category: 'mappe',
    title: 'Bad center',
    conceptMap: {
      centerImage: 'javascript:alert(1)',
      nodes: [],
    },
  });
  assert.equal(badCenter?.conceptMap?.centerImage, undefined);

  // JSON import/export round-trip
  const imported = validateImportedRicercheJson({
    library: 'Ricerche',
    version: 2,
    entries: [normalized],
  });
  assert.equal(imported.ok, true);
  if (imported.ok) {
    assert.equal(imported.entries[0].conceptMap?.nodes.length, 3);
    assert.equal(
      filterRicercheEntries(imported.entries, {
        category: 'ALL',
        query: "Arca dell'Alleanza",
        tagLabel: 'ALL',
      }).length,
      1
    );
    assert.equal(
      filterRicercheEntries(imported.entries, {
        category: 'descrizioni',
        query: 'Santissimo',
        tagLabel: 'ALL',
      }).length,
      1
    );
    assert.equal(
      filterRicercheEntries(imported.entries, {
        category: 'mappe',
        query: 'Santissimo',
        tagLabel: 'ALL',
      }).length,
      0
    );
  }
});


