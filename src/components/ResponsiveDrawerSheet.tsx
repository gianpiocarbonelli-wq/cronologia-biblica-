import { useEffect, useId, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface ResponsiveDrawerSheetProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  headerBadge?: ReactNode;
  accentTopClass?: string;
  footer?: ReactNode;
  zIndexLayer?: 'base' | 'elevated';
  closeAriaLabel?: string;
  testId?: string;
  children: ReactNode;
}

// Reference-counted body scroll lock so stacked drawers/dialogs never unlock prematurely
let scrollLockCount = 0;
let savedBodyOverflow = '';
let savedHtmlOverflow = '';
let savedBodyPaddingRight = '';

function acquireScrollLock() {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  if (scrollLockCount === 0) {
    savedBodyOverflow = document.body.style.overflow;
    savedHtmlOverflow = document.documentElement.style.overflow;
    savedBodyPaddingRight = document.body.style.paddingRight;

    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }
  }
  scrollLockCount += 1;
}

function releaseScrollLock() {
  if (typeof document === 'undefined') return;
  scrollLockCount = Math.max(0, scrollLockCount - 1);
  if (scrollLockCount === 0) {
    document.documentElement.style.overflow = savedHtmlOverflow;
    document.body.style.overflow = savedBodyOverflow;
    document.body.style.paddingRight = savedBodyPaddingRight;
  }
}

// Track open Escape handlers so pressing Esc only closes the topmost open sheet
const escapeLayerStack: { id: string; onClose: () => void }[] = [];

export function ResponsiveDrawerSheet({
  isOpen,
  onClose,
  title,
  subtitle,
  headerBadge,
  accentTopClass = '',
  footer,
  zIndexLayer = 'base',
  closeAriaLabel,
  testId,
  children,
}: ResponsiveDrawerSheetProps) {
  const titleId = useId();
  const layerId = useId();
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen) return;
    acquireScrollLock();
    return () => {
      releaseScrollLock();
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const entry = { id: layerId, onClose: () => onCloseRef.current() };
    escapeLayerStack.push(entry);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      const top = escapeLayerStack[escapeLayerStack.length - 1];
      if (top && top.id === layerId) {
        e.preventDefault();
        top.onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      const idx = escapeLayerStack.findIndex((item) => item.id === layerId);
      if (idx !== -1) {
        escapeLayerStack.splice(idx, 1);
      }
    };
  }, [isOpen, layerId]);

  if (!isOpen) return null;

  const backdropZ = zIndexLayer === 'elevated' ? 'z-[55]' : 'z-40';
  const panelZ = zIndexLayer === 'elevated' ? 'z-[60]' : 'z-50';

  return (
    <div className="print:hidden">
      {/* Semitransparent Backdrop */}
      <div
        aria-hidden="true"
        onClick={onClose}
        data-testid={testId ? `${testId}-backdrop` : undefined}
        className={`fixed inset-0 ${backdropZ} bg-black/50 backdrop-blur-[2px] transition-opacity duration-200`}
      />

      {/* Responsive Bottom Sheet (< 768px) / Slide-over Drawer (>= 768px) */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        data-testid={testId}
        className={`fixed inset-x-0 bottom-0 ${panelZ} flex max-h-[88vh] w-full flex-col overflow-hidden rounded-t-2xl border border-b-0 border-[#E5DFD3] bg-[#FFFFFF] shadow-2xl transform-gpu will-change-transform drawer-sheet-enter dark:border-[#2A313C] dark:bg-[#161B22] md:inset-y-0 md:right-0 md:left-auto md:bottom-auto md:h-full md:max-h-none md:max-w-lg md:rounded-none md:rounded-l-xl md:border-r-0 md:border-b ${
          accentTopClass ? `border-t-[3px] ${accentTopClass}` : ''
        }`}
      >
        {/* Fixed Header */}
        <div className="shrink-0 border-b border-[#E5DFD3] bg-[#FFFFFF] px-4 pt-2.5 pb-3.5 sm:px-6 md:pt-4 dark:border-[#2A313C] dark:bg-[#161B22]">
          {/* Mobile Pull Handle */}
          <div
            aria-hidden="true"
            className="mx-auto mb-2.5 h-1.5 w-10 rounded-full bg-[#D6CEBE] dark:bg-[#374151] md:hidden"
          />

          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              {headerBadge && <div className="mb-1.5">{headerBadge}</div>}
              {subtitle && (
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#78350F] dark:text-[#FBBF24]">
                  {subtitle}
                </p>
              )}
              <h2
                id={titleId}
                className="font-serif text-xl sm:text-2xl font-semibold leading-snug text-[#1C1917] dark:text-[#F3F0E8] break-words"
              >
                {title}
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={closeAriaLabel ?? `Chiudi pannello "${title}"`}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#E5DFD3] bg-[#FBF9F5] text-[#57534E] hover:bg-[#F2EEE6] hover:text-[#1C1917] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#9CA3AF] dark:hover:bg-[#212834] dark:hover:text-[#F3F0E8] transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Scrollable Internal Body */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6 sm:py-5">
          {children}
        </div>

        {/* Fixed Footer */}
        {footer && (
          <div className="shrink-0 border-t border-[#E5DFD3] bg-[#FBF9F5] px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6 dark:border-[#2A313C] dark:bg-[#11161F]">
            {footer}
          </div>
        )}
      </aside>
    </div>
  );
}
