import { useEffect, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ClipboardList,
  FileText,
  HelpCircle,
  Menu,
  Moon,
  Sun,
  X,
} from 'lucide-react';
import { CheatSheetView } from './components/CheatSheetView';
import { ExamModeView } from './components/ExamModeView';
import { ModuleView } from './components/ModuleView';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { QuestionBankView } from './components/QuestionBankView';
import { MODULES } from './data/modules';
import { QUESTIONS } from './data/questions';
import { loadProgress, saveProgress, type ProgressState } from './lib/storage';

export default function App() {
  const [progress, setProgress] = useState<ProgressState>(() => loadProgress().state);
  const [menuOpen, setMenuOpen] = useState(false);
  const [bankModuleFilter, setBankModuleFilter] = useState('all');

  useEffect(() => {
    const root = document.documentElement;
    if (progress.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [progress.darkMode]);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const activeIdx = Math.max(
    0,
    MODULES.findIndex((m) => m.id === progress.activeModuleId)
  );
  const activeMod = MODULES[activeIdx];
  const completionPct = Math.round((progress.completedModules.length / MODULES.length) * 100);

  const selectModule = (id: string) => {
    setProgress((p) => ({ ...p, activeView: 'learn', activeModuleId: id }));
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const selectView = (view: ProgressState['activeView']) => {
    setProgress((p) => ({ ...p, activeView: view }));
    if (view === 'bank') setBankModuleFilter('all');
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleModuleComplete = (id: string) => {
    setProgress((p) => {
      const exists = p.completedModules.includes(id);
      return {
        ...p,
        completedModules: exists
          ? p.completedModules.filter((x) => x !== id)
          : [...p.completedModules, id],
      };
    });
  };

  const markQuestionSolved = (id: string) => {
    setProgress((p) =>
      p.solvedQuestions.includes(id)
        ? p
        : { ...p, solvedQuestions: [...p.solvedQuestions, id] }
    );
  };

  const sidebarContent = (
    <div className="flex h-full flex-col">
      {/* Progress Summary */}
      <div className="border-b border-slate-200 px-4 py-4 dark:border-slate-800">
        <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-400 tabular-nums">
          <span>Progres Modul</span>
          <span>
            {progress.completedModules.length} / {MODULES.length} selesai
          </span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
          <div
            className="aka-gradient h-full rounded-full transition-all duration-200"
            style={{ width: `${completionPct}%` }}
          />
        </div>
      </div>

      {/* Navigation Sections */}
      <nav aria-label="Daftar modul dan menu belajar" className="flex-1 overflow-y-auto px-3 py-4">
        <div className="px-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
          Modul Belajar
        </div>
        <ul className="mt-2 space-y-1">
          {MODULES.map((m) => {
            const isActive = progress.activeView === 'learn' && activeMod.id === m.id;
            const isDone = progress.completedModules.includes(m.id);
            return (
              <li key={m.id}>
                <button
                  type="button"
                  onClick={() => selectModule(m.id)}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[14px] transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#6d4aff]/12 font-semibold text-[#5b21b6] dark:bg-[#6d4aff]/24 dark:text-[#ddd6fe]'
                      : 'text-slate-700 hover:bg-slate-200/60 dark:text-slate-300 dark:hover:bg-slate-800/70'
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-mono tabular-nums ${
                      isDone
                        ? 'bg-emerald-600 text-white'
                        : isActive
                        ? 'bg-[#6d4aff] text-white'
                        : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                    }`}
                  >
                    {isDone ? <CheckCircle2 className="h-3.5 w-3.5" /> : m.number}
                  </span>
                  <span className="truncate">{m.shortTitle}</span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="mt-6 px-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
          Latihan & Ujian
        </div>
        <ul className="mt-2 space-y-1">
          <li>
            <button
              type="button"
              onClick={() => selectView('bank')}
              className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-[14px] cursor-pointer ${
                progress.activeView === 'bank'
                  ? 'bg-[#6d4aff]/12 font-semibold text-[#5b21b6] dark:bg-[#6d4aff]/24 dark:text-[#ddd6fe]'
                  : 'text-slate-700 hover:bg-slate-200/60 dark:text-slate-300 dark:hover:bg-slate-800/70'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <HelpCircle className="h-4 w-4 shrink-0" />
                <span>Bank Soal</span>
              </span>
              <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {progress.solvedQuestions.length}/{QUESTIONS.length}
              </span>
            </button>
          </li>
          <li>
            <button
              type="button"
              onClick={() => selectView('exam')}
              className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[14px] cursor-pointer ${
                progress.activeView === 'exam'
                  ? 'bg-[#6d4aff]/12 font-semibold text-[#5b21b6] dark:bg-[#6d4aff]/24 dark:text-[#ddd6fe]'
                  : 'text-slate-700 hover:bg-slate-200/60 dark:text-slate-300 dark:hover:bg-slate-800/70'
              }`}
            >
              <ClipboardList className="h-4 w-4 shrink-0" />
              <span>Mode Ujian UAS</span>
            </button>
          </li>
          <li>
            <button
              type="button"
              onClick={() => selectView('cheatsheet')}
              className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[14px] cursor-pointer ${
                progress.activeView === 'cheatsheet'
                  ? 'bg-[#6d4aff]/12 font-semibold text-[#5b21b6] dark:bg-[#6d4aff]/24 dark:text-[#ddd6fe]'
                  : 'text-slate-700 hover:bg-slate-200/60 dark:text-slate-300 dark:hover:bg-slate-800/70'
              }`}
            >
              <FileText className="h-4 w-4 shrink-0" />
              <span>Contekan Cetak</span>
            </button>
          </li>
        </ul>
      </nav>

      <div className="border-t border-slate-200 px-3 py-3 empty:hidden dark:border-slate-800">
        <PWAInstallButton variant="sidebar" />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f8f8fc] text-[#1b1c32] dark:bg-[#0f1020] dark:text-[#e6e8f4]">
      {/* Gradient Top Header */}
      <header className="no-print aka-gradient sticky top-0 z-40 h-14 text-white">
        <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-4 px-4 lg:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/15 hover:bg-white/25 lg:hidden cursor-pointer"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <button
              type="button"
              onClick={() => selectView('learn')}
              className="flex items-center gap-2 font-bold tracking-tight text-lg whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BookOpen className="h-5 w-5 shrink-0" />
              <span>AKA Lab</span>
            </button>
          </div>

          <div className="hidden md:flex items-center gap-6 text-sm font-medium text-white/95">
            <button
              type="button"
              onClick={() => selectView('learn')}
              className={`whitespace-nowrap shrink-0 hover:underline cursor-pointer ${
                progress.activeView === 'learn' ? 'underline underline-offset-4' : ''
              }`}
            >
              Modul
            </button>
            <button
              type="button"
              onClick={() => selectView('bank')}
              className={`whitespace-nowrap shrink-0 hover:underline cursor-pointer ${
                progress.activeView === 'bank' ? 'underline underline-offset-4' : ''
              }`}
            >
              Bank Soal
            </button>
            <button
              type="button"
              onClick={() => selectView('exam')}
              className={`whitespace-nowrap shrink-0 hover:underline cursor-pointer ${
                progress.activeView === 'exam' ? 'underline underline-offset-4' : ''
              }`}
            >
              Mode Ujian
            </button>
            <button
              type="button"
              onClick={() => selectView('cheatsheet')}
              className={`whitespace-nowrap shrink-0 hover:underline cursor-pointer ${
                progress.activeView === 'cheatsheet' ? 'underline underline-offset-4' : ''
              }`}
            >
              Contekan
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton variant="header" />
            <button
              type="button"
              onClick={() => setProgress((p) => ({ ...p, darkMode: !p.darkMode }))}
              aria-label={progress.darkMode ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
              className="inline-flex h-9 items-center gap-2 rounded-lg bg-white/15 px-3 text-sm font-medium hover:bg-white/25 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {progress.darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              <span className="hidden sm:inline">{progress.darkMode ? 'Terang' : 'Gelap'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="no-print fixed inset-0 top-14 z-30 flex lg:hidden">
          <div className="h-full w-72 max-w-[85vw] border-r border-slate-200 bg-[#f8f8fc] shadow-lg dark:border-slate-800 dark:bg-[#0f1020]">
            {sidebarContent}
          </div>
          <button
            type="button"
            aria-label="Tutup menu"
            className="flex-1 bg-black/40 cursor-pointer"
            onClick={() => setMenuOpen(false)}
          />
        </div>
      )}

      {/* Main Layout */}
      <div className="mx-auto flex max-w-[1440px]">
        {/* Desktop Sidebar */}
        <aside className="no-print hidden lg:block w-68 shrink-0 border-r border-slate-200 dark:border-slate-800 sticky top-14 h-[calc(100vh-3.5rem)]">
          {sidebarContent}
        </aside>

        {/* Plain Reading Area */}
        <main className="min-w-0 flex-1 px-4 py-7 sm:px-8 lg:px-10">
          {progress.activeView === 'learn' && (
            <ModuleView
              mod={activeMod}
              isCompleted={progress.completedModules.includes(activeMod.id)}
              onToggleComplete={() => toggleModuleComplete(activeMod.id)}
              onPrev={activeIdx > 0 ? () => selectModule(MODULES[activeIdx - 1].id) : undefined}
              onNext={
                activeIdx < MODULES.length - 1
                  ? () => selectModule(MODULES[activeIdx + 1].id)
                  : undefined
              }
              prevTitle={activeIdx > 0 ? MODULES[activeIdx - 1].shortTitle : undefined}
              nextTitle={
                activeIdx < MODULES.length - 1 ? MODULES[activeIdx + 1].shortTitle : undefined
              }
              onOpenBankForModule={(modId) => {
                setBankModuleFilter(modId);
                setProgress((p) => ({ ...p, activeView: 'bank' }));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}

          {progress.activeView === 'bank' && (
            <QuestionBankView
              key={bankModuleFilter}
              solvedIds={progress.solvedQuestions}
              onMarkSolved={markQuestionSolved}
              initialModuleFilter={bankModuleFilter}
            />
          )}

          {progress.activeView === 'exam' && (
            <ExamModeView
              drafts={progress.examDrafts}
              scores={progress.examScores}
              onDraftChange={(problemId, text) =>
                setProgress((p) => ({
                  ...p,
                  examDrafts: { ...p.examDrafts, [problemId]: text },
                }))
              }
              onScoreChange={(key, val) =>
                setProgress((p) => ({
                  ...p,
                  examScores: { ...p.examScores, [key]: val },
                }))
              }
            />
          )}

          {progress.activeView === 'cheatsheet' && <CheatSheetView />}
        </main>
      </div>
      <OfflineIndicator />
    </div>
  );
}
