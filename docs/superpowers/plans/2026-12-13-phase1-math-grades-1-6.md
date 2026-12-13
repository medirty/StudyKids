# Fase 1: Math Kelas 1-3, Rencana Kerja

Sumber: `docs/PRD.md` §4, §8, §9, §10, §11 dan `docs/FITUR.md` (F-1.5 sampai F-1.11). Kalau ada beda dengan `2026-11-19-math-grades-1-6-design.md`, PRD menang.
**Perubahan 2026-12-13 (disetujui Bimo): cakupan jadi kelas 1-3.** Kelas 4-6 ditunda sampai ada permintaan (tombol "Notify me for Grade 4+", F-3.17). Kode dan mainan kelas 4-6 yang sudah jadi tidak dihapus, hanya disembunyikan (F-1.14). Sisa kerja: 63 kode kelas 1-3 (dari 163). Gelombang M3 gugur, Number Detective gugur, 12 mainan baru. Bagian di bawah yang menyebut kelas 4-6 atau 23 mainan hanya sejarah; yang berlaku adalah catatan ini.

Status: **disetujui Bimo 2026-12-13.** T1 dan T2 selesai (F-1.5). T3 selesai (F-1.7). T4 selesai (F-1.8). T5/M1 langkah 1 selesai (`meta.strand` + daftar mainan dikelompokkan). M1 langkah 2 selesai (tabel cakupan `docs/curriculum/math-0096.md`: 288 kode, semua `planned`, plus tesnya). M1 langkah 3 selesai (Clock kelas 1-4, baris 1Gt.03, 2Gt.02, 3Gt.02, 4Gt.02 jadi `done`; ada `src/core/mix.ts`). M1 langkah 5 mulai: Number Line Hops kelas 1-6 selesai (20 baris `done`; garis 21 tanda dengan skala per soal, `scale.ts`). M1 langkah 4 selesai (Counting Jar = count20 untuk kelas 1-3, 10 baris jadi `done`). Berikutnya M1: perluas 5 mainan lama sisanya (mulai Number Line Hops); tiap mainan selesai, ubah barisnya jadi `done`.

## Keputusan yang sudah disetujui Bimo

- **Semua tujuan belajar Cambridge Math 0096 tercakup. Tidak ada batas jumlah mainan Math per kelas** (PRD §4 F-1.6 sudah diubah, commit `e117e44`). Batas 4 mainan tetap berlaku untuk mapel lain sampai Bimo bilang lain.
- Peta 23 mainan, tabel cakupan, dan 6 gelombang (M1-M6) mengikuti `2026-11-19-math-grades-1-6-design.md` §5-6.7.
- Anggaran performa PRD §9 dipakai (halaman pertama di bawah 4 detik, 4G, HP biasa).
- Pemilih kelas sudah ada di prototipe. Dipoles saja, tanpa mockup baru, kecuali Bimo minta lain.
- Kerja di cabang `phase-1-math`. Berhenti dan lapor setelah T1 (keputusan arsitektur).

## Cakupan: 23 mainan Math

Jumlah mainan per kelas menurut desain: K1 13, K2 17, K3 19, K4 19, K5 19, K6 19. Tujuh mainan sudah ada (Count to 20, Number Line Hops, Tick-Tock Time, Shape Spotter, Place Value Blocks, Fraction Pizza, Times Tables), 16 baru. Daftar lengkap dan isi per kelas ada di §5 desain lama. Daftar mainan di layar dikelompokkan: Number, Geometry & Measure, Statistics & Probability.

Satu lagi: tabel cakupan `docs/curriculum/math-0096.md` (belum ada, dibuat di M1) memetakan tiap kode tujuan belajar ke satu mainan. Bimo tidak punya dokumen silabus 0096, jadi Claude menyusun tabel dari desain lama dan pengetahuan umum tentang framework publik (diparafrase), lalu Bimo memeriksa kelengkapannya. Tes membaca tabel itu. Di akhir M6 tidak boleh ada kode yang belum tertutup.

## Aturan umum

