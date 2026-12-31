import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evalHanoi,
  formulaHanoi,
  evalApacobaOps,
  evalCobaOps,
  formulaCobaOps,
  evalUASSoal4,
  formulaUASSoal4,
  evalFindExtremeOps,
  evalLatihan3_03a,
  formulaLatihan3_03a,
  evalBinRecOps,
  formulaBinRecOps,
  evalBinaryIterativeComparisons,
  evalUniqueWorstOps,
  evalUniqueAvgFormula,
  evalLatihan1_7,
  evalLatihan2_4,
  formulaLatihan2_4,
  evalLatihan5_1,
  formulaLatihan5_1,
  evalLatihan5_2,
  evalLatihan5_3,
  formulaLatihan5_3,
  evalLatihan6_2,
  formulaLatihan6_2,
  evalLatihan6_3,
  formulaLatihan6_3,
  evalPower2Loop,
  evalStep2Loop,
  evalNestedStep2Loop,
  classifyMasterTheorem,
  generateHanoiTrace,
  generateFactorialTrace,
  generateApacobaTrace,
  buildRecursionTree,
} from './akaEngine';
import { createMemoryStorage, loadProgress, saveProgress } from './storage';

test('UAS Soal 1: Menara Hanoi T(n) = 2^n - 1, n=9 -> 511 (bukan 1023)', () => {
  for (let n = 1; n <= 9; n++) {
    assert.equal(evalHanoi(n), formulaHanoi(n));
  }
  assert.equal(evalHanoi(1), 1);
  assert.equal(evalHanoi(2), 3);
  assert.equal(evalHanoi(3), 7);
  assert.equal(evalHanoi(9), 511);
});

test('UAS Soal 2: Apacoba T(n) = n - 1', () => {
  for (let n = 1; n <= 8; n++) {
    assert.equal(evalApacobaOps(n), n - 1);
  }
});

test('UAS Soal 3: Coba T(n) = 3^n - 1', () => {
  for (let n = 0; n <= 6; n++) {
    assert.equal(evalCobaOps(n), formulaCobaOps(n));
  }
  assert.equal(evalCobaOps(0), 0);
  assert.equal(evalCobaOps(1), 2);
  assert.equal(evalCobaOps(2), 8);
  assert.equal(evalCobaOps(3), 26);
});

test('UAS Soal 4: T(n) = 9T(n/3) + n = (1/2)n^2 - (1/2)n', () => {
  for (const n of [1, 3, 9, 27, 81]) {
    assert.equal(evalUASSoal4(n), formulaUASSoal4(n));
  }
  assert.equal(evalUASSoal4(9), 36);
});

test('UAS Soal 5: findExtreme T(N) = N - 1', () => {
  for (let N = 1; N <= 16; N++) {
    assert.equal(evalFindExtremeOps(N), N - 1);
  }
});

test('03a BinRec dan iteratif Binary(n)', () => {
  for (let n = 1; n <= 64; n++) {
    assert.equal(evalBinRecOps(n), formulaBinRecOps(n));
    assert.equal(evalBinaryIterativeComparisons(n), Math.floor(Math.log2(n)) + 1);
  }
});

test('03a Latihan 3: T(n) = 2T(n/2) + n - 1 = n log2 n - n + 1', () => {
  for (const n of [1, 2, 4, 8, 16, 32]) {
    assert.equal(evalLatihan3_03a(n), formulaLatihan3_03a(n));
  }
});

test('Iteratif PDF: Unique worst/avg, Latihan 1.7, Latihan 2.4', () => {
  for (let n = 2; n <= 12; n++) {
    assert.equal(evalUniqueWorstOps(n), (n * (n - 1)) / 2);
    const cWorst = evalUniqueWorstOps(n);
    const avg = ((cWorst * (cWorst + 1)) / 2) / cWorst;
    assert.equal(avg, evalUniqueAvgFormula(n));
  }
  for (let n = 1; n <= 6; n++) {
    const tri = (n * (n + 1)) / 2;
    assert.equal(evalLatihan1_7(n), tri * tri);
    assert.equal(evalLatihan2_4(n), formulaLatihan2_4(n));
  }
});

