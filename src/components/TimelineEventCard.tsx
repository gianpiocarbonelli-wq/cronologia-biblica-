import {
  ChevronDown,
  ChevronUp,
  Pencil,
  Trash2,
} from 'lucide-react';
import type {
  ComputedTimelineEvent,
  TimelineEditableDetailsPatch,
  ViewLayout,
} from '../types/timeline';
import { formatItalianNumber } from '../utils/chronology';
import { CARD_COLOR_MAP } from '../utils/themeTokens';
import { TimelineEventDetails } from './TimelineEventDetails';

interface TimelineEventCardProps {
  event: ComputedTimelineEvent;
  index: number;
  layout: ViewLayout;
  isExpanded: boolean;
  onToggleExpand: (id: string) => void;
  onOpenDrawer?: (event: ComputedTimelineEvent) => void;
  onEdit: (event: ComputedTimelineEvent) => void;
  onDelete: (event: ComputedTimelineEvent) => void;
  onUpdatePersonalNotes: (id: string, notes: string) => void;
  onUpdateEventFields?: (
    id: string,
    patch: TimelineEditableDetailsPatch
  ) => void;
  onSelectTagFilter: (tagLabel: string) => void;
  selectedTag?: string | 'ALL';
}

export function TimelineEventCard({
  event,
  index,
  layout,
  isExpanded,
  onToggleExpand,
  onOpenDrawer,
  onEdit,
  onDelete,
  onUpdatePersonalNotes,
  onUpdateEventFields,
  onSelectTagFilter,
  selectedTag,
}: TimelineEventCardProps) {
  const palette = CARD_COLOR_MAP[event.color] ?? CARD_COLOR_MAP.lapis;

  const computedAdamSpan =
    event.yearsFromAdam === null
      ? null
      : event.yearsFromAdam === 0
      ? 'Anno 0 umano (Punto di riferimento 4026 a.E.V.)'
      : event.yearsFromAdam > 0
      ? `${formatItalianNumber(event.yearsFromAdam)} anni dalla creazione di Adamo`
      : `${formatItalianNumber(Math.abs(event.yearsFromAdam))} anni prima della creazione di Adamo`;

  const computedPrevSpan =
    event.yearsFromPrevious !== null && event.previousEventTitle
      ? event.yearsFromPrevious === 0
        ? `Stesso anno di "${event.previousEventTitle}"`
        : `+${formatItalianNumber(event.yearsFromPrevious)} anni da "${event.previousEventTitle}"`
      : null;

  const handleOpenDetails = () => {
    if (layout === 'vertical' && onOpenDrawer && !isExpanded) {
      onOpenDrawer(event);
      return;
    }
    onToggleExpand(event.id);
  };

  return (
    <article
      data-testid={`timeline-card-${event.id}`}
      className={
        layout === 'vertical'
          ? 'animate-fade-slide-up relative min-w-0 pl-8 sm:pl-12'
          : 'animate-fade-slide-up relative flex w-[340px] sm:w-[400px] shrink-0 flex-col pt-8'
      }
    >
      {/* Timeline Node Dot (14px normal, 20px selected/expanded with luminous ring) */}
      {layout === 'vertical' ? (
        <div
          aria-hidden="true"
          className={`absolute left-[11px] top-6 flex -translate-x-1/2 items-center justify-center rounded-full border-2 border-white transition-all duration-200 dark:border-[#0D1117] ${
            isExpanded
              ? `h-5 w-5 ring-4 shadow-md ${palette.nodeClass}`
              : `h-3.5 w-3.5 ring-2 ${palette.nodeClass}`
          }`}
        >
          {isExpanded && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
        </div>
      ) : (
        <div
          aria-hidden="true"
          className={`absolute left-6 top-0 flex items-center justify-center rounded-full border-2 border-white dark:border-[#0D1117] ${
            isExpanded
              ? `h-5 w-5 ring-4 ${palette.nodeClass}`
              : `h-3.5 w-3.5 ring-2 ${palette.nodeClass}`
          }`}
        >
          {isExpanded && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
        </div>
      )}

      {/* Card Surface: single-level elevation, top hairline color accent, NO left border */}
      <div
        className={`flex min-w-0 flex-col justify-between rounded-lg border border-t-2 border-[#E5DFD3] bg-[#FFFFFF] shadow-xs transition-colors dark:border-[#2A313C] dark:bg-[#161B22] ${
          layout === 'horizontal' ? 'h-full' : ''
        } ${palette.topAccentClass}`}
      >
        {/* Header / Summary */}
        <div className="flex flex-1 flex-col p-4 sm:p-5">
          {/* Top Metadata Row: High-Contrast Date Pill + Typographic Separators */}
          <div className="flex items-start justify-between gap-2 sm:gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                <span className="font-mono font-medium tabular-nums text-[#78716C] dark:text-[#9CA3AF]">
                  {String(index + 1).padStart(2, '0')}.
                </span>
                <time className="inline-flex items-center rounded-full border border-[#1C1917]/15 bg-[#1C1917] px-2.5 py-0.5 font-mono text-xs font-bold tabular-nums text-[#FBF9F5] dark:border-[#F3F0E8]/20 dark:bg-[#F3F0E8] dark:text-[#0D1117]">
                  {event.displayDate}
                </time>
                {layout === 'vertical' && (
                  <>
                    <span
                      aria-hidden="true"
                      className="text-[#D6CEBE] dark:text-[#374151]"
                    >
                      ·
                    </span>
                    <span className="font-medium text-[#57534E] dark:text-[#9CA3AF]">
                      {event.macroEpoch}
                    </span>
                    {event.scriptureRefs && (
                      <>
                        <span
                          aria-hidden="true"
                          className="text-[#D6CEBE] dark:text-[#374151]"
                        >
                          ·
                        </span>
                        <span className="font-medium text-[#78350F] dark:text-[#FCD34D]">
                          {event.scriptureRefs}
                        </span>
                      </>
                    )}
                  </>
                )}
              </div>
              {layout === 'horizontal' && (
                <div className="mt-1 flex flex-wrap items-center gap-x-2 text-[11px] text-[#57534E] dark:text-[#9CA3AF]">
                  <span className="font-medium">{event.macroEpoch}</span>
                  {event.scriptureRefs && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-[#78350F] dark:text-[#FCD34D]">
                        {event.scriptureRefs}
                      </span>
                    </>
                  )}
                </div>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => onEdit(event)}
                aria-label={`Modifica "${event.title}"`}
                className="inline-flex min-h-[34px] items-center gap-1 rounded px-2 py-1 text-xs font-medium text-[#57534E] hover:bg-[#F2EEE6] hover:text-[#1C1917] dark:text-[#9CA3AF] dark:hover:bg-[#212834] dark:hover:text-[#F3F0E8] transition-colors cursor-pointer"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                {layout === 'vertical' && (
                  <span className="hidden sm:inline">Modifica</span>
                )}
              </button>
              <button
                type="button"
                onClick={() => onDelete(event)}
                aria-label={`Elimina "${event.title}"`}
                className="inline-flex min-h-[34px] items-center gap-1 rounded px-2 py-1 text-xs font-medium text-[#9A3412] hover:bg-[#9A3412]/10 dark:text-[#FDBA74] dark:hover:bg-[#EA580C]/15 transition-colors cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                {layout === 'vertical' && (
                  <span className="hidden sm:inline">Elimina</span>
                )}
              </button>
            </div>
          </div>

          {/* Title */}
          <h3 className="mt-2 font-serif text-lg sm:text-xl font-semibold leading-snug text-[#1C1917] dark:text-[#F3F0E8] break-words">
            {event.title}
          </h3>

          {/* Dynamic Elapsed Intervals */}
          <div className="mt-2 flex flex-col gap-1 border-y border-[#F2EEE6] py-2 text-xs dark:border-[#212834]">
            {event.customIntervalNote && (
              <div className="font-mono font-medium tabular-nums text-[#1C1917] dark:text-[#E5E7EB]">
                Intervallo: {event.customIntervalNote}
              </div>
            )}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono tabular-nums text-[#57534E] dark:text-[#9CA3AF]">
              {computedPrevSpan ? (
                <span data-testid={`prev-span-${event.id}`}>
                  {computedPrevSpan}
                </span>
              ) : (
                <span>
                  {event.era === 'FUTURE'
                    ? 'Orizzonte profetico futuro'
                    : 'Origine sequenza'}
                </span>
              )}
              {computedAdamSpan && (
                <>
                  <span aria-hidden="true">·</span>
                  <span data-testid={`adam-span-${event.id}`}>
                    {computedAdamSpan}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Short Description */}
          <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#44403C] dark:text-[#CBD5E1]">
            {event.shortDescription}
          </p>

          {/* Footer: Animated Interactive Tags + Accordion/Drawer Toggle */}
          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex min-w-0 flex-wrap items-center gap-1.5">
              {event.tags.map((tag, tagIdx) => {
                const isTagActive =
                  selectedTag != null &&
                  selectedTag !== 'ALL' &&
                  selectedTag === tag.label;
                return (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => onSelectTagFilter(tag.label)}
                    title={`Filtra per etichetta "${tag.label}"`}
                    style={{ animationDelay: `${Math.min(tagIdx * 24, 140)}ms` }}
                    className={`animate-tag-pop inline-flex min-h-[28px] items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-all duration-200 hover:scale-[1.04] active:scale-[0.97] cursor-pointer ${
                      isTagActive
                        ? 'border-[#1E3A8A] bg-[#1E3A8A]/10 text-[#1E3A8A] shadow-sm ring-2 ring-[#1E3A8A]/20 dark:border-[#FBBF24] dark:bg-[#FBBF24]/15 dark:text-[#FCD34D] dark:ring-[#FBBF24]/25'
                        : 'border-[#E5DFD3] bg-[#FBF9F5] text-[#44403C] hover:border-[#9CA3AF] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#CBD5E1] dark:hover:border-[#4B5563] dark:hover:bg-[#212834]'
                    }`}
                  >
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${
                        isTagActive ? 'animate-pulse ring-2 ring-current/30' : ''
                      }`}
                      style={{ backgroundColor: tag.color }}
                      aria-hidden="true"
                    />
                    <span>{tag.label}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleOpenDetails}
              aria-expanded={isExpanded}
              aria-controls={`accordion-body-${event.id}`}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#E5DFD3] bg-[#FBF9F5] px-3 py-1.5 text-xs font-semibold text-[#1E3A8A] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#93C5FD] dark:hover:bg-[#212834] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>
                {isExpanded ? 'Chiudi approfondimento' : 'Apri approfondimento'}
              </span>
              {isExpanded ? (
                <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Expandable Accordion Content (for Espandi Tutti or horizontal card fallback) */}
        {isExpanded && (
          <TimelineEventDetails
            event={event}
            id={`accordion-body-${event.id}`}
            onEdit={onEdit}
            onUpdatePersonalNotes={onUpdatePersonalNotes}
            onUpdateEventFields={onUpdateEventFields}
            onSelectTagFilter={onSelectTagFilter}
            selectedTag={selectedTag}
          />
        )}
      </div>
    </article>
  );
}
