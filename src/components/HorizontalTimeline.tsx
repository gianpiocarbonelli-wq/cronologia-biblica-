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
  Maximize2,
  Minimize2,
  Pencil,
  Trash2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type {
  ComputedTimelineEvent,
  TimelineEditableDetailsPatch,
} from '../types/timeline';
import {
  computeHorizontalChartLayout,
  type ChartZoomLevel,
} from '../utils/horizontalChartLayout';
import { CARD_COLOR_MAP, EPOCH_THEME_MAP } from '../utils/themeTokens';
import { ErrorBoundary } from './ErrorBoundary';
import { ResponsiveDrawerSheet } from './ResponsiveDrawerSheet';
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
  isDesktopExpanded?: boolean;
  onToggleDesktopExpanded?: () => void;
}

const DRAG_IGNORE_SELECTOR =
  'a, input, textarea, select, option, label, iframe, [data-no-drag="true"]';

const SUB_LANE_HEIGHT = 132;
const BAND_HEADER_HEIGHT = 28;
const BAND_BOTTOM_PAD = 14;

function scrollChildHorizontally(
  container: HTMLElement | null,
  child: HTMLElement | null,
  align: 'center' | 'nearest'
) {
  if (!container || !child) return;
  const cRect = container.getBoundingClientRect();
  const elRect = child.getBoundingClientRect();
  const offsetLeft = elRect.left - cRect.left + container.scrollLeft;

  let targetLeft = container.scrollLeft;
  if (align === 'center') {
    targetLeft = offsetLeft - container.clientWidth / 2 + elRect.width / 2;
  } else {
    if (elRect.left < cRect.left) {
      targetLeft = offsetLeft - 12;
    } else if (elRect.right > cRect.right) {
      targetLeft = offsetLeft + elRect.width - container.clientWidth + 12;
    } else {
      return;
    }
  }

  const maxScroll = Math.max(0, container.scrollWidth - container.clientWidth);
  container.scrollTo({
    left: Math.max(0, Math.min(maxScroll, targetLeft)),
    behavior: 'smooth',
  });
}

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
  isDesktopExpanded = false,
  onToggleDesktopExpanded,
}: HorizontalTimelineProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const quickJumpNavRef = useRef<HTMLElement | null>(null);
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

  // Compute progress X on the continuous 4px axis & unique axis nodes
  const { activeAxisX, axisNodes } = useMemo(() => {
    const allItems = chartLayout.bands.flatMap((b) => b.items);
    const activeItem = activeEvent
      ? allItems.find((i) => i.event.id === activeEvent.id)
      : allItems[0];
    const progressX = activeItem ? activeItem.anchorX : 0;

    const byAnchorX = new Map<
      number,
      { x: number; event: ComputedTimelineEvent; isSelected: boolean }
    >();

    for (const item of allItems) {
      const roundedX = Math.round(item.anchorX);
      const isSelected = activeEvent?.id === item.event.id;
      const existing = byAnchorX.get(roundedX);
      if (!existing || isSelected) {
        byAnchorX.set(roundedX, {
          x: item.anchorX,
          event: item.event,
          isSelected,
        });
      }
    }

    return {
      activeAxisX: progressX,
      axisNodes: Array.from(byAnchorX.values()),
    };
  }, [chartLayout, activeEvent]);

  const scrollItemIntoView = useCallback((id: string) => {
    scrollChildHorizontally(trackRef.current, itemRefs.current[id], 'center');
    scrollChildHorizontally(
      quickJumpNavRef.current,
      quickJumpRefs.current[id],
      'nearest'
    );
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
      onToggleExpand(id);
      scrollItemIntoView(id);
    },
    [onToggleExpand, scrollItemIntoView]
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

  const activePalette = activeEvent
    ? CARD_COLOR_MAP[activeEvent.color] ?? CARD_COLOR_MAP.lapis
    : CARD_COLOR_MAP.lapis;

  return (
    <div className="min-w-0 space-y-3">
      {/* Compact Single-Row Control Bar + Quick-Jump Strip */}
      <div className="print:hidden rounded-lg border border-[#E5DFD3] bg-[#FFFFFF] p-2.5 sm:p-3 dark:border-[#2A313C] dark:bg-[#161B22]">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#F2EEE6] dark:border-[#212834]">
          {/* Step Controls + Counter */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => handleStepEvent('prev')}
              disabled={activeIndex === 0}
              aria-label="Evento precedente"
              className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-[#E5DFD3] bg-[#FBF9F5] px-2 sm:px-2.5 py-1 text-xs font-medium text-[#1C1917] hover:bg-[#F2EEE6] active:scale-[0.97] disabled:opacity-40 disabled:cursor-not-allowed dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8] dark:hover:bg-[#212834] transition-all duration-150 cursor-pointer"
            >
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden xs:inline sm:inline">Precedente</span>
            </button>

            <span
              className="px-2 font-mono text-xs font-semibold tabular-nums text-[#1C1917] dark:text-[#E5E7EB]"
              aria-live="polite"
            >
              {activeIndex + 1} / {events.length}
            </span>

            <button
              type="button"
              onClick={() => handleStepEvent('next')}
              disabled={activeIndex >= events.length - 1}
              aria-label="Evento successivo"
              className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-[#E5DFD3] bg-[#FBF9F5] px-2 sm:px-2.5 py-1 text-xs font-medium text-[#1C1917] hover:bg-[#F2EEE6] active:scale-[0.97] disabled:opacity-40 disabled:cursor-not-allowed dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8] dark:hover:bg-[#212834] transition-all duration-150 cursor-pointer"
            >
              <span className="hidden xs:inline sm:inline">Successivo</span>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {/* Zoom Controls + Compact Scroll Arrows */}
          <div className="flex items-center gap-1.5">
            <div
              role="group"
              aria-label="Scala orizzontale della linea del tempo"
              className="inline-flex items-center rounded-md border border-[#E5DFD3] bg-[#F7F4EE] p-0.5 dark:border-[#2A313C] dark:bg-[#0D1117]"
            >
              <button
                type="button"
                onClick={() => setZoomLevel('compact')}
                aria-pressed={zoomLevel === 'compact'}
                className={`inline-flex min-h-[30px] items-center gap-1 rounded px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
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
                className={`min-h-[30px] rounded px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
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
                className={`inline-flex min-h-[30px] items-center gap-1 rounded px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                  zoomLevel === 'wide'
                    ? 'bg-[#FFFFFF] text-[#1C1917] shadow-xs dark:bg-[#212834] dark:text-[#F3F0E8]'
                    : 'text-[#57534E] hover:text-[#1C1917] dark:text-[#9CA3AF] dark:hover:text-[#F3F0E8]'
                }`}
              >
                <ZoomIn className="h-3 w-3" aria-hidden="true" />
                <span>Estesa</span>
              </button>
            </div>

            <div className="hidden md:flex items-center gap-1">
              <button
                type="button"
                onClick={() => scrollTrackBy('left')}
                aria-label="Scorri linea del tempo a sinistra"
                className="inline-flex min-h-[32px] min-w-[32px] items-center justify-center rounded-md border border-[#E5DFD3] bg-[#FBF9F5] text-[#44403C] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#CBD5E1] dark:hover:bg-[#212834] cursor-pointer"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => scrollTrackBy('right')}
                aria-label="Scorri linea del tempo a destra"
                className="inline-flex min-h-[32px] min-w-[32px] items-center justify-center rounded-md border border-[#E5DFD3] bg-[#FBF9F5] text-[#44403C] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#CBD5E1] dark:hover:bg-[#212834] cursor-pointer"
              >
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            {onToggleDesktopExpanded && (
              <button
                type="button"
                onClick={onToggleDesktopExpanded}
                aria-pressed={isDesktopExpanded}
                data-testid="desktop-expand-timeline-btn"
                title={
                  isDesktopExpanded
                    ? 'Ripristina vista normale'
                    : 'Espandi vista su PC'
                }
                className={`hidden lg:inline-flex min-h-[32px] items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  isDesktopExpanded
                    ? 'border-[#1E3A8A]/55 bg-[#1E3A8A]/10 text-[#1E3A8A] dark:border-[#D97706]/55 dark:bg-[#D97706]/15 dark:text-[#FCD34D]'
                    : 'border-[#E5DFD3] bg-[#FBF9F5] text-[#44403C] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#CBD5E1] dark:hover:bg-[#212834]'
                }`}
              >
                {isDesktopExpanded ? (
                  <Minimize2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                ) : (
                  <Maximize2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                )}
                <span>{isDesktopExpanded ? 'Vista Normale' : 'Espandi Vista'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Chronological Quick-Jump Strip */}
        <nav
          ref={quickJumpNavRef}
          aria-label="Salto rapido alle date della cronologia"
          className="timeline-scroll mt-2 flex items-center gap-1.5 overflow-x-auto pb-0.5"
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
                className={`inline-flex min-h-[30px] shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-all duration-200 ease-out hover:-translate-y-0.5 active:scale-[0.98] whitespace-nowrap cursor-pointer ${
                  isSelected
                    ? 'border-[#1E3A8A]/75 bg-[#1E3A8A] text-white shadow-xs dark:border-[#D97706]/80 dark:bg-[#D97706] dark:text-[#0D1117]'
                    : 'border-[#E5DFD3] bg-[#FBF9F5] text-[#44403C] hover:border-[#9CA3AF] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#CBD5E1] dark:hover:bg-[#212834]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                    isSelected ? 'ring-2 ring-white/50 dark:ring-[#0D1117]/50' : ''
                  }`}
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
      <div className="relative overflow-hidden rounded-lg border border-[#E5DFD3] bg-[#FFFFFF] shadow-xs dark:border-[#2A313C] dark:bg-[#161B22]">
        {/* Mouse-friendly floating desktop left/right pan buttons aligned cleanly on the axis ruler */}
        <button
          type="button"
          onClick={() => scrollTrackBy('left')}
          aria-label="Scorri linea del tempo a sinistra"
          className="hidden lg:inline-flex absolute left-2.5 top-[50px] z-30 h-9 w-9 items-center justify-center rounded-full border border-[#D6CEBE] bg-[#FFFFFF]/92 text-[#1C1917] shadow-md backdrop-blur-xs hover:bg-[#F2EEE6] hover:scale-105 active:scale-95 dark:border-[#374151] dark:bg-[#161B22]/92 dark:text-[#F3F0E8] dark:hover:bg-[#212834] transition-all cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => scrollTrackBy('right')}
          aria-label="Scorri linea del tempo a destra"
          className="hidden lg:inline-flex absolute right-2.5 top-[50px] z-30 h-9 w-9 items-center justify-center rounded-full border border-[#D6CEBE] bg-[#FFFFFF]/92 text-[#1C1917] shadow-md backdrop-blur-xs hover:bg-[#F2EEE6] hover:scale-105 active:scale-95 dark:border-[#374151] dark:bg-[#161B22]/92 dark:text-[#F3F0E8] dark:hover:bg-[#212834] transition-all cursor-pointer"
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>

        <div
          ref={trackRef}
          tabIndex={0}
          role="region"
          aria-label="Asse cronologico orizzontale a fasce temporali e livelli paralleli"
          onMouseDown={handleTrackMouseDown}
          onKeyDown={handleTrackKeyDown}
          data-testid="timeline-horizontal-container"
          className={`timeline-scroll relative overflow-x-auto lg:overflow-y-auto touch-pan-x touch-pan-y overscroll-x-contain focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]/40 dark:focus-visible:ring-[#D97706]/50 ${
            isDesktopExpanded
              ? 'lg:h-[calc(100vh-195px)] lg:min-h-[600px]'
              : 'lg:h-[calc(100vh-270px)] lg:min-h-[540px]'
          } ${
            isDragging ? 'cursor-grabbing select-none' : 'cursor-grab'
          }`}
        >
          <div
            className="relative transform-gpu"
            style={{ width: `${chartLayout.totalWidth}px` }}
          >
            {/* 1. Period Bands Strip along the top axis */}
            <div
              aria-label="Fasce temporali dei periodi"
              className="relative h-10 border-b border-[#E5DFD3] bg-[#F7F4EE] dark:border-[#2A313C] dark:bg-[#11161F]"
            >
              {chartLayout.bands.map((band) => {
                const bandWidth = Math.max(120, band.endX - band.startX);
                const showDates = bandWidth >= 280;
                const epochTheme = EPOCH_THEME_MAP[band.macroEpoch];
                return (
                  <div
                    key={`top-band-${band.macroEpoch}`}
                    title={`${band.macroEpoch} (${band.dateRangeLabel})`}
                    className={`absolute top-1.5 bottom-1.5 flex items-center justify-between gap-2 overflow-hidden rounded border px-2.5 text-[11px] shadow-2xs ${epochTheme.bandSurfaceClass} ${epochTheme.topHairlineClass}`}
                    style={{
                      left: `${band.startX}px`,
                      width: `${bandWidth}px`,
                    }}
                  >
                    <span className="inline-flex min-w-0 items-center gap-1.5 font-semibold">
                      <span
                        className="h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{ backgroundColor: epochTheme.dotHex }}
                        aria-hidden="true"
                      />
                      <span className="truncate">{band.macroEpoch}</span>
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

            {/* 2. High-Contrast 4px Continuous Timeline Axis + Progress Bar + Pill Dates + Large Nodes */}
            <div
              aria-label="Scala delle date cronologiche"
              className="relative h-16 md:h-[72px] border-b border-[#D6CEBE] bg-[#FBF9F5] dark:border-[#2A313C] dark:bg-[#0D1117]"
            >
              {chartLayout.hasPreZone && (
                <div
                  className="pointer-events-none absolute top-1 flex items-center font-mono text-[10px] font-semibold text-[#475569] dark:text-[#94A3B8]"
                  style={{ left: `${chartLayout.preZoneX}px` }}
                >
                  <span className="rounded-full border border-[#CBD5E1] bg-[#FFFFFF] px-2 py-0.5 dark:border-[#334155] dark:bg-[#161B22]">
                    Origini / Pre-data
                  </span>
                </div>
              )}

              {/* Base 4px Epoch Gradient Track */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-0 right-0 bottom-4 md:bottom-5 h-1 rounded-full bg-gradient-to-r from-[#1E3A8A] via-[#B45309] to-[#14532D] opacity-30 dark:from-[#3B82F6] dark:via-[#F59E0B] dark:to-[#22C55E]"
              />

              {/* Active Traversed Progress Bar */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-0 bottom-4 md:bottom-5 h-1 rounded-full bg-gradient-to-r from-[#1E3A8A] via-[#B45309] to-[#14532D] shadow-[0_0_8px_rgba(180,83,9,0.35)] transition-all duration-300 dark:from-[#3B82F6] dark:via-[#F59E0B] dark:to-[#22C55E] dark:shadow-[0_0_10px_rgba(245,158,11,0.45)]"
                style={{ width: `${Math.max(16, activeAxisX)}px` }}
              />

              {/* High-Contrast Pill Date Badges */}
              {chartLayout.axisTicks.map((tick) => (
                <div
                  key={`tick-${tick.linearYear}`}
                  className="pointer-events-none absolute top-1.5 bottom-4 md:bottom-5 flex w-0 -translate-x-1/2 flex-col items-center justify-between"
                  style={{ left: `${tick.x}px` }}
                >
                  <span className="whitespace-nowrap rounded-full border border-[#1C1917]/90 bg-[#1C1917] px-2.5 py-0.5 font-mono text-[10px] md:text-[11px] font-bold tabular-nums text-[#FBF9F5] shadow-xs dark:border-[#F3F0E8]/90 dark:bg-[#F3F0E8] dark:text-[#0D1117]">
                    {tick.label}
                  </span>
                  <span className="h-3.5 w-0.5 bg-[#78716C]/70 dark:bg-[#94A3B8]/60" />
                </div>
              ))}

              {/* Interactive Axis Nodes (14px normal, 20px selected with outer luminous ring) */}
              {axisNodes.map((node) => {
                const palette =
                  CARD_COLOR_MAP[node.event.color] ?? CARD_COLOR_MAP.lapis;
                return (
                  <button
                    key={`axis-node-${node.event.id}`}
                    type="button"
                    data-no-drag="true"
                    onClick={() => handleSelectAndScroll(node.event.id)}
                    title={`${node.event.displayDate} — ${node.event.title}`}
                    aria-label={`Vai a ${node.event.displayDate}: ${node.event.title}`}
                    style={{
                      left: `${node.x}px`,
                      backgroundColor: palette.hex,
                    }}
                    className={`absolute bottom-4 md:bottom-5 -translate-x-1/2 translate-y-1/2 rounded-full border-2 border-white transition-all duration-200 ease-out cursor-pointer dark:border-[#0D1117] ${
                      node.isSelected
                        ? 'z-20 h-5 w-5 ring-4 ring-[#1E3A8A]/25 shadow-sm dark:ring-[#F59E0B]/30'
                        : 'z-10 h-3.5 w-3.5 hover:scale-125 shadow-xs'
                    }`}
                  >
                    {node.isSelected && (
                      <span
                        aria-hidden="true"
                        className="block h-1.5 w-1.5 mx-auto rounded-full bg-white"
                      />
                    )}
                  </button>
                );
              })}

              {chartLayout.eraTransitionX !== null && (
                <div
                  className="pointer-events-none absolute bottom-0 flex items-center"
                  style={{ left: `${chartLayout.eraTransitionX}px` }}
                >
                  <span className="-translate-x-1/2 whitespace-nowrap rounded border border-[#B45309]/40 bg-[#FBF9F5] px-1.5 py-0 font-mono text-[9px] font-semibold text-[#92400E] dark:border-[#D97706]/50 dark:bg-[#0D1117] dark:text-[#FBBF24]">
                    1 a.E.V. | 1 E.V. (no anno 0)
                  </span>
                </div>
              )}

              {chartLayout.hasFutureZone && (
                <div
                  className="pointer-events-none absolute top-1 flex items-center font-mono text-[10px] font-semibold text-[#475569] dark:text-[#94A3B8]"
                  style={{ left: `${chartLayout.futureZoneX}px` }}
                >
                  <span className="rounded-full border border-[#CBD5E1] bg-[#FFFFFF] px-2 py-0.5 dark:border-[#334155] dark:bg-[#161B22]">
                    Orizzonte / Non datato
                  </span>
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
              {chartLayout.bands.map((band) => {
                const trackHeight =
                  BAND_HEADER_HEIGHT +
                  band.subLaneCount * SUB_LANE_HEIGHT +
                  BAND_BOTTOM_PAD;
                const epochTheme = EPOCH_THEME_MAP[band.macroEpoch];

                return (
                  <div
                    key={`row-${band.macroEpoch}`}
                    data-testid={`chart-band-${band.macroEpoch}`}
                    className={`relative border-b border-[#E5DFD3] last:border-b-0 dark:border-[#2A313C] ${epochTheme.rowWashClass}`}
                    style={{ height: `${trackHeight}px` }}
                  >
                    {/* Sticky Row Band Label */}
                    <div className="pointer-events-none sticky left-2 z-20 inline-flex items-center gap-2 pt-1.5">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5DFD3] bg-[#FFFFFF]/95 px-2.5 py-0.5 text-[11px] font-semibold text-[#1C1917] shadow-2xs dark:border-[#2A313C] dark:bg-[#161B22]/95 dark:text-[#F3F0E8]">
                        <span
                          className="h-1.5 w-1.5 shrink-0 rounded-full"
                          style={{ backgroundColor: epochTheme.dotHex }}
                          aria-hidden="true"
                        />
                        <span>{band.macroEpoch}</span>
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
                          className="animate-fade-slide-up absolute"
                          style={{
                            top: `${topPx}px`,
                            left: `${item.cardLeft}px`,
                            width: `${item.cardWidth}px`,
                          }}
                        >
                          {/* Crisp Vertical Connector Stem & Node */}
                          {item.isRange ? (
                            <div
                              aria-hidden="true"
                              className="pointer-events-none relative mb-0.5 h-3"
                            >
                              <div
                                className="absolute top-1 h-1 rounded-full opacity-90"
                                style={{
                                  left: `${item.barStartX - item.cardLeft}px`,
                                  width: `${barSpanWidth}px`,
                                  backgroundColor: palette.hex,
                                }}
                              />
                              <span
                                className={`absolute top-0 -translate-x-1/2 rounded-full border-2 border-white dark:border-[#0D1117] ${
                                  isSelected
                                    ? 'h-3.5 w-3.5 ring-2 ring-[#1E3A8A]/35 dark:ring-[#F59E0B]/40'
                                    : 'h-3 w-3'
                                }`}
                                style={{
                                  left: `${item.barStartX - item.cardLeft}px`,
                                  backgroundColor: palette.hex,
                                }}
                              />
                              <span
                                className={`absolute top-0 -translate-x-1/2 rounded-full border-2 border-white dark:border-[#0D1117] ${
                                  isSelected
                                    ? 'h-3.5 w-3.5 ring-2 ring-[#1E3A8A]/35 dark:ring-[#F59E0B]/40'
                                    : 'h-3 w-3'
                                }`}
                                style={{
                                  left: `${item.barEndX - item.cardLeft}px`,
                                  backgroundColor: palette.hex,
                                }}
                              />
                            </div>
                          ) : (
                            <div
                              aria-hidden="true"
                              className="pointer-events-none relative mb-0.5 h-3"
                              style={{
                                left: `${item.anchorX - item.cardLeft}px`,
                              }}
                            >
                              {item.isDated ? (
                                <>
                                  <span
                                    className="absolute left-0 top-1 bottom-0 w-0.5 -translate-x-1/2"
                                    style={{ backgroundColor: palette.hex }}
                                  />
                                  <span
                                    className={`absolute left-0 top-0 -translate-x-1/2 rounded-full border-2 border-white dark:border-[#0D1117] ${
                                      isSelected
                                        ? 'h-3.5 w-3.5 ring-2 ring-[#1E3A8A]/35 dark:ring-[#F59E0B]/40'
                                        : 'h-2.5 w-2.5'
                                    }`}
                                    style={{ backgroundColor: palette.hex }}
                                  />
                                </>
                              ) : (
                                <span className="absolute left-0 top-0 h-3 w-3 -translate-x-1/2 rounded-full border-2 border-dashed border-[#78716C] bg-[#FBF9F5] dark:border-[#9CA3AF] dark:bg-[#0D1117]" />
                              )}
                            </div>
                          )}

                          {/* Compact Event Card with High-Contrast Date Badge + 2-Line Title + Refined Tags */}
                          <div
                            className={`rounded-md border border-t-2 px-2.5 py-2 transition-all duration-200 ease-out hover:-translate-y-0.5 ${
                              item.isDated
                                ? `border-[#E5DFD3] bg-[#FFFFFF] hover:border-[#9CA3AF] dark:border-[#2A313C] dark:bg-[#161B22] dark:hover:border-[#4B5563] ${palette.topAccentClass}`
                                : 'border-dashed border-[#C8BFA9] border-t-[#78716C] bg-[#FBF9F5] hover:border-[#78716C] dark:border-[#374151] dark:border-t-[#9CA3AF] dark:bg-[#0D1117] dark:hover:border-[#6B7280]'
                            } ${
                              isOpen
                                ? 'ring-2 ring-[#1E3A8A]/70 border-[#1E3A8A] shadow-md dark:ring-[#D97706]/70 dark:border-[#D97706]'
                                : isSelected
                                ? 'ring-2 ring-[#1E3A8A]/35 border-[#1E3A8A]/55 shadow-sm dark:ring-[#D97706]/40 dark:border-[#D97706]/55'
                                : 'shadow-2xs hover:shadow-sm'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => handleItemActivate(ev.id)}
                              aria-expanded={isOpen}
                              aria-controls={`accordion-body-${ev.id}`}
                              title={`${ev.displayDate} — ${ev.title}`}
                              className="group flex w-full flex-col text-left cursor-pointer focus:outline-none"
                            >
                              <div className="flex w-full items-center justify-between gap-1.5">
                                <span
                                  className={`inline-flex max-w-full truncate rounded-full px-2 py-0.5 font-mono text-[10px] font-bold tabular-nums ${
                                    item.isDated
                                      ? 'bg-[#F2EEE6] text-[#1C1917] dark:bg-[#212834] dark:text-[#F3F0E8]'
                                      : 'bg-[#EBE6DF]/70 text-[#57534E] dark:bg-[#1F2937] dark:text-[#9CA3AF]'
                                  }`}
                                >
                                  {ev.displayDate || 'Data non numerica'}
                                </span>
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

                              <div className="mt-1 line-clamp-2 min-h-[2.15rem] font-serif text-[13px] lg:text-[13.5px] font-semibold leading-snug text-[#1C1917] dark:text-[#F3F0E8]">
                                {ev.title}
                              </div>
                            </button>

                            {ev.tags.length > 0 && (
                              <div className="mt-1.5 flex items-center gap-1 overflow-hidden">
                                {ev.tags.slice(0, 2).map((tag) => {
                                  const isTagActive = selectedTag === tag.label;
                                  return (
                                    <button
                                      key={tag.id}
                                      type="button"
                                      data-no-drag="true"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        onSelectTagFilter(tag.label);
                                      }}
                                      title={`Filtra per etichetta "${tag.label}"`}
                                      className={`animate-tag-pop inline-flex min-w-0 max-w-[116px] lg:max-w-[144px] items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium transition-all duration-200 ease-out hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer ${
                                        isTagActive
                                          ? 'border-[#1E3A8A]/55 bg-[#1E3A8A]/10 text-[#1E3A8A] shadow-xs dark:border-[#FBBF24]/55 dark:bg-[#FBBF24]/12 dark:text-[#FCD34D]'
                                          : 'border-[#E5DFD3]/90 bg-[#FBF9F5]/85 text-[#57534E] hover:border-[#9CA3AF] dark:border-[#2A313C] dark:bg-[#0D1117]/85 dark:text-[#CBD5E1]'
                                      }`}
                                    >
                                      <span
                                        aria-hidden="true"
                                        className="h-1.5 w-1.5 shrink-0 rounded-full"
                                        style={{ backgroundColor: tag.color }}
                                      />
                                      <span className="truncate">{tag.label}</span>
                                    </button>
                                  );
                                })}
                                {ev.tags.length > 2 && (
                                  <span className="shrink-0 font-mono text-[9px] text-[#78716C] dark:text-[#9CA3AF]">
                                    +{ev.tags.length - 2}
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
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
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#EBE6DF] bg-[#FBF9F5] px-3 py-1.5 text-[11px] text-[#57534E] dark:border-[#212834] dark:bg-[#0D1117] dark:text-[#9CA3AF]">
          <span>
            Clicca su un nodo o avvenimento per aprire l&apos;approfondimento.
          </span>
          <span className="hidden sm:inline font-mono">
            Rotella del mouse · Trascinamento orizzontale · Frecce ← →
          </span>
        </div>
      </div>

      {/* Responsive Bottom Sheet / Slide-Over Drawer for Event Reading (zero background scroll shift) */}
      <ResponsiveDrawerSheet
        isOpen={Boolean(activeEvent && isPanelOpen)}
        onClose={() => {
          if (activeEvent) onToggleExpand(activeEvent.id);
        }}
        title={activeEvent?.title ?? ''}
        subtitle={
          activeEvent
            ? `${activeEvent.displayDate} · ${activeEvent.macroEpoch}`
            : undefined
        }
        accentTopClass={activePalette.topAccentClass}
        closeAriaLabel="Chiudi pannello approfondimento"
        testId="horizontal-detail-panel"
        headerBadge={
          activeEvent ? (
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
              <span className="inline-flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className={`h-2.5 w-2.5 shrink-0 rounded-full ring-2 ${activePalette.nodeClass}`}
                />
                <span className="font-mono font-medium tabular-nums text-[#78716C] dark:text-[#9CA3AF]">
                  Nodo {String(activeIndex + 1).padStart(2, '0')} di {events.length}
                </span>
              </span>
              {activeEvent.scriptureRefs && (
                <span className="font-medium text-[#78350F] dark:text-[#FCD34D]">
                  {activeEvent.scriptureRefs}
                </span>
              )}
            </div>
          ) : undefined
        }
        footer={
          activeEvent ? (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onEdit(activeEvent)}
                  aria-label={`Modifica "${activeEvent.title}"`}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[#E5DFD3] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#1C1917] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8] dark:hover:bg-[#212834] transition-colors cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Modifica</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(activeEvent)}
                  aria-label={`Elimina "${activeEvent.title}"`}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[#E5DFD3] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#9A3412] hover:bg-[#9A3412]/10 dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#FDBA74] dark:hover:bg-[#EA580C]/15 transition-colors cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Elimina</span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => onToggleExpand(activeEvent.id)}
                className="inline-flex min-h-[40px] items-center justify-center rounded-md bg-[#1E3A8A] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#172E6E] dark:bg-[#D97706] dark:text-[#0D1117] dark:hover:bg-[#F59E0B] transition-colors cursor-pointer"
              >
                Chiudi
              </button>
            </div>
          ) : undefined
        }
      >
        {activeEvent && (
          <ErrorBoundary sectionTitle="Dettagli Evento">
            <TimelineEventDetails
              event={activeEvent}
              id={`accordion-body-${activeEvent.id}`}
              showIdentitySection
              onEdit={onEdit}
              onUpdatePersonalNotes={onUpdatePersonalNotes}
              onUpdateEventFields={onUpdateEventFields}
              onSelectTagFilter={onSelectTagFilter}
              selectedTag={selectedTag}
              className="rounded-md border border-[#E5DFD3] dark:border-[#2A313C]"
            />
          </ErrorBoundary>
        )}
      </ResponsiveDrawerSheet>
    </div>
  );
}
