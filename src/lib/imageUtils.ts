export interface CropRect {
  /** Normalized 0..1 coordinates relative to rotated image */
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface DraftPhoto {
  id: string;
  name: string;
  /** Original object URL or data URL for preview/editing */
  sourceUrl: string;
  rotationDeg: 0 | 90 | 180 | 270;
  crop: CropRect;
  /** Compressed preview/upload data URL (JPEG) */
  compressedDataUrl: string;
  compressedBytes: number;
  mimeType: 'image/jpeg';
}

export const DEFAULT_CROP: CropRect = { x: 0, y: 0, w: 1, h: 1 };
export const MAX_PHOTOS = 4;
export const MAX_LONG_EDGE = 1600;
export const DEFAULT_JPEG_QUALITY = 0.78;
export const MAX_UPLOAD_BYTES_PER_PHOTO = 3 * 1024 * 1024;

export function rotateNext(deg: 0 | 90 | 180 | 270): 0 | 90 | 180 | 270 {
  return (((deg + 90) % 360) as 0 | 90 | 180 | 270);
}

export function clampCrop(crop: CropRect): CropRect {
  const minSize = 0.15;
  const x = Math.min(1 - minSize, Math.max(0, crop.x));
  const y = Math.min(1 - minSize, Math.max(0, crop.y));
  const w = Math.min(1 - x, Math.max(minSize, crop.w));
  const h = Math.min(1 - y, Math.max(minSize, crop.h));
  return { x, y, w, h };
}

export function estimateDataUrlBytes(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx === -1) return 0;
  const b64 = dataUrl.slice(commaIdx + 1);
  const padding = b64.endsWith('==') ? 2 : b64.endsWith('=') ? 1 : 0;
  return Math.max(0, Math.floor((b64.length * 3) / 4) - padding);
}

export function stripDataUrlPrefix(dataUrl: string): { mimeType: string; data: string } | null {
  const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl.trim());
  if (!match) return null;
  return { mimeType: match[1], data: match[2] };
}

export function formatKB(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    img.src = src;
  });
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Format gambar tidak didukung.'));
      }
    };
    reader.onerror = () => reject(new Error('Gagal membaca file dari perangkat.'));
    reader.readAsDataURL(file);
  });
}

/**
 * Applies rotation and normalized crop, resizes longest edge to MAX_LONG_EDGE,
 * and compresses to JPEG so handwritten math stays crisp while keeping uploads fast.
 */
export async function processPhotoDataUrl(
  sourceUrl: string,
  rotationDeg: 0 | 90 | 180 | 270,
  crop: CropRect,
  quality: number = DEFAULT_JPEG_QUALITY
): Promise<{ dataUrl: string; bytes: number }> {
  const img = await loadImage(sourceUrl);
  const swap = rotationDeg === 90 || rotationDeg === 270;
  const rotW = swap ? img.naturalHeight : img.naturalWidth;
  const rotH = swap ? img.naturalWidth : img.naturalHeight;

  const rotCanvas = document.createElement('canvas');
  rotCanvas.width = rotW;
  rotCanvas.height = rotH;
  const rctx = rotCanvas.getContext('2d');
  if (!rctx) throw new Error('Kanvas gambar tidak tersedia.');

  rctx.fillStyle = '#ffffff';
  rctx.fillRect(0, 0, rotW, rotH);
  rctx.translate(rotW / 2, rotH / 2);
  rctx.rotate((rotationDeg * Math.PI) / 180);
  rctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);

  const safeCrop = clampCrop(crop);
  const sx = Math.round(safeCrop.x * rotW);
  const sy = Math.round(safeCrop.y * rotH);
  const sw = Math.max(1, Math.round(safeCrop.w * rotW));
  const sh = Math.max(1, Math.round(safeCrop.h * rotH));

  const scale = Math.min(1, MAX_LONG_EDGE / Math.max(sw, sh));
  const dw = Math.max(1, Math.round(sw * scale));
  const dh = Math.max(1, Math.round(sh * scale));

  const outCanvas = document.createElement('canvas');
  outCanvas.width = dw;
  outCanvas.height = dh;
  const octx = outCanvas.getContext('2d');
  if (!octx) throw new Error('Kanvas kompresi tidak tersedia.');

  octx.fillStyle = '#ffffff';
  octx.fillRect(0, 0, dw, dh);
  octx.drawImage(rotCanvas, sx, sy, sw, sh, 0, 0, dw, dh);

  let q = quality;
  let dataUrl = outCanvas.toDataURL('image/jpeg', q);
  let bytes = estimateDataUrlBytes(dataUrl);

  // If still large, step down quality gracefully
  while (bytes > MAX_UPLOAD_BYTES_PER_PHOTO && q > 0.42) {
    q -= 0.12;
    dataUrl = outCanvas.toDataURL('image/jpeg', q);
    bytes = estimateDataUrlBytes(dataUrl);
  }

  return { dataUrl, bytes };
}
