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
- (DITUNDA, kelas 4-6) Number Line Hops: soal seperti 789-558 dengan pilihan -500, -100, +100, +500 tidak bisa menambahkan 58.

## Perbaikan Claude, menunggu dicoba Bimo

- [x] Measure It (mainan baru, kelas 1-3, di bagian Geometry & Measure, ikon 📏): coba Explore dan satu ronde Challenge tiap kelas. Kelas 1: bandingkan (longer, heavier, holds more), teko kosong/setengah/penuh, pilih alat ukur. Kelas 2: penggaris (tombol − dan +, mulai dari 0), baca skala, mass = banyaknya isi, capacity = muatan maksimal dan setengahnya, perkiraan panjang. Kelas 3: baca skala (teko, timbangan, termometer), perkiraan dan satuan terbaik (cm, m, km, g, kg, ml, l), 1 m = 100 cm dst, alat ukur. Apakah Explore sudah mengajarkan semua yang ditanya Challenge?
- [x] Measure It, perbaikan dari Catatan Bimo (kelas 1-3, coba Explore): (a) kelas 2 sekarang menyebut arti length, mass, capacity setelah menekan benda, jadi beda dari kelas 1; (b) gambar emoji yang membesar untuk perbandingan, gambar timbangan "less mass / more mass" untuk mass, gambar alat, gambar benda untuk "How big is it?"; (c) kartu baru "What do the letters mean?" (kelas 2: cm, m, ml; kelas 3: cm, m, km, g, kg, ml, l); (d) kelas 2: kartu "Read a scale" hanya untuk teko, karena penggaris sudah punya kartu sendiri; (e) ucapan "Each small step is ..." tidak lagi dibacakan (tulisannya tetap ada).
- [x] Measure It, perbaikan Catatan Bimo (kelas 1-3, coba Explore): sekarang anak memilih topik dulu (Length, Mass atau Capacity) dan muncul penjelasannya. Baru setelah itu objek bisa dipilih (misal ant) dan muncul penjelasan objeknya. Kelas 1-2: kartu perbandingan. Kelas 2-3: kartu "How big is it?" (kelas 2 hanya length, jadi langsung tampil).
- [x] Measure It, perbaikan Catatan Bimo (kelas 2-3, coba Explore): (a) semua satuan sekarang ditulis dan diucapkan lengkap, misal "5 g (grams)", "2°C (degrees Celsius)", dibaca "5 grams"; (b) kartu baru "The measuring staircase": satuan besar di atas, makin ke bawah makin kecil, dengan "1 km = 1000 m" di antara anak tangga, ketuk anak tangga untuk contoh. Kelas 2: hanya m dan cm. Kelas 3: length (km, m, cm), mass (kg, g), capacity (l, ml). Gambar Pinterest tidak bisa saya buka, jadi bentuk tangga ini tafsiran saya. Kalau beda dari gambarmu, beri tahu.
- [ ] Measure It, perbaikan Catatan Bimo (kelas 2-3, Explore): kartu "The measuring staircase" dibuat seperti tangga metrik (kilo, hecto, deca, satuan dasar, deci, centi, milli), interaktif. Kelas 3: pilih topik Length, Mass atau Capacity; awalnya hanya satuan yang dipakai soal (km, m, cm / kg, g / l, ml); tombol "Show all steps" menampilkan ke-7 anak tangga (km hm dam m dm cm mm, dst), tiap turun satu anak tangga dikali 10. Kelas 2: hanya m dan cm. Ada 🚶 yang turun saat anak tangga diketuk, tombol − dan + mengubah jumlah awal, angka di setiap anak tangga ikut berubah (2 km = 2,000 m = 200,000 cm). Gambar hubpages tidak bisa saya buka (error 403), jadi bentuknya dari pengetahuan umum. Kalau beda dari gambarmu, beri tahu.
