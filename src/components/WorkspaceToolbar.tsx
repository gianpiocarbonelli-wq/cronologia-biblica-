import { useState } from 'react';
import {
  ChevronDown,
  Columns3,
  ListTree,
  Maximize2,
  Minimize2,
  Moon,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sun,
  X,
} from 'lucide-react';
import type { MacroEpoch, TagItem, ViewLayout } from '../types/timeline';
import { MACRO_EPOCHS } from '../utils/chronology';
import { EPOCH_THEME_MAP } from '../utils/themeTokens';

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
  onExpandAll: () => void;
  onCollapseAll: () => void;
  importError: string | null;
  onClearImportError: () => void;
  isDesktopExpanded?: boolean;
  onToggleDesktopExpanded?: () => void;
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
  onExpandAll,
  onCollapseAll,
  importError,
  onClearImportError,
  isDesktopExpanded = false,
  onToggleDesktopExpanded,
}: WorkspaceToolbarProps) {
  const [filtersOpen, setFiltersOpen] = useState(false);

  const hasEpochFilter = selectedMacroEpoch !== 'ALL';
  const hasTagFilter = selectedTag !== 'ALL';
  const activeFilterCount = (hasEpochFilter ? 1 : 0) + (hasTagFilter ? 1 : 0);

  const epochSummary =
    selectedMacroEpoch === 'ALL' ? 'Tutte' : selectedMacroEpoch;
  const tagSummary = selectedTag === 'ALL' ? 'Tutte' : selectedTag;

  return (
    <section
      aria-label="Strumenti di ricerca e filtri"
      className="border-b border-[#E5DFD3] bg-[#FFFFFF] dark:border-[#2A313C] dark:bg-[#161B22]"
    >
      <div
        className={`mx-auto max-w-[1480px] space-y-2 px-3 py-2.5 sm:px-6 lg:max-w-none lg:w-full lg:px-6 xl:px-8 ${
          isDesktopExpanded ? 'lg:py-1.5' : 'lg:py-2'
        }`}
      >
        {/* Single Row: Search + Vertical/Horizontal + Theme Icon + Collapsible Filter Drawer Toggle */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
          <div className="relative min-w-[180px] flex-1">
            <label htmlFor="timeline-search" className="sr-only">
              Cerca in tutta la cronologia
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#57534E] dark:text-[#9CA3AF]"
              aria-hidden="true"
            />
            <input
              id="timeline-search"
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Cerca titolo, data, scritture..."
              className="w-full min-h-[38px] rounded-md border border-[#D6CEBE] bg-[#FBF9F5] py-1.5 pl-9 pr-8 text-xs sm:text-sm text-[#1C1917] placeholder:text-[#78716C] focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8] dark:placeholder:text-[#6B7280] dark:focus:border-[#D97706] dark:focus:ring-[#D97706]/25"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Cancella ricerca"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-[#57534E] hover:bg-[#EBE6DF] dark:text-[#9CA3AF] dark:hover:bg-[#212834] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex w-full sm:w-auto items-center justify-between sm:justify-end gap-1.5 shrink-0">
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
                className={`inline-flex min-h-[34px] items-center gap-1 rounded px-2 sm:px-2.5 py-1 text-xs font-medium transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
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
                className={`inline-flex min-h-[34px] items-center gap-1 rounded px-2 sm:px-2.5 py-1 text-xs font-medium transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  layout === 'horizontal'
                    ? 'bg-[#FFFFFF] text-[#1C1917] shadow-xs dark:bg-[#212834] dark:text-[#F3F0E8]'
                    : 'text-[#57534E] hover:text-[#1C1917] dark:text-[#9CA3AF] dark:hover:text-[#F3F0E8]'
                }`}
              >
                <Columns3 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Orizzontale</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              {/* Theme Icon Toggle */}
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={
                  theme === 'light'
                    ? 'Attiva modalità scura'
                    : 'Attiva modalità chiara'
                }
                title={
                  theme === 'light'
                    ? 'Attiva tema scuro'
                    : 'Attiva tema chiaro'
                }
                className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-md border border-[#E5DFD3] bg-[#FBF9F5] text-[#1C1917] hover:bg-[#F2EEE6] active:scale-[0.97] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8] dark:hover:bg-[#212834] transition-all duration-150 cursor-pointer"
              >
                {theme === 'light' ? (
                  <Moon className="h-4 w-4 shrink-0" aria-hidden="true" />
                ) : (
                  <Sun className="h-4 w-4 shrink-0 text-[#FBBF24]" aria-hidden="true" />
                )}
              </button>

              {/* Collapsible Filter Drawer Toggle */}
              <button
                type="button"
                onClick={() => setFiltersOpen((prev) => !prev)}
                aria-expanded={filtersOpen}
                aria-controls="collapsible-filters-drawer"
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-md border px-2.5 sm:px-3 py-1.5 text-xs font-semibold transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                  filtersOpen || activeFilterCount > 0
                    ? 'border-[#1E3A8A]/45 bg-[#1E3A8A]/8 text-[#1E3A8A] shadow-xs dark:border-[#D97706]/50 dark:bg-[#D97706]/12 dark:text-[#FCD34D]'
                    : 'border-[#E5DFD3] bg-[#FBF9F5] text-[#1C1917] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8] dark:hover:bg-[#212834]'
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Filtri &amp; Epoche</span>
                <span className="hidden lg:inline max-w-[210px] truncate rounded-full bg-[#FFFFFF]/90 px-2 py-0.5 text-[11px] font-medium text-[#57534E] border border-[#E5DFD3] dark:bg-[#161B22] dark:text-[#CBD5E1] dark:border-[#2A313C]">
                  Epoca: {epochSummary} · Etichetta: {tagSummary}
                </span>
                {activeFilterCount > 0 && (
                  <span className="lg:hidden inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#1E3A8A] px-1 font-mono text-[10px] font-bold text-white dark:bg-[#D97706] dark:text-[#0D1117]">
                    {activeFilterCount}
                  </span>
                )}
                <ChevronDown
                  className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${
                    filtersOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {onToggleDesktopExpanded && (
                <button
                  type="button"
                  onClick={onToggleDesktopExpanded}
                  aria-pressed={isDesktopExpanded}
                  data-testid="desktop-expand-toolbar-btn"
                  title={
                    isDesktopExpanded
                      ? 'Ripristina vista normale'
                      : 'Espandi la linea cronologica su tutto lo schermo'
                  }
                  className={`hidden lg:inline-flex min-h-[38px] items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                    isDesktopExpanded
                      ? 'border-[#1E3A8A]/55 bg-[#1E3A8A]/10 text-[#1E3A8A] shadow-xs dark:border-[#D97706]/55 dark:bg-[#D97706]/15 dark:text-[#FCD34D]'
                      : 'border-[#E5DFD3] bg-[#FBF9F5] text-[#1C1917] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8] dark:hover:bg-[#212834]'
                  }`}
                >
                  {isDesktopExpanded ? (
                    <Minimize2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  ) : (
                    <Maximize2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  )}
                  <span>{isDesktopExpanded ? 'Vista Normale' : 'Espandi Vista'}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Compact Active Summary Bar on Mobile/Tablet when drawer is closed */}
        {!filtersOpen && (
          <div className="flex lg:hidden items-center justify-between gap-2 text-[11px] text-[#57534E] dark:text-[#9CA3AF]">
            <span className="truncate">
              Epoca: <strong className="font-medium text-[#1C1917] dark:text-[#E5E7EB]">{epochSummary}</strong> · Etichetta:{' '}
              <strong className="font-medium text-[#1C1917] dark:text-[#E5E7EB]">{tagSummary}</strong>
            </span>
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  onSelectMacroEpoch('ALL');
                  onSelectTag('ALL');
                }}
                className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#1E3A8A] hover:underline dark:text-[#FBBF24] cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>Azzera</span>
              </button>
            )}
          </div>
        )}

        {/* Collapsible Filter Drawer: Epoca + Etichette + Espandi/Comprimi */}
        {filtersOpen && (
          <div
            id="collapsible-filters-drawer"
            className="animate-fade-slide-up space-y-2.5 rounded-lg border border-[#E5DFD3] bg-[#FBF9F5] p-3 dark:border-[#2A313C] dark:bg-[#0D1117]"
          >
            {/* Macro-Epochs */}
            <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                <span className="mr-1 text-[11px] font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF] whitespace-nowrap">
                  Epoca:
                </span>
                <button
                  type="button"
                  onClick={() => onSelectMacroEpoch('ALL')}
                  aria-pressed={selectedMacroEpoch === 'ALL'}
                  className={`min-h-[32px] rounded-full border px-3 py-1 text-xs font-medium transition-all duration-200 ease-out hover:-translate-y-0.5 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedMacroEpoch === 'ALL'
                      ? 'border-[#1C1917]/75 bg-[#1C1917]/8 text-[#1C1917] shadow-xs dark:border-[#F3F0E8]/60 dark:bg-[#F3F0E8]/12 dark:text-[#F3F0E8]'
                      : 'border-[#E5DFD3] bg-[#FFFFFF]/90 text-[#44403C] hover:border-[#9CA3AF] dark:border-[#2A313C] dark:bg-[#161B22] dark:text-[#CBD5E1] dark:hover:border-[#4B5563]'
                  }`}
                >
                  Tutte
                </button>
                {MACRO_EPOCHS.map((epoch) => {
                  const active = selectedMacroEpoch === epoch;
                  const epochTheme = EPOCH_THEME_MAP[epoch];
                  return (
                    <button
                      key={epoch}
                      type="button"
                      onClick={() => onSelectMacroEpoch(epoch)}
                      aria-pressed={active}
                      className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-all duration-200 ease-out hover:-translate-y-0.5 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? epochTheme.activeFilterClass
                          : `border-[#E5DFD3] bg-[#FFFFFF]/90 text-[#44403C] dark:border-[#2A313C] dark:bg-[#161B22] dark:text-[#CBD5E1] ${epochTheme.idleFilterHoverClass}`
                      }`}
                    >
                      <span
                        className="h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{ backgroundColor: epochTheme.dotHex }}
                        aria-hidden="true"
                      />
                      <span>{epoch}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={onExpandAll}
                  className="min-h-[32px] rounded-md border border-[#E5DFD3] bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium text-[#44403C] hover:bg-[#F2EEE6] active:scale-[0.97] dark:border-[#2A313C] dark:bg-[#161B22] dark:text-[#CBD5E1] dark:hover:bg-[#212834] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Espandi tutti
                </button>
                <button
                  type="button"
                  onClick={onCollapseAll}
                  className="min-h-[32px] rounded-md border border-[#E5DFD3] bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium text-[#44403C] hover:bg-[#F2EEE6] active:scale-[0.97] dark:border-[#2A313C] dark:bg-[#161B22] dark:text-[#CBD5E1] dark:hover:bg-[#212834] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Comprimi tutti
                </button>
              </div>
            </div>

            {/* Animated Tags Strip */}
            <div className="flex items-center gap-1.5 overflow-x-auto border-t border-[#EBE6DF] pt-2.5 pb-0.5 dark:border-[#2A313C] timeline-scroll">
              <span className="mr-1 text-[11px] font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF] whitespace-nowrap shrink-0">
                Etichette:
              </span>
              <button
                type="button"
                onClick={() => onSelectTag('ALL')}
                aria-pressed={selectedTag === 'ALL'}
                className={`min-h-[30px] rounded-full border px-3 py-1 text-xs font-medium transition-all duration-200 ease-out hover:-translate-y-0.5 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedTag === 'ALL'
                    ? 'border-[#1C1917]/75 bg-[#1C1917]/8 text-[#1C1917] shadow-xs dark:border-[#F3F0E8]/60 dark:bg-[#F3F0E8]/12 dark:text-[#F3F0E8]'
                    : 'border-[#E5DFD3] bg-[#FFFFFF]/90 text-[#57534E] hover:text-[#1C1917] dark:border-[#2A313C] dark:bg-[#161B22] dark:text-[#9CA3AF] dark:hover:text-[#F3F0E8]'
                }`}
              >
                Tutte
              </button>
              {availableTags.map((tag, idx) => {
                const active = selectedTag === tag.label;
                return (
                  <button
                    key={tag.label}
                    type="button"
                    onClick={() => onSelectTag(active ? 'ALL' : tag.label)}
                    aria-pressed={active}
                    style={{ animationDelay: `${Math.min(idx * 16, 160)}ms` }}
                    className={`animate-tag-pop inline-flex min-h-[30px] items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-all duration-200 ease-out hover:-translate-y-0.5 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'border-[#1E3A8A]/55 bg-[#1E3A8A]/10 text-[#1E3A8A] shadow-xs dark:border-[#FBBF24]/55 dark:bg-[#FBBF24]/12 dark:text-[#FCD34D]'
                        : 'border-[#E5DFD3]/90 bg-[#FFFFFF]/80 text-[#44403C] hover:border-[#9CA3AF] hover:bg-[#F7F4EE] dark:border-[#2A313C] dark:bg-[#161B22]/90 dark:text-[#CBD5E1] dark:hover:border-[#4B5563] dark:hover:bg-[#212834]'
                    }`}
                  >
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full"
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
          </div>
        )}

        {importError && (
          <div
            role="alert"
            className="flex items-center justify-between gap-4 rounded-md border border-[#9A3412]/30 bg-[#9A3412]/10 px-4 py-2 text-xs font-medium text-[#9A3412] dark:border-[#EA580C]/40 dark:bg-[#EA580C]/15 dark:text-[#FDBA74]"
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
