# Tes Bimo

Daftar yang harus Bimo coba sendiri. Selama masih ada `[ ]`, Claude tidak akan lanjut ke task berikutnya.

**Posisi sekarang: Fase 2, T-4 mode main: mockup Place Value Blocks kelas 1 menunggu dicoba Bimo.**

Cara pakai:
1. Jalankan `npm run dev`, buka alamat yang muncul, pilih mainan, coba satu ronde per kelas yang tertulis.
2. Tulis masukanmu di "Catatan Bimo" (satu poin per baris, sebut nama mainan dan kelasnya), lalu beri tahu Claude di chat.
3. Kalau sudah bagus, ganti `[ ]` jadi `[x]`, atau bilang di chat: "OK bagus, lanjut".
4. Kalau ada yang kurang, tulis di Catatan Bimo dan biarkan `[ ]`. Claude memperbaiki, lalu kamu coba lagi.

Aturan merapikan: catatan yang sudah beres dihapus dari file ini, jadi yang tersisa hanya yang masih terbuka. Perbaikan Claude ditulis sekali di "Menunggu dicoba", dan dihapus setelah Bimo OK.

## Catatan Bimo (masih terbuka)

- (DITUNDA, kelas 4-6) Number Line Hops: soal seperti 789-558 dengan pilihan -500, -100, +100, +500 tidak bisa menambahkan 58.

## Perbaikan Claude, menunggu dicoba Bimo

- [ ] Mockup mode main Place Value Blocks kelas 1: jalankan `npm run dev`, buka http://localhost:5173/docs/superpowers/mockups/phase2-mode-main-placevalue.html (coba Explore dan Challenge, ukuran HP, HP miring, iPad). Pagar sudah diperbaiki lagi (baru dihitung, belum dilihat di layar). Cek "Geser pagar" di mockup DAN di aplikasi (Math, Place Value Blocks, kelas 1, Challenge): pagar merah tidak menimpa sedotan kuning terakhir di posisi awal, saat digeser ke dua arah, di ujung kanan, dan (di aplikasi) saat Check dengan jawaban salah. Pagar sekarang melompat per sedotan, tidak meluncur: bilang kalau itu kurang enak
