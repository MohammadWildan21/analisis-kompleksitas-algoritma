import { useEffect, useState } from 'react';
import { Clock, Pause, Play, RotateCcw } from 'lucide-react';
import { EXAM_DURATION_SECONDS, EXAM_PROBLEMS } from '../data/examData';
import { CodeBlock } from './CodeBlock';
import { FotoJawabanPanel } from './FotoJawabanPanel';

function formatTimer(sec: number): string {
  const s = Math.max(0, sec);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

export function ExamModeView({
  drafts,
  scores,
  onDraftChange,
  onScoreChange,
}: {
  drafts: Record<string, string>;
  scores: Record<string, number>;
  onDraftChange: (problemId: string, text: string) => void;
  onScoreChange: (key: string, val: number) => void;
}) {
  const [secondsLeft, setSecondsLeft] = useState(EXAM_DURATION_SECONDS);
  const [running, setRunning] = useState(false);
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!running) return;
    if (secondsLeft <= 0) {
      setRunning(false);
      return;
    }
    const id = window.setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(id);
  }, [running, secondsLeft]);

  const maxTotal = EXAM_PROBLEMS.reduce((acc, p) => acc + p.totalPoints, 0);
  const currentTotal = EXAM_PROBLEMS.reduce(
    (acc, p) =>
      acc +
      p.rubric.reduce((ra, item, idx) => ra + Math.min(item.maxPoints, Math.max(0, scores[`${p.id}-${idx}`] ?? 0)), 0),
    0
  );

  return (
    <section className="mx-auto max-w-[820px] pb-12">
      <header className="border-b border-slate-200 pb-5 dark:border-slate-800">
        <div className="text-[13px] font-semibold text-[#6d4aff] dark:text-[#a78bfa]">
          Mode Ujian · Simulasi UAS 120 Menit
        </div>
        <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#1b1c32] dark:text-white">
          Latihan UAS Analisis Kompleksitas Algoritma
        </h1>
        <p className="mt-2 text-[15.5px] text-slate-600 dark:text-slate-300">
          Berdasarkan format UAS CAK2BAB2 2024/2025 (Open Cheat-Sheet, tanpa kalkulator). Kerjakan kelima soal lalu cocokkan dengan rubrik bobot asli PDF.
        </p>

        {/* Timer & Score Strip */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-[#16182c]">
          <div className="flex flex-wrap items-center gap-3">
            <Clock className="h-4 w-4 text-[#6d4aff] dark:text-[#a78bfa]" />
            <span className="font-mono text-lg font-semibold text-[#1b1c32] dark:text-white tabular-nums">
              {formatTimer(secondsLeft)}
            </span>
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="aka-gradient-btn inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-medium cursor-pointer"
            >
              {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{running ? 'Jeda timer' : 'Mulai timer'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setRunning(false);
                setSecondsLeft(EXAM_DURATION_SECONDS);
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-[#1b1c32] hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>
          <div className="text-sm tabular-nums text-slate-600 dark:text-slate-300">
            Nilai mandiri:{' '}
            <strong className="font-mono text-base text-[#6d4aff] dark:text-[#a78bfa]">
              {currentTotal} / {maxTotal}
            </strong>
          </div>
        </div>
      </header>

      <div className="mt-6 space-y-6">
        {EXAM_PROBLEMS.map((p) => {
          const isOpen = !!revealed[p.id];
          const pScore = p.rubric.reduce(
            (acc, item, idx) => acc + Math.min(item.maxPoints, Math.max(0, scores[`${p.id}-${idx}`] ?? 0)),
            0
          );
          return (
            <article
              key={p.id}
              className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#16182c]"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-lg font-semibold text-[#1b1c32] dark:text-white">
                  Soal {p.number}: {p.title}
                </h2>
                <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                  Bobot {p.totalPoints} · Skor {pScore}/{p.totalPoints}
                </span>
              </div>

              <p className="mt-2 text-[15.5px] leading-relaxed text-slate-700 dark:text-slate-300">
                {p.story}
              </p>

              {p.code && <CodeBlock code={p.code} compact />}

              <ul className="mt-3 space-y-1.5 text-[15px] text-[#1b1c32] dark:text-slate-200">
                {p.subQuestions.map((sq) => (
                  <li key={sq}>{sq}</li>
                ))}
              </ul>

              <label className="mt-4 block text-xs font-medium text-slate-600 dark:text-slate-400">
                Ruang jawaban / coretan (tersimpan otomatis di browser)
                <textarea
                  rows={4}
                  value={drafts[p.id] ?? ''}
                  onChange={(e) => onDraftChange(p.id, e.target.value)}
                  placeholder="Tulis operasi dasar, O-P-U-S, relasi rekurens, dan langkah penurunanmu di sini..."
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-[#f8f8fc] p-3 font-mono text-sm text-[#1b1c32] dark:border-slate-700 dark:bg-[#101225] dark:text-slate-100"
                />
              </label>

              <FotoJawabanPanel
                kind="exam"
                problemId={p.id}
                problemTitle={`Soal ${p.number}: ${p.title}`}
                fallbackSolution={p.solutionSteps}
                fallbackRubric={p.rubric}
                onShowFallback={() => setRevealed((prev) => ({ ...prev, [p.id]: true }))}
              />

              <div className="mt-4">
                <button
                  type="button"
                  onClick={() => setRevealed((prev) => ({ ...prev, [p.id]: !prev[p.id] }))}
                  className="rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-medium text-[#1b1c32] hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                >
                  {isOpen ? 'Sembunyikan kunci & rubrik' : 'Lihat kunci & rubrik penilaian'}
                </button>
              </div>

              {isOpen && (
                <div className="mt-4 space-y-4 border-t border-slate-200 pt-4 dark:border-slate-800">
                  <div>
                    <h3 className="text-sm font-semibold text-[#1b1c32] dark:text-white">
                      Pembahasan terverifikasi
                    </h3>
                    <ul className="mt-2 space-y-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                      {p.solutionSteps.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                    {p.correctionNote && (
                      <p className="mt-3 rounded-lg border border-amber-300 bg-amber-50/70 px-3.5 py-2.5 text-xs text-amber-950 dark:border-amber-800/70 dark:bg-amber-950/30 dark:text-amber-100">
                        {p.correctionNote}
                      </p>
                    )}
                  </div>

                  <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
                    <table className="w-full min-w-[380px] border-collapse text-left text-sm tabular-nums">
                      <thead>
                        <tr className="border-b border-slate-200 bg-[#f3f4fa] dark:border-slate-800 dark:bg-[#101225]">
                          <th className="px-3 py-2 font-semibold">Aspek Rubrik</th>
                          <th className="px-3 py-2 font-semibold text-right">Bobot Maks</th>
                          <th className="px-3 py-2 font-semibold text-right">Skor Kamu</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                        {p.rubric.map((r, rIdx) => {
                          const key = `${p.id}-${rIdx}`;
                          return (
                            <tr key={key}>
                              <td className="px-3 py-2 text-slate-700 dark:text-slate-300">
                                {r.aspect}
                              </td>
                              <td className="px-3 py-2 text-right font-mono">{r.maxPoints}</td>
                              <td className="px-3 py-2 text-right">
                                <input
                                  type="number"
                                  min={0}
                                  max={r.maxPoints}
                                  value={scores[key] ?? 0}
                                  aria-label={`Skor ${r.aspect}`}
                                  onChange={(e) =>
                                    onScoreChange(
                                      key,
                                      Math.min(r.maxPoints, Math.max(0, Number(e.target.value) || 0))
                                    )
                                  }
                                  className="w-16 rounded border border-slate-300 bg-white px-2 py-1 text-right font-mono text-sm dark:border-slate-700 dark:bg-[#0f1020]"
                                />
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
