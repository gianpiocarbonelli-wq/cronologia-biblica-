import { useRef } from 'react';
import {
  Check,
  Columns3,
  Download,
  ListTree,
  Moon,
  RotateCcw,
  Search,
  Sun,
  Upload,
  X,
} from 'lucide-react';
import type { MacroEpoch, TagItem, ViewLayout } from '../types/timeline';
import { MACRO_EPOCHS } from '../utils/chronology';

interface TagSummary extends TagItem {
  count: number;
}

interface WorkspaceToolbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedMacroEpoch: MacroEpoch | 'ALL';
  onSelectMacroEpoch: (epoch: MacroEpoch | 'ALL') => void;
  selectedTag: string | 'ALL';
  onSelectTag: (tagLabel: string | 'ALL') => void;
  availableTags: TagSummary[];
  layout: ViewLayout;
  onLayoutChange: (layout: ViewLayout) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  saveStatusText: string;
  onExportJson: () => void;
  onImportJsonFile: (file: File) => void;
  onRequestReset: () => void;
  onExpandAll: () => void;
  onCollapseAll: () => void;
  importError: string | null;
  onClearImportError: () => void;
}

export function WorkspaceToolbar({
  searchQuery,
  onSearchChange,
  selectedMacroEpoch,
  onSelectMacroEpoch,
  selectedTag,
  onSelectTag,
  availableTags,
  layout,
  onLayoutChange,
  theme,
  onToggleTheme,
  saveStatusText,
  onExportJson,
  onImportJsonFile,
  onRequestReset,
  onExpandAll,
  onCollapseAll,
  importError,
  onClearImportError,
}: WorkspaceToolbarProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  return (
    <section
      aria-label="Strumenti di ricerca, filtri e archivio"
      className="border-b border-[#E5DFD3] bg-[#FFFFFF] dark:border-[#2A313C] dark:bg-[#161B22]"
    >
      <div className="mx-auto max-w-[1280px] space-y-3.5 px-4 py-4 sm:px-6 lg:px-8">
        {/* Row 1: Search + View & Theme + Autosave */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative min-w-0 flex-1 max-w-xl">
            <label htmlFor="timeline-search" className="sr-only">
              Cerca in tutta la cronologia
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#57534E] dark:text-[#9CA3AF]"
              aria-hidden="true"
            />
            <input
              id="timeline-search"
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Cerca per titolo, data, scritture, testo masoretico, note o tag..."
              className="w-full min-h-[40px] rounded-md border border-[#D6CEBE] bg-[#FBF9F5] py-2 pl-10 pr-10 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8] dark:placeholder:text-[#6B7280] dark:focus:border-[#D97706] dark:focus:ring-[#D97706]/25"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Cancella ricerca"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#57534E] hover:bg-[#EBE6DF] dark:text-[#9CA3AF] dark:hover:bg-[#212834] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex min-w-0 flex-wrap items-center gap-2.5">
            {/* Segmented Layout Switcher */}
            <div
              role="group"
              aria-label="Orientamento linea del tempo"
              className="inline-flex items-center rounded-md border border-[#E5DFD3] bg-[#F7F4EE] p-0.5 dark:border-[#2A313C] dark:bg-[#0D1117]"
            >
              <button
                type="button"
                onClick={() => onLayoutChange('vertical')}
                aria-pressed={layout === 'vertical'}
                className={`inline-flex min-h-[34px] items-center gap-1.5 rounded px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  layout === 'vertical'
                    ? 'bg-[#FFFFFF] text-[#1C1917] shadow-xs dark:bg-[#212834] dark:text-[#F3F0E8]'
                    : 'text-[#57534E] hover:text-[#1C1917] dark:text-[#9CA3AF] dark:hover:text-[#F3F0E8]'
                }`}
              >
                <ListTree className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Verticale</span>
              </button>
              <button
                type="button"
                onClick={() => onLayoutChange('horizontal')}
                aria-pressed={layout === 'horizontal'}
                className={`inline-flex min-h-[34px] items-center gap-1.5 rounded px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  layout === 'horizontal'
                    ? 'bg-[#FFFFFF] text-[#1C1917] shadow-xs dark:bg-[#212834] dark:text-[#F3F0E8]'
                    : 'text-[#57534E] hover:text-[#1C1917] dark:text-[#9CA3AF] dark:hover:text-[#F3F0E8]'
                }`}
              >
                <Columns3 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Orizzontale</span>
              </button>
            </div>

            {/* Theme Switch */}
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={
                theme === 'light'
                  ? 'Attiva modalità scura'
                  : 'Attiva modalità chiara'
              }
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#E5DFD3] bg-[#FBF9F5] px-3 py-1.5 text-xs font-medium text-[#1C1917] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8] dark:hover:bg-[#212834] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {theme === 'light' ? (
                <>
                  <Moon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Tema Scuro</span>
                </>
              ) : (
                <>
                  <Sun className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Tema Chiaro</span>
                </>
              )}
            </button>

            {/* Real Autosave Indicator */}
            <div
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#14532D] dark:text-[#86EFAC] whitespace-nowrap shrink-0"
              role="status"
              aria-live="polite"
              data-testid="autosave-status"
            >
              <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{saveStatusText}</span>
            </div>
          </div>
        </div>

        {/* Row 2: Macro-Epoch Filter Tabs + Utility Actions */}
        <div className="flex flex-col gap-2.5 border-t border-[#EBE6DF] pt-3 dark:border-[#2A313C] xl:flex-row xl:items-center xl:justify-between">
          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF] whitespace-nowrap">
              Epoca:
            </span>
            <button
              type="button"
              onClick={() => onSelectMacroEpoch('ALL')}
              aria-pressed={selectedMacroEpoch === 'ALL'}
              className={`min-h-[32px] rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedMacroEpoch === 'ALL'
                  ? 'bg-[#1E3A8A] text-white dark:bg-[#D97706] dark:text-[#0D1117]'
                  : 'border border-[#E5DFD3] bg-[#FBF9F5] text-[#44403C] hover:border-[#B45309] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#CBD5E1] dark:hover:border-[#D97706]'
              }`}
            >
              Tutte
            </button>
            {MACRO_EPOCHS.map((epoch) => (
              <button
                key={epoch}
                type="button"
                onClick={() => onSelectMacroEpoch(epoch)}
                aria-pressed={selectedMacroEpoch === epoch}
                className={`min-h-[32px] rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedMacroEpoch === epoch
                    ? 'bg-[#1E3A8A] text-white dark:bg-[#D97706] dark:text-[#0D1117]'
                    : 'border border-[#E5DFD3] bg-[#FBF9F5] text-[#44403C] hover:border-[#B45309] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#CBD5E1] dark:hover:border-[#D97706]'
                }`}
              >
                {epoch}
              </button>
            ))}
          </div>

          <div
            id="archivio"
            className="flex min-w-0 flex-wrap items-center gap-1.5 shrink-0"
          >
            <button
              type="button"
              onClick={onExpandAll}
              className="min-h-[34px] rounded-md border border-[#E5DFD3] px-2.5 py-1 text-xs font-medium text-[#44403C] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:text-[#CBD5E1] dark:hover:bg-[#212834] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Espandi tutti
            </button>
            <button
              type="button"
              onClick={onCollapseAll}
              className="min-h-[34px] rounded-md border border-[#E5DFD3] px-2.5 py-1 text-xs font-medium text-[#44403C] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:text-[#CBD5E1] dark:hover:bg-[#212834] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Comprimi tutti
            </button>
            <span
              className="hidden sm:inline-block h-4 w-px bg-[#E5DFD3] dark:bg-[#2A313C]"
              aria-hidden="true"
            />
            <button
              type="button"
              onClick={onExportJson}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-[#E5DFD3] bg-[#FBF9F5] px-2.5 py-1 text-xs font-medium text-[#1C1917] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8] dark:hover:bg-[#212834] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Esporta JSON</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              aria-label="Seleziona file JSON da importare"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  onImportJsonFile(file);
                  e.target.value = '';
                }
              }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-[#E5DFD3] bg-[#FBF9F5] px-2.5 py-1 text-xs font-medium text-[#1C1917] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8] dark:hover:bg-[#212834] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Importa JSON</span>
            </button>
            <button
              type="button"
              onClick={onRequestReset}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-[#E5DFD3] bg-[#FBF9F5] px-2.5 py-1 text-xs font-medium text-[#9A3412] hover:bg-[#9A3412]/10 dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#FDBA74] dark:hover:bg-[#EA580C]/15 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Ripristina</span>
            </button>
          </div>
        </div>

        {/* Row 3: Compact Horizontal Tag / Color Filter Strip */}
        <div className="flex items-center gap-2 overflow-x-auto border-t border-[#EBE6DF] pt-2.5 pb-0.5 dark:border-[#2A313C] timeline-scroll">
          <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF] whitespace-nowrap shrink-0">
            Etichette:
          </span>
          <button
            type="button"
            onClick={() => onSelectTag('ALL')}
            aria-pressed={selectedTag === 'ALL'}
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedTag === 'ALL'
                ? 'bg-[#1C1917] text-white dark:bg-[#F3F0E8] dark:text-[#0D1117]'
                : 'border border-[#E5DFD3] bg-transparent text-[#57534E] hover:text-[#1C1917] dark:border-[#2A313C] dark:text-[#9CA3AF] dark:hover:text-[#F3F0E8]'
            }`}
          >
            Tutte
          </button>
          {availableTags.map((tag) => {
            const active = selectedTag === tag.label;
            return (
              <button
                key={tag.label}
                type="button"
                onClick={() => onSelectTag(active ? 'ALL' : tag.label)}
                aria-pressed={active}
                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'border-[#1C1917] bg-[#F2EEE6] text-[#1C1917] dark:border-[#F3F0E8] dark:bg-[#212834] dark:text-[#F3F0E8]'
                    : 'border-[#E5DFD3] bg-transparent text-[#44403C] hover:bg-[#F7F4EE] dark:border-[#2A313C] dark:text-[#CBD5E1] dark:hover:bg-[#212834]'
                }`}
              >
                <span
                  className="h-2 w-2 shrink-0 rounded-[2px]"
                  style={{ backgroundColor: tag.color }}
                  aria-hidden="true"
                />
                <span>{tag.label}</span>
                <span className="font-mono text-[11px] tabular-nums text-[#78716C] dark:text-[#9CA3AF]">
                  {tag.count}
                </span>
              </button>
            );
          })}
        </div>

        {importError && (
          <div
            role="alert"
            className="flex items-center justify-between gap-4 rounded-md border border-[#9A3412]/30 bg-[#9A3412]/10 px-4 py-2.5 text-xs font-medium text-[#9A3412] dark:border-[#EA580C]/40 dark:bg-[#EA580C]/15 dark:text-[#FDBA74]"
          >
            <span>{importError}</span>
            <button
              type="button"
              onClick={onClearImportError}
              aria-label="Chiudi avviso errore importazione"
              className="rounded p-1 hover:bg-black/10 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
