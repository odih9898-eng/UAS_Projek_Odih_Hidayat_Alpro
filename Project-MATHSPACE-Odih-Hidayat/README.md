# MathSpace Pythagoras

Media belajar mandiri **Tripel Pythagoras** untuk siswa SMP kelas VIII. Dikembangkan dari hasil wawancara siswa kelas 9A SMPN 10 Kota Serang, dengan memperhatikan pengelolaan **beban kognitif** (Cognitive Load Theory).

**Kemampuan yang ditargetkan:** **Literasi Matematis**, yaitu kemampuan merumuskan situasi nyata menjadi model matematika, menggunakan prosedur, serta menafsirkan hasilnya kembali ke situasi tersebut. Diukur dengan pretest dan posttest.

Pengembang: Odih Hidayat (2225250173), kelas 3F.

## Dokumen proyek

| Dokumen | Isi |
|---|---|
| [prd.md](prd.md) | Kebutuhan produk: latar belakang, tujuan, pengguna, fitur, ukuran keberhasilan |
| [architecture.md](architecture.md) | Struktur teknis, modul, navigasi, penyimpanan, offline |
| [design.md](design.md) | Prinsip beban kognitif, literasi matematis, warna, komponen, bahasa |
| [api.md](api.md) | Fungsi logika, format soal, format penyimpanan, format CSV |
| [agents.md](agents.md) | Aturan untuk asisten koding AI |
| [task.md](task.md) | Daftar tugas dan status pekerjaan |

---

## 1. Cara menjalankan

| Cara | Langkah |
|---|---|
| Di laptop | Klik dua kali `index.html` (buka dengan Chrome/Edge). |
| Di HP Android | Unggah folder ini ke hosting statis gratis (mis. GitHub Pages), buka alamatnya di Chrome, lalu pilih **⋮ → Tambahkan ke layar utama**. Aplikasi muncul seperti aplikasi Android dan bisa dibuka tanpa internet. |
| Uji coba lokal | `python -m http.server 8000`, lalu buka `http://localhost:8000` |

Tidak perlu instalasi, server, atau akun. Data siswa tersimpan di perangkat masing-masing.

> Setelah mengubah kode, naikkan versi `CACHE` di `sw.js` (mis. `mathspace-v2`) agar HP yang sudah memasang aplikasi memuat versi terbaru.

## Cara memperbarui aplikasi online

Aplikasi dihosting di Netlify: **https://mathspace-pythagoras.netlify.app**. Setelah mengubah kode:

1. **Naikkan versi cache** di `sw.js`, misalnya `mathspace-v2` menjadi `mathspace-v3`. Jika langkah ini terlewat, HP siswa akan tetap memakai versi lama.
2. Jalankan uji di `tests/test.html` dan pastikan 0 gagal.
3. Buka terminal di folder proyek ini, lalu jalankan:
   ```
   npx netlify-cli deploy --prod --dir .
   ```
4. Buka tautan situs dan cek perubahannya. Di HP siswa, versi baru akan aktif setelah aplikasi ditutup lalu dibuka lagi.

## 2. Struktur folder

```
index.html             kerangka halaman
css/style.css          tampilan
js/pythagoras.js       logika inti (cek tripel, kuadrat, sisi yang hilang)
js/data.js             soal cerita, soal pretest dan posttest
js/app.js              alur aplikasi
manifest.webmanifest   agar bisa dipasang di Android
sw.js                  agar bisa dipakai offline
_headers               pengaturan header Netlify (jenis file manifest, cache sw.js)
icon-*.png             ikon aplikasi untuk Android
tests/test.html        uji otomatis (buka di browser, semua harus hijau)
```

## 3. Dari hasil wawancara menjadi fitur

