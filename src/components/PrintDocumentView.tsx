import { useState } from 'react';
import { Printer } from 'lucide-react';
import type { ComputedTimelineEvent } from '../types/timeline';
import {
  formatItalianNumber,
  inferWorldHistoryForEvent,
} from '../utils/chronology';

interface PrintDocumentViewProps {
  events: ComputedTimelineEvent[];
}

export function PrintDocumentView({ events }: PrintDocumentViewProps) {
  const [includeParallel, setIncludeParallel] = useState(true);
  const [includeNotes, setIncludeNotes] = useState(true);
  const [includeMathTable, setIncludeMathTable] = useState(true);

  return (
    <section
      aria-label="Esportazione e Stampa Impaginata"
      className="mx-auto max-w-[1000px] px-4 py-8 sm:px-6 lg:px-8 print:max-w-none print:p-0"
      data-testid="print-document-view"
    >
      {/* Screen-only Print Controls */}
      <div className="print:hidden mb-8 flex flex-col gap-4 rounded-lg border border-[#E5DFD3] bg-[#FFFFFF] p-5 shadow-xs dark:border-[#2A313C] dark:bg-[#161B22] sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#78350F] dark:text-[#FBBF24]">
            Documento Editoriale Impaginato
          </p>
          <h2 className="mt-1 font-serif text-2xl font-semibold text-[#1C1917] dark:text-[#F3F0E8]">
            Anteprima Stampa &amp; Salvataggio PDF
          </h2>
          <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-[#44403C] dark:text-[#CBD5E1]">
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={includeParallel}
                onChange={(e) => setIncludeParallel(e.target.checked)}
                className="h-3.5 w-3.5 rounded"
              />
              <span>Includi Storia Parallela &amp; Archeologia</span>
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={includeNotes}
                onChange={(e) => setIncludeNotes(e.target.checked)}
                className="h-3.5 w-3.5 rounded"
              />
              <span>Includi Note Personali</span>
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={includeMathTable}
                onChange={(e) => setIncludeMathTable(e.target.checked)}
                className="h-3.5 w-3.5 rounded"
              />
              <span>Includi Tabella 6.051 Anni</span>
            </label>
          </div>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 self-start rounded-md bg-[#1E3A8A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#172E6E] dark:bg-[#D97706] dark:text-[#0D1117] dark:hover:bg-[#F59E0B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Printer className="h-4 w-4" aria-hidden="true" />
          <span>Stampa / Salva PDF</span>
        </button>
      </div>

      {/* Printable Editorial Sheet */}
      <div className="rounded-lg border border-[#E5DFD3] bg-[#FFFFFF] p-4 sm:p-8 text-[#1C1917] shadow-xs dark:border-[#2A313C] dark:bg-[#161B22] dark:text-[#F3F0E8] print:border-0 print:bg-white print:p-0 print:text-black print:shadow-none">
        <header className="border-b-2 border-[#1C1917] pb-5 dark:border-[#374151] print:border-black">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#78350F] dark:text-[#FBBF24] print:text-neutral-700">
            Cronologia Biblica Completa e Multimediale · Edizione Stampabile
          </p>
          <h1 className="mt-2 font-serif text-2xl sm:text-4xl font-bold">
            Linea Cronologica Continua dal 4026 a.E.V.
          </h1>
          <p className="mt-2 text-xs text-[#57534E] dark:text-[#9CA3AF] print:text-neutral-600">
            Totale eventi inclusi: {events.length} · Computo storico senza anno
            zero (1 a.E.V. → 1 E.V.) · Generato il{' '}
            {new Date().toLocaleDateString('it-IT')}
          </p>
        </header>

        <div className="mt-6 space-y-6 divide-y divide-[#E5DFD3] dark:divide-[#2A313C] print:divide-neutral-300">
          {events.map((ev, idx) => {
            const world = inferWorldHistoryForEvent(ev);
            return (
              <article
                key={ev.id}
                className="print-avoid-break pt-5 first:pt-0"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="flex flex-wrap items-baseline gap-2.5">
                    <span className="font-mono text-xs font-semibold text-[#57534E] dark:text-[#9CA3AF] print:text-neutral-600">
                      {String(idx + 1).padStart(2, '0')}.
                    </span>
                    <time className="font-mono text-base font-bold text-[#1E3A8A] dark:text-[#93C5FD] print:text-black">
                      {ev.displayDate}
                    </time>
                    <span className="text-xs text-[#57534E] dark:text-[#9CA3AF] print:text-neutral-600">
                      ({ev.macroEpoch})
                    </span>
                  </div>
                  {ev.scriptureRefs && (
                    <span className="font-mono text-xs font-medium text-[#78350F] dark:text-[#FBBF24] print:text-neutral-700">
                      {ev.scriptureRefs}
                    </span>
                  )}
                </div>

                <h3 className="mt-1.5 font-serif text-xl sm:text-2xl font-semibold break-words">
                  {ev.title}
                </h3>

                <p className="mt-1 font-mono text-xs text-[#57534E] dark:text-[#9CA3AF] print:text-neutral-700">
                  {ev.customIntervalNote
                    ? `Intervallo: ${ev.customIntervalNote}`
                    : ''}
                  {ev.yearsFromPrevious !== null && ev.previousEventTitle
                    ? `${ev.customIntervalNote ? ' · ' : ''}+${formatItalianNumber(ev.yearsFromPrevious)} anni da "${ev.previousEventTitle}"`
                    : ''}
                  {ev.yearsFromAdam !== null
                    ? ` · ${formatItalianNumber(ev.yearsFromAdam)} anni da Adamo`
                    : ''}
                </p>

                <p className="mt-2.5 text-sm leading-relaxed text-[#292524] dark:text-[#E5E7EB] print:text-neutral-900">
                  {ev.detailedDescription || ev.shortDescription}
                </p>

                {includeParallel && (ev.parallelInfo || world.worldContext) && (
                  <div className="mt-3 rounded border border-[#EBE6DF] bg-[#FBF9F5] p-3 text-xs leading-relaxed dark:border-[#2A313C] dark:bg-[#0D1117] print:border-neutral-300 print:bg-neutral-50">
                    {ev.parallelInfo && (
                      <p>
                        <strong>Informazioni parallele: </strong>
                        {ev.parallelInfo}
                      </p>
                    )}
                    <p className={ev.parallelInfo ? 'mt-1.5' : ''}>
                      <strong>Storia Mondiale ({world.civilization}): </strong>
                      {world.worldContext} — <em>Reperti:</em>{' '}
                      {world.archaeology}
                    </p>
                  </div>
                )}

                {includeNotes && ev.personalNotes.trim() && (
                  <div className="mt-2.5 border-l-2 border-[#B45309] pl-3 text-xs italic text-[#44403C] dark:text-[#CBD5E1] print:border-neutral-600 print:text-neutral-800">
                    <strong>Note personali: </strong>
                    {ev.personalNotes}
                  </div>
                )}
              </article>
            );
          })}
        </div>

        {includeMathTable && (
          <div className="print-avoid-break mt-10 border-t-2 border-[#1C1917] pt-6 dark:border-[#374151] print:border-black">
            <h2 className="font-serif text-xl sm:text-2xl font-semibold">
              Riepilogo Aritmetico (4026 a.E.V. → 2026 E.V. = 6.051 Anni)
            </h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#D6CEBE] dark:border-[#2A313C] print:border-black">
                    <th className="py-2 pr-4 font-semibold">Tratto Cronologico</th>
                    <th className="py-2 pr-4 font-semibold">Estremi</th>
                    <th className="py-2 font-semibold text-right">Durata</th>
                  </tr>
                </thead>
              <tbody className="divide-y divide-[#EBE6DF] dark:divide-[#212834] print:divide-neutral-300">
                <tr>
                  <td className="py-2 pr-4">Creazione di Adamo → Inizio del Diluvio</td>
                  <td className="py-2 pr-4 font-mono">4026 → 2370 a.E.V.</td>
                  <td className="py-2 font-mono font-semibold text-right">1.656 anni</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4">Patto Abraamico → Esodo e Legge</td>
                  <td className="py-2 pr-4 font-mono">1943 → 1513 a.E.V.</td>
                  <td className="py-2 font-mono font-semibold text-right">430 anni</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4">Esodo → Tempio di Salomone</td>
                  <td className="py-2 pr-4 font-mono">1513 → 1034 a.E.V.</td>
                  <td className="py-2 font-mono font-semibold text-right">479 anni</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4">69 Settimane → Battesimo di Gesù</td>
                  <td className="py-2 pr-4 font-mono">455 a.E.V. → 29 E.V.</td>
                  <td className="py-2 font-mono font-semibold text-right">483 anni</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-semibold">Computo totale senza anno zero (4.025 + 2.026 anni)</td>
                  <td className="py-2 pr-4 font-mono">4026 a.E.V. → 2026 E.V.</td>
                  <td className="py-2 font-mono font-bold text-right">6.051 anni</td>
                </tr>
              </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
