import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  LogIn,
  ShieldCheck,
  UserPlus,
  X,
} from 'lucide-react';
import type { AuthSession, AuthTab } from '../types/auth';
import {
  authService,
  evaluatePasswordStrength,
} from '../utils/authService';

interface AuthModalProps {
  isOpen: boolean;
  initialTab?: AuthTab;
  notice?: string | null;
  onClose: () => void;
  onAuthenticated: (session: AuthSession) => void;
}

const TABS: { id: AuthTab; label: string; Icon: typeof LogIn }[] = [
  { id: 'login', label: 'Accedi', Icon: LogIn },
  { id: 'register', label: 'Registrati', Icon: UserPlus },
  { id: 'recover', label: 'Recupera', Icon: KeyRound },
];

export function AuthModal({
  isOpen,
  initialTab = 'login',
  notice,
  onClose,
  onAuthenticated,
}: AuthModalProps) {
  const [activeTab, setActiveTab] = useState<AuthTab>(initialTab);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Login state
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginRemember, setLoginRemember] = useState(true);
  const [showLoginPass, setShowLoginPass] = useState(false);

  // Register state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirm, setRegConfirm] = useState('');
  const [regRemember, setRegRemember] = useState(true);
  const [showRegPass, setShowRegPass] = useState(false);
  const [showRegConfirm, setShowRegConfirm] = useState(false);

  // Recover state
  const [recEmail, setRecEmail] = useState('');
  const [recCodeInput, setRecCodeInput] = useState('');
  const [recDemoCode, setRecDemoCode] = useState<string | null>(null);
  const [recNewPass, setRecNewPass] = useState('');
  const [recConfirmPass, setRecConfirmPass] = useState('');
  const [showRecPass, setShowRecPass] = useState(false);
  const [recCompleted, setRecCompleted] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setActiveTab(initialTab);
    setError(null);
    setSuccessMsg(null);
    setSubmitting(false);
  }, [isOpen, initialTab]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const switchTab = (tab: AuthTab) => {
    setActiveTab(tab);
    setError(null);
    setSuccessMsg(null);
    if (tab !== 'recover') {
      setRecCompleted(false);
    }
  };

  const regStrength = evaluatePasswordStrength(regPassword);
  const recStrength = evaluatePasswordStrength(recNewPass);

  const strengthColor = (level: 'weak' | 'medium' | 'strong') => {
    if (level === 'strong') return 'bg-[#16A34A] dark:bg-[#22C55E]';
    if (level === 'medium') return 'bg-[#D97706] dark:bg-[#F59E0B]';
    return 'bg-[#DC2626] dark:bg-[#EF4444]';
  };

  const strengthTextColor = (level: 'weak' | 'medium' | 'strong') => {
    if (level === 'strong') return 'text-[#14532D] dark:text-[#86EFAC]';
    if (level === 'medium') return 'text-[#92400E] dark:text-[#FCD34D]';
    return 'text-[#991B1B] dark:text-[#FCA5A5]';
  };

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setSubmitting(true);
    try {
      const res = await authService.login({
        identifier: loginIdentifier,
        password: loginPassword,
        rememberDevice: loginRemember,
      });
      if (!res.ok || !res.data) {
        setError(res.error ?? 'Accesso non riuscito.');
        return;
      }
      setLoginPassword('');
      onAuthenticated(res.data);
    } catch {
      setError('Si è verificato un errore durante l’accesso.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setSubmitting(true);
    try {
      const res = await authService.register({
        displayName: regName,
        email: regEmail,
        password: regPassword,
        confirmPassword: regConfirm,
        rememberDevice: regRemember,
      });
      if (!res.ok || !res.data) {
        setError(res.error ?? 'Registrazione non riuscita.');
        return;
      }
      setRegPassword('');
      setRegConfirm('');
      onAuthenticated(res.data);
    } catch {
      setError('Si è verificato un errore durante la creazione dell’account.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRequestReset = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setRecCompleted(false);
    const res = authService.requestPasswordReset(recEmail);
    if (!res.ok || !res.data) {
      setRecDemoCode(null);
      setError(res.error ?? 'Impossibile avviare il recupero password.');
      return;
    }
    setRecDemoCode(res.data.demoCode);
    setRecCodeInput('');
    setSuccessMsg(
      'Codice locale temporaneo generato. Valido per 10 minuti in questa sessione.'
    );
  };

  const handleConfirmReset = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setSubmitting(true);
    try {
      const res = await authService.confirmPasswordReset({
        email: recEmail,
        code: recCodeInput,
        newPassword: recNewPass,
        confirmPassword: recConfirmPass,
      });
      if (!res.ok) {
        setError(res.error ?? 'Impossibile reimpostare la password.');
        return;
      }
      setRecDemoCode(null);
      setRecCodeInput('');
      setRecNewPass('');
      setRecConfirmPass('');
      setRecCompleted(true);
      setSuccessMsg(
        'Password aggiornata con successo. Ora puoi accedere con la nuova password.'
      );
      setLoginIdentifier(recEmail.trim());
    } catch {
      setError('Errore durante l’aggiornamento della password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#1C1917]/55 dark:bg-black/70 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      data-testid="auth-modal"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="animate-fade-slide-up w-full max-w-[440px] max-h-[92vh] overflow-y-auto rounded-xl border border-[#E5DFD3] bg-[#FFFFFF] shadow-2xl dark:border-[#2A313C] dark:bg-[#161B22]">
        <div
          aria-hidden="true"
          className="h-1 w-full bg-gradient-to-r from-[#1E3A8A] via-[#B45309] to-[#1E3A8A] dark:from-[#3B82F6] dark:via-[#D97706] dark:to-[#3B82F6]"
        />

        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-5 pt-4 pb-3 border-b border-[#EBE6DF] dark:border-[#2A313C]">
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck
                className="h-4.5 w-4.5 text-[#1E3A8A] dark:text-[#FCD34D] shrink-0"
                aria-hidden="true"
              />
              <h2
                id="auth-modal-title"
                className="font-serif text-xl font-bold text-[#1C1917] dark:text-[#F3F0E8]"
              >
                Account Locale
              </h2>
            </div>
            <p className="mt-0.5 text-xs text-[#57534E] dark:text-[#9CA3AF]">
              Opzionale · I tuoi dati esistenti restano sempre integri e accessibili
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi finestra accesso"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-transparent text-[#57534E] hover:bg-[#F2EEE6] hover:text-[#1C1917] dark:text-[#9CA3AF] dark:hover:bg-[#212834] dark:hover:text-[#F3F0E8] transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Notice banner (e.g. guest edit lock prompt) */}
        {notice && (
          <div className="mx-5 mt-3 flex items-start gap-2 rounded-lg border border-[#B45309]/35 bg-[#FEF3C7]/60 px-3 py-2 text-xs text-[#78350F] dark:border-[#D97706]/40 dark:bg-[#D97706]/15 dark:text-[#FCD34D]">
            <Lock className="h-3.5 w-3.5 mt-0.5 shrink-0" aria-hidden="true" />
            <span>{notice}</span>
          </div>
        )}

        {/* Tabs */}
        <div
          role="tablist"
          aria-label="Opzioni account"
          className="grid grid-cols-3 border-b border-[#EBE6DF] bg-[#FBF9F5] px-3 pt-2 dark:border-[#2A313C] dark:bg-[#0D1117]/60"
        >
          {TABS.map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`auth-tab-${id}`}
                onClick={() => switchTab(id)}
                className={`relative inline-flex min-h-[40px] items-center justify-center gap-1.5 px-2 text-xs font-semibold transition-all duration-200 ease-out cursor-pointer ${
                  active
                    ? 'text-[#1E3A8A] dark:text-[#FCD34D]'
                    : 'text-[#57534E] hover:text-[#1C1917] dark:text-[#9CA3AF] dark:hover:text-[#F3F0E8]'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{label}</span>
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-2 bottom-0 h-0.5 rounded-full transition-all duration-200 ease-out ${
                    active
                      ? 'bg-[#1E3A8A] dark:bg-[#FCD34D] opacity-100 scale-x-100'
                      : 'bg-transparent opacity-0 scale-x-50'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Form Content */}
        <div className="p-5 transition-all duration-200 ease-out">
          {error && (
            <div
              role="alert"
              data-testid="auth-error-banner"
              className="mb-4 flex items-start gap-2 rounded-lg border border-[#DC2626]/30 bg-[#FEF2F2] px-3 py-2 text-xs text-[#991B1B] dark:border-[#EF4444]/40 dark:bg-[#7F1D1D]/25 dark:text-[#FCA5A5]"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div
              role="status"
              data-testid="auth-success-banner"
              className="mb-4 flex items-start gap-2 rounded-lg border border-[#16A34A]/30 bg-[#F0FDF4] px-3 py-2 text-xs text-[#14532D] dark:border-[#22C55E]/35 dark:bg-[#14532D]/25 dark:text-[#86EFAC]"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{successMsg}</span>
            </div>
          )}

          {activeTab === 'login' && (
            <form onSubmit={handleLoginSubmit} className="space-y-3.5" noValidate>
              <div>
                <label
                  htmlFor="auth-login-identifier"
                  className="block text-xs font-medium text-[#44403C] dark:text-[#CBD5E1] mb-1"
                >
                  Email o nome utente
                </label>
                <input
                  id="auth-login-identifier"
                  type="text"
                  autoComplete="username"
                  value={loginIdentifier}
                  onChange={(e) => setLoginIdentifier(e.target.value)}
                  placeholder="nome@esempio.it"
                  className="w-full min-h-[42px] rounded-md border border-[#E5DFD3] bg-[#FBF9F5] px-3 text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8] dark:placeholder:text-[#6B7280] dark:focus:border-[#D97706] dark:focus:ring-[#D97706]/25"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="auth-login-password"
                  className="block text-xs font-medium text-[#44403C] dark:text-[#CBD5E1] mb-1"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="auth-login-password"
                    type={showLoginPass ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="La tua password"
                    className="w-full min-h-[42px] rounded-md border border-[#E5DFD3] bg-[#FBF9F5] pl-3 pr-10 text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8] dark:placeholder:text-[#6B7280] dark:focus:border-[#D97706] dark:focus:ring-[#D97706]/25"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPass((v) => !v)}
                    aria-label={showLoginPass ? 'Nascondi password' : 'Mostra password'}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded text-[#57534E] hover:bg-[#EBE6DF] dark:text-[#9CA3AF] dark:hover:bg-[#212834] cursor-pointer"
                  >
                    {showLoginPass ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-0.5">
                <label className="inline-flex items-center gap-2 text-xs text-[#44403C] dark:text-[#CBD5E1] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={loginRemember}
                    onChange={(e) => setLoginRemember(e.target.checked)}
                    className="h-4 w-4 rounded border-[#D6D3D1] accent-[#1E3A8A] dark:accent-[#D97706]"
                  />
                  <span>Ricordami su questo dispositivo</span>
                </label>
                <button
                  type="button"
                  onClick={() => switchTab('recover')}
                  className="text-xs font-medium text-[#1E3A8A] hover:underline dark:text-[#FCD34D] cursor-pointer"
                >
                  Password dimenticata?
                </button>
              </div>

              <button
                type="submit"
                disabled={submitting}
                data-testid="auth-login-submit"
                className="w-full min-h-[42px] rounded-md bg-[#1E3A8A] px-4 text-sm font-semibold text-white shadow-xs hover:bg-[#172E6E] disabled:opacity-60 dark:bg-[#D97706] dark:text-[#0D1117] dark:hover:bg-[#F59E0B] transition-colors cursor-pointer"
              >
                {submitting ? 'Verifica in corso...' : 'Accedi'}
              </button>

              <button
                type="button"
                onClick={onClose}
                className="w-full min-h-[40px] rounded-md border border-[#E5DFD3] bg-[#FFFFFF] px-4 text-xs font-medium text-[#44403C] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#CBD5E1] dark:hover:bg-[#212834] transition-colors cursor-pointer"
              >
                Continua come Ospite
              </button>
            </form>
          )}

          {activeTab === 'register' && (
            <form onSubmit={handleRegisterSubmit} className="space-y-3" noValidate>
              <div>
                <label
                  htmlFor="auth-reg-name"
                  className="block text-xs font-medium text-[#44403C] dark:text-[#CBD5E1] mb-1"
                >
                  Nome completo o visualizzato
                </label>
                <input
                  id="auth-reg-name"
                  type="text"
                  autoComplete="name"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="es. Marco Rossi"
                  className="w-full min-h-[42px] rounded-md border border-[#E5DFD3] bg-[#FBF9F5] px-3 text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8] dark:placeholder:text-[#6B7280] dark:focus:border-[#D97706] dark:focus:ring-[#D97706]/25"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="auth-reg-email"
                  className="block text-xs font-medium text-[#44403C] dark:text-[#CBD5E1] mb-1"
                >
                  Email
                </label>
                <input
                  id="auth-reg-email"
                  type="email"
                  autoComplete="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="nome@esempio.it"
                  className="w-full min-h-[42px] rounded-md border border-[#E5DFD3] bg-[#FBF9F5] px-3 text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8] dark:placeholder:text-[#6B7280] dark:focus:border-[#D97706] dark:focus:ring-[#D97706]/25"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="auth-reg-password"
                  className="block text-xs font-medium text-[#44403C] dark:text-[#CBD5E1] mb-1"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="auth-reg-password"
                    type={showRegPass ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Almeno 6 caratteri"
                    className="w-full min-h-[42px] rounded-md border border-[#E5DFD3] bg-[#FBF9F5] pl-3 pr-10 text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8] dark:placeholder:text-[#6B7280] dark:focus:border-[#D97706] dark:focus:ring-[#D97706]/25"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegPass((v) => !v)}
                    aria-label={showRegPass ? 'Nascondi password' : 'Mostra password'}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded text-[#57534E] hover:bg-[#EBE6DF] dark:text-[#9CA3AF] dark:hover:bg-[#212834] cursor-pointer"
                  >
                    {showRegPass ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>

                {regPassword && (
                  <div className="mt-1.5" data-testid="password-strength-meter">
                    <div className="flex gap-1 h-1.5">
                      {[1, 2, 3, 4].map((seg) => (
                        <div
                          key={seg}
                          className={`flex-1 rounded-full transition-colors duration-200 ${
                            seg <= regStrength.score
                              ? strengthColor(regStrength.level)
                              : 'bg-[#E5DFD3] dark:bg-[#2A313C]'
                          }`}
                        />
                      ))}
                    </div>
                    <p
                      className={`mt-1 text-[11px] font-medium ${strengthTextColor(
                        regStrength.level
                      )}`}
                    >
                      Sicurezza password: {regStrength.label}
                    </p>
                  </div>
                )}
              </div>

              <div>
                <label
                  htmlFor="auth-reg-confirm"
                  className="block text-xs font-medium text-[#44403C] dark:text-[#CBD5E1] mb-1"
                >
                  Conferma password
                </label>
                <div className="relative">
                  <input
                    id="auth-reg-confirm"
                    type={showRegConfirm ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={regConfirm}
                    onChange={(e) => setRegConfirm(e.target.value)}
                    placeholder="Ripeti la password"
                    className="w-full min-h-[42px] rounded-md border border-[#E5DFD3] bg-[#FBF9F5] pl-3 pr-10 text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8] dark:placeholder:text-[#6B7280] dark:focus:border-[#D97706] dark:focus:ring-[#D97706]/25"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegConfirm((v) => !v)}
                    aria-label={
                      showRegConfirm
                        ? 'Nascondi conferma password'
                        : 'Mostra conferma password'
                    }
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded text-[#57534E] hover:bg-[#EBE6DF] dark:text-[#9CA3AF] dark:hover:bg-[#212834] cursor-pointer"
                  >
                    {showRegConfirm ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs text-[#44403C] dark:text-[#CBD5E1] cursor-pointer select-none pt-0.5">
                <input
                  type="checkbox"
                  checked={regRemember}
                  onChange={(e) => setRegRemember(e.target.checked)}
                  className="h-4 w-4 rounded border-[#D6D3D1] accent-[#1E3A8A] dark:accent-[#D97706]"
                />
                <span>Resta connesso su questo dispositivo</span>
              </label>

              <p className="rounded-md border border-[#EBE6DF] bg-[#FBF9F5] px-2.5 py-1.5 text-[11px] leading-relaxed text-[#57534E] dark:border-[#2A313C] dark:bg-[#0D1117]/70 dark:text-[#9CA3AF]">
                L’account è salvato solo localmente in questo browser con password
                protetta (hash crittografico). Cronologia, Bibbia Media e Ricerche
                non vengono mai alterate.
              </p>

              <button
                type="submit"
                disabled={submitting}
                data-testid="auth-register-submit"
                className="w-full min-h-[42px] rounded-md bg-[#1E3A8A] px-4 text-sm font-semibold text-white shadow-xs hover:bg-[#172E6E] disabled:opacity-60 dark:bg-[#D97706] dark:text-[#0D1117] dark:hover:bg-[#F59E0B] transition-colors cursor-pointer"
              >
                {submitting ? 'Creazione in corso...' : 'Crea Account'}
              </button>

              <button
                type="button"
                onClick={onClose}
                className="w-full min-h-[40px] rounded-md border border-[#E5DFD3] bg-[#FFFFFF] px-4 text-xs font-medium text-[#44403C] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#CBD5E1] dark:hover:bg-[#212834] transition-colors cursor-pointer"
              >
                Continua senza accedere
              </button>
            </form>
          )}

          {activeTab === 'recover' && (
            <div className="space-y-3.5">
              {recCompleted ? (
                <div className="space-y-3">
                  <p className="text-xs leading-relaxed text-[#44403C] dark:text-[#CBD5E1]">
                    Il ripristino locale è stato completato. Torna alla scheda
                    Accedi per entrare con la nuova password.
                  </p>
                  <button
                    type="button"
                    onClick={() => switchTab('login')}
                    className="w-full min-h-[42px] rounded-md bg-[#1E3A8A] px-4 text-sm font-semibold text-white hover:bg-[#172E6E] dark:bg-[#D97706] dark:text-[#0D1117] dark:hover:bg-[#F59E0B] transition-colors cursor-pointer"
                  >
                    Vai ad Accedi
                  </button>
                </div>
              ) : !recDemoCode ? (
                <form onSubmit={handleRequestReset} className="space-y-3.5" noValidate>
                  <p className="text-xs leading-relaxed text-[#57534E] dark:text-[#9CA3AF]">
                    Inserisci l’email associata al tuo account locale per generare un
                    codice di verifica temporaneo (nessuna email esterna inviata).
                  </p>
                  <div>
                    <label
                      htmlFor="auth-rec-email"
                      className="block text-xs font-medium text-[#44403C] dark:text-[#CBD5E1] mb-1"
                    >
                      Email dell’account
                    </label>
                    <input
                      id="auth-rec-email"
                      type="email"
                      value={recEmail}
                      onChange={(e) => setRecEmail(e.target.value)}
                      placeholder="nome@esempio.it"
                      className="w-full min-h-[42px] rounded-md border border-[#E5DFD3] bg-[#FBF9F5] px-3 text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8] dark:placeholder:text-[#6B7280] dark:focus:border-[#D97706] dark:focus:ring-[#D97706]/25"
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    data-testid="auth-recover-request-btn"
                    className="w-full min-h-[42px] rounded-md bg-[#1E3A8A] px-4 text-sm font-semibold text-white hover:bg-[#172E6E] dark:bg-[#D97706] dark:text-[#0D1117] dark:hover:bg-[#F59E0B] transition-colors cursor-pointer"
                  >
                    Genera codice di verifica
                  </button>
                </form>
              ) : (
                <form onSubmit={handleConfirmReset} className="space-y-3" noValidate>
                  <div className="rounded-lg border border-[#B45309]/35 bg-[#FEF3C7]/60 p-3 dark:border-[#D97706]/40 dark:bg-[#D97706]/15">
                    <p className="text-[11px] font-medium text-[#78350F] dark:text-[#FCD34D]">
                      Modalità locale (simulazione): non essendo presente un server
                      email, inserisci il codice qui sotto:
                    </p>
                    <p
                      data-testid="auth-demo-reset-code"
                      className="mt-1.5 font-mono text-lg font-bold tracking-[0.25em] text-[#1C1917] dark:text-[#F3F0E8]"
                    >
                      {recDemoCode}
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="auth-rec-code"
                      className="block text-xs font-medium text-[#44403C] dark:text-[#CBD5E1] mb-1"
                    >
                      Codice di verifica (6 cifre)
                    </label>
                    <input
                      id="auth-rec-code"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={recCodeInput}
                      onChange={(e) => setRecCodeInput(e.target.value)}
                      placeholder="123456"
                      className="w-full min-h-[42px] rounded-md border border-[#E5DFD3] bg-[#FBF9F5] px-3 font-mono text-sm tracking-widest text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8] dark:focus:border-[#D97706] dark:focus:ring-[#D97706]/25"
                      required
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="auth-rec-newpass"
                      className="block text-xs font-medium text-[#44403C] dark:text-[#CBD5E1] mb-1"
                    >
                      Nuova password
                    </label>
                    <div className="relative">
                      <input
                        id="auth-rec-newpass"
                        type={showRecPass ? 'text' : 'password'}
                        value={recNewPass}
                        onChange={(e) => setRecNewPass(e.target.value)}
                        placeholder="Almeno 6 caratteri"
                        className="w-full min-h-[42px] rounded-md border border-[#E5DFD3] bg-[#FBF9F5] pl-3 pr-10 text-sm text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8] dark:focus:border-[#D97706] dark:focus:ring-[#D97706]/25"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowRecPass((v) => !v)}
                        aria-label={
                          showRecPass ? 'Nascondi password' : 'Mostra password'
                        }
                        className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded text-[#57534E] hover:bg-[#EBE6DF] dark:text-[#9CA3AF] dark:hover:bg-[#212834] cursor-pointer"
                      >
                        {showRecPass ? (
                          <EyeOff className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                    {recNewPass && (
                      <div className="mt-1.5">
                        <div className="flex gap-1 h-1.5">
                          {[1, 2, 3, 4].map((seg) => (
                            <div
                              key={seg}
                              className={`flex-1 rounded-full ${
                                seg <= recStrength.score
                                  ? strengthColor(recStrength.level)
                                  : 'bg-[#E5DFD3] dark:bg-[#2A313C]'
                              }`}
                            />
                          ))}
                        </div>
                        <p
                          className={`mt-1 text-[11px] font-medium ${strengthTextColor(
                            recStrength.level
                          )}`}
                        >
                          Sicurezza: {recStrength.label}
                        </p>
                      </div>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="auth-rec-confirm"
                      className="block text-xs font-medium text-[#44403C] dark:text-[#CBD5E1] mb-1"
                    >
                      Conferma nuova password
                    </label>
                    <input
                      id="auth-rec-confirm"
                      type={showRecPass ? 'text' : 'password'}
                      value={recConfirmPass}
                      onChange={(e) => setRecConfirmPass(e.target.value)}
                      placeholder="Ripeti la nuova password"
                      className="w-full min-h-[42px] rounded-md border border-[#E5DFD3] bg-[#FBF9F5] px-3 text-sm text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#F3F0E8] dark:focus:border-[#D97706] dark:focus:ring-[#D97706]/25"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    data-testid="auth-recover-confirm-btn"
                    className="w-full min-h-[42px] rounded-md bg-[#1E3A8A] px-4 text-sm font-semibold text-white hover:bg-[#172E6E] disabled:opacity-60 dark:bg-[#D97706] dark:text-[#0D1117] dark:hover:bg-[#F59E0B] transition-colors cursor-pointer"
                  >
                    {submitting ? 'Aggiornamento...' : 'Reimposta Password'}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setRecDemoCode(null);
                      setError(null);
                      setSuccessMsg(null);
                    }}
                    className="w-full min-h-[36px] text-xs font-medium text-[#57534E] hover:text-[#1C1917] dark:text-[#9CA3AF] dark:hover:text-[#F3F0E8] cursor-pointer"
                  >
                    Cambia email
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
