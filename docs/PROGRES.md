# Progres StudyKids

Ringkasan per fase dan rincian langkah. `[x]` selesai, `[ ]` belum.
Daftar fitur resmi ada di `docs/FITUR.md` (tetap bersih). File ini hanya untuk melihat posisi kerja.
Diperbarui oleh Claude di akhir tiap task (`/close`).

## Ringkasan

| Fase | Isi | Selesai |
|---|---|---|
| 1 | Math kelas 1-3 | 15 dari 15 fitur |
| 2 | Global Perspectives + Art & Design | 6 dari 6 |
| 3 | Akun, progres, laporan | 0 dari 17 |
| 4 | Midtrans dan langganan | 0 dari 12 |
| 5 | Lima mapel sisanya | 0 dari 5 |
| 6 | Admin + agent marketing | 0 dari 15 |

## Fase 1: Math kelas 1-3 (selesai, tag `phase-1-done`, cabang `phase-1-math`)

Tugas (dari `docs/superpowers/plans/2026-12-13-phase1-math-grades-1-6.md`):
- [x] T1 Kontrak Toy dipisah mesin dan data (F-1.5)
- [x] T2 Enam mainan Math dipindah ke bentuk baru (F-1.5)
- [x] T3 Soal bervariasi dengan seed (F-1.7)
- [x] T4 Penjelasan lembut saat salah (F-1.8)
- [x] T5 Gelombang mainan Math (F-1.6), rincian di bawah
- [x] T6 Pemilih kelas (F-1.9, F-1.14)
- [x] T7 Poles tampilan ringan (F-1.10): hanya `src/styles.css`. Disetujui Bimo, F-1.10 dicentang
- [x] T8 Responsif 360px sampai laptop (F-1.11, F-1.13): `e2e/responsive.spec.ts` menyapu semua mainan Math kelas 1-3 di 4 ukuran layar, semua lulus tanpa perubahan kode. F-1.12 (pilihan dua kolom di layar sedang) belum dikerjakan, menunggu keputusan Bimo. Disetujui Bimo, F-1.11 dan F-1.13 dicentang
- [x] T9 Rapikan klaim offline PWA: deskripsi package.json dibersihkan, paket konten (`assets/packs/`) keluar dari precache, tes e2e offline diganti tes "service worker hanya menyimpan kerangka". `PANDUAN.md` masih menyebut offline (di luar cakupan T9, perlu keputusan Bimo)
- [x] T11 Pilihan dua kolom (F-1.12): kartu jawaban Math dua kolom di semua lebar (CSS `[data-subject='math']` + grid-cols-2 di fractions, placeValue, shapes); tes e2e `answer cards in two columns`. Disetujui Bimo, F-1.12 dicentang
- [x] T12 Penjelasan visual (F-1.15), tahap 1: Money Shop kelas 1-3. `learnCard` menerima gambar opsional; Explore kelas 1 punya gambar koin dan uang kertas; `demonstrate` baru untuk semua jenis soal (koin jatuh satu per satu, total berjalan, dompet pemenang menyala). Cakupan diputuskan Bimo: satu mainan dulu, lalu diperluas. Tahap 1b: tombol "Show me" di Explore Money Shop kelas 1-3 (animasi yang sama, kartu di atas). Cakupan F-1.15 diperluas ke Explore dan audio. F-1.15 belum dicentang. Tahap 1c (4 catatan Bimo): Next terkunci sampai penjelasan selesai (semua mainan), tombol Faster (`src/core/demoSpeed.ts`, `src/ui/speedButton.ts`, berlaku untuk demo dan suara), Show me dipindah ke kartu Good to know, animejs dipakai lewat `src/ui/motion.ts` (koin jatuh, total membesar, jawaban bergoyang). Dobel ketuk Next tidak lagi mengenai Check (`check-arm`)
- [x] T12b Selaraskan dokumen F-1.15 (PRD §4, FITUR.md, TES-BIMO.md): cerita dan infographic boleh, Explore tidak membocorkan Challenge, berlaku semua mapel dan kelas
- [x] T12d Ringkas kartu Good to know semua mainan Math kelas 1-3 (visual dulu, tulisan sedikit, keputusan Bimo 2026-12-15): Money Shop sampai Chance Spinner sesuai urutan daftar. Isi LEARN saja yang berubah. Kelas 4-6 ditunda, tidak disentuh. Clock dan Shapes belum punya kartu Good to know (masuk T12c)
- [x] T12c Perluas F-1.15 ke mainan Math lain, satu mainan per task, urutan seperti daftar mainan (keputusan Bimo: "diurutkan saja"). Selesai: Counting Jar, Place Value Blocks, Number Line Hops kelas 1-3 (disetujui Bimo); Patterns & Sequences kelas 1-3 (disetujui Bimo); Fraction Pizza kelas 1-3 (disetujui Bimo; tombol Show me di kartu Good to know, `demonstrate` bersuara untuk pizza dan soal pilihan, `sampleFractionQuestions` di pack; kelas 4-6 tidak disentuh); Times Tables (Multiply) kelas 2-3 (disetujui Bimo; Show me di kartu Good to know, `demonstrate` bersuara per baris titik dan kalimat hasil, `sampleMultiplyQuestions` di pack; kelas 4 tidak disentuh). Share & Group kelas 2-3 (disetujui Bimo; Show me di kartu Good to know, `demonstrate` bersuara: bagi satu-satu ke kotak, buat kelompok, susunan fakta keluarga, batang puluhan; `sampleShareGroupQuestions` di pack). Big Multiply kelas 3 (disetujui Bimo; Show me di kartu Good to know, `demonstrate` bersuara: kelompok puluhan dan satuan muncul, puluhan × kali, satuan × kali, dijumlah; `sampleBigMultiplyQuestions` di pack). Shape Spotter kelas 1-3 (disetujui Bimo; kartu Good to know baru per kelas, Show me bersuara: kelas 1 hitung sisi, kelas 2-3 soal dibacakan, jawaban menyala, penjelasan dibacakan; `sampleShapeQuestions` di pack; kelas 4-6 tidak disentuh). Tick-Tock Time (Clock) kelas 1-3 (disetujui Bimo; kartu Good to know baru per kelas dengan Show me di kolom kanan Explore, memakai `demonstrate` yang ada lalu menampilkan cara memasang jarum; `sampleClockQuestions` di pack; kelas 4 tidak disentuh). Time Trip kelas 1-3 (disetujui Bimo; tombol Show me di kartu Good to know, memakai `demonstrate` yang ada lalu menampilkan dan membacakan cara menghitung; `sampleTimeQuestions` di pack). Measure It kelas 1-3 (disetujui Bimo; tombol Show me di kartu Good to know, `demonstrate` yang ada lalu cara menghitung dibacakan; `sampleMeasureQuestions` di pack). Area & Perimeter kelas 3 (disetujui Bimo; tombol Show me di kartu Good to know, `demonstrate` yang ada lalu cara menghitung dibacakan; `sampleAreaQuestions` di pack). Treasure Map kelas 1-3 (disetujui Bimo; tombol Show me di kartu Good to know, `demonstrate` yang ada lalu `note` dibacakan; `sampleMapQuestions` di pack). Mirror Move kelas 1-3 (disetujui Bimo; tombol Show me di kartu Good to know, `demonstrate` yang ada lalu `note` dibacakan; `sampleMirrorQuestions` di pack). Angles kelas 2-3 (disetujui Bimo; tombol Show me di kartu Good to know, `demonstrate` yang ada lalu `note` dibacakan; `sampleAngleQuestions` di pack). Graph Builder kelas 1-3 (disetujui Bimo; tombol Show me di kartu Good to know, `demonstrate` yang ada lalu `note` dibacakan; `sampleGraphQuestions` di pack). Chance Spinner kelas 2-3 (disetujui Bimo; tombol Show me di kartu Good to know, `demonstrate` yang ada lalu `note` dibacakan; `sampleChanceQuestions` di pack). Semua mainan T12c selesai
- [x] T13 (T-1) Hapus kartu Good to know dari Explore semua mainan Math kelas 1-6 (keputusan Bimo 2026-12-15, lebih luas dari rencana awal "hapus Show me"): `learnCard.ts`, semua LEARN, `showMeCard`, gambar koin Money Shop, dan tes kartu dihapus. Tes dan build dijalankan di /gate 1. Fungsi sampel Show me di `src/packs/math/*` tidak dipakai lagi tapi belum dihapus
- [x] T10 Gerbang Fase 1 (`/gate 1`), lalu tag `phase-1-done`. `/gate 1` dijalankan 2026-12-15: npm test 1463 lulus, build bersih, e2e 79 lulus, bundle kerangka sekitar 130 KB gzip (batas 150), paket terbesar 5,4 KB (batas 100). Lighthouse mobile (build produksi, 3 kali): skor 0,94 sampai 0,98, TTI 2,36 sampai 2,46 s (batas 4 s), LCP 2,36 sampai 2,46 s (batas 2,5 s, tipis). Regresi 64 mainan x kelas lulus kecuali target sentuh 40 px dan tombol Say it Shape Spotter, sudah diperbaiki (menunggu dicoba Bimo). `/gate 1 ulang` 2026-12-16: reviewer semua lulus (test 1463, build bersih, e2e 79, performa dalam batas); regresi 49 mainan x kelas tanpa error console, temuan teknis kecil sudah diperbaiki (Next terkunci 0,4 s, 🔊 Fraction Pizza, tinggi kotak pilihan sama, lebar Measure It), menunggu dicoba Bimo, tes dijalankan lagi di `/gate` berikutnya. Putaran 3: tes timer gagal karena rAF di kit pilihan, diganti ResizeObserver (test 1463, build, e2e 79 lulus); tinggi kotak jawaban Fraction Pizza dan Shape Spotter disamakan (`auto-rows-fr`), menunggu dicoba Bimo. Explore antar kelas dinilai cukup oleh Bimo. Catatan Bimo iPad landscape: pilihan Grade 1-3 tidak di tengah (ternyata atas-bawah), diperbaiki dengan grid 3 kolom sama lebar dan pemusatan vertikal (`gradeMenu.ts`), menunggu dicoba Bimo. Explore Shape Spotter kelas 1-3 dibedakan lagi atas masukan Bimo (petunjuk awal, judul bagian, label regular di kelas 3), menunggu dicoba Bimo. `/gate 1` ketiga 2026-12-16: tiga target sentuh di bawah 44 px (HP 360px). Area & Perimeter kelas 3 diperbaiki (kotak gambar 44 px, grid 6 × 5). Pengecualian disetujui Bimo 2026-12-16, tidak diubah: Counting Jar kelas 2 (papan 100 kotak, tombol +10 per baris sebagai target besar) dan Time Trip kelas 2 (kalender 7 kolom, 39 px di 360px; 768 dan 1280 cukup). `/phase 1` 2026-12-16: npm test 1463 lulus, build bersih, e2e 79 lulus; HP dan tablet OK menurut Bimo; Bimo menyetujui Fase 1; tag `phase-1-done`.