| Temuan wawancara | Jenis beban | Fitur | Prinsip yang dipakai |
|---|---|---|---|
| P2: bingung menentukan sisi miring jika posisi bilangan dibolak-balik | Intrinsic | **Materi 1** (ketuk sisi miring pada segitiga yang posisinya berubah), **Cek Tripel** (urutkan otomatis dan tandai c), **Latihan Level 1** | Pre-training konsep sisi miring sebelum rumus; signaling: c selalu berwarna oranye |
| P3: keliru mengkuadratkan bilangan besar | Extraneous | **Kalkulator kuadrat** yang memecah hitungan (24² = 24×20 + 24×4), **Materi 5** kelipatan tripel dan FPB, **Latihan Level 3** | Mengurangi beban hitung yang tidak terkait konsep |
| Langkah pemeriksaan belum sistematis | Intrinsic dan Germane | **Pembahasan langkah demi langkah** yang dibuka satu per satu (urutkan → tentukan c → kuadratkan → bandingkan → simpulkan) | Segmenting; worked example |
| P5: sulit pada soal cerita | Intrinsic | **Latihan Level 4**: soal cerita dua tahap (1. kenali sisi miring, 2. hitung) | Memecah masalah kompleks menjadi submasalah |
| P1: penjelasan guru tentang kuadrat sisi membantu | Germane | **Materi 3**: model luas persegi 3² + 4² = 5² | Representasi visual untuk membangun skema |
| P4: belum ada media khusus | Konteks | Aplikasi mandiri yang bisa dibuka offline di HP | — |

### Prinsip pengelolaan beban kognitif lainnya
- **Satu ide per layar.** Materi dibagi menjadi 6 bagian pendek. Tombol *Lanjut* baru aktif setelah aktivitas di layar selesai.
- **Contoh lengkap → sebagian → mandiri (fading).** Materi 6: Contoh 1 dibahas lengkap, Contoh 2 siswa melengkapi satu langkah, Contoh 3 siswa mengisi semua langkah.
- **Bantuan berkurang bertahap.** Level 1–2: petunjuk langsung tampil pada 2 soal pertama. Level 3–4: petunjuk hanya muncul jika diminta.
- **Umpan balik yang menjelaskan.** Setiap jawaban diikuti alasan dan langkah penyelesaian, bukan hanya benar/salah.
- **Tampilan tenang.** Satu warna aksen untuk sisi miring, tanpa animasi atau hiasan yang mengganggu.

## 4. Pengukuran untuk penelitian

**Tes.** Pretest (Form A) dan Posttest (Form B) masing-masing 10 soal setara, tanpa petunjuk dan tanpa kalkulator.

> Saat ini soal tes masih dipetakan ke indikator pemahaman konsep (tabel di bawah). Penyesuaian ke proses literasi matematis (merumuskan, menggunakan, menafsirkan, bernalar) tercatat sebagai tugas P1 di [task.md](task.md).

Pemetaan soal saat ini:

| Indikator | Jumlah soal |
|---|---|
| 1. Menyatakan ulang konsep | 1 |
| 2. Mengklasifikasi objek (tripel atau bukan, termasuk urutan acak) | 2 |
| 3. Memberi contoh dan bukan contoh | 1 |
| 4. Menyajikan konsep dalam berbagai representasi | 2 |
| 5. Menggunakan prosedur | 2 |
| 6. Mengaplikasikan konsep (soal cerita) | 2 |

**Usaha mental.** Setelah setiap level latihan dan setiap tes, siswa mengisi skala usaha mental Paas (1–9). Ini dapat dipakai sebagai indikator beban kognitif yang dirasakan.

**Hasil.** Menu *Hasil belajar* menampilkan nilai pretest dan posttest, skor per indikator, **N-gain** (rendah < 0,3 ≤ sedang < 0,7 ≤ tinggi), dan riwayat latihan. Tombol **Unduh data (CSV)** menghasilkan file yang bisa dibuka di Excel untuk direkap peneliti.

## 5. Pengujian

Buka `tests/test.html` lewat server lokal (`python -m http.server`, lalu `http://localhost:8000/tests/test.html`). Halaman ini memeriksa:
- logika cek tripel, termasuk urutan acak, bilangan desimal, dan bilangan besar;
- kunci jawaban semua soal cerita dan soal tes;
- semua menu aplikasi bisa dibuka dan dikerjakan tanpa error.

Hasil terakhir: **84 lulus, 0 gagal**.

Uji fitur sesuai matriks wawancara (bagian C laporan):

| Fitur | Cara uji | Hasil yang diharapkan |
|---|---|---|
| Identifikasi sisi miring | Masukkan 13, 5, 12 di Cek Tripel | c = 13, urutan menjadi 5, 12, 13 |
| Kalkulasi kuadrat | Masukkan 30, 50, 40 | 900 + 1.600 = 2.500, juga disebut 10 × (3, 4, 5) |
| Pembahasan bertahap | Masukkan 6, 7, 9 | 5 langkah dan kesimpulan "Bukan Tripel Pythagoras" |
| Soal kontekstual | Kerjakan Latihan Level 4 | Dua tahap per soal, ada pembahasan |
