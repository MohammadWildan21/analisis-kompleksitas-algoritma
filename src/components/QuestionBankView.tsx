import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, CheckCircle2 } from 'lucide-react';
import { MODULES } from '../data/modules';
import {
  DIFFICULTY_LABELS,
  QUESTION_TYPE_LABELS,
  QUESTIONS,
  type Question,
  type QuestionDifficulty,
  type QuestionType,
} from '../data/questions';
import { CodeBlock } from './CodeBlock';
import { FotoJawabanPanel } from './FotoJawabanPanel';

function shuffleDeterministic(items: string[], seedStr: string): string[] {
  const arr = [...items];
  let seed = 0;
  for (let i = 0; i < seedStr.length; i++) seed = (seed * 31 + seedStr.charCodeAt(i)) % 9973;
  for (let i = arr.length - 1; i > 0; i--) {
    seed = (seed * 73 + 19) % 9973;
    const j = seed % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  // Ensure it's not accidentally already sorted if length > 1
  if (arr.length > 1 && arr.every((v, idx) => v === items[idx])) {
    [arr[0], arr[1]] = [arr[1], arr[0]];
  }
  return arr;
}

function QuestionItem({
  q,
  index,
  isSolved,
  onMarkSolved,
}: {
  q: Question;
  index: number;
  isSolved: boolean;
  onMarkSolved: () => void;
}) {
  const [selected, setSelected] = useState<number | null>(null);
  const [numInput, setNumInput] = useState('');
  const [orderArr, setOrderArr] = useState<string[]>(() =>
    q.orderedSteps ? shuffleDeterministic(q.orderedSteps, q.id) : []
  );
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [showHint1, setShowHint1] = useState(false);
  const [showHint2, setShowHint2] = useState(false);
  const [solStep, setSolStep] = useState(0);

  const modName = MODULES.find((m) => m.id === q.moduleId)?.shortTitle ?? q.moduleId;

  const checkChoice = (idx: number) => {
    setSelected(idx);
    if (idx === q.correctIndex) {
      setFeedback({ ok: true, msg: 'Benar! Mantap.' });
      onMarkSolved();
    } else {
      setFeedback({ ok: false, msg: 'Belum tepat. Coba buka Petunjuk 1 atau ulangi analisisnya.' });
    }
  };

  const checkNumber = () => {
    const val = Number(numInput.trim().replace(',', '.'));
    if (!numInput.trim() || Number.isNaN(val)) {
      setFeedback({ ok: false, msg: 'Masukkan angka yang valid terlebih dahulu.' });
      return;
    }
    if (val === q.numericAnswer) {
      setFeedback({ ok: true, msg: `Benar! Jawabannya tepat ${q.numericAnswer}.` });
      onMarkSolved();
    } else {
      setFeedback({ ok: false, msg: `Belum tepat (kamu menulis ${val}). Coba cek lagi dengan n kecil!` });
    }
  };

  const moveStep = (pos: number, dir: -1 | 1) => {
    const nextPos = pos + dir;
    if (nextPos < 0 || nextPos >= orderArr.length) return;
    const copy = [...orderArr];
    [copy[pos], copy[nextPos]] = [copy[nextPos], copy[pos]];
    setOrderArr(copy);
    setFeedback(null);
  };

  const checkOrder = () => {
    if (!q.orderedSteps) return;
    const ok = orderArr.every((val, i) => val === q.orderedSteps![i]);
    if (ok) {
      setFeedback({ ok: true, msg: 'Urutan langkah tepat seluruhnya!' });
      onMarkSolved();
    } else {
      setFeedback({ ok: false, msg: 'Urutan belum pas. Perhatikan alur dari awal sampai akhir.' });
    }
  };

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#16182c]">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono font-semibold text-[#1b1c32] dark:text-slate-200">
            #{index + 1}
          </span>
          <span aria-hidden="true">·</span>
          <span>{modName}</span>
          <span aria-hidden="true">·</span>
          <span>{QUESTION_TYPE_LABELS[q.type]}</span>
          <span aria-hidden="true">·</span>
          <span
            className={
              q.difficulty === 'mudah'
                ? 'text-emerald-700 dark:text-emerald-400 font-medium'
                : q.difficulty === 'sedang'
                ? 'text-amber-700 dark:text-amber-400 font-medium'
                : 'text-rose-700 dark:text-rose-400 font-medium'
            }
          >
            {DIFFICULTY_LABELS[q.difficulty]}
          </span>
          {q.source && (
            <>
              <span aria-hidden="true">·</span>
              <span>{q.source}</span>
            </>
          )}
        </div>
        {isSolved && (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Selesai
          </span>
        )}
      </div>

      <h3 className="mt-2 text-[17px] font-semibold text-[#1b1c32] dark:text-white">
        {q.title}
      </h3>
      <p className="mt-1.5 text-[15.5px] leading-relaxed text-slate-700 dark:text-slate-300">
        {q.prompt}
      </p>

      {q.code && <CodeBlock code={q.code} compact />}

      {/* Interactive Input by Question Type */}
      {q.options && q.correctIndex !== undefined && (
        <div className="mt-4 space-y-2">
          {q.options.map((opt, idx) => {
            const picked = selected === idx;
            const isCorrect = idx === q.correctIndex;
            const showResult = selected !== null;
            let cls =
              'border-slate-200 bg-[#f8f8fc] text-[#1b1c32] hover:bg-slate-100 dark:border-slate-700 dark:bg-[#101225] dark:text-slate-200 dark:hover:bg-[#1d2038]';
            if (showResult && picked && isCorrect) {
              cls = 'border-emerald-500 bg-emerald-50 text-emerald-950 dark:border-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-100';
            } else if (showResult && picked && !isCorrect) {
              cls = 'border-rose-500 bg-rose-50 text-rose-950 dark:border-rose-600 dark:bg-rose-950/40 dark:text-rose-100';
            }
            return (
              <button
                key={idx}
                type="button"
                onClick={() => checkChoice(idx)}
                className={`flex w-full items-start gap-3 rounded-lg border px-3.5 py-2.5 text-left text-[15px] transition-colors cursor-pointer ${cls}`}
              >
                <span className="font-mono text-xs font-semibold opacity-70 mt-1">
                  {String.fromCharCode(65 + idx)}.
                </span>
                <span>{opt}</span>
              </button>
            );
          })}
        </div>
      )}

      {q.numericAnswer !== undefined && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <label htmlFor={`ans-${q.id}`} className="sr-only">
            Jawaban angka untuk {q.title}
          </label>
          <input
            id={`ans-${q.id}`}
            type="text"
            inputMode="numeric"
            placeholder="Ketik angka..."
            value={numInput}
            onChange={(e) => setNumInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') checkNumber();
            }}
            className="w-40 rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-[#1b1c32] dark:border-slate-700 dark:bg-[#0f1020] dark:text-white"
          />
          <button
            type="button"
            onClick={checkNumber}
            className="aka-gradient-btn rounded-lg px-4 py-2 text-sm font-medium cursor-pointer"
          >
            Periksa jawaban
          </button>
        </div>
      )}

      {q.orderedSteps && (
        <div className="mt-4 space-y-2">
          {orderArr.map((txt, pos) => (
            <div
              key={txt}
              className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-[#f8f8fc] px-3 py-2 text-sm dark:border-slate-700 dark:bg-[#101225]"
            >
              <div className="flex items-center gap-2.5">
                <span className="w-5 font-mono text-xs text-slate-500 tabular-nums">
                  {pos + 1}.
                </span>
                <span className="text-[#1b1c32] dark:text-slate-200">{txt}</span>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => moveStep(pos, -1)}
                  disabled={pos === 0}
                  aria-label="Geser ke atas"
                  className="rounded p-1 hover:bg-slate-200 disabled:opacity-30 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => moveStep(pos, 1)}
                  disabled={pos === orderArr.length - 1}
                  aria-label="Geser ke bawah"
                  className="rounded p-1 hover:bg-slate-200 disabled:opacity-30 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <ArrowDown className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={checkOrder}
            className="aka-gradient-btn mt-1 rounded-lg px-4 py-2 text-sm font-medium cursor-pointer"
          >
            Periksa urutan
          </button>
        </div>
      )}

      {q.type === 'uraian' && (
        <div className="mt-4">
          <button
            type="button"
            onClick={onMarkSolved}
            className="rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-medium text-[#1b1c32] hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
          >
            {isSolved ? 'Sudah ditandai dipelajari' : 'Tandai selesai berlatih'}
          </button>
        </div>
      )}

      {feedback && (
        <p
          className={`mt-3 rounded-lg px-3.5 py-2 text-sm font-medium ${
            feedback.ok
              ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200'
              : 'bg-rose-50 text-rose-900 dark:bg-rose-950/40 dark:text-rose-200'
          }`}
        >
          {feedback.msg}
        </p>
      )}

      {(q.type === 'isian' || q.type === 'uraian') && (
        <FotoJawabanPanel
          kind="bank"
          problemId={q.id}
          problemTitle={q.title}
          fallbackSolution={q.solution}
          onShowFallback={() => setSolStep(q.solution.length)}
        />
      )}

      {/* Progressive Hints & Step-by-Step Solution */}
      <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3.5 dark:border-slate-800">
        <button
          type="button"
          onClick={() => setShowHint1((v) => !v)}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-[#1b1c32] hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
        >
          {showHint1 ? 'Tutup petunjuk 1' : 'Petunjuk 1'}
        </button>
        <button
          type="button"
          onClick={() => setShowHint2((v) => !v)}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-[#1b1c32] hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
        >
          {showHint2 ? 'Tutup petunjuk 2' : 'Petunjuk 2'}
        </button>
        {solStep < q.solution.length ? (
          <button
            type="button"
            onClick={() => setSolStep((s) => s + 1)}
            className="rounded-lg border border-[#6d4aff]/40 bg-[#6d4aff]/8 px-3 py-1.5 text-xs font-medium text-[#5b21b6] hover:bg-[#6d4aff]/14 dark:border-[#a78bfa]/40 dark:text-[#ddd6fe] cursor-pointer"
          >
            {solStep === 0
              ? 'Buka pembahasan selangkah'
              : `Langkah berikutnya (${solStep}/${q.solution.length})`}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setSolStep(0)}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-600 dark:border-slate-700 dark:text-slate-400 cursor-pointer"
          >
            Tutup pembahasan
          </button>
        )}
        {solStep < q.solution.length && (
          <button
            type="button"
            onClick={() => setSolStep(q.solution.length)}
            className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#6d4aff] hover:underline dark:text-[#a78bfa] cursor-pointer"
          >
            Tampilkan semua
          </button>
        )}
      </div>

      {showHint1 && (
        <p className="mt-2.5 rounded-lg bg-[#f3f4fa] px-3.5 py-2 text-sm text-slate-700 dark:bg-[#101225] dark:text-slate-300">
          <strong>Petunjuk 1:</strong> {q.hint1}
        </p>
      )}
      {showHint2 && (
        <p className="mt-2 rounded-lg bg-[#f3f4fa] px-3.5 py-2 text-sm text-slate-700 dark:bg-[#101225] dark:text-slate-300">
          <strong>Petunjuk 2:</strong> {q.hint2}
        </p>
      )}
      {solStep > 0 && (
        <div className="mt-3 rounded-lg bg-[#f8f8fc] p-3.5 text-sm dark:bg-[#101225]">
          <div className="font-semibold text-[#1b1c32] dark:text-white">
            Pembahasan langkah demi langkah
          </div>
          <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-slate-700 dark:text-slate-300">
            {q.solution.slice(0, solStep).map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ol>
          {solStep >= q.solution.length && (
            <p className="mt-3 border-t border-slate-200 pt-2.5 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
              <strong>Pengecekan n kecil:</strong> {q.checkN}
            </p>
          )}
        </div>
      )}
    </article>
  );
}

export function QuestionBankView({
  solvedIds,
  onMarkSolved,
  initialModuleFilter = 'all',
}: {
  solvedIds: string[];
  onMarkSolved: (id: string) => void;
  initialModuleFilter?: string;
}) {
  const [moduleFilter, setModuleFilter] = useState(initialModuleFilter);
  const [typeFilter, setTypeFilter] = useState<'all' | QuestionType>('all');
  const [diffFilter, setDiffFilter] = useState<'all' | QuestionDifficulty>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const qLower = query.trim().toLowerCase();
    return QUESTIONS.filter((item) => {
      if (moduleFilter !== 'all' && item.moduleId !== moduleFilter) return false;
      if (typeFilter !== 'all' && item.type !== typeFilter) return false;
      if (diffFilter !== 'all' && item.difficulty !== diffFilter) return false;
      if (qLower) {
        const hay = `${item.title} ${item.prompt} ${item.source ?? ''}`.toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      return true;
    });
  }, [moduleFilter, typeFilter, diffFilter, query]);

  return (
    <section className="mx-auto max-w-[820px] pb-12">
      <header className="border-b border-slate-200 pb-5 dark:border-slate-800">
        <div className="text-[13px] font-semibold text-[#6d4aff] dark:text-[#a78bfa]">
          Bank Soal · {QUESTIONS.length} soal terverifikasi
        </div>
        <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#1b1c32] dark:text-white">
          Latihan Soal Analisis Kompleksitas
        </h1>
        <p className="mt-2 text-[15.5px] text-slate-600 dark:text-slate-300">
          Mencakup seluruh contoh dan latihan dari 4 PDF sumber, soal cerita, soal coding, cari kesalahan, urutkan langkah, hingga uraian mirip UAS. Terselesaikan: <strong className="font-mono tabular-nums">{solvedIds.length} / {QUESTIONS.length}</strong>.
        </p>
      </header>

      {/* Filters */}
      <div className="my-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
          Modul
          <select
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
            className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#1b1c32] dark:border-slate-700 dark:bg-[#16182c] dark:text-white"
          >
            <option value="all">Semua modul</option>
            {MODULES.map((m) => (
              <option key={m.id} value={m.id}>
                {m.number}. {m.shortTitle}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
          Tipe soal
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as 'all' | QuestionType)}
            className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#1b1c32] dark:border-slate-700 dark:bg-[#16182c] dark:text-white"
          >
            <option value="all">Semua tipe</option>
            {Object.entries(QUESTION_TYPE_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
          Tingkat
          <select
            value={diffFilter}
            onChange={(e) => setDiffFilter(e.target.value as 'all' | QuestionDifficulty)}
            className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#1b1c32] dark:border-slate-700 dark:bg-[#16182c] dark:text-white"
          >
            <option value="all">Semua tingkat</option>
            {Object.entries(DIFFICULTY_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
          Cari kata kunci
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Misal: Hanoi, BinRec..."
            className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#1b1c32] dark:border-slate-700 dark:bg-[#16182c] dark:text-white"
          />
        </label>
      </div>

      <p className="mb-4 text-sm text-slate-500 dark:text-slate-400 tabular-nums">
        Menampilkan {filtered.length} dari {QUESTIONS.length} soal.
      </p>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-[#16182c]">
          <p className="text-slate-600 dark:text-slate-300">
            Tidak ada soal yang cocok dengan filter ini.
          </p>
          <button
            type="button"
            onClick={() => {
              setModuleFilter('all');
              setTypeFilter('all');
              setDiffFilter('all');
              setQuery('');
            }}
            className="mt-3 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium cursor-pointer dark:border-slate-700"
          >
            Reset filter
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((q, idx) => (
            <QuestionItem
              key={q.id}
              q={q}
              index={idx}
              isSolved={solvedIds.includes(q.id)}
              onMarkSolved={() => onMarkSolved(q.id)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
