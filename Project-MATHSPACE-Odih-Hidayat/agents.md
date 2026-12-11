# Panduan untuk Agen AI — MathSpace Pythagoras

Berkas ini untuk asisten koding AI (Claude Code dan sejenisnya) yang bekerja di repositori ini. Baca juga [prd.md](prd.md), [architecture.md](architecture.md), [design.md](design.md), dan [api.md](api.md).

## Konteks proyek
- Media belajar Tripel Pythagoras untuk siswa SMP kelas VIII.
- Kemampuan target: **Literasi Matematis**.
- Dasar desain: hasil wawancara siswa dan teori beban kognitif.
- Pemilik proyek adalah mahasiswa Pendidikan Matematika. Kode harus mudah dibaca dan diubah oleh pemula.

## Aturan wajib

1. **Tanpa framework, tanpa build, tanpa dependensi.** Gunakan HTML, CSS, dan JavaScript ES5 biasa (`var`, `function`). Aplikasi harus tetap bisa dibuka dengan klik dua kali `index.html`.
2. **Logika matematika hanya di `js/pythagoras.js`.** Fungsi di sana harus murni dan tidak menyentuh DOM.
3. **Soal hanya di `js/data.js`.** Jangan menulis soal tes langsung di `app.js`.
4. **Semua teks untuk siswa berbahasa Indonesia** sesuai aturan bahasa di [design.md](design.md#3-bahasa).
5. **Warna oranye (`--hyp`) hanya untuk sisi miring c.**
6. **Jangan menambah beban kognitif.** Satu ide per layar, tanpa animasi atau hiasan dekoratif, dan umpan balik selalu disertai alasan.
7. **Privasi.** Jangan menambahkan kode yang mengirim data siswa ke jaringan, analitik, atau pustaka dari CDN tanpa persetujuan pemilik.
8. **Mode tes** tidak boleh menampilkan petunjuk, kalkulator, atau jawaban benar sebelum dikumpulkan.

## Setelah mengubah kode

1. Jalankan uji:
   ```
   python -m http.server 8765
   ```
   Buka `http://localhost:8765/tests/test.html`. Ringkasan harus menunjukkan **0 gagal**.
2. Jika menambah atau mengubah soal, tambahkan pemeriksaan kunci jawabannya di `tests/test.html`.
3. Jika file aplikasi berubah, naikkan `CACHE` di `sw.js` (misalnya `mathspace-v1` menjadi `mathspace-v2`). Jika menambah file baru, masukkan juga ke daftar `FILES`.
4. Jika struktur data `localStorage` berubah, naikkan kunci penyimpanan dan perbarui [api.md](api.md).
5. Perbarui [task.md](task.md) (centang tugas yang selesai).

## Cara menambah sesuatu

| Ingin menambah | Lakukan |
|---|---|
| Soal cerita latihan | Tambahkan objek ke `STORIES` di `data.js`. Pastikan `answer === Pyth.missingSide(known, role).value`. |
| Soal tes | Tambahkan ke `TESTS.pre` dan `TESTS.post` secara berpasangan dan setara. |
| Bagian materi | Tambahkan judul di `LESSON_TITLES` dan `case` baru di `lessonSlides()` pada `app.js`. |
| Level latihan | Tambahkan ke `LEVELS` dan cabang baru di `genLevel()`. |
| Halaman baru | Buat fungsi `renderXxx`, daftarkan di objek rute pada `go()` dan di `TAB_OF`. |

## Gaya kode
- Indentasi 2 spasi, tanda kutip ganda.
- Nama fungsi dan variabel dalam bahasa Inggris atau Indonesia boleh, tetapi konsisten dalam satu file.
- Komentar singkat berbahasa Indonesia; jelaskan *mengapa*, bukan *apa*.
- Teks dari pengguna (nama siswa) harus melalui `esc()` sebelum dimasukkan ke HTML.

## Commit
- Pesan commit berbahasa Indonesia dengan awalan: `feat:`, `fix:`, `docs:`, `test:`, `style:`.
- Jangan commit atau push tanpa diminta pemilik.
