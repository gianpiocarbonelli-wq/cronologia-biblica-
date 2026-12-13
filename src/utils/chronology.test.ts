import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractVimeoId,
  extractYouTubeId,
  filterTimelineEvents,
  formatItalianNumber,
  inferWorldHistoryForEvent,
  sortAndComputeTimeline,
  toLinearYear,
  validateImportedTimelineJson,
} from './chronology';
import { generateChronologyQuiz } from './quizGenerator';
import {
  CORE_TIMELINE_EVENTS,
  INITIAL_TIMELINE_EVENTS,
} from '../data/initialEvents';
import type { TimelineEvent } from '../types/timeline';

test('toLinearYear handles transition from 1 a.E.V. to 1 E.V. without year zero', () => {
  assert.equal(toLinearYear('AEV', 4026), -4025);
  assert.equal(toLinearYear('AEV', 1), 0);
  assert.equal(toLinearYear('EV', 1), 1);
  assert.equal(toLinearYear('EV', 1989), 1989);

  // 4026 a.E.V. to 1989 E.V. = 6014 years
  assert.equal(toLinearYear('EV', 1989) - toLinearYear('AEV', 4026), 6014);
  // 455 a.E.V. to 29 E.V. = 483 years (69 weeks of years)
  assert.equal(toLinearYear('EV', 29) - toLinearYear('AEV', 455), 483);
});

test('original 18 core events remain unaltered and compute exact historical intervals', () => {
  const computed = sortAndComputeTimeline(CORE_TIMELINE_EVENTS);
  assert.equal(computed.length, 18);
  assert.equal(computed[0].id, 'creative-days');
  assert.equal(computed[1].id, 'adam-creation');
  assert.equal(computed[17].id, 'revelation-final-events');

  const flood = computed.find((e) => e.id === 'flood-start');
  assert.ok(flood);
  assert.equal(flood.yearsFromAdam, 1656);

  const abraham = computed.find((e) => e.id === 'abrahamic-covenant');
  assert.ok(abraham);
  assert.equal(abraham.yearsFromAdam, 2083);

  const egyptDescent = computed.find((e) => e.id === 'isaac-jacob-egypt');
  assert.ok(egyptDescent);
  assert.equal(egyptDescent.yearsFromPrevious, 215);
  assert.equal(egyptDescent.displayDate, '1918 – 1728 a.E.V.');

  const exodus = computed.find((e) => e.id === 'exodus-law-covenant');
  assert.ok(exodus);
  assert.equal(exodus.yearsFromPrevious, 215); // 215 in Canaan + 215 in Egypt = 430

  const promisedLand = computed.find((e) => e.id === 'promised-land-judges');
  assert.ok(promisedLand);
  assert.equal(promisedLand.yearsFromPrevious, 40);

  const temple = computed.find((e) => e.id === 'solomon-temple');
  assert.ok(temple);
  assert.equal(temple.yearsFromPrevious, 439); // 479 total from Exodus

  const division = computed.find((e) => e.id === 'kingdom-division');
  assert.ok(division);
  assert.equal(division.yearsFromPrevious, 37);

  const desolation = computed.find((e) => e.id === 'jerusalem-desolation');
  assert.ok(desolation);
  assert.equal(desolation.yearsFromPrevious, 390);

  const returnExile = computed.find((e) => e.id === 'return-from-exile');
  assert.ok(returnExile);
  assert.equal(returnExile.yearsFromPrevious, 70);

  const walls = computed.find((e) => e.id === 'jerusalem-walls-rebuilt');
  assert.ok(walls);
  assert.equal(walls.yearsFromPrevious, 82);

  const baptism = computed.find((e) => e.id === 'jesus-baptism');
  assert.ok(baptism);
  assert.equal(baptism.yearsFromPrevious, 483);

  const revelation = computed.find((e) => e.id === 'revelation-writing');
  assert.ok(revelation);
  assert.equal(revelation.yearsFromPrevious, 67);

  const modernRef = computed.find((e) => e.id === 'modern-chronological-reference');
  assert.ok(modernRef);
  assert.equal(modernRef.yearsFromAdam, 6014);
});

