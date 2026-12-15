# Tes Bimo

Daftar yang harus Bimo coba sendiri. Selama masih ada `[ ]`, Claude tidak akan lanjut ke task berikutnya.

**Posisi sekarang: Fase 1, T13 selesai (kartu Good to know dihapus semua mainan Math). Berikutnya: T10 (/gate 1).**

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
- (tester) Number Line Hops kelas 1, 2, 3 dan Fraction Pizza kelas 1 vs 2: Explore struktur sama (hanya angka/teks berubah). Perlu dinilai Bimo.
- (tester) /gate 1: Explore mirip antar kelas (kemiripan tombol 0,7 sampai 0,8, teks banyak sama): Tick-Tock Time kelas 1-3, Money Shop kelas 2 vs 3, Angles kelas 2 vs 3, Share & Group kelas 2 vs 3. Perlu dinilai Bimo.
- (tester) Tick-Tock Time kelas 1-3: di soal jam bulat (mis. 7 o'clock) kedua jarum menumpuk di 12, jarum pendek tidak bisa diseret langsung (yang bergerak jarum panjang). Anak harus menggeser jarum panjang dulu. Menunggu Bimo: apakah ini cukup jelas untuk anak.

## Perbaikan Claude, menunggu dicoba Bimo

- [x] Challenge, semua mainan: setelah jawaban salah kedua, penjelasan "Let's look together" dan animasi dihapus. Sekarang hanya pesan singkat "Good try! Let's go on." dan tombol Next. Penjelasan tetap muncul di layar hasil akhir. Coba satu ronde, jawab salah dua kali.
