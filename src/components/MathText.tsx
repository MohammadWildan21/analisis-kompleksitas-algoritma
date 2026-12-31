import React from 'react';

export interface MathStep {
  label?: string;
  /** Plain formula string with optional [[highlight]] / {{blue}} / ((purple)) markers */
  expr: string;
  reason: string;
}

/**
 * Renders inline math expressions safely (no dangerouslySetInnerHTML).
 * Supports highlight markers:
 *  - [[...]] -> amber highlight (changed term between steps)
 *  - {{...}} -> blue highlight (substitution / focus)
 *  - ((...)) -> purple highlight (key result / rule)
 */
interface MathToken {
  kind: 'text' | 'amber' | 'blue' | 'purple';
  value: string;
}

function tokenizeMath(text: string): MathToken[] {
  const tokens: MathToken[] = [];
  let i = 0;
  let buf = '';

  const flush = () => {
    if (buf) {
      tokens.push({ kind: 'text', value: buf });
      buf = '';
    }
  };

  while (i < text.length) {
    const pair = text.slice(i, i + 2);
    let open = '';
    let close = '';
    let kind: MathToken['kind'] = 'text';

    if (pair === '[[') {
      open = '[';
      close = ']';
      kind = 'amber';
    } else if (pair === '{{') {
      open = '{';
      close = '}';
      kind = 'blue';
    } else if (pair === '((') {
      open = '(';
      close = ')';
      kind = 'purple';
    }

    if (kind !== 'text') {
      let depth = 0;
      let j = i + 2;
      let found = -1;
      while (j < text.length) {
        const ch = text[j];
        if (ch === open) {
          depth += 1;
        } else if (ch === close) {
          if (depth === 0 && text[j + 1] === close) {
            found = j;
            break;
          }
          if (depth > 0) {
            depth -= 1;
          } else {
            break;
          }
        }
        j += 1;
      }

      if (found !== -1) {
        flush();
        tokens.push({ kind, value: text.slice(i + 2, found) });
        i = found + 2;
        continue;
      }
    }

    buf += text[i];
    i += 1;
  }

  flush();
  return tokens;
}

export function FormulaText({ text, className = '' }: { text: string; className?: string }) {
  const parts = tokenizeMath(text);
  return (
    <span className={`font-math tracking-[0.01em] ${className}`}>
      {parts.map((part, idx) => {
        if (part.kind === 'amber') {
          return (
            <mark key={idx} className="math-change">
              {part.value}
            </mark>
          );
        }
        if (part.kind === 'blue') {
          return (
            <mark key={idx} className="math-change-blue">
              {part.value}
            </mark>
          );
        }
        if (part.kind === 'purple') {
          return (
            <mark key={idx} className="math-change-purple">
              {part.value}
            </mark>
          );
        }
        return <React.Fragment key={idx}>{part.value}</React.Fragment>;
      })}
    </span>
  );
}

export function FormulaDisplay({
  text,
  caption,
}: {
  text: string;
  caption?: string;
}) {
  return (
    <figure className="my-4 rounded-xl border border-slate-200 bg-white px-4 py-3.5 dark:border-slate-800 dark:bg-[#16182c]">
      <div className="math-scroll whitespace-nowrap py-0.5 text-[1.05rem] sm:text-[1.125rem] text-[#1b1c32] dark:text-[#eef0fa]">
        <FormulaText text={text} />
      </div>
      {caption && (
        <figcaption className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

export function StepDerivation({
  title,
  steps,
  visibleCount,
  onRevealNext,
  onRevealAll,
  onReset,
}: {
  title: string;
  steps: MathStep[];
  visibleCount?: number;
  onRevealNext?: () => void;
  onRevealAll?: () => void;
  onReset?: () => void;
}) {
  const count = visibleCount ?? steps.length;
  const shown = steps.slice(0, count);
  const hasMore = count < steps.length;

  return (
    <div className="my-5 rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#16182c]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
        <h4 className="text-[15px] font-semibold text-[#1b1c32] dark:text-[#eef0fa]">
          {title}
        </h4>
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          <span>
            Langkah {shown.length} / {steps.length}
          </span>
        </div>
      </div>

      <ol className="divide-y divide-slate-100 dark:divide-slate-800/70">
        {shown.map((s, idx) => (
          <li key={idx} className="px-4 py-3.5">
            <div className="flex flex-col gap-1.5 sm:flex-row sm:items-baseline sm:gap-4">
              <span className="shrink-0 text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums sm:w-20">
                {s.label || `Baris ${idx + 1}`}
              </span>
              <div className="min-w-0 flex-1">
                <div className="math-scroll pb-1 text-[1.02rem] sm:text-[1.1rem] text-[#1b1c32] dark:text-[#eef0fa]">
                  <FormulaText text={s.expr} />
                </div>
                <p className="mt-1 text-[0.94rem] leading-relaxed text-slate-600 dark:text-slate-300">
                  {s.reason}
                </p>
              </div>
            </div>
          </li>
        ))}
      </ol>

      {(onRevealNext || onRevealAll || onReset) && (
        <div className="flex flex-wrap items-center gap-2 border-t border-slate-200 px-4 py-3 dark:border-slate-800">
          {hasMore && onRevealNext && (
            <button
              type="button"
              onClick={onRevealNext}
              className="aka-gradient-btn rounded-lg px-4 py-2 text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer"
            >
              Tampilkan langkah berikut
            </button>
          )}
          {hasMore && onRevealAll && (
            <button
              type="button"
              onClick={onRevealAll}
              className="rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-medium text-[#1b1c32] hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Tampilkan semua
            </button>
          )}
          {count > 1 && onReset && (
            <button
              type="button"
              onClick={onReset}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:text-[#1b1c32] dark:text-slate-400 dark:hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              Ulang dari awal
            </button>
          )}
        </div>
      )}
    </div>
  );
}