test('inserting new events in AEV or EV auto-reorders and recalculates surrounding intervals', () => {
  const customAev: TimelineEvent = {
    id: 'babel-peleg',
    title: 'Divisione a Babele (Peleg)',
    era: 'AEV',
    year: 2269,
    macroEpoch: 'Patriarchi e Legge',
    shortDescription: 'Nascita di Peleg',
    detailedDescription: 'Dettagli',
    parallelInfo: '',
    personalNotes: '',
    color: 'bronze',
    tags: [],
    media: [],
  };

  const customEv: TimelineEvent = {
    id: 'pentecost-33',
    title: 'Morte, Risurrezione e Pentecoste',
    era: 'EV',
    year: 33,
    macroEpoch: 'Era Messianica e Moderna',
    shortDescription: '33 E.V.',
    detailedDescription: 'Dettagli',
    parallelInfo: '',
    personalNotes: '',
    color: 'lapis',
    tags: [],
    media: [],
  };

  const computed = sortAndComputeTimeline([
    ...CORE_TIMELINE_EVENTS,
    customEv,
    customAev,
  ]);

  const idxPeleg = computed.findIndex((e) => e.id === 'babel-peleg');
  const idxBabelPost = computed.findIndex((e) => e.id === 'postdiluvian-babel');
  const idxAbraham = computed.findIndex((e) => e.id === 'abrahamic-covenant');
  assert.equal(idxPeleg, idxBabelPost + 1);
  assert.equal(idxAbraham, idxPeleg + 1);
  assert.equal(computed[idxPeleg].yearsFromPrevious, 99); // 2368 -> 2269
  assert.equal(computed[idxAbraham].yearsFromPrevious, 326); // 2269 -> 1943

  const idxPentecost = computed.findIndex((e) => e.id === 'pentecost-33');
  const idxBaptism = computed.findIndex((e) => e.id === 'jesus-baptism');
  const idxRev = computed.findIndex((e) => e.id === 'revelation-writing');
  assert.equal(idxPentecost, idxBaptism + 1);
  assert.equal(idxRev, idxPentecost + 1);
  assert.equal(computed[idxPentecost].yearsFromPrevious, 4); // 29 -> 33
  assert.equal(computed[idxRev].yearsFromPrevious, 63); // 33 -> 96

  // Check world history inference for custom 33 E.V. event
  const inferred = inferWorldHistoryForEvent(computed[idxPentecost]);
  assert.equal(inferred.civilization, 'Impero Romano');
});

test('search and filtering work across parallelInfo, worldHistory, notes, tags, and macroEpoch', () => {
  const computed = sortAndComputeTimeline(CORE_TIMELINE_EVENTS);

  const byParallel = filterTimelineEvents(computed, {
    query: 'masoretico',
    macroEpoch: 'ALL',
    tagLabel: 'ALL',
  });
  assert.ok(byParallel.length >= 2);

  const byArchaeology = filterTimelineEvents(computed, {
    query: 'Cilindro di Ciro',
    macroEpoch: 'ALL',
    tagLabel: 'ALL',
  });
  assert.equal(byArchaeology.length, 1);
  assert.equal(byArchaeology[0].id, 'return-from-exile');

  const byEpoch = filterTimelineEvents(computed, {
    query: '',
    macroEpoch: 'Regni ed Esilio',
    tagLabel: 'ALL',
  });
  assert.equal(byEpoch.length, 5);

  const byTag = filterTimelineEvents(computed, {
    query: '',
    macroEpoch: 'ALL',
    tagLabel: 'Profezia',
  });
  assert.equal(byTag.length, 5);
});

test('video extractors, JSON validation, and dynamic quiz generator work cleanly', () => {
  assert.equal(formatItalianNumber(6014), '6.014');
  assert.equal(
    extractYouTubeId('https://www.youtube.com/watch?v=dQw4w9WgXcQ'),
    'dQw4w9WgXcQ'
  );
  assert.equal(extractYouTubeId('https://youtu.be/abc123XYZ'), 'abc123XYZ');
  assert.equal(extractVimeoId('https://vimeo.com/76979871'), '76979871');
  assert.equal(
    extractVimeoId('https://player.vimeo.com/video/76979871'),
    '76979871'
  );
  assert.equal(extractYouTubeId('https://example.com/video'), null);

  const badJson = validateImportedTimelineJson({ events: [] });
  assert.equal(badJson.ok, false);

  const goodJson = validateImportedTimelineJson({
    events: CORE_TIMELINE_EVENTS,
  });
  assert.equal(goodJson.ok, true);

  const computed = sortAndComputeTimeline(CORE_TIMELINE_EVENTS);
  const quiz = generateChronologyQuiz(computed, {
    macroEpoch: 'Regni ed Esilio',
    maxQuestions: 6,
    seed: 101,
  });
  assert.equal(quiz.length, 6);
  for (const q of quiz) {
    assert.equal(q.macroEpoch, 'Regni ed Esilio');
    assert.equal(q.options.length, 4);
    assert.equal(new Set(q.options).size, 4);
    assert.ok(q.correctIndex >= 0 && q.correctIndex < 4);
    assert.ok(q.explanation.length > 10);
  }
});

