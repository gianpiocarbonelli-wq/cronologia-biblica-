import { useEffect, useState } from 'react';
import { Network, Save, X } from 'lucide-react';
import type { ConceptMapData } from '../types/ricerche';
import { RicercheConceptMapCanvas } from './RicercheConceptMapCanvas';

interface RicercheConceptMapModalProps {
  isOpen: boolean;
  entryTitle: string;
  categoryLabel: string;
  initialData: ConceptMapData;
  initialMode?: 'read' | 'edit';
  onSave: (data: ConceptMapData) => void;
  onClose: () => void;
}

export function RicercheConceptMapModal({
  isOpen,
  entryTitle,
  categoryLabel,
  initialData,
  initialMode = 'edit',
  onSave,
  onClose,
}: RicercheConceptMapModalProps) {
  const [draft, setDraft] = useState<ConceptMapData>(initialData);
  const [mode, setMode] = useState<'read' | 'edit'>(initialMode);

  useEffect(() => {
    if (!isOpen) return;
    setDraft(initialData);
    setMode(initialMode);
  }, [isOpen, initialData, initialMode]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[65] flex flex-col bg-[#FBF9F5] text-[#1C1917] dark:bg-[#0D1117] dark:text-[#F3F0E8]"
      role="dialog"
      aria-modal="true"
      aria-label={`Scheda Visuale: ${entryTitle || 'Nuova mappa concettuale'}`}
      data-testid="concept-map-modal"
    >
      {/* Studio Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5DFD3] bg-[#FFFFFF] px-3 py-2.5 sm:px-5 dark:border-[#2A313C] dark:bg-[#161B22]">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#1E3A8A]/10 text-[#1E3A8A] dark:bg-[#D97706]/20 dark:text-[#FCD34D]">
            <Network className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="truncate font-serif text-base sm:text-lg font-bold leading-tight text-[#1C1917] dark:text-[#F3F0E8]">
              {entryTitle || 'Scheda Visuale con Mappa Concettuale'}
            </h2>
            <p className="text-[11px] text-[#57534E] dark:text-[#9CA3AF]">
              {categoryLabel} · {draft.nodes.length}{' '}
              {draft.nodes.length === 1 ? 'riquadro' : 'riquadri'}
              {draft.centerImage ? ' · Immagine centrale presente' : ''}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onSave(draft)}
            data-testid="concept-map-save-btn"
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md bg-[#1E3A8A] px-3.5 text-xs font-semibold text-white hover:bg-[#1D4ED8] dark:bg-[#D97706] dark:text-[#0D1117] dark:hover:bg-[#F59E0B] cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Salva Mappa</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi mappa concettuale"
            data-testid="concept-map-close-btn"
            className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-md border border-[#E5DFD3] bg-[#FFFFFF] text-[#44403C] hover:bg-[#F2EEE6] dark:border-[#2A313C] dark:bg-[#0D1117] dark:text-[#CBD5E1] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Scrollable Studio Workspace */}
      <div className="timeline-scroll flex-1 overflow-y-auto p-3 sm:p-5">
        <div className="mx-auto max-w-[1520px]">
          <RicercheConceptMapCanvas
            data={draft}
            mode={mode}
            onChangeMode={setMode}
            onChangeData={setDraft}
          />
        </div>
      </div>
    </div>
  );
}
