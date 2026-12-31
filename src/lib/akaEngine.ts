// Pure mathematical verification & step-by-step simulation engine for AKA Lab

export interface HanoiPegs {
  1: number[];
  2: number[];
  3: number[];
}

export interface HanoiStep {
  step: number;
  line: number;
  action: string;
  disk: number | null;
  from: 1 | 2 | 3 | null;
  to: 1 | 2 | 3 | null;
  pegs: HanoiPegs;
  stack: string[];
  ops: number;
  phase: 'turun' | 'pindah' | 'naik' | 'mulai' | 'selesai';
  note: string;
}

export interface SimpleTraceStep {
  step: number;
  line: number;
  description: string;
  stack: string[];
  ops: number;
  vars: Record<string, string | number>;
  phase: 'mulai' | 'turun' | 'basis' | 'hitung' | 'naik' | 'selesai';
}

export interface RecTreeNode {
  id: string;
  label: string;
  n: number;
  depth: number;
  opsHere: number;
  children: RecTreeNode[];
  orderEnter: number;
  orderExit: number;
}

export interface RecTreeTraceStep {
  step: number;
  activeNodeId: string;
  activeLine: number;
  stack: string[];
  ops: number;
  visitedIds: string[];
  completedIds: string[];
  description: string;
}

export interface MasterResult {
  a: number;
  b: number;
  d: number;
  bPowD: number;
  logBA: number;
  kasus: 1 | 2 | 3;
  comparison: '<' | '=' | '>';
  complexity: string;
  explanation: string;
}

// ---------- Exact Recurrence Evaluators (Verified Programmatically) ----------

export function evalHanoi(n: number): number {
  if (n <= 1) return 1;
  return 2 * evalHanoi(n - 1) + 1;
}

export function formulaHanoi(n: number): number {
  return Math.pow(2, n) - 1;
}

export function evalApacobaOps(n: number): number {
  if (n <= 1) return 0;
  return evalApacobaOps(n - 1) + 1;
}

export function evalCobaOps(n: number): number {
  if (n < 1) return 0;
  return 3 * evalCobaOps(n - 1) + 2;
}

export function formulaCobaOps(n: number): number {
  return Math.pow(3, n) - 1;
}

export function evalUASSoal4(n: number): number {
  if (n < 3) return 0;
  return 9 * evalUASSoal4(n / 3) + n;
}

export function formulaUASSoal4(n: number): number {
  return 0.5 * n * n - 0.5 * n;
}

export function evalFindExtremeOps(N: number): number {
  if (N <= 1) return 0;
  const left = Math.floor(N / 2);
  const right = N - left;
  return evalFindExtremeOps(left) + evalFindExtremeOps(right) + 1;
}

export function evalLatihan3_03a(n: number): number {
  if (n <= 1) return 0;
  return 2 * evalLatihan3_03a(n / 2) + n - 1;
}

export function formulaLatihan3_03a(n: number): number {
  return n * Math.log2(n) - n + 1;
}

export function evalBinRecOps(n: number): number {
  if (n <= 1) return 0;
  return evalBinRecOps(Math.floor(n / 2)) + 1;
}

export function formulaBinRecOps(n: number): number {
  return Math.floor(Math.log2(n));
}

export function evalBinaryIterativeComparisons(n: number): number {
  let count = 0;
  let curr = n;
  while (true) {
    count += 1; // checking n > 1
    if (curr > 1) {
      curr = Math.floor(curr / 2);
    } else {
      break;
    }
  }
  return count;
}

export function evalUniqueWorstOps(n: number): number {
  let ops = 0;
  for (let i = 0; i <= n - 2; i++) {
    for (let j = i + 1; j <= n - 1; j++) {
      ops += 1;
    }
  }
  return ops;
}

export function evalUniqueAvgFormula(n: number): number {
  // Exact: (1/4)(n^2 - n + 2) for n >= 2
  return 0.25 * (n * n - n + 2);
}

export function evalLatihan1_7(n: number): number {
  let s = 0;
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= n; j++) {
      s += i * j;
    }
  }
  return s;
}

export function evalLatihan2_4(n: number): number {
  let s = 0;
  for (let i = 0; i <= n - 1; i++) {
    for (let j = 0; j <= i - 1; j++) {
      s += i + j;
    }
  }
  return s;
}

export function formulaLatihan2_4(n: number): number {
  // Exact: n(n-1)^2 / 2
  return (n * (n - 1) * (n - 1)) / 2 || 0;
}