test('expanded catalog preserves unique IDs, exact undated Gospel entries, and full Hebrew/Greek book metadata', () => {
  const ids = INITIAL_TIMELINE_EVENTS.map((e) => e.id);
  assert.equal(new Set(ids).size, INITIAL_TIMELINE_EVENTS.length);
  assert.ok(INITIAL_TIMELINE_EVENTS.length >= 160);

  const computed = sortAndComputeTimeline(INITIAL_TIMELINE_EVENTS);
  assert.equal(computed[0].id, 'creative-days');
  assert.equal(computed[computed.length - 1].id, 'revelation-final-events');

  const ascension = computed.find((e) => e.id === 'cat-gospel-ascension-25-iyyar');
  assert.ok(ascension);
  assert.equal(ascension.displayDate, '25 iyyar');
  assert.equal(ascension.yearsFromAdam, null);
  assert.equal(ascension.yearsFromPrevious, null);

  const appearances = computed.find((e) => e.id === 'cat-gospel-appearances');
  assert.ok(appearances);
  assert.equal(appearances.displayDate, 'Senza data esplicita');
  assert.equal(appearances.yearsFromAdam, null);
  assert.equal(appearances.yearsFromPrevious, null);

  const modernRef = computed.find((e) => e.id === 'modern-chronological-reference');
  assert.ok(modernRef);
  assert.equal(modernRef.yearsFromAdam, 6014);

  const fullValidation = validateImportedTimelineJson({
    events: INITIAL_TIMELINE_EVENTS,
  });
  assert.equal(fullValidation.ok, true);

  for (const query of [
    'Melchisedec',
    'Susa, Elam',
    'Filemone',
    '25 iyyar',
    'Agur',
    'Plinio il Giovane',
    '1985',
    'Warwick',
    'Muro di Berlino',
  ]) {
    const matches = filterTimelineEvents(computed, {
      query,
      macroEpoch: 'ALL',
      tagLabel: 'ALL',
    });
    assert.ok(matches.length >= 1, `Expected search match for "${query}"`);
  }

  const aurora1895 = computed.find((e) => e.id === 'cat-ev-1895-dawn-circles-elders');
  assert.ok(aurora1895);
  assert.equal(aurora1895.displayDate, '1895 (nel file 1985) E.V.');
  assert.equal(aurora1895.year, 1895);

  const johnDeath = computed.find((e) => e.id === 'cat-ev-100-ca-john-death');
  assert.ok(johnDeath);
  assert.equal(johnDeath.title, 'Giovanni, ultimo degli apostoli, muore');

  const agrippaDeath = computed.find(
    (e) => e.id === 'cat-ev-100-ca-herod-agrippa-ii-death'
  );
  assert.ok(agrippaDeath);
  assert.equal(agrippaDeath.displayDate, 'ca. 100 E.V.');

  const berlin1989 = computed.find(
    (e) => e.id === 'cat-ev-1989-berlin-wall-poland-conventions'
  );
  assert.ok(berlin1989);
});

test('structured optional detail fields are searchable and preserved across JSON export/import without breaking legacy data', () => {
  const enrichedEvent: TimelineEvent = {
    id: 'custom-enriched',
    title: 'Evento personalizzato con dettagli',
    era: 'AEV',
    year: 1473,
    macroEpoch: 'Patriarchi e Legge',
    shortDescription: 'Sintesi evento',
    detailedDescription: 'Dettagli completi',
    parallelInfo: 'Sincronismo personale inserito',
    charactersRoles: 'Giosuè, Caleb e i capi tribù',
    placesItineraries: 'Pianure di Moab → Giordano → Ghilgal',
    calculationDetails: '40 anni dall’Esodo del 1513 a.E.V.',
    personalNotes: 'Nota di approfondimento',
    color: 'forest',
    tags: [],
    media: [],
  };

  const validated = validateImportedTimelineJson({
    events: [enrichedEvent, ...CORE_TIMELINE_EVENTS.slice(0, 2)],
  });
  assert.equal(validated.ok, true);
  if (!validated.ok) return;

  assert.equal(validated.events[0].charactersRoles, 'Giosuè, Caleb e i capi tribù');
  assert.equal(
    validated.events[0].placesItineraries,
    'Pianure di Moab → Giordano → Ghilgal'
  );
  assert.equal(
    validated.events[0].calculationDetails,
    '40 anni dall’Esodo del 1513 a.E.V.'
  );
  // Legacy items without optional fields keep them undefined
  assert.equal(validated.events[1].charactersRoles, undefined);

  const computed = sortAndComputeTimeline(validated.events);
  for (const query of ['capi tribù', 'Ghilgal', '1513 a.E.V.']) {
    const hits = filterTimelineEvents(computed, {
      query,
      macroEpoch: 'ALL',
      tagLabel: 'ALL',
    });
    assert.equal(hits.length, 1);
    assert.equal(hits[0].id, 'custom-enriched');
  }
});

