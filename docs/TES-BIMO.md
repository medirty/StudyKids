# Tes Bimo

Daftar yang harus Bimo coba sendiri. Selama masih ada `[ ]`, Claude tidak akan lanjut ke task berikutnya.

**Posisi sekarang: Fase 1, /gate 1 dijalankan; perbaikan target sentuh dan tombol Say it menunggu dicoba Bimo. Berikutnya: T10 (/gate 1 ulang bila perlu), lalu /phase 1.**

Cara pakai:
1. Jalankan `npm run dev`, buka alamat yang muncul, pilih mainan, coba satu ronde per kelas yang tertulis.
2. Tulis masukanmu di "Catatan Bimo" (satu poin per baris, sebut nama mainan dan kelasnya), lalu beri tahu Claude di chat.
3. Kalau sudah bagus, ganti `[ ]` jadi `[x]`, atau bilang di chat: "OK bagus, lanjut".
4. Kalau ada yang kurang, tulis di Catatan Bimo dan biarkan `[ ]`. Claude memperbaiki, lalu kamu coba lagi.

Aturan merapikan: catatan yang sudah beres dihapus dari file ini, jadi yang tersisa hanya yang masih terbuka. Perbaikan Claude ditulis sekali di "Menunggu dicoba", dan dihapus setelah Bimo OK.

## Catatan Bimo (masih terbuka)

- PENTING, semua mainan: Explore tiap kelas tidak boleh sama dengan kelas lain pada mainan yang sama.
- (DITUNDA, kelas 4-6) Number Line Hops: soal seperti 789-558 dengan pilihan -500, -100, +100, +500 tidak bisa menambahkan 58.
- (tester) Shape Spotter kelas 1, 2, 3: tombol dan struktur Explore hampir sama (kemiripan tombol 0,8 sampai 1,0 antar kelas; hanya teks kartu yang beda). Perlu dinilai Bimo.
- (tester) Number Line Hops kelas 1, 2, 3 dan Fraction Pizza kelas 1, 2, 3: Explore struktur sama (hanya angka/teks berubah; di Fraction Pizza hanya pilihan jumlah bagian yang bertambah: 2 / 2,4 / 2,3,4,5,6,8,10). Perlu dinilai Bimo.
- (tester) /gate 1 ulang: Place Value Blocks kelas 1 vs 2: Explore hampir sama (tombol sama, hanya batas angka 20 vs dua digit dan daftar "Places in a line" 10 vs 20). Perlu dinilai Bimo.
- (tester) /gate 1: Explore mirip antar kelas (kemiripan tombol 0,7 sampai 0,8, teks banyak sama): Tick-Tock Time kelas 1-3, Money Shop kelas 2 vs 3, Angles kelas 2 vs 3, Share & Group kelas 2 vs 3. Perlu dinilai Bimo.
- (tester) Tick-Tock Time kelas 1-3: di soal jam bulat (mis. 7 o'clock) kedua jarum menumpuk di 12, jarum pendek tidak bisa diseret langsung (yang bergerak jarum panjang). Anak harus menggeser jarum panjang dulu. Menunggu Bimo: apakah ini cukup jelas untuk anak.

## Perbaikan Claude, menunggu dicoba Bimo

- [x] Challenge, semua mainan: setelah jawaban salah kedua, penjelasan "Let's look together" dan animasi dihapus. Sekarang hanya pesan singkat "Good try! Let's go on." dan tombol Next. Penjelasan tetap muncul di layar hasil akhir. Coba satu ronde, jawab salah dua kali.
- [x] Temuan /gate 1, target sentuh: tombol Explore yang tingginya 40 px kini 48 px (Angles & Turns, Chance Spinner, Graph Builder, Measure It, Mirror & Move, Time Trip, Treasure Map, Area & Perimeter), tombol tanggal kalender Time Trip, dan slider Counting Jar. Coba di HP: tombol mudah dipencet dan tidak ada yang terpotong. Kotak kecil di Counting Jar kelas 2 (100 kotak) dan Area & Perimeter kelas 3 (grid 8 kolom) sengaja tidak diubah, karena kalau dibesarkan tidak muat di lebar 360 px.
- [x] Shape Spotter kelas 1-3, Explore: tombol 🔊 "Say it" abu-abu dan tidak bisa ditekan sampai satu bentuk dipilih. Coba buka mainannya, lalu pilih satu bentuk: tombol harus menyala dan mengucapkan namanya.
- [ ] Speech di HP dan tablet: kecepatan suara di layar sentuh diturunkan (1,25 jadi 0,95), laptop tetap. Coba tekan 🔊 atau lihat penjelasan Explore di HP dan iPad: apakah kecepatannya sekarang sama nyamannya dengan di laptop? Kalau masih terlalu cepat atau terlalu lambat, sebut saja.
