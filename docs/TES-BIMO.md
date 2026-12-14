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
- (tester) Graph Builder kelas 1, 2, 3 (cek lewat baca kode, browser Playwright kembali ditolak): semua jenis soal Challenge punya padanan di Explore. Catatan kecil: soal "same number as" (kelas 2-3) hanya muncul di Explore kalau anak membuat dua jumlah sama, data awal tidak punya kembar. Soal "count loose pictures" kelas 1 hanya diajarkan lewat tumpukan gambar di kartu "Make a graph", tidak ada kartu hitung sendiri. Explore ketiga kelas berbeda (K1: grafik+sort warna; K2: +hitung-tabel, sort 4 kotak; K3: tally/bar, range, Venn/Carroll). Satu ronde, UI 360/768/1280, dan console: menunggu Bimo.


## Perbaikan Claude, menunggu dicoba Bimo

- [x] Graph Builder (kelas 1, 2, 3), mainan baru: kelas 1 grafik kotak, gambar, tabel, hitung gambar, pilih kotak warna; kelas 2 ditambah selisih, jumlah, sama banyak, cocokkan tabel; kelas 3 ditambah tally, grafik batang, rentang, diagram Venn dan Carroll. Di Explore: ketuk gambar untuk menambah suara dan lihat grafiknya berubah (ada tombol "Start again"). Coba Explore dan satu ronde Challenge per kelas; cek grafik muat di layar 360px dan tombol mudah diketuk di HP.
- [x] Graph Builder, kelas 2 dan 3, Explore: kartu baru "Count, then write a table" (ketuk "Count 🍎 Apple", angka masuk ke tabel, lanjut sampai cocok) supaya soal "Which table shows the pictures?" sudah diajarkan. Kelas 3 "Make a graph" sekarang beda dari kelas 2: angka lebih besar (total 24, bukan 10) dan ada kalimat "The range is 6". Coba Explore kelas 2 dan 3; cek kartu baru muat di 360px.
- [x] Graph Builder, kelas 2, "Sort it" (Explore dan Challenge): sekarang beda dari kelas 1, ada 4 kotak (warna dan buah atau bukan buah, contoh "Red fruit", "Red, not a fruit"). Coba satu ronde.
- [ ] Chance Spinner (kelas 2, 3), mainan baru: kelas 2 spinner dua warna (apa yang bisa terjadi), pola teratur atau acak, hitung hasil putaran (paling banyak, berapa kali, selisih); kelas 3 kata will / will not / might, dadu, paling sedikit, selisih, total putaran. Di Explore: ketuk Spin atau Spin 10 times, ganti spinner, lihat kalimat dan hitungan berubah. Coba Explore dan satu ronde Challenge per kelas; cek roda spinner dan baris hasil muat di layar 360px.
