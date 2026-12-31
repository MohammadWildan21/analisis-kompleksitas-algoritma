import { useEffect, useMemo, useState } from 'react';
import {
  generateApacobaTrace,
  generateBinaryIterTrace,
  generateBinRecTrace,
  generateFactorialTrace,
  generateNestedLoopTrace,
  type SimpleTraceStep,
} from '../lib/akaEngine';
import { CodeBlock } from './CodeBlock';
import { SimPlaybackBar } from './SimControls';

type TraceMode = 'factorial' | 'apacoba' | 'bin-rec' | 'binary-iter' | 'nested-loop';

const CODE_BY_MODE: Record<TraceMode, { title: string; code: string; formulaLabel: (n: number) => string }> = {
  factorial: {
    title: 'fac(n) — Operasi dasar: perkalian (*)',
    code: `function fac(n)
  if n = 0 then
    return 1
  return fac(n - 1) * n`,
    formulaLabel: (n) => `C(n) = n = ${n}`,
  },
  apacoba: {
    title: 'apacoba(A[0..n−1]) — Operasi dasar: temp > A[n−1]',
    code: `function apacoba(A[0..n-1])
  if n == 1 then
    return A[0]
  else
    temp = apacoba(A[0..n-2])
    if temp > A[n-1] then
      return temp
    return A[n-1]`,
    formulaLabel: (n) => `T(n) = n − 1 = ${n - 1}`,
  },
  'bin-rec': {
    title: 'BinRec(n) — Operasi dasar: penjumlahan (+)',
    code: `function BinRec(n)
  if n = 1 then
    return 1
  return BinRec(floor(n / 2)) + 1`,
    formulaLabel: (n) => `A(n) = ⌊log₂ ${n}⌋ = ${Math.floor(Math.log2(n))}`,
  },
  'binary-iter': {
    title: 'Binary(n) iteratif — Operasi dasar: perbandingan n > 1',
    code: `function Binary(n)
  count ← 1
  while n > 1 do
    count ← count + 1
    n ← floor(n / 2)
  return count`,
    formulaLabel: (n) => `C(n) = ⌊log₂ ${n}⌋ + 1 = ${Math.floor(Math.log2(n)) + 1}`,
  },
  'nested-loop': {
    title: 'Unique(A[0..n−1]) worst case — A[i] = A[j]',
    code: `function Unique(A[0..n-1])
  for i ← 0 to n-2 do
    for j ← i+1 to n-1 do
      if A[i] = A[j] then
        return false
  return true`,
    formulaLabel: (n) => `C(n) = n(n−1)/2 = ${(n * (n - 1)) / 2}`,
  },
};

export function TraceSimulation({ mode }: { mode: TraceMode }) {
  const defaultN =
    mode === 'binary-iter' || mode === 'bin-rec'
      ? 16
      : mode === 'nested-loop'
      ? 5
      : mode === 'apacoba'
      ? 5
      : 4;
  const minN = mode === 'factorial' ? 0 : mode === 'nested-loop' ? 2 : 1;
  const maxN = mode === 'binary-iter' || mode === 'bin-rec' ? 128 : mode === 'nested-loop' ? 7 : 7;

  const [n, setN] = useState(defaultN);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(500);

  useEffect(() => {
    setN(defaultN);
    setStep(0);
    setPlaying(false);
  }, [mode, defaultN]);

  const sampleArray = useMemo(() => [4, 9, 2, 11, 5, 8, 3].slice(0, n), [n]);

  const trace: SimpleTraceStep[] = useMemo(() => {
    if (mode === 'factorial') return generateFactorialTrace(n);
    if (mode === 'apacoba') return generateApacobaTrace(sampleArray);
    if (mode === 'bin-rec') return generateBinRecTrace(n);
    if (mode === 'binary-iter') return generateBinaryIterTrace(n);
    return generateNestedLoopTrace(n);
  }, [mode, n, sampleArray]);

  const maxStep = trace.length - 1;
  const current = trace[Math.min(step, maxStep)];
  const meta = CODE_BY_MODE[mode];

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
    const timer = window.setTimeout(() => setStep((s) => Math.min(maxStep, s + 1)), speedMs);
    return () => window.clearTimeout(timer);
  }, [playing, step, maxStep, speedMs]);

  const lastOps = trace[maxStep].ops;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-[#16182c]">
        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor={`trace-n-${mode}`} className="text-sm font-semibold text-[#1b1c32] dark:text-[#eef0fa]">
            Nilai n:{' '}
            <span className="font-mono tabular-nums text-[#6d4aff] dark:text-[#a78bfa]">{n}</span>
          </label>
          <input
            id={`trace-n-${mode}`}
            type="range"
            min={minN}
            max={maxN}
            value={n}
            onChange={(e) => setN(Number(e.target.value))}
            className="w-40 accent-[#6d4aff] cursor-pointer"
          />
          {mode === 'apacoba' && (
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
              A = [{sampleArray.join(', ')}]
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-4 text-sm tabular-nums">
          <span className="text-slate-600 dark:text-slate-400">
            Operasi: <strong className="font-mono text-[#1b1c32] dark:text-white">{current.ops}</strong> / {lastOps}
          </span>
          <span className="text-slate-600 dark:text-slate-400">
            Rumus: <strong className="font-mono text-[#2f80ed] dark:text-[#60a5fa]">{meta.formulaLabel(n)}</strong>
          </span>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#16182c]">
        <p className="text-[15px] font-medium text-[#1b1c32] dark:text-[#eef0fa]">
          {current.description}
        </p>
        <div className="mt-3 flex flex-wrap gap-3 text-xs font-mono">
          {Object.entries(current.vars).map(([k, v]) => (
            <div
              key={k}
              className="rounded-lg bg-[#f3f4fa] px-3 py-1.5 text-[#1b1c32] dark:bg-[#101225] dark:text-slate-200 tabular-nums"
            >
              <span className="text-slate-500 dark:text-slate-400">{k} = </span>
              <span className="font-semibold">{String(v)}</span>
            </div>
          ))}
        </div>
      </div>

      <SimPlaybackBar
        playing={playing}
        step={step}
        totalSteps={trace.length}
        speedMs={speedMs}
        onTogglePlay={() => {
          if (step >= maxStep) {
            setStep(0);
            setPlaying(true);
          } else {
            setPlaying((p) => !p);
          }
        }}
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
        <CodeBlock title={meta.title} code={meta.code} activeLine={current.line} compact />
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#16182c]">
          <h4 className="text-sm font-semibold text-[#1b1c32] dark:text-[#eef0fa]">
            {mode === 'binary-iter' ? 'Status Loop' : mode === 'nested-loop' ? 'Loop Aktif' : 'Tumpukan Panggilan (Call Stack)'}
          </h4>
          {current.stack.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
              {mode === 'binary-iter'
                ? 'Loop tunggal — tidak memakai tumpukan rekursi.'
                : 'Kosong — menunggu mulai atau sudah selesai.'}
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
        </div>
      </div>
    </div>
  );
}
