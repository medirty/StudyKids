# Tes Bimo

Daftar yang harus Bimo coba sendiri. Selama masih ada `[ ]`, Claude tidak akan lanjut ke task berikutnya.

**Posisi sekarang: Fase 2, T-3: Mirror Move kelas 1-2 di aplikasi dan mockup permainan baru kelas 3, menunggu dicoba Bimo.**

Cara pakai:
1. Jalankan `npm run dev`, buka alamat yang muncul, pilih mainan, coba satu ronde per kelas yang tertulis.
2. Tulis masukanmu di "Catatan Bimo" (satu poin per baris, sebut nama mainan dan kelasnya), lalu beri tahu Claude di chat.
3. Kalau sudah bagus, ganti `[ ]` jadi `[x]`, atau bilang di chat: "OK bagus, lanjut".
4. Kalau ada yang kurang, tulis di Catatan Bimo dan biarkan `[ ]`. Claude memperbaiki, lalu kamu coba lagi.

Aturan merapikan: catatan yang sudah beres dihapus dari file ini, jadi yang tersisa hanya yang masih terbuka. Perbaikan Claude ditulis sekali di "Menunggu dicoba", dan dihapus setelah Bimo OK.

## Catatan Bimo (masih terbuka)

- (DITUNDA, kelas 4-6) Number Line Hops: soal seperti 789-558 dengan pilihan -500, -100, +100, +500 tidak bisa menambahkan 58.

## Perbaikan Claude, menunggu dicoba Bimo

- [ ] Mirror Move kelas 1-3 di aplikasi (`npm run dev`, Math, Mirror & Move). Coba Explore dan Challenge tiap kelas. Kelas 1: putar balok ke lubang. Kelas 2: lipat, kincir, katak di kolam. Kelas 3: lipat dan cermin dua arah. Beda dari mockup: kalau jawaban percobaan pertama salah, adegan tidak memperlihatkan jawabannya.
- [ ] Mirror Move kelas 3, contoh permainan baru (mockup, aplikasi belum diubah). Buka `docs/superpowers/mockups/phase2-mirror-grade3.html` di browser. Explore: Ink blot (tetes cat, lipat) dan Mirror stick (taruh cermin). Challenge: Other half (warnai separuh) dan Find the mirror (pilih garis). Kalau setuju, baru dipasang di aplikasi menggantikan permainan kelas 3 yang sama dengan kelas 2.
