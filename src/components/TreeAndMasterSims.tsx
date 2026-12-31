import { useEffect, useMemo, useState } from 'react';
import {
  buildRecursionTree,
  classifyMasterTheorem,
  type RecTreeNode,
} from '../lib/akaEngine';
import { CodeBlock } from './CodeBlock';
import { SimPlaybackBar } from './SimControls';

interface LayoutNode {
  node: RecTreeNode;
  x: number;
  y: number;
  parentX?: number;
  parentY?: number;
}

function layoutTree(root: RecTreeNode): { nodes: LayoutNode[]; width: number; height: number } {
  const nodes: LayoutNode[] = [];
  let leafCounter = 0;

  function countLeaves(n: RecTreeNode): number {
    if (n.children.length === 0) return 1;
    return n.children.reduce((acc, c) => acc + countLeaves(c), 0);
  }

  const totalLeaves = countLeaves(root);
  const gapX = Math.max(46, Math.min(78, 720 / Math.max(totalLeaves, 1)));
  const gapY = 64;
  let maxDepth = 0;

  function place(node: RecTreeNode, px?: number, py?: number): number {
    maxDepth = Math.max(maxDepth, node.depth);
    let x: number;
    const y = 36 + node.depth * gapY;
    if (node.children.length === 0) {
      x = 36 + leafCounter * gapX;
      leafCounter += 1;
    } else {
      const childXs = node.children.map((c) => place(c));
      x = childXs.reduce((a, b) => a + b, 0) / childXs.length;
    }
    nodes.push({ node, x, y, parentX: px, parentY: py });
    return x;
  }

  place(root);
  // Assign parent coordinates cleanly
  const coordMap = new Map<string, { x: number; y: number }>();
  for (const ln of nodes) coordMap.set(ln.node.id, { x: ln.x, y: ln.y });
  const parentMap = new Map<string, { x: number; y: number }>();
  function link(node: RecTreeNode) {
    const p = coordMap.get(node.id)!;
    for (const c of node.children) {
      parentMap.set(c.id, p);
      link(c);
    }
  }
  link(root);
  for (const ln of nodes) {
    const p = parentMap.get(ln.node.id);
    if (p) {
      ln.parentX = p.x;
      ln.parentY = p.y;
    }
  }

  return {
    nodes,
    width: Math.max(320, 72 + (totalLeaves - 1) * gapX),
    height: Math.max(180, 82 + maxDepth * gapY),
  };
}

