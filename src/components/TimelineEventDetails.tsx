import { useState } from 'react';
import {
  ExternalLink,
  Image as ImageIcon,
  MapPin,
  Pencil,
  Plus,
  Video,
} from 'lucide-react';
import type {
  ComputedTimelineEvent,
  TimelineEditableDetailsPatch,
} from '../types/timeline';
import {
  extractVimeoId,
  extractYouTubeId,
  formatItalianNumber,
} from '../utils/chronology';
import { CARD_COLOR_MAP } from '../utils/themeTokens';

interface TimelineEventDetailsProps {
  event: ComputedTimelineEvent;
  id?: string;
  showIdentitySection?: boolean;
  onEdit: (event: ComputedTimelineEvent) => void;
  onUpdatePersonalNotes: (id: string, notes: string) => void;
  onUpdateEventFields?: (
    id: string,
    patch: TimelineEditableDetailsPatch
  ) => void;
  onSelectTagFilter?: (tagLabel: string) => void;
  selectedTag?: string | 'ALL';
  className?: string;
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

export function TimelineEventDetails({
  event,
  id,
  showIdentitySection = false,
  onEdit,
  onUpdatePersonalNotes,
  onUpdateEventFields,
  onSelectTagFilter,
  selectedTag = 'ALL',
  className = '',
}: TimelineEventDetailsProps) {
  const videoItems = event.media.filter((m) => m.type === 'video');
  const imageItems = event.media.filter((m) => m.type === 'image');
  const mapItems = event.media.filter((m) => m.type === 'map');
  const linkItems = event.media.filter((m) => m.type === 'link');
  const palette = CARD_COLOR_MAP[event.color] ?? CARD_COLOR_MAP.lapis;

  const updateField = (patch: TimelineEditableDetailsPatch) => {
    if (onUpdateEventFields) {
      onUpdateEventFields(event.id, patch);
    } else if (patch.personalNotes !== undefined) {
      onUpdatePersonalNotes(event.id, patch.personalNotes);
    }
  };

  const adamSpan =
    event.yearsFromAdam == null
      ? null
      : event.yearsFromAdam === 0
      ? 'Anno 0 umano (4026 a.E.V.)'
      : event.yearsFromAdam > 0
      ? `${formatItalianNumber(event.yearsFromAdam)} anni dalla creazione di Adamo`
      : `${formatItalianNumber(Math.abs(event.yearsFromAdam))} anni prima della creazione di Adamo`;

  const prevSpan =
    event.yearsFromPrevious != null && event.previousEventTitle
      ? event.yearsFromPrevious === 0
        ? `Stesso anno di "${event.previousEventTitle}"`
        : `+${formatItalianNumber(event.yearsFromPrevious)} anni da "${event.previousEventTitle}"`
      : null;

  return (
    <div
      id={id ?? `accordion-body-${event.id}`}
      className={`space-y-4 ${
        showIdentitySection
          ? ''
          : 'border-t border-[#E5DFD3] bg-[#FBF9F5] p-4 sm:p-6 dark:border-[#2A313C] dark:bg-[#11161F]'
      } ${className}`}
    >
      {/* Sezione 1: Identificazione e Data (in Drawer / Reading Sheet) */}
      {showIdentitySection && (
        <section
          aria-label="Identificazione e data"
          className="rounded-lg border border-[#E5DFD3] bg-[#FBF9F5] p-4 dark:border-[#2A313C] dark:bg-[#11161F]"
        >
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#57534E] dark:text-[#9CA3AF]">
            Identificazione e Data
          </h3>

          <dl className="mt-2.5 grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-2">
            <div>
              <dt className="text-[#78716C] dark:text-[#9CA3AF]">Data / Periodo</dt>
              <dd className={`mt-0.5 font-mono text-sm font-semibold tabular-nums ${palette.dateTextClass}`}>
                {event.displayDate}
              </dd>
            </div>
            <div>
              <dt className="text-[#78716C] dark:text-[#9CA3AF]">Macro-Epoca</dt>
              <dd className="mt-0.5 font-medium text-[#1C1917] dark:text-[#F3F0E8]">
                {event.macroEpoch}
              </dd>
            </div>
          </dl>

          <div className="mt-3 space-y-1 border-y border-[#E5DFD3] py-2.5 text-xs font-mono tabular-nums dark:border-[#2A313C]">
            {event.customIntervalNote && (
              <div className="font-medium text-[#1C1917] dark:text-[#E5E7EB]">
                Intervallo: {event.customIntervalNote}
              </div>
            )}
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[#57534E] dark:text-[#9CA3AF]">
              {prevSpan ? (
                <span data-testid={`prev-span-${event.id}`}>{prevSpan}</span>
              ) : (
                <span>
                  {event.era === 'FUTURE'
                    ? 'Orizzonte profetico futuro'
                    : 'Origine sequenza'}
                </span>
              )}
              {adamSpan && (
                <>
                  <span aria-hidden="true">·</span>
                  <span data-testid={`adam-span-${event.id}`}>{adamSpan}</span>
                </>
              )}
            </div>
          </div>

          {event.shortDescription && (
            <p className="mt-3 text-sm leading-relaxed text-[#44403C] dark:text-[#CBD5E1]">
              {event.shortDescription}
            </p>
          )}

          {event.tags.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#E5DFD3] pt-3 dark:border-[#2A313C]">
              {event.tags.map((tag, idx) => {
                const active = selectedTag === tag.label;
                return onSelectTagFilter ? (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => onSelectTagFilter(tag.label)}
                    title={`Filtra per etichetta "${tag.label}"`}
                    style={{ animationDelay: `${Math.min(idx * 24, 140)}ms` }}
                    className={`animate-tag-pop inline-flex min-h-[30px] items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-all duration-200 hover:scale-[1.04] active:scale-[0.97] cursor-pointer ${
                      active
                        ? 'border-[#1E3A8A] bg-[#1E3A8A]/10 text-[#1E3A8A] shadow-md ring-2 ring-[#1E3A8A]/20 dark:border-[#FBBF24] dark:bg-[#FBBF24]/15 dark:text-[#FBBF24] dark:ring-[#FBBF24]/25'
                        : 'border-[#E5DFD3] bg-[#FFFFFF] text-[#44403C] hover:border-[#9CA3AF] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#CBD5E1]'
                    }`}
                  >
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${
                        active ? 'animate-pulse ring-2 ring-current/30' : ''
                      }`}
                      style={{ backgroundColor: tag.color }}
                      aria-hidden="true"
                    />
                    <span>{tag.label}</span>
                  </button>
                ) : (
                  <span
                    key={tag.id}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#E5DFD3] bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium text-[#44403C] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#CBD5E1]"
                  >
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: tag.color }}
                      aria-hidden="true"
                    />
                    <span>{tag.label}</span>
                  </span>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Sezione 2: Contesto Storico e Biblico */}
      <section
        aria-label="Contesto storico e biblico"
        className="space-y-4 rounded-lg border border-[#E5DFD3] bg-[#FFFFFF] p-4 dark:border-[#2A313C] dark:bg-[#161B22]"
      >
        <div>
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#57534E] dark:text-[#9CA3AF]">
            Contesto Storico e Biblico
          </h3>
          <p className="mt-2 max-w-prose break-words text-sm leading-relaxed text-[#1C1917] dark:text-[#E5E7EB]">
            {event.detailedDescription || event.shortDescription}
          </p>
          {event.scriptureRefs && (
            <p className="mt-2 font-mono text-xs font-medium text-[#78350F] dark:text-[#FBBF24]">
              Riferimenti: {event.scriptureRefs}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 border-t border-[#EBE6DF] pt-3.5 sm:grid-cols-2 dark:border-[#2A313C]">
          <div className="min-w-0">
            <label
              htmlFor={`characters-roles-${event.id}`}
              className="block text-xs font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF]"
            >
              Personaggi / Ruoli
            </label>
            <textarea
              id={`characters-roles-${event.id}`}
              rows={2}
              value={event.charactersRoles ?? ''}
              onChange={(e) => updateField({ charactersRoles: e.target.value })}
              placeholder="Inserisci personaggi o ruoli coinvolti..."
              className="mt-1.5 w-full rounded-md border border-[#D6CEBE] bg-[#FBF9F5] p-2.5 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8] dark:placeholder:text-[#6B7280] dark:focus:border-[#D97706]"
            />
          </div>

          <div className="min-w-0">
            <label
              htmlFor={`places-itineraries-${event.id}`}
              className="block text-xs font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF]"
            >
              Luoghi / Itinerari
            </label>
            <textarea
              id={`places-itineraries-${event.id}`}
              rows={2}
              value={event.placesItineraries ?? ''}
              onChange={(e) => updateField({ placesItineraries: e.target.value })}
              placeholder="Inserisci città, regioni o spostamenti..."
              className="mt-1.5 w-full rounded-md border border-[#D6CEBE] bg-[#FBF9F5] p-2.5 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8] dark:placeholder:text-[#6B7280] dark:focus:border-[#D97706]"
            />
          </div>
        </div>

        <div className="border-t border-[#EBE6DF] pt-3.5 dark:border-[#2A313C]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor={`parallel-info-${event.id}`}
              className="text-xs font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF]"
            >
              Informazioni Parallele / Sincronismi
            </label>
            <span className="text-[11px] text-[#78716C] dark:text-[#9CA3AF]">
              Salvataggio automatico attivo
            </span>
          </div>
          <textarea
            id={`parallel-info-${event.id}`}
            rows={2}
            value={event.parallelInfo}
            onChange={(e) => updateField({ parallelInfo: e.target.value })}
            placeholder="Inserisci potenze mondiali, contesti storici o eventi concomitanti..."
            className="mt-1.5 w-full rounded-md border border-[#D6CEBE] bg-[#FBF9F5] p-2.5 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8] dark:placeholder:text-[#6B7280] dark:focus:border-[#D97706]"
          />
          {(event.worldCivilization || event.archaeologyEvidence) && (
            <div className="mt-2.5 flex flex-col gap-1 rounded-md border border-[#EBE6DF] bg-[#FBF9F5] px-3 py-2 text-xs text-[#57534E] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#9CA3AF]">
              {event.worldCivilization && (
                <span>
                  <strong className="font-semibold text-[#1C1917] dark:text-[#E5E7EB]">
                    Civiltà:{' '}
                  </strong>
                  {event.worldCivilization}
                </span>
              )}
              {event.archaeologyEvidence && (
                <span>
                  <strong className="font-semibold text-[#1C1917] dark:text-[#E5E7EB]">
                    Archeologia:{' '}
                  </strong>
                  {event.archaeologyEvidence}
                </span>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Sezione 3: Dettagli, Calcoli e Note */}
      <section
        aria-label="Dettagli e note"
        className="space-y-4 rounded-lg border border-[#E5DFD3] bg-[#FFFFFF] p-4 dark:border-[#2A313C] dark:bg-[#161B22]"
      >
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#57534E] dark:text-[#9CA3AF]">
          Dettagli, Calcoli e Note
        </h3>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor={`calculation-details-${event.id}`}
              className="text-xs font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF]"
            >
              Calcoli / Passaggi di Approfondimento
            </label>
            <span className="text-[11px] text-[#78716C] dark:text-[#9CA3AF]">
              Salvataggio automatico attivo
            </span>
          </div>
          <textarea
            id={`calculation-details-${event.id}`}
            rows={2}
            value={event.calculationDetails ?? ''}
            onChange={(e) => updateField({ calculationDetails: e.target.value })}
            placeholder="Inserisci passaggi di calcolo cronologico o riferimenti specifici..."
            className="mt-1.5 w-full rounded-md border border-[#D6CEBE] bg-[#FBF9F5] p-2.5 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8] dark:placeholder:text-[#6B7280] dark:focus:border-[#D97706]"
          />
        </div>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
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
            onChange={(e) => updateField({ personalNotes: e.target.value })}
            placeholder="Scrivi qui le tue osservazioni personali, collegamenti o studi su questo evento..."
            className="mt-1.5 w-full rounded-md border border-[#D6CEBE] bg-[#FBF9F5] p-2.5 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8] dark:placeholder:text-[#6B7280] dark:focus:border-[#D97706]"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#EBE6DF] pt-3 dark:border-[#2A313C]">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
            <span className="font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF]">
              Colore &amp; Etichette:
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium text-[#1C1917] dark:text-[#F3F0E8]">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: palette.hex }}
                aria-hidden="true"
              />
              <span>{palette.label}</span>
            </span>
            {event.tags.length > 0 ? (
              <span className="text-[#44403C] dark:text-[#CBD5E1]">
                {event.tags.map((t) => t.label).join(' · ')}
              </span>
            ) : (
              <span className="italic text-[#78716C] dark:text-[#9CA3AF]">
                Nessuna etichetta
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => onEdit(event)}
            className="inline-flex min-h-[36px] items-center gap-1 text-xs font-medium text-[#1E3A8A] hover:underline dark:text-[#93C5FD] cursor-pointer"
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Modifica etichette e colore</span>
          </button>
        </div>
      </section>

      {/* Sezione 4: Multimedia e Link */}
      <section
        aria-label="Multimedia e link"
        className="rounded-lg border border-[#E5DFD3] bg-[#FFFFFF] p-4 dark:border-[#2A313C] dark:bg-[#161B22]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#57534E] dark:text-[#9CA3AF]">
            Multimedia e Link
          </h3>
          <button
            type="button"
            onClick={() => onEdit(event)}
            className="inline-flex min-h-[36px] items-center gap-1 text-xs font-medium text-[#1E3A8A] hover:underline dark:text-[#93C5FD] cursor-pointer"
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
      </section>
    </div>
  );
}
