# Tes Bimo

Daftar yang harus Bimo coba sendiri. Selama masih ada `[ ]`, Claude tidak akan lanjut ke task berikutnya.

**Posisi sekarang: Fase 2, T3 (GP kelas 1-3). Variasi Explore dan Challenge: Question Quest (direvisi), Source Sleuth, dan Whose View? selesai (menunggu dicoba), berikutnya G4 Cause Chain**

Cara pakai:
1. Jalankan `npm run dev`, buka alamat yang muncul, pilih mainan, coba satu ronde per kelas yang tertulis.
2. Tulis masukanmu di "Catatan Bimo" (satu poin per baris, sebut nama mainan dan kelasnya), lalu beri tahu Claude di chat.
3. Kalau sudah bagus, ganti `[ ]` jadi `[x]`, atau bilang di chat: "OK bagus, lanjut".
4. Kalau ada yang kurang, tulis di Catatan Bimo dan biarkan `[ ]`. Claude memperbaiki, lalu kamu coba lagi.

Aturan merapikan: catatan yang sudah beres dihapus dari file ini, jadi yang tersisa hanya yang masih terbuka. Perbaikan Claude ditulis sekali di "Menunggu dicoba", dan dihapus setelah Bimo OK.

## Catatan Bimo (masih terbuka)

- (DITUNDA, kelas 4-6) Number Line Hops: soal seperti 789-558 dengan pilihan -500, -100, +100, +500 tidak bisa menambahkan 58.

## Perbaikan Claude, menunggu dicoba Bimo

- [ ] Source Sleuth, GP kelas 1, 2, 3 (satu ronde per kelas; Explore beda tiap kelas: kelas 1 pilih penolong yang bisa menjawab, kelas 2 ketuk sumber untuk lihat tiga petunjuk, kelas 3 cocokkan fakta buku dan website. Challenge: kelas 1 seret 4 pertanyaan ke Look it up atau Ask someone, kelas 2 centang 2 sumber tepercaya dari 4, kelas 3 pilih satu kartu)
- [x] Whose View?, GP kelas 1, 2, 3 (satu ronde per kelas; Explore beda tiap kelas: kelas 1 adegan dengan tiga tokoh, ketuk semua lalu Next; kelas 2 tebak Fact atau Opinion lalu cari suara yang hilang; kelas 3 ketuk topik, dua kartu tempat terbuka. Challenge: kelas 1 pilih satu kartu, kelas 2 seret kalimat ke Fact/Opinion atau orang ke Spoke/Not asked, kelas 3 seret hal ke tempatnya atau centang 2 hal yang sama di kedua tempat)
- [ ] Question Quest, GP kelas 1, 2, 3 (revisi bentuk Challenge supaya beda dari Source Sleuth dan antar kelas: kelas 1 centang 2 pertanyaan dari 4 baris, kelas 2 pilih satu pertanyaan yang cocok topik, kelas 3 susun kata seperti sebelumnya. Source Sleuth tidak diubah: kelas 1 seret, kelas 2 centang, kelas 3 kartu)
