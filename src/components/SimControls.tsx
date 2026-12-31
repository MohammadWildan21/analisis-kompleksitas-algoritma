import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';

export function SimPlaybackBar({
  playing,
  step,
  totalSteps,
  speedMs,
  onTogglePlay,
  onBack,
  onForward,
  onReset,
  onSeek,
  onSpeedChange,
}: {
  playing: boolean;
  step: number;
  totalSteps: number;
  speedMs: number;
  onTogglePlay: () => void;
  onBack: () => void;
  onForward: () => void;
  onReset: () => void;
  onSeek: (step: number) => void;
  onSpeedChange: (ms: number) => void;
}) {
  const maxStep = Math.max(0, totalSteps - 1);
  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#16182c]">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onTogglePlay}
          className="aka-gradient-btn inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer"
        >
          {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          <span>{playing ? 'Jeda' : step >= maxStep ? 'Putar ulang' : 'Putar'}</span>
        </button>

        <button
          type="button"
          onClick={onBack}
          disabled={step <= 0}
          aria-label="Langkah mundur"
          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-[#1b1c32] hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
        >
          <SkipBack className="h-4 w-4" />
          <span>Mundur</span>
        </button>

        <button
          type="button"
          onClick={onForward}
          disabled={step >= maxStep}
          aria-label="Langkah maju"
          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-[#1b1c32] hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
        >
          <SkipForward className="h-4 w-4" />
          <span>Maju</span>
        </button>

        <button
          type="button"
          onClick={onReset}
          aria-label="Ulang simulasi"
          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-[#1b1c32] hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" />
          <span>Ulang</span>
        </button>

        <div className="ml-auto flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
          <label htmlFor="sim-speed" className="whitespace-nowrap">
            Kecepatan
          </label>
          <select
            id="sim-speed"
            value={speedMs}
            onChange={(e) => onSpeedChange(Number(e.target.value))}
            className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs text-[#1b1c32] dark:border-slate-700 dark:bg-[#0f1020] dark:text-slate-200"
          >
            <option value={950}>Pelan</option>
            <option value={500}>Sedang</option>
            <option value={180}>Cepat</option>
            <option value={45}>Sangat cepat</option>
          </select>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span className="w-24 shrink-0 text-xs text-slate-600 dark:text-slate-400 tabular-nums">
          Langkah {step} / {maxStep}
        </span>
        <input
          type="range"
          min={0}
          max={maxStep}
          value={step}
          aria-label="Posisi langkah simulasi"
          onChange={(e) => onSeek(Number(e.target.value))}
          className="w-full accent-[#6d4aff] cursor-pointer"
        />
      </div>
    </div>
  );
}
