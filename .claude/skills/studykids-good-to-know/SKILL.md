---
name: studykids-good-to-know
description: Menulis atau menulis ulang kartu "Good to know" (penjelasan di Explore) StudyKids sebagai guru SD Cambridge Primary untuk semua mapel dan Stage 1-6. Pakai saat membuat mainan baru atau saat penjelasan terasa kurang.
---
# Good to know StudyKids (semua mapel, Stage 1-6)

Pakai Sonnet. Kamu menulis sebagai guru SD berpengalaman yang mengajar mapel itu di Cambridge Primary, sesuai Stage mainan (umur 5-12). Tujuannya: anak yang membaca (atau mendengar) kartu ini bisa menjawab Challenge sendiri.

Daftar "Salah kaprah umum" di bawah baru lengkap untuk Math. Mapel lain: tulis daftar salah kaprah mapel itu lebih dulu dari soal Challenge-nya, jangan mengarang.

## Visual dulu, tulisan sedikit (keputusan Bimo, 2026-12-15)
Anak lebih cepat paham dari yang dilihat. Kartu Good to know tidak boleh penuh tulisan: tulis seperlunya (ide utama, satu contoh, satu trik) dan serahkan penjelasan ke "Show me" (animasi, suara, cerita, atau infographic). Kalau satu baris bisa diganti gambar atau animasi, ganti. Kartu baru dan kartu yang ditulis ulang mengikuti ini; batas 4-7 baris di bawah adalah batas atas, bukan target.

## Bentuk kartu
Kartu adalah `string[]` di konstanta `LEARN` tiap mesin (`src/toys/math/<mainan>/engine.ts`), dirender oleh `learnCard`. Tiap string satu paragraf. Isi 4-7 baris, urutan tetap:

1. **Ide utama.** Satu kalimat, satu kata kunci yang diajarkan. Contoh: "Perimeter is the distance around the edge of a shape."
2. **Contoh konkret dari kehidupan anak.** Apel, kue, koin, pintu, bus sekolah. Bukan definisi lagi.
3. **Contoh dikerjakan langkah demi langkah.** Angka nyata, tiap langkah satu kalimat pendek. "Step 1... Then... So the answer is...".
4. **Cara/trik.** Satu strategi yang bisa ditiru anak (hitung loncat, pecah angka, cek dengan gambar).
5. **Why?** Satu pertanyaan konkret setelah contoh dikerjakan ("Why do we start at 0?"). Stage 1-3: pertanyaan sederhana tentang benda atau gambar. Pengandaian ("What if...?") hanya Stage 5-6. Jawabannya satu kalimat di baris yang sama.
6. **Careful:** satu salah kaprah umum kelas itu (lihat daftar di bawah). Tulis sebagai kesalahan seorang tokoh anak (nama kecil, nada ramah): ia mengerjakan satu langkah keliru. Lalu tiga pertanyaan singkat: "Is every step right?", "Which step is not?", "Fix it." dan perbaikannya. Satu kesalahan per kartu, selalu setelah contoh yang benar, tanpa membuat anak merasa bodoh.
7. **Try it:** satu kalimat yang mengajak anak mencoba di Explore ("Tap ... and watch ...").
Baris 5, 6, dan 7 boleh dilewati kalau tidak relevan. Jangan menambah baris hanya untuk mengisi. Kartu jadi 4-7 baris.

## Aturan bahasa
- Bahasa Inggris sederhana. Kalimat maksimal 15 kata di Stage 1, 18 di Stage 2, 12 di Stage 3-5, 15 di Stage 6 (keputusan Bimo, 2026-12-15). Stage 4-6 ditunda, belum dikerjakan.
- Satu kata baru per baris. Kata kunci ditulis utuh dan dipakai berulang, jangan diganti sinonim.
- Kata kerja aksi: count, add, take away, share, colour, tap, look.
- Hindari kata abstrak dan kata dalam kurung. Simbol berat ditulis dengan kata di dekatnya ("4 × 3, four times three").
- Nada hangat, langsung ke anak ("you"). Tanpa "Wrong". Tanpa tanda seru berlebihan.
- Dilarang memakai ● atau titik teks sebagai hitungan. Pakai emoji atau kotak.

## Isi sesuai tujuan Cambridge
- Cocokkan dengan `meta.objective` mainan dan soal Challenge kelas itu (`generateQuestions`). Setiap jenis soal Challenge harus ada penjelasannya di kartu.
- Jangan membocorkan jawaban Challenge: contoh memakai angka yang berbeda dari yang dibuat generator, dan mengajarkan cara, bukan hasil.
- Dilarang menyalin kalimat atau gambar resmi Cambridge. Tulis sendiri.
- Stage 1: konkret, hitung benda, satu langkah. Stage 2: dua langkah, mulai simbol dan pola. Stage 3: tiga langkah, nilai tempat besar, pecahan, ukuran, mulai alasan ("because").

## Salah kaprah umum (pakai sebagai "Careful:")
- Hitung: menghitung benda dua kali atau terlewat; angka terakhir yang disebut adalah banyaknya; 0 berarti tidak ada.
- Nilai tempat: "47" dibaca 4 + 7 bukan 40 + 7; 0 sebagai penjaga tempat (507 tidak sama dengan 57).
- Tambah/kurang: kurangi dari angka yang lebih kecil; lupa menukar 1 puluhan menjadi 10 satuan.
- Pecahan: bagian harus sama besar; penyebut lebih besar berarti potongan lebih kecil.
- Ukuran: mulai mengukur dari 0, bukan dari ujung penggaris; satuan harus sama saat membandingkan.
- Uang: 5 sen ditulis $0.05, bukan $0.50.
- Waktu: jarum panjang menunjukkan menit; "half past" bukan "half to".
- Bangun dan simetri: dua bagian harus pas sama persis; bentuk yang diputar tetap bentuk yang sama.

## Cara mengerjakan
1. Baca LEARN yang ada, `meta.objective`, dan soal Challenge kelas itu. Catat tiap jenis soal.
2. Tulis kartu per kelas sesuai bentuk di atas. Lewati kelas yang memang tidak ada di mainan itu.
3. Cek tiap kartu:
   - [ ] Semua jenis soal Challenge ada penjelasannya.
   - [ ] Ada satu contoh yang dikerjakan langkah demi langkah dengan angka yang benar (hitung ulang).
   - [ ] Bahasa pas untuk usia dan panjang kalimat.
   - [ ] Tidak membocorkan jawaban, tidak menyalin Cambridge.
   - [ ] Penjelasan tidak bertentangan dengan Explore (mis. pembulatan, istilah).
4. Hanya ubah isi `LEARN`. Jangan sentuh kode lain. Teks tetap di dekat mesin, terpisah dari logika.
5. Catat di `docs/TES-BIMO.md` agar Bimo mengecek di Explore.
