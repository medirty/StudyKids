# Tes Bimo

Daftar yang harus Bimo coba sendiri. Selama masih ada `[ ]`, Claude tidak akan lanjut ke task berikutnya.

**Posisi sekarang: Fase 2, T3b: mockup pop-up Number Line Hops kelas 1-3 menunggu dicoba Bimo.**

Cara pakai:
1. Jalankan `npm run dev`, buka alamat yang muncul, pilih mainan, coba satu ronde per kelas yang tertulis.
2. Tulis masukanmu di "Catatan Bimo" (satu poin per baris, sebut nama mainan dan kelasnya), lalu beri tahu Claude di chat.
3. Kalau sudah bagus, ganti `[ ]` jadi `[x]`, atau bilang di chat: "OK bagus, lanjut".
4. Kalau ada yang kurang, tulis di Catatan Bimo dan biarkan `[ ]`. Claude memperbaiki, lalu kamu coba lagi.

Aturan merapikan: catatan yang sudah beres dihapus dari file ini, jadi yang tersisa hanya yang masih terbuka. Perbaikan Claude ditulis sekali di "Menunggu dicoba", dan dihapus setelah Bimo OK.

## Catatan Bimo (masih terbuka)

- (DITUNDA, kelas 4-6) Number Line Hops: soal seperti 789-558 dengan pilihan -500, -100, +100, +500 tidak bisa menambahkan 58.

## Perbaikan Claude, menunggu dicoba Bimo

- [ ] Mockup Number Line Hops kelas 1-3 (buku pop-up): buka `docs/superpowers/mockups/phase2-numberline-popup.html`. Coba semua tab Explore dan beberapa ronde Challenge per kelas, termasuk satu jawaban salah. Kalau OK, baru dipasang di aplikasi. Yang baru diperbaiki: di Challenge kelas 2 sudah tidak ada tombol "Start again" (papan yang salah diambil dengan mengetuk papan terakhir). Tombol itu hanya ada di Explore kelas 2 (tiga sungai baru) dan kelas 3 (angka dan planet baru), kecil di pojok kiri atas gambar. Sebelumnya: angka Explore kelas 1-3 sekarang acak setiap dibuka (buka ulang dengan mengetuk tab Explore atau nama tabnya); kelas 2 (Explore dan Challenge) kucing melompat di jembatan sambil menghitung lalu muncul hasilnya, misalnya 10 + 10 + 1 + 1 + 1 = 23; kelas 3 Explore, papan "Start again" sekarang memberi angka awal dan planet baru setiap diketuk (coba ketuk beberapa kali); kelas 3 Challenge setelah Check roket mengulang lompatanmu satu per satu dengan angka hasilnya.
