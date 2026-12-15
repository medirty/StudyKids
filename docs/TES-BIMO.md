# Tes Bimo

Daftar yang harus Bimo coba sendiri. Selama masih ada `[ ]`, Claude tidak akan lanjut ke task berikutnya.

**Posisi sekarang: Fase 1, F-1.15 tahap 1 (Money Shop) menunggu dicoba Bimo. Lalu perluas ke mainan lain, lalu T10 (/gate 1).**

Cara pakai:
1. Jalankan `npm run dev`, buka alamat yang muncul, pilih mainan, coba satu ronde per kelas yang tertulis.
2. Tulis masukanmu di "Catatan Bimo" (satu poin per baris, sebut nama mainan dan kelasnya), lalu beri tahu Claude di chat.
3. Kalau sudah bagus, ganti `[ ]` jadi `[x]`, atau bilang di chat: "OK bagus, lanjut".
4. Kalau ada yang kurang, tulis di Catatan Bimo dan biarkan `[ ]`. Claude memperbaiki, lalu kamu coba lagi.

Aturan merapikan: catatan yang sudah beres dihapus dari file ini, jadi yang tersisa hanya yang masih terbuka. Perbaikan Claude ditulis sekali di "Menunggu dicoba", dan dihapus setelah Bimo OK.

## Catatan Bimo (masih terbuka)

- PENTING, semua mainan dan semua kelas: Explore harus mengajarkan apa yang ditanyakan Challenge, dan membantu anak benar-benar paham. Kalau ada soal Challenge yang belum diajarkan di Explore, tulis mainan dan kelasnya di sini.
- PENTING, semua mainan: Explore tiap kelas tidak boleh sama dengan kelas lain pada mainan yang sama.
- (tester) Money Shop kelas 3 (F-1.15 tahap 1): animasi "Show me" untuk soal total, change, dan notation hanya menjatuhkan koin untuk jawaban akhir ("The answer is $7.85"). Penjumlahan dua harga, pengurangan uang kembalian, dan titik desimal (dolar | sen) tidak diperlihatkan. Perlu penilaian Bimo: cukup, atau demo harus meniru langkahnya.
- (tester) Money Shop kelas 2 dan 3: Challenge menanyakan "find" (tap koin/uang kertas bernilai X) di kelas 2 dan "count" (jumlah dompet) di kelas 3, tetapi Explore kedua kelas tidak punya latihan membaca angka pada koin atau menghitung isi dompet. Gambar koin hanya ada di Explore kelas 1. Perlu penilaian Bimo. Explore kelas 1, 2, 3 sudah berbeda satu sama lain (baki saja, toko + bandingkan dompet, toko + jumlah harga + dolar dan sen).
- (DITUNDA, kelas 4-6) Number Line Hops: soal seperti 789-558 dengan pilihan -500, -100, +100, +500 tidak bisa menambahkan 58.
- (DITUNDA, kelas 4-6) Place Value Blocks: Explore hanya blok dan kolom, tanpa kartu "Good to know". Challenge menanyakan bandingkan angka negatif (-10 ? -17), hundredths, dan × 10 pada desimal (1.45 × 10); belum diajarkan.
- (tester) Money Shop kelas 1: "Show me" hanya menunjukkan menghitung tiga koin, padahal Challenge kelas 1 hanya menanyakan "tap koin/uang kertas X" dan "berapa nilai koin ini". Cara membaca angka pada koin hanya ada di gambar "Good to know". Perlu penilaian Bimo.
## Perbaikan Claude, menunggu dicoba Bimo
- [ ] Money Shop kelas 1, 2, 3 (F-1.15 tahap 1): (a) Explore kelas 1, kartu "Good to know" punya gambar koin dan uang kertas. (b) Challenge, jawab salah dua kali: animasi koin jatuh satu per satu dengan total berjalan. (c) BARU: di Explore semua kelas, tepat di bawah pilihan Rupiah/Dollar, ada kartu "Watch the money add up" dengan tombol "▶️ Show me" yang memutar animasi yang sama. Ini jawaban catatan "belum melihat animasi". Cek di HP dan iPad.
- [ ] Money Shop kelas 1, 2, 3: animasi "Show me" dan demo jawaban salah sekarang lebih lambat (0,9 detik per koin) dan menunggu suara selesai sebelum koin berikutnya, jadi suara tidak terputus. Coba dengan suara otomatis menyala.
