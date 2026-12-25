# Tes Bimo

Daftar yang harus Bimo coba sendiri. Selama masih ada `[ ]`, Claude tidak akan lanjut ke task berikutnya.

**Posisi sekarang: Fase 2, T4 (Art & Design). T3 GP selesai dan disetujui. A1 Color Lab dan A2 Line Texture disetujui. A3 Pattern Maker kelas 2 dan 3 menunggu dicoba Bimo. Sampingan: dashboard halaman utama, semua 6 task selesai dan disetujui; pembaruan otomatis menunggu dicoba**

Cara pakai:
1. Jalankan `npm run dev`, buka alamat yang muncul, pilih mainan, coba satu ronde per kelas yang tertulis.
2. Tulis masukanmu di "Catatan Bimo" (satu poin per baris, sebut nama mainan dan kelasnya), lalu beri tahu Claude di chat.
3. Kalau sudah bagus, ganti `[ ]` jadi `[x]`, atau bilang di chat: "OK bagus, lanjut".
4. Kalau ada yang kurang, tulis di Catatan Bimo dan biarkan `[ ]`. Claude memperbaiki, lalu kamu coba lagi.

Aturan merapikan: catatan yang sudah beres dihapus dari file ini, jadi yang tersisa hanya yang masih terbuka. Perbaikan Claude ditulis sekali di "Menunggu dicoba", dan dihapus setelah Bimo OK.

## Catatan Bimo (masih terbuka)

- (DITUNDA, kelas 4-6) Number Line Hops: soal seperti 789-558 dengan pilihan -500, -100, +100, +500 tidak bisa menambahkan 58.

- (DITUNDA sampai setelah T4 Art & Design, sebelum /gate 2) Number Line Hops, Challenge: ganti tombol pilihan (+2 dst) dengan anak menggeser loncatan sendiri di garis bilangan (disetujui Bimo 2026-12-17, masukan pengguna).

## Perbaikan Claude, menunggu dicoba Bimo

- [ ] Pattern Maker (Art & Design) kelas 2: di Explore ketuk empat tempat; di Challenge seret empat gambar pola ke tempat asalnya (coba di HP, pakai jari).
- [ ] Pattern Maker (Art & Design) kelas 3: di Explore pilih cap lalu Print, dan ketuk gambar sampai bentuknya terpisah; di Challenge susun ubin (blok berikutnya, atau bentuk dari atas ke bawah).
- [ ] Dashboard auto update: refresh sekali, biarkan terbuka, lalu tambah satu baris di docs/TES-BIMO.md (atau minta Claude mencentang sesuatu). Dalam kira-kira 5 detik tampilannya berubah sendiri. Tulisan yang sedang diketik di kotak tidak boleh hilang.
