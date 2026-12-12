import { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Image as ImageIcon,
  MapPin,
  Pencil,
  Plus,
  Trash2,
  Video,
} from 'lucide-react';
import type { ComputedTimelineEvent, ViewLayout } from '../types/timeline';
import {
  extractVimeoId,
  extractYouTubeId,
  formatItalianNumber,
} from '../utils/chronology';
import { CARD_COLOR_MAP } from '../utils/themeTokens';

interface TimelineEventCardProps {
  event: ComputedTimelineEvent;
  index: number;
  layout: ViewLayout;
  isExpanded: boolean;
  onToggleExpand: (id: string) => void;
  onEdit: (event: ComputedTimelineEvent) => void;
  onDelete: (event: ComputedTimelineEvent) => void;
  onUpdatePersonalNotes: (id: string, notes: string) => void;
  onSelectTagFilter: (tagLabel: string) => void;
}

function MediaImagePreview({ url, title }: { url: string; title: string }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 rounded-md border border-[#E5DFD3] bg-[#F7F4EE] p-4 text-center dark:border-[#2A313C] dark:bg-[#0D1117]">
        <ImageIcon
          className="h-6 w-6 text-[#78716C] dark:text-[#9CA3AF]"
          aria-hidden="true"
        />
        <span className="text-xs font-medium text-[#44403C] dark:text-[#CBD5E1]">
          {title}
        </span>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs font-medium text-[#1E3A8A] hover:underline dark:text-[#93C5FD]"
        >
          <span>Apri immagine esterna</span>
          <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </a>
      </div>
    );
  }

  return (
    <figure className="overflow-hidden rounded-md border border-[#E5DFD3] bg-[#F7F4EE] dark:border-[#2A313C] dark:bg-[#0D1117]">
      <img
        src={url}
        alt={title}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-44 w-full object-cover"
      />
      <figcaption className="flex items-center justify-between gap-2 px-3 py-2 text-xs text-[#44403C] dark:text-[#CBD5E1]">
        <span className="truncate font-medium">{title}</span>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Apri "${title}" in una nuova scheda`}
          className="shrink-0 text-[#1E3A8A] hover:underline dark:text-[#93C5FD]"
        >
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </figcaption>
    </figure>
  );
}

export function TimelineEventCard({
  event,
  index,
  layout,
  isExpanded,
  onToggleExpand,
  onEdit,
  onDelete,
  onUpdatePersonalNotes,
  onSelectTagFilter,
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

  const videoItems = event.media.filter((m) => m.type === 'video');
  const imageItems = event.media.filter((m) => m.type === 'image');
  const mapItems = event.media.filter((m) => m.type === 'map');
  const linkItems = event.media.filter((m) => m.type === 'link');

  return (
    <article
      data-testid={`timeline-card-${event.id}`}
      className={
        layout === 'vertical'
          ? 'relative pl-8 sm:pl-12'
          : 'relative flex w-[340px] sm:w-[400px] shrink-0 flex-col pt-8'
      }
    >
      {/* Timeline Node Dot */}
      {layout === 'vertical' ? (
        <div
          aria-hidden="true"
          className={`absolute left-0 top-6 flex h-5 w-5 items-center justify-center rounded-full ring-4 ${palette.nodeClass}`}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-white" />
        </div>
      ) : (
        <div
          aria-hidden="true"
          className={`absolute left-6 top-0 flex h-5 w-5 items-center justify-center rounded-full ring-4 ${palette.nodeClass}`}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-white" />
        </div>
      )}

      {/* Card Surface: single-level elevation, top hairline color accent, NO left border */}
      <div
        className={`flex flex-col justify-between rounded-lg border border-t-2 border-[#E5DFD3] bg-[#FFFFFF] shadow-xs transition-colors dark:border-[#2A313C] dark:bg-[#161B22] ${
          layout === 'horizontal' ? 'h-full' : ''
        } ${palette.topAccentClass}`}
      >
        {/* Header / Summary */}
        <div className="flex flex-1 flex-col p-5 sm:p-6">
          {/* Top Metadata Row: Unboxed text with typographic separators */}
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                <span className="font-mono font-medium tabular-nums text-[#78716C] dark:text-[#9CA3AF]">
                  {String(index + 1).padStart(2, '0')}.
                </span>
                <time
                  className={`font-mono text-sm font-semibold tabular-nums ${palette.dateTextClass}`}
                >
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
                className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-[#57534E] hover:bg-[#F2EEE6] hover:text-[#1C1917] dark:text-[#9CA3AF] dark:hover:bg-[#212834] dark:hover:text-[#F3F0E8] transition-colors cursor-pointer"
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
                className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-[#9A3412] hover:bg-[#9A3412]/10 dark:text-[#FDBA74] dark:hover:bg-[#EA580C]/15 transition-colors cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                {layout === 'vertical' && (
                  <span className="hidden sm:inline">Elimina</span>
                )}
              </button>
            </div>
          </div>

          {/* Title */}
          <h3 className="mt-2.5 font-serif text-2xl font-semibold leading-snug text-[#1C1917] dark:text-[#F3F0E8]">
            {event.title}
          </h3>

          {/* Dynamic Elapsed Intervals */}
          <div className="mt-2.5 flex flex-col gap-1 border-y border-[#F2EEE6] py-2.5 text-xs dark:border-[#212834]">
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
          <p className="mt-3 flex-1 text-sm leading-relaxed text-[#44403C] dark:text-[#CBD5E1]">
            {event.shortDescription}
          </p>

          {/* Footer: Unboxed Colored Tags + Accordion Toggle */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
              {event.tags.map((tag) => (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() => onSelectTagFilter(tag.label)}
                  title={`Filtra per etichetta "${tag.label}"`}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#44403C] hover:underline dark:text-[#CBD5E1] cursor-pointer"
                >
                  <span
                    className="h-2 w-2 shrink-0 rounded-[2px]"
                    style={{ backgroundColor: tag.color }}
                    aria-hidden="true"
                  />
                  <span>{tag.label}</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => onToggleExpand(event.id)}
              aria-expanded={isExpanded}
              aria-controls={`accordion-body-${event.id}`}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#E5DFD3] bg-[#FBF9F5] px-3 py-1.5 text-xs font-semibold text-[#1E3A8A] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#93C5FD] dark:hover:bg-[#212834] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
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

        {/* Expandable Accordion Content */}
        {isExpanded && (
          <div
            id={`accordion-body-${event.id}`}
            className="space-y-5 border-t border-[#E5DFD3] bg-[#FBF9F5] p-5 sm:p-6 dark:border-[#2A313C] dark:bg-[#11161F]"
          >
            {/* 1. Detailed Description & Scripture References */}
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF]">
                Approfondimento e Riferimenti Scritturali
              </h4>
              <p className="mt-2 max-w-prose text-sm leading-relaxed text-[#1C1917] dark:text-[#E5E7EB]">
                {event.detailedDescription || event.shortDescription}
              </p>
              {event.scriptureRefs && (
                <p className="mt-2 font-mono text-xs font-medium text-[#78350F] dark:text-[#FBBF24]">
                  Riferimenti: {event.scriptureRefs}
                </p>
              )}
            </div>

            {/* 2. Informazioni Parallele */}
            <div className="border-t border-[#E5DFD3] pt-4 dark:border-[#2A313C]">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF]">
                Informazioni Parallele
              </h4>
              <p className="mt-2 max-w-prose text-sm leading-relaxed text-[#44403C] dark:text-[#CBD5E1]">
                {event.parallelInfo ||
                  'Nessuna nota storica o genealogica parallela inserita.'}
              </p>
            </div>

            {/* 3. Note Personali (Inline Editable) */}
            <div className="border-t border-[#E5DFD3] pt-4 dark:border-[#2A313C]">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor={`personal-notes-${event.id}`}
                  className="text-xs font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF]"
                >
                  Note Personali
                </label>
                <span className="text-[11px] text-[#78716C] dark:text-[#9CA3AF]">
                  Salvataggio automatico attivo
                </span>
              </div>
              <textarea
                id={`personal-notes-${event.id}`}
                rows={3}
                value={event.personalNotes}
                onChange={(e) =>
                  onUpdatePersonalNotes(event.id, e.target.value)
                }
                placeholder="Scrivi qui le tue osservazioni personali, collegamenti o studi su questo evento..."
                className="mt-2 w-full rounded-md border border-[#D6CEBE] bg-[#FFFFFF] p-3 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8] dark:placeholder:text-[#6B7280] dark:focus:border-[#D97706]"
              />
            </div>

            {/* 4. Multimedia e Link */}
            <div className="border-t border-[#E5DFD3] pt-4 dark:border-[#2A313C]">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF]">
                  Multimedia e Link
                </h4>
                <button
                  type="button"
                  onClick={() => onEdit(event)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#1E3A8A] hover:underline dark:text-[#93C5FD] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Gestisci media</span>
                </button>
              </div>

              {event.media.length === 0 ? (
                <p className="mt-2 text-xs italic text-[#78716C] dark:text-[#9CA3AF]">
                  Nessun contenuto multimediale associato. Usa &ldquo;Gestisci
                  media&rdquo; per aggiungere video YouTube, immagini o documenti.
                </p>
              ) : (
                <div className="mt-3 space-y-4">
                  {/* Embedded Videos (YouTube & Vimeo) */}
                  {videoItems.length > 0 && (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {videoItems.map((video) => {
                        const ytId = extractYouTubeId(video.url);
                        const vimeoId = ytId ? null : extractVimeoId(video.url);
                        const embedUrl = ytId
                          ? `https://www.youtube-nocookie.com/embed/${ytId}`
                          : vimeoId
                          ? `https://player.vimeo.com/video/${vimeoId}`
                          : null;
                        const providerLabel = ytId
                          ? 'YouTube'
                          : vimeoId
                          ? 'Vimeo'
                          : 'Video';

                        if (embedUrl) {
                          return (
                            <div
                              key={video.id}
                              className="overflow-hidden rounded-md border border-[#E5DFD3] bg-[#FFFFFF] dark:border-[#2A313C] dark:bg-[#0D1117]"
                            >
                              <div className="aspect-video w-full">
                                <iframe
                                  src={embedUrl}
                                  title={video.title}
                                  className="h-full w-full"
                                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                  allowFullScreen
                                />
                              </div>
                              <div className="flex items-center justify-between gap-2 px-3 py-2 text-xs">
                                <span className="truncate font-medium text-[#1C1917] dark:text-[#F3F0E8]">
                                  {video.title}
                                </span>
                                <a
                                  href={video.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="shrink-0 text-[#1E3A8A] hover:underline dark:text-[#93C5FD]"
                                >
                                  {providerLabel}
                                </a>
                              </div>
                            </div>
                          );
                        }
                        return (
                          <a
                            key={video.id}
                            href={video.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-between gap-3 rounded-md border border-[#E5DFD3] bg-[#FFFFFF] p-3 text-xs font-medium text-[#1C1917] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8] dark:hover:bg-[#212834]"
                          >
                            <span className="inline-flex items-center gap-2 truncate">
                              <Video
                                className="h-4 w-4 shrink-0 text-[#9A3412] dark:text-[#FDBA74]"
                                aria-hidden="true"
                              />
                              <span className="truncate">{video.title}</span>
                            </span>
                            <ExternalLink
                              className="h-3.5 w-3.5 shrink-0"
                              aria-hidden="true"
                            />
                          </a>
                        );
                      })}
                    </div>
                  )}

                  {/* Image Gallery */}
                  {imageItems.length > 0 && (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {imageItems.map((img) => (
                        <MediaImagePreview
                          key={img.id}
                          url={img.url}
                          title={img.title}
                        />
                      ))}
                    </div>
                  )}

                  {/* Maps & Geographic References */}
                  {mapItems.length > 0 && (
                    <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {mapItems.map((mapItem) => (
                        <li key={mapItem.id}>
                          <a
                            href={mapItem.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-between gap-2 rounded-md border border-[#E5DFD3] bg-[#FFFFFF] px-3 py-2.5 text-xs font-medium text-[#1C1917] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8] dark:hover:bg-[#212834]"
                          >
                            <span className="inline-flex items-center gap-2 truncate">
                              <MapPin
                                className="h-4 w-4 shrink-0 text-[#14532D] dark:text-[#86EFAC]"
                                aria-hidden="true"
                              />
                              <span className="truncate">{mapItem.title}</span>
                            </span>
                            <ExternalLink
                              className="h-3.5 w-3.5 shrink-0"
                              aria-hidden="true"
                            />
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}

                  {/* External Links */}
                  {linkItems.length > 0 && (
                    <ul className="space-y-2">
                      {linkItems.map((link) => (
                        <li key={link.id}>
                          <a
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 text-xs font-medium text-[#1E3A8A] hover:underline dark:text-[#93C5FD]"
                          >
                            <ExternalLink
                              className="h-3.5 w-3.5 shrink-0"
                              aria-hidden="true"
                            />
                            <span>{link.title}</span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
