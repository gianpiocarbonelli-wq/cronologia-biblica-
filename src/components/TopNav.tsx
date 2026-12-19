import { useEffect, useRef, useState } from 'react';
import {
  BookMarked,
  Clock,
  Columns2,
  Download,
  FolderSearch,
  GraduationCap,
  LogIn,
  Maximize2,
  Minimize2,
  Moon,
  MoreVertical,
  Plus,
  Printer,
  RotateCcw,
  Sun,
  Upload,
} from 'lucide-react';
import type { ActiveMode } from '../types/timeline';
import type { AuthServiceResult, AuthSession } from '../types/auth';
import { AppUpdateButton } from './AppUpdateButton';
import { PWAInstallButton } from './PWAInstallButton';
import { UserProfileMenu } from './UserProfileMenu';

interface TopNavProps {
  activeMode: ActiveMode;
  onChangeMode: (mode: ActiveMode) => void;
  onAddEvent: () => void;
  onAddMedia?: () => void;
  onAddRicerche?: () => void;
  theme?: 'light' | 'dark';
  onToggleTheme?: () => void;
  saveStatusText: string;
  onExportJson: () => void;
  onImportJsonFile: (file: File) => void;
  onRequestReset: () => void;
  isDesktopExpanded?: boolean;
  onToggleDesktopExpanded?: () => void;
  authSession: AuthSession | null;
  guestEditLockEnabled: boolean;
  onOpenAuthModal: () => void;
  onLogout: () => void;
  onUpdateDisplayName: (newName: string) => AuthServiceResult<AuthSession>;
  onChangePassword: (input: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  }) => Promise<AuthServiceResult<undefined>>;
  onToggleGuestEditLock: (enabled: boolean) => void;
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
  {
    id: 'media',
    label: 'Bibbia Media',
    shortLabel: 'Bibbia Media',
    Icon: BookMarked,
  },
  {
    id: 'ricerche',
    label: 'Ricerche',
    shortLabel: 'Ricerche',
    Icon: FolderSearch,
  },
];