### T5 rincian (F-1.6)
Tabel cakupan: 160 kode selesai, 128 belum (dari `docs/curriculum/math-0096.md`).

- [x] M1 Perluas 7 mainan lama ke kelas baru
  - [x] Perbaikan masukan Bimo: Counting Jar kelas 3 ditambah tipe soal Build it (ratusan, puluhan, satuan) dan kartu Explore-nya. Menunggu tes ulang Bimo
  - [x] Perbaikan masukan Bimo putaran 2: Counting Jar kelas 3 pakai pita (band) bukan titik, Place Value tanpa perkalian dan soal 979 diperjelas, Fraction Pizza tampil "same as", Times Tables contoh bagian hilang. Menunggu tes ulang Bimo
  - [x] Perbaikan masukan Bimo: kecepatan speech di layar sentuh (HP, tablet) diturunkan ke 0,95, laptop tetap 1,25 (`demoSpeed.ts`). Menunggu dicoba Bimo
  - [x] Perbaikan masukan Bimo: Explore disinkronkan dengan Challenge (kelas 1-3), Counting Jar kelas 3 diperjelas. Menunggu tes ulang Bimo
  - [x] Perbaikan masukan Bimo: Explore kelas 2 dan 3 dibedakan untuk Times Tables (swap, split, 3 angka), Shape Spotter (bagian lingkaran, wajah dan sisi, regular), Tick-Tock Time, Treasure Map (tulis gerakan, jalur kompas), Mirror & Move. Menunggu dicoba Bimo
  - [x] Step 1 `strand` di meta mainan dan daftar dikelompokkan
  - [x] Step 2 Tabel cakupan 0096 dan tesnya
  - [x] Step 3 Tick-Tock Time untuk kelas 2 dan 4
  - [x] Step 4 Counting Jar kelas 1-3
  - [x] Step 5 Number Line Hops kelas 1-6 (20 kode)
  - [x] Step 6 Shape Spotter kelas 1-6 (21 kode)
  - [x] Step 7 Place Value Blocks kelas 1-6 (29 kode)
  - [x] Step 8 Fraction Pizza kelas 1-6 (34 kode)
  - [x] Step 9 Times Tables kelas 2-4 (7 kode)
  - [x] Perbaiki "→" di penjelasan Times Tables
  - [x] Bimo coba satu ronde per kelas (daftar dan masukan: `docs/TES-BIMO.md`)
