import { useState } from 'react';
import { Download, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton({ variant = 'header' }: { variant?: 'header' | 'sidebar' }) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  const baseCls =
    variant === 'header'
      ? 'inline-flex h-9 items-center gap-1.5 rounded-lg bg-white/15 px-2.5 text-sm font-medium text-white hover:bg-white/25 whitespace-nowrap shrink-0 cursor-pointer'
      : 'flex w-full items-center gap-2.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-left text-[13.5px] font-medium text-[#1b1c32] hover:bg-slate-100 dark:border-slate-700 dark:bg-[#16182c] dark:text-slate-100 dark:hover:bg-slate-800 cursor-pointer';

  if (isInstallable) {
    return (
      <button type="button" onClick={install} className={baseCls} aria-label="Pasang aplikasi AKA Lab">
        <Download className="h-4 w-4 shrink-0" />
        <span className={variant === 'header' ? 'hidden sm:inline' : ''}>Pasang</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={baseCls}
          aria-label="Cara memasang AKA Lab di iPhone atau iPad"
        >
          <Download className="h-4 w-4 shrink-0" />
          <span className={variant === 'header' ? 'hidden sm:inline' : ''}>Pasang</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Panduan pasang aplikasi di iOS"
          >
            <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-5 text-[#1b1c32] shadow-xl dark:border-slate-700 dark:bg-[#16182c] dark:text-white">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold">Pasang AKA Lab di Layar Utama</h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Tutup panduan"
                  className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-slate-700 dark:text-slate-300">
                <li>
                  Ketuk tombol <strong>Bagikan (Share)</strong> di bilah Safari.
                </li>
                <li>
                  Gulir ke bawah lalu pilih <strong>Tambahkan ke Layar Utama (Add to Home Screen)</strong>.
                </li>
                <li>
                  Ketuk <strong>Tambah</strong> untuk membuka AKA Lab seperti aplikasi.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="aka-gradient-btn mt-4 w-full rounded-lg py-2 text-sm font-medium cursor-pointer"
              >
                Mengerti
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
