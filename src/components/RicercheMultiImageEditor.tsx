import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type DragEvent,
} from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ClipboardPaste,
  ImagePlus,
  Loader2,
  Trash2,
  Upload,
} from 'lucide-react';
import type { RicercheImage } from '../types/ricerche';
import {
  TYPICAL_LOCALSTORAGE_QUOTA_BYTES,
  estimateDataUrlBytes,
  formatBytes,
  getRicercheStorageBytes,
  processImageFileToRicercheImage,
  reorderImages,
} from '../utils/ricercheImageUtils';

interface RicercheMultiImageEditorProps {
  images: RicercheImage[];
  onChange: (next: RicercheImage[]) => void;
}

export function RicercheMultiImageEditor({
  images,
  onChange,
}: RicercheMultiImageEditorProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [messages, setMessages] = useState<
    { type: 'error' | 'warning'; text: string }[]
  >([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const imagesRef = useRef<RicercheImage[]>(images);

  useEffect(() => {
    imagesRef.current = images;
  }, [images]);

  const handleFiles = useCallback(
    async (fileList: FileList | File[]) => {
      const files = Array.from(fileList);
      if (files.length === 0) return;

      setIsProcessing(true);
      const nextMessages: { type: 'error' | 'warning'; text: string }[] = [];
      const additions: RicercheImage[] = [];
      const startOrder = imagesRef.current.length;

      try {
        for (let i = 0; i < files.length; i++) {
          const res = await processImageFileToRicercheImage(
            files[i],
            startOrder + additions.length
          );
          if (!res.ok) {
            nextMessages.push({ type: 'error', text: res.error });
          } else {
            additions.push(res.image);
            if (res.warning) {
              nextMessages.push({ type: 'warning', text: res.warning });
            }
          }
        }

        if (additions.length > 0) {
          const merged = [...imagesRef.current, ...additions].map((img, idx) => ({
            ...img,
            order: idx,
          }));
          onChange(merged);
        }
      } catch {
        nextMessages.push({
          type: 'error',
          text: 'Errore imprevisto durante il caricamento delle immagini.',
        });
      } finally {
        setMessages(nextMessages);
        setIsProcessing(false);
      }
    },
    [onChange]
  );

  // Support Ctrl+V / Cmd+V paste anywhere while the modal is open
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      const imageFiles: File[] = [];
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (item.kind === 'file' && item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            const ext = file.type.split('/')[1]?.replace('+xml', '') || 'png';
            const named =
              file.name && file.name !== 'image.png'
                ? file
                : new File(
                    [file],
                    `incollata-${new Date().toISOString().slice(11, 19).replace(/:/g, '-')}.${ext}`,
                    { type: file.type }
                  );
            imageFiles.push(named);
          }
        }
      }
      if (imageFiles.length > 0) {
        e.preventDefault();
        void handleFiles(imageFiles);
      }
    };

    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [handleFiles]);

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.currentTarget === e.target) {
      setIsDragging(false);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer?.files && e.dataTransfer.files.length > 0) {
      void handleFiles(e.dataTransfer.files);
    }
  };

  const totalEntryImageBytes = images.reduce(
    (sum, img) => sum + estimateDataUrlBytes(img.dataUrl),
    0
  );
  const existingRicercheBytes = getRicercheStorageBytes();
  const projectedRatio =
    (existingRicercheBytes + totalEntryImageBytes * 1.4) /
    TYPICAL_LOCALSTORAGE_QUOTA_BYTES;
  const approachingQuota = projectedRatio >= 0.72;

  return (
    <div
      className="space-y-3 border-t border-[#EBE6DF] pt-4 dark:border-[#2A313C]"
      data-testid="ricerche-multi-image-editor"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <ImagePlus
            className="h-3.5 w-3.5 text-[#1E3A8A] dark:text-[#FCD34D]"
            aria-hidden="true"
          />
          <span className="text-xs font-semibold text-[#1C1917] dark:text-[#F3F0E8]">
            Immagini dirette (salvate nella scheda, offline)
          </span>
          {images.length > 0 && (
            <span className="rounded-full bg-[#1E3A8A]/10 px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-[#1E3A8A] dark:bg-[#D97706]/20 dark:text-[#FCD34D]">
              {images.length}
            </span>
          )}
        </div>
        {totalEntryImageBytes > 0 && (
          <span className="font-mono text-[11px] tabular-nums text-[#57534E] dark:text-[#9CA3AF]">
            Totale: {formatBytes(totalEntryImageBytes)}
          </span>
        )}
      </div>

      {/* Drop Zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        data-testid="ricerche-image-dropzone"
        className={`flex flex-col items-center justify-center rounded-lg border-2 border-dashed px-4 py-5 text-center transition-colors duration-150 ${
          isDragging
            ? 'border-[#1E3A8A] bg-[#1E3A8A]/8 dark:border-[#FBBF24] dark:bg-[#D97706]/12'
            : 'border-[#D6CEBE] bg-[#FBF9F5] hover:border-[#9CA3AF] dark:border-[#2A313C] dark:bg-[#0D1117]/80 dark:hover:border-[#4B5563]'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml,.jpg,.jpeg,.png,.webp,.gif,.svg"
          className="hidden"
          aria-label="Seleziona una o più immagini da caricare"
          data-testid="ricerche-image-file-input"
          onChange={(e) => {
            if (e.target.files && e.target.files.length > 0) {
              void handleFiles(e.target.files);
              e.target.value = '';
            }
          }}
        />

        {isProcessing ? (
          <div className="flex items-center gap-2 py-2 text-xs font-medium text-[#1E3A8A] dark:text-[#FCD34D]">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Ottimizzazione e caricamento immagini...</span>
          </div>
        ) : (
          <>
            <Upload
              className="h-5 w-5 text-[#57534E] dark:text-[#9CA3AF]"
              aria-hidden="true"
            />
            <p className="mt-1.5 text-xs font-medium text-[#1C1917] dark:text-[#F3F0E8]">
              Trascina qui una o più immagini oppure{' '}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                data-testid="ricerche-image-browse-btn"
                className="font-semibold text-[#1E3A8A] underline hover:no-underline dark:text-[#FCD34D] cursor-pointer"
              >
                sfoglia file
              </button>
            </p>
            <p className="mt-1 flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 text-[11px] text-[#57534E] dark:text-[#9CA3AF]">
              <span>JPG, PNG, WEBP, GIF, SVG</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <ClipboardPaste className="h-3 w-3" aria-hidden="true" />
                Incolla rapido con Ctrl+V / Cmd+V
              </span>
              <span aria-hidden="true">·</span>
              <span>Compressione automatica</span>
            </p>
          </>
        )}
      </div>

      {/* Quota Warning */}
      {approachingQuota && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-md border border-[#B45309]/35 bg-[#FEF3C7]/70 px-3 py-2 text-xs text-[#78350F] dark:border-[#D97706]/45 dark:bg-[#D97706]/15 dark:text-[#FCD34D]"
        >
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            Lo spazio locale dedicato a Ricerche si sta avvicinando al limite
            tipico del browser ({formatBytes(existingRicercheBytes + totalEntryImageBytes * 1.4)} stimati).
            Esporta un backup JSON periodico e rimuovi le immagini superflue.
          </span>
        </div>
      )}

      {/* Per-file errors / warnings */}
      {messages.length > 0 && (
        <div className="space-y-1.5" data-testid="ricerche-image-messages">
          {messages.map((msg, idx) => (
            <div
              key={`${msg.type}-${idx}`}
              role={msg.type === 'error' ? 'alert' : 'status'}
              className={`rounded-md px-3 py-1.5 text-xs ${
                msg.type === 'error'
                  ? 'border border-[#9A3412]/35 bg-[#9A3412]/10 text-[#9A3412] dark:border-[#EA580C]/40 dark:bg-[#EA580C]/15 dark:text-[#FDBA74]'
                  : 'border border-[#B45309]/35 bg-[#B45309]/10 text-[#92400E] dark:border-[#F59E0B]/40 dark:bg-[#F59E0B]/15 dark:text-[#FCD34D]'
              }`}
            >
              {msg.text}
            </div>
          ))}
        </div>
      )}

      {/* Preview Grid with Reorder, Per-Image Caption & Remove */}
      {images.length > 0 && (
        <div
          className="grid grid-cols-1 gap-3 sm:grid-cols-2"
          data-testid="ricerche-image-preview-grid"
        >
          {images.map((img, idx) => {
            const bytes = estimateDataUrlBytes(img.dataUrl);
            const isCover = idx === 0;
            return (
              <div
                key={img.id}
                data-testid={`ricerche-image-item-${idx}`}
                className="flex flex-col overflow-hidden rounded-lg border border-[#E5DFD3] bg-[#FFFFFF] dark:border-[#2A313C] dark:bg-[#0D1117]"
              >
                <div className="relative h-32 w-full bg-[#F2EEE6] dark:bg-[#161B22]">
                  <img
                    src={img.dataUrl}
                    alt={img.caption || img.name}
                    className="h-full w-full object-contain"
                  />
                  <div className="absolute left-2 top-2 flex items-center gap-1">
                    <span
                      className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold shadow-xs ${
                        isCover
                          ? 'bg-[#1E3A8A] text-white dark:bg-[#D97706] dark:text-[#0D1117]'
                          : 'bg-[#1C1917]/75 text-white'
                      }`}
                    >
                      {isCover ? 'Copertina' : `${idx + 1}/${images.length}`}
                    </span>
                    <span className="rounded bg-[#1C1917]/65 px-1.5 py-0.5 font-mono text-[10px] text-white">
                      {formatBytes(bytes)}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-2 p-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="min-w-0 truncate text-[11px] font-medium text-[#57534E] dark:text-[#9CA3AF]"
                      title={img.name}
                    >
                      {img.name}
                    </span>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => onChange(reorderImages(images, idx, idx - 1))}
                        aria-label={`Sposta immagine ${idx + 1} prima`}
                        title="Sposta prima"
                        data-testid={`ricerche-image-move-left-${idx}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded border border-[#E5DFD3] text-[#44403C] hover:bg-[#F2EEE6] disabled:opacity-35 dark:border-[#2A313C] dark:text-[#CBD5E1] dark:hover:bg-[#212834] cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === images.length - 1}
                        onClick={() => onChange(reorderImages(images, idx, idx + 1))}
                        aria-label={`Sposta immagine ${idx + 1} dopo`}
                        title="Sposta dopo"
                        data-testid={`ricerche-image-move-right-${idx}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded border border-[#E5DFD3] text-[#44403C] hover:bg-[#F2EEE6] disabled:opacity-35 dark:border-[#2A313C] dark:text-[#CBD5E1] dark:hover:bg-[#212834] cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const filtered = images
                            .filter((item) => item.id !== img.id)
                            .map((item, i) => ({ ...item, order: i }));
                          onChange(filtered);
                        }}
                        aria-label={`Rimuovi immagine ${img.name}`}
                        title="Rimuovi immagine"
                        data-testid={`ricerche-image-remove-${idx}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded border border-[#E5DFD3] text-[#9A3412] hover:bg-[#9A3412]/10 dark:border-[#2A313C] dark:text-[#FDBA74] dark:hover:bg-[#EA580C]/15 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <input
                    type="text"
                    value={img.caption ?? ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      onChange(
                        images.map((item) =>
                          item.id === img.id
                            ? { ...item, caption: val }
                            : item
                        )
                      );
                    }}
                    placeholder="Didascalia immagine (opzionale)"
                    aria-label={`Didascalia per ${img.name}`}
                    data-testid={`ricerche-image-caption-${idx}`}
                    className="w-full min-h-[34px] rounded-md border border-[#E5DFD3] bg-[#FBF9F5] px-2.5 py-1 text-xs text-[#1C1917] placeholder:text-[#78716C] focus:border-[#1E3A8A] focus:outline-none dark:border-[#2A313C] dark:bg-[#161B22] dark:text-[#F3F0E8] dark:focus:border-[#D97706]"
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
