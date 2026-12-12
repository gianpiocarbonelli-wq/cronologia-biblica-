import { useEffect, useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  useEffect(() => {
    if (!showIOSGuide) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        setShowIOSGuide(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [showIOSGuide]);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => {
          void install();
        }}
        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#1E3A8A]/30 bg-[#1E3A8A]/10 px-2.5 sm:px-3 py-2 text-xs sm:text-sm font-semibold text-[#1E3A8A] hover:bg-[#1E3A8A]/15 dark:border-[#D97706]/40 dark:bg-[#D97706]/15 dark:text-[#FCD34D] dark:hover:bg-[#D97706]/25 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="hidden sm:inline">Installa App</span>
        <span className="sm:hidden">Installa</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#E5DFD3] bg-[#FFFFFF] px-2.5 sm:px-3 py-2 text-xs font-semibold text-[#1C1917] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#161B22] dark:text-[#F3F0E8] dark:hover:bg-[#212834] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Smartphone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Installa iOS</span>
        </button>

        {showIOSGuide && (
          <div
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setShowIOSGuide(false);
              }
            }}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
          >
            <div className="w-full max-w-sm rounded-lg border border-[#E5DFD3] bg-[#FFFFFF] p-6 shadow-xl dark:border-[#2A313C] dark:bg-[#161B22]">
              <div className="flex items-start justify-between gap-3">
                <h3
                  id="ios-install-title"
                  className="font-serif text-xl font-semibold text-[#1C1917] dark:text-[#F3F0E8]"
                >
                  Installa su iPhone o iPad
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Chiudi guida installazione"
                  className="rounded p-1 text-[#57534E] hover:bg-[#F2EEE6] dark:text-[#9CA3AF] dark:hover:bg-[#212834] cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <ol className="mt-3 space-y-2.5 text-sm text-[#44403C] dark:text-[#CBD5E1]">
                <li className="flex items-start gap-2">
                  <span className="font-mono font-semibold text-[#1E3A8A] dark:text-[#FBBF24]">
                    1.
                  </span>
                  <span>
                    Tocca il pulsante{' '}
                    <strong className="inline-flex items-center gap-1 font-semibold text-[#1C1917] dark:text-[#F3F0E8]">
                      Condividi <Share className="h-3.5 w-3.5" aria-hidden="true" />
                    </strong>{' '}
                    nella barra di Safari.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-mono font-semibold text-[#1E3A8A] dark:text-[#FBBF24]">
                    2.
                  </span>
                  <span>
                    Scorri verso il basso e seleziona{' '}
                    <strong className="font-semibold text-[#1C1917] dark:text-[#F3F0E8]">
                      Aggiungi alla schermata Home
                    </strong>
                    .
                  </span>
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 min-h-[40px] w-full rounded-md bg-[#1E3A8A] py-2 text-sm font-semibold text-white hover:bg-[#172E6E] dark:bg-[#D97706] dark:text-[#0D1117] cursor-pointer"
              >
                Ho capito
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
