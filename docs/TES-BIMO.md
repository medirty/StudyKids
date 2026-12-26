# Tes Bimo

Daftar yang harus Bimo coba sendiri. Selama masih ada `[ ]`, Claude tidak akan lanjut ke task berikutnya.

**Posisi sekarang: Fase 2, T3b: Money Shop pop-up kelas 1-3 dan perbaikan angka rupiah yang salah dibaca, menunggu dicoba Bimo.**

Cara pakai:
1. Jalankan `npm run dev`, buka alamat yang muncul, pilih mainan, coba satu ronde per kelas yang tertulis.
2. Tulis masukanmu di "Catatan Bimo" (satu poin per baris, sebut nama mainan dan kelasnya), lalu beri tahu Claude di chat.
3. Kalau sudah bagus, ganti `[ ]` jadi `[x]`, atau bilang di chat: "OK bagus, lanjut".
4. Kalau ada yang kurang, tulis di Catatan Bimo dan biarkan `[ ]`. Claude memperbaiki, lalu kamu coba lagi.

Aturan merapikan: catatan yang sudah beres dihapus dari file ini, jadi yang tersisa hanya yang masih terbuka. Perbaikan Claude ditulis sekali di "Menunggu dicoba", dan dihapus setelah Bimo OK.

## Catatan Bimo (masih terbuka)

- (DITUNDA, kelas 4-6) Number Line Hops: soal seperti 789-558 dengan pilihan -500, -100, +100, +500 tidak bisa menambahkan 58.

## Perbaikan Claude, menunggu dicoba Bimo

- [ ] Money Shop kelas 1-3 (buku pop-up), Explore dan Challenge. Kelas 1: celengan, ketuk uang. Kelas 2: tab Shop (bayar, ambil lagi, lihat kembalian, ketuk label harga) dan tab Purses. Kelas 3: tab Two things dan Change (ketuk anjing). Coba Rupiah dan Dollar, ↻ Start again, lalu satu ronde Challenge tiap kelas, termasuk satu jawaban salah. Cek juga: saat salah hitung, uang dihitung satu per satu sampai jumlahnya terlihat (seperti mockup), baru anak memilih lagi.
- [ ] Money Shop kelas 3, Explore, tab Change, Rupiah: ketuk anjing, lalu 🔊. Angka harus dibaca sebagai kata, misalnya "four thousand rupiah", bukan "four oh oh". Ulangi beberapa kali dengan ↻ Start again.
