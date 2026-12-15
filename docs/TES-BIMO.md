# Tes Bimo

Daftar yang harus Bimo coba sendiri. Selama masih ada `[ ]`, Claude tidak akan lanjut ke task berikutnya.

**Posisi sekarang: Fase 1, T7 (poles tampilan) selesai dikerjakan, menunggu tes Bimo. Berikutnya T8.**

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
- [x] Counting Jar kelas 2, Explore: ada kartu "Quick look" baru (titik tersebar lalu hilang, seperti soal Challenge). Tombol "+10" di papan 100 sekarang setinggi 48 px. Coba di HP: apakah enak diketuk?
- [x] Pemilih kelas (halaman depan): ikon speaker dan suara dihapus dari kartu Grade. Cek di HP dan laptop: kartu hanya tulisan "Grade N", ketuk langsung masuk tanpa suara.
- [x] Counting Jar kelas 1 dan 2, Explore: di bawah angka besar sekarang ada kata bilangannya ("forty-nine"), supaya cocok dengan soal "Show me forty-nine". Coba tap beberapa angka.
- [X] Counting Jar kelas 3, Challenge: pilihan sekarang selisih 100 (mis. 400, 500, 600, 700), jadi cocok dengan Explore yang menghitung per 100. Jawaban tetap pilihan terdekat.
- [x] Counting Jar kelas 2, Quick look: petunjuk sekarang menyesuaikan jumlah titik (2-3 titik: "lihat sekaligus"; lebih dari itu dibagi dua kelompok, mis. 7 = 4 dan 3).
- [x] Counting Jar kelas 3: ada tipe soal baru "Show me 342" (Build it): tiga kolom Hundreds, Tens, Ones dengan tombol − dan +. Satu ronde sekarang campuran Build it dan tebak toples. Explore kelas 3 punya kartu "Build a number" di bawah toples. Coba di HP: apakah tombol enak diketuk dan kolomnya muat? (Diperbaiki: di layar sempit tombol − dan + kini ditumpuk, label satu baris.)
- [ ] Poles tampilan ringan (semua halaman, kelas 1-3): kartu Grade dan mapel punya sorotan lembut di atas, layar muncul dengan geser-pudar singkat, tombol naik sedikit saat disorot mouse, garis biru saat tombol dipilih dengan keyboard. Warna dan susunan tidak berubah. Coba di HP dan laptop: apakah terasa lebih rapi dan tidak mengganggu?
