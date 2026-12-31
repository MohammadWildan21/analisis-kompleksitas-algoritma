import { useEffect, useMemo, useState } from 'react';
import { formulaHanoi, generateHanoiTrace } from '../lib/akaEngine';
import { CodeBlock } from './CodeBlock';
import { SimPlaybackBar } from './SimControls';

const HANOI_CODE = `procedure Move(n, first, temp, last)
  if n = 1 then
    pindahkan 1 piring dari first ke last
  else
    Move(n-1, first, last, temp)
    pindahkan 1 piring dari first ke last
    Move(n-1, temp, first, last)`;

const DISK_COLORS = [
  '#6d4aff',
  '#5b5ef7',
  '#4872f2',
  '#2f80ed',
  '#2596be',
  '#0ea5e9',
  '#f59e42',
  '#e07a5f',
  '#9333ea',
];

export function HanoiSimulation() {
  const [n, setN] = useState(3);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(500);

  const trace = useMemo(() => generateHanoiTrace(n), [n]);
  const maxStep = trace.length - 1;
  const current = trace[Math.min(step, maxStep)];
  const formulaVal = formulaHanoi(n);

  useEffect(() => {
    setStep(0);
    setPlaying(false);
  }, [n]);

  useEffect(() => {
    if (!playing) return;
    if (step >= maxStep) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setStep((s) => Math.min(maxStep, s + 1));
    }, speedMs);
    return () => window.clearTimeout(timer);
  }, [playing, step, maxStep, speedMs]);

  const handleTogglePlay = () => {
    if (step >= maxStep) {
      setStep(0);
      setPlaying(true);
    } else {
      setPlaying((p) => !p);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-[#16182c]">
        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor="hanoi-n" className="text-sm font-semibold text-[#1b1c32] dark:text-[#eef0fa]">
            Jumlah piring (n): <span className="font-mono tabular-nums text-[#6d4aff] dark:text-[#a78bfa]">{n}</span>
          </label>
          <input
            id="hanoi-n"
            type="range"
            min={1}
            max={9}
            value={n}
            onChange={(e) => setN(Number(e.target.value))}
            className="w-40 accent-[#6d4aff] cursor-pointer"
          />
        </div>
        <div className="flex flex-wrap items-center gap-4 text-sm tabular-nums">
          <span className="text-slate-600 dark:text-slate-400">
            Pemindahan saat ini:{' '}
            <strong className="font-mono text-[#1b1c32] dark:text-white">{current.ops}</strong>
          </span>
          <span className="text-slate-600 dark:text-slate-400">
            Rumus 2^{n} − 1 ={' '}
            <strong className="font-mono text-[#2f80ed] dark:text-[#60a5fa]">{formulaVal}</strong>
          </span>
        </div>
      </div>

      {/* Interactive Peg Stage */}
      <div
        data-testid="hanoi-stage"
        className="rounded-xl border border-slate-200 bg-white px-3 pt-5 pb-4 dark:border-slate-800 dark:bg-[#16182c]"
      >
        <div className="grid grid-cols-3 gap-2 sm:gap-5">
          {([1, 2, 3] as const).map((pegId) => {
            const disks = current.pegs[pegId];
            const roleLabel =
              pegId === 1 ? 'Asal' : pegId === 2 ? 'Bantuan' : 'Tujuan';
            const isFrom = current.from === pegId;
            const isTo = current.to === pegId;
            return (
              <div key={pegId} className="flex flex-col items-center">
                <div className="relative flex h-44 sm:h-52 w-full flex-col-reverse items-center justify-start px-1 pb-2">
                  {/* Peg rod */}
                  <div
                    aria-hidden="true"
                    className={`absolute bottom-2 left-1/2 h-[82%] w-1.5 -translate-x-1/2 rounded-t ${
                      isTo
                        ? 'bg-[#2f80ed]'
                        : isFrom
                        ? 'bg-[#f59e42]'
                        : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  />
                  {/* Disks */}
                  {disks.map((diskSize) => {
                    const widthPct = 24 + (diskSize / Math.max(n, 1)) * 70;
                    const isActiveDisk = current.disk === diskSize;
                    return (
                      <div
                        key={diskSize}
                        style={{
                          width: `${widthPct}%`,
                          backgroundColor: DISK_COLORS[(diskSize - 1) % DISK_COLORS.length],
                        }}
                        className={`relative z-10 mb-0.5 flex items-center justify-center rounded text-[11px] font-mono font-semibold text-white transition-transform duration-150 ${
                          n >= 8 ? 'h-3.5 text-[10px]' : n >= 6 ? 'h-4' : 'h-5'
                        } ${isActiveDisk ? 'ring-2 ring-[#f59e42] ring-offset-1 dark:ring-offset-[#16182c]' : ''}`}
                      >
                        {diskSize}
                      </div>
                    );
                  })}
                </div>
                <div className="h-2 w-full rounded bg-slate-300 dark:bg-slate-700" />
                <div className="mt-2 text-center">
                  <div className="text-sm font-semibold text-[#1b1c32] dark:text-[#eef0fa]">
                    Baskom ({pegId})
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {roleLabel} · {disks.length} piring
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-4 rounded-lg bg-[#f3f4fa] px-4 py-3 text-[15px] text-[#1b1c32] dark:bg-[#101225] dark:text-[#e6e8f4]">
          <p className="font-medium">{current.action}</p>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{current.note}</p>
        </div>
      </div>

      <SimPlaybackBar
        playing={playing}
        step={step}
        totalSteps={trace.length}
        speedMs={speedMs}
        onTogglePlay={handleTogglePlay}
        onBack={() => {
          setPlaying(false);
          setStep((s) => Math.max(0, s - 1));
        }}
        onForward={() => {
          setPlaying(false);
          setStep((s) => Math.min(maxStep, s + 1));
        }}
        onReset={() => {
          setPlaying(false);
          setStep(0);
        }}
        onSeek={(s) => {
          setPlaying(false);
          setStep(s);
        }}
        onSpeedChange={setSpeedMs}
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <CodeBlock
          title="Pseudocode Menara Hanoi"
          code={HANOI_CODE}
          activeLine={current.line}
          compact
        />
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#16182c]">
          <h4 className="text-sm font-semibold text-[#1b1c32] dark:text-[#eef0fa]">
            Tumpukan Panggilan (Call Stack)
          </h4>
          {current.stack.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
              Kosong — seluruh panggilan rekursi sudah selesai.
            </p>
          ) : (
            <ul className="mt-3 space-y-1.5 font-mono text-xs">
              {[...current.stack].reverse().map((frame, i) => (
                <li
                  key={`${frame}-${i}`}
                  className={`rounded-lg px-3 py-1.5 ${
                    i === 0
                      ? 'bg-[#6d4aff]/14 font-semibold text-[#4c1d95] dark:bg-[#6d4aff]/28 dark:text-[#ddd6fe]'
                      : 'bg-slate-100 text-slate-700 dark:bg-slate-800/70 dark:text-slate-300'
                  }`}
                >
                  {frame}
                </li>
              ))}
            </ul>
          )}
          <div className="mt-4 border-t border-slate-200 pt-3 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
            Verifikasi koreksi UAS Soal 1: untuk <strong>n = 9</strong> piring, total pemindahan tepat{' '}
            <strong className="font-mono">2⁹ − 1 = 511</strong> (bukan 1023).
          </div>
        </div>
      </div>
    </div>
  );
}
