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
- (DITUNDA, kelas 4-6) Place Value Blocks: Explore hanya blok dan kolom, tanpa kartu "Good to know". Challenge menanyakan bandingkan angka negatif (-10 ? -17), hundredths, dan × 10 pada desimal (1.45 × 10); belum diajarkan.

## Perbaikan Claude, menunggu dicoba Bimo
- [x] Pemilih kelas (halaman depan): hanya Grade 1, 2, 3 yang tampil (kelas 4-6 disembunyikan), tulisan "Kelas N" dihapus karena aplikasi full English. Pilih satu kelas, muat ulang halaman: harus langsung masuk ke kelas itu. Coba di HP (360px) dan iPad.
- [x] Times Tables kelas 3: Explore punya tombol Swap dan Split (titik dibagi dua warna). Kelas 2 tetap tanpa tombol itu. (Kelas 4 menambah "× 3rd number".)
- [x] Shape Spotter kelas 2: ketuk lingkaran, ada tombol Centre dan Boundary; ketuk bentuk 3D, ada jumlah wajah, sisi, sudut. Kelas 3 menambah teks regular atau irregular pada bentuk datar.
- [x] Tick-Tock Time kelas 2: tanpa zona past/to, jarum panjang melompat per 5 menit dan ada teks "Long hand on 3: 3 × 5 = 15". Kelas 3: ada zona past/to dan teks "15 minutes past 3 · 45 minutes to 4".
- [x] Treasure Map kelas 2: kartu "Write a move" (Across/Down lalu Go!). Kelas 3: kompas dan teks "Your path: 2 east, 1 south".
- [x] Mirror & Move kelas 2 dan 3: kelas 3 punya bentuk lipat lebih banyak, teks "Both lines: ..." dan penjelasan "same row / same column" pada cermin. Kelas 2 tetap ada kartu bunga.
- [ ] Pemilih kelas di layar kecil (HP, di bawah 640px): tiga kartu disusun dari atas ke bawah (satu kolom), rapi dan di tengah. Di iPad dan laptop tetap tiga kartu berjajar.
