import type { RicercheImage } from '../types/ricerche';
import { RICERCHE_STORAGE_KEY } from './ricercheStorage';

const ALLOWED_EXTENSIONS = /\.(jpe?g|png|webp|gif|svg)$/i;
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/svg+xml',
]);

// Soft limits calibrated for safe localStorage persistence (~5 MB total typical browser quota)
const MAX_RASTER_DIM_PRIMARY = 1400;
const MAX_RASTER_DIM_FALLBACK = 1040;
const SOFT_IMAGE_BYTES_TARGET = 320 * 1024;
const MAX_GIF_BYTES = 1.5 * 1024 * 1024;
const MAX_SVG_BYTES = 512 * 1024;
export const TYPICAL_LOCALSTORAGE_QUOTA_BYTES = 5 * 1024 * 1024;

export function isSupportedImageFile(file: File): boolean {
  const mime = (file.type || '').toLowerCase();
  if (mime && ALLOWED_MIME_TYPES.has(mime)) return true;
  return ALLOWED_EXTENSIONS.test(file.name || '');
}

export function estimateDataUrlBytes(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(',');
  const base64Len = commaIdx >= 0 ? dataUrl.length - commaIdx - 1 : dataUrl.length;
  return Math.max(0, Math.round((base64Len * 3) / 4));
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

export function getRicercheStorageBytes(): number {
  try {
    const raw = localStorage.getItem(RICERCHE_STORAGE_KEY);
    if (!raw) return 0;
    // UTF-16 code units occupy up to 2 bytes in localStorage quotas in many engines
    return raw.length * 2;
  } catch {
    return 0;
  }
}

export function reorderImages(
  images: RicercheImage[],
  fromIndex: number,
  toIndex: number
): RicercheImage[] {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= images.length ||
    toIndex >= images.length ||
    fromIndex === toIndex
  ) {
    return images.map((img, idx) => ({ ...img, order: idx }));
  }
  const copy = [...images];
  const [moved] = copy.splice(fromIndex, 1);
  copy.splice(toIndex, 0, moved);
  return copy.map((img, idx) => ({ ...img, order: idx }));
}

export function getExtensionFromDataUrl(dataUrl: string): string {
  const match = /^data:image\/([a-z0-9+.-]+);base64,/i.exec(dataUrl);
  if (!match) return 'png';
  const sub = match[1].toLowerCase();
  if (sub === 'jpeg') return 'jpg';
  if (sub === 'svg+xml') return 'svg';
  return sub;
}

export function sanitizeDownloadFilename(name: string, dataUrl: string): string {
  const ext = getExtensionFromDataUrl(dataUrl);
  const cleanedBase = (name || 'immagine-ricerca')
    .replace(/\.[a-z0-9]+$/i, '')
    .replace(/[^\w\-àèéìòùÀÈÉÌÒÙ ]+/g, '_')
    .trim()
    .slice(0, 80);
  const base = cleanedBase || 'immagine-ricerca';
  return `${base}.${ext}`;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Lettura del file non valida.'));
      }
    };
    reader.onerror = () => reject(new Error('Impossibile leggere il file selezionato.'));
    reader.readAsDataURL(file);
  });
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Formato immagine non leggibile dal browser.'));
    img.src = src;
  });
}

function renderCompressedCanvas(
  img: HTMLImageElement,
  maxDimension: number,
  mimeType: 'image/webp' | 'image/jpeg',
  quality: number
): string {
  const naturalW = img.naturalWidth || img.width || 1;
  const naturalH = img.naturalHeight || img.height || 1;
  const scale = Math.min(1, maxDimension / Math.max(naturalW, naturalH));
  const targetW = Math.max(1, Math.round(naturalW * scale));
  const targetH = Math.max(1, Math.round(naturalH * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas non disponibile per la compressione.');
  }

  if (mimeType === 'image/jpeg') {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, targetW, targetH);
  }
  ctx.drawImage(img, 0, 0, targetW, targetH);
  return canvas.toDataURL(mimeType, quality);
}

