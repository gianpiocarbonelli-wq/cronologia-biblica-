import { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  RotateCcw,
  Trash2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { RicercheImage } from '../types/ricerche';
import { sanitizeDownloadFilename } from '../utils/ricercheImageUtils';

interface RicercheLightboxProps {
  entryTitle: string;
  images: RicercheImage[];
  activeIndex: number;
  onChangeIndex: (index: number) => void;
  onRemoveImage: (imageId: string) => void;
  onClose: () => void;
}

export function RicercheLightbox({
  entryTitle,
  images,
  activeIndex,
  onChangeIndex,
  onRemoveImage,
  onClose,
}: RicercheLightboxProps) {
  const [zoom, setZoom] = useState(1);
  const [confirmRemove, setConfirmRemove] = useState(false);

  const safeIndex =
    images.length > 0 ? Math.min(Math.max(0, activeIndex), images.length - 1) : 0;
  const current = images[safeIndex];

  useEffect(() => {
    setZoom(1);
    setConfirmRemove(false);
  }, [safeIndex]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft' && images.length > 1) {
        onChangeIndex((safeIndex - 1 + images.length) % images.length);
      } else if (e.key === 'ArrowRight' && images.length > 1) {
        onChangeIndex((safeIndex + 1) % images.length);
      } else if (e.key === '+' || e.key === '=') {
        setZoom((z) => Math.min(2.5, Number((z + 0.5).toFixed(1))));
      } else if (e.key === '-') {
        setZoom((z) => Math.max(1, Number((z - 0.5).toFixed(1))));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [images.length, onChangeIndex, onClose, safeIndex]);

  if (!current) return null;

  const handleDownload = () => {
    try {
      const link = document.createElement('a');
      link.href = current.dataUrl;
      link.download = sanitizeDownloadFilename(current.name, current.dataUrl);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch {
      // Ignore safely
    }
  };

  const handlePrev = () => {
    if (images.length <= 1) return;
    onChangeIndex((safeIndex - 1 + images.length) % images.length);
  };

  const handleNext = () => {
    if (images.length <= 1) return;
    onChangeIndex((safeIndex + 1) % images.length);
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex flex-col bg-[#0B0F14]/95 text-[#F3F0E8] backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={`Galleria immagini: ${entryTitle}`}
      data-testid="ricerche-lightbox"
    >
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-3 py-2.5 sm:px-5">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-xs text-white/75">
            <span
              data-testid="ricerche-lightbox-counter"
              className="rounded bg-white/10 px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-[#FCD34D]"
            >
              {safeIndex + 1} / {images.length}
            </span>
            <span className="truncate font-serif text-sm font-semibold text-white">
              {entryTitle}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(1, Number((z - 0.5).toFixed(1))))}
            disabled={zoom <= 1}
            aria-label="Riduci zoom"
            title="Riduci zoom"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/15 bg-white/5 text-white hover:bg-white/15 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
          >
            <ZoomOut className="h-4 w-4" aria-hidden="true" />
          </button>
          <span className="min-w-[44px] text-center font-mono text-xs tabular-nums text-white/85">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2.5, Number((z + 0.5).toFixed(1))))}
            disabled={zoom >= 2.5}
            aria-label="Aumenta zoom"
            title="Aumenta zoom"
            data-testid="ricerche-lightbox-zoom-in"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/15 bg-white/5 text-white hover:bg-white/15 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
          >
            <ZoomIn className="h-4 w-4" aria-hidden="true" />
          </button>
          {zoom > 1 && (
            <button
              type="button"
              onClick={() => setZoom(1)}
              aria-label="Ripristina zoom"
              title="Ripristina zoom 100%"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/15 bg-white/5 text-white hover:bg-white/15 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            onClick={handleDownload}
            aria-label="Scarica immagine"
            title="Scarica immagine"
            data-testid="ricerche-lightbox-download"
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-white/15 bg-white/5 px-2.5 text-xs font-medium text-white hover:bg-white/15 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Scarica</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi visualizzatore immagini"
            data-testid="ricerche-lightbox-close"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/20 bg-white/10 text-white hover:bg-white/20 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Main Viewport */}
      <div
        className="relative flex flex-1 items-center justify-center overflow-auto p-3 sm:p-6"
        onMouseDown={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        {images.length > 1 && (
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Immagine precedente"
            data-testid="ricerche-lightbox-prev"
            className="fixed left-2 sm:left-4 top-1/2 z-10 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-[#0B0F14]/75 text-white shadow-lg hover:bg-[#1E3A8A] cursor-pointer"
          >
            <ChevronLeft className="h-6 w-6" aria-hidden="true" />
          </button>
        )}

        <img
          src={current.dataUrl}
          alt={current.caption || current.name}
          onClick={() => setZoom((z) => (z > 1 ? 1 : 1.75))}
          style={{
            transform: `scale(${zoom})`,
            transformOrigin: 'center center',
          }}
          className={`max-h-[68vh] max-w-[90vw] rounded object-contain shadow-2xl transition-transform duration-200 select-none ${
            zoom > 1 ? 'cursor-zoom-out' : 'cursor-zoom-in'
          }`}
        />

        {images.length > 1 && (
          <button
            type="button"
            onClick={handleNext}
            aria-label="Immagine successiva"
            data-testid="ricerche-lightbox-next"
            className="fixed right-2 sm:right-4 top-1/2 z-10 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-[#0B0F14]/75 text-white shadow-lg hover:bg-[#1E3A8A] cursor-pointer"
          >
            <ChevronRight className="h-6 w-6" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Bottom Caption, Remove & Thumbnail Strip */}
      <div className="border-t border-white/10 bg-[#0B0F14]/90 px-3 py-3 sm:px-5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0 flex-1">
            <p
              data-testid="ricerche-lightbox-caption"
              className="text-sm font-medium text-white break-words"
            >
              {current.caption || current.name}
            </p>
            {current.caption && (
              <p className="truncate text-[11px] text-white/60">{current.name}</p>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {confirmRemove ? (
              <>
                <span className="text-xs text-[#FDBA74]">
                  Rimuovere questa immagine?
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onRemoveImage(current.id);
                    setConfirmRemove(false);
                  }}
                  data-testid="ricerche-lightbox-remove-confirm"
                  className="inline-flex min-h-[34px] items-center rounded-md bg-[#9A3412] px-3 text-xs font-semibold text-white hover:bg-[#B43D16] cursor-pointer"
                >
                  Conferma
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmRemove(false)}
                  className="inline-flex min-h-[34px] items-center rounded-md border border-white/20 px-2.5 text-xs text-white/85 hover:bg-white/10 cursor-pointer"
                >
                  Annulla
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmRemove(true)}
                data-testid="ricerche-lightbox-remove"
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-[#EA580C]/45 bg-[#9A3412]/25 px-3 text-xs font-medium text-[#FDBA74] hover:bg-[#9A3412]/45 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Rimuovi</span>
              </button>
            )}
          </div>
        </div>

        {images.length > 1 && (
          <div className="timeline-scroll flex items-center gap-2 overflow-x-auto pb-0.5">
            {images.map((img, idx) => (
              <button
                key={img.id}
                type="button"
                onClick={() => onChangeIndex(idx)}
                aria-label={`Vai all’immagine ${idx + 1}: ${img.caption || img.name}`}
                aria-current={idx === safeIndex ? 'true' : undefined}
                className={`relative h-12 w-16 shrink-0 overflow-hidden rounded border-2 transition-all cursor-pointer ${
                  idx === safeIndex
                    ? 'border-[#FCD34D] opacity-100'
                    : 'border-white/20 opacity-60 hover:opacity-90'
                }`}
              >
                <img
                  src={img.dataUrl}
                  alt=""
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
