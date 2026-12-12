import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="print:hidden fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-md border border-[#92400E]/30 bg-[#FEF3C7] px-3.5 py-2 text-xs font-semibold text-[#92400E] shadow-lg dark:border-[#D97706]/40 dark:bg-[#1F2937] dark:text-[#FCD34D]"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>Modalità offline — Dati salvati in cache locale</span>
    </div>
  );
}