test('03b Latihan 5 (Non-Homogen)', () => {
  for (let n = 0; n <= 6; n++) {
    assert.ok(Math.abs(evalLatihan5_1(n) - formulaLatihan5_1(n)) < 1e-6);
    assert.equal(evalLatihan5_2(n), (n * (n - 1)) / 2 || 0);
    assert.equal(evalLatihan5_3(n), formulaLatihan5_3(n));
  }
});

test('03b Latihan 6 (Peubah Variabel)', () => {
  for (const n of [1, 3, 9, 27, 81]) {
    assert.ok(Math.abs(evalLatihan6_2(n) - formulaLatihan6_2(n)) < 1e-6);
  }
  for (const n of [1, 5, 25, 125]) {
    assert.ok(Math.abs(evalLatihan6_3(n) - formulaLatihan6_3(n)) < 1e-5);
  }
});

test('Loop iteratif PDF g, e, h', () => {
  assert.equal(evalPower2Loop(16), 4);
  assert.equal(evalPower2Loop(17), 5);
  assert.equal(evalStep2Loop(10), 5);
  assert.equal(evalNestedStep2Loop(7), 0 + 2 + 4);
});

test('Teorema Master kasus 1, 2, 3', () => {
  const k1 = classifyMasterTheorem(2, 2, 2);
  assert.equal(k1.kasus, 1);
  assert.equal(k1.complexity, 'Θ(n^2)');

  const k2 = classifyMasterTheorem(2, 2, 1);
  assert.equal(k2.kasus, 2);
  assert.equal(k2.complexity, 'Θ(n log n)');

  const k3 = classifyMasterTheorem(9, 3, 1);
  assert.equal(k3.kasus, 3);
  assert.equal(k3.complexity, 'Θ(n^2)');
});

test('Simulasi Menara Hanoi valid dan jumlah gerak tepat 2^n - 1', () => {
  for (const n of [1, 3, 4, 5]) {
    const steps = generateHanoiTrace(n);
    const last = steps[steps.length - 1];
    assert.equal(last.ops, Math.pow(2, n) - 1);
    assert.deepEqual(last.pegs[3], Array.from({ length: n }, (_, i) => n - i));
    assert.equal(last.pegs[1].length, 0);
    assert.equal(last.pegs[2].length, 0);
    // Pastikan tidak pernah ada piring besar di atas piring kecil
    for (const s of steps) {
      for (const peg of [1, 2, 3] as const) {
        const arr = s.pegs[peg];
        for (let i = 1; i < arr.length; i++) {
          assert.ok(arr[i] < arr[i - 1], `Piring melanggar aturan di langkah ${s.step}`);
        }
      }
    }
  }
});

test('Simulasi faktorial, apacoba, dan pohon rekursi', () => {
  const facSteps = generateFactorialTrace(5);
  assert.equal(facSteps[facSteps.length - 1].ops, 5);

  const apaSteps = generateApacobaTrace([3, 7, 2, 9, 4]);
  assert.equal(apaSteps[apaSteps.length - 1].ops, 4);

  const treeMinus = buildRecursionTree('n-minus-1', 4);
  assert.equal(treeMinus.totalNodes, 15);
  assert.equal(treeMinus.totalOps, 7);

  const treeDiv = buildRecursionTree('n-div-2', 8);
  assert.equal(treeDiv.totalNodes, 15);
  assert.equal(treeDiv.totalOps, 7);
});

test('Penyimpanan localStorage aman dan tetap jalan saat gagal', () => {
  const mem = createMemoryStorage();
  const sample = {
    completedModules: ['dasar'],
    solvedQuestions: ['q01'],
    activeModuleId: 'iteratif',
    activeView: 'learn' as const,
    darkMode: true,
    examDrafts: { uas1: '2^n - 1' },
    examScores: { uas1: 20 },
  };
  assert.equal(saveProgress(sample, mem), true);
  const loaded = loadProgress(mem);
  assert.equal(loaded.storageAvailable, true);
  assert.deepEqual(loaded.state, sample);

  const brokenStore = {
    getItem: () => {
      throw new Error('Blocked');
    },
    setItem: () => {
      throw new Error('QuotaExceeded');
    },
    removeItem: () => {
      throw new Error('Blocked');
    },
  };
  assert.equal(saveProgress(sample, brokenStore), false);
  const fallback = loadProgress(brokenStore);
  assert.equal(fallback.storageAvailable, false);
  assert.deepEqual(fallback.state.completedModules, []);
});
