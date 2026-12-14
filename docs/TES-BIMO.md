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
- (tester) Times Tables kelas 2, 3, 4: widget Explore sama persis (stepper baris/kolom + titik); hanya kartu teks yang beda. Soal swap, split, chain (a × b × c), dan hitung maju (kelas 3-4) hanya diajarkan lewat teks, tidak ada yang bisa dicoba. Kelas 3 dan 4 hampir sama.
- (tester) Shape Spotter kelas 2-6: Explore sama (14 bentuk ketuk); hanya teks fakta bertambah sampai kelas 3, kelas 3, 4, 5, 6 identik. Challenge kelas 4-6 menanyakan jaring (net) kubus/piramida, sudut piramida dibalik, jaring jadi bentuk apa; belum diajarkan. Kelas 2 juga menanyakan bagian lingkaran (garis tepi/jari-jari); cek apakah Explore menunjukkan.
- (tester) Tick-Tock Time kelas 2 dan 3: Explore identik (jam, zona past/to, tombol, teks sama). Kelas 1 dan 4 sudah beda.
- (tester) Treasure Map kelas 2 dan 3: Explore hampir sama (peta jalan yang sama, tombol Up/Down/Left/Right diganti North/South/West/East dan ada huruf kompas). Mirror & Move kelas 2 dan 3 juga berbagi kartu Fold it dan Mirror; kelas 3 hanya menambah tombol sumbu cermin.


## Perbaikan Claude, menunggu dicoba Bimo
- [x] Counting Jar kelas 1: Explore sekarang punya dua latihan di bawah papan apel. "👀 Quick look": titik muncul 1,5 detik lalu hilang, lalu muncul "There were 7. A row of 5 and 2 more." (sama dengan soal "How many dots did you see?"). "🫙 About how many apples?": geser untuk mengisi toples apel, tertulis "About 15 apples" (sama dengan soal "About how many apples are in the jar?"). Coba Explore dan satu ronde Challenge kelas 1.
- [ ] Number Line Hops kelas 1-6: Explore sekarang punya "🐸 Frog tricks" di bawah tombol hop, berbeda tiap kelas. Ketuk satu trik, lalu katak melompat di garis kecil dan muncul contoh hitungan plus penjelasan singkat. Kelas 1: Add, Take away, Double, Make 10, Count in 2s/10s. Kelas 2: ones, tens, 2s, 5s, Undo it, Make 100. Kelas 3: Cross a ten/hundred, Swap it, 4s, 100s, Make 1000. Kelas 4: Round first (estimasi), 100s, 1000s, Cross zero, 5s. Kelas 5: Below zero, Cross zero, Round to 1000, 1000s, 25s, 7s. Kelas 6: Tenths, 0.25s, halves, Cross zero, Round to 10 000. Coba Explore tiap kelas dan satu ronde Challenge.
