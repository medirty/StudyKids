# Tes Bimo

Daftar yang harus Bimo coba sendiri. Selama masih ada `[ ]`, Claude tidak akan lanjut ke task berikutnya.

**Posisi sekarang: Fase 2, T4 (Art & Design). T3 GP selesai dan disetujui. A1 Color Lab dan A2 Line Texture disetujui. Berikutnya A3 Pattern Maker. Sampingan: dashboard halaman utama, Task 4 dari 6 selesai, Task 3 dan 4 menunggu dicoba**

Cara pakai:
1. Jalankan `npm run dev`, buka alamat yang muncul, pilih mainan, coba satu ronde per kelas yang tertulis.
2. Tulis masukanmu di "Catatan Bimo" (satu poin per baris, sebut nama mainan dan kelasnya), lalu beri tahu Claude di chat.
3. Kalau sudah bagus, ganti `[ ]` jadi `[x]`, atau bilang di chat: "OK bagus, lanjut".
4. Kalau ada yang kurang, tulis di Catatan Bimo dan biarkan `[ ]`. Claude memperbaiki, lalu kamu coba lagi.

Aturan merapikan: catatan yang sudah beres dihapus dari file ini, jadi yang tersisa hanya yang masih terbuka. Perbaikan Claude ditulis sekali di "Menunggu dicoba", dan dihapus setelah Bimo OK.

## Catatan Bimo (masih terbuka)

- (DITUNDA, kelas 4-6) Number Line Hops: soal seperti 789-558 dengan pilihan -500, -100, +100, +500 tidak bisa menambahkan 58.

- (DITUNDA sampai setelah T4 Art & Design, sebelum /gate 2) Number Line Hops, Challenge: ganti tombol pilihan (+2 dst) dengan anak menggeser loncatan sendiri di garis bilangan (disetujui Bimo 2026-12-17, masukan pengguna).

## Perbaikan Claude, menunggu dicoba Bimo

- [ ] Dashboard, peta baru (Task 3): tutup dashboard lama lalu jalankan `npm run dashboard`, buka http://localhost:4321. Klik bubble StudyKids, Progres, satu task (tombol detail), satu fase, lalu Kembali. Cek teks tidak saling menimpa. Isi Backend, tombol perintah bubble, dan warna baru memang belum ada (Task 4-6).
- [ ] Dashboard, pohon Backend (Task 4): tutup dashboard lama, jalankan `npm run dashboard`, buka http://localhost:4321. Klik StudyKids, Backend, lalu satu per satu Ide, Fitur, Skills (termasuk "Skill lain"), Agents, Alur kerja, Commands. Klik satu isi, lalu Kembali. Di Ide, coba tombol + (tengah bawah) dan simpan satu ide. Di Fitur, klik satu fase untuk melihat isinya. Cek tulisan status di pojok kiri atas.
