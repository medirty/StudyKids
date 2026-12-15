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

## Perbaikan Claude, menunggu dicoba Bimo
- [ ] Money Shop kelas 1, 2, 3 (F-1.15 tahap 1): (a) Explore kelas 1, kartu "Good to know" kini punya gambar koin dan uang kertas dengan angkanya. (b) Challenge, jawab salah dua kali: muncul animasi koin jatuh satu per satu dengan total berjalan, dompet pemenang menyala, dan jawaban benar. Cek di HP dan iPad, Rupiah dan Dollar.