- [x] M2 Bilangan: Patterns & Sequences, Share & Group, Big Multiply, Money Shop (Number Detective gugur, hanya kelas 4-6). Menunggu dicoba Bimo
  - [x] Patterns & Sequences kelas 1-3 (8 kode 0096 selesai). Menunggu dicoba Bimo
  - [x] Share & Group kelas 2-3 (3 kode 0096 selesai; Explore kelas 3 diperluas: Facts dan Big). Menunggu dicoba Bimo
  - [x] Big Multiply kelas 3 (1 kode 0096 selesai: 3Ni.08; kelas 4-6 menunggu). Menunggu dicoba Bimo
  - [x] Money Shop kelas 1-3 (5 kode 0096 selesai: 1Nm.01, 2Nm.01, 2Nm.02, 3Nm.01, 3Nm.02; pilihan Rupiah/Dollar diingat di perangkat). Explore diperkaya: penjumlahan di nampan, bandingkan dua dompet, jumlah dua harga, dolar dan sen. Suara membaca "Rp 500" sebagai "500 rupiah" (angka dulu). Menunggu dicoba Bimo
- [x] M3 Pecahan dan lanjutan: Fraction-Decimal-%, Recipe Mixer, Operation Order (hanya kelas 4-6, ditunda)
- [x] M4 Ukur dan waktu: Time Trip, Measure It, Area & Perimeter
  - [x] Time Trip kelas 1-3 (7 kode 0096 selesai: 1Gt.01, 1Gt.02, 2Gt.01, 2Gt.03, 3Gt.01, 3Gt.03, 3Gt.04; hari, bulan, satuan waktu, kalender, waktu vs lama, jadwal bus). Disetujui Bimo
  - [x] Measure It kelas 1-3 (13 kode 0096 selesai: 1Gg.02, 1Gg.04, 1Gg.05, 1Gg.08, 2Gg.03, 2Gg.04, 2Gg.06, 2Gg.07, 2Gg.12, 3Gg.02, 3Gg.06, 3Gg.07, 3Gg.11; bandingkan, teko, alat ukur, penggaris, skala, satuan dan perkiraan). Menunggu dicoba Bimo (terakhir: ucapan tangga ukur sudah benar sejak ketukan pertama)
  - [x] Area & Perimeter kelas 3 (2 kode 0096 selesai: 3Gg.03, 3Gg.04). Disetujui Bimo
- [x] M5 Geometri: Angles & Turns, Mirror & Move, Treasure Map
  - [x] Angles & Turns kelas 2-3 (2 kode 0096 selesai: 2Gg.11, 3Gg.10; putaran ¼ ½ penuh, searah/berlawanan jarum jam, sudut vs sudut siku-siku). Disetujui Bimo
  - [x] Treasure Map kelas 1-3 (3 kode 0096 selesai: 1Gp.01, 2Gp.01, 3Gp.01; kata posisi, langkah di peta, arah mata angin; Explore: jalan di peta dan tap benda). Menunggu dicoba Bimo
  - [x] Mirror & Move kelas 1-3 (6 kode 0096 selesai: 1Gg.07, 2Gg.09, 2Gg.10, 2Gp.02, 3Gg.09, 3Gp.02; bentuk diputar, garis simetri, ulangan dalam satu putaran, bayangan di cermin). Disetujui Bimo
  - Catatan: M3 hanya berisi kelas 4-6 (ditunda), jadi dilewati untuk kelas 1-3
- [x] M6 Data: Graph Builder, Chance Spinner, lalu cek semua kode tertutup
  - [x] Graph Builder kelas 1-3 (9 kode 0096 selesai: 1Ss.01-03, 2Ss.01-03, 3Ss.01-03; grafik kotak, gambar, tabel, tally, batang, Venn dan Carroll). Menunggu dicoba Bimo
  - [x] Chance Spinner kelas 2-3 (4 kode 0096 selesai: 2Sp.01, 2Sp.02, 3Sp.01, 3Sp.02; pola teratur/acak, apa yang bisa terjadi, will / will not / might, dadu, hitung hasil putaran). Menunggu dicoba Bimo
  - [x] Cek semua kode kelas 1-3 tertutup (137 baris `done`, 0 `planned`; dijaga tes di `coverage-math.test.ts`)

