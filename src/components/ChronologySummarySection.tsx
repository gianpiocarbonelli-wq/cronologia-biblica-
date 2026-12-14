import { useState } from 'react';
import { Landmark } from 'lucide-react';

export function ChronologySummarySection() {
  const [imgError, setImgError] = useState(false);

  return (
    <section
      id="computo"
      className="border-t border-[#E5DFD3] bg-gradient-to-b from-[#FBF9F5] to-[#F3EDE0] dark:border-[#2A313C] dark:from-[#0D1117] dark:to-[#131A24]"
    >
      <div className="mx-auto max-w-[1480px] px-4 py-12 sm:px-6 lg:max-w-none lg:w-full lg:px-6 xl:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
          <figure className="min-w-0 lg:col-span-5 flex flex-col">
            <div className="relative flex-1 overflow-hidden rounded-lg border border-[#E5DFD3] dark:border-[#2A313C] bg-[#EBE6DF] dark:bg-[#161B22] min-h-[220px]">
              {!imgError ? (
                <img
                  src={`${import.meta.env.BASE_URL}src/assets/images/jerusalem_stone_relief_1797085621984.jpg`}
                  alt="Antiche colonne e muratura in pietra calcarea di Gerusalemme illuminate dalla luce del mattino"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover lg:min-h-[260px]"
                />
              ) : (
                <div className="flex h-full min-h-[220px] flex-col items-center justify-center gap-2 p-6 text-center text-[#57534E] dark:text-[#9CA3AF]">
                  <Landmark className="h-8 w-8 opacity-60" aria-hidden="true" />
                  <span className="font-serif text-base italic">
                    Pietra Storica di Gerusalemme
                  </span>
                </div>
              )}
            </div>
            <figcaption className="mt-2 font-serif text-xs italic text-[#57534E] dark:text-[#9CA3AF]">
              Fig. 2 — Architettura storica in pietra di Gerusalemme, cardine
              della cronologia dal Tempio di Salomone alla riedificazione del 455
              a.E.V.
            </figcaption>
          </figure>

          <div className="min-w-0 lg:col-span-7 flex flex-col justify-center">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#78350F] dark:text-[#FBBF24]">
              Verifica Matematica senza Anno Zero
            </p>
            <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917] dark:text-[#F3F0E8]">
              Dal 4026 a.E.V. al 2026 E.V.: 6.051 anni continui
            </h2>
            <p className="mt-3 max-w-prose text-sm leading-relaxed text-[#44403C] dark:text-[#CBD5E1]">
              Nel passaggio dall’era a.E.V. all’era volgare (E.V.), il
              calendario storico procede direttamente dall’1 a.E.V. all’1 E.V.
              senza anno zero intermedio. Pertanto qualsiasi intervallo che
              attraversa il cambio d’era richiede la sottrazione di un anno
              rispetto alla somma algebrica semplice.
            </p>

            <div className="mt-6 overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[#D6CEBE] text-[#57534E] dark:border-[#2A313C] dark:text-[#9CA3AF]">
                    <th className="py-2 pr-4 font-semibold">Tratto Cronologico</th>
                    <th className="py-2 pr-4 font-semibold">Estremi</th>
                    <th className="py-2 font-semibold text-right">Durata</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EBE6DF] dark:divide-[#212834]">
                  <tr>
                    <td className="py-2.5 pr-4 font-medium text-[#1C1917] dark:text-[#F3F0E8]">
                      Creazione di Adamo → Inizio del Diluvio
                    </td>
                    <td className="py-2.5 pr-4 font-mono tabular-nums text-[#57534E] dark:text-[#9CA3AF]">
                      4026 → 2370 a.E.V.
                    </td>
                    <td className="py-2.5 font-mono font-semibold tabular-nums text-right text-[#1E3A8A] dark:text-[#93C5FD]">
                      1.656 anni
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 font-medium text-[#1C1917] dark:text-[#F3F0E8]">
                      Patto Abraamico → Esodo e Legge
                    </td>
                    <td className="py-2.5 pr-4 font-mono tabular-nums text-[#57534E] dark:text-[#9CA3AF]">
                      1943 → 1513 a.E.V.
                    </td>
                    <td className="py-2.5 font-mono font-semibold tabular-nums text-right text-[#1E3A8A] dark:text-[#93C5FD]">
                      430 anni
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 font-medium text-[#1C1917] dark:text-[#F3F0E8]">
                      69 Settimane di Daniele → Battesimo di Gesù
                    </td>
                    <td className="py-2.5 pr-4 font-mono tabular-nums text-[#57534E] dark:text-[#9CA3AF]">
                      455 a.E.V. → 29 E.V.
                    </td>
                    <td className="py-2.5 font-mono font-semibold tabular-nums text-right text-[#92400E] dark:text-[#FBBF24]">
                      483 anni
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 font-medium text-[#1C1917] dark:text-[#F3F0E8]">
                      Creazione di Adamo → 2026 E.V. (4.025 + 2.026 anni)
                    </td>
                    <td className="py-2.5 pr-4 font-mono tabular-nums text-[#57534E] dark:text-[#9CA3AF]">
                      4026 a.E.V. → 2026 E.V.
                    </td>
                    <td className="py-2.5 font-mono font-semibold tabular-nums text-right text-[#14532D] dark:text-[#86EFAC]">
                      6.051 anni
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