export function evalLatihan5_1(n: number): number {
  if (n === 0) return 0;
  if (n === 1) return 1;
  return 5 * evalLatihan5_1(n - 1) - 6 * evalLatihan5_1(n - 2) + Math.pow(5, n);
}

export function formulaLatihan5_1(n: number): number {
  // Verified: t_n = (25/6)*5^n - (23/2)*3^n + (22/3)*2^n
  return (25 / 6) * Math.pow(5, n) - 11.5 * Math.pow(3, n) + (22 / 3) * Math.pow(2, n);
}

export function evalLatihan5_2(n: number): number {
  if (n === 0) return 0;
  return evalLatihan5_2(n - 1) + (n - 1);
}

export function evalLatihan5_3(n: number): number {
  if (n === 0) return 0;
  return 2 * evalLatihan5_3(n - 1) + n * Math.pow(2, n);
}

export function formulaLatihan5_3(n: number): number {
  // t_n = (n(n+1)/2) * 2^n
  return ((n * (n + 1)) / 2) * Math.pow(2, n);
}

export function evalLatihan6_2(n: number): number {
  if (n <= 1) return 0;
  return 2 * evalLatihan6_2(n / 3) + Math.log(n) / Math.log(3);
}

export function formulaLatihan6_2(n: number): number {
  // n = 3^k -> t_k - 2t_{k-1} = k, t_0 = 0 -> t_k = 2*2^k - k - 2
  const k = Math.log(n) / Math.log(3);
  return 2 * Math.pow(2, k) - k - 2;
}

export function evalLatihan6_3(n: number): number {
  if (n <= 1) return 0;
  return 10 * evalLatihan6_3(n / 5) + n * n;
}

export function formulaLatihan6_3(n: number): number {
  // t_k - 10t_{k-1} = 25^k, t_0 = 0 -> (5/3)(25^k - 10^k) = (5/3)(n^2 - n^(log_5 10))
  const k = Math.log(n) / Math.log(5);
  return (5 / 3) * (Math.pow(25, k) - Math.pow(10, k));
}

export function evalPower2Loop(n: number): number {
  let count = 0;
  for (let i = 1; i < n; i = i * 2) {
    count += 1;
  }
  return count;
}

export function evalStep2Loop(n: number): number {
  let count = 0;
  for (let i = 1; i < n; i = i + 2) {
    count += 1;
  }
  return count;
}

export function evalNestedStep2Loop(n: number): number {
  let count = 0;
  for (let i = 1; i < n; i = i + 2) {
    for (let j = 1; j < i; j++) {
      count += 1;
    }
  }
  return count;
}

export function classifyMasterTheorem(a: number, b: number, d: number): MasterResult {
  const bPowD = Math.pow(b, d);
  const logBA = Math.log(a) / Math.log(b);
  const eps = 1e-9;

  const formatNum = (val: number) => {
    if (Math.abs(val - Math.round(val)) < 1e-6) return String(Math.round(val));
    return val.toFixed(2);
  };

  const nPowD = d === 0 ? '1' : d === 1 ? 'n' : `n^${formatNum(d)}`;
  const nPowLog =
    Math.abs(logBA) < 1e-6
      ? '1'
      : Math.abs(logBA - 1) < 1e-6
      ? 'n'
      : `n^${formatNum(logBA)}`;

  if (a < bPowD - eps) {
    return {
      a,
      b,
      d,
      bPowD,
      logBA,
      kasus: 1,
      comparison: '<',
      complexity: `Θ(${nPowD})`,
      explanation: `Karena a (${a}) < b^d (${formatNum(bPowD)}), kerja di akar mendominasi sehingga kompleksitas mengikuti pekerjaan luar Θ(${nPowD}).`,
    };
  }
  if (Math.abs(a - bPowD) <= eps) {
    const comp = d === 0 ? 'Θ(log n)' : `Θ(${nPowD} log n)`;
    return {
      a,
      b,
      d,
      bPowD,
      logBA,
      kasus: 2,
      comparison: '=',
      complexity: comp,
      explanation: `Karena a (${a}) = b^d (${formatNum(bPowD)}), kerja tiap level sama besar. Total dikali tinggi pohon log_${b} n sehingga hasilnya ${comp}.`,
    };
  }
  return {
    a,
    b,
    d,
    bPowD,
    logBA,
    kasus: 3,
    comparison: '>',
    complexity: `Θ(${nPowLog})`,
    explanation: `Karena a (${a}) > b^d (${formatNum(bPowD)}), jumlah daun mendominasi sehingga hasilnya Θ(n^(log_${b} ${a})) ≈ Θ(${nPowLog}).`,
  };
}