## Fase 2: Global Perspectives dan Art & Design (berjalan, cabang phase-2-gp-art)
Ringkasan: T3 selesai (6 dari 6 mainan GP disetujui Bimo), T4 selesai (5 dari 5 mainan Art & Design disetujui Bimo). 7 dari 9 task. Rencana: `docs/superpowers/plans/2026-12-16-phase2-gp-art.md`.
- [x] T1 Peta cakupan: `docs/curriculum/global-perspectives.md` (36 baris, 6 mainan), `art-design.md` (24 baris, 5 mainan), tes `tests/content/coverage-gp-art.test.ts`. Disetujui Bimo
- [x] T2 Dasar multi-mapel (disetujui Bimo): `subject` dan loader paket per mapel sudah ada dari Fase 1 (folder `src/packs/gp` dan `art` dibuat saat T3 dan T4). Ditambah warna per mapel di layar mainan (`--subject-color`, tombol mode dan bingkai). Tes ditunda ke /gate
- [x] T3 GP kelas 1-3 (6 mainan, satu gelombang per sesi; skill `studykids-gp-art-questions` dibuat)
  - [x] G1 Question Quest kelas 1-3 (3 kode: 1Rs.01, 2Rs.01, 3Rs.02; kalimat tanya vs pernyataan, pertanyaan yang cocok topik, pertanyaan terbuka; Explore ketuk kalimat). Tes ditunda ke /gate. Disetujui Bimo
  - [x] G2 Source Sleuth kelas 1-3 (4 kode: 1Rs.02 tempat mencari jawaban, 2Rs.02 sumber tepercaya, 3Rs.01 fakta dari dua sumber, 3Ev.01 bukti terbaik; Explore ketuk baris). Tes ditunda ke /gate
  - [x] G3 Whose View? kelas 1-3 (6 kode: 1An.01 dan 1An.02 cocokkan pendapat dengan orang, 1Ev.01 adil, 2An.01 fakta atau opini, 2Ev.02 suara yang hilang, 3An.01 dua tempat sama atau beda; Explore ketuk baris). Tes ditunda ke /gate. Disetujui Bimo
  - [x] G4 Cause Chain kelas 1-3 (5 kode: 1Ev.02 alasan baik, 2An.02 sebab dan akibat, 2Ev.01 pilihan dan alasan, 3An.02 rantai efek lokal dan global, 3Ev.02 pilihan yang menolong lebih banyak orang; Explore balik kartu, urut kejadian, efek satu per satu). Tes ditunda ke /gate. Disetujui Bimo
  - [x] G5 My Planet kelas 1-3 (6 kode: 1Rf.01 dipelajari dan dirasakan, 1Rf.02 apa yang diubah, 2Rf.01 belajar dari orang lain, 2Rf.02 kaitkan ke hidupku, 3Rf.01 pandangan berubah, 3Rf.02 satu aksi untuk dunia; Explore tebak wajah, ketuk teman, sebelum dan sesudah). Tes ditunda ke /gate. Disetujui Bimo
  - [x] G6 Team Up kelas 1-3 (12 kode: 1Co.01 giliran, 1Co.02 bagi tugas, 1Cm.01 kata singkat, 1Cm.02 cara berbagi, 2Co.01 mengapa mendengar, 2Co.02 selesaikan masalah dengan baik, 2Cm.01 urutan ide, 2Cm.02 kata cocok pendengar, 3Co.01 setuju rencana, 3Co.02 ide sopan, 3Cm.01 fakta, 3Cm.02 ringkasan; Explore bintang giliran, pilih pendengar, papan rencana). Tes ditunda ke /gate. Disetujui Bimo
