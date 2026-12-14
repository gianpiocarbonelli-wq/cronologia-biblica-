import { useMemo, useState } from 'react';
import { BookOpen, Landmark, Pencil } from 'lucide-react';
import type { ComputedTimelineEvent } from '../types/timeline';
import {
  formatItalianNumber,
  inferWorldHistoryForEvent,
} from '../utils/chronology';

interface ParallelHistoryViewProps {
  events: ComputedTimelineEvent[];
  onEditEvent: (event: ComputedTimelineEvent) => void;
}

type CivilizationFilter =
  | 'ALL'
  | 'EGITTO'
  | 'MESOPOTAMIA'
  | 'PERSIA_GRECIA'
  | 'ROMANO'
  | 'ALTRO';

const CIV_FILTERS: { id: CivilizationFilter; label: string }[] = [
  { id: 'ALL', label: 'Tutte le Civiltà' },
  { id: 'EGITTO', label: 'Egitto' },
  { id: 'MESOPOTAMIA', label: 'Mesopotamia / Assiria / Babilonia' },
  { id: 'PERSIA_GRECIA', label: 'Medo-Persia / Grecia' },
  { id: 'ROMANO', label: 'Impero Romano' },
  { id: 'ALTRO', label: 'Origini / Profetico' },
];

function matchesCivFilter(
  civilization: string,
  filter: CivilizationFilter
): boolean {
  if (filter === 'ALL') return true;
  const c = civilization.toLowerCase();
  if (filter === 'EGITTO') return c.includes('egiz') || c.includes('hyksos');
  if (filter === 'MESOPOTAMIA')
    return (
      c.includes('sumer') ||
      c.includes('akkad') ||
      c.includes('babilon') ||
      c.includes('assir') ||
      c.includes('mesopotam') ||
      c.includes('antidiluv')
    );
  if (filter === 'PERSIA_GRECIA')
    return c.includes('pers') || c.includes('grec') || c.includes('ellen');
  if (filter === 'ROMANO') return c.includes('roman');
  return (
    c.includes('origini') ||
    c.includes('profetic') ||
    c.includes('contemporanea') ||
    c.includes('moderna') ||
    c.includes('post-antica') ||
    c.includes('bronzo') ||
    c.includes('fenicia')
  );
}

