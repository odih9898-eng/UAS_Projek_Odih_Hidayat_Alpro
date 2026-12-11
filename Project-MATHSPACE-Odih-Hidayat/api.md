# API — MathSpace Pythagoras

Aplikasi ini **tidak memiliki server atau web API**. Dokumen ini menjelaskan antarmuka internal yang dipakai antarmodul:

1. modul logika `Pyth`
2. format data soal
3. format penyimpanan lokal
4. format ekspor CSV
5. rencana API pengumpulan data (belum dibuat)

---

## 1. Modul logika `Pyth` (`js/pythagoras.js`)

Tersedia sebagai `window.Pyth` di browser dan `require("./js/pythagoras.js")` di Node.js. Semua fungsi murni, tanpa efek samping.

### `analyze(raw) → Hasil`
Menganalisis tiga bilangan dalam urutan apa pun.

| Parameter | Tipe | Keterangan |
|---|---|---|
| `raw` | `Array<string\|number>` (3 elemen) | Nilai dari kotak isian, boleh berupa teks |

Jika masukan tidak valid: `{ ok: false, error: string }`. Pesan error berbahasa Indonesia dan siap ditampilkan. Masukan ditolak bila kosong, bukan bilangan, ≤ 0, desimal, atau > 100.000.

Jika valid:

| Field | Tipe | Arti |
|---|---|---|
| `ok` | `true` | |
| `input` | `number[]` | Bilangan sesuai urutan masukan |
| `a`, `b`, `c` | `number` | Setelah diurutkan; `c` = terbesar = sisi miring |
| `a2`, `b2`, `c2` | `number` | Kuadrat masing-masing |
| `sum` | `number` | `a2 + b2` |
| `triple` | `boolean` | `sum === c2` |
| `isTriangle` | `boolean` | `a + b > c` |
| `kind` | `"siku-siku" \| "lancip" \| "tumpul"` | Jenis segitiga |
| `k` | `number` | FPB ketiga bilangan |
| `base` | `number[]` | `[a/k, b/k, c/k]`, yaitu tripel dasar bila `triple` bernilai true |
| `reordered` | `boolean` | `true` bila urutan masukan berbeda dari urutan naik |

```js
Pyth.analyze(["30", "50", "40"]);
// { ok: true, a: 30, b: 40, c: 50, sum: 2500, c2: 2500, triple: true, k: 10, base: [3,4,5], reordered: true, ... }
```

### Fungsi lain

| Fungsi | Hasil | Contoh |
|---|---|---|
| `isTriple(nums)` | `boolean`; urutan bebas, harus bilangan asli | `isTriple([13,5,12]) → true` |
| `squareExplain(n)` | `string` berisi langkah kuadrat yang ringan | `squareExplain(24) → "24 × 24 = 24 × 20 + 24 × 4 = 480 + 96 = 576"` |
| `missingSide(known, role)` | `{ value, square }` | `missingSide([8,15], "c") → {value:17, square:289}` |
| | `role "c"`: `known` = dua sisi tegak | |
| | `role "leg"`: `known` = [sisi miring, sisi tegak] | `missingSide([25,7], "leg") → {value:24, ...}` |
| `sortAsc(nums)` | salinan terurut naik | |
| `gcd(a, b)` | FPB | `gcd(45, 60) → 15` |
| `fmt(n)` | angka dengan titik ribuan | `fmt(1369) → "1.369"` |
| `shuffle(arr)` | salinan acak | |

### Konstanta

| Nama | Isi |
|---|---|
| `PRIMITIVES` | 8 tripel dasar: (3,4,5), (5,12,13), (8,15,17), (7,24,25), (20,21,29), (9,40,41), (12,35,37), (11,60,61) |
| `NEAR_MISSES` | 10 kelompok bilangan yang *hampir* tripel, dipakai sebagai pengecoh |

---

## 2. Format data soal (`js/data.js`)

### `STORIES` — soal cerita Latihan Level 4

