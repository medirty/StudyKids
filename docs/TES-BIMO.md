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
| [ ] | Number Line Hops | 1 sampai 3 (kelas 4-6 ditunda) | |
| [ ] | Shape Spotter | 1 sampai 3 (kelas 4-6 ditunda) | |
| [ ] | Place Value Blocks | 1 sampai 3 (kelas 4-6 ditunda) | |
| [ ] | Fraction Pizza | 1 sampai 3 (kelas 4-6 ditunda) | |
| [ ] | Times Tables | 2, 3 (kelas 4 ditunda) | |

Persetujuan akhir M1: [ ] OK bagus, lanjut

### Catatan bebas M1

Tulis masukan panjang di sini, satu poin per baris, sebut nama mainan dan kelasnya. Setelah menulis, beri tahu Claude di chat.

- counting jar kelas 3, di explore tidak jelas, bahkan saya tidak paham, maksudnya small jar ada 100, ketika aku geser slidernya terus apa? tidak mungkin aku harus hitung semua dot kecil. 
- (DITUNDA, kelas 4-6) number line hops di kelas 4,5,6, terjadi diatas kelas 4 sepertinya, misal ada soal 789-558, sedangkan pilihannya cuma -500, -100, +100, +500 bagaimana menambahkan 58 nya?
- icon shape spotter hancur ya? tidak ada iconnya, icon speaker juga rusak
- shape spotter kelas 2, ada pertanyaan octagon punya berapa sisi, tapi di explore tidak dijelaskan, tolong cek disemua kelas, explore dengan challenge harus singkron, yang diajarkan dan yang ditanyakan sesuai dengan kelasnya
- Place Value Blocks kelas 2 mungkin terjadi di kelas lainnya tolong dicek lagi, explore dan challenge tidak singkron juga, ada pertanyaan yang tidak diajarkan di explore, misal di kelas 2, explore hanya tens and ones, tapi di challenge ada pertanyaan smaller or bigger value, (<,>,=)
- Place Value Blocks, pertanyaan tipe ini cukup membingungkan : 585 = 4 hundreds, how many tens and 5 ones
- di fraction pizza dan time tables juga terjadi tidak singkron explore dengan challenge, seperti yang terjadi di shape spotter, Place Value Blocks

### Perbaikan Claude atas catatan di atas (coba lagi, baris tetap [ ] sampai Bimo OK)

- Counting Jar kelas 3: Explore kini menampilkan berapa small jar (100) yang muat saat slider digeser, jadi tidak perlu menghitung titik. Ada petunjuk "hitung small jar-nya".
- Shape Spotter: ikon sudah diperbaiki sebelumnya. Explore kini sesuai kelas. Kelas 2 menambah pentagon, hexagon, octagon (sisi dihitung satu-satu), edges dan corners kubus/balok, bagian lingkaran (centre, boundary), benda sehari-hari. Kelas 3 menambah regular dan irregular.
- Place Value Blocks: Explore kelas 1-3 punya kartu "Good to know" (banding < > =, urutan, ordinal, bulatkan, tukar 1 hundred jadi 10 tens). Soal membingungkan ditulis ulang: "585 = 4 hundreds + ? tens + 5 ones. How many tens?"
- Fraction Pizza: kelas 1 hanya halves, kelas 2 halves dan quarters, kelas 3 semua potongan. Tiap kelas punya kartu "Good to know".
- Times Tables: kartu "Good to know" kelas 2 (baris, tambah berulang), kelas 3 (tukar urutan, pecah angka, hitung 2/5/10 sampai 1000).
- Ditunda (kelas 4-6): Number Line Hops 789-558.
