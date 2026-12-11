/*
 * data.js — bank soal cerita dan soal tes (pretest/posttest).
 * Indikator pemahaman konsep:
 *  1 Menyatakan ulang konsep
 *  2 Mengklasifikasi objek menurut sifatnya
 *  3 Memberi contoh dan bukan contoh
 *  4 Menyajikan konsep dalam berbagai representasi
 *  5 Menggunakan prosedur tertentu
 *  6 Mengaplikasikan konsep pada pemecahan masalah
 */
var INDICATORS = {
  1: "Menyatakan ulang konsep",
  2: "Mengklasifikasi objek",
  3: "Contoh dan bukan contoh",
  4: "Menyajikan representasi",
  5: "Menggunakan prosedur",
  6: "Mengaplikasikan konsep"
};

/* Soal cerita latihan level 4.
   hypIndex = posisi pilihan yang merupakan sisi miring.
   role "c": yang dicari sisi miring; role "leg": yang dicari sisi tegak. */
var STORIES = [
  {
    text: "Sebuah tangga sepanjang 5 m disandarkan pada dinding. Jarak kaki tangga ke dinding 3 m. Berapa tinggi ujung atas tangga dari lantai?",
    parts: ["Tangga", "Dinding (tinggi ujung tangga)", "Jarak kaki tangga ke dinding"],
    hypIndex: 0, known: [5, 3], role: "leg", answer: 4, unit: "m"
  },
  {
    text: "Andi bersepeda 8 km ke utara, lalu 15 km ke timur. Berapa jarak terpendek Andi dari tempat awal?",
    parts: ["Perjalanan ke utara", "Perjalanan ke timur", "Jarak terpendek dari tempat awal"],
    hypIndex: 2, known: [8, 15], role: "c", answer: 17, unit: "km"
  },
  {
    text: "Lapangan berbentuk persegi panjang berukuran 12 m × 5 m. Berapa panjang diagonal lapangan itu?",
    parts: ["Panjang lapangan", "Lebar lapangan", "Diagonal lapangan"],
    hypIndex: 2, known: [12, 5], role: "c", answer: 13, unit: "m"
  },
  {
    text: "Tali diikat dari puncak tiang bendera setinggi 24 m ke sebuah patok di tanah. Panjang tali 25 m. Berapa jarak patok ke kaki tiang?",
    parts: ["Tiang bendera", "Tali", "Jarak patok ke kaki tiang"],
    hypIndex: 1, known: [25, 24], role: "leg", answer: 7, unit: "m"
  },
  {
    text: "Budi menerbangkan layang-layang dengan benang sepanjang 50 m. Jarak Budi ke titik tepat di bawah layang-layang 30 m. Berapa tinggi layang-layang?",
    parts: ["Benang", "Tinggi layang-layang", "Jarak Budi ke titik di bawah layang-layang"],
    hypIndex: 0, known: [50, 30], role: "leg", answer: 40, unit: "m"
  },
  {
    text: "Sebuah kapal berlayar 9 km ke barat, lalu 12 km ke selatan. Berapa jarak kapal dari pelabuhan sekarang?",
    parts: ["Jarak kapal dari pelabuhan", "Perjalanan ke barat", "Perjalanan ke selatan"],
    hypIndex: 0, known: [9, 12], role: "c", answer: 15, unit: "km"
  },
  {
    text: "Bingkai foto berbentuk persegi panjang berukuran 20 cm × 21 cm. Berapa panjang diagonal bingkai?",
    parts: ["Lebar bingkai", "Diagonal bingkai", "Panjang bingkai"],
    hypIndex: 1, known: [20, 21], role: "c", answer: 29, unit: "cm"
  },
  {
    text: "Perosotan di taman memiliki tinggi 6 m dan jarak mendatar dari tangga ke ujung bawah perosotan 8 m. Berapa panjang lintasan perosotan?",
    parts: ["Tinggi perosotan", "Lintasan perosotan", "Jarak mendatar"],
    hypIndex: 1, known: [6, 8], role: "c", answer: 10, unit: "m"
  }
];

