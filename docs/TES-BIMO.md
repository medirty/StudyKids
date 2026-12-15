# Tes Bimo

Daftar yang harus Bimo coba sendiri. Selama masih ada `[ ]`, Claude tidak akan lanjut ke task berikutnya.

**Posisi sekarang: Fase 1, semua fitur selesai (F-1.15 dicentang). Berikutnya: T10 (/gate 1).**

Cara pakai:
1. Jalankan `npm run dev`, buka alamat yang muncul, pilih mainan, coba satu ronde per kelas yang tertulis.
2. Tulis masukanmu di "Catatan Bimo" (satu poin per baris, sebut nama mainan dan kelasnya), lalu beri tahu Claude di chat.
3. Kalau sudah bagus, ganti `[ ]` jadi `[x]`, atau bilang di chat: "OK bagus, lanjut".
4. Kalau ada yang kurang, tulis di Catatan Bimo dan biarkan `[ ]`. Claude memperbaiki, lalu kamu coba lagi.

Aturan merapikan: catatan yang sudah beres dihapus dari file ini, jadi yang tersisa hanya yang masih terbuka. Perbaikan Claude ditulis sekali di "Menunggu dicoba", dan dihapus setelah Bimo OK.

## Catatan Bimo (masih terbuka)

- PENTING, semua mainan dan semua kelas: Explore harus mengajarkan cara memahami apa yang ditanyakan Challenge (bukan membocorkan jawabannya), dan membantu anak benar-benar paham. Kalau ada soal Challenge yang belum diajarkan di Explore, tulis mainan dan kelasnya di sini.
- KEPUTUSAN Bimo 2026-12-15: Good to know cukup tulisan sederhana berisi tips dan trik untuk memahami soal (tidak harus visual/cerita/tokoh). Kartu yang masih terlalu panjang atau berbelit boleh dipersingkat.
- PENTING, semua mainan: Explore tiap kelas tidak boleh sama dengan kelas lain pada mainan yang sama.
- (DITUNDA, kelas 4-6) Number Line Hops: soal seperti 789-558 dengan pilihan -500, -100, +100, +500 tidak bisa menambahkan 58.
- (DITUNDA, kelas 4-6) Place Value Blocks: Explore hanya blok dan kolom, tanpa kartu "Good to know". Challenge menanyakan bandingkan angka negatif (-10 ? -17), hundredths, dan × 10 pada desimal (1.45 × 10); belum diajarkan.
- (tester) Shape Spotter kelas 1, 2, 3: tombol dan struktur Explore hampir sama (kemiripan tombol 0,8 sampai 1,0 antar kelas; hanya teks kartu yang beda). Perlu dinilai Bimo.
- (tester) Number Line Hops kelas 1, 2, 3 dan Fraction Pizza kelas 1 vs 2: Explore struktur sama (hanya angka/teks berubah). Perlu dinilai Bimo.
- (tester) /gate 1: Explore mirip antar kelas (kemiripan tombol 0,7 sampai 0,8, teks banyak sama): Tick-Tock Time kelas 1-3, Money Shop kelas 2 vs 3, Angles kelas 2 vs 3, Share & Group kelas 2 vs 3. Perlu dinilai Bimo.
- (tester) Tick-Tock Time kelas 1-3: di soal jam bulat (mis. 7 o'clock) kedua jarum menumpuk di 12, jarum pendek tidak bisa diseret langsung (yang bergerak jarum panjang). Anak harus menggeser jarum panjang dulu. Menunggu Bimo: apakah ini cukup jelas untuk anak.
- (tester) Tes exploreSync gagal untuk kartu "Good to know": Place Value (kata Compare, kelas 1), Angles (smaller), Measure It kelas 2 (start at 0), Mirror & Move (same shape), Patterns (unknown), Share & Group (partners), Time Trip kelas 1 (before and after), Treasure Map kelas 3 (opposite). Mungkin kata kartu dipendekkan di T12d; Bimo/Claude perlu putuskan apakah Explore memang belum mengajarkan jenis soal itu.
- (gate) Show me hanya menyorot jawaban, tanpa animasi cara: Angles, Area & Perimeter, Chance Spinner, Graph Builder, Measure It, Time Trip, Treasure Map, Mirror & Move k1 (k2-3 hanya lipatan di soal garis simetri), Shape Spotter k2-3.
- (gate) Show me semua mainan mengambil soal dari generator Challenge yang sama, jadi soal dan jawabannya bisa persis sama dengan Challenge. Kelas 3: narasi mati bawaan (autoRead hanya k1-2), yang terdengar hanya bunyi tik.
- (gate) Kartu memberi jawaban soal yang bisa muncul di Challenge, Fraction Pizza: k1 half of 8; k2 a quarter/three quarters of 8, urutan 1/4, 1/2, 3/4, 1, dan 1/2 = 2/4; k3 3 of 5 marbles, 1/4 of 12, 1/2 = 2/4 = 5/10.
- (gate) Sama, Number Line Hops: k1 2 + 5, 8 − 3, 4 + 4; k2 61 + 3, 23 + 30, 28 − 5; k3 168 + 5, 278 + 5, 4 + 152.
- (gate) Sama, Patterns: k1 🍎 🍌 lima ubin, 6/7/8 genap-ganjil; k2 20, 30, 40 / 20, 18, 16 / 10, ?, 30; k3 ⭐ + 7 = 19, blok 3, 5, 7.
- (gate) Sama, Place Value: k1 14 = 1 ten 4 ones dan 3rd = 2 orang di depan; k2 47 = 3 tens 17 ones; k3 585 = 4 hundreds 18 tens.
- (gate) Sama, Times Tables k2 (4 × 5, 3 rows of 5) dan k3 (4 × 7 dipecah, 245 ... 260, 5 × 10 = 5 × 6 + 5 × ?); Big Multiply (23 × 4); Share & Group k2 (12 ÷ 3, 10 stickers for 2 friends) dan k3 (24 ÷ 6, 20 ÷ 5, 84 ÷ 4).
- (gate) Sama, Time Trip k1 (breakfast before lunch, clap vs brush teeth, setelah Tuesday) dan k2 (5th lalu 12th); Measure It k1 (book vs feather, balloon vs stone = soal k2), k2 (garis 0-12 cm), k3 (2 m vs 150 cm); Area & Perimeter (persegi panjang 4 × 2).
- (gate) Sama, Money Shop k3 ($2.50); Chance Spinner k3 (roda merah-biru, hijau "will not"); Angles k2 (atas, quarter turn clockwise, kanan) dan k3 (sudut buku = pilihan jawaban); Shape Spotter k3 (dice = cube, tin = cylinder, soal k2).
- (gate) Jenis soal Challenge belum ada di kartu: Fraction k1 (halves jadi wholes), k3 (half of big vs small, share 1 between friends, take away); Shape Spotter k1 (cuboid, cylinder, pyramid), k2 (pentagon/hexagon/octagon, regular, nama solid), k3 (kata polygon, ciri cuboid/cone/pyramid/sphere).
- (gate) Belum ada di kartu juga: Tick-Tock k2 (kata "past"/"to"), Chance k2 (how many more), Graph k3 (Venn: only, neither, seluruh grup), Measure k2 (mass = isi, tebakan masuk akal), Place Value k3 (angka ke kata), Number Line k3 (puluhan lewat ratusan, loncat 3/6/7/9, 1000 − ratusan), Patterns k1 (deret genap/ganjil), Time Trip k1 (tomorrow/yesterday) dan k2 (bulan di antara), Treasure Map k2 (above/below/left/right).
- (gate) Mirror & Move k2-3: Challenge memakai "Vertical"/"Horizontal", kartu hanya "up and down"/"across". Kartu k3 hampir sama dengan k2 (dua baris pertama identik).
- (gate) exploreSync: Angles (smaller), Measure k2 (start at 0), Share & Group (partners), Time Trip k1 (before and after), Treasure Map k3 (opposite), Patterns k3 (unknown) hanya beda huruf besar atau kata; konsepnya ada. Place Value k1 konsep membandingkan ada (tanpa kata "Compare"). Yang benar-benar kurang: Mirror & Move (baris di atas).
- (gate) Times Tables k2 "Careful: 3 × 5 is 3 groups of 5, not 5 groups of 3" bertentangan dengan k3 "Swap the numbers". Patterns k3 soal blok memakai ● teks (aturan proyek melarang).
- (gate, audit Good to know) Semua mainan: teks kartu Good to know tidak pernah dibacakan (tanpa tombol 🔊, autoRead tidak menyentuh kartu; src/toys/math/learnCard.ts). Hanya 11 dari 49 pasangan mainan x kelas yang contohnya benar-benar beda dari soal Challenge; 25 dari 49 sudah cukup menjelaskan semua jenis soal.
- (gate, audit) Contoh kartu yang bisa keluar persis di Challenge: Counting Jar k1-3 (6 apel, "14 fourteen", 43, "47 forty-seven", 507, "4 bands"), Place Value k1-3 (12 > 8, "In 47, the 4 is 40", 412 > 398, pembulatan 347), Number Line Frog tricks k1-3 (numberLine/tricks.ts: 3 + 4, 52 + 4, 187 + 5, 1000 − 300, dst.), Patterns k3 (348/573, ⭐ + 8 = 20), Fraction Pizza k2-3 (two quarters = half, 2/5 + 1/5), Times Tables k3 (3 × 4 = 4 × 3), Big Multiply (9 × 4 = 36), Shape Spotter k1-3 (shapes/data.ts: stop sign, dice, tin, "Find the cube"), Time Trip k3 (half hour 30), Angles k2 (quarter turns), Chance Spinner k2-3 (Red 6 blue 4, 6 + 4 + 2).
- (gate, audit) Jenis soal Challenge yang belum diajarkan kartu, tambahan: Counting Jar k2 (lihat sekilas), Patterns k2 (pola gambar ABB/AABB) dan k3 (⭐ − n), Fraction k1 (berapa halves dalam n wholes, 2/2 = 1 utuh) dan k3 (urutan pecahan berpenyebut sama), Number Line k3 (kurang melewati puluhan, 403 − 7), Big Multiply (soal cerita), Tick-Tock k3 (jam digital, menit per lima) dan k1 (half past), Time Trip k2 (How many Mondays, 2nd Tuesday) dan k3 (bus berikutnya, jam ke menit), Area & Perimeter (luas bentuk L), Mirror & Move (nama kotak B3), Angles k2 (2 half turns = whole), Graph k2 (same number as, dua sifat Carroll), Chance Spinner k3 (dadu).
- (gate, audit) Show me hanya sorotan, tambahan: Money Shop k1; Fraction, Place Value, dan Times Tables k3 untuk sebagian besar jenis soal (hanya soal warnai/susun yang dianimasikan).
- (gate, audit) Pembaruan catatan lama: Patterns k3 "● teks" sudah beres (digambar sebagai kotak biru). Number Line k3 melewati ratusan dan 1000 − ratusan sudah ada di Frog tricks, yang kurang kartunya dan loncat 3/6/7/9. Time Trip k1 (yesterday/tomorrow) dan Treasure Map k2 (above/below) sudah diajarkan Explore, hanya kartunya belum.

## Perbaikan Claude, menunggu dicoba Bimo

- [x] Challenge, semua mainan: setelah jawaban salah kedua, penjelasan "Let's look together" dan animasi dihapus. Sekarang hanya pesan singkat "Good try! Let's go on." dan tombol Next. Penjelasan tetap muncul di layar hasil akhir. Coba satu ronde, jawab salah dua kali.
- [ ] Mirror & Move kelas 3, Explore: kartu Good to know ditulis ulang memakai kata Vertical/Horizontal seperti di Challenge, dan sekarang beda dari kelas 2. Baca kartunya dan coba satu ronde Challenge.