- [x] T3b Variasi Explore dan Challenge (catatan Bimo 2026-12-16, matriks di `docs/VARIASI.md`). GP dan Math kelas 1-3 selesai
  - [x] GP: Question Quest (centang 2 pertanyaan, pilih satu kartu, susun kata; Explore beda tiap kelas, direvisi jadi tebak dulu), Source Sleuth (pilih penolong, petunjuk kepercayaan, cocokkan fakta; seret kartu, centang dua sumber; kelas 2 ketuk petunjuk satu per satu), Whose View? (adegan tiga tokoh, tebak fakta/opini, dua kartu tempat; satu kartu, seret kartu, seret atau centang). Cause Chain, My Planet, Team Up dibuat beda tiap kelas sejak awal (G4 sampai G6). Disetujui Bimo
  - [x] Math Time Trip (urut tiles, seret kartu, ketuk tanggal/sel, hitung maju). Disetujui Bimo
  - [x] Math Number Line Hops (kelas 1 geser katak, kelas 2 Bangun Jembatan, kelas 3 Roket ke Planet; tes ditunda ke /gate). Disetujui Bimo
  - [x] Math Times Tables (Multiply): kelas 2 Bakery (kotak kue, nampan) dan kelas 3 Chocolate (putar dan patah, kunci angka); tes ditunda ke /gate. Disetujui Bimo
  - [x] Math Measure It: adegan buku pop-up kelas 1-3 dipasang (opsi A: materi lama tetap ada di Explore dan Challenge); menunggu dicoba Bimo. Tes ditunda ke /gate
  - [x] T-3 Animasi menarik: contoh Measure It kelas 1-3 (`phase2-measure-anim.html`). Disetujui Bimo
  - [x] Math Measure It: materi lama jadi adegan pop-up kelas 1-3 dipasang (`rest.ts`, mockup `phase2-measure-rest.html`); kartu arti huruf satuan dan tangga ukur penuh dipertahankan karena tidak ada di mockup. Menunggu dicoba Bimo. Tes ditunda ke /gate
  - [x] Perbaikan Measure It kelas 2 (masukan Bimo): benda di Ruler diketuk lewat gambar, penggaris ganda di Scales dan dua kartu lama dihapus (kelas 3 juga). Kelas 1-3 disetujui Bimo 2026-12-26. Tes ditunda ke /gate
  - [x] Math Mirror Move: mockup pop-up kelas 1-3 disetujui Bimo 2026-12-26 dan dipasang (`scenes.ts`), menunggu dicoba Bimo. Tes ditunda ke /gate (cek tipe: Mirror Move bersih, Mood Board masih error)
  - [x] T-5: tombol reset kecil di semua Explore dan tanda pilihan mengikuti bentuk. Disetujui Bimo. Tes ditunda ke /gate
  - [x] Math Mirror Move kelas 3: permainan sendiri (cat + tongkat cermin), karena sama dengan kelas 2 (masukan Bimo 2026-12-26). Mockup `phase2-mirror-grade3.html` disetujui Bimo dan dipasang (`grid.ts`), menunggu dicoba Bimo
  - [x] Math Graph Builder: mockup pop-up kelas 1-3 disetujui Bimo dan dipasang (`scenes.ts`), disetujui Bimo 2026-12-26. Tombol topik di Challenge dihapus dari 4 mockup (disetujui Bimo 2026-12-26). Tes ditunda ke /gate
  - [x] Math Chance Spinner: mockup pop-up kelas 2-3 disetujui Bimo 2026-12-26 dan dipasang (`scenes.ts`), disetujui Bimo. Tes ditunda ke /gate
  - [x] Math Angles & Turns: mockup pop-up kelas 2-3 disetujui Bimo 2026-12-26 dan dipasang (`scenes.ts`), disetujui Bimo. Tes ditunda ke /gate (cek tipe: Angles bersih, Mood Board masih error)
  - [x] Math Count20: mockup pop-up kelas 1-3 (`phase2-count20-popup.html`) disetujui Bimo dan dipasang (`scenes.ts`), disetujui Bimo 2026-12-26. Tes ditunda ke /gate (cek tipe: Count20 bersih, Mood Board masih error)
  - [x] Math Place Value Blocks: mockup pop-up kelas 1-3 (`phase2-placevalue-popup.html`) disetujui Bimo 2026-12-26 dan dipasang (`scenes.ts`), disetujui Bimo. Kelas 4-6 tidak diubah. Tes ditunda ke /gate (cek tipe: Place Value bersih, Mood Board masih error)
  - [x] Math Number Line Hops: mockup pop-up kelas 1-3 (`phase2-numberline-popup.html`) disetujui Bimo 2026-12-26 dan dipasang (`scenes.ts`), disetujui Bimo. Check kelas 2-3 menunggu animasi selesai (`settle`). Kelas 4-6 tidak diubah. Tes ditunda ke /gate (cek tipe: Number Line bersih, Mood Board masih error)
  - [x] Math Money Shop: mockup pop-up kelas 1-3 dibuat (`phase2-money-popup.html`), disetujui Bimo (2026-12-26) dan dipasang (`scenes.ts`), disetujui Bimo 2026-12-26. Tes ditunda ke /gate (cek tipe: Money Shop bersih, Mood Board masih error). Perbaikan: suara Change kelas 3 tidak lagi terpotong (OK Bimo). Angka rupiah sekarang diucapkan sebagai kata di semua mainan (`src/core/speech.ts`), disetujui Bimo
  - [x] Perbaikan catatan Bimo: Counting Jar menyebut angka dua kali (Explore kelas 1 dan 2, akhir Show me). Disetujui Bimo. Tes ditunda ke /gate
  - [x] Math Fraction Pizza: mockup pop-up kelas 1-3 (`phase2-fractions-popup.html`) disetujui Bimo 2026-12-26 dan dipasang (`scenes.ts`), disetujui Bimo. Kelas 4-6 tidak diubah. Tes ditunda ke /gate (cek tipe: Fraction Pizza bersih, Mood Board masih error)
  - [x] Math Patterns: mockup pop-up kelas 1-3 (`phase2-patterns-popup.html`) disetujui Bimo dan dipasang (`scenes.ts`), disetujui Bimo di aplikasi. Tes ditunda ke /gate (cek tipe: Patterns bersih, Mood Board masih error). Di /gate: tes dua kolom (F-1.12) kelas 1 dipindah dari Patterns ke Treasure Map
  - [x] Tambah soal GP dan Art yang KEMBAR (`npm run cek-soal`): My Planet 1-3, Cause Chain 1, Source Sleuth 2, Team Up 3, Question Quest 1, Color Lab 1, Line Texture 2. Pattern Maker 2 ditambah soal "Which cloth is from...?" (disetujui Bimo 2026-12-27). Disetujui Bimo 2026-12-26
  - [x] Art Color Lab kelas 1-2 pop-up (mockup `phase2-colorlab-popup.html`: kelas 1 percikan atau pot, kelas 2 urutkan ikan atau satu tetes). Tes ditunda ke /gate. Disetujui Bimo 2026-12-27
  - [x] Art Line Texture kelas 1-2 pop-up (mockup `phase2-linetexture-popup.html`). Tes ditunda ke /gate. Disetujui Bimo 2026-12-27
  - [x] Art Pattern Maker kelas 2-3 pop-up: mockup disetujui Bimo 2026-12-27 dan dipasang (`scenes.ts`), disetujui Bimo 2026-12-27. Tes ditunda ke /gate (cek tipe: Pattern Maker bersih, Mood Board masih error)
  - [x] Art Mood Board kelas 1-3 pop-up: mockup `phase2-moodboard-popup.html` disetujui Bimo 2026-12-27 dan dipasang (`scenes.ts`), disetujui Bimo di aplikasi 2026-12-27. Soal di pack yang belum ada di mockup digambar dengan gaya yang sama. Error tipe lama Mood Board sudah beres (cek tipe seluruh proyek bersih). Tes ditunda ke /gate
  - [x] GP Whose View? (Challenge kelas 2 dan 3 sama-sama seret ke kotak): mockup pop-up kelas 1-3 (`phase2-whoseview-popup.html`) dibuat, lalu diubah jadi cerita bergambar (tulisan sedikit, kelas 3 jadi ketuk 2 gambar). Mockup disetujui Bimo 2026-12-27, sudah dipasang (`scenes.ts`, `art.ts`), disetujui Bimo di aplikasi 2026-12-27. Tes ditunda ke /gate (cek tipe bersih)
  - [x] Math Times Tables: mockup pop-up kelas 2-3 (`phase2-multiply-popup.html`) disetujui Bimo dan dipasang (`scenes.ts`, `games.ts` dihapus), disetujui Bimo 2026-12-26. Kelas 4 tidak diubah. Tes ditunda ke /gate (cek tipe: Multiply bersih, Mood Board masih error). Di /gate: sesuaikan tes Multiply kelas 2-3 (`tests/toys/multiply/toy.test.ts`, `exploreSync.test.ts`) karena tombol sekarang gambar SVG
  - [x] Math Share & Group: mockup pop-up kelas 2-3 (`phase2-sharegroup-popup.html`) disetujui Bimo 2026-12-26 dan dipasang (`scenes.ts`), disetujui Bimo di aplikasi. Tes ditunda ke /gate (cek tipe: Share & Group bersih, Mood Board masih error). Di /gate: sesuaikan `tests/toys/shareGroup/toy.test.ts` (tombol dan papan angka lama sudah diganti gambar)