- Satu tugas = satu commit di cabang `phase-1-math` (bukan `main`). Pesan commit berawalan `feat:`, `fix:`, `test:`, atau `docs:`.
- Tes lama tidak boleh dihapus atau dilemahkan. Kalau ada tes lama yang harus berubah, alasannya ditulis di commit.
- Setiap tugas selesai hanya jika `npm test` dan `npm run build` lulus. Hasilnya dilaporkan apa adanya.
- Tidak ada dependensi baru.
- Soal dan gambar dibuat sendiri. Tujuan belajar boleh mengacu ke framework publik, soal resmi tidak boleh disalin.
- Teks untuk anak singkat, berbahasa Inggris, dan dipisah dari logika.

## Tugas

### T1. Kontrak Toy dipisah: mesin dan data konten (F-1.5) | Model: Opus
Mesin (UI mainan, mesin ronde, kit UI) tetap publik. Data soal, penjelasan, dan aset khusus mapel menjadi paket konten yang dimuat lewat satu pintu (`loadContentPack`). Di Fase 1 pintu itu membaca paket lokal. Di Fase 3 pintu yang sama bisa diganti dengan permintaan ke server tanpa mengubah mainan.
Juga: `meta.objective` boleh berbeda per kelas (`string | Partial<Record<Stage, string>>`).
Dibuat di tugas ini: antarmuka paket konten dan satu mainan percontohan (Count to 20).
Cara memeriksa:
- Tes baru: mesin ronde berjalan dengan paket konten tiruan.
- Semua tes lama lulus tanpa diubah.
- `npm run build` bersih, dan ukuran JS awal diukur sebagai titik awal anggaran.
- Bimo membaca ringkasan rancangannya sebelum T2 dimulai (keputusan arsitektur).

### T2. Pindahkan 6 mainan Math sisanya ke bentuk baru (F-1.5) | Model: Sonnet
Clock, Number Line Hops, Shape Spotter, Place Value Blocks, Fraction Pizza, Times Tables. Satu mainan satu commit.
Cara memeriksa: tes tiap mainan tetap lulus tanpa diubah, perilaku Kelas 1 dan 3 sama seperti sekarang.

### T3. Soal selalu bervariasi dari generator dengan seed (F-1.7) | Model: Sonnet
Periksa dulu apakah semua generator memang memakai `rng` yang diberikan dan memakai seed berbeda tiap ronde. Perbaiki yang tidak.
Cara memeriksa (tes dulu, baru perbaikan):
- Seed sama menghasilkan soal sama, seed berbeda menghasilkan soal berbeda.
- 50 seed acak per mainan per kelas: jawaban benar selalu lolos `check`, tidak ada soal kembar dalam satu ronde.

### T4. Penjelasan lembut untuk jawaban salah (F-1.8) | Model: Sonnet
Periksa `hint` dan `explain` di semua mainan Math.
Cara memeriksa (tes dulu):
- Tidak ada kata "Salah" atau "Wrong" yang keras di teks untuk anak.
- Teks hint tidak memuat jawaban benar.
- Teks pendek (batas panjang ditentukan di tes).

### T5. Gelombang mainan Math (F-1.6) | Model: Sonnet
Satu gelombang satu rangkaian commit, tiap gelombang ditutup dengan tes lengkap dan laporan ke Bimo.
- **M1.** Perluas 7 mainan lama ke kelas barunya (Kelas 1 dan 3 tidak berubah perilakunya). Tambah `meta.strand` dan pengelompokan daftar mainan. Perbaiki "→" di penjelasan Times Tables. Buat tabel cakupan dan tesnya.
- **M2 Bilangan:** Patterns & Sequences, Share & Group, Big Multiply, Money Shop (Number Detective gugur, hanya kelas 4-6).
- **M3:** gugur (Fraction-Decimal-%, Recipe Mixer, Operation Order hanya kelas 4-6, ditunda).
- **M4 Ukur dan waktu:** Time Trip, Measure It, Area & Perimeter.
- **M5 Geometri:** Angles & Turns, Mirror & Move, Treasure Map.
- **M6 Data:** Graph Builder, Chance Spinner. Ditutup dengan pemeriksaan bahwa semua kode kelas 1-3 di tabel cakupan tertutup (kode kelas 4-6 tetap `planned`).
Cara memeriksa:
- Tes membaca tabel cakupan: tiap kode punya mainan, dan `meta.stages` mainan itu mencakup kelasnya.
- Tiap mainan menghasilkan satu ronde penuh yang bisa dijawab benar di tiap kelasnya.
- Bimo mencoba satu ronde per kelas setelah tiap gelombang (laporan singkat).