/* Tes pemahaman konsep: Form A (pretest) dan Form B (posttest), soal setara. */
var TESTS = {
  pre: {
    title: "Pretest",
    items: [
      { ind: 1, type: "mc", q: "Tiga bilangan a, b, c (c paling besar) disebut Tripel Pythagoras jika …",
        options: ["a, b, c bilangan asli dan a² + b² = c²", "a + b = c", "a² + b² = c² untuk sembarang bilangan desimal", "a × b = c²"], answer: 0 },
      { ind: 2, type: "mc", q: "Manakah yang merupakan Tripel Pythagoras?",
        options: ["6, 8, 11", "6, 8, 10", "5, 7, 9", "4, 6, 8"], answer: 1 },
      { ind: 2, type: "mc", q: "Diberikan bilangan 13, 5, 12. Apakah ketiganya membentuk Tripel Pythagoras?",
        options: ["Bukan, karena 13 ditulis paling depan", "Bukan, karena 5² + 13² ≠ 12²", "Ya, karena 5² + 12² = 13²", "Ya, karena 5 + 12 > 13"], answer: 2 },
      { ind: 3, type: "mc", q: "Manakah yang BUKAN Tripel Pythagoras?",
        options: ["9, 12, 15", "8, 15, 17", "10, 24, 25", "7, 24, 25"], answer: 2 },
      { ind: 4, type: "mc", q: "Segitiga siku-siku memiliki sisi 15 cm, 9 cm, dan 12 cm. Hubungan yang benar adalah …",
        options: ["9² + 15² = 12²", "9² + 12² = 15²", "12² + 15² = 9²", "9 + 12 = 15"], answer: 1 },
      { ind: 4, type: "mc", q: "Pada segitiga siku-siku, sisi miring adalah …",
        options: ["sisi alas", "sisi terpendek", "sisi terpanjang, di hadapan sudut siku-siku", "sisi tegak"], answer: 2 },
      { ind: 5, type: "num", q: "Sisi tegak segitiga siku-siku 8 cm dan 15 cm. Berapa cm panjang sisi miringnya?", answer: 17 },
      { ind: 5, type: "num", q: "Sisi miring segitiga siku-siku 25 cm dan salah satu sisi tegaknya 7 cm. Berapa cm sisi tegak yang lain?", answer: 24 },
      { ind: 6, type: "num", q: "Tangga 13 m disandarkan ke tembok. Jarak kaki tangga ke tembok 5 m. Berapa meter tinggi ujung tangga dari lantai?", answer: 12 },
      { ind: 6, type: "num", q: "Lapangan berukuran 30 m × 40 m. Berapa meter panjang diagonalnya?", answer: 50 }
    ]
  },
  post: {
    title: "Posttest",
    items: [
      { ind: 1, type: "mc", q: "Pernyataan yang benar tentang Tripel Pythagoras adalah …",
        options: ["Tiga bilangan berurutan", "Tiga bilangan asli dengan kuadrat bilangan terbesar sama dengan jumlah kuadrat dua bilangan lainnya", "Tiga bilangan yang jumlahnya genap", "Tiga bilangan yang kuadratnya sama besar"], answer: 1 },
      { ind: 2, type: "mc", q: "Manakah yang merupakan Tripel Pythagoras?",
        options: ["5, 12, 14", "4, 5, 6", "5, 12, 13", "6, 9, 12"], answer: 2 },
      { ind: 2, type: "mc", q: "Diberikan bilangan 17, 8, 15. Apakah ketiganya membentuk Tripel Pythagoras?",
        options: ["Ya, karena 8² + 15² = 17²", "Bukan, karena 17 ditulis paling depan", "Bukan, karena 17² + 8² ≠ 15²", "Ya, karena 8 + 15 > 17"], answer: 0 },
      { ind: 3, type: "mc", q: "Manakah yang BUKAN Tripel Pythagoras?",
        options: ["12, 16, 20", "9, 40, 41", "20, 21, 29", "8, 12, 15"], answer: 3 },
      { ind: 4, type: "mc", q: "Segitiga siku-siku memiliki sisi 26 cm, 10 cm, dan 24 cm. Hubungan yang benar adalah …",
        options: ["10² + 26² = 24²", "24² + 26² = 10²", "10² + 24² = 26²", "10 + 24 = 26"], answer: 2 },
      { ind: 4, type: "mc", q: "Segitiga ABC siku-siku di titik B. Sisi miringnya adalah …",
        options: ["AB", "BC", "AC", "Tidak dapat ditentukan"], answer: 2 },
      { ind: 5, type: "num", q: "Sisi tegak segitiga siku-siku 9 cm dan 40 cm. Berapa cm panjang sisi miringnya?", answer: 41 },
      { ind: 5, type: "num", q: "Sisi miring segitiga siku-siku 29 cm dan salah satu sisi tegaknya 20 cm. Berapa cm sisi tegak yang lain?", answer: 21 },
      { ind: 6, type: "num", q: "Benang layang-layang panjangnya 17 m. Jarak anak ke titik tepat di bawah layang-layang 8 m. Berapa meter tinggi layang-layang?", answer: 15 },
      { ind: 6, type: "num", q: "Kapal berlayar 60 km ke timur, lalu 80 km ke utara. Berapa km jarak kapal dari tempat awal?", answer: 100 }
    ]
  }
};

