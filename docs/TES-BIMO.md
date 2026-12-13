# Tes Bimo

Daftar yang harus Bimo coba sendiri. Selama masih ada `[ ]`, Claude tidak akan lanjut ke task berikutnya.

Cara pakai:
1. Jalankan `npm run dev`, buka alamat yang muncul, pilih mainan, coba satu ronde per kelas yang tertulis.
2. Tulis masukanmu di "Catatan Bimo" (satu poin per baris, sebut nama mainan dan kelasnya), lalu beri tahu Claude di chat.
3. Kalau sudah bagus, ganti `[ ]` jadi `[x]`, atau bilang di chat: "OK bagus, lanjut".
4. Kalau ada yang kurang, tulis di Catatan Bimo dan biarkan `[ ]`. Claude memperbaiki, lalu kamu coba lagi.

Aturan merapikan: catatan yang sudah beres dihapus dari file ini, jadi yang tersisa hanya yang masih terbuka. Perbaikan Claude ditulis sekali di "Menunggu dicoba", dan dihapus setelah Bimo OK.

## Fase 1 / T5 / M1: mainan lama yang diperluas

Catatan: cakupan kini kelas 1-3. Kelas 4-6 ditunda dan disembunyikan, tidak perlu dicoba.

| Selesai | Mainan | Kelas yang dicoba | Masukan |
|---|---|---|---|
| [x] | Tick-Tock Time | 2 dan 4 | |
| [x] | Counting Jar | 1, 2, 3 | |
| [x] | Number Line Hops | 1 sampai 3 (kelas 4-6 ditunda) | |
| [x] | Shape Spotter | 1 sampai 3 (kelas 4-6 ditunda) | |
| [x] | Place Value Blocks | 1 sampai 3 (kelas 4-6 ditunda) | |
| [x] | Fraction Pizza | 1 sampai 3 (kelas 4-6 ditunda) | |
| [x] | Times Tables | 2, 3 (kelas 4 ditunda) | |

Persetujuan akhir M1: [x] OK bagus, lanjut

### Catatan Bimo (masih terbuka)

- PENTING, semua mainan dan semua kelas: Explore harus mengajarkan apa yang ditanyakan Challenge, dan membantu anak benar-benar paham. Kalau ada soal Challenge yang belum diajarkan di Explore, tulis mainan dan kelasnya di sini.
- Penjelasan visual (animasi kecil atau gambar) saat jawaban salah, dan kartu "Good to know" diganti animasi, untuk semua mainan dan mapel. Sudah masuk FITUR.md sebagai F-1.15, dikerjakan setelah gerbang M1 terbuka.
- (DITUNDA, kelas 4-6) Number Line Hops: soal seperti 789-558 dengan pilihan -500, -100, +100, +500 tidak bisa menambahkan 58.

### Perbaikan Claude, menunggu dicoba Bimo

- Counting Jar kelas 2: soal estimasi memakai toples berisi pita, satu pita = 10 (10 pita = 100), dengan satu pita contoh di sebelahnya. Anak menghitung pita (4 pita = sekitar 40). Explore kelas 2: di bawah papan 100 apel ada toples dengan slider 0-100 ("About 4 bands of 10. So about 40.") dan petunjuk untuk soal flash (lihat kelompok kecil, lalu jumlahkan). Penjelasan saat salah juga memakai pita.
- Counting Jar kelas 2, slider di Explore: suara kini sama dengan tulisan di layar dan jawaban Challenge. Geser ke 43 terdengar "4 bands. About 40." (bukan "43"). Kalau kurang dari satu pita: "Less than one band." Slider kelas 3 tidak diubah.
- Counting Jar kelas 3: titik merah diganti pita, satu pita = satu small jar = 100. Di Explore dan Challenge anak menghitung pita (4 pita = sekitar 400). Explore menampilkan berapa small jar yang muat saat slider digeser.
- Counting Jar kelas 1: tidak berubah (apel).