```js
{
  text: "Sebuah tangga sepanjang 5 m …",                 // narasi soal
  parts: ["Tangga", "Dinding …", "Jarak kaki tangga …"],  // 3 pilihan untuk langkah "rumuskan"
  hypIndex: 0,      // indeks parts yang merupakan sisi miring
  known: [5, 3],    // sisi yang diketahui
  role: "leg",      // "c" = cari sisi miring, "leg" = cari sisi tegak
  answer: 4,        // harus sama dengan Pyth.missingSide(known, role).value
  unit: "m"
}
```

### `TESTS` — pretest (`pre`) dan posttest (`post`)

```js
{
  ind: 2,                 // kunci indikator di INDICATORS
  type: "mc" | "num",     // pilihan ganda atau isian angka
  q: "Teks soal",
  options: ["…", "…"],    // hanya untuk "mc"
  answer: 1               // indeks pilihan ("mc") atau angka ("num")
}
```

Aturan:
- Soal ke-*i* pada `pre` dan `post` harus setara (indikator dan tingkat kesulitan sama).
- Setiap kunci jawaban baru harus ditambahkan ke `tests/test.html`.

### `INDICATORS`
Peta `nomor → nama indikator` untuk tabel hasil dan kolom CSV. Rencana perubahan ke indikator literasi matematis ada di [task.md](task.md).

---

## 3. Penyimpanan lokal

Kunci: `localStorage["mathspace-pythagoras-v1"]`, berisi JSON:

```js
{
  profile:  { nama: "Riby", kelas: "8A" },
  lessons:  { "1": true, "2": true },          // bagian materi yang selesai
  practice: [                                  // satu entri setiap level selesai
    { level: 4, score: 3, total: 5, effort: 6, time: "2026-11-12 09:15" }
  ],
  tests: {
    pre:  { score: 60, correct: 6, total: 10, effort: 7, minutes: 12.4, time: "…",
            perInd: { "1": { benar: 1, total: 1 }, … }, answers: [0, 1, null, …] },
    post: { … }
  },
  rmt: {                                         // soal literasi RMT (ditambahkan)
    amati: true,                                 // tahap "Amati" selesai
    pola:  true,                                 // tahap "Temukan Pola" selesai
    problems: {
      "L1": {
        title: "Memilih Rangka Rak Siku-Siku", indikator: "Mathematical Reasoning",
        maxScore: 6, autoMax: 5, teacherMax: 1,
        autoScore: 5,                            // jumlah poin tahap auto
        hintCount: 2,                            // berapa kali minta petunjuk AI
        done: true, time: "2026-11-28 09:15",
        stages: {                                // jawaban per tahap (autosave)
          "t1": { grade: "auto",    type: "choice",  answer: 0, points: 1, max: 1, correct: true },
          "t5": { grade: "teacher", type: "text",    answer: "…alasan siswa…", points: 0, max: 1, correct: null }
        }
      }
    }
  }
}
```

`effort` adalah skala usaha mental Paas, 1 (sangat-sangat ringan) sampai 9 (sangat-sangat berat).

Bagian `rmt` ditambahkan secara **aman** (additive) sehingga kunci penyimpanan tetap `mathspace-pythagoras-v1`: data lama tetap terbaca dan progres siswa tidak hilang. Jika kelak struktur yang sudah ada **diubah** (bukan ditambah), barulah naikkan akhiran kunci (`-v2`).

Penilaian **hibrida**: tahap `grade: "auto"` (angka/pilihan) dinilai otomatis; tahap `grade: "teacher"` (uraian) disimpan apa adanya dan dinilai guru. `autoScore` hanya menjumlahkan poin tahap auto; poin `teacherMax` diisi guru dari file CSV jawaban literasi.

---

## 4. Ekspor CSV

Tombol **Unduh data (CSV)** di menu Hasil. Nama file: `mathspace-<nama>.csv`, UTF-8 dengan BOM (agar terbaca benar di Excel), pemisah koma.

