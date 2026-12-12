import {
  Clock,
  Columns2,
  GraduationCap,
  Plus,
  Printer,
} from 'lucide-react';
import type { ActiveMode } from '../types/timeline';
import { PWAInstallButton } from './PWAInstallButton';

interface TopNavProps {
  activeMode: ActiveMode;
  onChangeMode: (mode: ActiveMode) => void;
  onAddEvent: () => void;
}

const NAV_MODES: {
  id: ActiveMode;
  label: string;
  shortLabel: string;
  Icon: typeof Clock;
}[] = [
  { id: 'timeline', label: 'Cronologia', shortLabel: 'Cronologia', Icon: Clock },
  {
    id: 'parallel',
    label: 'Vista Parallela',
    shortLabel: 'Parallela',
    Icon: Columns2,
  },
  { id: 'quiz', label: 'Quiz di Ripasso', shortLabel: 'Quiz', Icon: GraduationCap },
  { id: 'print', label: 'Stampa / PDF', shortLabel: 'Stampa', Icon: Printer },
];

export function TopNav({
  activeMode,
  onChangeMode,
  onAddEvent,
}: TopNavProps) {
  return (
    <header className="print:hidden sticky top-0 z-30 border-b border-[#E5DFD3] bg-[#FBF9F5]/95 dark:border-[#2A313C] dark:bg-[#0D1117]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-2 sm:gap-4 px-3 py-2.5 sm:px-6 sm:py-3 lg:px-8">
        <button
          type="button"
          onClick={() => onChangeMode('timeline')}
          className="min-w-0 truncate sm:shrink-0 text-left font-serif text-lg sm:text-xl font-bold tracking-tight text-[#1C1917] dark:text-[#F3F0E8] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E3A8A] dark:focus-visible:outline-[#EAB308]"
        >
          Cronologia Biblica
        </button>

        {/* Tablet (compact labels) & Desktop (full labels) 4-Mode Navigation */}
        <nav
          aria-label="Modalità di navigazione"
          className="hidden md:flex items-center gap-1 rounded-md border border-[#E5DFD3] bg-[#F2EEE6]/70 p-1 dark:border-[#2A313C] dark:bg-[#161B22]"
        >
          {NAV_MODES.map(({ id, label, shortLabel, Icon }) => {
            const active = activeMode === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onChangeMode(id)}
                aria-current={active ? 'page' : undefined}
                className={`inline-flex min-h-[34px] items-center gap-1.5 rounded px-2.5 lg:px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#FFFFFF] text-[#1E3A8A] shadow-xs dark:bg-[#212834] dark:text-[#FCD34D]'
                    : 'text-[#57534E] hover:text-[#1C1917] dark:text-[#9CA3AF] dark:hover:text-[#F3F0E8]'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="lg:hidden">{shortLabel}</span>
                <span className="hidden lg:inline">{label}</span>
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <PWAInstallButton />
          <button
            type="button"
            onClick={onAddEvent}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md bg-[#1E3A8A] px-3 py-2 text-xs sm:px-3.5 sm:text-sm font-semibold text-white hover:bg-[#172E6E] dark:bg-[#D97706] dark:text-[#0D1117] dark:hover:bg-[#F59E0B] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A] dark:focus-visible:outline-[#FBBF24]"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Aggiungi Evento</span>
          </button>
        </div>
      </div>

      {/* Mobile 4-Mode Tab Bar */}
      <nav
        aria-label="Modalità di navigazione mobile"
        className="timeline-scroll flex md:hidden items-center justify-between gap-1 overflow-x-auto border-t border-[#EBE6DF] bg-[#F7F4EE] px-2 py-1.5 dark:border-[#212834] dark:bg-[#11161F]"
      >
        {NAV_MODES.map(({ id, shortLabel, Icon }) => {
          const active = activeMode === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChangeMode(id)}
              aria-current={active ? 'page' : undefined}
              className={`inline-flex min-h-[38px] flex-1 items-center justify-center gap-1 rounded px-2 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                active
                  ? 'bg-[#FFFFFF] text-[#1E3A8A] shadow-xs dark:bg-[#212834] dark:text-[#FCD34D]'
                  : 'text-[#57534E] dark:text-[#9CA3AF]'
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </header>
  );
}
