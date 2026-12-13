import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CORE_TIMELINE_EVENTS,
  INITIAL_TIMELINE_EVENTS,
} from '../data/initialEvents';
import type { TimelineEvent } from '../types/timeline';
import { sortAndComputeTimeline } from './chronology';
import { computeHorizontalChartLayout } from './horizontalChartLayout';

test('computeHorizontalChartLayout places all 18 core events monotonically with exact bands and no sub-lane overlap', () => {
  const computed = sortAndComputeTimeline(CORE_TIMELINE_EVENTS);
  const layout = computeHorizontalChartLayout(computed, 'standard');

  assert.equal(layout.bands.length, 5);
  assert.equal(layout.hasPreZone, true);
  assert.equal(layout.hasFutureZone, true);
  assert.ok(layout.eraTransitionX !== null);

  const allItems = layout.bands.flatMap((b) => b.items);
  assert.equal(allItems.length, 18);

  // Verify range detection for duration events
  const antediluvian = allItems.find((i) => i.event.id === 'antediluvian-genealogy');
  assert.ok(antediluvian);
  assert.equal(antediluvian.isRange, true);
  assert.ok(antediluvian.barEndX > antediluvian.barStartX);

  const egyptDescent = allItems.find((i) => i.event.id === 'isaac-jacob-egypt');
  assert.ok(egyptDescent);
  assert.equal(egyptDescent.isRange, true);
  assert.ok(egyptDescent.barEndX > egyptDescent.barStartX);

  // Verify eraTransitionX sits strictly between 455 a.E.V. and 29 E.V.
  const walls = allItems.find((i) => i.event.id === 'jerusalem-walls-rebuilt');
  const baptism = allItems.find((i) => i.event.id === 'jesus-baptism');
  assert.ok(walls && baptism && layout.eraTransitionX !== null);
  assert.ok(walls.anchorX < layout.eraTransitionX);
  assert.ok(layout.eraTransitionX < baptism.anchorX);

  // Verify top period band headers never overlap horizontally
  for (let b = 1; b < layout.bands.length; b++) {
    assert.ok(
      layout.bands[b].startX > layout.bands[b - 1].endX,
      `Top band "${layout.bands[b].macroEpoch}" overlapped "${layout.bands[b - 1].macroEpoch}"`
    );
  }

  // Verify zero horizontal overlap within any sub-lane of any band
  for (const band of layout.bands) {
    for (let lane = 0; lane < band.subLaneCount; lane++) {
      const laneItems = band.items
        .filter((i) => i.subLane === lane)
        .sort((a, b) => a.cardLeft - b.cardLeft);
      for (let idx = 1; idx < laneItems.length; idx++) {
        const prev = laneItems[idx - 1];
        const curr = laneItems[idx];
        const prevRight = Math.max(prev.barEndX, prev.cardLeft + prev.cardWidth);
        const currLeft = Math.min(curr.barStartX, curr.cardLeft);
        assert.ok(
          currLeft > prevRight,
          `Overlap detected in band "${band.macroEpoch}" lane ${lane}`
        );
      }
    }
  }
});

test('computeHorizontalChartLayout packs full expanded catalog without header or sub-lane overlap', () => {
  const computed = sortAndComputeTimeline(INITIAL_TIMELINE_EVENTS);
  const layout = computeHorizontalChartLayout(computed, 'standard');

  assert.equal(layout.bands.length, 5);
  const allItems = layout.bands.flatMap((b) => b.items);
  assert.equal(allItems.length, INITIAL_TIMELINE_EVENTS.length);

  // Verify range bar for Paul's missionary journey and undated neutral placement
  const paulJourney = allItems.find((i) => i.event.id === 'cat-ev-49-52-ca-paul-2nd-journey');
  assert.ok(paulJourney);
  assert.equal(paulJourney.isRange, true);
  assert.ok(paulJourney.barEndX > paulJourney.barStartX);

  const ascension = allItems.find((i) => i.event.id === 'cat-gospel-ascension-25-iyyar');
  assert.ok(ascension);
  assert.equal(ascension.dateKind, 'undated');
  assert.equal(ascension.isDated, false);

  const ev1870Range = allItems.find(
    (i) => i.event.id === 'cat-ev-1870-1875-soul-ransom-return'
  );
  assert.ok(ev1870Range);
  assert.equal(ev1870Range.isRange, true);
  assert.equal(ev1870Range.startLinear, 1870);
  assert.equal(ev1870Range.endLinear, 1875);

  const ev2020 = allItems.find(
    (i) => i.event.id === 'cat-ev-2020-king-north-south-locusts-new-covenant'
  );
  assert.ok(ev2020);
  assert.equal(ev2020.isDated, true);
  assert.ok(ev2020.cardLeft + ev2020.cardWidth < layout.futureZoneX);

  const ev2026 = allItems.find(
    (i) => i.event.id === 'cat-ev-2026-doctrinal-clarifications'
  );
  assert.ok(ev2026);
  assert.equal(ev2026.isDated, true);
  assert.ok(ev2026.cardLeft + ev2026.cardWidth < layout.futureZoneX);

  for (let b = 1; b < layout.bands.length; b++) {
    assert.ok(layout.bands[b].startX > layout.bands[b - 1].endX);
  }

  for (const band of layout.bands) {
    for (let lane = 0; lane < band.subLaneCount; lane++) {
      const laneItems = band.items
        .filter((i) => i.subLane === lane)
        .sort((a, b) => a.cardLeft - b.cardLeft);
      for (let idx = 1; idx < laneItems.length; idx++) {
        const prev = laneItems[idx - 1];
        const curr = laneItems[idx];
        const prevRight = Math.max(prev.barEndX, prev.cardLeft + prev.cardWidth);
        const currLeft = Math.min(curr.barStartX, curr.cardLeft);
        assert.ok(currLeft > prevRight);
      }
    }
  }
});

test('computeHorizontalChartLayout renders only user-filtered bands and handles missing numeric dates neutrally', () => {
  const customOnly: TimelineEvent[] = [
    {
      id: 'custom-1',
      title: 'Evento datato',
      era: 'EV',
      year: 50,
      macroEpoch: 'Era Messianica e Moderna',
      shortDescription: 'Solo titolo breve',
      detailedDescription: '',
      parallelInfo: '',
      personalNotes: '',
      color: 'lapis',
      tags: [],
      media: [],
    },
    {
      id: 'custom-undated',
      title: 'Evento senza anno numerico',
      era: 'EV',
      year: null,
      macroEpoch: 'Era Messianica e Moderna',
      shortDescription: 'Senza data numerica',
      detailedDescription: '',
      parallelInfo: '',
      personalNotes: '',
      color: 'slate',
      tags: [],
      media: [],
    },
  ];

  const computed = sortAndComputeTimeline(customOnly);
  const layout = computeHorizontalChartLayout(computed, 'compact');

  assert.equal(layout.bands.length, 1);
  assert.equal(layout.bands[0].macroEpoch, 'Era Messianica e Moderna');
  assert.equal(layout.eraTransitionX, null);

  const undated = layout.bands[0].items.find(
    (i) => i.event.id === 'custom-undated'
  );
  assert.ok(undated);
  assert.equal(undated.isDated, false);
  assert.equal(undated.dateKind, 'undated');
});
