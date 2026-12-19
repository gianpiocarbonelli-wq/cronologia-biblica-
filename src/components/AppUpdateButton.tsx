import { useEffect, useState } from 'react';
import { CheckCircle2, RefreshCw, WifiOff, X } from 'lucide-react';
import {
  consumeUpdateParamFromUrl,
  performSafeAppUpdate,
} from '../utils/appUpdate';

interface ToastState {
  tone: 'ok' | 'info' | 'warn';
  text: string;
}

export function AppUpdateButton() {
  const [isUpdating, setIsUpdating] = useState(false);
  const [hasUpdateAvailable, setHasUpdateAvailable] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  // On mount, strip temporary cache-busting param and confirm update completion
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const { didUpdateReload, cleanUrl } = consumeUpdateParamFromUrl(
      window.location.href
    );
    if (didUpdateReload) {
      try {
        window.history.replaceState(null, '', cleanUrl);
      } catch {
        // Ignore history API restrictions
      }
      setToast({
        tone: 'ok',
        text: "App aggiornata all'ultima versione",
      });
    }
  }, []);

  // Auto-dismiss transient toast
  useEffect(() => {
    if (!toast || toast.tone === 'info') return;
    const timer = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Listen discreetly for background Service Worker updates
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
      return;
    }

    let cancelled = false;
    let attachedReg: ServiceWorkerRegistration | null = null;
    let installingWorker: ServiceWorker | null = null;

    const onStateChange = () => {
      if (cancelled || !installingWorker) return;
      if (
        installingWorker.state === 'installed' &&
        navigator.serviceWorker.controller
      ) {
        setHasUpdateAvailable(true);
      }
    };

    const onUpdateFound = () => {
      if (!attachedReg?.installing) return;
      if (installingWorker) {
        installingWorker.removeEventListener('statechange', onStateChange);
      }
      installingWorker = attachedReg.installing;
      installingWorker.addEventListener('statechange', onStateChange);
    };

    try {
      void navigator.serviceWorker
        .getRegistration()
        .then((reg) => {
          if (cancelled || !reg) return;
          attachedReg = reg;
          if (reg.waiting) {
            setHasUpdateAvailable(true);
          }
          reg.addEventListener('updatefound', onUpdateFound);
        })
        .catch(() => {
          // Ignore restricted SW contexts
        });
    } catch {
      // Ignore restricted SW contexts
    }

    return () => {
      cancelled = true;
      if (attachedReg) {
        attachedReg.removeEventListener('updatefound', onUpdateFound);
      }
      if (installingWorker) {
        installingWorker.removeEventListener('statechange', onStateChange);
      }
    };
  }, []);

  const handleUpdateClick = async () => {
    if (isUpdating) return;
    setIsUpdating(true);
    setToast(null);

    try {
      const outcome = await performSafeAppUpdate({
        onStatusMessage: (message) => {
          setToast({ tone: 'info', text: message });
        },
      });

      if (outcome.status === 'offline') {
        setIsUpdating(false);
        setToast({
          tone: 'warn',
          text: "Sei offline: riconnettiti per aggiornare l'app.",
        });
      } else if (outcome.status === 'reloading_new_version') {
        setToast({
          tone: 'info',
          text: 'Nuova versione pronta: ricaricamento in corso...',
        });
      }
    } catch {
      setIsUpdating(false);
      setToast({
        tone: 'warn',
        text: 'Impossibile completare la verifica. Riprova tra poco.',
      });
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          void handleUpdateClick();
        }}
        disabled={isUpdating}
        aria-label={isUpdating ? 'Verifica aggiornamenti in corso' : 'Aggiorna App'}
        title={
          isUpdating
            ? 'Verifica aggiornamenti in corso...'
            : hasUpdateAvailable
            ? 'Nuova versione pronta: clicca per aggiornare (i tuoi dati restano intatti)'
            : "Aggiorna l'app all'ultima versione (i tuoi dati locali non vengono cancellati)"
        }
        data-testid="header-update-btn"
        className={`relative inline-flex min-h-[36px] min-w-[36px] items-center justify-center gap-1.5 rounded-md border px-2 sm:px-2.5 py-1 text-xs font-medium transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-wait disabled:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A] dark:focus-visible:outline-[#FBBF24] ${
          hasUpdateAvailable
            ? 'border-[#B45309]/50 bg-[#FEF3C7]/70 text-[#78350F] hover:bg-[#FEF3C7] dark:border-[#FBBF24]/50 dark:bg-[#D97706]/20 dark:text-[#FCD34D] dark:hover:bg-[#D97706]/30'
            : 'border-[#E5DFD3] bg-[#FFFFFF] text-[#44403C] hover:bg-[#F2EEE6] active:scale-[0.97] dark:border-[#2A313C] dark:bg-[#161B22] dark:text-[#CBD5E1] dark:hover:bg-[#212834]'
        }`}
      >
        <RefreshCw
          className={`h-3.5 w-3.5 shrink-0 ${
            isUpdating
              ? 'animate-spin text-[#1E3A8A] dark:text-[#FCD34D]'
              : hasUpdateAvailable
              ? 'text-[#B45309] dark:text-[#FBBF24]'
              : ''
          }`}
          aria-hidden="true"
        />
        <span className="hidden sm:inline">
          {isUpdating ? 'Verifica...' : 'Aggiorna'}
        </span>
        {hasUpdateAvailable && !isUpdating && (
          <span
            aria-hidden="true"
            data-testid="app-update-dot"
            className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#FBF9F5] bg-[#D97706] dark:border-[#0D1117] dark:bg-[#FBBF24]"
          />
        )}
      </button>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          data-testid="app-update-toast"
          className={`animate-fade-slide-up fixed bottom-4 left-1/2 z-[80] flex -translate-x-1/2 items-center gap-2 rounded-lg border px-3.5 py-2.5 text-xs font-medium shadow-lg max-w-[calc(100vw-24px)] ${
            toast.tone === 'ok'
              ? 'border-[#14532D]/30 bg-[#FFFFFF] text-[#14532D] dark:border-[#22C55E]/40 dark:bg-[#161B22] dark:text-[#86EFAC]'
              : toast.tone === 'warn'
              ? 'border-[#B45309]/40 bg-[#FFFFFF] text-[#92400E] dark:border-[#F59E0B]/45 dark:bg-[#161B22] dark:text-[#FCD34D]'
              : 'border-[#1E3A8A]/35 bg-[#FFFFFF] text-[#1E3A8A] dark:border-[#60A5FA]/40 dark:bg-[#161B22] dark:text-[#93C5FD]'
          }`}
        >
          {toast.tone === 'ok' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : toast.tone === 'warn' ? (
            <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <RefreshCw className="h-3.5 w-3.5 shrink-0 animate-spin" aria-hidden="true" />
          )}
          <span>{toast.text}</span>
          {toast.tone !== 'info' && (
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Chiudi notifica aggiornamento"
              className="ml-1 rounded p-0.5 hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      )}
    </>
  );
}
