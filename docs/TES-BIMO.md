# Tes Bimo

Daftar yang harus Bimo coba sendiri. Selama masih ada `[ ]`, Claude tidak akan lanjut ke task berikutnya.

**Posisi sekarang: Fase 2, T-4 mode main selesai dan di-OK; temuan teknis /gate 2 diperbaiki, menunggu dicoba; lalu /gate 2 lagi.**

Cara pakai:
1. Jalankan `npm run dev`, buka alamat yang muncul, pilih mainan, coba satu ronde per kelas yang tertulis.
2. Tulis masukanmu di "Catatan Bimo" (satu poin per baris, sebut nama mainan dan kelasnya), lalu beri tahu Claude di chat.
3. Kalau sudah bagus, ganti `[ ]` jadi `[x]`, atau bilang di chat: "OK bagus, lanjut".
4. Kalau ada yang kurang, tulis di Catatan Bimo dan biarkan `[ ]`. Claude memperbaiki, lalu kamu coba lagi.

Aturan merapikan: catatan yang sudah beres dihapus dari file ini, jadi yang tersisa hanya yang masih terbuka. Perbaikan Claude ditulis sekali di "Menunggu dicoba", dan dihapus setelah Bimo OK.

## Catatan Bimo (masih terbuka)

- (DITUNDA, kelas 4-6) Number Line Hops: soal seperti 789-558 dengan pilihan -500, -100, +100, +500 tidak bisa menambahkan 58.
- (tester) Question Quest kelas 1, 2, 3: Explore masih berupa soal benar/salah (kelas 1 pilih tanya/cerita dengan "Try again", kelas 2 "Not this one", kelas 3 tebak jawaban pendek/panjang). Seharusnya mainan sebab-akibat.
- (tester) Whose View? kelas 2, Explore "Fact or opinion": anak memilih Fact/Opinion, yang salah ditolak ("Try the other one"), lalu ada perayaan. Ini kuis, bukan mainan.
- (tester) Mood Board kelas 2, Explore Plan: urutan yang keliru ditolak ("Not yet"), terasa seperti soal mengurutkan.
- (tester) Color Lab kelas 1: Challenge menanyakan coklat (merah + hijau), tetapi Explore hanya punya pot merah, kuning, biru. Coklat dan cat hijau tidak diajarkan.
- (tester) Team Up kelas 1: Explore tidak mengajarkan jenis soal "bicara dengan sedikit kata".
- (tester) Team Up kelas 2: Explore tidak mengajarkan cara baik menyelesaikan selisih, dan urutan menjelaskan (disebut dulu atau terakhir).
- (tester) Team Up kelas 3: Explore tidak mengajarkan ringkasan dua kalimat.
- (tester) Art Detective kelas 3: Explore tidak mengajarkan membandingkan dua karya, dan memilah cerita (siapa/di mana vs apa yang terjadi).
- (tester) Art Detective kelas 1: Explore tidak mengajarkan menunjuk hal yang disukai di dalam gambar, dan alasan "perasaan" serta "mengingat".
- (tester) Art Detective kelas 2: Explore tidak menunjukkan garis zigzag dan kotak (square), padahal bisa ditanyakan.
- (tester) Whose View? kelas 1: Explore adil hanya contoh membagi kue; soal adil juga soal giliran, aturan sama, dan mengajak teman baru.
- (tester) Question Quest kelas 3: Explore tidak mengajarkan menyusun urutan kata pertanyaan.
- (tester) Question Quest kelas 1 dan Cause Chain kelas 1 (juga Art Detective kelas 1): Challenge sama persis, ketuk 2 dari 4 gambar.
- (tester) Source Sleuth kelas 2 dan My Planet kelas 2: Challenge sama, ketuk 2 dari 4 gambar. Whose View? kelas 2 dan Team Up kelas 2 juga sama, seret 4 kartu ke 2 kotak.
- (tester) Question Quest kelas 2 dan Cause Chain kelas 2: Challenge sama, ketuk satu kartu dari 3.
- (tester) Cause Chain kelas 3 dan Question Quest kelas 3: Challenge sama, menyusun urutan. Whose View? kelas 3 dan Team Up kelas 3 juga sama, pilih 2 dari 4 gambar.

## Perbaikan Claude, menunggu dicoba Bimo

- [ ] My Planet dan Team Up kelas 1-3, Challenge: gambar pilihan tidak lagi bertanda centang atau silang, dan gambarnya masih jelas dimengerti.
- [ ] Shape Spotter kelas 1, Explore: kura-kura baru mulai menghitung setelah suara selesai.
- [ ] Buka beberapa mainan di HP: mainan terbuka normal (kodenya sekarang dimuat saat dibuka).
- [ ] Keputusan: di HP kecil (lebar 360px), judul mainan yang panjang terpotong dengan "...". Boleh begitu, atau judul dikecilkan?

Untuk semua: coba Explore dan Challenge di HP dan iPad, tegak dan mendatar; putar alat di tengah soal (jawaban tidak boleh hilang); tidak boleh perlu menggulir.
