import type { ComputedTimelineEvent, EraType, MacroEpoch } from '../types/timeline';
import { parseYearFromDisplayDate, toLinearYear } from './chronology';

export type ChartZoomLevel = 'compact' | 'standard' | 'wide';

export interface ChartItemLayout {
  event: ComputedTimelineEvent;
  index: number;
  isDated: boolean;
  isRange: boolean;
  dateKind: 'dated' | 'pre' | 'future' | 'undated';
  startLinear: number | null;
  endLinear: number | null;
  anchorX: number;
  barStartX: number;
  barEndX: number;
  cardLeft: number;
  cardWidth: number;
  subLane: number;
}

export interface ChartBandLayout {
  macroEpoch: MacroEpoch;
  startX: number;
  endX: number;
  dateRangeLabel: string;
  subLaneCount: number;
  items: ChartItemLayout[];
}

export interface ChartAxisTick {
  linearYear: number;
  x: number;
  label: string;
}

export interface HorizontalChartLayout {
  totalWidth: number;
  hasPreZone: boolean;
  preZoneX: number;
  hasFutureZone: boolean;
  futureZoneX: number;
  eraTransitionX: number | null;
  axisTicks: ChartAxisTick[];
  bands: ChartBandLayout[];
}

const ZOOM_CONFIG: Record<
  ChartZoomLevel,
  {
    zoomFactor: number;
    minAnchorGap: number;
    pointCardWidth: number;
    minRangeCardWidth: number;
  }
> = {
  compact: {
    zoomFactor: 0.78,
    minAnchorGap: 42,
    pointCardWidth: 204,
    minRangeCardWidth: 204,
  },
  standard: {
    zoomFactor: 1.06,
    minAnchorGap: 56,
    pointCardWidth: 248,
    minRangeCardWidth: 248,
  },
  wide: {
    zoomFactor: 1.52,
    minAnchorGap: 72,
    pointCardWidth: 292,
    minRangeCardWidth: 292,
  },
};

function parseDisplayOverrideRange(
  era: EraType,
  displayDateOverride?: string
): { startLinear: number; endLinear: number } | null {
  if ((era !== 'AEV' && era !== 'EV') || !displayDateOverride) {
    return null;
  }
  const match = displayDateOverride
    .trim()
    .match(/^(?:ca\.|a\.|d\.)?\s*(\d+)\s*[–\-/]\s*(\d+)\s*(a\.E\.V\.|E\.V\.)?/i);
  if (!match) return null;

  const first = Number(match[1]);
  let second = Number(match[2]);
  if (!Number.isFinite(first) || !Number.isFinite(second) || first <= 0 || second <= 0) {
    return null;
  }
  // Handle shorthand ranges such as "1870-75 E.V." -> 1875
  if (era === 'EV' && first >= 1000 && second < 100) {
    const centuryPrefix = Math.floor(first / 100) * 100;
    second = centuryPrefix + second;
  }
  const lin1 = toLinearYear(era, first);
  const lin2 = toLinearYear(era, second);
  if (lin1 === lin2) return null;
  return {
    startLinear: Math.min(lin1, lin2),
    endLinear: Math.max(lin1, lin2),
  };
}

export function extractEventSpan(event: ComputedTimelineEvent): {
  isDated: boolean;
  isRange: boolean;
  dateKind: 'dated' | 'pre' | 'future' | 'undated';
  startLinear: number | null;
  endLinear: number | null;
  anchorLinear: number | null;
} {
  if (event.era === 'PRE_CREATION') {
    return {
      isDated: false,
      isRange: false,
      dateKind: 'pre',
      startLinear: null,
      endLinear: null,
      anchorLinear: null,
    };
  }
  if (event.era === 'FUTURE') {
    return {
      isDated: false,
      isRange: false,
      dateKind: 'future',
      startLinear: null,
      endLinear: null,
      anchorLinear: null,
    };
  }
  const effectiveYear =
    event.year != null && Number.isFinite(event.year) && event.year > 0
      ? event.year
      : parseYearFromDisplayDate(event.era, event.displayDateOverride);

  if (effectiveYear == null || !Number.isFinite(effectiveYear) || effectiveYear <= 0) {
    return {
      isDated: false,
      isRange: false,
      dateKind: 'undated',
      startLinear: null,
      endLinear: null,
      anchorLinear: null,
    };
  }

  const primaryLinear = toLinearYear(event.era, effectiveYear);

  if (
    event.endYear != null &&
    Number.isFinite(event.endYear) &&
    event.endYear > 0 &&
    event.endYear !== event.year
  ) {
    const endLin = toLinearYear(event.era, event.endYear);
    return {
      isDated: true,
      isRange: true,
      dateKind: 'dated',
      startLinear: Math.min(primaryLinear, endLin),
      endLinear: Math.max(primaryLinear, endLin),
      anchorLinear: primaryLinear,
    };
  }

  const overrideRange = parseDisplayOverrideRange(
    event.era,
    event.displayDateOverride
  );
  if (overrideRange) {
    return {
      isDated: true,
      isRange: true,
      dateKind: 'dated',
      startLinear: overrideRange.startLinear,
      endLinear: overrideRange.endLinear,
      anchorLinear: primaryLinear,
    };
  }

  return {
    isDated: true,
    isRange: false,
    dateKind: 'dated',
    startLinear: primaryLinear,
    endLinear: primaryLinear,
    anchorLinear: primaryLinear,
  };
}