export function RecursionTreeSimulation() {
  const [mode, setMode] = useState<'n-minus-1' | 'n-div-2'>('n-minus-1');
  const [n, setN] = useState(3);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(500);

  const safeN = mode === 'n-minus-1' ? Math.min(5, Math.max(1, n)) : Math.min(16, Math.max(1, n));

  const built = useMemo(() => buildRecursionTree(mode, safeN), [mode, safeN]);
  const layout = useMemo(() => layoutTree(built.root), [built.root]);
  const maxStep = built.steps.length - 1;
  const current = built.steps[Math.min(step, maxStep)];

  useEffect(() => {
    setStep(0);
    setPlaying(false);
  }, [mode, safeN]);

  useEffect(() => {
    if (!playing) return;
    if (step >= maxStep) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => setStep((s) => Math.min(maxStep, s + 1)), speedMs);
    return () => window.clearTimeout(timer);
  }, [playing, step, maxStep, speedMs]);

  const code =
    mode === 'n-minus-1'
      ? `function G(n) // T(n) = 2T(n-1) + 1
  if n <= 1 then
    return 1
  return G(n-1) + G(n-1)
  // selesai`
      : `function F(n) // T(n) = 2T(n/2) + 1
  if n <= 1 then
    return 1
  return F(floor(n/2)) + F(floor(n/2))
  // selesai`;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-[#16182c]">
        <div className="flex items-center gap-1 rounded-lg bg-[#f3f4fa] p-1 dark:bg-[#101225]">
          <button
            type="button"
            onClick={() => {
              setMode('n-minus-1');
              setN(3);
            }}
            className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap cursor-pointer ${
              mode === 'n-minus-1'
                ? 'bg-white text-[#1b1c32] shadow-sm dark:bg-[#1f223d] dark:text-white'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Pohon n − 1 (Eksponensial)
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('n-div-2');
              setN(8);
            }}
            className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap cursor-pointer ${
              mode === 'n-div-2'
                ? 'bg-white text-[#1b1c32] shadow-sm dark:bg-[#1f223d] dark:text-white'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Pohon n / 2 (Divide & Conquer)
          </button>
        </div>

        <div className="flex items-center gap-3">
          <label htmlFor="tree-n" className="text-sm font-semibold text-[#1b1c32] dark:text-[#eef0fa]">
            n = <span className="font-mono text-[#6d4aff] dark:text-[#a78bfa]">{safeN}</span>
          </label>
          <input
            id="tree-n"
            type="range"
            min={1}
            max={mode === 'n-minus-1' ? 5 : 16}
            value={safeN}
            onChange={(e) => setN(Number(e.target.value))}
            className="w-32 accent-[#6d4aff] cursor-pointer"
          />
          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Total: {built.totalNodes} panggilan · {current.ops}/{built.totalOps} op
          </span>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-[#16182c]">
        <svg
          viewBox={`0 0 ${layout.width} ${layout.height}`}
          className="mx-auto block h-auto max-h-[340px] w-auto min-w-[300px] max-w-full"
          role="img"
          aria-label={`Pohon rekursi ${mode} untuk n = ${safeN}`}
        >
          {layout.nodes.map((ln) =>
            ln.parentX !== undefined && ln.parentY !== undefined ? (
              <line
                key={`e-${ln.node.id}`}
                x1={ln.parentX}
                y1={ln.parentY}
                x2={ln.x}
                y2={ln.y}
                stroke="currentColor"
                strokeWidth={current.visitedIds.includes(ln.node.id) ? 2 : 1.5}
                className={
                  current.visitedIds.includes(ln.node.id)
                    ? 'text-[#6d4aff] dark:text-[#a78bfa]'
                    : 'text-slate-300 dark:text-slate-600'
                }
              />
            ) : null
          )}
          {layout.nodes.map((ln) => {
            const isActive = current.activeNodeId === ln.node.id;
            const isDone = current.completedIds.includes(ln.node.id);
            const isVisited = current.visitedIds.includes(ln.node.id);
            const hasColor = isActive || isDone || isVisited;
            return (
              <g key={ln.node.id}>
                <circle
                  cx={ln.x}
                  cy={ln.y}
                  r={18}
                  fill={
                    isActive
                      ? '#f59e42'
                      : isDone
                      ? '#2f80ed'
                      : isVisited
                      ? '#6d4aff'
                      : undefined
                  }
                  className={hasColor ? '' : 'fill-slate-200 dark:fill-slate-700'}
                />
                <text
                  x={ln.x}
                  y={ln.y + 4}
                  textAnchor="middle"
                  fontSize="11"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight={600}
                  fill={hasColor ? '#ffffff' : undefined}
                  className={hasColor ? '' : 'fill-slate-700 dark:fill-slate-100'}
                >
                  {ln.node.label}
                </text>
              </g>
            );
          })}
        </svg>
        <p className="mt-2 px-1 text-center text-xs text-slate-500 dark:text-slate-400">
          Kuning = sedang aktif · Ungu = menunggu anak (turun) · Biru = selesai (naik) · Abu = belum dipanggil
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-[15px] text-[#1b1c32] dark:border-slate-800 dark:bg-[#16182c] dark:text-[#eef0fa]">
        {current.description}
      </div>

      <SimPlaybackBar
        playing={playing}
        step={step}
        totalSteps={built.steps.length}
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
        <CodeBlock title="Pseudocode Pohon Rekursi" code={code} activeLine={current.activeLine} compact />
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#16182c]">
          <h4 className="text-sm font-semibold text-[#1b1c32] dark:text-[#eef0fa]">
            Call Stack Aktif
          </h4>
          {current.stack.length === 0 ? (
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Kosong.</p>
          ) : (
            <ul className="mt-2 space-y-1 font-mono text-xs">
              {[...current.stack].reverse().map((s, idx) => (
                <li
                  key={`${s}-${idx}`}
                  className={`rounded-md px-2.5 py-1.5 ${
                    idx === 0
                      ? 'bg-[#6d4aff]/14 font-semibold text-[#4c1d95] dark:bg-[#6d4aff]/28 dark:text-[#ddd6fe]'
                      : 'bg-slate-100 text-slate-700 dark:bg-slate-800/70 dark:text-slate-300'
                  }`}
                >
                  {s}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

export function GrowthChartSimulation() {
  const [maxN, setMaxN] = useState(12);
  const [logScale, setLogScale] = useState(true);

  const series = useMemo(
    () => [
      { id: 'log', label: 'log₂ n', color: '#059669', fn: (x: number) => Math.max(0.2, Math.log2(x)) },
      { id: 'n', label: 'n', color: '#2f80ed', fn: (x: number) => x },
      { id: 'nlog', label: 'n log₂ n', color: '#6d4aff', fn: (x: number) => x * Math.log2(x) },
      { id: 'n2', label: 'n²', color: '#f59e42', fn: (x: number) => x * x },
      { id: '2n', label: '2ⁿ', color: '#dc2626', fn: (x: number) => Math.pow(2, x) },
    ],
    []
  );

  const width = 680;
  const height = 290;
  const padL = 58;
  const padR = 24;
  const padT = 20;
  const padB = 42;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const transform = (v: number) => (logScale ? Math.log10(Math.max(1, v)) : v);
  const maxVal = series.reduce((m, s) => Math.max(m, s.fn(maxN)), 1);
  const yMax = Math.max(1, transform(maxVal));

  const xPos = (x: number) => padL + ((x - 1) / Math.max(1, maxN - 1)) * plotW;
  const yPos = (y: number) => padT + plotH - (transform(y) / yMax) * plotH;

  const xs = Array.from({ length: maxN }, (_, i) => i + 1);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-[#16182c]">
        <div className="flex items-center gap-3">
          <label htmlFor="growth-n" className="text-sm font-semibold text-[#1b1c32] dark:text-[#eef0fa]">
            Batas n: <span className="font-mono text-[#6d4aff] dark:text-[#a78bfa]">{maxN}</span>
          </label>
          <input
            id="growth-n"
            type="range"
            min={4}
            max={20}
            value={maxN}
            onChange={(e) => setMaxN(Number(e.target.value))}
            className="w-36 accent-[#6d4aff] cursor-pointer"
          />
        </div>
        <button
          type="button"
          onClick={() => setLogScale((v) => !v)}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-[#1b1c32] hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
        >
          Skala Y: {logScale ? 'Logaritmik (semua terlihat)' : 'Linier (nyata)'}
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-[#16182c]">
        <svg viewBox={`0 0 ${width} ${height}`} className="mx-auto block h-auto w-full min-w-[320px]">
          {[0, 0.25, 0.5, 0.75, 1].map((t) => {
            const y = padT + plotH - t * plotH;
            const rawVal = logScale ? Math.pow(10, t * yMax) : t * yMax;
            return (
              <g key={t}>
                <line
                  x1={padL}
                  y1={y}
                  x2={width - padR}
                  y2={y}
                  stroke="currentColor"
                  className="text-slate-200 dark:text-slate-800"
                />
                <text
                  x={padL - 8}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                  fill="#64748b"
                >
                  {rawVal >= 1000 ? `${(rawVal / 1000).toFixed(rawVal >= 10000 ? 0 : 1)}k` : Math.round(rawVal)}
                </text>
              </g>
            );
          })}
          {xs.filter((x) => x === 1 || x === maxN || x % Math.max(1, Math.floor(maxN / 6)) === 0).map((x) => (
            <text
              key={x}
              x={xPos(x)}
              y={height - 18}
              textAnchor="middle"
              fontSize="10"
              fontFamily="JetBrains Mono, monospace"
              fill="#64748b"
            >
              {x}
            </text>
          ))}
          {series.map((s) => {
            const d = xs
              .map((x, idx) => `${idx === 0 ? 'M' : 'L'} ${xPos(x).toFixed(1)} ${yPos(s.fn(x)).toFixed(1)}`)
              .join(' ');
            return (
              <path
                key={s.id}
                d={d}
                fill="none"
                stroke={s.color}
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            );
          })}
          <text
            x={padL + plotW / 2}
            y={height - 3}
            textAnchor="middle"
            fontSize="11"
            fill="#64748b"
          >
            Ukuran input n
          </text>
        </svg>

        <div className="mt-3 flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs tabular-nums">
          {series.map((s) => (
            <span key={s.id} className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
              <span
                aria-hidden="true"
                className="inline-block h-2.5 w-4 rounded-sm"
                style={{ backgroundColor: s.color }}
              />
              <span className="font-mono font-semibold">{s.label}</span>
              <span className="text-slate-500 dark:text-slate-400">
                ({maxN}: {s.fn(maxN) >= 1000 ? Math.round(s.fn(maxN)).toLocaleString('id-ID') : s.fn(maxN).toFixed(1)})
              </span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export function MasterTheoremSimulation() {
  const [a, setA] = useState(9);
  const [b, setB] = useState(3);
  const [d, setD] = useState(1);

  const res = classifyMasterTheorem(a, b, d);

  const presets = [
    { label: 'UAS 4: 9T(n/3)+n', a: 9, b: 3, d: 1 },
    { label: 'UAS 5: 2T(n/2)+1', a: 2, b: 2, d: 0 },
    { label: 'Merge Sort: 2T(n/2)+n', a: 2, b: 2, d: 1 },
    { label: 'Lat 6.3: 10T(n/5)+n²', a: 10, b: 5, d: 2 },
  ];

  const levels = [0, 1, 2, 3];
  const nRef = Math.pow(b, 3);
  const levelWork = levels.map((j) => Math.pow(a, j) * Math.pow(nRef / Math.pow(b, j), d));
  const maxWork = Math.max(...levelWork, 1);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {presets.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => {
              setA(p.a);
              setB(p.b);
              setD(p.d);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-[#1b1c32] hover:bg-slate-100 dark:border-slate-700 dark:bg-[#16182c] dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#16182c]">
        <div>
          <label htmlFor="m-a" className="block text-sm font-semibold text-[#1b1c32] dark:text-[#eef0fa]">
            a (panggilan) = <span className="font-mono text-[#6d4aff] dark:text-[#a78bfa]">{a}</span>
          </label>
          <input id="m-a" type="range" min={1} max={16} value={a} onChange={(e) => setA(Number(e.target.value))} className="mt-2 w-full accent-[#6d4aff] cursor-pointer" />
        </div>
        <div>
          <label htmlFor="m-b" className="block text-sm font-semibold text-[#1b1c32] dark:text-[#eef0fa]">
            b (pembagi) = <span className="font-mono text-[#2f80ed] dark:text-[#60a5fa]">{b}</span>
          </label>
          <input id="m-b" type="range" min={2} max={6} value={b} onChange={(e) => setB(Number(e.target.value))} className="mt-2 w-full accent-[#2f80ed] cursor-pointer" />
        </div>
        <div>
          <label htmlFor="m-d" className="block text-sm font-semibold text-[#1b1c32] dark:text-[#eef0fa]">
            d (pangkat luar) = <span className="font-mono text-[#f59e42]">{d}</span>
          </label>
          <input id="m-d" type="range" min={0} max={3} step={1} value={d} onChange={(e) => setD(Number(e.target.value))} className="mt-2 w-full accent-[#f59e42] cursor-pointer" />
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#16182c]">
        <div className="font-math text-xl text-[#1b1c32] dark:text-white">
          T(n) = {a}T(n/{b}) + Θ({d === 0 ? '1' : d === 1 ? 'n' : `n^${d}`})
        </div>
        <div className="mt-3 flex flex-wrap items-baseline gap-x-6 gap-y-2 text-sm tabular-nums">
          <span>
            Pembanding: <strong className="font-mono">a = {a}</strong>{' '}
            <strong className="font-mono text-[#f59e42]">{res.comparison}</strong>{' '}
            <strong className="font-mono">b^d = {b}^{d} = {res.bPowD}</strong>
          </span>
          <span>
            Kasus <strong>{res.kasus}</strong> → Hasil:{' '}
            <strong className="font-mono text-base text-[#6d4aff] dark:text-[#a78bfa]">
              {res.complexity}
            </strong>
          </span>
        </div>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{res.explanation}</p>

        <div className="mt-5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Sebaran beban kerja per level (contoh n = {nRef}):
          </div>
          <div className="mt-2.5 space-y-2">
            {levels.map((j) => {
              const w = levelWork[j];
              const pct = Math.max(4, Math.round((w / maxWork) * 100));
              return (
                <div key={j} className="flex items-center gap-3 text-xs font-mono tabular-nums">
                  <span className="w-16 shrink-0 text-slate-500 dark:text-slate-400">Level {j}</span>
                  <div className="h-3.5 flex-1 overflow-hidden rounded bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded aka-gradient"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-20 text-right text-[#1b1c32] dark:text-slate-200">
                    {w.toLocaleString('id-ID')}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
