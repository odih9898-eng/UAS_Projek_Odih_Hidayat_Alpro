# Arsitektur — MathSpace Pythagoras

## 1. Ringkasan

Aplikasi berjalan sepenuhnya di browser. Bentuknya **Progressive Web App (PWA)** statis: tanpa server aplikasi, tanpa basis data pusat, tanpa proses build, dan tanpa pustaka luar. Semua logika memakai JavaScript biasa (ES5) agar bisa dibuka langsung dari file maupun dari hosting statis.

```
┌──────────────────────── Browser (HP siswa) ────────────────────────┐
│                                                                     │
│  index.html ──► css/style.css                                       │
│      │                                                              │
│      ├─► js/pythagoras.js   logika murni (Pyth)                     │
│      ├─► js/data.js         bank soal (STORIES, TESTS, INDICATORS)  │
│      └─► js/app.js          tampilan + alur + penyimpanan           │
│                 │                                                   │
│                 ├──► localStorage  "mathspace-pythagoras-v1"        │
│                 └──► Blob CSV ──► unduhan file                      │
│                                                                     │
│  sw.js (service worker) ──► Cache Storage "mathspace-v1"            │
└─────────────────────────────────────────────────────────────────────┘
          ▲
          │ unduh sekali (GitHub Pages / hosting statis)
```

## 2. Modul

| File | Tanggung jawab | Bergantung pada |
|---|---|---|
| `js/pythagoras.js` | Fungsi matematika murni: urutkan, cek tripel, kuadrat bertahap, sisi yang hilang, FPB, acak. Tidak menyentuh tampilan. | — |
| `js/data.js` | Data saja: soal cerita, soal tes, nama indikator. | — |
| `js/app.js` | Membuat tampilan, menangani klik, navigasi, penyimpanan, dan ekspor CSV. | `Pyth`, `STORIES`, `TESTS`, `INDICATORS` |
| `sw.js` | Menyimpan file aplikasi agar bisa dipakai offline. | — |
| `manifest.webmanifest`, `icon.svg` | Agar bisa dipasang di layar utama Android. | — |
| `tests/test.html` | Uji logika, kunci jawaban, dan uji klik semua menu. | Semua di atas |

Urutan pemuatan skrip di `index.html` penting: `pythagoras.js`, lalu `data.js`, lalu `app.js`.

`pythagoras.js` dan `data.js` juga mengekspor lewat `module.exports` bila dijalankan di Node.js, supaya bisa diuji tanpa browser.

## 3. Navigasi

`app.js` memakai router sederhana. `go(nama, argumen)` memilih fungsi render dan mengganti isi `<main id="view">`.

| Rute | Fungsi | Tab aktif | Argumen |
|---|---|---|---|
| `home` | `renderHome` | Beranda | — |
| `hasil` | `renderHasil` | Beranda | — |
| `materi` | `renderMateri` | Materi | — |
| `lesson` | `renderLesson` | Materi | nomor bagian 1–6 |
| `lab` | `renderLab` | Cek Tripel | — |
| `latihan` | `renderLatihan` | Latihan | — |
| `practice` | `renderPractice` | Latihan | level 1–4 |
| `tes` | `renderTes` | Tes | — |
| `test` | `renderTest` | Tes | `"pre"` atau `"post"` |

Tombol kembali memakai tumpukan `navStack`. Bila tumpukan kosong, aplikasi kembali ke halaman induk (misalnya `lesson` kembali ke `materi`).

## 4. Alur utama

```
Beranda ─► Pretest ─► Materi 1–6 ─► Cek Tripel ─► Latihan L1→L4 ─► Posttest ─► Hasil
                         │                              │               │
                         └ cek pemahaman per bagian     └ skala usaha   └ skala usaha
```

Alur satu soal latihan:

```
tampilkan soal ─► (petunjuk otomatis / atas permintaan) ─► jawab
     ─► umpan balik + pembahasan ─► soal berikutnya ─► … ─► skor ─► skala usaha ─► simpan
```

## 5. Data dan penyimpanan

- Semua progres disimpan di `localStorage` dengan kunci `mathspace-pythagoras-v1`. Bentuk datanya ada di [api.md](api.md#3-penyimpanan-lokal).
- Setiap baca dan tulis dibungkus `try/catch`. Jika penyimpanan diblokir, aplikasi tetap jalan tetapi progres tidak tersimpan.
- Data tidak pernah dikirim ke jaringan. Peneliti mengumpulkan data lewat file CSV yang diunduh siswa.

## 6. Offline

`sw.js` memakai strategi **cache dulu**. Saat pertama dibuka lewat `http(s)`, semua file disimpan. Kunjungan berikutnya dimuat dari cache.

Konsekuensinya: setiap kali kode diubah, naikkan nama `CACHE` (misalnya `mathspace-v2`) supaya perangkat siswa mengambil versi baru. Service worker tidak aktif jika aplikasi dibuka langsung dari file (`file://`).

## 7. Keputusan desain

| Keputusan | Alasan |
|---|---|
| PWA, bukan aplikasi Android native | Tidak perlu Android Studio atau Play Store; cukup bagikan tautan; tetap bisa dipasang dan offline |
| Tanpa framework dan tanpa build | Mudah dipelajari dan diubah oleh mahasiswa; file kecil untuk HP dengan kuota terbatas |
| Logika dipisah dari tampilan | `pythagoras.js` bisa diuji sendiri; satu sumber kebenaran untuk pembahasan di semua layar |
| Soal latihan dibuat acak dari tripel dasar | Setiap percobaan berbeda, sehingga siswa tidak sekadar menghafal jawaban |
| Soal tes tetap (tidak acak) | Pretest dan posttest harus setara dan bisa dibandingkan antarsiswa |
