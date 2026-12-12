import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
} from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Pencil,
  Trash2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type {
  ComputedTimelineEvent,
  TimelineEditableDetailsPatch,
} from '../types/timeline';
import { formatItalianNumber } from '../utils/chronology';
import {
  computeHorizontalChartLayout,
  type ChartZoomLevel,
} from '../utils/horizontalChartLayout';
import { CARD_COLOR_MAP } from '../utils/themeTokens';
import { TimelineEventDetails } from './TimelineEventDetails';

interface HorizontalTimelineProps {
  events: ComputedTimelineEvent[];
  selectedEventId: string | null;
  onSelectEvent: (id: string) => void;
  expandedIds: Record<string, boolean>;
  onToggleExpand: (id: string) => void;
  onEdit: (event: ComputedTimelineEvent) => void;
  onDelete: (event: ComputedTimelineEvent) => void;
  onUpdatePersonalNotes: (id: string, notes: string) => void;
  onUpdateEventFields?: (
    id: string,
    patch: TimelineEditableDetailsPatch
  ) => void;
  onSelectTagFilter: (tagLabel: string) => void;
  selectedTag: string | 'ALL';
}

const DRAG_IGNORE_SELECTOR =
  'a, input, textarea, select, option, label, iframe, [data-no-drag="true"]';

const SUB_LANE_HEIGHT = 58;
const BAND_HEADER_HEIGHT = 25;
const BAND_BOTTOM_PAD = 8;

