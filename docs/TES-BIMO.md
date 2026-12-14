# Tes Bimo

Daftar yang harus Bimo coba sendiri. Selama masih ada `[ ]`, Claude tidak akan lanjut ke task berikutnya.

Cara pakai:
1. Jalankan `npm run dev`, buka alamat yang muncul, pilih mainan, coba satu ronde per kelas yang tertulis.
2. Tulis masukanmu di "Catatan Bimo" (satu poin per baris, sebut nama mainan dan kelasnya), lalu beri tahu Claude di chat.
3. Kalau sudah bagus, ganti `[ ]` jadi `[x]`, atau bilang di chat: "OK bagus, lanjut".
4. Kalau ada yang kurang, tulis di Catatan Bimo dan biarkan `[ ]`. Claude memperbaiki, lalu kamu coba lagi.

Aturan merapikan: catatan yang sudah beres dihapus dari file ini, jadi yang tersisa hanya yang masih terbuka. Perbaikan Claude ditulis sekali di "Menunggu dicoba", dan dihapus setelah Bimo OK.

## Catatan Bimo (masih terbuka)

- PENTING, semua mainan dan semua kelas: Explore harus mengajarkan apa yang ditanyakan Challenge, dan membantu anak benar-benar paham. Kalau ada soal Challenge yang belum diajarkan di Explore, tulis mainan dan kelasnya di sini.
- PENTING, semua mainan: Explore tiap kelas tidak boleh sama dengan kelas lain pada mainan yang sama.
- (DITUNDA, kelas 4-6) Number Line Hops: soal seperti 789-558 dengan pilihan -500, -100, +100, +500 tidak bisa menambahkan 58.
- (tester) Graph Builder kelas 1, 2, 3: UI 360/768/1280, satu ronde Challenge, dan console BELUM dicek mesin karena alat browser Playwright ditolak izin di sesi ini. Menunggu Bimo (atau jalankan ulang /tes dengan izin browser).
- (tester) Chance Spinner kelas 2 dan 3: UI 360/768/1280, satu ronde Challenge, tanggapan benar/salah, dan console BELUM dicek mesin karena alat browser Playwright ditolak izin di sesi ini (hanya baca kode). Menunggu Bimo (atau jalankan ulang /tes dengan izin browser).


## Perbaikan Claude, menunggu dicoba Bimo

- [x] Graph Builder kelas 1, Explore: kartu baru "Count the pictures" (ketuk "Count 🍎 Apple", angkanya muncul di kotak, lanjut sampai dua jenis terhitung; ada tombol "Next pictures"). Ini mengajarkan soal Challenge "How many ... pictures are there?". Coba Explore kelas 1 dan satu ronde Challenge; cek kartu muat di 360px.
