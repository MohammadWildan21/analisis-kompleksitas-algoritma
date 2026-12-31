import { Printer } from 'lucide-react';

export function CheatSheetView() {
  return (
    <section className="mx-auto max-w-[920px] pb-12">
      <header className="no-print mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800">
        <div>
          <div className="text-[13px] font-semibold text-[#6d4aff] dark:text-[#a78bfa]">
            Lembar Contekan · Siap Cetak A4
          </div>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#1b1c32] dark:text-white">
            Contekan UAS Analisis Kompleksitas Algoritma
          </h1>
          <p className="mt-1 text-[15px] text-slate-600 dark:text-slate-300">
            Ringkasan 1 halaman untuk ujian Open Cheat-Sheet (semua rumus sudah diverifikasi program).
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="aka-gradient-btn inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium whitespace-nowrap cursor-pointer"
        >
          <Printer className="h-4 w-4" />
          <span>Cetak / Simpan PDF</span>
        </button>
      </header>

      <div className="print-only hidden mb-3 border-b border-slate-400 pb-2">
        <div className="text-base font-bold">Contekan UAS — Analisis Kompleksitas Algoritma (AKA Lab)</div>
      </div>

      <div className="print-grid grid gap-4 md:grid-cols-2">
        <div className="print-card rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#16182c]">
          <h2 className="text-sm font-bold text-[#1b1c32] dark:text-white">
            1. Urutan Pertumbuhan & Notasi
          </h2>
          <p className="mt-1.5 font-math text-[15px]">
            1 &lt; log n &lt; n &lt; n log n &lt; n² &lt; n³ &lt; 2ⁿ &lt; 3ⁿ &lt; n!
          </p>
          <ul className="mt-2 space-y-1 text-xs text-slate-700 dark:text-slate-300">
            <li>• <strong>O</strong>: batas atas (≤ c·g(n))</li>
            <li>• <strong>Ω</strong>: batas bawah (≥ c·g(n))</li>
            <li>• <strong>Θ</strong>: batas ketat (O sekaligus Ω)</li>
            <li>• Buang konstanta pengali & suku lebih kecil.</li>
          </ul>
        </div>

        <div className="print-card rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#16182c]">
          <h2 className="text-sm font-bold text-[#1b1c32] dark:text-white">
            2. Aturan Sigma (Iteratif)
          </h2>
          <ul className="mt-2 space-y-1 font-math text-sm text-slate-800 dark:text-slate-200">
            <li>• S1: Σ(i=l..u) 1 = u − l + 1</li>
            <li>• S2: Σ(i=0..n) i = n(n + 1) / 2</li>
            <li>• R1: Σ c·f(i) = c·Σ f(i)</li>
            <li>• R2: Σ (f(i) ± g(i)) = Σ f(i) ± Σ g(i)</li>
            <li>• Geometri: Σ(j=0..k) 2^j = 2^(k+1) − 1</li>
            <li>• Teleskopik: Σ(i=1..n) 1/(i(i+1)) = n/(n+1)</li>
            <li>• Harmonik: 1/2 + 1/3 + ... + 1/n ≈ ln n</li>
          </ul>
        </div>

        <div className="print-card rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#16182c]">
          <h2 className="text-sm font-bold text-[#1b1c32] dark:text-white">
            3. Menyusun Rekurens — Cara O-P-U-S
          </h2>
          <p className="mt-1.5 font-math text-[15px]">T(n) = P · T(U) + S &nbsp;(+ basis)</p>
          <ul className="mt-2 space-y-1 text-xs text-slate-700 dark:text-slate-300">
            <li>• <strong>O</strong>perasi dasar (mis: *, +, &gt;, pindah piring)</li>
            <li>• <strong>P</strong>anggilan rekursif yang tertulis di kode</li>
            <li>• <strong>U</strong>kuran input baru (n−1, ⌊n/2⌋, n/3)</li>
            <li>• <strong>S</strong>isa operasi O di luar panggilan (hitung tanda!)</li>
            <li>• Jebakan: F(n−1)+F(n−1) → Θ(2ⁿ), sedangkan 2·F(n−1) → Θ(n).</li>
          </ul>
        </div>

        <div className="print-card rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#16182c]">
          <h2 className="text-sm font-bold text-[#1b1c32] dark:text-white">
            4. Metode Substitusi (5 Langkah)
          </h2>
          <ol className="mt-2 list-decimal space-y-1 pl-4 text-xs text-slate-700 dark:text-slate-300">
            <li>Tulis 3 baris tanpa menjumlahkan konstanta.</li>
            <li>Ubah koefisien menjadi bentuk pangkat.</li>
            <li>Tulis pola umum ke-i.</li>
            <li>Cari i dari kondisi basis (mis: n − i = 1 ⇒ i = n − 1).</li>
            <li>Substitusi i, pakai basis, lalu jumlahkan deret.</li>
          </ol>
          <p className="mt-2 text-xs font-mono text-slate-600 dark:text-slate-400">
            Cek selalu dengan n = 1, 2, 3!
          </p>
        </div>

        <div className="print-card rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#16182c]">
          <h2 className="text-sm font-bold text-[#1b1c32] dark:text-white">
            5. Persamaan Karakteristik
          </h2>
          <ul className="mt-2 space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
            <li>• <strong>Homogen</strong>: a₀r^k + ... + a_k = 0.</li>
            <li>• <strong>Akar berbeda</strong>: c₁r₁ⁿ + c₂r₂ⁿ + ...</li>
            <li>• <strong>Akar ganda m</strong>: (c₁ + c₂n + ... + c_m n^(m−1)) rⁿ.</li>
            <li>• <strong>Non-homogen bⁿp(n)</strong>: kalikan (r − b)^(d+1) = 0, d = derajat p(n).</li>
            <li>• Konstanta (mis: 1 atau 2) → b = 1, d = 0 → (r − 1)¹.</li>
            <li>• Cari nilai awal tambahan jika jumlah konstanta &gt; basis.</li>
          </ul>
        </div>

        <div className="print-card rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#16182c]">
          <h2 className="text-sm font-bold text-[#1b1c32] dark:text-white">
            6. Peubah Variabel (n = b^k)
          </h2>
          <ol className="mt-2 list-decimal space-y-1 pl-4 text-xs text-slate-700 dark:text-slate-300">
            <li>Lihat pembagi b di T(n/b) → misal n = b^k, k = log_b n.</li>
            <li>Ganti T(b^k) = t_k sehingga b^k / b = b^(k−1).</li>
            <li>Selesaikan t_k dengan persamaan karakteristik.</li>
            <li>Kembalikan t_k → T(n), b^k → n, k → log_b n.</li>
            <li>Gunakan <strong>a^(log_b n) = n^(log_b a)</strong>.</li>
            <li>Pakai nilai awal n = 1 dan n = b (mis: T(1) dan T(3)).</li>
          </ol>
        </div>

        <div className="print-card rounded-xl border border-slate-200 bg-white p-4 md:col-span-2 dark:border-slate-800 dark:bg-[#16182c]">
          <h2 className="text-sm font-bold text-[#1b1c32] dark:text-white">
            7. Teorema Master — T(n) = aT(n/b) + Θ(n^d)
          </h2>
          <div className="mt-2 grid gap-2 sm:grid-cols-3 text-xs">
            <div className="rounded-lg bg-[#f3f4fa] p-2.5 dark:bg-[#101225]">
              <div className="font-mono font-bold">Kasus 1: a &lt; b^d</div>
              <div className="mt-0.5 font-math text-sm">Θ(n^d)</div>
              <div className="text-slate-500 dark:text-slate-400">Kerja akar menang</div>
            </div>
            <div className="rounded-lg bg-[#f3f4fa] p-2.5 dark:bg-[#101225]">
              <div className="font-mono font-bold">Kasus 2: a = b^d</div>
              <div className="mt-0.5 font-math text-sm">Θ(n^d log n)</div>
              <div className="text-slate-500 dark:text-slate-400">Tiap level seimbang</div>
            </div>
            <div className="rounded-lg bg-[#f3f4fa] p-2.5 dark:bg-[#101225]">
              <div className="font-mono font-bold">Kasus 3: a &gt; b^d</div>
              <div className="mt-0.5 font-math text-sm">Θ(n^(log_b a))</div>
              <div className="text-slate-500 dark:text-slate-400">Jumlah daun menang</div>
            </div>
          </div>
          <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
            Ingat: konstanta (+1) artinya d = 0. Tidak berlaku untuk T(n − 1).
          </p>
        </div>

        <div className="print-card rounded-xl border border-amber-300 bg-amber-50/60 p-4 md:col-span-2 dark:border-amber-800/70 dark:bg-amber-950/25">
          <h2 className="text-sm font-bold text-amber-950 dark:text-amber-100">
            8. Daftar Koreksi Penting dari PDF Sumber
          </h2>
          <ul className="mt-2 grid gap-x-6 gap-y-1 text-xs text-amber-950 dark:text-amber-100 sm:grid-cols-2">
            <li>• UAS 1: T(n) = 2ⁿ − 1, i = n − 1, n = 9 → <strong>511</strong> (bukan 1023).</li>
            <li>• UAS 1: Piring tersisa satu di <strong>baskom (1)</strong>, bukan (3).</li>
            <li>• UAS 4: Syarat kondisi seharusnya <strong>n &lt; 3 / n ≥ 3</strong> (bukan x).</li>
            <li>• 03a BinRec: argumen seharusnya <strong>⌊n/2⌋</strong> (bukan ⌊n2⌋).</li>
            <li>• 03a Fibonacci: basis seharusnya <strong>n ≤ 1</strong> (bukan n ≠ 1).</li>
            <li>• 03b Teorema 3: berlaku untuk <strong>non-homogen</strong> (bukan homogen).</li>
            <li>• Iteratif Unique avg: <strong>(1/4)(n² − n + 2)</strong> (bukan +1).</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