export function ParallelHistoryView({
  events,
  onEditEvent,
}: ParallelHistoryViewProps) {
  const [civFilter, setCivFilter] = useState<CivilizationFilter>('ALL');

  const rows = useMemo(() => {
    return events
      .map((ev) => ({
        event: ev,
        world: inferWorldHistoryForEvent(ev),
      }))
      .filter((row) => matchesCivFilter(row.world.civilization, civFilter));
  }, [events, civFilter]);

  return (
    <section
      aria-label="Vista Parallela: Bibbia e Storia Mondiale"
      className="mx-auto max-w-[1480px] px-4 py-7 sm:px-6 lg:max-w-none lg:w-full lg:px-6 xl:px-8"
      data-testid="parallel-history-view"
    >
      <div className="mb-6 flex flex-col gap-4 border-b border-[#E5DFD3] pb-5 dark:border-[#2A313C] lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#78350F] dark:text-[#FBBF24]">
            Sincronismo Storico Comparato
          </p>
          <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917] dark:text-[#F3F0E8]">
            Vista Parallela: Bibbia vs Storia Mondiale
          </h2>
          <p className="mt-1 max-w-2xl text-xs sm:text-sm text-[#57534E] dark:text-[#9CA3AF]">
            Confronto sincronizzato per secolo ed epoca tra la linea cronologica
            biblica, gli imperi secolari (Egizi, Assiri, Babilonesi, Persiani,
            Greci, Romani) e i principali reperti archeologici.
          </p>
        </div>

        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
          {CIV_FILTERS.map((f) => {
            const active = civFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setCivFilter(f.id)}
                aria-pressed={active}
                className={`min-h-[34px] rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#1E3A8A] text-white dark:bg-[#D97706] dark:text-[#0D1117]'
                    : 'border border-[#E5DFD3] bg-[#FFFFFF] text-[#44403C] hover:border-[#B45309] dark:border-[#2A313C] dark:bg-[#161B22] dark:text-[#CBD5E1] dark:hover:border-[#D97706]'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Column Headers (Desktop) */}
      <div className="mb-4 hidden grid-cols-12 gap-4 px-3 text-xs font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF] lg:grid">
        <div className="col-span-2">Data &amp; Sincronismo</div>
        <div className="col-span-5 flex items-center gap-1.5 text-[#1E3A8A] dark:text-[#93C5FD]">
          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Cronologia Biblica</span>
        </div>
        <div className="col-span-5 flex items-center gap-1.5 text-[#78350F] dark:text-[#FCD34D]">
          <Landmark className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Storia Mondiale &amp; Archeologia</span>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-lg border border-[#E5DFD3] bg-[#FFFFFF] p-8 text-center text-sm text-[#57534E] dark:border-[#2A313C] dark:bg-[#161B22] dark:text-[#9CA3AF]">
          Nessun sincronismo trovato per i filtri selezionati.
        </div>
      ) : (
        <div className="space-y-4">
          {rows.map(({ event, world }) => (
            <article
              key={event.id}
              className="grid grid-cols-1 gap-4 rounded-lg border border-[#E5DFD3] bg-[#FFFFFF] p-4 sm:p-5 shadow-xs dark:border-[#2A313C] dark:bg-[#161B22] lg:grid-cols-12 lg:gap-6"
            >
              {/* Date & Era Column */}
              <div className="min-w-0 border-b border-[#F2EEE6] pb-3 dark:border-[#212834] lg:col-span-2 lg:border-b-0 lg:border-r lg:pb-0 lg:pr-4">
                <time className="block font-mono text-sm font-semibold tabular-nums text-[#1E3A8A] dark:text-[#93C5FD]">
                  {event.displayDate}
                </time>
                <div className="mt-1 text-xs font-medium text-[#57534E] dark:text-[#9CA3AF]">
                  {event.macroEpoch}
                </div>
                {event.yearsFromAdam !== null && (
                  <div className="mt-2 font-mono text-[11px] tabular-nums text-[#78716C] dark:text-[#9CA3AF]">
                    {event.yearsFromAdam === 0
                      ? 'Anno 0 umano'
                      : `${formatItalianNumber(event.yearsFromAdam)} anni da Adamo`}
                  </div>
                )}
              </div>

              {/* Biblical Event Column */}
              <div className="min-w-0 lg:col-span-5">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="min-w-0 font-serif text-xl font-semibold text-[#1C1917] dark:text-[#F3F0E8] break-words">
                    {event.title}
                  </h3>
                  <button
                    type="button"
                    onClick={() => onEditEvent(event)}
                    aria-label={`Modifica "${event.title}"`}
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded text-[#57534E] hover:bg-[#F2EEE6] hover:text-[#1C1917] dark:text-[#9CA3AF] dark:hover:bg-[#212834] dark:hover:text-[#F3F0E8] cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
                {event.scriptureRefs && (
                  <p className="mt-1 font-mono text-xs font-medium text-[#78350F] dark:text-[#FBBF24]">
                    {event.scriptureRefs}
                  </p>
                )}
                <p className="mt-2 text-sm leading-relaxed text-[#44403C] dark:text-[#CBD5E1]">
                  {event.shortDescription}
                </p>
                {event.customIntervalNote && (
                  <p className="mt-2 font-mono text-xs text-[#57534E] dark:text-[#9CA3AF]">
                    Intervallo: {event.customIntervalNote}
                  </p>
                )}
              </div>

              {/* World History & Archaeology Column */}
              <div className="min-w-0 rounded-md border border-[#EBE6DF] bg-[#FBF9F5] p-4 dark:border-[#2A313C] dark:bg-[#11161F] lg:col-span-5">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#92400E] dark:text-[#FBBF24]">
                  {world.civilization}
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-[#1C1917] dark:text-[#E5E7EB]">
                  {world.worldContext}
                </p>
                <div className="mt-3 border-t border-[#E5DFD3] pt-2.5 text-xs leading-relaxed text-[#57534E] dark:border-[#2A313C] dark:text-[#9CA3AF]">
                  <strong className="font-semibold text-[#1C1917] dark:text-[#F3F0E8]">
                    Prove e reperti:{' '}
                  </strong>
                  {world.archaeology}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
