# Daftar Tugas — MathSpace Pythagoras

Status: `[x]` selesai · `[ ]` belum. Prioritas: **P1** wajib sebelum uji coba, **P2** sebaiknya ada, **P3** opsional.

## Fase 1 — Analisis kebutuhan
- [x] Wawancara siswa kelas 9A SMPN 10 Kota Serang
- [x] Pengodean temuan (IL / EL / GL / K)
- [x] Matriks temuan → fitur
- [x] Menetapkan kemampuan target: Literasi Matematis
- [x] Dokumen: prd, architecture, design, api, agents, task, README

## Fase 2 — Aplikasi versi 1 (selesai)
- [x] Logika inti `pythagoras.js` (cek tripel, kuadrat bertahap, sisi yang hilang, FPB)
- [x] Materi 6 bagian dengan cek pemahaman
- [x] Aktivitas mengetuk sisi miring pada segitiga yang berubah posisi (F1)
- [x] Cek Tripel dengan pembahasan langkah demi langkah (F1, F3)
- [x] Kalkulator kuadrat (F2)
- [x] Contoh memudar: lengkap → sebagian → mandiri (F6)
- [x] Latihan 4 level, soal acak, bantuan berkurang (F4)
- [x] Pretest dan posttest 10 soal (F7, masih indikator pemahaman konsep)
- [x] Skala usaha mental Paas (F8)
- [x] Hasil, N-gain, dan unduh CSV (F9)
- [x] PWA: offline dan bisa dipasang (F10)
- [x] Uji otomatis `tests/test.html` (84 lulus)

## Fase 3 — Penyesuaian ke Literasi Matematis
- [ ] **P1** Ganti `INDICATORS` menjadi proses literasi: Merumuskan, Menggunakan, Menafsirkan dan mengevaluasi, Bernalar
- [ ] **P1** Susun ulang pretest dan posttest: minimal 70% soal berkonteks; setiap soal diberi label `proses` dan `konteks` (personal, pekerjaan, sosial, ilmiah)
- [ ] **P1** Tambahkan soal "menafsirkan": hasil hitungan dipakai untuk keputusan (misalnya "Apakah tangga 5 m cukup untuk mencapai jendela setinggi 4,5 m?")
- [ ] **P1** Tambahkan langkah 3 pada soal cerita Level 4: "Apakah jawabanmu masuk akal?" (misalnya sisi tegak harus lebih pendek dari sisi miring)
- [ ] **P1** Tampilkan skor per proses literasi di menu Hasil dan kolom CSV
- [ ] **P2** Tambahkan soal cerita dengan bilangan besar dan kelipatan (gabungan P3 dan P5)
- [ ] **P2** Tambahkan soal dengan informasi berlebih (siswa memilih data yang relevan)
- [ ] **P2** Tambahkan soal bergambar: denah atau peta sederhana dengan segitiga siku-siku
- [ ] **P2** Tambahkan Level 5 "Masalah terbuka" tanpa petunjuk
- [ ] **P3** Variasi soal cerita: susun sebagai templat dengan bilangan acak dari kelipatan tripel

## Fase 4 — Validasi
- [ ] **P1** Validasi isi materi dan soal oleh dosen pembimbing dan guru matematika
- [ ] **P1** Validasi media oleh ahli media (tampilan, kemudahan)
- [ ] **P1** Uji keterbacaan teks dengan 2–3 siswa kelas VIII
- [ ] **P2** Uji coba di beberapa HP Android dengan ukuran layar berbeda
- [ ] **P2** Analisis butir soal tes: validitas, reliabilitas, tingkat kesukaran, daya beda

## Fase 5 — Uji coba dan publikasi
- [x] **P1** Online di Netlify: https://mathspace-pythagoras.netlify.app
- [ ] **P1** Buat kode QR tautan untuk dibagikan ke siswa
- [ ] **P1** Coba pasang di minimal 2 HP Android siswa
- [ ] **P1** Ganti isian nama menjadi kode siswa (S01, S02, …) demi privasi
- [ ] **P1** Siapkan angket respons siswa (kemudahan, kemenarikan, kebermanfaatan)
- [ ] **P1** Pelaksanaan: pretest → belajar (2–3 pertemuan) → posttest → angket
- [ ] **P2** Rekap CSV seluruh siswa dan hitung rata-rata N-gain per proses literasi
- [ ] **P3** Kirim hasil otomatis ke Google Sheets (lihat [api.md](api.md#6-rencana-api-pengumpulan-data-belum-dibuat))

## Fase 6 — Fitur Petunjuk AI (mediator RMT) dan kesiapan kelas
Arsitektur disetujui pemilik: **tanpa Supabase dulu**. AI lewat Netlify Function; jawaban & skor tetap lokal + CSV. Tanpa APK (web/PWA). Kuesioner dilewati.

- [x] **P1** Fondasi backend AI: `netlify.toml`, `.env.example`, `.env` masuk `.gitignore`
- [x] **P1** Netlify Function `petunjuk` multi-provider (Gemini → Groq → OpenRouter) dengan fallback, cache, pembatas laju, dan system prompt mediator RMT
- [x] **P1** Skrip uji provider `scripts/uji-ai.cjs` (Tugas C9)
- [x] **P1** Uji tiap API Key sungguhan + skenario fallback — Gemini (`gemini-3.8-flash`, cadangan `gemini-flash-lite-latest`) & Groq (`openai/gpt-oss-20b`) berhasil; fallback terbukti berpindah otomatis
- [x] **P1** 4 soal literasi RMT + kisi-kisi + skor per tahap (data terstruktur di `data.js`, penilaian hibrida)
- [x] **P1** Alur RMT di aplikasi: Amati → Temukan Pola → Terapkan + indikator progres
- [x] **P1** Tombol "Minta Petunjuk" di frontend + indikator loading + jeda antar permintaan + petunjuk cadangan statis
- [x] **P1** Jawaban per tahap + autosave lokal + ekspor CSV jawaban literasi
- [ ] **P1** Konfirmasi `tests/test.html` di browser = 0 gagal (logika & data sudah lulus via Node; uji asap butuh browser)
- [ ] **P1** `CHECKLIST_SIAP_KELAS.md` (netlify dev, deploy, isi API Key, bagi link, rencana darurat saat AI/server bermasalah)
- [ ] **P2** Uji alur lengkap di ukuran HP + versi web

## Catatan teknis
- Setiap rilis: naikkan `CACHE` di `sw.js`.
- Setiap soal baru: tambahkan pemeriksaan kunci di `tests/test.html`.
- API Key AI **hanya** di Environment Variables Netlify dan `.env` lokal — jangan pernah di-commit atau di frontend.