- [x] Math Big Multiply: mockup pop-up kelas 3 (`phase2-bigmultiply-popup.html`) disetujui Bimo dan dipasang (`scenes.ts`), disetujui Bimo di aplikasi. Tes ditunda ke /gate (cek tipe: Big Multiply bersih, Mood Board masih error). Di /gate: sesuaikan tes explore dan challenge di `tests/toys/bigMultiply/toy.test.ts` (stepper dan keypad sudah diganti gambar)
- [x] Math Shape Spotter: mockup pop-up kelas 1-3 (`phase2-shapes-popup.html`) disetujui Bimo dan dipasang (`scenes.ts`), disetujui Bimo di aplikasi. Kelas 4-6 tidak diubah. Tes ditunda ke /gate (cek tipe: Shape Spotter bersih, Mood Board masih error). Di /gate: sesuaikan `tests/toys/shapes/toy.test.ts`, `tests/toys/exploreSync.test.ts`, dan tes Shape Spotter kelas 2 (F-1.12, F-1.13) di `e2e/responsive.spec.ts`, karena kartu teks sudah diganti gambar
- [x] Math Tick-Tock Time: mockup pop-up kelas 1-3 (`phase2-clock-popup.html`) disetujui Bimo dan dipasang (`scenes.ts`), menunggu dicoba Bimo. Kelas 4 tidak diubah. Soal kelas 2 lewat setengah jam ditulis angka (keputusan Bimo). Tes ditunda ke /gate (cek tipe: Tick-Tock Time bersih). Di /gate: sesuaikan tes explore di `tests/toys/clock/toy.test.ts`, tes Tick-Tock Time di `tests/toys/exploreSync.test.ts`, dan tes jam di `e2e/app.spec.ts` (Challenge kelas 3 sekarang tombol putar, bukan seret jarum)
- [x] Math Time Trip: mockup pop-up kelas 1-3 (`phase2-timetrip-popup.html`) disetujui Bimo 2026-12-26 dan dipasang (`scenes.ts`), disetujui Bimo di aplikasi. Tes ditunda ke /gate (cek tipe: Time Trip bersih, Mood Board masih error). Di /gate: sesuaikan tes explore dan challenge di `tests/toys/timeTrip/toy.test.ts` dan tes Time Trip kelas 3 di `e2e/responsive.spec.ts` (chip dan kartu teks sudah diganti gambar)
- [x] Math Treasure Map: mockup pop-up kelas 1-3 (`phase2-treasuremap-popup.html`) disetujui Bimo 2026-12-26 dan dipasang (`scenes.ts`), disetujui Bimo di aplikasi. Kelas 1 mendapat soal baru "taruh kucing". Tes ditunda ke /gate (cek tipe: Treasure Map bersih, Mood Board masih error). Di /gate: sesuaikan `tests/toys/treasureMap/toy.test.ts` (jenis soal `put`, kartu pilihan dan tombol jalan sudah diganti gambar), `tests/toys/exploreSync.test.ts`, dan tes Treasure Map di `e2e/responsive.spec.ts`
- [x] Math Area & Perimeter: mockup pop-up kelas 3 (`phase2-area-popup.html`, kebun berpagar) disetujui Bimo (2026-12-26) dan dipasang (`scenes.ts`), disetujui Bimo di aplikasi. Mainan Math terakhir yang belum pop-up. Tes ditunda ke /gate (cek tipe: Area & Perimeter bersih, Mood Board masih error). Di /gate: sesuaikan tes explore dan challenge view di `tests/toys/areaPerimeter/toy.test.ts` (grid dan kartu pilihan sudah diganti gambar)
- [x] T-3 adegan pop-up GP (lanjutan): Question Quest, Source Sleuth, Cause Chain, My Planet, Team Up; lalu Art Detective (Source Sleuth dan Cause Chain selesai; My Planet dan Team Up selesai 2026-12-28; Art Detective dipasang). Semua mainan Math, GP, Art sudah disetujui Bimo, T-3 selesai
  - [x] Art Detective kelas 1-3: mockup `phase2-artdetective-popup.html` disetujui Bimo 2026-12-28 dan dipasang (`scenes.ts`, `art.ts`), disetujui Bimo 2026-12-28. Tes ditunda ke /gate (cek tipe bersih; tes Explore di `tests/toys/artDetective/toy.test.ts` sudah ditulis ulang untuk adegan, belum dijalankan)
  - [x] GP Team Up kelas 1-3: mockup `phase2-teamup-popup.html` disetujui Bimo 2026-12-28 dan dipasang (`scenes.ts`, `art.ts`), dicoba dan di-OK Bimo 2026-12-28. Tes ditunda ke /gate (cek tipe bersih; tes Explore di `tests/toys/teamUp/toy.test.ts` sudah ditulis ulang untuk adegan, belum dijalankan)
  - [x] GP Question Quest kelas 1-3: mockup `phase2-questionquest-popup.html` disetujui Bimo 2026-12-27, dipasang dan disetujui Bimo di aplikasi. Tes ditunda ke /gate (cek tipe bersih)
  - [x] GP Source Sleuth kelas 1-3: mockup `phase2-sourcesleuth-popup.html` disetujui Bimo 2026-12-27 (Explore dirombak jadi mainan sebab-akibat), dipasang (`scenes.ts`, `art.ts`), disetujui Bimo 2026-12-28. Soal di pack yang belum ada di mockup digambar dengan gaya yang sama. Tes ditunda ke /gate (cek tipe bersih). Di /gate: sesuaikan tes Explore dan tes centang kelas 2 di `tests/toys/sourceSleuth/toy.test.ts` (tombol teks lama sudah diganti gambar)
  - [x] GP Cause Chain kelas 1-3: mockup `phase2-causechain-popup.html` disetujui Bimo 2026-12-28 dan dipasang (`scenes.ts`, `art.ts`), dicoba dan di-OK Bimo 2026-12-28. Tes ditunda ke /gate (cek tipe bersih). Di /gate: tulis ulang tes "Explore differs by grade" di `tests/toys/causeChain/toy.test.ts` (kartu teks lama sudah diganti adegan bergambar)
  - [x] GP My Planet kelas 1-3: mockup `phase2-myplanet-popup.html` disetujui Bimo 2026-12-28 dan dipasang (`scenes.ts`, `art.ts`), dicoba dan di-OK Bimo 2026-12-28. Tes ditunda ke /gate (hanya cek tipe)