import {
  applyDoctrinalClarificationsNonDestructively,
  DOCTRINAL_CLARIFICATION_SPECS,
} from '../data/doctrinalClarifications1870_2026';

test('handles NaN safely and sorts ca., hyphen, slash, d., and 1895 (nel file 1985) E.V. formats monotonically up to 2026 E.V.', () => {
  assert.equal(Number.isNaN(toLinearYear('EV', Number.NaN)), false);

  const computed = sortAndComputeTimeline(INITIAL_TIMELINE_EVENTS);
  const datedEv = computed.filter((e) => e.era === 'EV' && Number.isFinite(e.sortKey));
  assert.equal(datedEv[0].year, 29);
  assert.equal(datedEv[datedEv.length - 1].year, 2026);
  assert.equal(
    datedEv[datedEv.length - 1].id,
    'cat-ev-2026-doctrinal-clarifications'
  );
  assert.equal(computed[computed.length - 1].id, 'revelation-final-events');

  for (let i = 1; i < datedEv.length; i++) {
    assert.ok(Number.isFinite(datedEv[i].sortKey));
    assert.ok(datedEv[i].sortKey >= datedEv[i - 1].sortKey);
  }

  // d. 1919 E.V. must sort strictly after 1919 E.V.
  const idx1919 = computed.findIndex(
    (e) => e.id === 'cat-ev-1919-release-cedar-point-golden-age'
  );
  const idxAfter1919 = computed.findIndex(
    (e) => e.id === 'cat-ev-1919-after-christian-work'
  );
  assert.ok(idx1919 !== -1 && idxAfter1919 !== -1);
  assert.ok(idxAfter1919 > idx1919);

  // Fallback sorting when year is null but displayDateOverride has E.V. format
  const overrideOnlyEvents: TimelineEvent[] = [
    {
      id: 'ov-1895',
      title: 'Circoli 1895',
      era: 'EV',
      year: null,
      displayDateOverride: '1895 (nel file 1985) E.V.',
      macroEpoch: 'Era Messianica e Moderna',
      shortDescription: '1895',
      detailedDescription: '',
      parallelInfo: '',
      personalNotes: '',
      color: 'forest',
      tags: [],
      media: [],
    },
    {
      id: 'ov-1497',
      title: 'Vasco 1497-1499',
      era: 'EV',
      year: null,
      displayDateOverride: '1497-1499 E.V.',
      macroEpoch: 'Era Messianica e Moderna',
      shortDescription: '1497-1499',
      detailedDescription: '',
      parallelInfo: '',
      personalNotes: '',
      color: 'slate',
      tags: [],
      media: [],
    },
    {
      id: 'ov-1818',
      title: 'Morrison 1818/1819',
      era: 'EV',
      year: null,
      displayDateOverride: '1818/1819 E.V.',
      macroEpoch: 'Era Messianica e Moderna',
      shortDescription: '1818/1819',
      detailedDescription: '',
      parallelInfo: '',
      personalNotes: '',
      color: 'bronze',
      tags: [],
      media: [],
    },
    {
      id: 'ov-100',
      title: 'ca. 100 E.V.',
      era: 'EV',
      year: null,
      displayDateOverride: 'ca. 100 E.V.',
      macroEpoch: 'Era Messianica e Moderna',
      shortDescription: 'ca. 100',
      detailedDescription: '',
      parallelInfo: '',
      personalNotes: '',
      color: 'slate',
      tags: [],
      media: [],
    },
    {
      id: 'ov-25-iyyar',
      title: '25 iyyar senza anno',
      era: 'EV',
      year: null,
      displayDateOverride: '25 iyyar',
      macroEpoch: 'Era Messianica e Moderna',
      shortDescription: '25 iyyar',
      detailedDescription: '',
      parallelInfo: '',
      personalNotes: '',
      color: 'gold',
      tags: [],
      media: [],
    },
  ];

  const sortedOverrides = sortAndComputeTimeline(overrideOnlyEvents);
  assert.deepEqual(
    sortedOverrides.map((e) => e.id),
    ['ov-100', 'ov-1497', 'ov-1818', 'ov-1895', 'ov-25-iyyar']
  );
  assert.equal(sortedOverrides[4].yearsFromAdam, null);
});