// ---------- Tower of Hanoi Simulation ----------

function clonePegs(pegs: HanoiPegs): HanoiPegs {
  return {
    1: [...pegs[1]],
    2: [...pegs[2]],
    3: [...pegs[3]],
  };
}

export function generateHanoiTrace(diskCount: number): HanoiStep[] {
  const n = Math.max(1, Math.min(9, Math.floor(diskCount)));
  const pegs: HanoiPegs = {
    1: Array.from({ length: n }, (_, idx) => n - idx),
    2: [],
    3: [],
  };
  const steps: HanoiStep[] = [];
  const stack: string[] = [];
  let ops = 0;

  steps.push({
    step: 0,
    line: 1,
    action: `Kondisi awal: ${n} piring tersusun rapi di baskom (1)`,
    disk: null,
    from: null,
    to: null,
    pegs: clonePegs(pegs),
    stack: [`Move(${n}, 1, 2, 3)`],
    ops: 0,
    phase: 'mulai',
    note: `Tujuan: pindahkan ${n} piring dari baskom (1) ke baskom (3) dengan bantuan baskom (2). Piring lebih besar tidak boleh di atas piring lebih kecil.`,
  });

  function move(k: number, first: 1 | 2 | 3, temp: 1 | 2 | 3, last: 1 | 2 | 3) {
    const label = `Move(${k}, ${first}, ${temp}, ${last})`;
    stack.push(label);

    if (k === 1) {
      const disk = pegs[first].pop()!;
      pegs[last].push(disk);
      ops += 1;
      steps.push({
        step: steps.length,
        line: 3,
        action: `Pindahkan piring #${disk} dari baskom (${first}) ke baskom (${last})`,
        disk,
        from: first,
        to: last,
        pegs: clonePegs(pegs),
        stack: [...stack],
        ops,
        phase: 'pindah',
        note: `Kasus basis (k = 1): langsung pindahkan 1 piring paling atas dari (${first}) ke (${last}).`,
      });
    } else {
      move(k - 1, first, last, temp);

      const disk = pegs[first].pop()!;
      pegs[last].push(disk);
      ops += 1;
      const isMainLargest = k === n;
      steps.push({
        step: steps.length,
        line: 6,
        action: `Pindahkan piring #${disk} dari baskom (${first}) ke baskom (${last})`,
        disk,
        from: first,
        to: last,
        pegs: clonePegs(pegs),
        stack: [...stack],
        ops,
        phase: 'pindah',
        note: isMainLargest
          ? `Perhatikan! Di baskom (1) sekarang tersisa satu piring terbesar (#${n}). Piring #${n} langsung dipindah ke baskom (3), dengan baskom (2) menampung ${n - 1} piring di atasnya.`
          : `Setelah ${k - 1} piring di atasnya menepi ke baskom bantuan (${temp}), piring #${disk} dipindah dari (${first}) ke (${last}).`,
      });

      move(k - 1, temp, first, last);
    }

    stack.pop();
  }

  move(n, 1, 2, 3);

  steps.push({
    step: steps.length,
    line: 7,
    action: `Selesai! Semua ${n} piring sudah di baskom (3)`,
    disk: null,
    from: null,
    to: null,
    pegs: clonePegs(pegs),
    stack: [],
    ops,
    phase: 'selesai',
    note: `Total pemindahan = ${ops}. Cocok persis dengan rumus 2^${n} - 1 = ${formulaHanoi(n)}.`,
  });

  return steps;
}

// Fast direct move array for large Hanoi (n=9 has 511 moves, still tiny for JS!)
export function countHanoiMoves(n: number): number {
  return Math.pow(2, Math.max(1, Math.min(9, n))) - 1;
}

// ---------- Factorial Simulation ----------

