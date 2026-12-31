import type { ModuleData } from './modulesTypes';

export const MODULES_PART_1: ModuleData[] = [
  {
    id: 'dasar',
    number: 1,
    title: 'Dasar Analisis Kompleksitas',
    shortTitle: 'Dasar & Notasi O/Θ',
    summary: 'Ukuran input, operasi dasar, notasi O dan Θ, serta kasus terbaik, terburuk, dan rata-rata.',
    estMinutes: 15,
    sourceRef: 'PDF Iteratif (hal. 4–6, 12–13)',
    materi: {
      analogy:
        'Bayangkan kamu menghitung waktu membaca buku. Kita tidak peduli apakah kamu membaca pakai lampu kuning atau putih, atau merek kacamatamu. Yang menentukan lama tidaknya membaca hanyalah jumlah halaman buku (ukuran input) dan kecepatan membaca satu baris (operasi dasar). Analisis kompleksitas bekerja dengan cara yang sama: mengukur bagaimana kerja algoritma bertambah saat datanya makin besar.',
      intro: [
        'Sebelum menghitung rumus, seorang analis algoritma selalu menjawab tiga pertanyaan sederhana: seberapa besar datanya, langkah apa yang paling sering dikerjakan, dan apakah jumlah langkah itu bergantung pada isi data.',
        'Semua istilah baru dijelaskan pelan-pelan di sini. Tidak apa-apa jika kamu belum pernah melihat simbol Θ (dibaca "big theta") atau O (dibaca "big oh"). Kita baca bersama dari contoh angka kecil.',
      ],
      sections: [
        {
          heading: '1. Ukuran input (n)',
          paragraphs: [
            'Ukuran input adalah angka yang mewakili besarnya data yang masuk ke algoritma. Biasanya ditulis dengan huruf n.',
            'Jika algoritma memproses array A[0..n−1], maka ukuran inputnya adalah n (jumlah elemen). Jika memproses bilangan bulat n untuk dihitung faktorialnya atau panjang binernya, maka ukuran inputnya adalah besar nilai n itu sendiri.',
          ],
          table: {
            headers: ['Masalah', 'Contoh input', 'Ukuran input'],
            rows: [
              ['Mencari nilai terbesar di array', 'A[0..n−1]', 'n (banyak elemen)'],
              ['Perkalian dua matriks persegi', 'A dan B ukuran n × n', 'n (ordo matriks)'],
              ['Menghitung faktorial n!', 'Bilangan bulat n ≥ 0', 'n (nilai bilangan)'],
              ['Menara Hanoi', 'Tumpukan n piring', 'n (banyak piring)'],
              ['Dua loop batas n dan m', 'Batas luar n, dalam m', 'n dan m (dua parameter)'],
            ],
          },
        },
        {
          heading: '2. Operasi dasar (basic operation)',
          paragraphs: [
            'Operasi dasar adalah satu operasi tunggal yang paling menentukan waktu eksekusi. Biasanya letaknya di bagian paling dalam dari loop atau di setiap langkah rekursi.',
            'Contohnya: pada pencarian maksimum, operasi dasarnya perbandingan (A[i] > maxval). Pada faktorial, operasi dasarnya perkalian (*). Pada Menara Hanoi, operasi dasarnya memindahkan satu piring.',
          ],
          callout: {
            title: 'Aturan praktis memilih operasi dasar',
            body: 'Tanyakan: "Operasi apa yang tetap dijalankan paling banyak kali ketika n membesar?" Jangan memilih deklarasi variabel atau return, karena keduanya hanya jalan sekali.',
            tone: 'tip',
          },
        },
        {
          heading: '3. Notasi O dan Θ dengan bahasa sederhana',
          paragraphs: [
            'Misalkan hasil hitunganmu adalah 5n + 10. Saat n = 1000, angka +10 hanya 0,2% dari total kerja. Jadi bagian yang paling menentukan pertumbuhan adalah n, bukan konstanta pengali 5 atau penambah 10.',
            'O(g(n)) artinya "paling cepat tumbuh seperti g(n)" (batas atas). Θ(g(n)) artinya "tumbuh tepat sebanding dengan g(n)" (batas atas sekaligus batas bawah yang ketat). Jika hitungan pasti T(n) = 5n + 10, maka T(n) ∈ O(n) dan juga T(n) ∈ Θ(n).',
          ],
          formula: {
            expr: '5n + 10  →  buang konstanta +10 & pengali 5  →  ((Θ(n)))',
            caption: 'Dari contoh review asimtotik PDF Iteratif hal. 4.',
          },
        },
        {
          heading: '4. Best, Worst, dan Average case',
          paragraphs: [
            'Ada algoritma yang jumlah operasinya selalu sama untuk ukuran n tertentu (contoh: mencari nilai maksimum di array — harus memeriksa semua elemen).',
            'Ada juga algoritma yang bisa berhenti lebih cepat jika beruntung (contoh: Unique yang memeriksa apakah semua elemen array berbeda). Jika A[0] = A[1], ia langsung berhenti setelah 1 perbandingan (best case). Jika semua elemen berbeda, ia memeriksa semua pasangan (worst case). Rata-ratanya disebut average case.',
          ],
        },
      ],
      smallCheck: {
        title: 'Cek cepat: menyederhanakan kelas kompleksitas (dari PDF Iteratif hal. 4)',
        rows: [
          { n: '5n', byCode: 'Suku dominan: n', byFormula: 'O(n), Θ(n)', match: 'Buang pengali 5' },
          { n: 'n + 10', byCode: 'Suku dominan: n', byFormula: 'O(n), Θ(n)', match: 'Buang konstanta +10' },
          { n: '0.6n + 33', byCode: 'Suku dominan: n', byFormula: 'O(n), Θ(n)', match: 'Konstanta desimal tetap dibuang' },
          { n: '5', byCode: 'Tidak bergantung n', byFormula: 'O(1), Θ(1)', match: 'Konstan' },
          { n: 'log₂ n + 1', byCode: 'Suku dominan: log₂ n', byFormula: 'O(log n)', match: 'Logaritmik' },
          { n: '2n³ + n + 5', byCode: 'Pangkat tertinggi: n³', byFormula: 'O(n³), Θ(n³)', match: 'n dan 5 kalah oleh n³' },
          { n: '3 log₂ n + 2n + 3', byCode: '2n tumbuh > log₂ n', byFormula: 'O(n), Θ(n)', match: 'Linear menang atas log' },
        ],
      },
      miniPractice: {
        prompt: 'Jika suatu algoritma melakukan 7n² + 50n + 900 perbandingan, berapa kelas Θ-nya?',
        hint: 'Cari suku yang pangkat n-nya paling besar, lalu abaikan angka di depannya.',
        answer: 'Θ(n²), karena untuk n besar, suku n² jauh melampaui 50n dan 900.',
      },
    },
    teori: {
      definitions: [
        {
          term: 'Big-O — O(g(n))',
          meaning: 't(n) ∈ O(g(n)) bila ada konstanta positif c dan n₀ sehingga 0 ≤ t(n) ≤ c · g(n) untuk semua n ≥ n₀. Menggambarkan batas atas pertumbuhan.',
        },
        {
          term: 'Big-Omega — Ω(g(n))',
          meaning: 't(n) ∈ Ω(g(n)) bila ada konstanta positif c dan n₀ sehingga t(n) ≥ c · g(n) untuk semua n ≥ n₀. Menggambarkan batas bawah pertumbuhan.',
        },
        {
          term: 'Big-Theta — Θ(g(n))',
          meaning: 't(n) ∈ Θ(g(n)) bila t(n) sekaligus berada di O(g(n)) dan Ω(g(n)). Artinya pertumbuhan tepat seorde dengan g(n).',
        },
        {
          term: 'Urutan laju pertumbuhan',
          meaning: '1 < log n < n < n log n < n² < n³ < 2ⁿ < 3ⁿ < n!',
        },
      ],
      theorems: [
        {
          title: '5 Langkah Umum Analisis Algoritma (PDF hal. 6)',
          statement: '1) Tentukan ukuran input. 2) Identifikasi operasi dasar. 3) Cek apakah perlu best/worst/average case. 4) Nyatakan jumlah operasi dalam sigma (iteratif) atau relasi rekurens (rekursif). 5) Tentukan orde pertumbuhannya.',
          whenToUse: 'Selalu dipakai sebagai kerangka jawaban saat ujian agar tidak ada bobot rubrik yang terlewat.',
        },
        {
          title: 'Sifat Suku Dominan',
          statement: 'Untuk polinomial a_k n^k + ... + a_0 dengan a_k > 0, kelas ketatnya selalu Θ(n^k).',
          whenToUse: 'Saat menyederhanakan ekspresi seperti (1/2)n² − (1/2)n atau 2n³ + n + 5.',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Menulis Θ(2n) atau Θ(0.5n²)',
          whyWrong: 'Konstanta pengali tidak mengubah orde pertumbuhan asimtotik.',
          fix: 'Tulis Θ(n) dan Θ(n²).',
        },
        {
          mistake: 'Menjawab "O(n) karena 3 log n + 2n + 3 punya log"',
          whyWrong: 'Banyak pemula salah memilih log n karena terlihat rumit. Padahal n tumbuh jauh lebih cepat daripada log n.',
          fix: 'Bandingkan dengan n = 1024: log₂(1024) = 10, sedangkan 2n = 2048. Jadi Θ(n).',
        },
        {
          mistake: 'Menyebut semua algoritma pasti punya best/worst case berbeda',
          whyWrong: 'Algoritma seperti max dan perkalian matriks selalu melakukan jumlah operasi yang persis sama untuk setiap input berukuran n.',
          fix: 'Tulis bahwa tidak ada perbedaan kasus jika jumlah operasinya hanya bergantung pada n.',
        },
      ],
    },
    matematika: {
      intro: 'Mari kita bandingkan pertumbuhan 3 log₂ n + 2n + 3 secara langsung dengan angka agar kamu yakin kenapa suku 2n yang menang.',
      derivations: [
        {
          title: 'Membuktikan 3 log₂ n + 2n + 3 ∈ O(n)',
          problem: 'Tunjukkan secara aljabar bahwa 3 log₂ n + 2n + 3 ≤ c · n untuk n cukup besar.',
          steps: [
            { label: 'Mulai', expr: 'f(n) = 3 log₂ n + 2n + 3', reason: 'Ekspresi awal dari PDF Iteratif hal. 4.' },
            { label: 'Langkah 1', expr: 'log₂ n ≤ [[n]]   (untuk semua n ≥ 1)', reason: 'Fakta dasar: logaritma selalu lebih kecil atau sama dengan n.' },
            { label: 'Langkah 2', expr: '3 ≤ [[3n]]   (untuk semua n ≥ 1)', reason: 'Karena n ≥ 1, mengalikan kedua ruas dengan 3 memberi 3 ≤ 3n.' },
            { label: 'Langkah 3', expr: 'f(n) ≤ {{3n}} + 2n + {{3n}} = [[8n]]', reason: 'Ganti tiap suku yang lebih kecil dengan kelipatan n, lalu jumlahkan.' },
            { label: 'Kesimpulan', expr: 'f(n) ≤ 8n untuk n ≥ 1  ⇒  ((f(n) ∈ O(n)))', reason: 'Terpenuhi definisi Big-O dengan c = 8 dan n₀ = 1.' },
          ],
        },
      ],
    },
    simulasi: {
      defaultKind: 'growth-chart',
      availableKinds: [{ kind: 'growth-chart', label: 'Grafik Pertumbuhan O' }],
      guidance: 'Geser nilai n untuk melihat betapa cepat 2ⁿ dan n² meninggalkan log n dan n. Gunakan skala logaritmik jika 2ⁿ membuat kurva lain tampak datar.',
    },
  },
  {
    id: 'iteratif',
    number: 2,
    title: 'Analisis Algoritma Iteratif',
    shortTitle: 'Iteratif & Aturan Sigma',
    summary: 'Aturan sigma S1, S2, R1, R2 serta bedah algoritma max, unique, perkalian matriks, biner, dan loop bersarang.',
    estMinutes: 25,
    sourceRef: 'PDF Iteratif (hal. 7–28)',
    materi: {
      analogy:
        'Tanda sigma Σ hanyalah cara ringkas menulis perulangan for dalam bahasa matematika. Setiap kali loop berjalan, kita menambahkan 1 ke hitungan operasi. Jadi menghitung jumlah operasi loop sama seperti menjumlahkan banyak angka 1 di dalam tanda Σ.',
      intro: [
        'Kunci menguasai bab ini cuma empat aturan kecil: S1, S2, R1, dan R2. Dengan empat aturan itu, hampir semua soal loop di ujian bisa diselesaikan tanpa menebak.',
        'Kita akan mulai dari loop tunggal (maximum), loop ganda tidak tetap (Unique & Enigma), loop tiga lapis (Multiply & GE), hingga loop yang membagi dua (Binary).',
      ],
      sections: [
        {
          heading: '1. Empat aturan sigma wajib hafal',
          table: {
            headers: ['Kode', 'Rumus', 'Arti dengan bahasa sederhana'],
            rows: [
              ['S1', 'Σ(i=l sampai u) 1 = u − l + 1', 'Banyak putaran dari l sampai u (inklusif). Selalu tambah 1!'],
              ['S2', 'Σ(i=0 sampai n) i = n(n + 1) / 2', 'Jumlah 1 + 2 + ... + n. Sama dengan sekitar (1/2)n².'],
              ['R1', 'Σ c · f(i) = c · Σ f(i)', 'Konstanta c yang tidak memuat i boleh dikeluarkan ke depan Σ.'],
              ['R2', 'Σ (f(i) ± g(i)) = Σ f(i) ± Σ g(i)', 'Penjumlahan atau pengurangan boleh dipecah jadi dua sigma.'],
            ],
          },
          callout: {
            title: 'Jangan lupa "+1" pada S1!',
            body: 'Berapa banyak angka dari 3 sampai 5? Ada 3 angka (3, 4, 5), bukan 5 − 3 = 2. Rumusnya selalu: batas atas − batas bawah + 1 = 5 − 3 + 1 = 3.',
            tone: 'tip',
          },
        },
        {
          heading: '2. Contoh: maximum (loop tunggal)',
          code: {
            title: 'maximum(A[0..n−1]) — PDF hal. 9',
            content: `function maximum(A[0..n-1])
  maxval ← A[0]
  for i ← 1 to n-1 do
    if A[i] > maxval then
      maxval ← A[i]
  return maxval`,
          },
          paragraphs: [
            'Operasi dasar: perbandingan A[i] > maxval. Loop mulai i = 1 sampai n − 1.',
            'Pakai S1: C(n) = (n − 1) − 1 + 1 = n − 1 ∈ Θ(n).',
          ],
        },
        {
          heading: '3. Contoh: Unique (best, worst, average case)',
          code: {
            title: 'Unique(A[0..n−1]) — PDF hal. 12–16',
            content: `function Unique(A[0..n-1])
  for i ← 0 to n-2 do
    for j ← i+1 to n-1 do
      if A[i] = A[j] then
        return false
  return true`,
          },
          paragraphs: [
            'Best case: A[0] = A[1], berhenti pada perbandingan pertama → C_best(n) = 1 ∈ Θ(1).',
            'Worst case: semua elemen unik (atau yang sama ada di dua indeks paling akhir) → C_worst(n) = n(n − 1)/2 ∈ Θ(n²).',
            'Average case: jika posisi berhenti seragam antara 1 sampai C_worst(n), rata-ratanya (1/4)(n² − n + 2) ∈ Θ(n²). (Lihat catatan koreksi kecil di tab Matematika!)',
          ],
        },
        {
          heading: '4. Contoh: perkalian matriks Multiply',
          code: {
            title: 'Multiply(A, B) ukuran n × n — PDF hal. 17–19',
            content: `function Multiply(A[0..n-1, 0..n-1], B[0..n-1, 0..n-1])
  for i ← 0 to n-1 do
    for j ← 0 to n-1 do
      C[i, j] ← 0.0
      for k ← 0 to n-1 do
        C[i, j] ← C[i, j] + A[i, k] * B[k, j]
  return C`,
          },
          paragraphs: [
            'Tiga loop bersarang masing-masing berputar n kali (dari 0 sampai n − 1). Jadi jumlah perkalian M(n) = n × n × n = n³ dan jumlah penjumlahan A(n) = n³. Keduanya ∈ Θ(n³).',
          ],
        },
        {
          heading: '5. Contoh: panjang biner iteratif (loop membagi 2)',
          code: {
            title: 'Binary(n) — PDF hal. 20–21',
            content: `function Binary(n)
  count ← 1
  while n > 1 do
    count ← count + 1
    n ← floor(n / 2)
  return count`,
          },
          paragraphs: [
            'Setiap putaran, n dipotong setengah. Jika n = 16 = 2⁴, nilainya berubah: 16 → 8 → 4 → 2 → 1 (4 kali masuk badan loop).',
            'Operasi dasar adalah perbandingan n > 1. Pengecekan terjadi saat n = 16, 8, 4, 2 (benar) ditambah 1 kali saat n = 1 (salah). Jadi total perbandingan = ⌊log₂ n⌋ + 1 ∈ Θ(log n).',
          ],
        },
        {
          heading: '6. Ringkasan cepat variasi loop (PDF hal. 25–28)',
          table: {
            headers: ['Pola Loop', 'Hitungan', 'Kompleksitas'],
            rows: [
              ['i = 1..2n, j = 1..n, lalu k = 1..n', '2n² + n', 'Θ(n²)'],
              ['i = 1..2n, j = 1..n, lalu triple loop n', '2n² + n³', 'Θ(n³)'],
              ['i = 1..n, j = 1..m (dua variabel beda)', 'n · m', 'Θ(nm)'],
              ['i = 1; i < n; i = i + 2', '⌈(n − 1)/2⌉', 'Θ(n)'],
              ['i = 1..n, j = 1..n/2', 'n · ⌊n/2⌋', 'Θ(n²)'],
              ['i = 1; i < n; i = i * 2', '⌈log₂ n⌉', 'Θ(log n)'],
              ['i = 1; i < n; i += 2, j = 1; j < i; j++', 'Σ(i ganjil) (i − 1) ≈ n²/4', 'Θ(n²)'],
            ],
          },
        },
      ],
      smallCheck: {
        title: 'Cek Unique(A) dengan n kecil',
        rows: [
          { n: '2', byCode: 'Pasangan: (0,1) → 1 kali', byFormula: '2(1)/2 = 1', match: 'Cocok' },
          { n: '3', byCode: '(0,1),(0,2),(1,2) → 3 kali', byFormula: '3(2)/2 = 3', match: 'Cocok' },
          { n: '4', byCode: '3 + 2 + 1 = 6 kali', byFormula: '4(3)/2 = 6', match: 'Cocok' },
          { n: '5', byCode: '4 + 3 + 2 + 1 = 10 kali', byFormula: '5(4)/2 = 10', match: 'Cocok' },
        ],
      },
      miniPractice: {
        prompt: 'Untuk loop for (i = 1; i < n; i = i * 2), berapa kali badan loop jalan saat n = 16?',
        hint: 'Tuliskan nilai i satu per satu: 1, 2, 4, 8, ... lalu berhenti saat i tidak lagi < 16.',
        answer: '4 kali (i = 1, 2, 4, 8). Saat i menjadi 16, syarat 16 < 16 salah. Cocok dengan log₂(16) = 4.',
      },
    },
    teori: {
      definitions: [
        {
          term: 'Notasi Sigma (Σ)',
          meaning: 'Penjumlahan berulang Σ(i=l..u) f(i) = f(l) + f(l+1) + ... + f(u). Jika l > u, nilainya 0.',
        },
        {
          term: 'Deret Teleskopik',
          meaning: 'Deret yang suku tengahnya saling mencoret, contoh: 1/(i(i+1)) = 1/i − 1/(i+1) sehingga totalnya 1 − 1/(n+1) = n/(n+1).',
        },
      ],
      theorems: [
        {
          title: 'Aturan S1 dan S2',
          statement: 'S1: Σ(i=l..u) 1 = u − l + 1. S2: Σ(i=0..n) i = n(n+1)/2.',
          whenToUse: 'S1 untuk loop yang badannya berisi kerja konstan; S2 untuk loop segitiga (batas dalam bergantung pada i).',
        },
        {
          title: 'Aturan R1 dan R2',
          statement: 'R1 mengeluarkan konstanta pengali terhadap indeks; R2 memecah penjumlahan/pengurangan suku.',
          whenToUse: 'Ketika menyederhanakan ekspresi di dalam sigma dari luar ke dalam.',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Mengeluarkan i keluar dari Σ(i=1..n) i',
          whyWrong: 'i berubah di setiap putaran! Hanya variabel yang TIDAK bergantung pada indeks sigma itu yang boleh dikeluarkan.',
          fix: 'Pada Σ(i=0..n−1) Σ(j=0..n−1) i, i boleh keluar dari Σ_j karena tidak memuat j, tetapi tidak boleh keluar dari Σ_i.',
        },
        {
          mistake: 'Menganggap i = i + 2 mengubah kelas O menjadi O(log n)',
          whyWrong: 'Langkah +2 hanya memotong separuh jumlah iterasi (konstanta 1/2), tetap linear! Yang menjadi logaritmik adalah perkalian/pembagian seperti i = i * 2 atau n = n / 2.',
          fix: 'i += 2 → Θ(n). i *= 2 → Θ(log n).',
        },
        {
          mistake: 'Lupa batas m pada loop i ≤ n dan j ≤ m',
          whyWrong: 'Jika m bukan fungsi dari n, kamu tidak boleh menebak hasilnya Θ(n²).',
          fix: 'Tulis Θ(n · m).',
        },
      ],
    },
    matematika: {
      intro: 'Berikut penurunan baris demi baris dari dua contoh terpenting di PDF Iteratif: Unique(A) dan deret sigma Latihan 1.',
      derivations: [
        {
          title: 'Penurunan Worst Case & Average Case Unique(A)',
          problem: 'Hitung C_worst(n) = Σ(i=0..n−2) Σ(j=i+1..n−1) 1 dan C_avg(n).',
          steps: [
            { label: 'Mulai', expr: 'C_worst(n) = Σ(i=0..n−2) Σ(j=i+1..n−1) 1', reason: 'Loop luar i dari 0 ke n−2, loop dalam j dari i+1 ke n−1.' },
            { label: 'Aturan S1', expr: '= Σ(i=0..n−2) [[(n − 1) − (i + 1) + 1]]', reason: 'Hitung sigma paling dalam dulu memakai batas atas − batas bawah + 1.' },
            { label: 'Rapikan', expr: '= Σ(i=0..n−2) [[(n − i − 1)]]', reason: 'Karena −1 − 1 + 1 = −1.' },
            { label: 'Aturan R2', expr: '= Σ(i=0..n−2) (n − 1) − Σ(i=0..n−2) i', reason: 'Pisahkan suku (n − 1) yang tidak memuat i dari suku i.' },
            { label: 'R1 & S1/S2', expr: '= {{(n − 1)(n − 1)}} − {{(n − 2)(n − 1) / 2}}', reason: 'Sigma pertama punya (n−2)−0+1 = n−1 putaran. Sigma kedua memakai S2 dengan batas atas n−2.' },
            { label: 'Faktorkan', expr: '= (n − 1) [ (n − 1) − (n − 2)/2 ] = [[n(n − 1) / 2]]', reason: 'Karena (2n − 2 − n + 2)/2 = n/2.' },
            { label: 'Rata-rata', expr: 'C_avg(n) = (1 / C_worst) · Σ(i=1..C_worst) i = (C_worst + 1) / 2', reason: 'Rata-rata dari angka 1 sampai C_worst.' },
            { label: 'Substitusi', expr: '= (1/2) [ n(n−1)/2 + 1 ] = [[(1/4)(n² − n + 2)]] ∈ ((Θ(n²)))', reason: 'Samakan penyebut: n(n−1)/2 + 2/2 = (n² − n + 2)/2, lalu dikali 1/2.' },
          ],
          correctionNote:
            'Koreksi kecil dari PDF Iteratif (hal. 16): di slide tertulis (1/4)(n² − n + 1). Aljabar yang benar adalah (1/4)(n² − n + 2), sudah diverifikasi untuk n = 2..12. Kelas asimtotiknya tetap Θ(n²).',
        },
        {
          title: 'Penurunan Panjang Biner Iteratif Binary(n)',
          problem: 'Buktikan jumlah perbandingan n > 1 untuk n = 2^k adalah k + 1.',
          steps: [
            { label: 'Misalkan', expr: 'n₀ = [[2^k]]', reason: 'Mulai dengan angka yang habis dibagi 2 terus agar mudah dilacak.' },
            { label: 'Iterasi 1', expr: 'n₁ = ⌊2^k / 2⌋ = [[2^(k−1)]]', reason: 'Pangkat berkurang 1 setiap kali dibagi 2.' },
            { label: 'Iterasi 2', expr: 'n₂ = [[2^(k−2)]]', reason: 'Pola berlanjut: setelah t langkah, n_t = 2^(k−t).' },
            { label: 'Berhenti', expr: 'n_t = 2^(k−t) = 1  ⇒  [[t = k]]', reason: 'Loop masuk badan sebanyak k kali.' },
            { label: 'Total cek', expr: 'k (benar) + 1 (salah saat n=1) = [[log₂ n + 1]] ∈ ((Θ(log n)))', reason: 'Karena n = 2^k maka k = log₂ n.' },
          ],
        },
      ],
    },
    simulasi: {
      defaultKind: 'nested-loop',
      availableKinds: [
        { kind: 'nested-loop', label: 'Loop Bersarang (Unique)' },
        { kind: 'binary-iter', label: 'Panjang Biner (Iteratif)' },
      ],
      guidance: 'Gunakan tombol Maju untuk melacak satu per satu pasangan (i, j) pada Unique, lalu ganti ke Panjang Biner untuk melihat pembagian n oleh 2 secara langsung.',
    },
  },
  {
    id: 'baca-rekursif',
    number: 3,
    title: 'Membaca Algoritma Rekursif',
    shortTitle: 'Membaca Rekursif',
    summary: 'Cara membaca kode baris per baris, alur turun lalu naik (call stack), serta menebak tugas fungsi (max, min, jumlah, faktorial, pangkat).',
    estMinutes: 20,
    sourceRef: 'PDF 03a & Solusi UAS Soal 2, 5',
    materi: {
      analogy:
        'Rekursi itu seperti meminta teman di baris belakang menghitung berapa orang di belakangnya. Kamu tidak bisa langsung tahu jawabannya, jadi kamu "turun" bertanya ke orang belakang sampai orang paling akhir menjawab "1 orang". Setelah itu jawabannya "naik" kembali ke depan, ditambah 1 di setiap orang.',
      intro: [
        'Banyak mahasiswa bingung saat membaca fungsi rekursif karena fungsi itu memanggil dirinya sendiri. Kuncinya cuma dua bagian: kondisi basis (kapan berhenti) dan langkah rekursif (memanggil versi yang lebih kecil).',
        'Saat dijalankan, rekursi selalu punya dua fase: fase TURUN (menumpuk panggilan di call stack sampai menyentuh basis) dan fase NAIK (menghitung hasil satu per satu sambil melepas tumpukan).',
      ],
      sections: [
        {
          heading: '1. Resep 3 langkah menebak tugas fungsi rekursif',
          bullets: [
            'Langkah A — Lihat basis: kalau input sekecil mungkin (misalnya n = 0, n = 1, atau m == n), fungsi mengembalikan apa?',
            'Langkah B — Uji input kecil: tulis hasil untuk n = 1, 2, 3, 4 di kertas buram.',
            'Langkah C — Lihat penggabungan saat naik: apakah ia mengalikan (faktorial/pangkat), menjumlahkan (sigma/jumlah), atau memilih yang lebih besar (max) / lebih kecil (min)?',
          ],
        },
        {
          heading: '2. Lima fungsi klasik yang wajib dikenali',
          table: {
            headers: ['Fungsi', 'Basis', 'Langkah Rekursif', 'Tugas'],
            rows: [
              ['fac(n)', 'n = 0 → 1', 'fac(n−1) * n', 'Menghitung n!'],
              ['power(x, n)', 'n = 0 → 1', 'x * power(x, n−1)', 'Menghitung xⁿ'],
              ['S(n)', 'n = 1 → 1', 'S(n−1) + n*n*n', 'Jumlah Σ i³ dari 1 sampai n'],
              ['apacoba(A[0..n−1])', 'n = 1 → A[0]', 'max(apacoba(A[0..n−2]), A[n−1])', 'Nilai maksimum array'],
              ['BinRec(n)', 'n = 1 → 1', 'BinRec(⌊n/2⌋) + 1', 'Banyak digit biner n'],
            ],
          },
          callout: {
            title: 'Koreksi salah ketik pada PDF 03a',
            body: 'Pada PDF 03a hal. 16 (BinRec), tertulis BinRec(⌊n2⌋)+1 — tanda bagi "/" hilang. Yang benar adalah BinRec(⌊n/2⌋)+1. Pada hal. 14 (power), pemanggilan seharusnya power(x, n−1). Pada hal. 23 (Fibonacci), basis tertulis "n ≠ 1", seharusnya "n ≤ 1" (yaitu F(0) = 0 dan F(1) = 1).',
            tone: 'correction',
          },
        },
        {
          heading: '3. Membaca alur turun lalu naik pada apacoba (UAS Soal 2)',
          code: {
            title: 'apacoba(A[0..n−1]) — UAS Soal 2',
            content: `function apacoba(A[0..n-1])
  if n == 1 then
    return A[0]
  else
    temp = apacoba(A[0..n-2])
    if temp > A[n-1]
      return temp
    else
      return A[n-1]`,
          },
          paragraphs: [
            'Jika A = [3, 7, 2], program TIDAK langsung membandingkan 3 dan 7! Ia turun dulu: apacoba([3,7,2]) menunggu apacoba([3,7]), yang menunggu apacoba([3]).',
            'Saat basis mengembalikan 3 (naik), barulah dibandingkan 3 > 7 → pilih 7. Lalu naik lagi, bandingkan 7 > 2 → pilih 7. Hasil akhirnya 7, total 2 perbandingan (n − 1).',
          ],
        },
        {
          heading: '4. Menebak max vs min pada divide-and-conquer (UAS Soal 5)',
          code: {
            title: 'findExtreme(arr, m, n) — UAS Soal 5',
            content: `function findExtreme(arr, m, n)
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
          },
          paragraphs: [
            'Perhatikan tanda > pada baris ke-8! Karena ia mengembalikan nilai yang lebih besar, fungsi ini mencari MAKSIMUM. Jika tanda itu diganti <, fungsinya berubah menjadi mencari MINIMUM.',
          ],
        },
      ],
      smallCheck: {
        title: 'Lacak nilai kembalian fungsi untuk n = 1, 2, 3, 4',
        rows: [
          { n: 'fac(n)', byCode: '1, 2, 6, 24', byFormula: 'n!', match: 'Faktorial' },
          { n: 'power(2, n)', byCode: '2, 4, 8, 16', byFormula: '2ⁿ', match: 'Perpangkatan' },
          { n: 'S(n) = Σi³', byCode: '1, 9, 36, 100', byFormula: '(n(n+1)/2)²', match: 'Jumlah kubik' },
          { n: 'BinRec(n)', byCode: '1, 2, 2, 3', byFormula: '⌊log₂ n⌋ + 1', match: 'Panjang biner' },
        ],
      },
      miniPractice: {
        prompt: 'Jika fungsi Misteri(n) memiliki basis if n == 0 return 0 else return A[n-1] + Misteri(n-1), apa tugasnya?',
        hint: 'Uji dengan array A = [4, 5, 2] untuk n = 1, 2, 3.',
        answer: 'Menghitung jumlah (sum) seluruh elemen array A[0..n−1].',
      },
    },
    teori: {
      definitions: [
        {
          term: 'Kasus Basis (Base Case)',
          meaning: 'Kondisi berhenti yang langsung mengembalikan nilai tanpa memanggil diri sendiri. Tanpa basis, rekursi berjalan selamanya (stack overflow).',
        },
        {
          term: 'Call Stack (Tumpukan Panggilan)',
          meaning: 'Struktur LIFO yang menyimpan panggilan yang masih menunggu hasil sub-masalahnya. Saat turun stack bertambah; saat naik stack berkurang.',
        },
      ],
      theorems: [
        {
          title: 'Prinsip Pemanggilan Bersarang',
          statement: 'Setiap baris kode SETELAH panggilan rekursif baru dieksekusi pada fase NAIK setelah panggilan itu selesai.',
          whenToUse: 'Untuk membedakan apakah operasi dilakukan sebelum turun atau setelah naik, dan membaca urutan output.',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Menghitung jumlah perbandingan dari "return" bukan dari tanda ">"',
          whyWrong: 'Pada apacoba, baris return temp dan return A[n−1] berada dalam satu percabangan if-else. Hanya ada SATU perbandingan per panggilan.',
          fix: 'Periksa baris if (temp > A[n−1]) — satu tanda ">" berarti +1.',
        },
        {
          mistake: 'Lupa bahwa findExtreme memakai indeks m..n',
          whyWrong: 'Panjang potongan array bukan n, melainkan N = n − m + 1.',
          fix: 'Ketika m == n, panjangnya N = n − n + 1 = 1.',
        },
      ],
    },
    matematika: {
      intro: 'Mari kita lacak nilai kembalian dan operasi dasar pada fungsi rekursif S(n) dari PDF 03a Latihan 2.',
      derivations: [
        {
          title: 'Analisis S(n) = Σ(i=1..n) i³ (PDF 03a hal. 19)',
          problem: 'function S(n): if n = 1 return 1; else return S(n−1) + n * n * n',
          steps: [
            { label: 'Input', expr: 'Ukuran input = [[n]]', reason: 'Nilai bilangan bulat positif n.' },
            { label: 'Operasi *', expr: 'n * n * n memuat [[2]] tanda perkalian (*)', reason: 'Hati-hati! Ada 3 huruf n, tetapi hanya 2 tanda kali.' },
            { label: 'Basis', expr: 'M(1) = [[0]]', reason: 'Jika n = 1 langsung return 1, tidak ada perkalian.' },
            { label: 'Rekurens', expr: 'M(n) = M(n − 1) + [[2]]', reason: '1 panggilan S(n−1) ditambah 2 perkalian.' },
            { label: 'Hasil', expr: 'M(n) = 2(n − 1) ∈ ((Θ(n)))', reason: 'Cek: n=1→0, n=2→2, n=3→4, n=4→6.' },
          ],
        },
      ],
    },
    simulasi: {
      defaultKind: 'apacoba',
      availableKinds: [
        { kind: 'apacoba', label: 'Apacoba (Max Rekursif)' },
        { kind: 'factorial', label: 'Faktorial fac(n)' },
        { kind: 'bin-rec', label: 'BinRec(n)' },
      ],
      guidance: 'Perhatikan panel Tumpukan Panggilan (Call Stack). Saat turun, frame bertambah; saat menyentuh basis, frame mulai dilepas dan operasi dihitung pada fase naik.',
    },
  },
  {
    id: 'opus',
    number: 4,
    title: 'Menyusun Relasi Rekurens (O-P-U-S)',
    shortTitle: 'Rekurens Cara O-P-U-S',
    summary: 'Metode O-P-U-S (Operasi, Panggilan, Ukuran, Sisa) + basis untuk menyusun T(n) = a·T(ukuran baru) + b tanpa terkena jebakan.',
    estMinutes: 20,
    sourceRef: 'PDF 03a & Solusi UAS Soal 1, 2, 3, 5',
    materi: {
      analogy:
        'Menyusun relasi rekurens itu seperti menghitung biaya renovasi rumah bertingkat: total biaya lantai ke-n sama dengan (jumlah sub-tim yang dipanggil) dikali (biaya sub-lantai yang lebih kecil) ditambah (biaya sisa pekerjaan di lantai sekarang).',
      intro: [
        'Agar tidak salah menyusun T(n) saat ujian, pakai singkatan sederhana ini: O-P-U-S.',
        'Setiap kali melihat soal kode rekursif, tulis empat huruf ini di kertas buram: O (Operasi dasar), P (banyak Panggilan rekursif), U (Ukuran input baru), S (Sisa pekerjaan di luar panggilan), ditambah kondisi Basis.',
      ],
      sections: [
        {
          heading: '1. Template rumus O-P-U-S',
          formula: {
            expr: 'T(n) = ((P)) · T({{U}}) + [[S]]   (ditambah kondisi basis)',
            caption: 'Bentuk umum relasi rekurens untuk setiap algoritma rekursif.',
          },
          table: {
            headers: ['Huruf', 'Pertanyaan yang dijawab', 'Contoh di Coba(n)'],
            rows: [
              ['O — Operasi', 'Operasi dasar apa yang dihitung?', 'Perkalian (*)'],
              ['P — Panggilan', 'Berapa kali fungsi memanggil dirinya sendiri?', '3 (ditulis Coba(n−1) * Coba(n−1) * Coba(n−1))'],
              ['U — Ukuran', 'Apa argumen yang masuk ke panggilan itu?', 'n − 1'],
              ['S — Sisa', 'Berapa banyak operasi O di luar panggilan?', '2 (ada dua tanda *)'],
              ['Basis', 'Kapan berhenti dan berapa nilai O di situ?', 'n < 1 → T(0) = 0'],
            ],
          },
        },
        {
          heading: '2. Dua jebakan paling sering saat UAS!',
          callout: {
            title: 'Jebakan 1: Hitung tanda operasi, bukan jumlah suku!',
            body: 'Pada Coba(n−1) * Coba(n−1) * Coba(n−1), ada 3 suku, tetapi tanda * cuma ada 2! Jadi S = 2, bukan 3. Sama halnya pada n * n * n di PDF 03a: 3 faktor, tetapi 2 tanda *.',
            tone: 'info',
          },
          paragraphs: [
            'Jebakan 2: Hitung jumlah panggilan yang TERTULIS di kode! Bandingkan dua baris ini:',
            '• return F(n−1) + F(n−1) → tertulis 2 panggilan, jadi P = 2, S = 1. Rekurens: T(n) = 2T(n−1) + 1 (eksponensial Θ(2ⁿ)!).',
            '• return 2 * F(n−1) → tertulis 1 panggilan, jadi P = 1, S = 1. Rekurens: T(n) = T(n−1) + 1 (linear Θ(n)!).',
            'Secara nilai matematika keduanya sama, tetapi kecepatan eksekusinya sangat jauh berbeda!',
          ],
        },
        {
          heading: '3. O-P-U-S pada Menara Hanoi (UAS Soal 1)',
          paragraphs: [
            'Untuk memindahkan n piring dari baskom (1) ke baskom (3) dengan bantuan baskom (2):',
            '1) Pindahkan (n − 1) piring teratas dari baskom (1) ke baskom (2), memakai baskom (3) sebagai bantuan.',
            '2) Setelah di baskom (1) tersisa satu piring paling bawah (piring terbesar), pindahkan piring itu dari baskom (1) ke baskom (3).',
            '3) Pindahkan (n − 1) piring dari baskom (2) ke baskom (3), memakai baskom (1) sebagai bantuan.',
            'O = pemindahan piring, P = 2, U = n − 1, S = 1, Basis T(1) = 1. Jadi T(n) = 2T(n−1) + 1.',
          ],
          callout: {
            title: 'Koreksi penting Solusi UAS Soal 1',
            body: 'Di dokumen Solusi UAS hal. 2 tertulis "setelah di baskom (3) hanya tersisa satu piring paling bawah" — itu salah ketik. Yang tersisa satu piring terbesar sebelum dipindah adalah baskom (1), bukan baskom (3)!',
            tone: 'correction',
          },
        },
      ],
      smallCheck: {
        title: 'Bandingkan T(n) dengan hitungan program langsung',
        rows: [
          { n: 'Hanoi(3)', byCode: '7 pemindahan', byFormula: '2T(2)+1 = 2(3)+1 = 7', match: 'Cocok' },
          { n: 'Coba(2)', byCode: '8 perkalian', byFormula: '3T(1)+2 = 3(2)+2 = 8', match: 'Cocok' },
          { n: 'Apacoba(4)', byCode: '3 perbandingan', byFormula: 'T(3)+1 = 2+1 = 3', match: 'Cocok' },
          { n: 'findExtreme(8)', byCode: '7 perbandingan', byFormula: '2T(4)+1 = 2(3)+1 = 7', match: 'Cocok' },
        ],
      },
      miniPractice: {
        prompt: 'Susun relasi rekurens untuk: if n == 0 return 1 else return G(n-1) + G(n-1) + G(n-1) (operasi dasar: penjumlahan).',
        hint: 'Hitung berapa kali G(n−1) ditulis (P) dan berapa tanda + yang terlihat (S).',
        answer: 'T(0) = 0, T(n) = 3T(n − 1) + 2 untuk n > 0.',
      },
    },
    teori: {
      definitions: [
        {
          term: 'Relasi Rekurens',
          meaning: 'Persamaan yang menyatakan nilai T(n) menggunakan nilai T pada ukuran input yang lebih kecil.',
        },
        {
          term: 'Kondisi Basis (Initial Condition)',
          meaning: 'Nilai T untuk ukuran input terkecil yang menghentikan penguraian rekurens. Tanpa basis, solusi khusus tidak bisa dicari.',
        },
      ],
      theorems: [
        {
          title: 'Prinsip Penjumlahan Kerja Total',
          statement: 'Jika suatu panggilan memecah masalah menjadi a sub-masalah independen masing-masing berukuran u, dan melakukan kerja tambahan f(n), maka T(n) = a · T(u) + f(n).',
          whenToUse: 'Selalu dipakai saat menerjemahkan kode rekursif ke persamaan matematika.',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Mengisi basis T(1) = 1 padahal operasi dasarnya bukan dieksekusi di basis',
          whyWrong: 'Pada apacoba, saat n = 1 langsung return A[0] tanpa perbandingan (>). Jadi T(1) = 0, bukan 1. Pada Menara Hanoi, saat n = 1 tetap memindahkan 1 piring, jadi T(1) = 1.',
          fix: 'Selalu baca baris di dalam blok if basis: apakah operasi O muncul di situ?',
        },
        {
          mistake: 'Menulis T(n) = T(n−1) + T(n−1) + 2 untuk F(n−1) + F(n−1)',
          whyWrong: 'Tanda + hanya satu.',
          fix: 'S = 1, sehingga T(n) = 2T(n−1) + 1.',
        },
      ],
    },
    matematika: {
      intro: 'Mari kita bandingkan penurunan O-P-U-S untuk dua fungsi yang tampak mirip tetapi punya kompleksitas berbeda drastis.',
      derivations: [
        {
          title: 'F(n−1) + F(n−1) vs 2 * F(n−1)',
          problem: 'Bandingkan operasi penjumlahan pada G1(n) = G1(n−1) + G1(n−1) dan perkalian pada G2(n) = 2 * G2(n−1), dengan basis n = 0 mengembalikan 1.',
          steps: [
            { label: 'G1 (O-P-U-S)', expr: 'O="+", P=[[2]], U=n−1, S=[[1]]  ⇒  T₁(n) = 2T₁(n−1) + 1, T₁(0) = 0', reason: 'Fungsi dipanggil dua kali di kode; keduanya benar-benar dieksekusi.' },
            { label: 'Hasil G1', expr: 'T₁(n) = [[2ⁿ − 1]] ∈ ((Θ(2ⁿ)))', reason: 'Untuk n = 10 ada 1.023 penjumlahan!' },
            { label: 'G2 (O-P-U-S)', expr: 'O="*", P=[[1]], U=n−1, S=[[1]]  ⇒  T₂(n) = T₂(n−1) + 1, T₂(0) = 0', reason: 'Fungsi hanya dipanggil sekali, hasilnya tinggal dikali 2.' },
            { label: 'Hasil G2', expr: 'T₂(n) = [[n]] ∈ ((Θ(n)))', reason: 'Untuk n = 10 hanya 10 perkalian! Selisih lebih dari 100 kali lipat.' },
          ],
        },
      ],
    },
    simulasi: {
      defaultKind: 'hanoi',
      availableKinds: [
        { kind: 'hanoi', label: 'Menara Hanoi (1–9 piring)' },
        { kind: 'rec-tree', label: 'Pohon Rekursi n−1 vs n/2' },
      ],
      guidance: 'Jalankan Menara Hanoi untuk n = 3 atau n = 4 dan amati saat piring terbesar berpindah: pastikan kamu melihat baskom (1) menyisakan satu piring sebelum dipindah ke baskom (3).',
    },
  },
];
