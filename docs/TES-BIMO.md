# Tes Bimo

Daftar yang harus Bimo coba sendiri. Selama masih ada `[ ]`, Claude tidak akan lanjut ke task berikutnya.

**Posisi sekarang: Fase 2, T3b/T-3: tombol topik di Challenge dihapus dari mockup, menunggu dicoba Bimo. Berikutnya: pasang Graph Builder kelas 1-3 di aplikasi.**

Cara pakai:
1. Jalankan `npm run dev`, buka alamat yang muncul, pilih mainan, coba satu ronde per kelas yang tertulis.
2. Tulis masukanmu di "Catatan Bimo" (satu poin per baris, sebut nama mainan dan kelasnya), lalu beri tahu Claude di chat.
3. Kalau sudah bagus, ganti `[ ]` jadi `[x]`, atau bilang di chat: "OK bagus, lanjut".
4. Kalau ada yang kurang, tulis di Catatan Bimo dan biarkan `[ ]`. Claude memperbaiki, lalu kamu coba lagi.

Aturan merapikan: catatan yang sudah beres dihapus dari file ini, jadi yang tersisa hanya yang masih terbuka. Perbaikan Claude ditulis sekali di "Menunggu dicoba", dan dihapus setelah Bimo OK.

## Catatan Bimo (masih terbuka)

- (DITUNDA, kelas 4-6) Number Line Hops: soal seperti 789-558 dengan pilihan -500, -100, +100, +500 tidak bisa menambahkan 58.

## Perbaikan Claude, menunggu dicoba Bimo

- [ ] Tombol topik di Challenge, 4 mockup di `docs/superpowers/mockups/`: `phase2-graph-popup.html`, `phase2-mirror-popup.html`, `phase2-mirror-grade3.html`, `phase2-measure-rest.html`. Buka, pilih Challenge: tidak ada tombol topik, dan Next berganti jenis soal. Di aplikasi (`npm run dev`) Challenge memang tidak punya tombol topik.