- [x] T-2 Soal kelas 1 visual: diperiksa per mainan, semua pilihan jawaban sudah bergambar; kalimat panjang dipendekkan (Whose View?, Fraction Pizza, Number Line, Patterns), disetujui Bimo 2026-12-28. Tes ditunda ke /gate (cek tipe bersih)
- [ ] T-4 Mode main (layar penuh tanpa menggulir)
  - [x] Mockup Measure It kelas 1 disetujui Bimo 2026-12-28 (`phase2-mode-main.html`)
  - [x] Dipasang di aplikasi untuk Measure It kelas 1, disetujui Bimo 2026-12-28. Tes ditunda ke /gate (cek tipe bersih). Di /gate: sesuaikan tes yang mencari tombol 🏠, baris Hoho kelas 1, atau tombol lama di Explore "Heavy"
  - [x] Lima tab Explore lain di Measure It kelas 1 disusun ulang (`measureIt/grade1.ts`), disetujui Bimo 2026-12-28. Tes ditunda ke /gate (cek tipe bersih; tes Explore Measure It kelas 1 perlu disesuaikan, tombol sekarang gambar)
  - [x] Mockup Challenge jungkat-jungkit Measure It kelas 1 (`phase2-mode-main-challenge.html`) disetujui Bimo 2026-12-28
  - [x] Challenge jungkat-jungkit Measure It kelas 1 dipasang di aplikasi, disetujui Bimo 2026-12-28. "Show me" di halaman hasil mode main diberi tinggi agar gambarnya tampil. Tes ditunda ke /gate (cek tipe bersih)
  - [x] Perbaikan "Show me" di halaman review mode main (gambar meluber dan halaman tidak bisa di-scroll), disetujui Bimo. Tes ditunda ke /gate (di /gate: cek halaman review di browser)
  - [x] Perbaikan Challenge Measure It: Check menunggu animasi selesai sebelum pindah soal, dan pilihan bercahaya jingga. Disetujui Bimo 2026-12-28. Tes ditunda ke /gate
  - [x] Soal perbandingan Measure It: setelah jawaban salah, anak bisa memilih ulang. Disetujui Bimo 2026-12-28. Tes ditunda ke /gate
  - [x] Soal Challenge Measure It kelas 1 lainnya disusun ulang
    - [x] Mockup enam soal (`phase2-mode-main-challenge-rest.html`) disetujui Bimo 2026-12-28
    - [x] Dipasang di aplikasi (`measureIt/grade1Challenge.ts`), dicoba dan di-OK Bimo 2026-12-29. Kelas 2 dan 3 tidak berubah. Tes ditunda ke /gate (cek tipe bersih, belum dicoba di browser; di /gate: tes yang mencari tombol `game-more`/`game-less`)
  - [ ] Mainan dan kelas lain satu per satu
    - [x] Mockup Counting Jar kelas 1 (`phase2-mode-main-count20.html`) disetujui Bimo 2026-12-29
    - [x] Counting Jar kelas 1 mode main dipasang di aplikasi (`count20/grade1.ts`), dicoba dan di-OK Bimo 2026-12-29. Kelas 2 dan 3 tidak berubah. Tes ditunda ke /gate (cek tipe bersih; di /gate: sesuaikan tes yang mencari tampilan lama Counting Jar kelas 1 atau tombol 🏠)
    - [x] Mockup Place Value Blocks kelas 1 mode main (`phase2-mode-main-placevalue.html`) disetujui Bimo 2026-12-29, pemasangan di aplikasi belum. Pagar "Geser pagar" yang menimpa sedotan diperbaiki di aplikasi (`placeValue/scenes.ts`) dan mockup (perbaikan ketiga: pagar digeser ke tepi penutup dan tidak lagi meluncur), tes ditunda ke /gate
    - [x] Place Value Blocks kelas 1 mode main dipasang di aplikasi (`placeValue/grade1.ts`), di-OK Bimo 2026-12-29. Kelas 2 dan 3 tidak berubah. Tes ditunda ke /gate (cek tipe bersih, belum dicoba di browser; di /gate: cek geser pagar, urutkan bebek, antrean, dan "Show me")
    - [x] Mockup gerak karakter Hoho bersendi (`phase2-hoho-gerak.html`, permintaan Bimo 2026-12-29) disetujui Bimo dan jadi default persendian karakter (skill `studykids-toy`). Dipasang di task berikut
    - [x] Hoho bersendi dipasang di aplikasi (`measureIt/hohoRig.ts`), di-OK Bimo 2026-12-29. Tes ditunda ke /gate (hanya cek tipe)
    - [x] Gerak Hoho dibuat halus (tiap frame, tanpa lompatan pose) dan jadi default di PRD dan skill `studykids-toy` (permintaan Bimo 2026-12-29). Menunggu dicoba. Tes ditunda ke /gate
    - [x] Mockup Number Line Hops kelas 1 mode main (`phase2-mode-main-numberline.html`), disetujui Bimo 2026-12-29. Pemasangan di aplikasi belum
    - [ ] Perbaikan mode main Challenge: pesan setelah Check melayang di atas permainan sehingga ukurannya tidak berubah (`styles.css`, berlaku untuk semua mainan mode main), menunggu dicoba Bimo. Belum dilihat di browser oleh Claude. Tes ditunda ke /gate
  - [x] Perbaikan suara di HP dan tablet (suara dibuka pada ketukan pertama, `speech.ts` dan `sfx.ts`), dicoba dan di-OK Bimo 2026-12-29. Tes ditunda ke /gate (cek tipe bersih; di /gate: jalankan tes baru di `tests/core/speech.test.ts`)
