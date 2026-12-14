import { useState } from 'react';
import { BookOpen } from 'lucide-react';
import { formatItalianNumber } from '../utils/chronology';

interface HeroOverviewProps {
  totalEvents: number;
  filteredCount: number;
  isDesktopExpanded?: boolean;
}

export function HeroOverview({
  totalEvents,
  filteredCount,
  isDesktopExpanded = false,
}: HeroOverviewProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <section
      id="panoramica"
      className={`border-b border-[#E5DFD3] dark:border-[#2A313C] bg-gradient-to-b from-[#FBF9F5] via-[#F7F3EA] to-[#F3EDE0] dark:from-[#0D1117] dark:via-[#11161F] dark:to-[#131A24] ${
        isDesktopExpanded ? 'lg:hidden' : ''
      }`}
    >
      <div className="mx-auto flex max-w-[1480px] flex-col gap-3 px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-6 lg:max-w-none lg:w-full lg:px-6 xl:px-8 lg:py-2.5">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
            <h1 className="font-serif text-lg sm:text-2xl font-semibold tracking-tight text-[#1C1917] dark:text-[#F3F0E8]">
              Cronologia Biblica Completa e Multimediale
            </h1>
            <span className="hidden md:inline text-xs font-medium text-[#78350F] dark:text-[#FBBF24]">
              Testo Masoretico &amp; Storia Secolare
            </span>
          </div>
          <p className="mt-0.5 hidden sm:block text-xs text-[#57534E] dark:text-[#9CA3AF]">
            Computo continuo dal{' '}
            <span className="font-mono font-medium tabular-nums text-[#1C1917] dark:text-[#F3F0E8]">
              4026 a.E.V.
            </span>{' '}
            senza anno zero fino a Rivelazione, con ricalcolo automatico degli intervalli.
          </p>
        </div>

        <div className="flex items-center justify-between gap-4 sm:justify-end">
          <dl className="flex items-center gap-3.5 sm:gap-5 text-xs">
            <div>
              <dt className="text-[10px] font-medium text-[#57534E] dark:text-[#9CA3AF]">
                Arco storico
              </dt>
              <dd className="font-mono text-sm sm:text-base font-semibold tabular-nums text-[#1E3A8A] dark:text-[#93C5FD]">
                6.051 anni
              </dd>
            </div>
            <div className="border-l border-[#D6CEBE] pl-3.5 sm:pl-5 dark:border-[#2A313C]">
              <dt className="text-[10px] font-medium text-[#57534E] dark:text-[#9CA3AF]">
                69 settimane
              </dt>
              <dd className="font-mono text-sm sm:text-base font-semibold tabular-nums text-[#92400E] dark:text-[#FBBF24]">
                483 anni
              </dd>
            </div>
            <div className="border-l border-[#D6CEBE] pl-3.5 sm:pl-5 dark:border-[#2A313C]">
              <dt className="text-[10px] font-medium text-[#57534E] dark:text-[#9CA3AF]">
                Eventi
              </dt>
              <dd
                className="font-mono text-sm sm:text-base font-semibold tabular-nums text-[#1C1917] dark:text-[#F3F0E8]"
                data-testid="total-events-count"
              >
                {formatItalianNumber(totalEvents)}
                {filteredCount !== totalEvents && (
                  <span className="ml-1 text-[11px] font-normal text-[#57534E] dark:text-[#9CA3AF]">
                    ({formatItalianNumber(filteredCount)})
                  </span>
                )}
              </dd>
            </div>
          </dl>

          <figure className="hidden lg:block shrink-0">
            <div className="h-12 w-20 overflow-hidden rounded-md border border-[#E5DFD3] bg-[#EBE6DF] dark:border-[#2A313C] dark:bg-[#161B22]">
              {!imgError ? (
                <img
                  src={`${import.meta.env.BASE_URL}src/assets/images/archival_scroll_chronology_1797085622066.jpg`}
                  alt="Antichi rotoli manoscritti con calligrafia ebraica, sfera armillare e bussola storica"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-[#57534E] dark:text-[#9CA3AF]">
                  <BookOpen className="h-4 w-4 opacity-70" aria-hidden="true" />
                </div>
              )}
            </div>
          </figure>
        </div>
      </div>
    </section>
  );
}