/* ===================================================================
   RMT — Rigorous Mathematical Thinking
   Data untuk tahap "Amati" dan "Temukan Pola" (penemuan konsep).
   =================================================================== */

/* Tabel segitiga untuk diamati siswa: ada yang siku-siku, ada yang bukan.
   Siswa menghitung a² + b² lalu membandingkan dengan c². */
var AMATI_ROWS = [
  { a: 3, b: 4, c: 5 },
  { a: 6, b: 8, c: 10 },
  { a: 5, b: 6, c: 8 },
  { a: 8, b: 15, c: 17 },
  { a: 4, b: 5, c: 6 }
];

/* Pertanyaan pemandu "Temukan Pola". Rumus ditegaskan SETELAH siswa menjawab. */
var POLA_QUESTIONS = [
  {
    q: "Lihat baris yang segitiganya siku-siku (3,4,5 · 6,8,10 · 8,15,17). Bagaimana hubungan a² + b² dengan c²?",
    options: ["a² + b² sama dengan c²", "a² + b² lebih besar dari c²", "a² + b² lebih kecil dari c²"],
    answer: 0,
    why: "Pada segitiga siku-siku, jumlah kuadrat dua sisi tegak (a² + b²) selalu sama dengan kuadrat sisi miring (c²)."
  },
  {
    q: "Sekarang baris yang BUKAN siku-siku (5,6,8 · 4,5,6). Bagaimana hubungannya?",
    options: ["a² + b² sama dengan c²", "a² + b² tidak sama dengan c²"],
    answer: 1,
    why: "Pada segitiga yang bukan siku-siku, a² + b² tidak sama dengan c²."
  },
  {
    q: "Jadi, tiga bilangan asli (a, b, c) dengan c terbesar disebut Tripel Pythagoras jika …",
    options: ["a + b = c", "a² + b² = c²", "a × b = c"],
    answer: 1,
    why: "Tepat. Itulah definisinya: (a, b, c) adalah Tripel Pythagoras bila a² + b² = c²."
  }
];

/* ===================================================================
   RMT — Tahap "Terapkan": 4 soal literasi matematis.
   Teks soal PERSIS sesuai dokumen. Penilaian HIBRIDA:
     grade "auto"    -> dinilai otomatis (angka/pilihan).
     grade "teacher" -> jawaban teks disimpan, dinilai guru lewat CSV.
   Tiap tahap punya "model" (kunci jawaban, ditampilkan setelah menjawab)
   dan "hint" (petunjuk mediator statis, cadangan saat AI tidak tersedia).
   =================================================================== */
