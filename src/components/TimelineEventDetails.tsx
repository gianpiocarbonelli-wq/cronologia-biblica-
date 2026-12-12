import { useState } from 'react';
import {
  ExternalLink,
  Image as ImageIcon,
  MapPin,
  Plus,
  Video,
} from 'lucide-react';
import type { ComputedTimelineEvent } from '../types/timeline';
import { extractVimeoId, extractYouTubeId } from '../utils/chronology';

interface TimelineEventDetailsProps {
  event: ComputedTimelineEvent;
  id?: string;
  onEdit: (event: ComputedTimelineEvent) => void;
  onUpdatePersonalNotes: (id: string, notes: string) => void;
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
  onEdit,
  onUpdatePersonalNotes,
  className = '',
}: TimelineEventDetailsProps) {
  const videoItems = event.media.filter((m) => m.type === 'video');
  const imageItems = event.media.filter((m) => m.type === 'image');
  const mapItems = event.media.filter((m) => m.type === 'map');
  const linkItems = event.media.filter((m) => m.type === 'link');

  return (
    <div
      id={id ?? `accordion-body-${event.id}`}
      className={`space-y-5 border-t border-[#E5DFD3] bg-[#FBF9F5] p-5 sm:p-6 dark:border-[#2A313C] dark:bg-[#11161F] ${className}`}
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
          onChange={(e) => onUpdatePersonalNotes(event.id, e.target.value)}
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
  );
}
