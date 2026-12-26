# Tes Bimo

Daftar yang harus Bimo coba sendiri. Selama masih ada `[ ]`, Claude tidak akan lanjut ke task berikutnya.

**Posisi sekarang: Fase 2, T-3: mockup materi lama Measure It menunggu dicoba Bimo, bersama adegan yang sudah di aplikasi. Tes ditunda ke /gate.**

Cara pakai:
1. Jalankan `npm run dev`, buka alamat yang muncul, pilih mainan, coba satu ronde per kelas yang tertulis.
2. Tulis masukanmu di "Catatan Bimo" (satu poin per baris, sebut nama mainan dan kelasnya), lalu beri tahu Claude di chat.
3. Kalau sudah bagus, ganti `[ ]` jadi `[x]`, atau bilang di chat: "OK bagus, lanjut".
4. Kalau ada yang kurang, tulis di Catatan Bimo dan biarkan `[ ]`. Claude memperbaiki, lalu kamu coba lagi.

Aturan merapikan: catatan yang sudah beres dihapus dari file ini, jadi yang tersisa hanya yang masih terbuka. Perbaikan Claude ditulis sekali di "Menunggu dicoba", dan dihapus setelah Bimo OK.

## Catatan Bimo (masih terbuka)

- (DITUNDA, kelas 4-6) Number Line Hops: soal seperti 789-558 dengan pilihan -500, -100, +100, +500 tidak bisa menambahkan 58.
- Measure It kelas 1-3: materi lama di Explore dan Challenge masih bentuk lama; ubah jadi lebih visual bergaya buku pop-up.

## Perbaikan Claude, menunggu dicoba Bimo

- [ ] Mockup materi lama Measure It kelas 1-3 bergaya buku pop-up (banding, teko, massa, skala, ukuran, tangga satuan, pita, alat). Jalankan `start docs\superpowers\mockups\phase2-measure-rest.html`, coba tiap topik di Explore dan Challenge. Nilai: adegannya jelas dan menarik, tidak ada gambar yang menutupi atau terpotong?

- [ ] Measure It kelas 1-3 di aplikasi (`npm run dev`): adegan buku pop-up di Explore dan Challenge. Coba Explore tiap topik, lalu 1-2 ronde Challenge per kelas; soal kartu lama sengaja masih tercampur. Nilai: gambar tidak menutupi, gerakan setelah Check terlihat sampai selesai, tombol pas di HP dan iPad.
