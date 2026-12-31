import type { ModuleData } from './modulesTypes';

export const MODULES_PART_2: ModuleData[] = [
  {
    id: 'substitusi',
    number: 5,
    title: 'Metode Substitusi (Backward Substitution)',
    shortTitle: 'Substitusi',
    summary: 'Teknik membuka rekurens baris demi baris tanpa menjumlahkan konstanta terlalu dini sampai menemukan pola ke-i.',
    estMinutes: 25,
    sourceRef: 'PDF 03a (hal. 7–17) & Solusi UAS Soal 1',
    materi: {
      analogy:
        'Substitusi itu seperti membuka boneka Matryoshka (boneka Rusia) satu per satu. Setiap kali dibuka, di dalamnya muncul boneka yang lebih kecil beserta sebuah catatan angka di sampingnya. Jangan langsung menjumlahkan angkanya—kumpulkan saja berjajar agar polanya terlihat jelas.',
      intro: [
        'Metode substitusi adalah cara paling ramah untuk pemula karena tidak perlu menghafal rumus akar atau matriks.',
        'Ikuti 5 langkah tetap berikut: (1) tulis 3 baris pertama tanpa menjumlahkan konstanta, (2) ubah koefisien menjadi bentuk pangkat, (3) tulis pola umum ke-i, (4) cari i dari kondisi basis, (5) jumlahkan deret yang terbentuk.',
      ],
      sections: [
        {
          heading: '1. Kenapa tidak boleh langsung menjumlahkan?',
          paragraphs: [
            'Misalkan T(n) = 2T(n−1) + 1. Jika kamu menjumlahkan 2 + 1 menjadi 3, lalu 4 + 3 menjadi 7, kamu akan kesulitan melihat pola ke-i.',
            'Sebaliknya, biarkan tetap tertulis 2² T(n−2) + 2¹ + 2⁰, lalu 2³ T(n−3) + 2² + 2¹ + 2⁰. Polanya langsung "berteriak" di depan mata!',
          ],
        },
        {
          heading: '2. Rumus deret yang paling sering muncul',
          table: {
            headers: ['Deret', 'Hasil Tertutup', 'Sering muncul di'],
            rows: [
              ['1 + 1 + ... + 1 (i kali)', 'i', 'fac(n), power(x,n), BinRec(n)'],
              ['1 + 2 + 3 + ... + n', 'n(n + 1) / 2', 't(n) = t(n−1) + n'],
              ['2⁰ + 2¹ + ... + 2^(k)', '2^(k+1) − 1', 'Menara Hanoi, pohon biner'],
              ['1/2 + 1/3 + ... + 1/n', '≈ ln n (deret harmonik)', 't(n) = t(n−1) + 2/n'],
            ],
          },
          callout: {
            title: 'Koreksi fatal pada Solusi UAS Soal 1!',
            body: 'Di dokumen Solusi UAS hal. 2, tertulis: "n − i = 1 ⇒ i = n + 1" lalu "T(n) = 2^(n+1) − 1", sehingga untuk n = 9 keluar 1023. ITU SALAH! Jika n − i = 1, maka i = n − 1. Hasil yang benar adalah T(n) = 2^n − 1. Untuk n = 9 piring: 2⁹ − 1 = 511 kali pemindahan!',
            tone: 'correction',
          },
        },
        {
          heading: '3. Substitusi untuk pembagian n/2 (BinRec)',
          paragraphs: [
            'Kalau ukuran baru berupa ⌊n/2⌋, anggap saja n = 2^k agar setiap pembagian 2 tidak menyisakan pecahan. Setelah itu buka seperti biasa: A(2^k) = A(2^(k−1)) + 1 = A(2^(k−2)) + 2 = ... = A(2^(k−i)) + i.',
            'Basis tercapai saat 2^(k−i) = 1 = 2⁰ → k − i = 0 → i = k. Hasilnya A(1) + k = 0 + k = log₂ n ∈ Θ(log n).',
          ],
        },
      ],
      smallCheck: {
        title: 'Verifikasi Menara Hanoi: rumus benar vs PDF yang keliru',
        rows: [
          { n: '1', byCode: '1', byFormula: '2¹ − 1 = 1 (PDF: 2²−1 = 3 salah!)', match: 'Cocok dgn 2ⁿ−1' },
          { n: '2', byCode: '3', byFormula: '2² − 1 = 3 (PDF: 7 salah!)', match: 'Cocok dgn 2ⁿ−1' },
          { n: '3', byCode: '7', byFormula: '2³ − 1 = 7 (PDF: 15 salah!)', match: 'Cocok dgn 2ⁿ−1' },
          { n: '4', byCode: '15', byFormula: '2⁴ − 1 = 15 (PDF: 31 salah!)', match: 'Cocok dgn 2ⁿ−1' },
          { n: '9', byCode: '511', byFormula: '2⁹ − 1 = 511 (PDF: 1023 salah!)', match: 'Cocok dgn 2ⁿ−1' },
        ],
      },
      miniPractice: {
        prompt: 'Untuk T(n) = T(n − 1) + 3 dengan T(0) = 0, tulis pola ke-i lalu cari T(n)!',
        hint: 'Baris 1: T(n−1)+3. Baris 2: T(n−2)+3+3. Baris 3: T(n−3)+3+3+3.',
        answer: 'Pola ke-i: T(n − i) + 3i. Basis n − i = 0 → i = n. Jadi T(n) = T(0) + 3n = 3n.',
      },
    },
    teori: {
      definitions: [
        {
          term: 'Substitusi Mundur (Backward Substitution)',
          meaning: 'Mengganti suku rekursif T(ukuran lebih kecil) dengan definisinya sendiri berulang kali sampai mencapai kondisi basis.',
        },
        {
          term: 'Bukti Induksi Matematika',
          meaning: 'Digunakan untuk memastikan pola tebakan benar: (1) buktikan langkah basis, (2) asumsikan benar untuk k, (3) buktikan benar untuk k + 1.',
        },
      ],
      theorems: [
        {
          title: 'Jumlah Deret Geometri Rasio 2',
          statement: 'Σ(j=0 sampai k) 2^j = 2^(k+1) − 1.',
          whenToUse: 'Perhatikan batas atasnya! Jika batas atas adalah n − 1 (bukan n), hasilnya 2^((n−1)+1) − 1 = 2^n − 1.',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Menulis n − i = 1 menjadi i = n + 1',
          whyWrong: 'Pindah ruas tanda minus salah arah! Seharusnya n − 1 = i.',
          fix: 'Selalu cek hasil akhirmu dengan n = 1, 2, 3!',
        },
        {
          mistake: 'Lupa mengalikan konstanta luar ke seluruh kurung saat substitusi',
          whyWrong: 'Saat mengganti T(n−1) di 2T(n−1) + 1, tanda kurung wajib dipasang: 2[2T(n−2) + 1] + 1 = 4T(n−2) + 2 + 1.',
          fix: 'Selalu bungkus hasil substitusi dengan tanda kurung [ ... ].',
        },
      ],
    },
    matematika: {
      intro: 'Klik "Tampilkan langkah berikut" untuk melihat setiap bagian rumus yang berubah disorot warna.',
      derivations: [
        {
          title: 'Menara Hanoi T(n) = 2T(n−1) + 1, T(1) = 1 (Versi Terkoreksi)',
          problem: 'Selesaikan dengan metode substitusi dan hitung untuk n = 9.',
          steps: [
            { label: 'Baris 1', expr: 'T(n) = 2T(n − 1) + 1', reason: 'Persamaan awal dari O-P-U-S.' },
            { label: 'Baris 2', expr: '= 2{{[2T(n − 2) + 1]}} + 1 = [[2²]]T(n − 2) + [[2¹]] + 2⁰', reason: 'Ganti T(n−1) dengan [2T(n−2)+1]. Kalikan 2 ke dalam kurung, ubah 4 jadi 2² dan 1 jadi 2⁰.' },
            { label: 'Baris 3', expr: '= 2²{{[2T(n − 3) + 1]}} + 2¹ + 2⁰ = [[2³]]T(n − 3) + [[2²]] + 2¹ + 2⁰', reason: 'Jangan dijumlah! Biarkan dalam bentuk pangkat dua agar polanya jelas.' },
            { label: 'Pola ke-i', expr: '= [[2^i]] T(n − [[i]]) + 2^(i−1) + 2^(i−2) + ... + 2⁰', reason: 'Perhatikan pangkat di luar T selalu sama dengan i; pangkat deret paling kiri selalu i − 1.' },
            { label: 'Cari i', expr: 'n − i = 1  ⇒  [[i = n − 1]]', reason: 'Kita ingin argumen T sama dengan basis T(1). Pindah ruas: i = n − 1.' },
            { label: 'Substitusi i', expr: '= 2^(n−1) {{T(1)}} + 2^(n−2) + ... + 2⁰', reason: 'Ganti semua i dengan n − 1.' },
            { label: 'Basis T(1)=1', expr: '= [[2^(n−1)]] + 2^(n−2) + ... + 2⁰ = Σ(j=0..[[n−1]]) 2^j', reason: 'Karena T(1) = 1, suku pertama menjadi 2^(n−1). Batas atas sigma adalah n − 1!' },
            { label: 'Jumlah deret', expr: '= 2^[(n−1)+1] − 1 = ((2^n − 1)) ∈ ((Θ(2^n)))', reason: 'Gunakan rumus Σ(j=0..k) 2^j = 2^(k+1) − 1 dengan k = n − 1.' },
            { label: 'Untuk n = 9', expr: 'T(9) = 2⁹ − 1 = 512 − 1 = ((511))', reason: 'Dicek langsung dengan simulasi: tepat 511 kali pemindahan.' },
          ],
          correctionNote:
            'Berbeda dengan Solusi UAS PDF yang menulis i = n + 1 dan T(9) = 1023, hasil benar yang lolos verifikasi program adalah T(n) = 2^n − 1 dan T(9) = 511.',
        },
        {
          title: 'Contoh 2 PDF 03a: t(n) = t(n−1) + 2/n, t(1) = 0',
          problem: 'Diketahui 1/2 + 1/3 + ... + 1/n ≈ ln n.',
          steps: [
            { label: 'Baris 1', expr: 't(n) = t(n − 1) + 2/n', reason: 'Persamaan awal.' },
            { label: 'Baris 2', expr: '= t(n − 2) + [[2/(n−1)]] + 2/n', reason: 'Ganti t(n−1) dengan t(n−2) + 2/(n−1).' },
            { label: 'Baris 3', expr: '= t(n − 3) + [[2/(n−2)]] + 2/(n−1) + 2/n', reason: 'Pecahan bertambah ke kiri dengan penyebut turun 1.' },
            { label: 'Sampai basis', expr: '= t(1) + 2/2 + 2/3 + ... + 2/n', reason: 'Saat argumen t menjadi 1, pecahan terkiri adalah 2/2.' },
            { label: 'Faktorkan 2', expr: '= 0 + [[2]](1/2 + 1/3 + ... + 1/n) ≈ ((2 ln n)) ∈ Θ(log n)', reason: 'Ganti t(1) = 0 dan keluarkan angka 2.' },
          ],
        },
      ],
    },
    simulasi: {
      defaultKind: 'hanoi',
      availableKinds: [
        { kind: 'hanoi', label: 'Menara Hanoi (cek 2ⁿ − 1)' },
        { kind: 'bin-rec', label: 'BinRec(n) (cek ⌊log₂ n⌋)' },
      ],
      guidance: 'Cocokkan jumlah operasi di simulasi Menara Hanoi dengan rumus 2ⁿ − 1. Untuk n = 9 kamu bahkan bisa melompat langsung dengan penggeser langkah untuk melihat angka 511.',
    },
  },
  {
    id: 'karakteristik',
    number: 6,
    title: 'Persamaan Karakteristik',
    shortTitle: 'Persamaan Karakteristik',
    summary: 'Menyelesaikan rekurensi linier homogen (akar beda & akar ganda) dan non-homogen bⁿ·p(n) hingga mendapatkan solusi khusus.',
    estMinutes: 30,
    sourceRef: 'PDF 03a (hal. 21–30), 03b (hal. 31–38), UAS Soal 2 & 3',
    materi: {
      analogy:
        'Persamaan karakteristik itu seperti mengubah masalah teka-teki barisan angka menjadi persamaan kuadrat biasa yang sudah kamu kenal sejak SMA. Cari akarnya (r₁, r₂, ...), pasang ke resep solusi umum, lalu cari konstanta c₁, c₂ dari nilai awal.',
      intro: [
        'Kapan dipakai? Saat bentuk rekurensnya berupa t_n yang bergantung pada t_(n−1), t_(n−2), ..., t_(n−k) dengan koefisien angka tetap.',
        'Ada dua keluarga besar: HOMOGEN (ruas kanan = 0) dan NON-HOMOGEN (ruas kanan ≠ 0, biasanya berbentuk bⁿ · p(n)).',
      ],
      sections: [
        {
          heading: '1. Alur 6 langkah emas (untuk homogen & non-homogen)',
          bullets: [
            'Langkah 1: Pindahkan semua suku t ke ruas kiri sehingga berbentuk a₀t_n + a₁t_(n−1) + ... + a_k t_(n−k) = bⁿ · p(n).',
            'Langkah 2: Tulis persamaan karakteristiknya. Bagian kiri menjadi a₀r^k + a₁r^(k−1) + ... + a_k. Jika non-homogen, kalikan dengan (r − b)^(d+1) dengan d = derajat polinomial p(n).',
            'Langkah 3: Cari semua akar r. Perhatikan apakah ada akar yang kembar (akar ganda).',
            'Langkah 4: Tulis solusi umum. Akar tunggal r memberi c·rⁿ. Akar ganda m memberi c₁rⁿ + c₂ n rⁿ + ... + c_m n^(m−1) rⁿ.',
            'Langkah 5: Jika jumlah konstanta c lebih banyak dari jumlah nilai awal yang diketahui, hitung nilai awal tambahan langsung dari rekurens!',
            'Langkah 6: Masukkan nilai awal ke solusi umum → eliminasi untuk mencari c₁, c₂, ... → tulis solusi khusus dan Θ-nya.',
          ],
          callout: {
            title: 'Koreksi Teorema 3 pada PDF 03b hal. 32',
            body: 'Di slide tertulis "Misalkan terdapat relasi rekurensi linier HOMOGEN ... = bⁿp(n)". Itu salah ketik. Teorema 3 berlaku untuk relasi rekurensi linier NON-HOMOGEN! (Sebab ruas kanannya tidak nol.)',
            tone: 'correction',
          },
        },
        {
          heading: '2. Cara membaca b dan d pada ruas kanan bⁿ · p(n)',
          table: {
            headers: ['Ruas Kanan f(n)', 'Nilai b', 'Polinomial p(n)', 'Derajat d', 'Faktor tambahan (r − b)^(d+1)'],
            rows: [
              ['1 (seperti Apacoba)', '1', '1', '0', '(r − 1)¹'],
              ['2 (seperti Coba)', '1', '2', '0', '(r − 1)¹'],
              ['4ⁿ', '4', '1', '0', '(r − 4)¹'],
              ['4ⁿ (2n + 1)', '4', '2n + 1', '1', '(r − 4)²'],
              ['n − 1', '1', 'n − 1', '1', '(r − 1)²'],
              ['n · 2ⁿ', '2', 'n', '1', '(r − 2)²'],
              ['3n² + 4n − 2', '1', '3n² + 4n − 2', '2', '(r − 1)³'],
            ],
          },
        },
      ],
      smallCheck: {
        title: 'Cek solusi non-homogen contoh PDF 03b: t_n = 20·3ⁿ − 20·4ⁿ + 8n·4ⁿ',
        rows: [
          { n: '0', byCode: 't₀ = 0 (diketahui)', byFormula: '20(1) − 20(1) + 0 = 0', match: 'Cocok' },
          { n: '1', byCode: 't₁ = 12 (diketahui)', byFormula: '20(3) − 20(4) + 8(1)(4) = 12', match: 'Cocok' },
          { n: '2', byCode: '3(12) + 16(5) = 116', byFormula: '180 − 320 + 256 = 116', match: 'Cocok' },
        ],
      },
      miniPractice: {
        prompt: 'Untuk t_n − 2t_(n−1) = n · 2ⁿ (Latihan 5 no. 3), tulis persamaan karakteristiknya dan sebutkan ada berapa konstanta c!',
        hint: 'Homogen memberi (r − 2). Ruas kanan punya b = 2 dan derajat p(n) = 1, sehingga (r − 2)^(1+1).',
        answer: '(r − 2)(r − 2)² = (r − 2)³ = 0 → akar 2 kembar tiga! Jadi ada 3 konstanta (c₁ + c₂n + c₃n²)2ⁿ. Solusi akhirnya: t_n = (n(n+1)/2)·2ⁿ.',
      },
    },
    teori: {
      definitions: [
        {
          term: 'Linier Homogen',
          meaning: 'Semua suku t berpangkat 1 dan ruas kanannya 0. Contoh: t_n − 3t_(n−1) − 4t_(n−2) = 0.',
        },
        {
          term: 'Akar Ganda (Multiplicity m)',
          meaning: 'Akar r yang muncul m kali. Agar semua suku solusi bebas linier, kalikan suku berikutnya dengan n, n², ..., n^(m−1).',
        },
      ],
      theorems: [
        {
          title: 'Teorema 1 (Akar Berbeda)',
          statement: 'Jika semua akar r₁, ..., r_k berbeda, maka t_n = c₁r₁ⁿ + c₂r₂ⁿ + ... + c_k r_kⁿ.',
          whenToUse: 'Saat pemfaktoran menghasilkan nilai r yang tidak ada yang kembar.',
        },
        {
          title: 'Teorema 2 (Akar Ganda)',
          statement: 'Jika r adalah akar ganda m, maka rⁿ, n·rⁿ, ..., n^(m−1)·rⁿ semuanya adalah bagian solusi.',
          whenToUse: 'Muncul pada contoh Apacoba (r=1 ganda 2), Latihan 4.2.2 (r=3 ganda 2), dan Latihan 5.3 (r=2 ganda 3).',
        },
        {
          title: 'Teorema 3 (Non-Homogen — terkoreksi)',
          statement: 'Untuk rekurensi linier non-homogen a₀t_n + ... + a_k t_(n−k) = bⁿ p(n), persamaan karakteristiknya (a₀r^k + ... + a_k)(r − b)^(d+1) = 0 dengan d = derajat p(n).',
          whenToUse: 'Saat ruas kanan bukan 0.',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Mengisi d = 1 saat ruas kanan berupa angka konstanta seperti 2 atau 5',
          whyWrong: 'Angka konstanta (bukan 0) punya pangkat n⁰, jadi derajatnya d = 0, bukan 1.',
          fix: 'Konstanta → d = 0 → faktor (r − 1)¹.',
        },
        {
          mistake: 'Lupa mencari nilai awal tambahan t₂',
          whyWrong: 'Pada Coba(n) ada 2 konstanta (c₁, c₂) tetapi hanya t₀ = 0 yang diberi. Pada contoh PDF 03b ada 3 konstanta tetapi hanya t₀, t₁ yang diberi.',
          fix: 'Hitung nilai berikutnya langsung dari rumus rekurens asli.',
        },
      ],
    },
    matematika: {
      intro: 'Berikut dua penurunan paling penting untuk UAS: Apacoba (akar ganda) dan Coba (non-homogen akar berbeda).',
      derivations: [
        {
          title: 'UAS Soal 3: Coba(n) — T(n) = 3T(n−1) + 2, T(0) = 0',
          problem: 'Selesaikan dengan persamaan karakteristik hingga bentuk Θ.',
          steps: [
            { label: 'Pindah ruas', expr: 't_n − [[3t_(n−1)]] = 2', reason: 'Bentuk standar non-homogen.' },
            { label: 'Baca b & d', expr: 'Ruas kanan 2 = [[1]]ⁿ · (2)  ⇒  b = 1, d = 0', reason: 'Konstanta adalah polinomial derajat 0 dikali 1ⁿ.' },
            { label: 'Karakteristik', expr: '{{(r − 3)}}[[(r − 1)^(0+1)]] = 0  ⇒  r₁ = 3, r₂ = 1', reason: 'Gabungan akar homogen dan faktor (r − b)^(d+1).' },
            { label: 'Solusi umum', expr: 't_n = c₁·[[3ⁿ]] + c₂·[[1ⁿ]] = c₁·3ⁿ + c₂', reason: 'Karena r₁ ≠ r₂, pakai Teorema 1.' },
            { label: 'Nilai awal +', expr: 'T(1) = 3·T(0) + 2 = 3(0) + 2 = [[2]]', reason: 'Kita butuh 2 persamaan untuk mencari c₁ dan c₂.' },
            { label: 'Sistem', expr: 'n=0: c₁ + c₂ = 0   |   n=1: 3c₁ + c₂ = 2', reason: 'Masukkan n = 0 dan n = 1 ke solusi umum.' },
            { label: 'Eliminasi', expr: '2c₁ = 2 ⇒ [[c₁ = 1]], [[c₂ = −1]]', reason: 'Kurangkan persamaan kedua dengan persamaan pertama.' },
            { label: 'Solusi akhir', expr: 'T(n) = ((3ⁿ − 1)) ∈ ((Θ(3ⁿ)))', reason: 'Cek: n=0→0, n=1→2, n=2→8, n=3→26.' },
          ],
        },
        {
          title: 'PDF 03b Latihan 5 no. 1: t_n = 5t_(n−1) − 6t_(n−2) + 5ⁿ',
          problem: 'Diketahui t₀ = 0, t₁ = 1. Tentukan solusi khusus.',
          steps: [
            { label: 'Pindah ruas', expr: 't_n − 5t_(n−1) + 6t_(n−2) = 5ⁿ', reason: 'b = 5, p(n) = 1 (derajat d = 0).' },
            { label: 'Karakteristik', expr: '(r² − 5r + 6)[[(r − 5)]] = (r − 2)(r − 3)(r − 5) = 0', reason: 'Tiga akar berbeda: 2, 3, dan 5.' },
            { label: 'Nilai awal +', expr: 't₂ = 5(1) − 6(0) + 25 = [[30]]', reason: 'Hitung t₂ langsung dari rekurens.' },
            { label: 'Sistem 3 eq', expr: 'c₁+c₂+c₃=0 | 2c₁+3c₂+5c₃=1 | 4c₁+9c₂+25c₃=30', reason: 'Substitusi n = 0, 1, 2 ke c₁2ⁿ + c₂3ⁿ + c₃5ⁿ.' },
            { label: 'Eliminasi', expr: 'c₃ = [[25/6]], c₂ = [[−23/2]], c₁ = [[22/3]]', reason: 'Dari sistem 3 persamaan: c₁ + c₂ = −25/6 dan 2c₁ + 3c₂ = −119/6 ⇒ c₂ = −69/6 = −23/2 dan c₁ = 44/6 = 22/3.' },
            { label: 'Solusi akhir', expr: 't_n = (( (22/3)·2ⁿ − (23/2)·3ⁿ + (25/6)·5ⁿ )) ∈ Θ(5ⁿ)', reason: 'Cek: n=0 → 0, n=1 → 1, n=2 → 30, n=3 → 269. Cocok persis dengan program!' },
          ],
        },
      ],
    },
    simulasi: {
      defaultKind: 'rec-tree',
      availableKinds: [
        { kind: 'rec-tree', label: 'Pohon Rekursi n−1 (Eksponensial)' },
        { kind: 'growth-chart', label: 'Bandingkan 2ⁿ vs 3ⁿ vs n²' },
      ],
      guidance: 'Lihat bagaimana rekurensi seperti T(n) = 2T(n−1) + 1 meledak menjadi pohon biner penuh, berbeda tajam dari T(n) = T(n−1) + 1 yang hanya lurus.',
    },
  },
  {
    id: 'peubah-variabel',
    number: 7,
    title: 'Metode Peubah Variabel (Change of Variable)',
    shortTitle: 'Peubah Variabel',
    summary: 'Mengubah T(n/b) menjadi t_k dengan substitusi n = b^k, menyelesaikannya dengan persamaan karakteristik, lalu mengembalikan k = log_b n.',
    estMinutes: 25,
    sourceRef: 'PDF 03b (hal. 39–42) & Solusi UAS Soal 4, 5',
    materi: {
      analogy:
        'Bayangkan sebuah masalah membelah angka dengan 2 atau 3 setiap langkah (n/2 atau n/3). Persamaan karakteristik tidak suka pembagian! Jadi kita pakai "kacamata logaritma": ganti n dengan 2^k (atau 3^k). Tiba-tiba pembagian n/2 berubah menjadi pengurangan k − 1 yang jauh lebih jinak.',
      intro: [
        'Peubah variabel adalah senjata utama untuk UAS Soal 4 dan Soal 5!',
        'Kuncinya ada di satu sifat logaritma: a^(log_b n) = n^(log_b a). Jika kamu ingat sifat itu, kamu bisa menyelesaikan hampir semua soal T(n) = aT(n/b) + f(n).',
      ],
      sections: [
        {
          heading: '1. Enam langkah peubah variabel',
          bullets: [
            '1) Lihat pembaginya (b) di dalam T(n/b), lalu misalkan n = b^k sehingga k = log_b n.',
            '2) Ganti setiap n dengan b^k di dalam persamaan. Perhatikan b^k / b = b^(k−1).',
            '3) Ubah notasi T(b^k) menjadi t_k sehingga muncul rekurensi linier terhadap k.',
            '4) Selesaikan t_k menggunakan persamaan karakteristik (seperti Modul 6).',
            '5) Kembalikan t_k → T(n), b^k → n, dan k → log_b n.',
            '6) Cari konstanta c₁, c₂ dari nilai awal n = 1 dan n = b (misalnya T(1) dan T(3)).',
          ],
          callout: {
            title: 'Koreksi Solusi UAS Soal 4',
            body: 'Di kertas soal UAS Soal 4 tertulis kondisi "x < 3" dan "x ≥ 3". Itu salah ketik — seharusnya "n < 3" dan "n ≥ 3"! Di solusi PDF juga tertulis "Substitusi T(0)" padahal baris bawahnya sebenarnya mensubstitusi T(1) = 0.',
            tone: 'correction',
          },
        },
        {
          heading: '2. Sifat ajaib logaritma yang wajib dipakai',
          formula: {
            expr: '{{9^(log₃ n)}} = (3²)^(log₃ n) = (3^(log₃ n))² = ((n²))',
            caption: 'Secara umum: a^(log_b n) = n^(log_b a). Ini dipakai di UAS Soal 4!',
          },
        },
      ],
      smallCheck: {
        title: 'Cek UAS Soal 4: T(n) = 9T(n/3) + n = (1/2)n² − (1/2)n',
        rows: [
          { n: '1', byCode: '0 (n < 3)', byFormula: '0.5(1) − 0.5(1) = 0', match: 'Cocok' },
          { n: '3', byCode: '9(0) + 3 = 3', byFormula: '0.5(9) − 0.5(3) = 3', match: 'Cocok' },
          { n: '9', byCode: '9(3) + 9 = 36', byFormula: '0.5(81) − 0.5(9) = 36', match: 'Cocok' },
          { n: '27', byCode: '9(36) + 27 = 351', byFormula: '0.5(729) − 0.5(27) = 351', match: 'Cocok' },
        ],
      },
      miniPractice: {
        prompt: 'Untuk T(n) = 10T(n/5) + n² dengan T(1) = 0, substitusi apa yang harus dipilih dan apa bentuk t_k-nya?',
        hint: 'Pembaginya 5, jadi pilih n = 5^k. Ingat (5^k)² = 25^k.',
        answer: 'n = 5^k → t_k − 10t_(k−1) = 25^k. Solusinya T(n) = (5/3)(n² − n^(log₅ 10)) ∈ Θ(n²).',
      },
    },
    teori: {
      definitions: [
        {
          term: 'Peubah Variabel (Domain Transformation)',
          meaning: 'Menyubstitusi n = b^k untuk mengubah pembagian domain n/b menjadi pergeseran indeks k − 1.',
        },
      ],
      theorems: [
        {
          title: 'Identitas Pertukaran Eksponen-Logaritma',
          statement: 'Untuk a, b > 0 (b ≠ 1) dan n > 0: a^(log_b n) = n^(log_b a).',
          whenToUse: 'Wajib saat mengembalikan suku r^k menjadi fungsi dari n.',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Mengisi n = 2 saat b = 3',
          whyWrong: 'Jika n = 3^k, nilai awal berikutnya yang bulat adalah n = 3¹ = 3, bukan n = 2!',
          fix: 'Selalu pakai n = b⁰ = 1 dan n = b¹ = b.',
        },
        {
          mistake: 'Membiarkan jawaban akhir berhenti di 9^(log₃ n)',
          whyWrong: 'Jawaban terlihat rumit dan kelas kompleksitasnya belum tampak jelas.',
          fix: 'Sederhanakan menjadi n^(log₃ 9) = n².',
        },
      ],
    },
    matematika: {
      intro: 'Mari ikuti penurunan lengkap UAS Soal 4 dan UAS Soal 5 langkah demi langkah.',
      derivations: [
        {
          title: 'UAS Soal 4: T(n) = 9T(n/3) + n, T(n) = 0 untuk n < 3',
          problem: 'Selesaikan dengan peubah variabel n = 3^k.',
          steps: [
            { label: 'Misalkan', expr: 'n = [[3^k]]  ⇒  k = log₃ n', reason: 'Pembaginya 3, jadi pakai basis 3.' },
            { label: 'Substitusi', expr: 'T(3^k) = 9T(3^k / 3) + 3^k = 9T([[3^(k−1)]]) + [[3^k]]', reason: '3^k dibagi 3 menjadi 3^(k−1), dan n di luar berubah menjadi 3^k.' },
            { label: 'Ganti t_k', expr: 't_k − 9t_(k−1) = 3^k', reason: 'Non-homogen dengan b = 3, p(k) = 1 (d = 0).' },
            { label: 'Karakteristik', expr: '{{(r − 9)}}[[(r − 3)]] = 0  ⇒  r₁ = 9, r₂ = 3', reason: 'Dua akar berbeda.' },
            { label: 'Solusi t_k', expr: 't_k = c₁ · 9^k + c₂ · 3^k', reason: 'Gunakan Teorema 1.' },
            { label: 'Kembalikan', expr: 'T(n) = c₁ · {{9^(log₃ n)}} + c₂ · 3^(log₃ n) = c₁ · [[n²]] + c₂ · [[n]]', reason: 'Pakai sifat a^(log_b n) = n^(log_b a).' },
            { label: 'Nilai awal', expr: 'T(1)=0 ⇒ c₁+c₂=0   |   T(3)=9(0)+3=3 ⇒ 9c₁+3c₂=3', reason: 'Pakai n = 1 dan n = 3 (bukan n = 2!).' },
            { label: 'Eliminasi', expr: '3c₁+c₂=1 dan c₁+c₂=0 ⇒ [[c₁ = 1/2]], [[c₂ = −1/2]]', reason: 'Bagi persamaan kedua dengan 3 lalu kurangkan.' },
            { label: 'Hasil akhir', expr: 'T(n) = (( (1/2)n² − (1/2)n )) ∈ ((Θ(n²)))', reason: 'Cocok persis dengan pengecekan n = 1, 3, 9, 27!' },
          ],
          correctionNote: 'Pada PDF asli kondisi ditulis x < 3 dan x ≥ 3; sudah diperbaiki menjadi n < 3 dan n ≥ 3.',
        },
        {
          title: 'UAS Soal 5: findExtreme — T(N) = 2T(N/2) + 1, T(1) = 0',
          problem: 'Selesaikan dengan peubah variabel N = 2^k.',
          steps: [
            { label: 'Substitusi', expr: 'N = [[2^k]]  ⇒  T(2^k) = 2T(2^(k−1)) + 1', reason: 'Panjang array N = n − m + 1.' },
            { label: 'Ganti t_k', expr: 't_k − 2t_(k−1) = 1  ⇒  (r − 2)(r − 1) = 0', reason: 'Non-homogen dengan b = 1, d = 0.' },
            { label: 'Solusi t_k', expr: 't_k = c₁ · 2^k + c₂ · 1^k = c₁ · 2^k + c₂', reason: 'Kembalikan 2^k → N.' },
            { label: 'Solusi T(N)', expr: 'T(N) = c₁ N + c₂', reason: 'T(1) = 0 → c₁ + c₂ = 0; T(2) = 2(0)+1 = 1 → 2c₁ + c₂ = 1.' },
            { label: 'Hasil akhir', expr: 'c₁ = 1, c₂ = −1  ⇒  T(N) = ((N − 1)) ∈ ((Θ(N)))', reason: 'Sama efisiennya dengan linear scan apacoba!' },
          ],
        },
      ],
    },
    simulasi: {
      defaultKind: 'rec-tree',
      availableKinds: [
        { kind: 'rec-tree', label: 'Pohon Rekursi n/2 (Divide & Conquer)' },
        { kind: 'bin-rec', label: 'BinRec(n) (Peubah 2^k)' },
      ],
      guidance: 'Pilih mode n/2 dan bandingkan tingginya dengan n−1. Untuk n = 8, pohon n/2 hanya punya tinggi 3!',
    },
  },
  {
    id: 'master',
    number: 8,
    title: 'Teorema Master (Master Theorem)',
    shortTitle: 'Teorema Master',
    summary: 'Cara tercepat menebak Θ dari T(n) = aT(n/b) + Θ(n^d) dalam hitungan detik — langsung dipakai di Soal UAS 4!',
    estMinutes: 15,
    sourceRef: 'Solusi UAS Soal 4b (hal. 5)',
    materi: {
      analogy:
        'Bayangkan sebuah lomba tarik tambang antara dua pihak: "kerja di luar / akar" (kekuatan b^d) melawan "jumlah cabang rekursi" (kekuatan a). Siapa yang lebih kuat, dialah yang menentukan total waktu! Jika keduanya seri, kerja di setiap lantai sama besar sehingga dikali jumlah lantai (log n).',
      intro: [
        'Teorema Master adalah jalan pintas resmi yang keluar langsung di UAS Soal 4b untuk membandingkan hasil peubah variabel.',
        'Kamu hanya perlu membaca 3 angka: a (banyak panggilan), b (pembagi ukuran), dan d (pangkat n pada kerja di luar rekursi).',
      ],
      sections: [
        {
          heading: '1. Tiga kasus Teorema Master',
          formula: {
            expr: 'T(n) = {{a}} T(n / {{b}}) + Θ(n^{{d}})    dengan a ≥ 1, b > 1, d ≥ 0',
            caption: 'Hitung nilai pembanding b^d, lalu bandingkan langsung dengan a.',
          },
          table: {
            headers: ['Perbandingan', 'Pemenang', 'Hasil Akhir', 'Contoh'],
            rows: [
              ['a < b^d', 'Kerja akar (luar)', 'Θ(n^d)', 'T(n) = 2T(n/2) + n² → 2 < 4 → Θ(n²)'],
              ['a = b^d', 'Seri (tiap level sama)', 'Θ(n^d log n)', 'Merge Sort: T(n) = 2T(n/2) + n → 2 = 2 → Θ(n log n)'],
              ['a > b^d', 'Cabang daun rekursi', 'Θ(n^(log_b a))', 'UAS 4: T(n) = 9T(n/3) + n → 9 > 3 → Θ(n^(log₃ 9)) = Θ(n²)'],
            ],
          },
        },
        {
          heading: '2. Peringatan kapan Teorema Master TIDAK bisa dipakai',
          bullets: [
            'Ukuran baru bukan pembagian n/b (misalnya T(n−1) seperti Menara Hanoi atau Apacoba).',
            'Nilai a bukan konstanta tetap atau b ≤ 1.',
            'Kerja luar bukan polinomial murni (misalnya T(n) = 2T(n/3) + log₃ n pada Latihan 6 no. 2).',
          ],
        },
      ],
      smallCheck: {
        title: 'Cocokkan Teorema Master dengan rumus pasti UAS Soal 4 & 5',
        rows: [
          { n: 'UAS 4: 9T(n/3)+n', byCode: 'a=9, b=3, d=1 → 9 > 3¹', byFormula: 'Θ(n^(log₃ 9)) = Θ(n²)', match: 'Cocok dgn peubah variabel' },
          { n: 'UAS 5: 2T(n/2)+1', byCode: 'a=2, b=2, d=0 → 2 > 2⁰', byFormula: 'Θ(n^(log₂ 2)) = Θ(n)', match: 'Cocok dgn N − 1' },
          { n: 'Latihan 3: 2T(n/2)+n−1', byCode: 'a=2, b=2, d=1 → 2 = 2¹', byFormula: 'Θ(n log n)', match: 'Cocok dgn n log₂ n − n + 1' },
          { n: 'BinRec: 1·T(n/2)+1', byCode: 'a=1, b=2, d=0 → 1 = 2⁰', byFormula: 'Θ(log n)', match: 'Cocok dgn ⌊log₂ n⌋' },
          { n: 'Lat 6.3: 10T(n/5)+n²', byCode: 'a=10, b=5, d=2 → 10 < 25', byFormula: 'Θ(n²)', match: 'Cocok dgn (5/3)(n²−n^1.43)' },
        ],
      },
      miniPractice: {
        prompt: 'Tentukan kompleksitas Θ untuk T(n) = 4T(n/2) + n² menggunakan Teorema Master!',
        hint: 'Catat a = 4, b = 2, d = 2. Hitung b^d lalu bandingkan dengan a.',
        answer: 'b^d = 2² = 4. Karena a (4) = b^d (4), masuk Kasus 2: Θ(n² log n).',
      },
    },
    teori: {
      definitions: [
        {
          term: 'Parameter a, b, d',
          meaning: 'a = jumlah sub-masalah rekursif per pemanggilan; b = faktor pengecilan ukuran input; d = pangkat polinomial kerja non-rekursif.',
        },
      ],
      theorems: [
        {
          title: 'Teorema Master (Versi Sederhana Levitin)',
          statement: 'Untuk T(n) = aT(n/b) + f(n) dengan f(n) ∈ Θ(n^d), d ≥ 0: jika a < b^d → Θ(n^d); jika a = b^d → Θ(n^d log n); jika a > b^d → Θ(n^(log_b a)).',
          whenToUse: 'Saat diminta membandingkan hasil peubah variabel dengan Teorema Master (seperti UAS Soal 4b) atau mengecek cepat jawaban.',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Membandingkan a dengan b, lupa memangkatkan d!',
          whyWrong: 'Pada 9T(n/3) + n, jika hanya dibandingkan a=9 vs b=3 kebetulan benar. Tetapi pada 4T(n/2) + n³, b=2 < 4 padahal b^d = 2³ = 8 > 4!',
          fix: 'Selalu hitung b^d dulu sebelum membandingkan dengan a.',
        },
        {
          mistake: 'Mengisi d = 1 untuk konstanta "+ 1" atau "+ 5"',
          whyWrong: 'Konstanta artinya n⁰, bukan n¹.',
          fix: 'Jika f(n) = 1 atau 5, maka d = 0.',
        },
        {
          mistake: 'Menulis hasil kasus 3 sebagai Θ(n^(log_a b))',
          whyWrong: 'Basis logaritmanya terbalik!',
          fix: 'Ingat: basis logaritma adalah pembagi b → log_b a.',
        },
      ],
    },
    matematika: {
      intro: 'Mari kita buktikan mengapa perbandingan a dan b^d bekerja dengan melihat jumlah kerja per level pohon rekursi.',
      derivations: [
        {
          title: 'Menjumlahkan kerja tiap level pohon T(n) = aT(n/b) + n^d',
          problem: 'Tinggi pohon k = log_b n. Pada level j (0 ≤ j ≤ k) ada a^j sub-masalah masing-masing berukuran n/b^j.',
          steps: [
            { label: 'Level j', expr: 'Kerja level j = a^j · (n / b^j)^d = n^d · [[(a / b^d)]]^j', reason: 'Keluarkan n^d karena tidak bergantung pada nomor level j.' },
            { label: 'Total', expr: 'T(n) = n^d · Σ(j=0..log_b n) {{(a / b^d)}}^j', reason: 'Deret geometri dengan rasio r = a / b^d.' },
            { label: 'Kasus 1', expr: 'Jika a < b^d ⇒ rasio r < 1 ⇒ deret mengecil → ((Θ(n^d)))', reason: 'Total didominasi oleh level paling atas (j = 0).' },
            { label: 'Kasus 2', expr: 'Jika a = b^d ⇒ rasio r = 1 ⇒ jumlah = log_b n + 1 → ((Θ(n^d log n)))', reason: 'Semua level bekerja sama keras.' },
            { label: 'Kasus 3', expr: 'Jika a > b^d ⇒ rasio r > 1 ⇒ didominasi level daun a^(log_b n) = ((n^(log_b a)))', reason: 'Pakai sifat a^(log_b n) = n^(log_b a).' },
          ],
        },
      ],
    },
    simulasi: {
      defaultKind: 'master',
      availableKinds: [
        { kind: 'master', label: 'Kalkulator Interaktif Teorema Master' },
        { kind: 'growth-chart', label: 'Grafik Perbandingan O' },
      ],
      guidance: 'Ubah slider a, b, dan d untuk melihat seketika siapa yang menang antara a dan b^d beserta distribusi kerja di setiap level pohon.',
    },
  },
];
