# Tes Bimo

Daftar yang harus Bimo coba sendiri. Selama masih ada `[ ]`, Claude tidak akan lanjut ke task berikutnya.

**Posisi sekarang: Fase 1, perbaikan /gate 1 sudah di-OK Bimo. Temuan teknis gate 1 ulang sudah di-OK Bimo. Berikutnya T10 (/gate 1 ulang untuk tes dan build), lalu /phase 1.**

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

_(kosong; semua perbaikan sudah di-OK Bimo)_