export function generateFactorialTrace(nInput: number): SimpleTraceStep[] {
  const n = Math.max(0, Math.min(8, Math.floor(nInput)));
  const steps: SimpleTraceStep[] = [];
  const stack: string[] = [];
  let ops = 0;

  steps.push({
    step: 0,
    line: 1,
    description: `Mulai memanggil fac(${n}). Kita hitung banyaknya operasi perkalian (*).`,
    stack: [],
    ops: 0,
    vars: { n, hasil: '-' },
    phase: 'mulai',
  });

  function fac(k: number): number {
    stack.push(`fac(${k})`);
    steps.push({
      step: steps.length,
      line: 2,
      description: `Turun ke fac(${k}): cek apakah k = 0? (${k === 0 ? 'Ya, basis!' : 'Tidak, lanjut rekursi.'})`,
      stack: [...stack],
      ops,
      vars: { k, operasi: ops },
      phase: k === 0 ? 'basis' : 'turun',
    });

    if (k === 0) {
      stack.pop();
      steps.push({
        step: steps.length,
        line: 3,
        description: `Basis tercapai: fac(0) mengembalikan 1. Tidak ada perkalian dilakukan.`,
        stack: [...stack],
        ops,
        vars: { k: 0, kembali: 1 },
        phase: 'naik',
      });
      return 1;
    }

    const sub = fac(k - 1);
    const res = sub * k;
    ops += 1;
    steps.push({
      step: steps.length,
      line: 4,
      description: `Naik di fac(${k}): hitung ${sub} * ${k} = ${res}. Perkalian ke-${ops}.`,
      stack: [...stack],
      ops,
      vars: { k, sub, hasil: res },
      phase: 'hitung',
    });
    stack.pop();
    return res;
  }

  const finalVal = fac(n);
  steps.push({
    step: steps.length,
    line: 4,
    description: `Selesai! fac(${n}) = ${finalVal}. Total perkalian = ${ops} (rumus: C(n) = n = ${n}).`,
    stack: [],
    ops,
    vars: { n, hasil: finalVal, totalPerkalian: ops },
    phase: 'selesai',
  });

  return steps;
}

// ---------- Apacoba (Recursive Max) Simulation ----------

export function generateApacobaTrace(arr: number[]): SimpleTraceStep[] {
  const safeArr = arr.slice(0, 8);
  const n = safeArr.length;
  const steps: SimpleTraceStep[] = [];
  const stack: string[] = [];
  let ops = 0;

  steps.push({
    step: 0,
    line: 1,
    description: `Mulai apacoba([${safeArr.join(', ')}]) dengan ukuran n = ${n}.`,
    stack: [],
    ops: 0,
    vars: { n, array: `[${safeArr.join(',')}]` },
    phase: 'mulai',
  });

  function apacoba(size: number): number {
    stack.push(`apacoba(n=${size})`);
    steps.push({
      step: steps.length,
      line: 2,
      description: `Turun ke apacoba(A[0..${size - 1}]): cek apakah n == 1?`,
      stack: [...stack],
      ops,
      vars: { n: size, terakhir: safeArr[size - 1] },
      phase: size === 1 ? 'basis' : 'turun',
    });

    if (size === 1) {
      const val = safeArr[0];
      stack.pop();
      steps.push({
        step: steps.length,
        line: 3,
        description: `Basis tercapai! Array hanya 1 elemen, kembalikan A[0] = ${val}. (0 perbandingan).`,
        stack: [...stack],
        ops,
        vars: { n: 1, kembali: val },
        phase: 'naik',
      });
      return val;
    }

    const temp = apacoba(size - 1);
    const tail = safeArr[size - 1];
    ops += 1;
    const picked = temp > tail ? temp : tail;
    steps.push({
      step: steps.length,
      line: 6,
      description: `Naik di n=${size}: bandingkan temp (${temp}) > A[${size - 1}] (${tail})? ${temp > tail ? 'Ya' : 'Tidak'}, pilih ${picked}.`,
      stack: [...stack],
      ops,
      vars: { n: size, temp, [`A[${size - 1}]`]: tail, pilih: picked },
      phase: 'hitung',
    });
    stack.pop();
    return picked;
  }

  const maxVal = apacoba(n);
  steps.push({
    step: steps.length,
    line: 8,
    description: `Selesai! Nilai maksimum = ${maxVal}. Total perbandingan = ${ops} (rumus: n - 1 = ${n - 1}).`,
    stack: [],
    ops,
    vars: { n, max: maxVal, totalPerbandingan: ops },
    phase: 'selesai',
  });

  return steps;
}

// ---------- Binary Length (Iterative & Recursive) Simulation ----------

