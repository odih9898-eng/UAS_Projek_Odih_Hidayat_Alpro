# PRD — MathSpace Pythagoras

Product Requirements Document

| | |
|---|---|
| Produk | MathSpace Pythagoras (aplikasi web yang bisa dipasang di Android) |
| Materi | Teorema Pythagoras: menentukan dan mengidentifikasi Tripel Pythagoras, kelas VIII SMP |
| Kemampuan target | **Literasi Matematis (Mathematical Literacy)** |
| Pemilik | Odih Hidayat (2225250173), Pendidikan Matematika, kelas 3F |
| Status | Versi 1 berjalan. Penyesuaian tes ke indikator literasi ada di [task.md](task.md). |

---

## 1. Latar belakang

Wawancara dengan dua siswa kelas 9A SMPN 10 Kota Serang (S1 dan S2) yang sudah mempelajari Tripel Pythagoras di kelas 8 menghasilkan temuan berikut.

| Kode | Temuan | Jenis beban kognitif |
|---|---|---|
| P1 | Penjelasan guru tentang konsep kuadrat sisi membantu siswa memahami. | Germane (GL) |
| P2 | Siswa bingung menentukan sisi miring (c) jika urutan bilangan dibolak-balik. | Intrinsic (IL) |
| P3 | Siswa keliru menguadratkan bilangan yang besar. | Extraneous (EL) |
| P4 | Belum pernah ada media atau alat peraga khusus untuk materi tripel. | Konteks (K) |
| P5 | Siswa sulit memeriksa tripel dalam soal cerita atau penerapan sehari-hari. | Intrinsic (IL) |

Temuan P5 menunjukkan masalah inti **literasi matematis**: siswa belum mampu mengubah situasi nyata menjadi model matematika, lalu menafsirkan hasil hitungan kembali ke situasi itu.

## 2. Tujuan

1. **Meningkatkan literasi matematis** siswa pada konten ruang dan bentuk (Teorema dan Tripel Pythagoras). Peningkatan diukur dengan pretest dan posttest.
2. **Mengelola beban kognitif:** mengurangi beban yang tidak perlu (hitung kuadrat manual), memecah beban materi menjadi langkah kecil, dan mendorong pembentukan skema.
3. Menyediakan media belajar mandiri yang bisa dipakai di HP siswa, juga tanpa internet.

### Kerangka literasi matematis yang dipakai

Mengacu pada PISA 2022 dan AKM Numerasi.

| Proses | Arti untuk materi ini | Contoh perilaku siswa |
|---|---|---|
| **Merumuskan** (formulate) | Mengubah situasi nyata menjadi segitiga siku-siku dan menentukan sisi miring | "Tangga = sisi miring, dinding dan lantai = sisi tegak" |
| **Menggunakan** (employ) | Menerapkan prosedur a² + b² = c², kelipatan tripel, atau FPB | Menghitung 9² + 12² = 15² |
| **Menafsirkan dan mengevaluasi** (interpret) | Mengartikan hasil dalam konteks dan menilai kewajarannya | "Tinggi 12 m masuk akal karena lebih pendek dari tangga 13 m" |
| **Bernalar** (reason) | Memberi alasan dan memeriksa klaim | "13, 5, 12 tetap tripel walaupun 13 ditulis di depan" |

Konteks soal: **personal** (tangga, layang-layang), **pekerjaan** (tukang, nelayan), **sosial** (lapangan, jalan), **ilmiah** (navigasi kapal, koordinat).

## 3. Pengguna

| Pengguna | Kebutuhan |
|---|---|
| Siswa SMP kelas VIII (pengguna utama) | Belajar sendiri dengan langkah kecil, memakai HP Android, internet terbatas |
| Guru | Media pendamping di kelas, melihat nilai siswa |
| Peneliti (pengembang) | Data pretest, posttest, dan beban kognitif yang bisa diunduh |

## 4. Ruang lingkup

### Termasuk
- Materi bertahap (6 bagian)
- Alat Cek Tripel dengan pembahasan langkah demi langkah
- Latihan 4 level dengan bantuan yang makin berkurang
- Pretest dan posttest literasi matematis
- Skala usaha mental (Paas 1–9)
- Rekap hasil dan unduh data CSV
- Bisa dipakai offline dan dipasang di layar utama Android