| Kolom | Isi |
|---|---|
| `nama`, `kelas` | Dari profil |
| `jenis` | `tes` atau `latihan` |
| `bagian` | `Pretest`, `Posttest`, atau `Level 1`–`Level 4` |
| `skor` | 0–100 |
| `benar`, `total` | Jumlah benar dan jumlah soal |
| `usaha_mental_1_9` | Skala Paas |
| `durasi_menit` | Hanya untuk tes |
| `waktu` | `YYYY-MM-DD HH:MM` |
| `ind1_…` sampai `ind6_…` | Skor per indikator, format `benar/total` (hanya untuk tes) |

Rumus N-gain di menu Hasil: `(post − pre) / (100 − pre)`. Kategori: < 0,3 rendah; 0,3–0,7 sedang; ≥ 0,7 tinggi.

---

## 4b. Ekspor CSV jawaban literasi (RMT)

Tombol **Unduh jawaban literasi (CSV)** di menu Hasil (muncul bila ada soal RMT yang selesai). Nama file: `mathspace-literasi-<nama>.csv`. Satu baris per soal:

| Kolom | Isi |
|---|---|
| `nama`, `kelas` | Dari profil |
| `soal`, `indikator` | Judul soal dan indikator literasi |
| `skor_otomatis`, `maks_otomatis` | Skor tahap auto dan maksimumnya |
| `poin_dinilai_guru` | Poin yang harus dinilai guru (tahap uraian) |
| `jml_petunjuk` | Berapa kali siswa meminta petunjuk AI |
| `waktu` | `YYYY-MM-DD HH:MM` |
| `jawaban_alasan` | Jawaban uraian siswa per tahap (dipisah `||`), untuk dinilai guru |

## 5. API Petunjuk AI (mediator RMT)

Satu-satunya panggilan jaringan aplikasi. Hanya aktif saat dibuka lewat Netlify (bukan `file://`).

```
POST /api/petunjuk           (redirect ke /.netlify/functions/petunjuk)
Content-Type: application/json

{ "soalId": "L1-t2", "tahap": "Tahap 2 — Hitung", "soalText": "…soal + instruksi tahap…",
  "siswa": "…tulisan/jawaban siswa (opsional)…" }

→ 200 { "ok": true, "hint": "…pertanyaan pancingan…", "source": "gemini" | "groq" | "cache" }
→ 429 { "ok": false, "error": "Tunggu beberapa detik…" }           (pembatas laju)
→ 503 { "ok": false, "fallback": true, "error": "Petunjuk sedang tidak tersedia…" }
```

- **Tidak** mengirim nama/kelas siswa — hanya teks soal, tahap, dan tulisan siswa.
- Provider berantai: Gemini → Groq (lihat [netlify/functions/petunjuk.js](netlify/functions/petunjuk.js)). Kunci disimpan di Environment Variables Netlify, tidak pernah di frontend.
- Bila semua provider gagal, aplikasi memakai **petunjuk cadangan statis** (`hint` tiap tahap di `data.js`) sehingga tetap berguna tanpa AI.

## 6. Rencana: API pengumpulan data (belum dibuat)

Untuk uji coba satu kelas, mengumpulkan CSV satu per satu cukup merepotkan. Rencana opsional: kirim hasil ke Google Sheets melalui Google Apps Script.

```
POST <URL Apps Script>
Content-Type: text/plain        (menghindari preflight CORS)

{ "nama": "S01", "kelas": "8A", "jenis": "tes", "bagian": "Posttest",
  "skor": 80, "usaha": 4, "perProses": { "merumuskan": "2/3", … }, "waktu": "…" }

→ 200 { "ok": true }
```

Syarat sebelum dibuat:
- Persetujuan sekolah dan orang tua untuk pengiriman data.
- Gunakan **kode siswa** (S01, S02), bukan nama lengkap.
- Pengiriman hanya terjadi bila siswa menekan tombol "Kirim ke guru"; jika gagal, CSV tetap bisa diunduh.
