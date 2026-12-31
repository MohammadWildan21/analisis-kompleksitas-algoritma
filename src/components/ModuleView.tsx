import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Circle } from 'lucide-react';
import type { ModuleData, SimulationKind } from '../data/modules';
import { CodeBlock } from './CodeBlock';
import { HanoiSimulation } from './HanoiSimulation';
import { FormulaDisplay, FormulaText, StepDerivation } from './MathText';
import { TraceSimulation } from './TraceSimulations';
import {
  GrowthChartSimulation,
  MasterTheoremSimulation,
  RecursionTreeSimulation,
} from './TreeAndMasterSims';

type TabId = 'materi' | 'teori' | 'matematika' | 'simulasi';

const TABS: { id: TabId; label: string }[] = [
  { id: 'materi', label: 'Materi' },
  { id: 'teori', label: 'Teori' },
  { id: 'matematika', label: 'Matematika' },
  { id: 'simulasi', label: 'Simulasi' },
];

function renderSim(kind: SimulationKind) {
  switch (kind) {
    case 'hanoi':
      return <HanoiSimulation />;
    case 'factorial':
      return <TraceSimulation mode="factorial" />;
    case 'apacoba':
      return <TraceSimulation mode="apacoba" />;
    case 'bin-rec':
      return <TraceSimulation mode="bin-rec" />;
    case 'binary-iter':
      return <TraceSimulation mode="binary-iter" />;
    case 'nested-loop':
      return <TraceSimulation mode="nested-loop" />;
    case 'rec-tree':
      return <RecursionTreeSimulation />;
    case 'growth-chart':
      return <GrowthChartSimulation />;
    case 'master':
      return <MasterTheoremSimulation />;
  }
}

