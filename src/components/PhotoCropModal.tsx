import { useEffect, useRef, useState } from 'react';
import { Crop, RotateCcw, X } from 'lucide-react';
import { clampCrop, DEFAULT_CROP, type CropRect } from '../lib/imageUtils';

export function PhotoCropModal({
  sourceUrl,
  rotationDeg,
  initialCrop,
  fileName,
  onCancel,
  onApply,
}: {
  sourceUrl: string;
  rotationDeg: 0 | 90 | 180 | 270;
  initialCrop: CropRect;
  fileName: string;
  onCancel: () => void;
  onApply: (crop: CropRect) => void;
}) {
  const [left, setLeft] = useState(Math.round(initialCrop.x * 100));
  const [top, setTop] = useState(Math.round(initialCrop.y * 100));
  const [right, setRight] = useState(Math.round((1 - (initialCrop.x + initialCrop.w)) * 100));
  const [bottom, setBottom] = useState(Math.round((1 - (initialCrop.y + initialCrop.h)) * 100));
  const [rotatedPreview, setRotatedPreview] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Render an accurately rotated preview canvas so the crop overlay always aligns
  // pixel-for-pixel with the real image edges (no letterbox mismatch on square/portrait images).
  useEffect(() => {
    let active = true;
    const img = new Image();
    img.onload = () => {
      if (!active) return;
      const swap = rotationDeg === 90 || rotationDeg === 270;
      const rotW = swap ? img.naturalHeight : img.naturalWidth;
      const rotH = swap ? img.naturalWidth : img.naturalHeight;
      const maxEdge = 720;
      const scale = Math.min(1, maxEdge / Math.max(rotW, rotH));
      const dw = Math.max(1, Math.round(rotW * scale));
      const dh = Math.max(1, Math.round(rotH * scale));

      const canvas = canvasRef.current ?? document.createElement('canvas');
      canvas.width = dw;
      canvas.height = dh;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, dw, dh);
      ctx.translate(dw / 2, dh / 2);
      ctx.rotate((rotationDeg * Math.PI) / 180);
      ctx.drawImage(
        img,
        (-img.naturalWidth * scale) / 2,
        (-img.naturalHeight * scale) / 2,
        img.naturalWidth * scale,
        img.naturalHeight * scale
      );
      setRotatedPreview(canvas.toDataURL('image/jpeg', 0.85));
    };
    img.src = sourceUrl;
    return () => {
      active = false;
    };
  }, [sourceUrl, rotationDeg]);

  const currentCrop: CropRect = clampCrop({
    x: left / 100,
    y: top / 100,
    w: (100 - left - right) / 100,
    h: (100 - top - bottom) / 100,
  });

  const resetAll = () => {
    setLeft(0);
    setTop(0);
    setRight(0);
    setBottom(0);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Potong foto ${fileName}`}
    >
      <div className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-[#16182c]">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#1b1c32] dark:text-white">
            <Crop className="h-4 w-4 text-[#6d4aff] dark:text-[#a78bfa]" />
            <span>Potong Foto Jawaban</span>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Tutup jendela potong foto"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#1b1c32] dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-y-auto p-4">
          <p className="mb-3 text-xs text-slate-600 dark:text-slate-400">
            Geser batas di bawah agar hanya bagian jawaban yang terlihat (potong nama atau NIM bila ada).
          </p>

          <div className="flex min-h-[220px] items-center justify-center rounded-lg border border-slate-200 bg-slate-900/90 p-3 dark:border-slate-700">
            {rotatedPreview ? (
              <div className="relative inline-block overflow-hidden rounded leading-none">
                <img
                  src={rotatedPreview}
                  alt={`Pratinjau potong ${fileName}`}
                  className="block max-h-[300px] max-w-full w-auto h-auto select-none"
                  draggable={false}
                />
                {/* Crop overlay bound strictly to the rotated image box */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute border-2 border-[#6d4aff] shadow-[0_0_0_9999px_rgba(15,16,32,0.58)]"
                  style={{
                    left: `${currentCrop.x * 100}%`,
                    top: `${currentCrop.y * 100}%`,
                    width: `${currentCrop.w * 100}%`,
                    height: `${currentCrop.h * 100}%`,
                  }}
                />
              </div>
            ) : (
              <span className="text-xs text-slate-300">Menyiapkan pratinjau...</span>
            )}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
            <label className="block text-slate-700 dark:text-slate-300">
              Potong atas ({top}%)
              <input
                type="range"
                min={0}
                max={Math.max(0, 80 - bottom)}
                value={top}
                onChange={(e) => setTop(Number(e.target.value))}
                className="mt-1 w-full accent-[#6d4aff]"
              />
            </label>
            <label className="block text-slate-700 dark:text-slate-300">
              Potong bawah ({bottom}%)
              <input
                type="range"
                min={0}
                max={Math.max(0, 80 - top)}
                value={bottom}
                onChange={(e) => setBottom(Number(e.target.value))}
                className="mt-1 w-full accent-[#6d4aff]"
              />
            </label>
            <label className="block text-slate-700 dark:text-slate-300">
              Potong kiri ({left}%)
              <input
                type="range"
                min={0}
                max={Math.max(0, 80 - right)}
                value={left}
                onChange={(e) => setLeft(Number(e.target.value))}
                className="mt-1 w-full accent-[#6d4aff]"
              />
            </label>
            <label className="block text-slate-700 dark:text-slate-300">
              Potong kanan ({right}%)
              <input
                type="range"
                min={0}
                max={Math.max(0, 80 - left)}
                value={right}
                onChange={(e) => setRight(Number(e.target.value))}
                className="mt-1 w-full accent-[#6d4aff]"
              />
            </label>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 px-4 py-3 dark:border-slate-800">
          <button
            type="button"
            onClick={resetAll}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-[#1b1c32] hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onCancel}
              className="rounded-lg border border-slate-300 px-3.5 py-1.5 text-xs font-medium text-[#1b1c32] hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={() =>
                onApply(
                  left === 0 && top === 0 && right === 0 && bottom === 0
                    ? DEFAULT_CROP
                    : currentCrop
                )
              }
              className="aka-gradient-btn rounded-lg px-4 py-1.5 text-xs font-medium cursor-pointer"
            >
              Terapkan potong
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