- [x] T4 Art & Design kelas 1-3 (5 mainan, satu gelombang per sesi; peta `docs/curriculum/art-design.md`)
  - [x] A1 Color Lab kelas 1-2 (2 kode: 1Mk.01 campur warna, 2Mk.01 nada terang dan gelap; Explore pot cat dan tambah putih/hitam; Challenge kartu emoji dan petak warna). Tes ditunda ke /gate. Disetujui Bimo
  - [x] A2 Line Texture kelas 1-2 (2 kode: 1Mk.02 jenis garis, 2Mk.02 tanda untuk tekstur; Explore gambar garis di kertas dan stempel tanda; Challenge kartu gambar). Tes ditunda ke /gate. Disetujui Bimo
  - [x] A3 Pattern Maker kelas 2-3 (3 kode: 2Cx.01 pola dan tempat asalnya, 3Mk.01 bentuk jadi gambar, 3Mk.02 cetak berulang; Explore koper per tempat dan bengkel cetak; Challenge seret pola ke tempat, susun ubin). Tes ditunda ke /gate
  - [x] A4 Mood Board kelas 1-3 (6 kode: 1Id.01 warna untuk perasaan, 1Id.02 pilih subjek, 2Id.01 rencana, 2Id.02 cara lain, 3Id.01 gabung dua ide, 3Id.02 perbaiki sketsa; Explore beda tiap kelas; Challenge seret, susun ubin, centang). Perbaikan masukan Bimo kelas 1: suara membacakan nama warna, bukan "red circle". Tes ditunda ke /gate. Disetujui Bimo
  - [x] A5 Art Detective kelas 1-3 (11 kode: 1Ev.01, 1Ev.02, 1Cx.01, 1Cx.02, 2Ev.01, 2Ev.02, 2Cx.02, 3Ev.01, 3Ev.02, 3Cx.01, 3Cx.02; Explore balik kartu, lensa, mesin waktu; Challenge centang, ketuk bagian gambar, seret). Tes ditunda ke /gate. Disetujui Bimo
- [x] T5 Mockup pemilih mapel, homepage, karakter, logo (`docs/superpowers/mockups/phase2-*.html`, dibuat dengan skill impeccable): halaman depan Intip per kelas, logo K tiga warna, tokoh Hoho, pemilih mapel. Disetujui Bimo
- [x] T6 Pemilih mapel (F-2.4): tiga mapel demo terbuka dengan teks per kelas, lima "Coming soon". Tes ditunda ke /gate
- [x] T7 Halaman depan (F-2.3): satu halaman untuk anak (tab kelas 1-3, kartu mapel langsung ke permainan, Coming soon), sesuai mockup `phase2-home-one-page.html` (diubah Bimo 2026-12-25 dari "Intip per kelas"). Tes ditunda ke /gate. Disetujui Bimo. Catatan untuk /gate: `tsc` sudah punya error lama di mainan Mood Board (`moodBoard`), bukan dari T7
- [x] T8 Karakter dan logo (F-2.5, F-2.6, T-2 bagian B): gambar Hoho 3 pose di `src/ui/hoho.ts`, pemandu di Explore kelas 1 dan di umpan balik Challenge; logo K di header dan ikon aplikasi. Tes ditunda ke /gate. Disetujui Bimo
- [x] Ganti logo (permintaan Bimo, logo K lama mirip Kredivo): balok S dan K tanpa latar (pilihan A1, mockup `phase2-logos-tanpa-kuning.html`)
- [ ] T9 /gate 2

## Fase 3 sampai 6
Belum dimulai. Rincian muncul di sini saat fasenya dimulai.
