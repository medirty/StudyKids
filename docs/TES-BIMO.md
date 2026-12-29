# Tes Bimo

Daftar yang harus Bimo coba sendiri. Selama masih ada `[ ]`, Claude tidak akan lanjut ke task berikutnya.

**Posisi sekarang: Fase 2, T-4 mode main: perbaikan ukuran permainan saat "Great job" menunggu dicoba Bimo (Number Line Hops kelas 1 belum dipasang di aplikasi).**

Cara pakai:
1. Jalankan `npm run dev`, buka alamat yang muncul, pilih mainan, coba satu ronde per kelas yang tertulis.
2. Tulis masukanmu di "Catatan Bimo" (satu poin per baris, sebut nama mainan dan kelasnya), lalu beri tahu Claude di chat.
3. Kalau sudah bagus, ganti `[ ]` jadi `[x]`, atau bilang di chat: "OK bagus, lanjut".
4. Kalau ada yang kurang, tulis di Catatan Bimo dan biarkan `[ ]`. Claude memperbaiki, lalu kamu coba lagi.

Aturan merapikan: catatan yang sudah beres dihapus dari file ini, jadi yang tersisa hanya yang masih terbuka. Perbaikan Claude ditulis sekali di "Menunggu dicoba", dan dihapus setelah Bimo OK.

## Catatan Bimo (masih terbuka)

- (DITUNDA, kelas 4-6) Number Line Hops: soal seperti 789-558 dengan pilihan -500, -100, +100, +500 tidak bisa menambahkan 58.
## Perbaikan Claude, menunggu dicoba Bimo

- [ ] Mode main Challenge, pesan "Great job" tidak lagi mengubah ukuran permainan: jalankan `npm run dev`, buka http://localhost:5173/docs/superpowers/mockups/phase2-mode-main-numberline.html, pilih Challenge, jawab benar dan salah di HP dan iPad tegak. Pesan kini melayang di atas permainan, tepat di atas tombol Check. Berlaku juga untuk Measure It, Counting Jar, dan Place Value Blocks kelas 1 di aplikasi: cek satu soal masing-masing, terutama apakah pesan "Almost!" menutupi benda yang perlu diketuk.