### Tidak termasuk (versi ini)
- Akun dan login, server, atau basis data pusat
- Fitur AI atau chatbot
- Materi Pythagoras di luar tripel (bangun ruang, jarak dua titik)
- Aplikasi Android native (.apk). Versi web yang bisa dipasang sudah cukup.

## 5. Kebutuhan fitur

| ID | Fitur | Temuan | Proses literasi | Kriteria diterima |
|---|---|---|---|---|
| F1 | **Identifikasi sisi miring**: siswa mengetuk sisi miring pada segitiga yang posisinya berubah-ubah; Cek Tripel mengurutkan bilangan dan menandai c | P2 | Merumuskan | Masukan 13, 5, 12 dalam urutan apa pun selalu menghasilkan c = 13 |
| F2 | **Kalkulator kuadrat** yang memecah hitungan, dan materi kelipatan atau FPB | P3 | Menggunakan | 24² ditampilkan sebagai 24×20 + 24×4 = 576; 30, 50, 40 dikenali sebagai 10 × (3, 4, 5) |
| F3 | **Pembahasan langkah demi langkah**: urutkan, tentukan c, kuadratkan, bandingkan, simpulkan | P2, P3 | Menggunakan, Bernalar | Langkah dibuka satu per satu; kesimpulan benar untuk tripel dan bukan tripel |
| F4 | **Latihan bertahap**: Level 1 sisi miring, Level 2 tripel atau bukan, Level 3 bilangan besar, Level 4 soal cerita | P5 | Semua proses | Setiap level 5 soal; Level 4 dikerjakan dua tahap (rumuskan, lalu hitung) |
| F5 | **Materi visual**: model luas persegi 3² + 4² = 5² | P1, P4 | — | Ada gambar persegi berpetak dan persamaannya |
| F6 | **Contoh yang memudar**: contoh lengkap, lalu sebagian, lalu mandiri | P5 | Menggunakan | Contoh 2 meminta 1 isian; Contoh 3 meminta semua isian |
| F7 | **Tes literasi matematis**: pretest dan posttest setara | — | Semua proses | Setiap soal diberi label proses dan konteks; skor per proses tersedia |
| F8 | **Skala usaha mental** setelah latihan dan tes | — | — | Nilai 1–9 tersimpan bersama skor |
| F9 | **Hasil dan unduh CSV** | — | — | N-gain dihitung; CSV terbuka rapi di Excel |
| F10 | **Bisa dipakai offline** | P4 | — | Setelah dibuka sekali, aplikasi tetap jalan tanpa internet |

## 6. Kebutuhan non-fungsional

- Berjalan di Chrome Android versi 5 tahun terakhir, layar 360 px ke atas.
- Ukuran total di bawah 300 KB, tanpa pustaka luar.
- Teks berbahasa Indonesia baku yang sederhana, sesuai pembaca kelas VIII.
- Data siswa hanya disimpan di perangkat dan tidak dikirim ke mana pun.
- Target sentuh minimal 44 px; warna tetap terbaca dalam mode gelap.

## 7. Ukuran keberhasilan

| Ukuran | Target |
|---|---|
| Rata-rata N-gain literasi matematis | ≥ 0,3 (kategori sedang) |
| Skor proses "Merumuskan" dan "Menafsirkan" | Naik dari pretest ke posttest |
| Rata-rata usaha mental Level 4 | Turun pada percobaan ulang |
| Kemudahan penggunaan (angket uji coba) | ≥ 80% siswa menyatakan mudah |

## 8. Risiko

| Risiko | Penanganan |
|---|---|
| Kalkulator membuat siswa bergantung | Kalkulator dimatikan saat tes; ditutup di Level 1 |
| Data hilang jika riwayat browser dihapus | Siswa mengunduh CSV setelah posttest |
| Soal belum tervalidasi | Validasi isi oleh dosen dan guru sebelum uji coba |
| Siswa tidak punya HP | Bisa dibuka di laptop sekolah atau dipakai bergantian |