export function HorizontalTimeline({
  events,
  selectedEventId,
  onSelectEvent,
  expandedIds,
  onToggleExpand,
  onEdit,
  onDelete,
  onUpdatePersonalNotes,
  onUpdateEventFields,
  onSelectTagFilter,
  selectedTag,
}: HorizontalTimelineProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const detailPanelRef = useRef<HTMLElement | null>(null);
  const itemRefs = useRef<Record<string, HTMLElement | null>>({});
  const quickJumpRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const [zoomLevel, setZoomLevel] = useState<ChartZoomLevel>('standard');

  // Drag-to-scroll state
  const dragStateRef = useRef<{
    active: boolean;
    startX: number;
    startScrollLeft: number;
    moved: boolean;
  }>({
    active: false,
    startX: 0,
    startScrollLeft: 0,
    moved: false,
  });
  const [isDragging, setIsDragging] = useState(false);

  const chartLayout = useMemo(
    () => computeHorizontalChartLayout(events, zoomLevel),
    [events, zoomLevel]
  );

  // Resolve active event gracefully
  const activeIndex = Math.max(
    0,
    events.findIndex((e) => e.id === selectedEventId)
  );
  const activeEvent = events[activeIndex] ?? null;
  const isPanelOpen = activeEvent ? Boolean(expandedIds[activeEvent.id]) : false;

  const scrollItemIntoView = useCallback((id: string) => {
    const itemEl = itemRefs.current[id];
    if (itemEl) {
      itemEl.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
    const jumpEl = quickJumpRefs.current[id];
    if (jumpEl) {
      jumpEl.scrollIntoView({
        behavior: 'smooth',
        inline: 'nearest',
        block: 'nearest',
      });
    }
  }, []);

  const handleSelectAndScroll = useCallback(
    (id: string) => {
      onSelectEvent(id);
      scrollItemIntoView(id);
    },
    [onSelectEvent, scrollItemIntoView]
  );

  const handleItemActivate = useCallback(
    (id: string) => {
      if (dragStateRef.current.moved) return;
      const willOpen = !expandedIds[id] || activeEvent?.id !== id;
      onToggleExpand(id);
      scrollItemIntoView(id);
      if (willOpen) {
        window.requestAnimationFrame(() => {
          detailPanelRef.current?.scrollIntoView({
            behavior: 'smooth',
            block: 'nearest',
          });
        });
      }
    },
    [activeEvent?.id, expandedIds, onToggleExpand, scrollItemIntoView]
  );

  // Mouse wheel vertical -> horizontal scroll conversion (non-passive)
  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;

    const handleWheel = (e: WheelEvent) => {
      if (el.scrollWidth <= el.clientWidth) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        target.tagName === 'TEXTAREA' &&
        target.scrollHeight > target.clientHeight
      ) {
        return;
      }

      if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && e.deltaY !== 0) {
        const atStart = el.scrollLeft <= 0 && e.deltaY < 0;
        const atEnd =
          el.scrollLeft + el.clientWidth >= el.scrollWidth - 1 && e.deltaY > 0;
        if (!atStart && !atEnd) {
          e.preventDefault();
          el.scrollLeft += e.deltaY;
        }
      }
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [events.length, zoomLevel]);

  // Global mousemove / mouseup listeners during drag-to-scroll
  useEffect(() => {
    const handleMouseMove = (e: globalThis.MouseEvent) => {
      const state = dragStateRef.current;
      const el = trackRef.current;
      if (!state.active || !el) return;

      const deltaX = e.clientX - state.startX;
      if (Math.abs(deltaX) > 5) {
        state.moved = true;
      }
      if (state.moved) {
        el.scrollLeft = state.startScrollLeft - deltaX;
      }
    };

    const handleMouseUp = () => {
      if (!dragStateRef.current.active) return;
      dragStateRef.current.active = false;
      setIsDragging(false);
      window.setTimeout(() => {
        dragStateRef.current.moved = false;
      }, 0);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  const handleTrackMouseDown = (e: MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest(DRAG_IGNORE_SELECTOR)) return;

    const el = trackRef.current;
    if (!el) return;

    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startScrollLeft: el.scrollLeft,
      moved: false,
    };
    setIsDragging(true);
  };

  const scrollTrackBy = (direction: 'left' | 'right') => {
    const el = trackRef.current;
    if (!el) return;
    const distance = Math.max(300, Math.round(el.clientWidth * 0.65));
    el.scrollBy({
      left: direction === 'left' ? -distance : distance,
      behavior: 'smooth',
    });
  };

  const handleStepEvent = (direction: 'prev' | 'next') => {
    if (events.length === 0) return;
    const targetIdx =
      direction === 'prev'
        ? Math.max(0, activeIndex - 1)
        : Math.min(events.length - 1, activeIndex + 1);
    const targetEv = events[targetIdx];
    if (targetEv) {
      handleSelectAndScroll(targetEv.id);
    }
  };

  const handleTrackKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('input, textarea, select')) return;

    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handleStepEvent('prev');
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleStepEvent('next');
    }
  };

  if (events.length === 0) return null;

  const activeAdamSpan =
    activeEvent?.yearsFromAdam == null
      ? null
      : activeEvent.yearsFromAdam === 0
      ? 'Anno 0 umano (4026 a.E.V.)'
      : activeEvent.yearsFromAdam > 0
      ? `${formatItalianNumber(activeEvent.yearsFromAdam)} anni dalla creazione di Adamo`
      : `${formatItalianNumber(Math.abs(activeEvent.yearsFromAdam))} anni prima della creazione di Adamo`;

  const activePrevSpan =
    activeEvent?.yearsFromPrevious != null && activeEvent.previousEventTitle
      ? activeEvent.yearsFromPrevious === 0
        ? `Stesso anno di "${activeEvent.previousEventTitle}"`
        : `+${formatItalianNumber(activeEvent.yearsFromPrevious)} anni da "${activeEvent.previousEventTitle}"`
      : null;

  return (
    <div className="space-y-4">
      {/* Compact Navigation, Zoom & Quick-Jump Bar */}
      <div className="print:hidden rounded-lg border border-[#E5DFD3] bg-[#FFFFFF] p-3 dark:border-[#2A313C] dark:bg-[#161B22]">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#F2EEE6] dark:border-[#212834]">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleStepEvent('prev')}
              disabled={activeIndex === 0}
              aria-label="Evento precedente"
              className="inline-flex items-center gap-1 rounded-md border border-[#E5DFD3] bg-[#FBF9F5] px-2.5 py-1.5 text-xs font-medium text-[#1C1917] hover:bg-[#F2EEE6] disabled:opacity-40 disabled:cursor-not-allowed dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8] dark:hover:bg-[#212834] cursor-pointer"
            >
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Precedente</span>
            </button>

            <span
              className="px-2 font-mono text-xs font-semibold tabular-nums text-[#57534E] dark:text-[#9CA3AF]"
              aria-live="polite"
            >
              {activeIndex + 1} / {events.length}
            </span>

            <button
              type="button"
              onClick={() => handleStepEvent('next')}
              disabled={activeIndex >= events.length - 1}
              aria-label="Evento successivo"
              className="inline-flex items-center gap-1 rounded-md border border-[#E5DFD3] bg-[#FBF9F5] px-2.5 py-1.5 text-xs font-medium text-[#1C1917] hover:bg-[#F2EEE6] disabled:opacity-40 disabled:cursor-not-allowed dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8] dark:hover:bg-[#212834] cursor-pointer"
            >
              <span>Successivo</span>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Scale / Zoom Controls */}
            <div
              role="group"
              aria-label="Scala orizzontale della linea del tempo"
              className="inline-flex items-center rounded-md border border-[#E5DFD3] bg-[#F7F4EE] p-0.5 dark:border-[#2A313C] dark:bg-[#0D1117]"
            >
              <button
                type="button"
                onClick={() => setZoomLevel('compact')}
                aria-pressed={zoomLevel === 'compact'}
                className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium cursor-pointer ${
                  zoomLevel === 'compact'
                    ? 'bg-[#FFFFFF] text-[#1C1917] shadow-xs dark:bg-[#212834] dark:text-[#F3F0E8]'
                    : 'text-[#57534E] hover:text-[#1C1917] dark:text-[#9CA3AF] dark:hover:text-[#F3F0E8]'
                }`}
              >
                <ZoomOut className="h-3 w-3" aria-hidden="true" />
                <span>Compatta</span>
              </button>
              <button
                type="button"
                onClick={() => setZoomLevel('standard')}
                aria-pressed={zoomLevel === 'standard'}
                className={`rounded px-2 py-1 text-[11px] font-medium cursor-pointer ${
                  zoomLevel === 'standard'
                    ? 'bg-[#FFFFFF] text-[#1C1917] shadow-xs dark:bg-[#212834] dark:text-[#F3F0E8]'
                    : 'text-[#57534E] hover:text-[#1C1917] dark:text-[#9CA3AF] dark:hover:text-[#F3F0E8]'
                }`}
              >
                Standard
              </button>
              <button
                type="button"
                onClick={() => setZoomLevel('wide')}
                aria-pressed={zoomLevel === 'wide'}
                className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium cursor-pointer ${
                  zoomLevel === 'wide'
                    ? 'bg-[#FFFFFF] text-[#1C1917] shadow-xs dark:bg-[#212834] dark:text-[#F3F0E8]'
                    : 'text-[#57534E] hover:text-[#1C1917] dark:text-[#9CA3AF] dark:hover:text-[#F3F0E8]'
                }`}
              >
                <ZoomIn className="h-3 w-3" aria-hidden="true" />
                <span>Estesa</span>
              </button>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => scrollTrackBy('left')}
                aria-label="Scorri linea del tempo a sinistra"
                className="inline-flex items-center gap-1 rounded-md border border-[#E5DFD3] bg-[#FBF9F5] px-2.5 py-1.5 text-xs font-medium text-[#44403C] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#CBD5E1] dark:hover:bg-[#212834] cursor-pointer"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Scorri</span>
              </button>
              <button
                type="button"
                onClick={() => scrollTrackBy('right')}
                aria-label="Scorri linea del tempo a destra"
                className="inline-flex items-center gap-1 rounded-md border border-[#E5DFD3] bg-[#FBF9F5] px-2.5 py-1.5 text-xs font-medium text-[#44403C] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#CBD5E1] dark:hover:bg-[#212834] cursor-pointer"
              >
                <span className="hidden sm:inline">Scorri</span>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Chronological Quick-Jump Strip */}
        <nav
          aria-label="Salto rapido alle date della cronologia"
          className="timeline-scroll mt-2.5 flex items-center gap-1.5 overflow-x-auto pb-1"
        >
          {events.map((ev, idx) => {
            const isSelected = activeEvent?.id === ev.id;
            const palette = CARD_COLOR_MAP[ev.color] ?? CARD_COLOR_MAP.lapis;
            return (
              <button
                key={`jump-${ev.id}`}
                ref={(node) => {
                  quickJumpRefs.current[ev.id] = node;
                }}
                type="button"
                onClick={() => handleSelectAndScroll(ev.id)}
                aria-current={isSelected ? 'step' : undefined}
                title={`${ev.displayDate} — ${ev.title}`}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  isSelected
                    ? 'border-[#1E3A8A] bg-[#1E3A8A] text-white dark:border-[#D97706] dark:bg-[#D97706] dark:text-[#0D1117]'
                    : 'border-[#E5DFD3] bg-[#FBF9F5] text-[#44403C] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#CBD5E1] dark:hover:bg-[#212834]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{
                    backgroundColor: isSelected ? 'currentColor' : palette.hex,
                  }}
                />
                <span className="font-mono tabular-nums opacity-75">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="font-mono tabular-nums">{ev.displayDate}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Horizontal Banded & Parallel-Track Timeline Chart */}
      <div className="overflow-hidden rounded-lg border border-[#E5DFD3] bg-[#FFFFFF] shadow-xs dark:border-[#2A313C] dark:bg-[#161B22]">
        <div
          ref={trackRef}
          tabIndex={0}
          role="region"
          aria-label="Asse cronologico orizzontale a fasce temporali e livelli paralleli"
          onMouseDown={handleTrackMouseDown}
          onKeyDown={handleTrackKeyDown}
          data-testid="timeline-horizontal-container"
          className={`timeline-scroll relative overflow-x-auto focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]/40 dark:focus-visible:ring-[#D97706]/50 ${
            isDragging ? 'cursor-grabbing select-none' : 'cursor-grab'
          }`}
        >
          <div
            className="relative"
            style={{ width: `${chartLayout.totalWidth}px` }}
          >
            {/* 1. Period Bands Strip along the top axis (strictly derived from user macroEpochs) */}
            <div
              aria-label="Fasce temporali dei periodi"
              className="relative h-11 border-b border-[#E5DFD3] bg-[#F7F4EE] dark:border-[#2A313C] dark:bg-[#11161F]"
            >
              {chartLayout.bands.map((band, bIdx) => {
                const bandWidth = Math.max(120, band.endX - band.startX);
                const showDates = bandWidth >= 280;
                return (
                  <div
                    key={`top-band-${band.macroEpoch}`}
                    title={`${band.macroEpoch} (${band.dateRangeLabel})`}
                    className={`absolute top-1.5 bottom-1.5 flex items-center justify-between gap-2 overflow-hidden rounded border px-2.5 text-[11px] ${
                      bIdx % 2 === 0
                        ? 'border-[#D6CEBE] bg-[#FFFFFF]/90 text-[#1C1917] dark:border-[#2A313C] dark:bg-[#161B22] dark:text-[#F3F0E8]'
                        : 'border-[#D6CEBE] bg-[#EFE9DC]/80 text-[#1C1917] dark:border-[#2A313C] dark:bg-[#1B222D] dark:text-[#F3F0E8]'
                    }`}
                    style={{
                      left: `${band.startX}px`,
                      width: `${bandWidth}px`,
                    }}
                  >
                    <span className="truncate font-semibold">
                      {band.macroEpoch}
                    </span>
                    {showDates && (
                      <span className="shrink-0 font-mono text-[10px] tabular-nums text-[#57534E] dark:text-[#9CA3AF]">
                        {band.dateRangeLabel}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* 2. Continuous Time Axis Ruler */}
            <div
              aria-label="Scala delle date cronologiche"
              className="relative h-9 border-b-2 border-[#D6CEBE] bg-[#FBF9F5] dark:border-[#2A313C] dark:bg-[#0D1117]"
            >
              {chartLayout.hasPreZone && (
                <div
                  className="absolute top-0 bottom-0 flex items-center border-l border-dashed border-[#9CA3AF]/60 pl-1.5 font-mono text-[10px] font-medium text-[#57534E] dark:text-[#9CA3AF]"
                  style={{ left: `${chartLayout.preZoneX}px` }}
                >
                  Origini / Pre-data
                </div>
              )}

              {chartLayout.axisTicks.map((tick) => (
                <div
                  key={`tick-${tick.linearYear}`}
                  className="pointer-events-none absolute top-0 bottom-0 flex flex-col justify-end pb-1"
                  style={{ left: `${tick.x}px` }}
                >
                  <span className=" -translate-x-1/2 whitespace-nowrap px-1 font-mono text-[10px] font-semibold tabular-nums text-[#44403C] dark:text-[#CBD5E1]">
                    {tick.label}
                  </span>
                  <span className="h-1.5 w-px bg-[#78716C] dark:bg-[#6B7280]" />
                </div>
              ))}

              {chartLayout.eraTransitionX !== null && (
                <div
                  className="pointer-events-none absolute top-0 bottom-0 flex items-start pt-1"
                  style={{ left: `${chartLayout.eraTransitionX}px` }}
                >
                  <span className="-translate-x-1/2 whitespace-nowrap rounded border border-[#B45309]/40 bg-[#FBF9F5] px-1.5 py-0.5 font-mono text-[9px] font-semibold text-[#92400E] dark:border-[#D97706]/50 dark:bg-[#0D1117] dark:text-[#FBBF24]">
                    1 a.E.V. | 1 E.V. (no anno 0)
                  </span>
                </div>
              )}

              {chartLayout.hasFutureZone && (
                <div
                  className="absolute top-0 bottom-0 flex items-center border-l border-dashed border-[#9CA3AF]/60 pl-1.5 font-mono text-[10px] font-medium text-[#57534E] dark:text-[#9CA3AF]"
                  style={{ left: `${chartLayout.futureZoneX}px` }}
                >
                  Orizzonte / Non datato
                </div>
              )}
            </div>

            {/* 3. Parallel Band Rows Container */}
            <div className="relative">
              {/* Vertical Background Gridlines synced to Time Axis Ticks */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
              >
                {chartLayout.axisTicks.map((tick) => (
                  <div
                    key={`grid-${tick.linearYear}`}
                    className="absolute top-0 bottom-0 border-l border-dashed border-[#E5DFD3]/75 dark:border-[#212834]"
                    style={{ left: `${tick.x}px` }}
                  />
                ))}
                {chartLayout.eraTransitionX !== null && (
                  <div
                    className="absolute top-0 bottom-0 border-l border-dashed border-[#B45309]/45 dark:border-[#D97706]/40"
                    style={{ left: `${chartLayout.eraTransitionX}px` }}
                  />
                )}
              </div>

              {/* Parallel Horizontal Epoch Tracks */}
              {chartLayout.bands.map((band, bIdx) => {
                const trackHeight =
                  BAND_HEADER_HEIGHT +
                  band.subLaneCount * SUB_LANE_HEIGHT +
                  BAND_BOTTOM_PAD;

                return (
                  <div
                    key={`row-${band.macroEpoch}`}
                    data-testid={`chart-band-${band.macroEpoch}`}
                    className={`relative border-b border-[#E5DFD3] last:border-b-0 dark:border-[#2A313C] ${
                      bIdx % 2 === 1
                        ? 'bg-[#FBF9F5]/65 dark:bg-[#0D1117]/40'
                        : 'bg-transparent'
                    }`}
                    style={{ height: `${trackHeight}px` }}
                  >
                    {/* Sticky Row Band Label */}
                    <div className="pointer-events-none sticky left-2 z-20 inline-flex items-center gap-2 pt-1.5">
                      <span className="rounded border border-[#E5DFD3] bg-[#FFFFFF]/95 px-2 py-0.5 text-[11px] font-semibold text-[#1C1917] shadow-2xs dark:border-[#2A313C] dark:bg-[#161B22]/95 dark:text-[#F3F0E8]">
                        {band.macroEpoch}
                      </span>
                      <span className="font-mono text-[10px] font-medium text-[#78716C] dark:text-[#9CA3AF]">
                        ({band.items.length})
                      </span>
                    </div>

                    {/* Items inside this band's parallel sub-lanes */}
                    {band.items.map((item) => {
                      const ev = item.event;
                      const palette =
                        CARD_COLOR_MAP[ev.color] ?? CARD_COLOR_MAP.lapis;
                      const isSelected = activeEvent?.id === ev.id;
                      const isOpen = isSelected && isPanelOpen;
                      const topPx =
                        BAND_HEADER_HEIGHT + item.subLane * SUB_LANE_HEIGHT;
                      const barSpanWidth = Math.max(
                        18,
                        item.barEndX - item.barStartX
                      );

                      return (
                        <div
                          key={ev.id}
                          ref={(node) => {
                            itemRefs.current[ev.id] = node;
                          }}
                          data-testid={`timeline-card-${ev.id}`}
                          data-selected={isSelected ? 'true' : 'false'}
                          data-range={item.isRange ? 'true' : 'false'}
                          className="absolute"
                          style={{
                            top: `${topPx}px`,
                            left: `${item.cardLeft}px`,
                            width: `${item.cardWidth}px`,
                          }}
                        >
                          {/* Connector / Anchor Stem & Marker */}
                          {item.isRange ? (
                            <div
                              aria-hidden="true"
                              className="pointer-events-none relative mb-1 h-2.5"
                            >
                              <div
                                className="absolute top-1 h-1.5 rounded-full opacity-85"
                                style={{
                                  left: `${item.barStartX - item.cardLeft}px`,
                                  width: `${barSpanWidth}px`,
                                  backgroundColor: palette.hex,
                                }}
                              />
                              <span
                                className="absolute top-0 h-3 w-3 -translate-x-1/2 rounded-full border-2 border-white dark:border-[#0D1117]"
                                style={{
                                  left: `${item.barStartX - item.cardLeft}px`,
                                  backgroundColor: palette.hex,
                                }}
                              />
                              <span
                                className="absolute top-0 h-3 w-3 -translate-x-1/2 rounded-full border-2 border-white dark:border-[#0D1117]"
                                style={{
                                  left: `${item.barEndX - item.cardLeft}px`,
                                  backgroundColor: palette.hex,
                                }}
                              />
                            </div>
                          ) : (
                            <div
                              aria-hidden="true"
                              className="pointer-events-none relative mb-0.5 h-2.5"
                              style={{
                                left: `${item.anchorX - item.cardLeft}px`,
                              }}
                            >
                              {item.isDated ? (
                                <>
                                  <span
                                    className="absolute left-0 top-0 h-2.5 w-0.5 -translate-x-1/2"
                                    style={{ backgroundColor: palette.hex }}
                                  />
                                  <span
                                    className="absolute left-0 top-0 h-2 w-2 -translate-x-1/2 rotate-45 border border-white dark:border-[#0D1117]"
                                    style={{ backgroundColor: palette.hex }}
                                  />
                                </>
                              ) : (
                                <span className="absolute left-0 top-0 h-2.5 w-2.5 -translate-x-1/2 rounded-full border border-dashed border-[#78716C] bg-[#FBF9F5] dark:border-[#9CA3AF] dark:bg-[#0D1117]" />
                              )}
                            </div>
                          )}

                          {/* Compact Default Event Button (ONLY main event: date/interval + title + color/tags + chevron) */}
                          <button
                            type="button"
                            onClick={() => handleItemActivate(ev.id)}
                            aria-expanded={isOpen}
                            aria-controls={`accordion-body-${ev.id}`}
                            title={`${ev.displayDate} — ${ev.title}`}
                            className={`group flex w-full flex-col justify-center rounded-md border px-2.5 py-1.5 text-left transition-all cursor-pointer ${
                              item.isDated
                                ? 'border-[#E5DFD3] bg-[#FFFFFF] hover:border-[#9CA3AF] dark:border-[#2A313C] dark:bg-[#161B22] dark:hover:border-[#4B5563]'
                                : 'border-dashed border-[#C8BFA9] bg-[#FBF9F5] hover:border-[#78716C] dark:border-[#374151] dark:bg-[#0D1117] dark:hover:border-[#6B7280]'
                            } ${
                              isOpen
                                ? 'ring-2 ring-[#1E3A8A] border-[#1E3A8A] shadow-sm dark:ring-[#D97706] dark:border-[#D97706]'
                                : isSelected
                                ? 'ring-1 ring-[#1E3A8A]/50 border-[#1E3A8A]/60 dark:ring-[#D97706]/50 dark:border-[#D97706]/60'
                                : 'shadow-2xs'
                            }`}
                            style={{
                              borderLeftWidth: '3px',
                              borderLeftColor: item.isDated
                                ? palette.hex
                                : '#78716C',
                            }}
                          >
                            <div className="flex w-full items-center justify-between gap-1.5">
                              <div className="flex min-w-0 items-center gap-1.5">
                                <span
                                  className={`truncate font-mono text-[10px] font-semibold tabular-nums ${
                                    item.isDated
                                      ? palette.dateTextClass
                                      : 'text-[#57534E] dark:text-[#9CA3AF]'
                                  }`}
                                >
                                  {ev.displayDate || 'Data non numerica'}
                                </span>
                                {ev.tags.slice(0, 3).map((tag) => (
                                  <span
                                    key={tag.id}
                                    aria-hidden="true"
                                    title={tag.label}
                                    className="h-1.5 w-1.5 shrink-0 rounded-[1px]"
                                    style={{ backgroundColor: tag.color }}
                                  />
                                ))}
                              </div>
                              {isOpen ? (
                                <ChevronUp
                                  className="h-3.5 w-3.5 shrink-0 text-[#1E3A8A] dark:text-[#FBBF24]"
                                  aria-hidden="true"
                                />
                              ) : (
                                <ChevronDown
                                  className="h-3.5 w-3.5 shrink-0 text-[#78716C] group-hover:text-[#1C1917] dark:text-[#9CA3AF] dark:group-hover:text-[#F3F0E8]"
                                  aria-hidden="true"
                                />
                              )}
                            </div>

                            <div className="mt-0.5 truncate font-serif text-[13px] font-semibold leading-tight text-[#1C1917] dark:text-[#F3F0E8]">
                              {ev.title}
                            </div>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Compact Status / Hint Strip at bottom of chart */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#EBE6DF] bg-[#FBF9F5] px-4 py-2 text-[11px] text-[#57534E] dark:border-[#212834] dark:bg-[#0D1117] dark:text-[#9CA3AF]">
          <span>
            Clicca su un avvenimento o barra per aprire o chiudere il menu di
            approfondimento.
          </span>
          <span className="hidden sm:inline font-mono">
            Rotella del mouse · Trascinamento orizzontale · Frecce ← →
          </span>
        </div>
      </div>

      {/* Expandable Synchronized Details Dropdown / Panel (Opens ONLY on demand) */}
      {activeEvent && isPanelOpen && (
        <section
          ref={detailPanelRef}
          aria-label={`Dettagli evento: ${activeEvent.title}`}
          data-testid="horizontal-detail-panel"
          className={`overflow-hidden rounded-lg border border-t-[3px] border-[#E5DFD3] bg-[#FFFFFF] shadow-sm dark:border-[#2A313C] dark:bg-[#161B22] ${
            (CARD_COLOR_MAP[activeEvent.color] ?? CARD_COLOR_MAP.lapis)
              .topAccentClass
          }`}
        >
          {/* Panel Header + Summary & Tags */}
          <div className="p-5 sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                  <span
                    aria-hidden="true"
                    className={`h-3 w-3 shrink-0 rounded-full ring-2 ${
                      (
                        CARD_COLOR_MAP[activeEvent.color] ??
                        CARD_COLOR_MAP.lapis
                      ).nodeClass
                    }`}
                  />
                  <span className="font-mono font-medium tabular-nums text-[#78716C] dark:text-[#9CA3AF]">
                    {String(activeIndex + 1).padStart(2, '0')}.
                  </span>
                  <time
                    className={`font-mono text-sm font-semibold tabular-nums ${
                      (
                        CARD_COLOR_MAP[activeEvent.color] ??
                        CARD_COLOR_MAP.lapis
                      ).dateTextClass
                    }`}
                  >
                    {activeEvent.displayDate}
                  </time>
                  <span
                    aria-hidden="true"
                    className="text-[#D6CEBE] dark:text-[#374151]"
                  >
                    ·
                  </span>
                  <span className="font-medium text-[#57534E] dark:text-[#9CA3AF]">
                    {activeEvent.macroEpoch}
                  </span>
                  {activeEvent.scriptureRefs && (
                    <>
                      <span
                        aria-hidden="true"
                        className="text-[#D6CEBE] dark:text-[#374151]"
                      >
                        ·
                      </span>
                      <span className="font-medium text-[#78350F] dark:text-[#FCD34D]">
                        {activeEvent.scriptureRefs}
                      </span>
                    </>
                  )}
                </div>

                <h3 className="mt-2 font-serif text-2xl font-semibold leading-snug text-[#1C1917] dark:text-[#F3F0E8]">
                  {activeEvent.title}
                </h3>

                {/* Preserved Dynamic Intervals */}
                <div className="mt-2.5 flex flex-col gap-1 border-y border-[#F2EEE6] py-2 text-xs dark:border-[#212834]">
                  {activeEvent.customIntervalNote && (
                    <div className="font-mono font-medium tabular-nums text-[#1C1917] dark:text-[#E5E7EB]">
                      Intervallo: {activeEvent.customIntervalNote}
                    </div>
                  )}
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono tabular-nums text-[#57534E] dark:text-[#9CA3AF]">
                    {activePrevSpan ? (
                      <span data-testid={`prev-span-${activeEvent.id}`}>
                        {activePrevSpan}
                      </span>
                    ) : (
                      <span>
                        {activeEvent.era === 'FUTURE'
                          ? 'Orizzonte profetico futuro'
                          : 'Origine sequenza'}
                      </span>
                    )}
                    {activeAdamSpan && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span data-testid={`adam-span-${activeEvent.id}`}>
                          {activeAdamSpan}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {activeEvent.shortDescription && (
                  <p className="mt-3 max-w-prose text-sm leading-relaxed text-[#44403C] dark:text-[#CBD5E1]">
                    {activeEvent.shortDescription}
                  </p>
                )}

                {activeEvent.tags.length > 0 && (
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5">
                    {activeEvent.tags.map((tag) => {
                      const active = selectedTag === tag.label;
                      return (
                        <button
                          key={tag.id}
                          type="button"
                          onClick={() => onSelectTagFilter(tag.label)}
                          title={`Filtra per etichetta "${tag.label}"`}
                          className={`inline-flex items-center gap-1.5 text-xs font-medium hover:underline cursor-pointer ${
                            active
                              ? 'text-[#1E3A8A] underline dark:text-[#FBBF24]'
                              : 'text-[#44403C] dark:text-[#CBD5E1]'
                          }`}
                        >
                          <span
                            className="h-2 w-2 shrink-0 rounded-[2px]"
                            style={{ backgroundColor: tag.color }}
                            aria-hidden="true"
                          />
                          <span>{tag.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onEdit(activeEvent)}
                  aria-label={`Modifica "${activeEvent.title}"`}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#E5DFD3] bg-[#FBF9F5] px-2.5 py-1.5 text-xs font-medium text-[#1C1917] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8] dark:hover:bg-[#212834] transition-colors cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Modifica</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(activeEvent)}
                  aria-label={`Elimina "${activeEvent.title}"`}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#E5DFD3] bg-[#FBF9F5] px-2.5 py-1.5 text-xs font-medium text-[#9A3412] hover:bg-[#9A3412]/10 dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#FDBA74] dark:hover:bg-[#EA580C]/15 transition-colors cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Elimina</span>
                </button>
                <button
                  type="button"
                  onClick={() => onToggleExpand(activeEvent.id)}
                  aria-expanded={true}
                  aria-controls={`accordion-body-${activeEvent.id}`}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#1E3A8A] bg-[#1E3A8A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#172E6E] dark:border-[#D97706] dark:bg-[#D97706] dark:text-[#0D1117] dark:hover:bg-[#F59E0B] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Chiudi</span>
                </button>
              </div>
            </div>
          </div>

          <TimelineEventDetails
            event={activeEvent}
            id={`accordion-body-${activeEvent.id}`}
            onEdit={onEdit}
            onUpdatePersonalNotes={onUpdatePersonalNotes}
            onUpdateEventFields={onUpdateEventFields}
          />
        </section>
      )}
    </div>
  );
}