export async function processImageFileToRicercheImage(
  file: File,
  order: number
): Promise<{
  ok: true;
  image: RicercheImage;
  warning?: string;
} | {
  ok: false;
  error: string;
}> {
  if (!isSupportedImageFile(file)) {
    return {
      ok: false,
      error: `"${file.name || 'File'}" non è un formato supportato. Usa JPG, PNG, WEBP, GIF o SVG.`,
    };
  }

  const mime = (file.type || '').toLowerCase();
  const isSvg = mime === 'image/svg+xml' || /\.svg$/i.test(file.name || '');
  const isGif = mime === 'image/gif' || /\.gif$/i.test(file.name || '');
  const id = `rimg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}_${order}`;
  const cleanName = (file.name || '').trim() || `immagine-${order + 1}`;

  try {
    const rawDataUrl = await readFileAsDataUrl(file);

    if (isSvg) {
      const normalizedSvg = rawDataUrl.startsWith('data:image/svg+xml;base64,')
        ? rawDataUrl
        : `data:image/svg+xml;base64,${btoa(
            unescape(encodeURIComponent(await file.text()))
          )}`;
      const bytes = estimateDataUrlBytes(normalizedSvg);
      if (bytes > MAX_SVG_BYTES) {
        return {
          ok: false,
          error: `"${cleanName}" supera il limite consigliato per file SVG (${formatBytes(
            MAX_SVG_BYTES
          )}).`,
        };
      }
      return {
        ok: true,
        image: {
          id,
          dataUrl: normalizedSvg,
          name: cleanName,
          order,
        },
      };
    }

    if (isGif) {
      const bytes = estimateDataUrlBytes(rawDataUrl);
      if (bytes <= MAX_GIF_BYTES) {
        return {
          ok: true,
          image: {
            id,
            dataUrl: rawDataUrl,
            name: cleanName,
            order,
          },
          ...(bytes > SOFT_IMAGE_BYTES_TARGET
            ? {
                warning: `GIF "${cleanName}" salvata (${formatBytes(
                  bytes
                )}): occupa spazio locale rilevante.`,
              }
            : {}),
        };
      }
      return {
        ok: false,
        error: `La GIF "${cleanName}" (${formatBytes(
          bytes
        )}) supera il limite consigliato di ${formatBytes(MAX_GIF_BYTES)}.`,
      };
    }

    // Raster image compression (JPG, PNG, WEBP)
    const img = await loadImageElement(rawDataUrl);
    const originalBytes = estimateDataUrlBytes(rawDataUrl);
    const needsResize =
      Math.max(img.naturalWidth || 0, img.naturalHeight || 0) > MAX_RASTER_DIM_PRIMARY;

    // Keep tiny already-optimized images untouched if they are well below target
    if (!needsResize && originalBytes <= 140 * 1024) {
      return {
        ok: true,
        image: {
          id,
          dataUrl: rawDataUrl,
          name: cleanName,
          order,
        },
      };
    }

    // Try WEBP first, fallback to JPEG if browser falls back to PNG or produces larger output
    let candidate = renderCompressedCanvas(img, MAX_RASTER_DIM_PRIMARY, 'image/webp', 0.82);
    if (!candidate.startsWith('data:image/webp;base64,')) {
      candidate = renderCompressedCanvas(img, MAX_RASTER_DIM_PRIMARY, 'image/jpeg', 0.82);
    }

    if (estimateDataUrlBytes(candidate) > SOFT_IMAGE_BYTES_TARGET) {
      let secondPass = renderCompressedCanvas(
        img,
        MAX_RASTER_DIM_FALLBACK,
        'image/webp',
        0.68
      );
      if (!secondPass.startsWith('data:image/webp;base64,')) {
        secondPass = renderCompressedCanvas(
          img,
          MAX_RASTER_DIM_FALLBACK,
          'image/jpeg',
          0.68
        );
      }
      if (estimateDataUrlBytes(secondPass) < estimateDataUrlBytes(candidate)) {
        candidate = secondPass;
      }
    }

    // Pick whichever is smaller between compressed candidate and original (if original wasn't oversized)
    const finalDataUrl =
      !needsResize && originalBytes < estimateDataUrlBytes(candidate)
        ? rawDataUrl
        : candidate;
    const finalBytes = estimateDataUrlBytes(finalDataUrl);

    return {
      ok: true,
      image: {
        id,
        dataUrl: finalDataUrl,
        name: cleanName,
        order,
      },
      ...(finalBytes > SOFT_IMAGE_BYTES_TARGET
        ? {
            warning: `"${cleanName}" compressa a ${formatBytes(
              finalBytes
            )}. Tieni d’occhio lo spazio locale disponibile.`,
          }
        : {}),
    };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : `Impossibile elaborare "${cleanName}".`,
    };
  }
}