### T6. Pemilih kelas (F-1.9) | Model: Sonnet
Periksa layar yang ada (`src/ui/screens/gradeMenu.ts`). Tampilkan hanya kelas 1-3; kelas 4-6 disembunyikan lewat satu pengaturan (F-1.14), tanpa menghapus mainan atau konten. Perbaiki hanya yang kurang: kartu sama rata, teks singkat, kelas terakhir diingat.
Cara memeriksa: tes e2e: pilih kelas lalu hanya mainan kelas itu yang tampil, dikelompokkan per bagian, dan kelas terakhir diingat setelah muat ulang.

### T7. Poles tampilan ringan (F-1.10) | Model: Sonnet
Spasi, warna, tipografi, animasi ringan. Gaya prototipe dipertahankan. Tidak ada halaman baru.
Cara memeriksa: tangkapan layar sebelum dan sesudah di Playwright, Bimo melihat dan setuju.

### T8. Responsif 360px sampai laptop (F-1.11) | Model: Sonnet
Tes e2e pada lebar 360px, iPad, dan laptop untuk pemilih kelas, daftar mainan, dan satu ronde.
Cara memeriksa: tidak ada teks terpotong atau kotak tidak sejajar, tidak ada gulir ke samping. Bimo mengecek di HP dan iPad sungguhan.

### T9. Rapikan klaim offline PWA (catatan PRD §4 untuk F-1.4) | Model: Sonnet
`package.json` masih menulis "an offline study app". Hapus klaim offline di sana dan di teks aplikasi bila ada. Service worker hanya menyimpan kerangka aplikasi. Catatan dari T2: precache workbox sekarang ikut menyimpan file paket konten (`dist/assets/<toy>-*.js`), keluarkan dari precache.
Cara memeriksa: pencarian kata "offline" di `src/`, `index.html`, `package.json`, dan `vite.config.ts` tidak menemukan klaim.

### T10. Gerbang Fase 1 | Model: Opus (sekali)
Jalankan `/gate 1`.
Cara memeriksa (PRD §10):
1. `npm test` lulus.
2. `npm run build` bersih tanpa peringatan.
3. `npm run e2e` lulus (termasuk emulasi HP dan iPad).
4. Anggaran §9 terpenuhi: JS awal maksimal 150 KB gzip, satu paket mainan maksimal 100 KB gzip, TTI maksimal 4 detik, LCP maksimal 2,5 detik (Lighthouse mobile).
5. Bimo menyetujui. Setelah itu tag `phase-1-done` dan gabung ke `main` hanya atas izin Bimo.

## Urutan dan ketergantungan

T1 -> T2 -> (T3, T4) -> T5 (M1 sampai M6) -> T6 -> T7 -> T8 -> T9 -> T10. T3 dan T4 boleh dikerjakan setelah T2 selesai. T9 bisa kapan saja, paling mudah di akhir.

## Risiko

- **T5 besar:** 12 mainan baru (setelah cakupan kelas 1-3) dengan isi berbeda per kelas. Dikerjakan per gelombang, tiap gelombang bisa dicek dan dibatalkan sendiri. Fase 1 jadi jauh lebih panjang dari rencana awal.
- **Anggaran ukuran:** sudah diputuskan Bimo: paket konten dipecah per mainan, dimuat saat mainan dibuka (PRD §7 dan §9 diubah). T1 membangun kontrak paketnya, T10 mengukur.
- Kelas 4-6 membuka di Challenge, jadi Challenge harus bisa dimainkan tanpa membaca Explore dulu.
- Tujuan belajar Cambridge hanya diparafrase. Soal dan gambar resmi tidak disalin.