export function TopNav({
  activeMode,
  onChangeMode,
  onAddEvent,
  onAddMedia,
  onAddRicerche,
  theme,
  onToggleTheme,
  saveStatusText,
  onExportJson,
  onImportJsonFile,
  onRequestReset,
  isDesktopExpanded = false,
  onToggleDesktopExpanded,
  authSession,
  guestEditLockEnabled,
  onOpenAuthModal,
  onLogout,
  onUpdateDisplayName,
  onChangePassword,
  onToggleGuestEditLock,
}: TopNavProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuContainerRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return;

    const handlePointerDown = (e: MouseEvent) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(e.target as Node)
      ) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    window.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  const isSaving = saveStatusText.toLowerCase().includes('salvataggio');
  const hasSaveError = saveStatusText.toLowerCase().includes('errore');
  const compactStatusLabel = hasSaveError
    ? 'Errore'
    : isSaving
    ? 'Salvataggio'
    : 'Salvato';

  return (
    <header className="print:hidden sticky top-0 z-30 border-b border-[#E5DFD3] bg-[#FBF9F5]/95 dark:border-[#2A313C] dark:bg-[#0D1117]/95 backdrop-blur-md">
      {/* Level 1: Compact Brand + Autosave Micro-Indicator + Primary "+ Aggiungi" + "⋮" Menu */}
      <div
        className={`mx-auto flex max-w-[1480px] items-center justify-between gap-2 px-3 py-2 sm:px-6 lg:max-w-none lg:w-full lg:px-6 xl:px-8 ${
          isDesktopExpanded ? 'lg:py-1' : ''
        }`}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={() => onChangeMode('timeline')}
            className="min-w-0 truncate text-left font-serif text-lg sm:text-xl font-bold tracking-tight text-[#1C1917] dark:text-[#F3F0E8] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E3A8A] dark:focus-visible:outline-[#EAB308]"
          >
            Cronologia Biblica
          </button>

          <span
            role="status"
            aria-live="polite"
            data-testid="autosave-status"
            title={saveStatusText}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium transition-colors ${
              hasSaveError
                ? 'border-[#9A3412]/30 bg-[#9A3412]/10 text-[#9A3412] dark:border-[#EA580C]/40 dark:bg-[#EA580C]/15 dark:text-[#FDBA74]'
                : isSaving
                ? 'border-[#B45309]/30 bg-[#B45309]/10 text-[#92400E] dark:border-[#F59E0B]/40 dark:bg-[#F59E0B]/15 dark:text-[#FCD34D]'
                : 'border-[#14532D]/20 bg-[#14532D]/8 text-[#14532D] dark:border-[#22C55E]/25 dark:bg-[#22C55E]/12 dark:text-[#86EFAC]'
            }`}
          >
            <span
              aria-hidden="true"
              className={`h-1.5 w-1.5 rounded-full ${
                hasSaveError
                  ? 'bg-[#DC2626]'
                  : isSaving
                  ? 'bg-[#D97706] animate-pulse'
                  : 'bg-[#16A34A] dark:bg-[#22C55E]'
              }`}
            />
            <span>{compactStatusLabel}</span>
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {onToggleDesktopExpanded && (
            <button
              type="button"
              onClick={onToggleDesktopExpanded}
              aria-pressed={isDesktopExpanded}
              data-testid="desktop-expand-nav-btn"
              title={
                isDesktopExpanded
                  ? 'Ripristina intestazione e vista normale'
                  : 'Comprimi intestazione e dedica più schermo al contenuto'
              }
              className={`hidden lg:inline-flex min-h-[34px] items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                isDesktopExpanded
                  ? 'border-[#1E3A8A]/50 bg-[#1E3A8A]/10 text-[#1E3A8A] dark:border-[#D97706]/55 dark:bg-[#D97706]/15 dark:text-[#FCD34D]'
                  : 'border-[#E5DFD3] bg-[#FFFFFF] text-[#44403C] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#161B22] dark:text-[#CBD5E1] dark:hover:bg-[#212834]'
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

          <AppUpdateButton />
          <PWAInstallButton />

          {(activeMode === 'media' || activeMode === 'ricerche') &&
            onToggleTheme && (
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={
                  theme === 'dark' ? 'Attiva tema chiaro' : 'Attiva tema scuro'
                }
                title={
                  theme === 'dark' ? 'Attiva tema chiaro' : 'Attiva tema scuro'
                }
                className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-md border border-[#E5DFD3] bg-[#FFFFFF] text-[#44403C] hover:bg-[#F2EEE6] active:scale-[0.97] dark:border-[#2A313C] dark:bg-[#161B22] dark:text-[#CBD5E1] dark:hover:bg-[#212834] transition-all duration-150 cursor-pointer"
              >
                {theme === 'dark' ? (
                  <Sun className="h-4 w-4 text-[#FBBF24]" aria-hidden="true" />
                ) : (
                  <Moon className="h-4 w-4 text-[#1E3A8A]" aria-hidden="true" />
                )}
              </button>
            )}

          <button
            type="button"
            onClick={
              activeMode === 'ricerche' && onAddRicerche
                ? onAddRicerche
                : activeMode === 'media' && onAddMedia
                ? onAddMedia
                : onAddEvent
            }
            aria-label={
              activeMode === 'ricerche'
                ? 'Aggiungi scheda in Ricerche'
                : activeMode === 'media'
                ? 'Aggiungi risorsa a Bibbia Media'
                : 'Aggiungi Evento'
            }
            className="inline-flex min-h-[36px] items-center gap-1 rounded-md bg-[#1E3A8A] px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-[#172E6E] active:scale-[0.97] dark:bg-[#D97706] dark:text-[#0D1117] dark:hover:bg-[#F59E0B] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A] dark:focus-visible:outline-[#FBBF24]"
          >
            <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              {activeMode === 'media' || activeMode === 'ricerche'
                ? 'Nuova Scheda'
                : 'Aggiungi'}
            </span>
          </button>

          {/* Compact "⋮" Archive Dropdown for Cronologia (Export, Import, Reset) */}
          {activeMode !== 'media' && activeMode !== 'ricerche' && (
            <div ref={menuContainerRef} className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                aria-label="Menu archivio JSON e ripristino"
                className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-md border border-[#E5DFD3] bg-[#FFFFFF] text-[#44403C] hover:bg-[#F2EEE6] active:scale-[0.97] dark:border-[#2A313C] dark:bg-[#161B22] dark:text-[#CBD5E1] dark:hover:bg-[#212834] transition-all duration-150 cursor-pointer"
              >
                <MoreVertical className="h-4 w-4" aria-hidden="true" />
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
                setMenuOpen(false);
              }}
            />

            {menuOpen && (
              <div
                role="menu"
                aria-label="Azioni archivio"
                className="animate-fade-slide-up absolute right-0 top-full z-50 mt-1.5 w-48 overflow-hidden rounded-lg border border-[#E5DFD3] bg-[#FFFFFF] p-1 shadow-lg dark:border-[#2A313C] dark:bg-[#161B22]"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onExportJson();
                    setMenuOpen(false);
                  }}
                  className="flex w-full min-h-[38px] items-center gap-2 rounded-md px-3 py-2 text-left text-xs font-medium text-[#1C1917] hover:bg-[#F2EEE6] dark:text-[#F3F0E8] dark:hover:bg-[#212834] transition-colors cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5 shrink-0 text-[#1E3A8A] dark:text-[#93C5FD]" aria-hidden="true" />
                  <span>Esporta JSON</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex w-full min-h-[38px] items-center gap-2 rounded-md px-3 py-2 text-left text-xs font-medium text-[#1C1917] hover:bg-[#F2EEE6] dark:text-[#F3F0E8] dark:hover:bg-[#212834] transition-colors cursor-pointer"
                >
                  <Upload className="h-3.5 w-3.5 shrink-0 text-[#14532D] dark:text-[#86EFAC]" aria-hidden="true" />
                  <span>Importa JSON</span>
                </button>
                <div className="my-1 border-t border-[#EBE6DF] dark:border-[#2A313C]" />
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onRequestReset();
                  }}
                  className="flex w-full min-h-[38px] items-center gap-2 rounded-md px-3 py-2 text-left text-xs font-medium text-[#9A3412] hover:bg-[#9A3412]/10 dark:text-[#FDBA74] dark:hover:bg-[#EA580C]/15 transition-colors cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Ripristina predefiniti</span>
                </button>
                </div>
              )}
            </div>
          )}

          {authSession ? (
            <UserProfileMenu
              session={authSession}
              guestEditLockEnabled={guestEditLockEnabled}
              onUpdateDisplayName={onUpdateDisplayName}
              onChangePassword={onChangePassword}
              onToggleGuestEditLock={onToggleGuestEditLock}
              onLogout={onLogout}
            />
          ) : (
            <button
              type="button"
              onClick={onOpenAuthModal}
              aria-label="Accedi"
              title="Accedi o crea un account locale (opzionale)"
              data-testid="header-login-btn"
              className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center gap-1.5 rounded-md border border-[#E5DFD3] bg-[#FFFFFF] px-2 sm:px-2.5 py-1 text-xs font-semibold text-[#1E3A8A] hover:bg-[#F2EEE6] active:scale-[0.97] dark:border-[#2A313C] dark:bg-[#161B22] dark:text-[#FCD34D] dark:hover:bg-[#212834] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A] dark:focus-visible:outline-[#FBBF24]"
            >
              <LogIn className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Accedi</span>
            </button>
          )}
        </div>
      </div>

      {/* Level 2: Clean, Slim Navigation Tab Bar */}
      <nav
        aria-label="Modalità di navigazione"
        className="border-t border-[#EBE6DF] bg-[#F7F4EE]/90 dark:border-[#212834] dark:bg-[#11161F]/90"
      >
        <div className="timeline-scroll mx-auto flex max-w-[1480px] items-center justify-between sm:justify-start gap-1 sm:gap-2 overflow-x-auto px-2 sm:px-6 lg:max-w-none lg:w-full lg:px-6 xl:px-8">
          {NAV_MODES.map(({ id, shortLabel, Icon }) => {
            const active = activeMode === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onChangeMode(id)}
                aria-current={active ? 'page' : undefined}
                className={`relative inline-flex min-h-[36px] flex-1 sm:flex-none items-center justify-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 text-xs font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  isDesktopExpanded ? 'lg:min-h-[30px] lg:py-1' : ''
                } ${
                  active
                    ? 'text-[#1E3A8A] dark:text-[#FCD34D]'
                    : 'text-[#57534E] hover:text-[#1C1917] dark:text-[#9CA3AF] dark:hover:text-[#F3F0E8]'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{shortLabel}</span>
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-1.5 bottom-0 h-0.5 rounded-full bg-[#1E3A8A] dark:bg-[#FCD34D]"
                  />
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
