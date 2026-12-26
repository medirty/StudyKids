# Tes Bimo

Daftar yang harus Bimo coba sendiri. Selama masih ada `[ ]`, Claude tidak akan lanjut ke task berikutnya.

**Posisi sekarang: Fase 2, T-3 Shape Spotter pop-up disetujui Bimo, mockup Tick-Tock Time pop-up kelas 1-3 menunggu dicoba Bimo.**

Cara pakai:
1. Jalankan `npm run dev`, buka alamat yang muncul, pilih mainan, coba satu ronde per kelas yang tertulis.
2. Tulis masukanmu di "Catatan Bimo" (satu poin per baris, sebut nama mainan dan kelasnya), lalu beri tahu Claude di chat.
3. Kalau sudah bagus, ganti `[ ]` jadi `[x]`, atau bilang di chat: "OK bagus, lanjut".
4. Kalau ada yang kurang, tulis di Catatan Bimo dan biarkan `[ ]`. Claude memperbaiki, lalu kamu coba lagi.

Aturan merapikan: catatan yang sudah beres dihapus dari file ini, jadi yang tersisa hanya yang masih terbuka. Perbaikan Claude ditulis sekali di "Menunggu dicoba", dan dihapus setelah Bimo OK.

## Catatan Bimo (masih terbuka)

- (DITUNDA, kelas 4-6) Number Line Hops: soal seperti 789-558 dengan pilihan -500, -100, +100, +500 tidak bisa menambahkan 58.

## Perbaikan Claude, menunggu dicoba Bimo

- [x] Mockup Tick-Tock Time (jam) pop-up kelas 1-3 (Math): klik dua kali `docs/superpowers/mockups/phase2-clock-popup.html`, coba semua tab Explore dan beberapa soal Challenge tiap kelas. Belum dipasang di aplikasi.
- [x] Soal jam kelas 2 (Math, Tick-Tock Time): waktu lewat setengah ditulis angka ("Show me 4:35"), tanpa kata "to". `npm run dev`, coba beberapa soal Challenge kelas 2, sekali jawab salah.
