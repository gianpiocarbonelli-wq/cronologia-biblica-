import {
  useCallback,
  useEffect,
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
} from 'lucide-react';
import type { ComputedTimelineEvent } from '../types/timeline';
import { formatItalianNumber } from '../utils/chronology';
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
  onSelectTagFilter: (tagLabel: string) => void;
  selectedTag: string | 'ALL';
}

const INTERACTIVE_SELECTOR =
  'button, a, input, textarea, select, option, label, iframe, [data-no-drag="true"]';

export function HorizontalTimeline({
  events,
  selectedEventId,
  onSelectEvent,
  expandedIds,
  onToggleExpand,
  onEdit,
  onDelete,
  onUpdatePersonalNotes,
  onSelectTagFilter,
  selectedTag,
}: HorizontalTimelineProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Record<string, HTMLElement | null>>({});
  const quickJumpRefs = useRef<Record<string, HTMLButtonElement | null>>({});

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

  // Resolve active event gracefully
  const activeIndex = Math.max(
    0,
    events.findIndex((e) => e.id === selectedEventId)
  );
  const activeEvent = events[activeIndex] ?? null;
  const isPanelOpen = activeEvent ? Boolean(expandedIds[activeEvent.id]) : false;

  const scrollCardIntoView = useCallback((id: string) => {
    const cardEl = cardRefs.current[id];
    if (cardEl) {
      cardEl.scrollIntoView({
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
      scrollCardIntoView(id);
    },
    [onSelectEvent, scrollCardIntoView]
  );

  // Mouse wheel vertical -> horizontal scroll conversion (non-passive so preventDefault works)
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
  }, [events.length]);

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
      // Reset moved flag after click event bubbles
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
    if (target?.closest(INTERACTIVE_SELECTOR)) return;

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
    const distance = Math.max(320, Math.round(el.clientWidth * 0.68));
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

  return (
    <div className="space-y-4">
      {/* Horizontal Navigation & Quick-Jump Bar */}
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

          <div className="flex items-center gap-2">
            <span className="hidden lg:inline text-[11px] text-[#78716C] dark:text-[#9CA3AF]">
              Scorri con rotella, trascinamento o frecce
            </span>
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

      {/* Horizontal Scrollable Axis & Compact Cards */}
      <div
        ref={trackRef}
        tabIndex={0}
        role="region"
        aria-label="Asse cronologico orizzontale"
        onMouseDown={handleTrackMouseDown}
        onKeyDown={handleTrackKeyDown}
        data-testid="timeline-horizontal-container"
        className={`timeline-scroll relative flex items-stretch gap-5 overflow-x-auto px-2 pb-4 pt-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]/40 dark:focus-visible:ring-[#D97706]/50 ${
          isDragging ? 'cursor-grabbing select-none' : 'cursor-grab'
        }`}
      >
        {events.map((ev, idx) => {
          const palette = CARD_COLOR_MAP[ev.color] ?? CARD_COLOR_MAP.lapis;
          const isSelected = activeEvent?.id === ev.id;
          const isCardExpanded = isSelected && isPanelOpen;

          const computedAdamSpan =
            ev.yearsFromAdam === null
              ? null
              : ev.yearsFromAdam === 0
              ? 'Anno 0 umano (4026 a.E.V.)'
              : ev.yearsFromAdam > 0
              ? `${formatItalianNumber(ev.yearsFromAdam)} anni da Adamo`
              : `${formatItalianNumber(Math.abs(ev.yearsFromAdam))} anni prima di Adamo`;

          const computedPrevSpan =
            ev.yearsFromPrevious !== null && ev.previousEventTitle
              ? ev.yearsFromPrevious === 0
                ? `Stesso anno di "${ev.previousEventTitle}"`
                : `+${formatItalianNumber(ev.yearsFromPrevious)} anni da "${ev.previousEventTitle}"`
              : null;

          return (
            <article
              key={ev.id}
              ref={(node) => {
                cardRefs.current[ev.id] = node;
              }}
              data-testid={`timeline-card-${ev.id}`}
              data-selected={isSelected ? 'true' : 'false'}
              onClick={(e) => {
                if (dragStateRef.current.moved) return;
                const target = e.target as HTMLElement | null;
                if (target?.closest(INTERACTIVE_SELECTOR)) return;
                handleSelectAndScroll(ev.id);
              }}
              className="relative flex w-[300px] sm:w-[348px] shrink-0 flex-col pt-8"
            >
              {/* Horizontal Axis Connector Line to Next Node */}
              {idx < events.length - 1 && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-[34px] right-[-54px] top-[9px] h-[2px] bg-[#D6CEBE] dark:bg-[#2A313C]"
                />
              )}

              {/* Timeline Axis Node Dot */}
              <button
                type="button"
                onClick={() => handleSelectAndScroll(ev.id)}
                aria-label={`Seleziona "${ev.title}" (${ev.displayDate})`}
                className={`absolute left-6 top-0 z-10 flex h-5 w-5 items-center justify-center rounded-full transition-transform cursor-pointer ${
                  isSelected
                    ? `scale-115 ring-[6px] ${palette.nodeClass}`
                    : `ring-4 hover:scale-110 ${palette.nodeClass}`
                }`}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-white" />
              </button>

              {/* Compact Aligned Card */}
              <div
                className={`flex h-full flex-col justify-between rounded-lg border border-t-[3px] bg-[#FFFFFF] p-4 sm:p-5 transition-all dark:bg-[#161B22] ${
                  palette.topAccentClass
                } ${
                  isSelected
                    ? 'border-[#1E3A8A] ring-1 ring-[#1E3A8A]/25 shadow-sm dark:border-[#D97706] dark:ring-[#D97706]/30'
                    : 'border-[#E5DFD3] shadow-xs hover:border-[#C8BFA9] dark:border-[#2A313C] dark:hover:border-[#3D4756]'
                }`}
              >
                <div>
                  {/* Date & Actions Row */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs">
                        <span className="font-mono font-medium tabular-nums text-[#78716C] dark:text-[#9CA3AF]">
                          {String(idx + 1).padStart(2, '0')}.
                        </span>
                        <time
                          className={`font-mono text-sm font-semibold tabular-nums ${palette.dateTextClass}`}
                        >
                          {ev.displayDate}
                        </time>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-1.5 text-[11px] text-[#57534E] dark:text-[#9CA3AF]">
                        <span className="font-medium truncate">
                          {ev.macroEpoch}
                        </span>
                        {ev.scriptureRefs && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-medium text-[#78350F] dark:text-[#FCD34D] truncate">
                              {ev.scriptureRefs}
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => onEdit(ev)}
                        aria-label={`Modifica "${ev.title}"`}
                        className="inline-flex items-center rounded p-1.5 text-[#57534E] hover:bg-[#F2EEE6] hover:text-[#1C1917] dark:text-[#9CA3AF] dark:hover:bg-[#212834] dark:hover:text-[#F3F0E8] transition-colors cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(ev)}
                        aria-label={`Elimina "${ev.title}"`}
                        className="inline-flex items-center rounded p-1.5 text-[#9A3412] hover:bg-[#9A3412]/10 dark:text-[#FDBA74] dark:hover:bg-[#EA580C]/15 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {/* Title */}
                  <h3 className="mt-2.5 font-serif text-xl font-semibold leading-snug text-[#1C1917] dark:text-[#F3F0E8]">
                    {ev.title}
                  </h3>

                  {/* Dynamic Elapsed Intervals */}
                  <div className="mt-2.5 space-y-1 border-y border-[#F2EEE6] py-2 text-[11px] dark:border-[#212834]">
                    {ev.customIntervalNote && (
                      <div className="font-mono font-medium tabular-nums text-[#1C1917] dark:text-[#E5E7EB]">
                        Intervallo: {ev.customIntervalNote}
                      </div>
                    )}
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono tabular-nums text-[#57534E] dark:text-[#9CA3AF]">
                      {computedPrevSpan ? (
                        <span data-testid={`prev-span-${ev.id}`}>
                          {computedPrevSpan}
                        </span>
                      ) : (
                        <span>
                          {ev.era === 'FUTURE'
                            ? 'Orizzonte profetico futuro'
                            : 'Origine sequenza'}
                        </span>
                      )}
                      {computedAdamSpan && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span data-testid={`adam-span-${ev.id}`}>
                            {computedAdamSpan}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Compact Short Description */}
                  <p className="mt-2.5 text-xs sm:text-sm leading-relaxed text-[#44403C] dark:text-[#CBD5E1] line-clamp-3">
                    {ev.shortDescription}
                  </p>
                </div>

                {/* Card Footer: Tags + Synchronized Details Toggle */}
                <div className="mt-4 space-y-3 pt-1">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    {ev.tags.map((tag) => {
                      const isTagActive = selectedTag === tag.label;
                      return (
                        <button
                          key={tag.id}
                          type="button"
                          onClick={() => onSelectTagFilter(tag.label)}
                          title={`Filtra per etichetta "${tag.label}"`}
                          className={`inline-flex items-center gap-1.5 text-[11px] font-medium hover:underline cursor-pointer ${
                            isTagActive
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

                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-mono text-[11px] text-[#78716C] dark:text-[#9CA3AF]">
                      {ev.media.length > 0 && (
                        <span>
                          {ev.media.length}{' '}
                          {ev.media.length === 1 ? 'media' : 'media'}
                        </span>
                      )}
                      {ev.personalNotes.trim() && <span>· Note</span>}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        onToggleExpand(ev.id);
                        scrollCardIntoView(ev.id);
                      }}
                      aria-expanded={isCardExpanded}
                      aria-controls={`accordion-body-${ev.id}`}
                      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isCardExpanded
                          ? 'border-[#1E3A8A] bg-[#1E3A8A] text-white dark:border-[#D97706] dark:bg-[#D97706] dark:text-[#0D1117]'
                          : 'border-[#E5DFD3] bg-[#FBF9F5] text-[#1E3A8A] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#93C5FD] dark:hover:bg-[#212834]'
                      }`}
                    >
                      <span>
                        {isCardExpanded
                          ? 'Chiudi approfondimento'
                          : 'Apri approfondimento'}
                      </span>
                      {isCardExpanded ? (
                        <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Synchronized Expandable Details Panel for Selected Horizontal Event */}
      {activeEvent && (
        <section
          aria-label={`Approfondimento sincronizzato: ${activeEvent.title}`}
          data-testid="horizontal-detail-panel"
          className={`overflow-hidden rounded-lg border border-t-[3px] border-[#E5DFD3] bg-[#FFFFFF] shadow-xs dark:border-[#2A313C] dark:bg-[#161B22] ${
            (CARD_COLOR_MAP[activeEvent.color] ?? CARD_COLOR_MAP.lapis)
              .topAccentClass
          }`}
        >
          {/* Synchronized Panel Header */}
          <div className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div className="flex items-start sm:items-center gap-3 min-w-0">
              <span
                aria-hidden="true"
                className={`mt-1 sm:mt-0 h-3.5 w-3.5 shrink-0 rounded-full ring-4 ${
                  (CARD_COLOR_MAP[activeEvent.color] ?? CARD_COLOR_MAP.lapis)
                    .nodeClass
                }`}
              />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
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
                </div>
                <h3 className="mt-0.5 font-serif text-xl sm:text-2xl font-semibold text-[#1C1917] dark:text-[#F3F0E8] truncate">
                  {activeEvent.title}
                </h3>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onEdit(activeEvent)}
                aria-label={`Modifica evento selezionato "${activeEvent.title}"`}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#E5DFD3] bg-[#FBF9F5] px-2.5 py-1.5 text-xs font-medium text-[#1C1917] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8] dark:hover:bg-[#212834] transition-colors cursor-pointer"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Modifica</span>
              </button>
              <button
                type="button"
                onClick={() => onDelete(activeEvent)}
                aria-label={`Elimina evento selezionato "${activeEvent.title}"`}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#E5DFD3] bg-[#FBF9F5] px-2.5 py-1.5 text-xs font-medium text-[#9A3412] hover:bg-[#9A3412]/10 dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#FDBA74] dark:hover:bg-[#EA580C]/15 transition-colors cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Elimina</span>
              </button>
              <button
                type="button"
                onClick={() => onToggleExpand(activeEvent.id)}
                aria-expanded={isPanelOpen}
                aria-controls={`accordion-body-${activeEvent.id}`}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#E5DFD3] bg-[#FBF9F5] px-3 py-1.5 text-xs font-semibold text-[#1E3A8A] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#93C5FD] dark:hover:bg-[#212834] transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>
                  {isPanelOpen
                    ? 'Chiudi approfondimento'
                    : 'Apri approfondimento'}
                </span>
                {isPanelOpen ? (
                  <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {/* Synchronized Accordion Body */}
          {isPanelOpen && (
            <TimelineEventDetails
              event={activeEvent}
              id={`accordion-body-${activeEvent.id}`}
              onEdit={onEdit}
              onUpdatePersonalNotes={onUpdatePersonalNotes}
            />
          )}
        </section>
      )}
    </div>
  );
}
