export interface RubricItem {
  aspect: string;
  maxPoints: number;
}

export interface ExamProblem {
  id: string;
  number: number;
  title: string;
  story: string;
  code?: string;
  subQuestions: string[];
  rubric: RubricItem[];
  totalPoints: number;
  solutionSteps: string[];
  correctionNote?: string;
}

// Mirrors SOLUSI-UAS_AKA-FIF-2024_1_e9b8c976.pdf (120 minutes, Open Cheat-Sheet)
export const EXAM_DURATION_SECONDS = 120 * 60;

export const EXAM_PROBLEMS: ExamProblem[] = [
  {
    id: 'uas1',
    number: 1,
    title: 'Memindahkan Tumpukan Piring',
    story:
      'Seorang pekerja restoran memindahkan tumpukan n piring dari baskom (1) ke baskom (3) dengan bantuan baskom (2). Piring kecil selalu berada di atas piring yang lebih besar, dan setiap kali pemindahan hanya boleh memindahkan satu piring.',
    subQuestions: [
      'a. Apa operasi dasar dari permasalahan tersebut?',
      'b. Tuliskan relasi rekurensnya beserta penjelasan singkat tahapan pemindahan.',
      'c. Dengan cara substitusi, hitung T(n) untuk input size n! (Diketahui Σ(j=0..k) 2^j = 2^(k+1) − 1).',
      'd. Berapa banyak operasi pemindahan jika jumlah piring sebanyak 9 buah?',
    ],
    rubric: [
      { aspect: 'Identifikasi operasi dasar', maxPoints: 3 },
      { aspect: 'Relasi rekurens', maxPoints: 5 },
      { aspect: 'Penyelesaian dengan substitusi', maxPoints: 9 },
      { aspect: 'Jumlah operasi pemindahan (n = 9)', maxPoints: 3 },
    ],
    totalPoints: 20,
    solutionSteps: [
      'a. Operasi dasar: pemindahan satu piring.',
      'b. Tahapan: (1) pindahkan n−1 piring dari baskom (1) ke (2) dengan bantuan (3); (2) setelah di baskom (1) tersisa satu piring paling bawah, pindahkan ke baskom (3); (3) pindahkan n−1 piring dari baskom (2) ke (3) dengan bantuan (1). Rekurens: T(1) = 1; T(n) = 2T(n−1) + 1 untuk n > 1.',
      'c. T(n) = 2T(n−1) + 1 = 2²T(n−2) + 2¹ + 2⁰ = 2³T(n−3) + 2² + 2¹ + 2⁰ = 2^i T(n−i) + 2^(i−1) + ... + 2⁰. Basis n − i = 1 ⇒ i = n − 1. Maka T(n) = 2^(n−1)·1 + 2^(n−2) + ... + 2⁰ = Σ(j=0..n−1) 2^j = 2^n − 1.',
      'd. Untuk n = 9: T(9) = 2⁹ − 1 = 512 − 1 = 511 kali pemindahan.',
    ],
    correctionNote:
      'Koreksi terhadap PDF asli: baskom yang tersisa satu piring adalah baskom (1), bukan (3); nilai i adalah n − 1 (bukan n + 1); dan hasil n = 9 adalah 511 (bukan 1023).',
  },
  {
    id: 'uas2',
    number: 2,
    title: 'Analisis Algoritma Apacoba',
    story: 'Perhatikan pseudocode berikut ini:',
    code: `function apacoba(A[0..n-1] : array of real) -> real
  if n == 1 then
    return A[0]
  else
    temp = apacoba(A[0..n-2])
    if temp > A[n-1] then
      return temp
    else
      return A[n-1]`,
    subQuestions: [
      'a. Apa yang dilakukan oleh algoritma apacoba?',
      'b. Apa operasi dasar dari algoritma tersebut?',
      'c. Buat persamaan rekurens untuk algoritma apacoba!',
      'd. Selesaikan dengan persamaan karakteristik hingga solusi khusus dan Big Theta!',
    ],
    rubric: [
      { aspect: 'Penjelasan fungsi apacoba', maxPoints: 4 },
      { aspect: 'Identifikasi operasi dasar', maxPoints: 3 },
      { aspect: 'Relasi rekurens', maxPoints: 4 },
      { aspect: 'Penyelesaian persamaan karakteristik', maxPoints: 9 },
    ],
    totalPoints: 20,
    solutionSteps: [
      'a. Mencari nilai maksimum dari array A yang memiliki n buah elemen.',
      'b. Operasi dasar: perbandingan (temp > A[n−1]).',
      'c. Rekurens: T(1) = 0; T(n) = T(n−1) + 1 untuk n > 1.',
      'd. t_n − t_(n−1) = 1 → (r−1)(r−1) = 0 → r₁ = r₂ = 1 → t_n = c₁ + c₂n. Dengan T(1) = 0 dan T(2) = T(1)+1 = 1 diperoleh c₁ = −1, c₂ = 1. Jadi T(n) = n − 1 ∈ Θ(n).',
    ],
  },
  {
    id: 'uas3',
    number: 3,
    title: 'Analisis Algoritma Coba',
    story: 'Diketahui sebuah algoritma rekursif berikut:',
    code: `function Coba(n : integer) -> integer
  if (n < 1) then
    return 1
  else
    return Coba(n-1) * Coba(n-1) * Coba(n-1)`,
    subQuestions: [
      'a. Apa operasi dasar dari algoritma tersebut?',
      'b. Tentukan relasi rekurensnya!',
      'c. Hitung T(n) dengan menggunakan persamaan karakteristik!',
    ],
    rubric: [
      { aspect: 'Identifikasi operasi dasar', maxPoints: 4 },
      { aspect: 'Relasi rekurens', maxPoints: 6 },
      { aspect: 'Penyelesaian persamaan karakteristik', maxPoints: 10 },
    ],
    totalPoints: 20,
    solutionSteps: [
      'a. Operasi dasar: perkalian (*).',
      'b. P = 3 panggilan, U = n − 1, S = 2 tanda kali. Rekurens: T(0) = 0 (untuk n < 1); T(n) = 3T(n−1) + 2.',
      'c. t_n − 3t_(n−1) = 2 (b = 1, d = 0) → (r−3)(r−1) = 0 → t_n = c₁·3ⁿ + c₂·1ⁿ. Dari T(0) = 0 dan T(1) = 3(0)+2 = 2 didapat c₁ = 1, c₂ = −1. Jadi T(n) = 3ⁿ − 1 ∈ Θ(3ⁿ).',
    ],
  },
  {
    id: 'uas4',
    number: 4,
    title: 'Menyelesaikan Relasi Rekurens',
    story:
      'Diketahui suatu algoritma rekursif dengan relasi rekurens: T(n) = 0 untuk n < 3, dan T(n) = 9T(n/3) + n untuk n ≥ 3.',
    subQuestions: [
      'a. Hitung kompleksitas waktu T(n) dengan metode peubah variabel!',
      'b. Bandingkan kelas asimtotik yang didapat menggunakan Teorema Master!',
    ],
    rubric: [
      { aspect: 'Pengubahan domain variabel', maxPoints: 5 },
      { aspect: 'Perhitungan kompleksitas berbasis domain variabel', maxPoints: 10 },
      { aspect: 'Penyelesaian dengan Teorema Master', maxPoints: 5 },
    ],
    totalPoints: 20,
    solutionSteps: [
      'a. Misal n = 3^k (k = log₃ n). t_k = 9t_(k−1) + 3^k ⇒ t_k − 9t_(k−1) = 3^k ⇒ (r−9)(r−3) = 0 ⇒ t_k = c₁·9^k + c₂·3^k. Kembalikan ke n: T(n) = c₁·9^(log₃ n) + c₂·n = c₁·n² + c₂·n. Dari T(1)=0 dan T(3)=3 didapat c₁=1/2, c₂=−1/2. Jadi T(n) = (1/2)n² − (1/2)n ∈ Θ(n²).',
      'b. Teorema Master: a = 9, b = 3, d = 1 → b^d = 3. Karena a (9) > b^d (3), masuk Kasus 3: Θ(n^(log₃ 9)) = Θ(n²). Hasil cocok!',
    ],
    correctionNote:
      'Koreksi terhadap PDF asli: syarat kondisi ditulis x < 3 dan x ≥ 3, seharusnya n < 3 dan n ≥ 3.',
  },
  {
    id: 'uas5',
    number: 5,
    title: 'Analisis Algoritma findExtreme',
    story: 'Diketahui algoritma berikut (panjang array adalah N = n − m + 1):',
    code: `function findExtreme(arr : array of integer, m, n : integer) -> integer
  if m == n then
    return arr[m]
  else
    mid = (m + n) div 2
    leftExtreme = findExtreme(arr, m, mid)
    rightExtreme = findExtreme(arr, mid+1, n)
    if leftExtreme > rightExtreme then
      return leftExtreme
    else
      return rightExtreme`,
    subQuestions: [
      'a. Apa yang dilakukan oleh algoritma findExtreme?',
      'b. Apa operasi dasar dari algoritma tersebut?',
      'c. Buat persamaan rekurensnya dalam N = n − m + 1.',
      'd. Selesaikan dengan metode peubah variabel hingga solusi khusus dan Big Theta!',
    ],
    rubric: [
      { aspect: 'Penjelasan fungsi findExtreme', maxPoints: 3 },
      { aspect: 'Identifikasi operasi dasar', maxPoints: 3 },
      { aspect: 'Relasi rekurens', maxPoints: 5 },
      { aspect: 'Penyelesaian peubah variabel', maxPoints: 8 },
    ],
    totalPoints: 19,
    solutionSteps: [
      'a. Mencari nilai maksimum dari array arr[m..n] berukuran N.',
      'b. Operasi dasar: perbandingan (leftExtreme > rightExtreme).',
      'c. Rekurens: T(1) = 0; T(N) = 2T(N/2) + 1.',
      'd. Misal N = 2^k → t_k − 2t_(k−1) = 1 → (r−2)(r−1) = 0 → t_k = c₁·2^k + c₂ → T(N) = c₁N + c₂. Dengan T(1)=0 dan T(2)=1 didapat c₁=1, c₂=−1. Maka T(N) = N − 1 ∈ Θ(N).',
    ],
    correctionNote:
      'Catatan bobot asli PDF UAS 2024/2025: total rubrik Soal 5 tertulis 3+3+5+8 = 19 (total keseluruhan 99 poin). Di sini dipertahankan sesuai PDF asli.',
  },
];
