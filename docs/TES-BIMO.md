# Tes Bimo

Daftar yang harus Bimo coba sendiri. Selama masih ada `[ ]`, Claude tidak akan lanjut ke task berikutnya.

**Posisi sekarang: Fase 1, perbaikan /gate 1 sudah di-OK Bimo. Explore mirip antar kelas dinilai cukup oleh Bimo. Berikutnya T10 (/gate 1 ulang), lalu /phase 1.**

Cara pakai:
1. Jalankan `npm run dev`, buka alamat yang muncul, pilih mainan, coba satu ronde per kelas yang tertulis.
2. Tulis masukanmu di "Catatan Bimo" (satu poin per baris, sebut nama mainan dan kelasnya), lalu beri tahu Claude di chat.
3. Kalau sudah bagus, ganti `[ ]` jadi `[x]`, atau bilang di chat: "OK bagus, lanjut".
4. Kalau ada yang kurang, tulis di Catatan Bimo dan biarkan `[ ]`. Claude memperbaiki, lalu kamu coba lagi.

Aturan merapikan: catatan yang sudah beres dihapus dari file ini, jadi yang tersisa hanya yang masih terbuka. Perbaikan Claude ditulis sekali di "Menunggu dicoba", dan dihapus setelah Bimo OK.

## Catatan Bimo (masih terbuka)

- (DITUNDA, kelas 4-6) Number Line Hops: soal seperti 789-558 dengan pilihan -500, -100, +100, +500 tidak bisa menambahkan 58.
- (tester) Tick-Tock Time kelas 1-3: di soal jam bulat (mis. 7 o'clock) kedua jarum menumpuk di 12, jarum pendek tidak bisa diseret langsung (yang bergerak jarum panjang). Anak harus menggeser jarum panjang dulu. Menunggu Bimo: apakah ini cukup jelas untuk anak.

## Perbaikan Claude, menunggu dicoba Bimo

- [x] Temuan teknis /gate 1 ulang (satu baris, coba di HP lebar 360 px): (a) tombol Next kini baru bisa ditekan sekitar 0,4 detik setelah muncul, jadi ketukan ganda pada Check tidak melompati "Good try!"; (b) Fraction Pizza, tombol 🔊 sebelum ada irisan berwarna kini mengucapkan "Tap slices to colour them"; (c) kotak pilihan jawaban yang turun ke beberapa baris kini sama tinggi; (d) Measure It kelas 1-2, setelah menekan Length halaman tidak lagi bergeser ke samping. Tidak diubah: sel kalender Time Trip kelas 2 (39 px, tidak muat 48 px di 360 px), Counting Jar kelas 2, Area & Perimeter kelas 3.