export function generateBinRecTrace(nInput: number): SimpleTraceStep[] {
  const n = Math.max(1, Math.min(256, Math.floor(nInput)));
  const steps: SimpleTraceStep[] = [];
  const stack: string[] = [];
  let ops = 0;

  steps.push({
    step: 0,
    line: 1,
    description: `Mulai BinRec(${n}). Biner dari ${n} adalah ${n.toString(2)} (${n.toString(2).length} digit).`,
    stack: [],
    ops: 0,
    vars: { n, biner: n.toString(2) },
    phase: 'mulai',
  });

  function binRec(k: number): number {
    stack.push(`BinRec(${k})`);
    steps.push({
      step: steps.length,
      line: 2,
      description: `Turun ke BinRec(${k}): apakah k == 1?`,
      stack: [...stack],
      ops,
      vars: { k, biner: k.toString(2) },
      phase: k === 1 ? 'basis' : 'turun',
    });

    if (k === 1) {
      stack.pop();
      steps.push({
        step: steps.length,
        line: 3,
        description: `Basis tercapai! BinRec(1) = 1. (0 penjumlahan).`,
        stack: [...stack],
        ops,
        vars: { k: 1, kembali: 1 },
        phase: 'naik',
      });
      return 1;
    }

    const nextK = Math.floor(k / 2);
    const sub = binRec(nextK);
    ops += 1;
    const res = sub + 1;
    steps.push({
      step: steps.length,
      line: 4,
      description: `Naik di BinRec(${k}): hasil dari BinRec(⌊${k}/2⌋) = BinRec(${nextK}) adalah ${sub}. Tambah 1 → ${res}.`,
      stack: [...stack],
      ops,
      vars: { k, '⌊k/2⌋': nextK, sub, kembali: res },
      phase: 'hitung',
    });
    stack.pop();
    return res;
  }

  const digits = binRec(n);
  steps.push({
    step: steps.length,
    line: 4,
    description: `Selesai! Panjang biner(${n}) = ${digits}. Total penjumlahan = ${ops} (rumus: ⌊log₂ ${n}⌋ = ${Math.floor(Math.log2(n))}).`,
    stack: [],
    ops,
    vars: { n, digit: digits, penjumlahan: ops },
    phase: 'selesai',
  });

  return steps;
}

export function generateBinaryIterTrace(nInput: number): SimpleTraceStep[] {
  let n = Math.max(1, Math.min(256, Math.floor(nInput)));
  const original = n;
  let count = 1;
  let ops = 0;
  const steps: SimpleTraceStep[] = [];

  steps.push({
    step: 0,
    line: 2,
    description: `Mulai Binary(${original}): set count = 1. Biner = ${original.toString(2)}.`,
    stack: [],
    ops: 0,
    vars: { n, count, perbandingan: 0 },
    phase: 'mulai',
  });

  while (true) {
    ops += 1;
    if (n > 1) {
      steps.push({
        step: steps.length,
        line: 3,
        description: `Cek n > 1: ${n} > 1 bernilai BENAR (perbandingan ke-${ops}). Masuk badan loop.`,
        stack: [],
        ops,
        vars: { n, count, 'n > 1': 'benar' },
        phase: 'turun',
      });
      count += 1;
      n = Math.floor(n / 2);
      steps.push({
        step: steps.length,
        line: 5,
        description: `Naikkan count jadi ${count}, lalu bagi dua: n ← ⌊n/2⌋ = ${n}.`,
        stack: [],
        ops,
        vars: { n, count },
        phase: 'hitung',
      });
    } else {
      steps.push({
        step: steps.length,
        line: 3,
        description: `Cek n > 1: ${n} > 1 bernilai SALAH (perbandingan ke-${ops}). Keluar dari loop.`,
        stack: [],
        ops,
        vars: { n, count, 'n > 1': 'salah' },
        phase: 'basis',
      });
      break;
    }
  }

  steps.push({
    step: steps.length,
    line: 6,
    description: `Selesai! return count = ${count} digit. Total perbandingan = ${ops} (⌊log₂ ${original}⌋ + 1 = ${Math.floor(Math.log2(original)) + 1}).`,
    stack: [],
    ops,
    vars: { n: original, digit: count, totalPerbandingan: ops },
    phase: 'selesai',
  });

  return steps;
}

// ---------- Nested Loop (Unique Element Worst Case) ----------