var RMT_PROBLEMS = [
  {
    id: "L1",
    indikator: "Mathematical Reasoning",
    title: "Memilih Rangka Rak Siku-Siku",
    maxScore: 6,
    text: "Pak Budi ingin membuat rangka rak berbentuk segitiga yang memiliki sudut siku-siku agar rak menempel rapat di sudut dinding. Ia memiliki tiga pilihan set potongan kayu (dalam cm): Set A: 9, 12, dan 15; Set B: 8, 14, dan 17; Set C: 10, 20, dan 25. Set kayu mana yang sebaiknya dipilih Pak Budi? Jelaskan alasan matematis Anda.",
    stages: [
      {
        id: "t1", label: "Tahap 1 — Aturan", points: 1, grade: "auto", type: "choice",
        prompt: "Aturan matematika mana yang kamu pakai untuk memeriksa apakah tiga potong kayu membentuk segitiga siku-siku?",
        options: [
          "Kuadrat sisi terpanjang sama dengan jumlah kuadrat dua sisi lainnya (c² = a² + b²)",
          "Sisi terpanjang sama dengan jumlah dua sisi lainnya (c = a + b)",
          "Ketiga sisinya harus sama panjang"
        ], answer: 0,
        model: "Tiga bilangan membentuk segitiga siku-siku jika kuadrat sisi terpanjang sama dengan jumlah kuadrat dua sisi lainnya (c² = a² + b²).",
        hint: "Ingat ciri segitiga siku-siku: yang dibandingkan adalah kuadrat sisinya, bukan panjang sisinya langsung."
      },
      {
        id: "t2", label: "Tahap 2 — Hitung tiap set", points: 2, grade: "auto", type: "multinum",
        prompt: "Hitung a² + b² dan c² untuk setiap set (c = bilangan terbesar).",
        fields: [
          { label: "Set A: 9² + 12² =", answer: 225 },
          { label: "Set A: 15² =", answer: 225 },
          { label: "Set B: 8² + 14² =", answer: 260 },
          { label: "Set B: 17² =", answer: 289 },
          { label: "Set C: 10² + 20² =", answer: 500 },
          { label: "Set C: 25² =", answer: 625 }
        ],
        model: "Set A: 9² + 12² = 225 dan 15² = 225. Set B: 8² + 14² = 260 dan 17² = 289. Set C: 10² + 20² = 500 dan 25² = 625.",
        hint: "Hitung a² + b² dulu, lalu bandingkan dengan c². Mulai dari Set A yang angkanya paling ramah."
      },
      {
        id: "t3", label: "Tahap 3 — Bandingkan", points: 1, grade: "auto", type: "choice",
        prompt: "Set mana yang memenuhi c² = a² + b²?",
        options: ["Set A", "Set B", "Set C", "Tidak ada"], answer: 0,
        model: "Set A → 225 = 225 (sama). Set B → 260 ≠ 289. Set C → 500 ≠ 625. Hanya Set A yang memenuhi c² = a² + b².",
        hint: "Set mana yang hasil a² + b²-nya tepat sama dengan c²-nya?"
      },
      {
        id: "t4", label: "Tahap 4 — Keputusan", points: 1, grade: "auto", type: "choice",
        prompt: "Set kayu mana yang sebaiknya dipilih Pak Budi?",
        options: ["Set A", "Set B", "Set C"], answer: 0,
        model: "Pak Budi sebaiknya memilih Set A.",
        hint: "Pilih set yang pasti membentuk sudut siku-siku."
      },
      {
        id: "t5", label: "Tahap 5 — Alasan", points: 1, grade: "teacher", type: "text",
        prompt: "Jelaskan alasan matematismu: mengapa Set A dipilih, dan mengapa Set B dan Set C tidak cocok untuk rak siku-siku?",
        model: "(9, 12, 15) adalah tripel Pythagoras (kelipatan 3 dari tripel 3, 4, 5), sehingga rangkanya pasti membentuk sudut siku-siku. Set B dan Set C tetap bisa membentuk segitiga, tetapi bukan segitiga siku-siku karena kuadrat sisi terpanjangnya lebih besar dari jumlah kuadrat dua sisi lainnya (sudutnya tumpul), sehingga rak tidak akan pas di sudut dinding.",
        hint: "Kaitkan Set A dengan tripel dasar (3, 4, 5). Untuk Set B dan C, bandingkan c² dengan a² + b²: kalau c² lebih besar, sudutnya tumpul."
      }
    ]
  },
  {
    id: "L2",
    indikator: "Formulating Situations Mathematically",
    title: "Tangga Petugas Kebersihan",
    maxScore: 6,
    text: "Petugas kebersihan sekolah akan membersihkan jendela yang terletak 11 meter di atas tanah. Ia memakai tangga sepanjang 13 meter yang disandarkan ke dinding gedung. Agar aman, kaki tangga harus diletakkan 5 meter dari dinding. Dinding gedung tegak lurus dengan tanah. Ubahlah situasi tersebut menjadi model matematika, kemudian tentukan apakah ujung atas tangga dapat mencapai jendela.",
    stages: [
      {
        id: "t1", label: "Tahap 1 — Diketahui & ditanya", points: 1, grade: "teacher", type: "text",
        prompt: "Tuliskan apa yang diketahui dan apa yang ditanyakan dari soal ini.",
        model: "Diketahui: panjang tangga 13 m, jarak kaki tangga ke dinding 5 m, tinggi jendela 11 m, dinding tegak lurus tanah. Ditanya: apakah ujung tangga dapat mencapai jendela?",
        hint: "Catat setiap angka beserta artinya, lalu tegaskan satu hal yang ditanyakan soal."
      },
      {
        id: "t2", label: "Tahap 2 — Bentuk bangun", points: 1, grade: "auto", type: "choice",
        prompt: "Dinding, tanah, dan tangga membentuk bangun apa, dan di mana letak sudut siku-sikunya?",
        options: [
          "Segitiga siku-siku, sudut siku-siku di pertemuan dinding dan tanah",
          "Segitiga sama sisi",
          "Segitiga siku-siku, sudut siku-siku di ujung atas tangga"
        ], answer: 0,
        model: "Dinding, tanah, dan tangga membentuk segitiga siku-siku dengan sudut siku-siku di pertemuan dinding dan tanah.",
        hint: "Di mana dua sisi saling tegak lurus? Di situlah sudut siku-sikunya."
      },
      {
        id: "t3", label: "Tahap 3 — Tentukan besaran", points: 1, grade: "auto", type: "choice",
        prompt: "Manakah pemasangan besaran yang benar?",
        options: [
          "Tangga = sisi miring (c = 13 m), jarak kaki tangga = alas (5 m), tinggi ujung tangga = t (dicari)",
          "Dinding = sisi miring (13 m), tangga = alas",
          "Jarak kaki tangga = sisi miring (5 m)"
        ], answer: 0,
        model: "Tangga adalah sisi miring (c = 13 m), jarak kaki tangga ke dinding adalah alas (a = 5 m), dan tinggi ujung tangga pada dinding adalah t (belum diketahui).",
        hint: "Sisi miring selalu sisi terpanjang dan berhadapan dengan sudut siku-siku. Sisi mana yang paling panjang di sini?"
      },
      {
        id: "t4", label: "Tahap 4 — Model matematika", points: 1, grade: "auto", type: "choice",
        prompt: "Model matematika yang tepat untuk mencari tinggi t adalah …",
        options: ["t² + 5² = 13²", "t² = 13² + 5²", "t + 5 = 13"], answer: 0,
        model: "Model matematikanya: t² + 5² = 13².",
        hint: "Sisi miring sendirian di satu ruas: (sisi tegak)² + (alas)² = (sisi miring)²."
      },
      {
        id: "t5", label: "Tahap 5 — Hitung", points: 1, grade: "auto", type: "number", unit: "m",
        prompt: "Hitung tinggi ujung tangga t (dalam meter).",
        answer: 12,
        model: "t² = 13² − 5² = 169 − 25 = 144, sehingga t = √144 = 12 m. Ketiga sisi (5, 12, 13) merupakan tripel Pythagoras.",
        hint: "Pindahkan 5² ke ruas kanan: t² = 13² − 5². Lalu cari akarnya."
      },
      {
        id: "t6", label: "Tahap 6 — Tafsirkan", points: 1, grade: "auto", type: "choice",
        prompt: "Apakah ujung atas tangga dapat mencapai jendela setinggi 11 m?",
        options: [
          "Ya, karena 12 m > 11 m",
          "Tidak, karena 12 m < 13 m",
          "Tidak, karena 11 m lebih pendek dari tangga"
        ], answer: 0,
        model: "Ujung tangga mencapai ketinggian 12 m, dan 12 m > 11 m. Jadi ujung tangga dapat mencapai jendela, bahkan 1 m lebih tinggi dari jendela.",
        hint: "Bandingkan tinggi yang dicapai tangga (hasil hitunganmu) dengan tinggi jendela 11 m."
      }
    ]
  },
  {
    id: "L3",
    indikator: "Employing Mathematical Concepts, Facts, and Procedures",
    title: "Jalan Setapak di Taman",
    maxScore: 6,
    text: "Sebuah taman berbentuk persegi panjang berukuran panjang 16 meter dan lebar 12 meter. Pengurus RT akan membuat jalan setapak lurus dari satu pojok taman ke pojok yang berseberangan (diagonal). Biaya pemasangan paving untuk jalan setapak tersebut adalah Rp150.000 per meter. Berapa panjang jalan setapak dan berapa biaya yang diperlukan? Tunjukkan langkah perhitungan Anda.",
    stages: [
      {
        id: "t1", label: "Tahap 1 — Hubungan", points: 1, grade: "auto", type: "choice",
        prompt: "Hubungan mana yang berlaku untuk diagonal taman persegi panjang?",
        options: [
          "d² = p² + l² (diagonal = sisi miring segitiga siku-siku)",
          "d = p + l",
          "d² = p² − l²"
        ], answer: 0,
        model: "Diagonal persegi panjang membagi taman menjadi dua segitiga siku-siku, dengan diagonal sebagai sisi miring. Jadi berlaku d² = p² + l².",
        hint: "Diagonal membelah persegi panjang menjadi dua segitiga siku-siku. Diagonal berperan sebagai sisi apa?"
      },
      {
        id: "t2", label: "Tahap 2 — Panjang jalan", points: 2, grade: "auto", type: "number", unit: "m",
        prompt: "Hitung panjang jalan setapak (diagonal), dalam meter.",
        answer: 20,
        model: "d² = 16² + 12² = 256 + 144 = 400, sehingga d = √400 = 20 m.",
        hint: "Jumlahkan 16² dan 12², lalu cari akarnya."
      },
      {
        id: "t3", label: "Tahap 3 — Biaya", points: 2, grade: "auto", type: "number", unit: "rupiah",
        prompt: "Hitung total biaya paving (dalam rupiah). Biaya Rp150.000 per meter.",
        answer: 3000000,
        model: "Biaya = panjang jalan × biaya per meter = 20 × Rp150.000 = Rp3.000.000.",
        hint: "Kalikan panjang jalan (hasil Tahap 2) dengan Rp150.000."
      },
      {
        id: "t4", label: "Tahap 4 — Kesimpulan", points: 1, grade: "teacher", type: "text",
        prompt: "Tuliskan kesimpulanmu (panjang jalan dan biaya), dan jelaskan mengapa ukuran (12, 16, 20) termasuk tripel Pythagoras.",
        model: "Panjang jalan setapak adalah 20 meter dan biayanya Rp3.000.000. Ukuran (12, 16, 20) merupakan tripel Pythagoras (kelipatan 4 dari 3, 4, 5).",
        hint: "Bagi 12, 16, 20 dengan FPB-nya. Kalau hasilnya tripel dasar, berarti tripel juga."
      }
    ]
  },
  {
    id: "L4",
    indikator: "Interpreting, Applying, and Evaluating Mathematical Outcomes",
    title: "Memeriksa Sudut Meja",
    maxScore: 6,
    text: "Sinta ingin memeriksa apakah sudut meja belajarnya benar-benar siku-siku. Ia mengukur 6 dm sepanjang satu tepi meja dan 8 dm sepanjang tepi lainnya dari pojok yang sama, lalu mengukur jarak antara kedua titik tersebut, yaitu 10 dm. Sinta menghitung 6 + 8 = 14, lalu menyimpulkan: “Karena 14 tidak sama dengan 10, sudut meja saya tidak siku-siku.” Apakah Anda setuju dengan kesimpulan Sinta? Periksa kembali dengan cara yang benar, lalu jelaskan alasan Anda.",
    stages: [
      {
        id: "t1", label: "Tahap 1 — Kesalahan Sinta", points: 1, grade: "teacher", type: "text",
        prompt: "Di mana letak kesalahan cara Sinta?",
        model: "Kesalahan Sinta: ia menjumlahkan panjang sisinya, padahal untuk memeriksa sudut siku-siku yang dibandingkan adalah kuadrat sisi-sisinya (teorema Pythagoras).",
        hint: "Perhatikan: Sinta menjumlahkan 6 + 8. Apa yang seharusnya dibandingkan menurut teorema Pythagoras?"
      },
      {
        id: "t2", label: "Tahap 2 — Jumlah kuadrat", points: 1, grade: "auto", type: "number",
        prompt: "Hitung jumlah kuadrat dua sisi pendek: 6² + 8² = ?",
        answer: 100,
        model: "6² + 8² = 36 + 64 = 100.",
        hint: "Hitung 6² dan 8² lebih dulu, lalu jumlahkan."
      },
      {
        id: "t3", label: "Tahap 3 — Kuadrat sisi terpanjang", points: 1, grade: "auto", type: "number",
        prompt: "Hitung kuadrat sisi terpanjang: 10² = ?",
        answer: 100,
        model: "10² = 100.",
        hint: "Sisi terpanjang di sini 10 dm. Berapa 10 × 10?"
      },
      {
        id: "t4", label: "Tahap 4 — Tripel?", points: 1, grade: "auto", type: "choice",
        prompt: "Berdasarkan hasil hitunganmu, apakah (6, 8, 10) tripel Pythagoras?",
        options: [
          "Ya, karena 6² + 8² = 10² (100 = 100)",
          "Bukan, karena 6 + 8 ≠ 10",
          "Bukan, karena semuanya bilangan genap"
        ], answer: 0,
        model: "Karena 6² + 8² = 10² (100 = 100), maka (6, 8, 10) adalah tripel Pythagoras.",
        hint: "Bandingkan hasil Tahap 2 dengan Tahap 3. Apakah sama?"
      },
      {
        id: "t5", label: "Tahap 5 — Setuju atau tidak", points: 1, grade: "teacher", type: "text",
        prompt: "Apakah kamu setuju dengan kesimpulan Sinta? Jelaskan mengapa cara menjumlahkan panjang sisi tidak tepat.",
        model: "Saya tidak setuju dengan kesimpulan Sinta. Cara menjumlahkan panjang sisi tidak masuk akal untuk menguji sudut siku-siku, karena pada segitiga apa pun jumlah dua sisi selalu lebih besar dari sisi ketiga, sehingga cara Sinta akan selalu menyimpulkan “tidak siku-siku”.",
        hint: "Pikirkan: pada segitiga mana pun, apakah jumlah dua sisi selalu lebih besar dari sisi ketiga? Kalau ya, cara Sinta selalu salah."
      },
      {
        id: "t6", label: "Tahap 6 — Kesimpulan", points: 1, grade: "auto", type: "choice",
        prompt: "Jadi, apakah sudut meja belajar Sinta siku-siku?",
        options: ["Ya, sudutnya siku-siku", "Tidak siku-siku", "Tidak dapat ditentukan"], answer: 0,
        model: "Jadi, sudut meja belajar Sinta adalah sudut siku-siku.",
        hint: "Kalau (6, 8, 10) tripel Pythagoras, apa artinya untuk sudut meja itu?"
      }
    ]
  }
];

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    INDICATORS: INDICATORS, STORIES: STORIES, TESTS: TESTS,
    AMATI_ROWS: AMATI_ROWS, POLA_QUESTIONS: POLA_QUESTIONS, RMT_PROBLEMS: RMT_PROBLEMS
  };
}
