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
- (tester) Place Value Blocks kelas 4, 5, 6: Explore hanya blok dan kolom, tanpa kartu "Good to know". Challenge menanyakan bandingkan angka negatif (-10 ? -17), hundredths, dan × 10 pada desimal (1.45 × 10); belum diajarkan. Kelas 1 dan 2 juga memakai blok yang sama (Tens/Ones), hanya teks kartu yang beda.
- (tester) Number Line Hops kelas 1-6: Explore tiap kelas hanya garis dan tombol lompat dengan skala berbeda, tanpa kartu penjelasan. Challenge menanyakan complement, double, skip, link, swap, estimasi (≈) dan negatif (kelas 4-6); belum ada yang diajarkan. Tampilan antar kelas hampir sama.
- (tester) Times Tables kelas 2, 3, 4: widget Explore sama persis (stepper baris/kolom + titik); hanya kartu teks yang beda. Soal swap, split, chain (a × b × c), dan hitung maju (kelas 3-4) hanya diajarkan lewat teks, tidak ada yang bisa dicoba. Kelas 3 dan 4 hampir sama.
- (tester) Shape Spotter kelas 2-6: Explore sama (14 bentuk ketuk); hanya teks fakta bertambah sampai kelas 3, kelas 3, 4, 5, 6 identik. Challenge kelas 4-6 menanyakan jaring (net) kubus/piramida, sudut piramida dibalik, jaring jadi bentuk apa; belum diajarkan. Kelas 2 juga menanyakan bagian lingkaran (garis tepi/jari-jari); cek apakah Explore menunjukkan.
- (tester) Tick-Tock Time kelas 2 dan 3: Explore identik (jam, zona past/to, tombol, teks sama). Kelas 1 dan 4 sudah beda.
- (tester) Counting Jar kelas 1: Challenge menanyakan "How many dots did you see?" (flash) dan "About how many apples are in the jar?" (estimate); Explore kelas 1 hanya menaruh apel, belum ada latihan kilat atau tebak jumlah.
- (tester) Treasure Map kelas 2 dan 3: Explore hampir sama (peta jalan yang sama, tombol Up/Down/Left/Right diganti North/South/West/East dan ada huruf kompas). Mirror & Move kelas 2 dan 3 juga berbagi kartu Fold it dan Mirror; kelas 3 hanya menambah tombol sumbu cermin.


## Perbaikan Claude, menunggu dicoba Bimo
- [ ] Fraction Pizza kelas 4, 5, 6: Explore sekarang beda tiap kelas dan punya kartu "Good to know" sesuai soal Challenge. Kelas 4: unit fraction, berbagi (3 ÷ 4), pecahan senilai, tambah/kurang. Kelas 5 dan 6: tombol "Add a second pizza" untuk pecahan lebih dari 1 (campuran dan tidak wajar), kelas 5 juga ÷ sebagai pecahan, kelas 6 bentuk paling sederhana, ×/÷ bilangan. Coba satu ronde Explore dan Challenge di tiap kelas.
