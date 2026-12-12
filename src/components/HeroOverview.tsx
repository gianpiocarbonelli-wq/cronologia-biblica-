import { useState } from 'react';
import { BookOpen } from 'lucide-react';
import { formatItalianNumber } from '../utils/chronology';

interface HeroOverviewProps {
  totalEvents: number;
  filteredCount: number;
}

export function HeroOverview({ totalEvents, filteredCount }: HeroOverviewProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <section
      id="panoramica"
      className="border-b border-[#E5DFD3] dark:border-[#2A313C] bg-[#F7F4EE] dark:bg-[#11161F]"
    >
      <div className="mx-auto max-w-[1280px] px-4 py-7 sm:px-6 lg:px-8 lg:py-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
          <div className="min-w-0 lg:col-span-7 flex flex-col justify-between gap-6">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#78350F] dark:text-[#FBBF24]">
                Archivio Cronologico · Testo Masoretico e Storia Secolare
              </p>
              <h1 className="mt-3 font-serif text-3xl font-semibold leading-[1.08] tracking-tight text-[#1C1917] dark:text-[#F3F0E8] sm:text-5xl [text-wrap:balance]">
                Cronologia Biblica Completa e Multimediale
              </h1>
              <p className="mt-4 max-w-2xl text-[15px] sm:text-base leading-relaxed text-[#44403C] dark:text-[#CBD5E1]">
                Dalla preparazione della Terra e creazione di Adamo nel{' '}
                <span className="font-mono font-medium tabular-nums text-[#1C1917] dark:text-[#F3F0E8]">
                  4026 a.E.V.
                </span>{' '}
                fino agli eventi escatologici di Rivelazione. Aggiungi o modifica
                qualsiasi nodo storico: la linea del tempo si riordina senza anno
                zero e ricalcola istantaneamente ogni intervallo.
              </p>
            </div>

            <dl className="grid grid-cols-1 gap-4 border-t border-[#E5DFD3] dark:border-[#2A313C] pt-6 sm:grid-cols-3">
              <div>
                <dt className="text-xs font-medium text-[#57534E] dark:text-[#9CA3AF]">
                  Arco storico completo
                </dt>
                <dd className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#1E3A8A] dark:text-[#93C5FD]">
                  6.014 anni
                </dd>
                <p className="mt-0.5 text-xs text-[#57534E] dark:text-[#9CA3AF]">
                  4026 a.E.V. — 1989 E.V.
                </p>
              </div>
              <div className="sm:border-l sm:border-[#E5DFD3] sm:dark:border-[#2A313C] sm:pl-4">
                <dt className="text-xs font-medium text-[#57534E] dark:text-[#9CA3AF]">
                  69 settimane profetiche
                </dt>
                <dd className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#92400E] dark:text-[#FBBF24]">
                  483 anni
                </dd>
                <p className="mt-0.5 text-xs text-[#57534E] dark:text-[#9CA3AF]">
                  455 a.E.V. — 29 E.V.
                </p>
              </div>
              <div className="sm:border-l sm:border-[#E5DFD3] sm:dark:border-[#2A313C] sm:pl-4">
                <dt className="text-xs font-medium text-[#57534E] dark:text-[#9CA3AF]">
                  Eventi in archivio
                </dt>
                <dd
                  className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#1C1917] dark:text-[#F3F0E8]"
                  data-testid="total-events-count"
                >
                  {formatItalianNumber(totalEvents)}
                </dd>
                <p className="mt-0.5 text-xs text-[#57534E] dark:text-[#9CA3AF]">
                  {filteredCount === totalEvents
                    ? 'Tutti visibili nella vista'
                    : `${formatItalianNumber(filteredCount)} visibili con i filtri`}
                </p>
              </div>
            </dl>
          </div>

          <figure className="min-w-0 lg:col-span-5 flex flex-col">
            <div className="relative flex-1 overflow-hidden rounded-lg border border-[#E5DFD3] dark:border-[#2A313C] bg-[#EBE6DF] dark:bg-[#161B22] min-h-[220px]">
              {!imgError ? (
                <img
                  src={`${import.meta.env.BASE_URL}src/assets/images/archival_scroll_chronology_1797085622066.jpg`}
                  alt="Antichi rotoli manoscritti con calligrafia ebraica, sfera armillare in ottone e bussola storica su pietra calcarea"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover lg:min-h-[270px]"
                />
              ) : (
                <div className="flex h-full min-h-[220px] flex-col items-center justify-center gap-2 p-6 text-center text-[#57534E] dark:text-[#9CA3AF]">
                  <BookOpen className="h-8 w-8 opacity-60" aria-hidden="true" />
                  <span className="font-serif text-base italic">
                    Archivio Storico e Scritturale
                  </span>
                </div>
              )}
            </div>
            <figcaption className="mt-2 font-serif text-xs italic text-[#57534E] dark:text-[#9CA3AF]">
              Fig. 1 — Manoscritti masoretici e strumenti storici per la verifica
              dei sincronismi cronologici.
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