function formatAxisTickLabel(linearYear: number): string {
  if (linearYear <= 0) {
    return `${-linearYear + 1} a.E.V.`;
  }
  return `${linearYear} E.V.`;
}

/**
 * Computes an adaptive proportional-clamped horizontal chart layout strictly
 * from the provided chronological events without adding any external data.
 */
export function computeHorizontalChartLayout(
  events: ComputedTimelineEvent[],
  zoom: ChartZoomLevel = 'standard'
): HorizontalChartLayout {
  const cfg = ZOOM_CONFIG[zoom];
  const spans = events.map((ev, index) => ({
    event: ev,
    index,
    ...extractEventSpan(ev),
  }));

  const hasPreZone = spans.some((s) => s.dateKind === 'pre');
  const hasFutureZone = spans.some(
    (s) => s.dateKind === 'future' || s.dateKind === 'undated'
  );

  const uniqueAnchors = Array.from(
    new Set(
      spans.flatMap((s) =>
        s.isDated && s.startLinear !== null && s.endLinear !== null
          ? [s.startLinear, s.endLinear]
          : []
      )
    )
  ).sort((a, b) => a - b);

  const LEFT_PAD = 28;
  const PRE_ZONE_WIDTH = cfg.pointCardWidth + 40;
  const FUTURE_ZONE_WIDTH = cfg.pointCardWidth + 44;
  const RIGHT_PAD = 36;

  const preZoneX = LEFT_PAD;
  const datedStartX = hasPreZone ? LEFT_PAD + PRE_ZONE_WIDTH : LEFT_PAD;

  const anchorXMap = new Map<number, number>();
  let cursorX = datedStartX;

  for (let i = 0; i < uniqueAnchors.length; i++) {
    const yr = uniqueAnchors[i];
    if (i > 0) {
      const prevYr = uniqueAnchors[i - 1];
      const deltaYears = Math.max(1, yr - prevYr);
      const stepPx = Math.max(
        cfg.minAnchorGap,
        Math.round((24 + Math.pow(deltaYears, 0.56) * 7.2) * cfg.zoomFactor)
      );
      cursorX += stepPx;
    }
    anchorXMap.set(yr, cursorX);
  }

  // Era transition marker between 1 a.E.V. (linear <= 0) and 1 E.V. (linear >= 1)
  let eraTransitionX: number | null = null;
  const lastAevAnchor = [...uniqueAnchors].reverse().find((y) => y <= 0);
  const firstEvAnchor = uniqueAnchors.find((y) => y >= 1);
  if (lastAevAnchor !== undefined && firstEvAnchor !== undefined) {
    const xAev = anchorXMap.get(lastAevAnchor)!;
    const xEv = anchorXMap.get(firstEvAnchor)!;
    const ratio = (0.5 - lastAevAnchor) / (firstEvAnchor - lastAevAnchor);
    eraTransitionX = Math.round(xAev + (xEv - xAev) * ratio);
  }

  const lastDatedX =
    uniqueAnchors.length > 0
      ? anchorXMap.get(uniqueAnchors[uniqueAnchors.length - 1])!
      : datedStartX;

  const futureZoneX =
    uniqueAnchors.length > 0
      ? lastDatedX + cfg.pointCardWidth + 32
      : datedStartX;

  // Build axis ticks from anchors with generous spacing so high-contrast date pills never overlap
  const minTickSpacing =
    zoom === 'compact' ? 136 : zoom === 'standard' ? 122 : 112;
  const axisTicks: ChartAxisTick[] = [];
  let lastTickLabelX = -Infinity;
  for (let i = 0; i < uniqueAnchors.length; i++) {
    const yr = uniqueAnchors[i];
    const x = anchorXMap.get(yr)!;
    const isLast = i === uniqueAnchors.length - 1;
    if (x - lastTickLabelX >= minTickSpacing) {
      axisTicks.push({
        linearYear: yr,
        x,
        label: formatAxisTickLabel(yr),
      });
      lastTickLabelX = x;
    } else if (isLast && axisTicks.length > 1) {
      axisTicks[axisTicks.length - 1] = {
        linearYear: yr,
        x,
        label: formatAxisTickLabel(yr),
      };
      lastTickLabelX = x;
    }
  }

  // Group events into macroEpoch bands preserving chronological order
  const bandOrder: MacroEpoch[] = [];
  const bandItemsMap = new Map<MacroEpoch, typeof spans>();

  for (const item of spans) {
    if (!bandItemsMap.has(item.event.macroEpoch)) {
      bandOrder.push(item.event.macroEpoch);
      bandItemsMap.set(item.event.macroEpoch, []);
    }
    bandItemsMap.get(item.event.macroEpoch)!.push(item);
  }

  let maxRightEdge = hasFutureZone
    ? futureZoneX + FUTURE_ZONE_WIDTH
    : lastDatedX + cfg.pointCardWidth + RIGHT_PAD;

  const bands: ChartBandLayout[] = bandOrder.map((macroEpoch) => {
    const group = bandItemsMap.get(macroEpoch)!;
    // Track rightmost X occupied in each sub-lane for collision-free horizontal packing
    const subLaneRightEdges: number[] = [];
    const LANE_GAP_PX = 18;

    const laidOutItems: ChartItemLayout[] = group.map((item) => {
      let anchorX: number;
      let barStartX: number;
      let barEndX: number;
      let cardWidth: number;
      let cardLeft: number;

      if (item.isDated && item.startLinear !== null && item.endLinear !== null) {
        barStartX = anchorXMap.get(item.startLinear)!;
        barEndX = anchorXMap.get(item.endLinear)!;
        anchorX =
          item.anchorLinear !== null
            ? anchorXMap.get(item.anchorLinear)!
            : barStartX;

        if (item.isRange) {
          const spanPx = Math.max(20, barEndX - barStartX);
          cardWidth = Math.max(spanPx, cfg.minRangeCardWidth);
          cardLeft = barStartX;
        } else {
          cardWidth = cfg.pointCardWidth;
          cardLeft = anchorX;
        }
      } else if (item.dateKind === 'pre') {
        anchorX = preZoneX;
        barStartX = preZoneX;
        barEndX = preZoneX + cfg.pointCardWidth;
        cardWidth = cfg.pointCardWidth;
        cardLeft = preZoneX;
      } else {
        anchorX = futureZoneX;
        barStartX = futureZoneX;
        barEndX = futureZoneX + cfg.pointCardWidth;
        cardWidth = cfg.pointCardWidth;
        cardLeft = futureZoneX;
      }

      const itemLeftBound = Math.min(anchorX, barStartX, cardLeft);
      const itemRightBound = Math.max(barEndX, cardLeft + cardWidth);

      let assignedLane = subLaneRightEdges.findIndex(
        (rightEdge) => itemLeftBound >= rightEdge + LANE_GAP_PX
      );
      if (assignedLane === -1) {
        assignedLane = subLaneRightEdges.length;
        subLaneRightEdges.push(itemRightBound);
      } else {
        subLaneRightEdges[assignedLane] = itemRightBound;
      }

      maxRightEdge = Math.max(maxRightEdge, itemRightBound + RIGHT_PAD);

      return {
        event: item.event,
        index: item.index,
        isDated: item.isDated,
        isRange: item.isRange,
        dateKind: item.dateKind,
        startLinear: item.startLinear,
        endLinear: item.endLinear,
        anchorX,
        barStartX,
        barEndX,
        cardLeft,
        cardWidth,
        subLane: assignedLane,
      };
    });

    const rawStartX = Math.min(...laidOutItems.map((i) => Math.min(i.barStartX, i.anchorX)));
    const rawEndX = Math.max(
      ...laidOutItems.map((i) => Math.max(i.barEndX, i.cardLeft + i.cardWidth))
    );

    const firstDate = group[0].event.displayDate;
    const lastDate = group[group.length - 1].event.displayDate;
    const dateRangeLabel =
      group.length === 1 || firstDate === lastDate
        ? firstDate
        : `${firstDate} → ${lastDate}`;

    return {
      macroEpoch,
      startX: rawStartX,
      endX: rawEndX,
      dateRangeLabel,
      subLaneCount: Math.max(1, subLaneRightEdges.length),
      items: laidOutItems,
    };
  });

  // Ensure top period band headers never overlap horizontally
  const BAND_HEADER_GAP = 6;
  const MIN_BAND_HEADER_WIDTH = 136;
  for (let i = 0; i < bands.length; i++) {
    if (i > 0) {
      bands[i].startX = Math.max(
        bands[i].startX,
        bands[i - 1].endX + BAND_HEADER_GAP
      );
    }
    if (i < bands.length - 1) {
      const nextRawStart = bands[i + 1].startX;
      const availableEnd = nextRawStart - BAND_HEADER_GAP;
      if (availableEnd >= bands[i].startX + MIN_BAND_HEADER_WIDTH) {
        bands[i].endX = Math.min(bands[i].endX, availableEnd);
      } else {
        bands[i].endX = bands[i].startX + MIN_BAND_HEADER_WIDTH;
      }
    } else {
      bands[i].endX = Math.max(
        bands[i].endX,
        bands[i].startX + MIN_BAND_HEADER_WIDTH
      );
    }
  }

  return {
    totalWidth: Math.max(760, Math.round(maxRightEdge)),
    hasPreZone,
    preZoneX,
    hasFutureZone,
    futureZoneX,
    eraTransitionX,
    axisTicks,
    bands,
  };
}
