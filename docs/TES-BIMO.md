# Tes Bimo

Daftar yang harus Bimo coba sendiri. Selama masih ada `[ ]`, Claude tidak akan lanjut ke task berikutnya.

**Posisi sekarang: Fase 1, F-1.15 tahap 2 (Place Value Blocks, mainan kedua di urutan daftar) menunggu dicoba Bimo. Berikutnya: Number Line Hops, lalu T10 (/gate 1).**

Cara pakai:
1. Jalankan `npm run dev`, buka alamat yang muncul, pilih mainan, coba satu ronde per kelas yang tertulis.
2. Tulis masukanmu di "Catatan Bimo" (satu poin per baris, sebut nama mainan dan kelasnya), lalu beri tahu Claude di chat.
3. Kalau sudah bagus, ganti `[ ]` jadi `[x]`, atau bilang di chat: "OK bagus, lanjut".
4. Kalau ada yang kurang, tulis di Catatan Bimo dan biarkan `[ ]`. Claude memperbaiki, lalu kamu coba lagi.

Aturan merapikan: catatan yang sudah beres dihapus dari file ini, jadi yang tersisa hanya yang masih terbuka. Perbaikan Claude ditulis sekali di "Menunggu dicoba", dan dihapus setelah Bimo OK.

## Catatan Bimo (masih terbuka)

- PENTING, semua mainan dan semua kelas: Explore harus mengajarkan cara memahami apa yang ditanyakan Challenge (bukan membocorkan jawabannya), dan membantu anak benar-benar paham. Kalau ada soal Challenge yang belum diajarkan di Explore, tulis mainan dan kelasnya di sini.
- PENTING, semua mainan: Explore tiap kelas tidak boleh sama dengan kelas lain pada mainan yang sama.
- (DITUNDA, kelas 4-6) Number Line Hops: soal seperti 789-558 dengan pilihan -500, -100, +100, +500 tidak bisa menambahkan 58.
- (DITUNDA, kelas 4-6) Place Value Blocks: Explore hanya blok dan kolom, tanpa kartu "Good to know". Challenge menanyakan bandingkan angka negatif (-10 ? -17), hundredths, dan × 10 pada desimal (1.45 × 10); belum diajarkan.

## Perbaikan Claude, menunggu dicoba Bimo

- [ ] F-1.15 tahap 2, Place Value Blocks kelas 1, 2, 3: di Explore, kartu "Good to know" sekarang punya tombol "Show me" (kelas 1-3). Tekan beberapa kali: pertama membangun angka dengan blok yang jatuh satu per satu sambil dibacakan, lalu soal pilihan (tanda < >, nilai angka, membulatkan, dan lain-lain) dengan jawaban benar menyala dan penjelasannya dibacakan. Cek suara dan animasi tiap kelas. Lalu salah jawab di Challenge (soal bangun angka dan soal pilihan) dan lihat penjelasannya; Next terkunci sampai selesai.
