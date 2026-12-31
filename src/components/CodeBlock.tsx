export function CodeBlock({
  code,
  activeLine,
  title,
  compact = false,
}: {
  code: string;
  activeLine?: number;
  title?: string;
  compact?: boolean;
}) {
  const lines = code.split('\n');
  return (
    <div className="my-3 overflow-hidden rounded-xl border border-slate-200 bg-[#f3f4fa] dark:border-slate-800 dark:bg-[#141628]">
      {title && (
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-2 text-xs font-medium text-slate-600 dark:border-slate-800 dark:text-slate-400">
          <span>{title}</span>
        </div>
      )}
      <div className="overflow-x-auto">
        <pre
          className={`font-mono ${
            compact ? 'text-[13px] leading-6 py-2.5' : 'text-[14px] leading-7 py-3.5'
          } text-[#1b1c32] dark:text-[#e6e8f4]`}
        >
          <code>
            {lines.map((line, i) => {
              const lineNo = i + 1;
              const isActive = activeLine === lineNo;
              return (
                <div
                  key={lineNo}
                  className={`flex px-4 transition-colors duration-150 ${
                    isActive
                      ? 'bg-[#6d4aff]/14 text-[#1b1c32] font-medium dark:bg-[#6d4aff]/28 dark:text-white'
                      : ''
                  }`}
                >
                  <span className="mr-4 w-5 shrink-0 select-none text-right text-slate-400 dark:text-slate-500 tabular-nums">
                    {lineNo}
                  </span>
                  <span className="whitespace-pre">{line || ' '}</span>
                </div>
              );
            })}
          </code>
        </pre>
      </div>
    </div>
  );
}