export function generateNestedLoopTrace(nInput: number): SimpleTraceStep[] {
  const n = Math.max(2, Math.min(7, Math.floor(nInput)));
  const steps: SimpleTraceStep[] = [];
  let ops = 0;

  steps.push({
    step: 0,
    line: 1,
    description: `Simulasi Unique(A[0..${n - 1}]) kasus terburuk (semua elemen unik).`,
    stack: [],
    ops: 0,
    vars: { n, i: '-', j: '-', banding: 0 },
    phase: 'mulai',
  });

  for (let i = 0; i <= n - 2; i++) {
    for (let j = i + 1; j <= n - 1; j++) {
      ops += 1;
      steps.push({
        step: steps.length,
        line: 4,
        description: `i = ${i}, j = ${j}: bandingkan A[${i}] = A[${j}] (salah). Perbandingan ke-${ops}.`,
        stack: [`for i=${i}`, `for j=${j}`],
        ops,
        vars: { n, i, j, banding: ops },
        phase: 'hitung',
      });
    }
  }

  const expected = (n * (n - 1)) / 2;
  steps.push({
    step: steps.length,
    line: 6,
    description: `Selesai! return true. Total perbandingan = ${ops} (rumus: n(n-1)/2 = ${expected}).`,
    stack: [],
    ops,
    vars: { n, i: '-', j: '-', total: ops },
    phase: 'selesai',
  });

  return steps;
}

// ---------- Recursion Tree Generator (n-1 vs n/2) ----------

export function buildRecursionTree(
  mode: 'n-minus-1' | 'n-div-2',
  nInput: number
): { root: RecTreeNode; steps: RecTreeTraceStep[]; totalOps: number; totalNodes: number } {
  const n = mode === 'n-minus-1' ? Math.max(1, Math.min(5, Math.floor(nInput))) : Math.max(1, Math.min(16, Math.floor(nInput)));
  let nextId = 0;
  let enterOrder = 0;
  let exitOrder = 0;
  let totalOps = 0;
  const steps: RecTreeTraceStep[] = [];
  const stack: string[] = [];
  const visitedIds: string[] = [];
  const completedIds: string[] = [];

  function build(k: number, depth: number): RecTreeNode {
    const id = `node-${nextId++}`;
    const label = mode === 'n-minus-1' ? `T(${k})` : `T(${k})`;
    const isBase = k <= 1;
    const node: RecTreeNode = {
      id,
      label,
      n: k,
      depth,
      opsHere: isBase ? 0 : 1,
      children: [],
      orderEnter: enterOrder++,
      orderExit: 0,
    };

    stack.push(label);
    visitedIds.push(id);

    steps.push({
      step: steps.length,
      activeNodeId: id,
      activeLine: isBase ? 2 : 4,
      stack: [...stack],
      ops: totalOps,
      visitedIds: [...visitedIds],
      completedIds: [...completedIds],
      description: isBase
        ? `Basis ${label} tercapai (tidak memecah lagi, 0 operasi).`
        : `Turun ke ${label}: memanggil 2 sub-masalah ${mode === 'n-minus-1' ? `T(${k - 1})` : `T(${Math.floor(k / 2)})`}.`,
    });

    if (!isBase) {
      const childN = mode === 'n-minus-1' ? k - 1 : Math.floor(k / 2);
      const left = build(childN, depth + 1);
      const right = build(childN, depth + 1);
      node.children = [left, right];
      totalOps += 1;
      steps.push({
        step: steps.length,
        activeNodeId: id,
        activeLine: 4,
        stack: [...stack],
        ops: totalOps,
        visitedIds: [...visitedIds],
        completedIds: [...completedIds],
        description: `Naik di ${label}: gabungkan dua hasil anak (+1 operasi → total ${totalOps}).`,
      });
    }

    node.orderExit = exitOrder++;
    completedIds.push(id);
    stack.pop();
    return node;
  }

  const root = build(n, 0);
  steps.push({
    step: steps.length,
    activeNodeId: root.id,
    activeLine: 5,
    stack: [],
    ops: totalOps,
    visitedIds: [...visitedIds],
    completedIds: [...completedIds],
    description:
      mode === 'n-minus-1'
        ? `Selesai! Pohon n-1 memiliki ${nextId} panggilan dan ${totalOps} operasi (2^${n} - 1 = ${Math.pow(2, n) - 1} panggilan).`
        : `Selesai! Pohon n/2 memiliki ${nextId} panggilan dan ${totalOps} operasi (jauh lebih dangkal: tinggi ⌊log₂ ${n}⌋ = ${Math.floor(Math.log2(n))}).`,
  });

  return { root, steps, totalOps, totalNodes: nextId };
}