test('1870-2026 doctrinal clarifications merge non-destructively, preserve user fields, and are strictly idempotent', () => {
  assert.equal(INITIAL_TIMELINE_EVENTS.length, 415);

  const missingKeys = [
    '1907',
    'd. 1919',
    '1929',
    '1930',
    '1962',
    '1979',
    '1983',
    '1988',
    '1996',
    '1998',
    '2021',
    '2022',
    '2023',
    '2024',
    '2025',
    '2026',
  ];
  for (const key of missingKeys) {
    const spec = DOCTRINAL_CLARIFICATION_SPECS.find((s) => s.key === key);
    assert.ok(spec, `Missing spec for ${key}`);
    const ev = INITIAL_TIMELINE_EVENTS.find((e) => e.id === spec.newEventId);
    assert.ok(ev, `Expected inserted event for ${key}`);
    assert.equal(ev.macroEpoch, 'Era Messianica e Moderna');
  }

  // Verify existing events keep original titles/dates while gaining clarifications
  const ev1870Range = INITIAL_TIMELINE_EVENTS.find(
    (e) => e.id === 'cat-ev-1870-1875-soul-ransom-return'
  );
  assert.ok(ev1870Range);
  assert.equal(ev1870Range.displayDateOverride, '1870-75 E.V.');
  assert.ok(ev1870Range.detailedDescription.includes('kr 28'));

  const ev1895 = INITIAL_TIMELINE_EVENTS.find(
    (e) => e.id === 'cat-ev-1895-dawn-circles-elders'
  );
  assert.ok(ev1895);
  assert.equal(ev1895.displayDateOverride, '1895 (nel file 1985) E.V.');
  assert.ok(ev1895.detailedDescription.includes('kr 118-119, 123, 129'));

  const ev2026 = INITIAL_TIMELINE_EVENTS.find(
    (e) => e.id === 'cat-ev-2026-doctrinal-clarifications'
  );
  assert.ok(ev2026);
  assert.ok(ev2026.detailedDescription.includes('w26.02 30-31; w26.12 27'));
  assert.ok(ev2026.detailedDescription.includes('w26.06 31'));
  assert.ok(ev2026.detailedDescription.includes('w26.09 3-4'));

  // Simulate user's customized existing localStorage event for 1881 (custom title, notes, color, tag, media)
  const customUser1881: TimelineEvent = {
    id: 'cat-ev-1881-zions-watch-tower-society',
    title: 'Titolo personalizzato 1881',
    era: 'EV',
    year: 1881,
    macroEpoch: 'Era Messianica e Moderna',
    shortDescription: 'Sintesi personale',
    detailedDescription: 'Descrizione personale iniziale',
    parallelInfo: '',
    personalNotes: 'Nota personale intoccabile',
    color: 'terracotta',
    tags: [{ id: 'custom-tag', label: 'Studio Personale', color: '#78350F' }],
    media: [{ id: 'm-1', type: 'link', url: 'https://example.com', title: 'Link salvato' }],
  };

  const mergedCustom = applyDoctrinalClarificationsNonDestructively([customUser1881]);
  const updated1881 = mergedCustom.find((e) => e.id === customUser1881.id);
  assert.ok(updated1881);
  assert.equal(updated1881.title, 'Titolo personalizzato 1881');
  assert.equal(updated1881.shortDescription, 'Sintesi personale');
  assert.equal(updated1881.personalNotes, 'Nota personale intoccabile');
  assert.equal(updated1881.color, 'terracotta');
  assert.deepEqual(updated1881.tags, customUser1881.tags);
  assert.deepEqual(updated1881.media, customUser1881.media);
  assert.ok(updated1881.detailedDescription.startsWith('Descrizione personale iniziale'));
  assert.ok(updated1881.detailedDescription.includes('• anima: jv 127; w87 15/9 29'));

  // Idempotence: applying twice produces zero duplicates and identical output
  const secondPass = applyDoctrinalClarificationsNonDestructively(mergedCustom);
  assert.deepEqual(secondPass, mergedCustom);
});
