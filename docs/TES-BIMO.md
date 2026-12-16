# Tes Bimo

Daftar yang harus Bimo coba sendiri. Selama masih ada `[ ]`, Claude tidak akan lanjut ke task berikutnya.

**Posisi sekarang: Fase 1, perbaikan Explore Shape Spotter (dibedakan per kelas) menunggu dicoba Bimo. Berikutnya T10 (/gate 1 ulang untuk tes dan build), cek iPad, lalu /phase 1.**

Cara pakai:
1. Jalankan `npm run dev`, buka alamat yang muncul, pilih mainan, coba satu ronde per kelas yang tertulis.
2. Tulis masukanmu di "Catatan Bimo" (satu poin per baris, sebut nama mainan dan kelasnya), lalu beri tahu Claude di chat.
3. Kalau sudah bagus, ganti `[ ]` jadi `[x]`, atau bilang di chat: "OK bagus, lanjut".
4. Kalau ada yang kurang, tulis di Catatan Bimo dan biarkan `[ ]`. Claude memperbaiki, lalu kamu coba lagi.

Aturan merapikan: catatan yang sudah beres dihapus dari file ini, jadi yang tersisa hanya yang masih terbuka. Perbaikan Claude ditulis sekali di "Menunggu dicoba", dan dihapus setelah Bimo OK.

## Catatan Bimo (masih terbuka)

- (DITUNDA, kelas 4-6) Number Line Hops: soal seperti 789-558 dengan pilihan -500, -100, +100, +500 tidak bisa menambahkan 58.

## Perbaikan Claude, menunggu dicoba Bimo

- [x] Pilihan Grade 1, 2, 3 (halaman awal): kartu kini di tengah layar atas-bawah (dan tiga kartu sama lebar, tepat di tengah kiri-kanan). Cek iPad landscape, portrait, dan HP (satu kolom).
- [ ] Shape Spotter Explore Grade 1, 2, 3 (dibedakan): petunjuk awal dan judul bagian beda tiap kelas (G2 hitung sisi, wajah, rusuk, sudut; G3 regular atau irregular dan nama solid), dan di Grade 3 tiap bentuk datar punya label Regular / Irregular / Can be either. Cek tampilan sebelum dan sesudah mengetuk bentuk.
