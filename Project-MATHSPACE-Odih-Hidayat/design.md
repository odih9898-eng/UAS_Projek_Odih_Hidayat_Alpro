# Desain — MathSpace Pythagoras

Dokumen ini berisi aturan desain pembelajaran dan tampilan. Setiap fitur baru harus mengikuti aturan di sini.

## 1. Prinsip pembelajaran

### 1.1 Pengelolaan beban kognitif

| Jenis beban | Sumber pada materi ini | Strategi | Penerapan di aplikasi |
|---|---|---|---|
| **Intrinsic** (kerumitan materi) | Menentukan sisi miring, menghubungkan cerita dengan rumus | **Segmenting**: satu ide per layar. **Pre-training**: konsep sisi miring diajarkan sebelum rumus. **Sequencing**: dari mudah ke sulit. | 6 bagian materi pendek; latihan Level 1 → 4; soal cerita dipecah menjadi "rumuskan" lalu "hitung" |
| **Extraneous** (beban yang tidak perlu) | Kuadrat bilangan besar, tampilan ramai, harus mengingat langkah | **Kalkulator kuadrat** yang menunjukkan cara. **Signaling**: warna khusus untuk c. **Contiguity**: gambar dan angka berdampingan. Tanpa hiasan. | c selalu oranye; segitiga dan langkah dalam satu kartu; tidak ada animasi dekoratif |
| **Germane** (pembentukan skema) | Memahami *mengapa* a² + b² = c² | **Worked example → completion → mandiri**. Umpan balik dengan alasan. Variasi konteks. | Materi 6 (contoh memudar); setiap jawaban diikuti pembahasan; konteks soal beragam |

### 1.2 Literasi matematis

Setiap soal cerita dirancang mengikuti siklus pemodelan:

```
Situasi nyata ──(merumuskan)──► Segitiga siku-siku + sisi miring
      ▲                                     │
      │ (menafsirkan)                       │ (menggunakan)
      │                                     ▼
Jawaban dalam konteks ◄──────────── Hasil hitungan
```

Aturan menulis soal literasi:
- Narasi singkat, maksimal 3 kalimat, dengan kata yang dikenal siswa SMP.
- Sertakan satuan (m, km, cm).
- Pisahkan langkah: (1) tentukan sisi miring, (2) hitung, (3) tafsirkan atau periksa kewajaran.
- Gunakan konteks yang beragam: personal, pekerjaan, sosial, ilmiah.
- Sertakan beberapa soal yang tidak meminta hitungan, melainkan keputusan (misalnya "Apakah tangga 5 m cukup untuk …?").

### 1.3 Bantuan yang memudar

| Tahap | Bantuan |
|---|---|
| Materi | Penuh: penjelasan, gambar, pembahasan |
| Latihan Level 1–2 | Petunjuk muncul otomatis pada 2 soal pertama, lalu hanya jika diminta |
| Latihan Level 3–4 | Petunjuk hanya jika diminta; kalkulator tersedia tetapi tertutup |
| Tes | Tanpa petunjuk, tanpa kalkulator, tanpa umpan balik per soal |

## 2. Tampilan

### 2.1 Warna

Semua warna didefinisikan sebagai variabel di `:root` (`css/style.css`), dengan versi mode gelap.

| Token | Terang | Gelap | Kegunaan |
|---|---|---|---|
| `--primary` | `#2f5d8a` | `#6ea8dc` | Tombol, tab aktif, header |
| `--hyp` | `#d9480f` | `#ff8a4c` | **Hanya** untuk sisi miring c |
| `--leg` | `#2f5d8a` | `#6ea8dc` | Sisi tegak a dan b |
| `--ok` / `--ok-soft` | `#2b8a3e` / `#e9f7ec` | `#5ccf73` / `#173020` | Jawaban benar |
| `--bad` / `--bad-soft` | `#c92a2a` / `#fdecec` | `#ff6b6b` / `#3a1c1c` | Jawaban salah |
| `--ink`, `--muted`, `--line`, `--bg`, `--card` | | | Teks, garis, latar |

Aturan: jangan memakai warna oranye (`--hyp`) untuk hal lain. Konsistensi warna ini adalah isyarat utama bagi siswa.

### 2.2 Tipografi
- Font sistem (`system-ui`), ukuran dasar 17 px, tinggi baris 1,55.
- Hitungan memakai font monospace (kelas `.math`) agar angka sejajar.
- Pangkat ditulis dengan karakter `²`, bukan `^2`.
- Angka ribuan memakai titik: 1.369 (`Pyth.fmt`).

### 2.3 Komponen

| Komponen | Kelas CSS | Catatan |
|---|---|---|
| Kartu | `.card` | Wadah satu ide |
| Tombol | `.btn`, `.btn.secondary`, `.btn.ghost` | Tinggi minimal 46 px |
| Item menu | `.menu-item` | Lingkaran nomor berubah menjadi ✓ hijau bila selesai |
| Pilihan jawaban | `.opt` (+ `.selected`, `.correct`, `.wrong`) | `.options.inline` untuk pilihan angka |
| Umpan balik | `.feedback.ok`, `.feedback.bad` | Selalu berisi alasan |
| Petunjuk | `.hint` | Latar biru muda |
| Langkah | `ol.steps` | Bernomor otomatis |
| Segitiga | `triangleSVG()` | Tanda siku-siku, label a, b, c, bisa diklik |
| Kotak kuadrat | `squareGrid()` | Persegi berpetak n × n |
| Skala usaha | `.effort` | 9 tombol, label di kedua ujung |

### 2.4 Tata letak
- Lebar konten maksimal 640 px, jarak tepi 16 px.
- Menu tab bawah dengan 5 tab: Beranda, Materi, Cek Tripel, Latihan, Tes.
- Header berisi judul halaman dan tombol kembali.
- Satu kolom; tidak ada gulir mendatar pada layar 360 px.

### 2.5 Aksesibilitas
- Target sentuh minimal 44 px; garis segitiga punya area klik 28 px.
- Informasi tidak hanya bergantung pada warna: jawaban benar diberi teks "Benar!" dan jawaban yang tepat ditandai.
- Isian angka memakai `inputmode="numeric"` agar keyboard angka muncul di HP.
- Mode gelap mengikuti pengaturan perangkat.

## 3. Bahasa
- Sapa siswa dengan "kamu".
- Kalimat pendek dan aktif. Satu instruksi per kalimat.
- Umpan balik salah harus menenangkan dan mengarahkan, misalnya "Belum tepat. Cari dulu tanda kotak kecil …", bukan "Salah!".
- Istilah tetap: **sisi miring**, **sisi tegak**, **Tripel Pythagoras**, **kuadrat**.
