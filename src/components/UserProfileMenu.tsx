import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  LogOut,
  Pencil,
  ShieldCheck,
} from 'lucide-react';
import type { AuthServiceResult, AuthSession } from '../types/auth';
import { getUserInitials } from '../utils/authService';

interface UserProfileMenuProps {
  session: AuthSession;
  guestEditLockEnabled: boolean;
  onUpdateDisplayName: (newName: string) => AuthServiceResult<AuthSession>;
  onChangePassword: (input: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  }) => Promise<AuthServiceResult<undefined>>;
  onToggleGuestEditLock: (enabled: boolean) => void;
  onLogout: () => void;
}

type ActivePanel = 'none' | 'rename' | 'password';

export function UserProfileMenu({
  session,
  guestEditLockEnabled,
  onUpdateDisplayName,
  onChangePassword,
  onToggleGuestEditLock,
  onLogout,
}: UserProfileMenuProps) {
  const [open, setOpen] = useState(false);
  const [activePanel, setActivePanel] = useState<ActivePanel>('none');
  const [nameInput, setNameInput] = useState(session.displayName);
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setNameInput(session.displayName);
  }, [session.displayName]);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const initials = getUserInitials(session.displayName);

  const togglePanel = (panel: ActivePanel) => {
    setFeedback(null);
    setActivePanel((curr) => (curr === panel ? 'none' : panel));
  };

  const handleRenameSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const res = onUpdateDisplayName(nameInput);
    if (!res.ok) {
      setFeedback({ type: 'err', text: res.error ?? 'Errore durante la modifica.' });
      return;
    }
    setFeedback({ type: 'ok', text: 'Nome aggiornato.' });
    setActivePanel('none');
  };

  const handlePasswordSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);
    try {
      const res = await onChangePassword({
        currentPassword: currentPass,
        newPassword: newPass,
        confirmPassword: confirmPass,
      });
      if (!res.ok) {
        setFeedback({
          type: 'err',
          text: res.error ?? 'Errore durante il cambio password.',
        });
        return;
      }
      setCurrentPass('');
      setNewPass('');
      setConfirmPass('');
      setFeedback({ type: 'ok', text: 'Password aggiornata con successo.' });
      setActivePanel('none');
    } catch {
      setFeedback({ type: 'err', text: 'Impossibile aggiornare la password.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((v) => !v);
          setFeedback(null);
        }}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={`Profilo di ${session.displayName}`}
        data-testid="user-profile-trigger"
        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#E5DFD3] bg-[#FFFFFF] pl-1 pr-1.5 sm:pr-2.5 py-1 text-xs font-semibold text-[#1C1917] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#161B22] dark:text-[#F3F0E8] dark:hover:bg-[#212834] transition-all duration-150 cursor-pointer shrink-0"
      >
        <span
          aria-hidden="true"
          className="inline-flex h-6.5 w-6.5 items-center justify-center rounded-full bg-[#1E3A8A] text-[11px] font-bold text-white dark:bg-[#D97706] dark:text-[#0D1117] shrink-0"
        >
          {initials}
        </span>
        <span className="hidden md:inline max-w-[110px] truncate">
          {session.displayName}
        </span>
        <ChevronDown
          className={`hidden sm:inline h-3.5 w-3.5 text-[#57534E] dark:text-[#9CA3AF] transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Profilo e sessione"
          data-testid="user-profile-menu"
          className="animate-fade-slide-up fixed sm:absolute right-3 sm:right-0 top-[56px] sm:top-full z-50 sm:mt-1.5 w-[min(320px,calc(100vw-24px))] max-h-[82vh] overflow-y-auto rounded-xl border border-[#E5DFD3] bg-[#FFFFFF] shadow-xl dark:border-[#2A313C] dark:bg-[#161B22]"
        >
          {/* User Identity Header */}
          <div className="border-b border-[#EBE6DF] bg-[#FBF9F5] p-3.5 dark:border-[#2A313C] dark:bg-[#0D1117]/70">
            <div className="flex items-center gap-3">
              <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1E3A8A] text-sm font-bold text-white dark:bg-[#D97706] dark:text-[#0D1117]">
                {initials}
              </div>
              <div className="min-w-0 flex-1">
                <p
                  data-testid="profile-display-name"
                  className="truncate font-serif text-sm font-bold text-[#1C1917] dark:text-[#F3F0E8]"
                >
                  {session.displayName}
                </p>
                <p className="truncate text-xs text-[#57534E] dark:text-[#9CA3AF]">
                  {session.email}
                </p>
              </div>
            </div>
            <div className="mt-2.5 flex items-center gap-1.5 text-[11px] font-medium text-[#14532D] dark:text-[#86EFAC]">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Sessione attiva · Archivio locale protetto</span>
            </div>
          </div>

          <div className="p-2.5 space-y-2">
            {feedback && (
              <div
                role={feedback.type === 'err' ? 'alert' : 'status'}
                className={`flex items-start gap-2 rounded-md px-2.5 py-2 text-xs ${
                  feedback.type === 'ok'
                    ? 'border border-[#16A34A]/30 bg-[#F0FDF4] text-[#14532D] dark:border-[#22C55E]/30 dark:bg-[#14532D]/25 dark:text-[#86EFAC]'
                    : 'border border-[#DC2626]/30 bg-[#FEF2F2] text-[#991B1B] dark:border-[#EF4444]/35 dark:bg-[#7F1D1D]/25 dark:text-[#FCA5A5]'
                }`}
              >
                {feedback.type === 'ok' ? (
                  <CheckCircle2 className="h-3.5 w-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                ) : (
                  <AlertCircle className="h-3.5 w-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                )}
                <span>{feedback.text}</span>
              </div>
            )}

            {/* Edit Display Name */}
            <button
              type="button"
              role="menuitem"
              onClick={() => togglePanel('rename')}
              data-testid="profile-rename-toggle"
              className="flex w-full min-h-[38px] items-center justify-between rounded-md px-2.5 py-2 text-xs font-medium text-[#1C1917] hover:bg-[#F2EEE6] dark:text-[#F3F0E8] dark:hover:bg-[#212834] transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Pencil className="h-3.5 w-3.5 text-[#1E3A8A] dark:text-[#93C5FD]" aria-hidden="true" />
                <span>Modifica nome visualizzato</span>
              </span>
            </button>

            {activePanel === 'rename' && (
              <form
                onSubmit={handleRenameSubmit}
                className="space-y-2 rounded-lg border border-[#EBE6DF] bg-[#FBF9F5] p-2.5 dark:border-[#2A313C] dark:bg-[#0D1117]/60"
              >
                <input
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="Nuovo nome"
                  aria-label="Nuovo nome visualizzato"
                  data-testid="profile-rename-input"
                  className="w-full min-h-[36px] rounded-md border border-[#E5DFD3] bg-[#FFFFFF] px-2.5 text-xs text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#161B22] dark:text-[#F3F0E8] dark:focus:border-[#D97706]"
                  required
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setActivePanel('none')}
                    className="min-h-[32px] rounded px-2.5 text-xs text-[#57534E] hover:bg-[#EBE6DF] dark:text-[#9CA3AF] dark:hover:bg-[#212834] cursor-pointer"
                  >
                    Annulla
                  </button>
                  <button
                    type="submit"
                    data-testid="profile-rename-save"
                    className="min-h-[32px] rounded bg-[#1E3A8A] px-3 text-xs font-semibold text-white hover:bg-[#172E6E] dark:bg-[#D97706] dark:text-[#0D1117] cursor-pointer"
                  >
                    Salva
                  </button>
                </div>
              </form>
            )}

            {/* Change Password */}
            <button
              type="button"
              role="menuitem"
              onClick={() => togglePanel('password')}
              data-testid="profile-password-toggle"
              className="flex w-full min-h-[38px] items-center justify-between rounded-md px-2.5 py-2 text-xs font-medium text-[#1C1917] hover:bg-[#F2EEE6] dark:text-[#F3F0E8] dark:hover:bg-[#212834] transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <KeyRound className="h-3.5 w-3.5 text-[#B45309] dark:text-[#FCD34D]" aria-hidden="true" />
                <span>Cambia password</span>
              </span>
            </button>

            {activePanel === 'password' && (
              <form
                onSubmit={handlePasswordSubmit}
                className="space-y-2 rounded-lg border border-[#EBE6DF] bg-[#FBF9F5] p-2.5 dark:border-[#2A313C] dark:bg-[#0D1117]/60"
              >
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={currentPass}
                    onChange={(e) => setCurrentPass(e.target.value)}
                    placeholder="Password attuale"
                    aria-label="Password attuale"
                    className="w-full min-h-[36px] rounded-md border border-[#E5DFD3] bg-[#FFFFFF] pl-2.5 pr-8 text-xs text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#161B22] dark:text-[#F3F0E8] dark:focus:border-[#D97706]"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    aria-label={showPass ? 'Nascondi password' : 'Mostra password'}
                    className="absolute right-1 top-1/2 -translate-y-1/2 inline-flex h-7 w-7 items-center justify-center rounded text-[#57534E] dark:text-[#9CA3AF] cursor-pointer"
                  >
                    {showPass ? (
                      <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>
                </div>
                <input
                  type={showPass ? 'text' : 'password'}
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                  placeholder="Nuova password (min. 6)"
                  aria-label="Nuova password"
                  className="w-full min-h-[36px] rounded-md border border-[#E5DFD3] bg-[#FFFFFF] px-2.5 text-xs text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#161B22] dark:text-[#F3F0E8] dark:focus:border-[#D97706]"
                  required
                />
                <input
                  type={showPass ? 'text' : 'password'}
                  value={confirmPass}
                  onChange={(e) => setConfirmPass(e.target.value)}
                  placeholder="Conferma nuova password"
                  aria-label="Conferma nuova password"
                  className="w-full min-h-[36px] rounded-md border border-[#E5DFD3] bg-[#FFFFFF] px-2.5 text-xs text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#161B22] dark:text-[#F3F0E8] dark:focus:border-[#D97706]"
                  required
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setActivePanel('none')}
                    className="min-h-[32px] rounded px-2.5 text-xs text-[#57534E] hover:bg-[#EBE6DF] dark:text-[#9CA3AF] dark:hover:bg-[#212834] cursor-pointer"
                  >
                    Annulla
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="min-h-[32px] rounded bg-[#1E3A8A] px-3 text-xs font-semibold text-white hover:bg-[#172E6E] disabled:opacity-60 dark:bg-[#D97706] dark:text-[#0D1117] cursor-pointer"
                  >
                    Aggiorna
                  </button>
                </div>
              </form>
            )}

            {/* Guest Edit Lock Toggle */}
            <div className="rounded-lg border border-[#EBE6DF] bg-[#FBF9F5] p-2.5 dark:border-[#2A313C] dark:bg-[#0D1117]/60">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-[#1C1917] dark:text-[#F3F0E8]">
                    <Lock className="h-3.5 w-3.5 text-[#78350F] dark:text-[#FCD34D] shrink-0" aria-hidden="true" />
                    <span>Blocco modifica ospite</span>
                  </p>
                  <p className="mt-0.5 text-[11px] leading-snug text-[#57534E] dark:text-[#9CA3AF]">
                    Quando attivo, gli ospiti possono leggere e studiare ma serve
                    l’accesso per modificare o eliminare eventi.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={guestEditLockEnabled}
                  aria-label="Attiva o disattiva blocco modifica ospite"
                  data-testid="guest-lock-toggle"
                  onClick={() => onToggleGuestEditLock(!guestEditLockEnabled)}
                  className={`relative mt-0.5 inline-flex h-5.5 w-10 shrink-0 items-center rounded-full transition-colors duration-200 cursor-pointer ${
                    guestEditLockEnabled
                      ? 'bg-[#1E3A8A] dark:bg-[#D97706]'
                      : 'bg-[#D6D3D1] dark:bg-[#374151]'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform duration-200 ${
                      guestEditLockEnabled ? 'translate-x-5' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>
            </div>

            <div className="border-t border-[#EBE6DF] pt-2 dark:border-[#2A313C]">
              <button
                type="button"
                role="menuitem"
                data-testid="profile-logout-btn"
                onClick={() => {
                  setOpen(false);
                  onLogout();
                }}
                className="flex w-full min-h-[38px] items-center gap-2 rounded-md px-2.5 py-2 text-xs font-semibold text-[#9A3412] hover:bg-[#9A3412]/10 dark:text-[#FDBA74] dark:hover:bg-[#EA580C]/15 transition-colors cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Esci (Logout)</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