export function ModuleView({
  mod,
  isCompleted,
  onToggleComplete,
  onPrev,
  onNext,
  prevTitle,
  nextTitle,
  onOpenBankForModule,
}: {
  mod: ModuleData;
  isCompleted: boolean;
  onToggleComplete: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  prevTitle?: string;
  nextTitle?: string;
  onOpenBankForModule: (moduleId: string) => void;
}) {
  const [tab, setTab] = useState<TabId>('materi');
  const [simKind, setSimKind] = useState<SimulationKind>(mod.simulasi.defaultKind);
  const [showPracticeAns, setShowPracticeAns] = useState(false);
  const [showPracticeHint, setShowPracticeHint] = useState(false);
  const [stepCounts, setStepCounts] = useState<Record<number, number>>({});

  useEffect(() => {
    setSimKind(mod.simulasi.defaultKind);
    setShowPracticeAns(false);
    setShowPracticeHint(false);
    setStepCounts({});
  }, [mod.id, mod.simulasi.defaultKind]);

  return (
    <article className="mx-auto max-w-[820px] pb-12">
      {/* Module Header */}
      <header className="border-b border-slate-200 pb-6 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-slate-500 dark:text-slate-400">
          <span className="font-semibold text-[#6d4aff] dark:text-[#a78bfa]">
            Modul {mod.number}
          </span>
          <span aria-hidden="true">·</span>
          <span>Estimasi {mod.estMinutes} menit</span>
          <span aria-hidden="true" className="hidden sm:inline">·</span>
          <span className="w-full sm:w-auto">{mod.sourceRef}</span>
        </div>

        <h1 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#1b1c32] dark:text-white [text-wrap:balance]">
          {mod.title}
        </h1>
        <p className="mt-2 text-[1.03rem] text-slate-600 dark:text-slate-300 leading-relaxed">
          {mod.summary}
        </p>

        {/* Tabs */}
        <div className="mt-6 flex items-center gap-1 overflow-x-auto border-b border-slate-200 dark:border-slate-800" role="tablist" aria-label="Bagian modul">
          {TABS.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(t.id)}
                className={`relative px-4 py-2.5 text-[15px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  active
                    ? 'text-[#6d4aff] dark:text-[#a78bfa]'
                    : 'text-slate-600 hover:text-[#1b1c32] dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {t.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-0.5 aka-gradient"
                  />
                )}
              </button>
            );
          })}
        </div>
      </header>

      {/* TAB: MATERI */}
      {tab === 'materi' && (
        <div className="mt-7 space-y-8 text-[16px] leading-[1.75] text-[#1b1c32] dark:text-[#e6e8f4]">
          <section>
            <h2 className="text-lg font-semibold text-[#1b1c32] dark:text-white">
              Analogi sederhana
            </h2>
            <p className="mt-2 rounded-xl bg-[#f1f2fa] px-5 py-4 text-[#1b1c32] dark:bg-[#16182c] dark:text-[#e6e8f4]">
              {mod.materi.analogy}
            </p>
            <div className="mt-4 space-y-3 text-slate-700 dark:text-slate-300">
              {mod.materi.intro.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </section>

          {mod.materi.sections.map((sec, idx) => (
            <section key={idx} className="space-y-3 border-t border-slate-200/80 pt-7 dark:border-slate-800/80">
              <h2 className="text-xl font-semibold text-[#1b1c32] dark:text-white">
                {sec.heading}
              </h2>
              {sec.paragraphs?.map((p, i) => (
                <p key={i} className="text-slate-700 dark:text-slate-300">
                  {p}
                </p>
              ))}
              {sec.bullets && (
                <ul className="list-disc space-y-2 pl-5 text-slate-700 dark:text-slate-300">
                  {sec.bullets.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              )}
              {sec.code && <CodeBlock title={sec.code.title} code={sec.code.content} />}
              {sec.formula && <FormulaDisplay text={sec.formula.expr} caption={sec.formula.caption} />}
              {sec.table && (
                <div className="my-4 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                  <table className="w-full min-w-[460px] border-collapse text-left text-[15px]">
                    <thead>
                      <tr className="border-b border-slate-200 bg-[#f3f4fa] dark:border-slate-800 dark:bg-[#16182c]">
                        {sec.table.headers.map((h) => (
                          <th key={h} className="px-4 py-2.5 font-semibold text-[#1b1c32] dark:text-white">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-[#111324]">
                      {sec.table.rows.map((row, ri) => (
                        <tr key={ri}>
                          {row.map((cell, ci) => (
                            <td key={ci} className="px-4 py-2.5 text-slate-700 dark:text-slate-300 tabular-nums">
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              {sec.callout && (
                <div
                  className={`my-4 rounded-xl border px-4 py-3.5 text-[15px] ${
                    sec.callout.tone === 'correction'
                      ? 'border-amber-300 bg-amber-50/70 text-amber-950 dark:border-amber-800/70 dark:bg-amber-950/30 dark:text-amber-100'
                      : 'border-slate-200 bg-[#f3f4fa] text-[#1b1c32] dark:border-slate-800 dark:bg-[#16182c] dark:text-slate-200'
                  }`}
                >
                  <div className="font-semibold">{sec.callout.title}</div>
                  <p className="mt-1 leading-relaxed">{sec.callout.body}</p>
                </div>
              )}
            </section>
          ))}

          {/* Small-n check table */}
          <section className="border-t border-slate-200/80 pt-7 dark:border-slate-800/80">
            <h2 className="text-xl font-semibold text-[#1b1c32] dark:text-white">
              {mod.materi.smallCheck.title}
            </h2>
            <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="w-full min-w-[460px] border-collapse text-left text-[15px] tabular-nums">
                <thead>
                  <tr className="border-b border-slate-200 bg-[#f3f4fa] dark:border-slate-800 dark:bg-[#16182c]">
                    <th className="px-4 py-2.5 font-semibold">Input / Kasus</th>
                    <th className="px-4 py-2.5 font-semibold">Hitungan Langsung</th>
                    <th className="px-4 py-2.5 font-semibold">Rumus</th>
                    <th className="px-4 py-2.5 font-semibold">Catatan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-[#111324]">
                  {mod.materi.smallCheck.rows.map((r, i) => (
                    <tr key={i}>
                      <td className="px-4 py-2.5 font-mono text-sm font-medium">{r.n}</td>
                      <td className="px-4 py-2.5 text-slate-700 dark:text-slate-300">{r.byCode}</td>
                      <td className="px-4 py-2.5 text-slate-700 dark:text-slate-300">{r.byFormula}</td>
                      <td className="px-4 py-2.5 text-slate-600 dark:text-slate-400">{r.match}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Mini practice */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#16182c]">
            <h2 className="text-lg font-semibold text-[#1b1c32] dark:text-white">
              Latihan cepat
            </h2>
            <p className="mt-2 text-slate-700 dark:text-slate-300">{mod.materi.miniPractice.prompt}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setShowPracticeHint((v) => !v)}
                className="rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-medium text-[#1b1c32] hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
              >
                {showPracticeHint ? 'Sembunyikan petunjuk' : 'Lihat petunjuk'}
              </button>
              <button
                type="button"
                onClick={() => setShowPracticeAns((v) => !v)}
                className="aka-gradient-btn rounded-lg px-4 py-2 text-sm font-medium cursor-pointer"
              >
                {showPracticeAns ? 'Sembunyikan jawaban' : 'Lihat jawaban'}
              </button>
              <button
                type="button"
                onClick={() => onOpenBankForModule(mod.id)}
                className="rounded-lg px-3.5 py-2 text-sm font-medium text-[#6d4aff] hover:underline dark:text-[#a78bfa] cursor-pointer"
              >
                Latihan soal modul ini di Bank Soal
              </button>
            </div>
            {showPracticeHint && (
              <p className="mt-3 rounded-lg bg-[#f3f4fa] px-3.5 py-2.5 text-sm text-slate-700 dark:bg-[#101225] dark:text-slate-300">
                Petunjuk: {mod.materi.miniPractice.hint}
              </p>
            )}
            {showPracticeAns && (
              <p className="mt-3 rounded-lg bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-950 dark:bg-emerald-950/40 dark:text-emerald-200">
                Jawaban: {mod.materi.miniPractice.answer}
              </p>
            )}
          </section>
        </div>
      )}

      {/* TAB: TEORI */}
      {tab === 'teori' && (
        <div className="mt-7 space-y-8 text-[16px] leading-[1.75]">
          <section>
            <h2 className="text-xl font-semibold text-[#1b1c32] dark:text-white">
              Definisi penting
            </h2>
            <dl className="mt-4 divide-y divide-slate-200 border-y border-slate-200 dark:divide-slate-800 dark:border-slate-800">
              {mod.teori.definitions.map((d) => (
                <div key={d.term} className="py-4">
                  <dt className="font-semibold text-[#1b1c32] dark:text-white">{d.term}</dt>
                  <dd className="mt-1 text-slate-700 dark:text-slate-300">{d.meaning}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-[#1b1c32] dark:text-white">
              Teorema & kapan dipakai
            </h2>
            <div className="mt-4 space-y-4">
              {mod.teori.theorems.map((th) => (
                <div
                  key={th.title}
                  className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#16182c]"
                >
                  <h3 className="text-base font-semibold text-[#1b1c32] dark:text-white">
                    {th.title}
                  </h3>
                  <p className="mt-2 font-math text-[1.05rem] text-[#1b1c32] dark:text-[#eef0fa]">
                    <FormulaText text={th.statement} />
                  </p>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                    Kapan dipakai: {th.whenToUse}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-[#1b1c32] dark:text-white">
              Kesalahan umum saat ujian
            </h2>
            <div className="mt-4 space-y-3">
              {mod.teori.commonMistakes.map((m, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#16182c]"
                >
                  <div className="font-semibold text-rose-700 dark:text-rose-300">
                    Salah: {m.mistake}
                  </div>
                  <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">{m.whyWrong}</p>
                  <p className="mt-1.5 text-sm font-medium text-emerald-700 dark:text-emerald-300">
                    Perbaikan: {m.fix}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB: MATEMATIKA */}
      {tab === 'matematika' && (
        <div className="mt-7 space-y-6 text-[16px] leading-[1.75]">
          <p className="text-slate-700 dark:text-slate-300">{mod.matematika.intro}</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Arti sorotan warna:{' '}
            <mark className="math-change">kuning = bagian yang berubah</mark>{' '}
            <mark className="math-change-blue">biru = hasil substitusi</mark>{' '}
            <mark className="math-change-purple">ungu = kesimpulan akhir</mark>
          </p>

          {mod.matematika.derivations.map((der, idx) => {
            const visible = stepCounts[idx] ?? 1;
            return (
              <div key={der.title}>
                <p className="mt-6 text-sm font-medium text-slate-600 dark:text-slate-400">
                  Soal: {der.problem}
                </p>
                <StepDerivation
                  title={der.title}
                  steps={der.steps}
                  visibleCount={visible}
                  onRevealNext={() =>
                    setStepCounts((prev) => ({
                      ...prev,
                      [idx]: Math.min(der.steps.length, (prev[idx] ?? 1) + 1),
                    }))
                  }
                  onRevealAll={() =>
                    setStepCounts((prev) => ({ ...prev, [idx]: der.steps.length }))
                  }
                  onReset={() => setStepCounts((prev) => ({ ...prev, [idx]: 1 }))}
                />
                {der.correctionNote && (
                  <p className="rounded-xl border border-amber-300 bg-amber-50/70 px-4 py-3 text-sm text-amber-950 dark:border-amber-800/70 dark:bg-amber-950/30 dark:text-amber-100">
                    Catatan verifikasi: {der.correctionNote}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* TAB: SIMULASI */}
      {tab === 'simulasi' && (
        <div className="mt-7 space-y-5">
          <p className="text-[15.5px] text-slate-700 dark:text-slate-300">{mod.simulasi.guidance}</p>

          {mod.simulasi.availableKinds.length > 1 && (
            <div className="flex flex-wrap gap-1 rounded-lg bg-[#f3f4fa] p-1 w-fit dark:bg-[#16182c]">
              {mod.simulasi.availableKinds.map((opt) => (
                <button
                  key={opt.kind}
                  type="button"
                  onClick={() => setSimKind(opt.kind)}
                  className={`rounded-md px-3.5 py-1.5 text-sm font-medium whitespace-nowrap cursor-pointer ${
                    simKind === opt.kind
                      ? 'bg-white text-[#1b1c32] shadow-sm dark:bg-[#232645] dark:text-white'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}

          {renderSim(simKind)}
        </div>
      )}

      {/* Completion & Next/Prev Navigation */}
      <footer className="mt-10 flex flex-col gap-4 border-t border-slate-200 pt-6 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
        <button
          type="button"
          onClick={onToggleComplete}
          className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer ${
            isCompleted
              ? 'border border-emerald-400 bg-emerald-50 text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-200'
              : 'aka-gradient-btn'
          }`}
        >
          {isCompleted ? <CheckCircle2 className="h-4 w-4" /> : <Circle className="h-4 w-4" />}
          <span>{isCompleted ? 'Modul sudah selesai' : 'Tandai modul selesai'}</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {onPrev && (
            <button
              type="button"
              onClick={onPrev}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-medium text-[#1b1c32] hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="max-w-[140px] truncate">{prevTitle || 'Sebelumnya'}</span>
            </button>
          )}
          {onNext && (
            <button
              type="button"
              onClick={onNext}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-medium text-[#1b1c32] hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
            >
              <span className="max-w-[140px] truncate">{nextTitle || 'Berikutnya'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </footer>
    </article>
  );
}
