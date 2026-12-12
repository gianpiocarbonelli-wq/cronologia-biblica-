import { useEffect, useRef } from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  isOpen,
  title,
  message,
  confirmLabel,
  danger = true,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const onCancelRef = useRef(onCancel);
  onCancelRef.current = onCancel;

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        onCancelRef.current();
      }
    };
    window.addEventListener('keydown', handleKey, true);
    return () => window.removeEventListener('keydown', handleKey, true);
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="w-full max-w-md rounded-lg border border-[#E5DFD3] bg-[#FFFFFF] p-6 shadow-xl dark:border-[#2A313C] dark:bg-[#161B22]">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md ${
                danger
                  ? 'bg-[#9A3412]/10 text-[#9A3412] dark:bg-[#EA580C]/15 dark:text-[#FDBA74]'
                  : 'bg-[#1E3A8A]/10 text-[#1E3A8A] dark:bg-[#3B82F6]/15 dark:text-[#93C5FD]'
              }`}
            >
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2
              id="confirm-dialog-title"
              className="font-serif text-xl font-semibold text-[#1C1917] dark:text-[#F3F0E8]"
            >
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Chiudi finestra di conferma"
            className="rounded-md p-1.5 text-[#57534E] hover:bg-[#F2EEE6] dark:text-[#9CA3AF] dark:hover:bg-[#212834] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-[#44403C] dark:text-[#CBD5E1]">
          {message}
        </p>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-md border border-[#E5DFD3] bg-transparent px-4 py-2 text-sm font-medium text-[#1C1917] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:text-[#F3F0E8] dark:hover:bg-[#212834] transition-colors cursor-pointer"
          >
            Annulla
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`rounded-md px-4 py-2 text-sm font-semibold text-white transition-colors cursor-pointer ${
              danger
                ? 'bg-[#9A3412] hover:bg-[#7C2D12] dark:bg-[#DC2626] dark:hover:bg-[#B91C1C]'
                : 'bg-[#1E3A8A] hover:bg-[#172E6E] dark:bg-[#D97706] dark:text-[#0D1117]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
