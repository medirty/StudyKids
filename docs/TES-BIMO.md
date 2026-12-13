# Tes Bimo

Daftar yang harus Bimo coba sendiri. Selama masih ada `[ ]`, Claude tidak akan lanjut ke task berikutnya.

Cara pakai:
1. Jalankan `npm run dev`, buka alamat yang muncul, pilih mainan, coba satu ronde per kelas yang tertulis.
2. Tulis masukanmu di kolom Masukan (boleh kosong kalau tidak ada).
3. Kalau sudah bagus, ganti `[ ]` jadi `[x]`, atau bilang di chat: "OK bagus, lanjut".
4. Kalau ada yang kurang, tulis di Masukan dan biarkan `[ ]`. Claude memperbaiki, lalu kamu coba lagi.

## Fase 1 / T5 / M1: mainan lama yang diperluas

Catatan: cakupan kini kelas 1-3. Kelas 4-6 ditunda dan disembunyikan, tidak perlu dicoba.

| Selesai | Mainan | Kelas yang dicoba | Masukan |
|---|---|---|---|
| [x] | Tick-Tock Time | 2 dan 4 | |
| [ ] | Counting Jar | 1, 2, 3 | |
| [x] | Number Line Hops | 1 sampai 3 (kelas 4-6 ditunda) | |
| [x] | Shape Spotter | 1 sampai 3 (kelas 4-6 ditunda) | |
| [ ] | Place Value Blocks | 1 sampai 3 (kelas 4-6 ditunda) | |
| [ ] | Fraction Pizza | 1 sampai 3 (kelas 4-6 ditunda) | |
| [ ] | Times Tables | 2, 3 (kelas 4 ditunda) | |

Persetujuan akhir M1: [ ] OK bagus, lanjut

### Catatan bebas M1

Tulis masukan panjang di sini, satu poin per baris, sebut nama mainan dan kelasnya. Setelah menulis, beri tahu Claude di chat.

- counting jar kelas 3, di explore masih kurang, kenapa harus dot merah? ada cara lain gak selain dot merah, aku paham maksudnya ketika 1 jar isinya 100, berarti kalau isinya 200 berarti ada 2 jar, tapi anak-anak tetap bingung. Di challenge juga, bagaimana anak bisa tahu jawabannya 400, 600, ketika kita cuma liat dot merah yang sangat banyak
- (DITUNDA, kelas 4-6) number line hops di kelas 4,5,6, terjadi diatas kelas 4 sepertinya, misal ada soal 789-558, sedangkan pilihannya cuma -500, -100, +100, +500 bagaimana menambahkan 58 nya?
- penjelasan ketika salah gak cuma suara penjelasan, dan ngasih tahu jawaban yang benar, kalau bisa di kasih visual penjelasannya juga, animasi kecil, atau gambar, apapun secara visual yang mendukung - berlaku untuk semua mainan dan mapel
- Place Value Blocks kelas 3 kenapa ada perkalian?
- di Place Value Blocks ada pertanyaan 979 = ? tens + 9 ones, how many tens? jawaban yang benar 70 karena 900 itu hundred, 70 itu tens, and 9 itu ones, tapi gak ada jawaban 70. 
- di fraction pizza kelas 3, di explore tidak dijelaskan bagaimana anak tahu 2/4 itu sama dengan 1/2
- bagian explore harusnya juga membantu anak membantu memahami
-bagian explore dan challenge masih kurang singkron, banyak di challenge yang di explore tidak dijelaskan (PENTING!)
- pertanyaan time tables jelas 3 juga, ada pertanyaan 5x10=5x6+5x?, di explore tidak diajari atau tidak dijelaskan

### Perbaikan Claude atas catatan di atas (coba lagi, baris tetap [ ] sampai Bimo OK)

- Counting Jar kelas 3: Explore kini menampilkan berapa small jar (100) yang muat saat slider digeser, jadi tidak perlu menghitung titik. Ada petunjuk "hitung small jar-nya".
- Shape Spotter: ikon sudah diperbaiki sebelumnya. Explore kini sesuai kelas. Kelas 2 menambah pentagon, hexagon, octagon (sisi dihitung satu-satu), edges dan corners kubus/balok, bagian lingkaran (centre, boundary), benda sehari-hari. Kelas 3 menambah regular dan irregular.
- Place Value Blocks: Explore kelas 1-3 punya kartu "Good to know" (banding < > =, urutan, ordinal, bulatkan, tukar 1 hundred jadi 10 tens). Soal membingungkan ditulis ulang: "585 = 4 hundreds + ? tens + 5 ones. How many tens?"
- Fraction Pizza: kelas 1 hanya halves, kelas 2 halves dan quarters, kelas 3 semua potongan. Tiap kelas punya kartu "Good to know".
- Times Tables: kartu "Good to know" kelas 2 (baris, tambah berulang), kelas 3 (tukar urutan, pecah angka, hitung 2/5/10 sampai 1000).
- Ditunda (kelas 4-6): Number Line Hops 789-558.

### Perbaikan Claude atas catatan putaran 2 (coba lagi, baris tetap [ ] sampai Bimo OK)

- Counting Jar kelas 3: titik merah diganti pita (band). Satu pita = satu small jar = 100. Di Explore dan Challenge, anak menghitung pita (4 pita = sekitar 400), tidak perlu menghitung titik.
- Place Value Blocks kelas 3: soal perkalian (x 10) dihapus dari Place Value, perkalian ada di Times Tables. Soal 979 ditulis ulang: "979 = 970 + 9. How many tens are in 970?" (jawaban 97). Explore punya contoh yang sama.
- Fraction Pizza kelas 2-3: saat mewarnai 2 dari 4 slice, layar menampilkan "(same as 1/2)". Kartu Explore menjelaskan caranya.
- Times Tables kelas 3: kartu Explore menambah contoh "5 x 10 = 5 x 6 + 5 x ?" (jawaban 4).
- Belum dikerjakan: penjelasan visual (animasi/gambar) saat jawaban salah untuk semua mainan. Ini fitur besar lintas mapel, menunggu persetujuan Bimo (lihat chat).
- Poin PENTING Explore vs Challenge: pola yang sama diperiksa untuk 4 mainan di atas. Kalau masih ada soal Challenge yang belum diajarkan di Explore, sebutkan mainan dan kelasnya.
