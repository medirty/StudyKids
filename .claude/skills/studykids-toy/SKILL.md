---
name: studykids-toy
description: Membuat atau mengubah mainan (Toy) StudyKids, semua mapel, termasuk Explore, Challenge, dan mockup-nya, sesuai kontrak di src/core/types.ts dan aturan PRD §8.
---
# Membuat mainan StudyKids

Pakai Sonnet. Kerjakan satu mainan per tugas, di fase yang aktif.

## Langkah
0. Baca `docs/VARIASI.md`. Pilih bentuk Explore dan Challenge yang tidak sama dengan mainan lain di mapel dan kelas itu, dan beda tiap kelas. Perbarui matriksnya di commit yang sama.
1. Baca `src/core/types.ts` (kontrak `Toy`) dan satu mainan contoh, misalnya `src/toys/math/fractions/index.ts`.
2. Baca baris F-x.x di `docs/FITUR.md` dan tujuan belajarnya di `docs/PRD.md`.
3. Tulis tes dulu di `tests/toys/<nama>/toy.test.ts` (pola: `tests/toys/clock/toy.test.ts`): `generateQuestions` menghasilkan jumlah dan kelas yang benar, `check` menerima jawaban benar dan menolak yang salah.
4. Buat `src/toys/<mapel>/<nama>/index.ts` yang mengekspor `<nama>Toy`. Pakai `h`, `button` dari `src/ui/dom.ts` dan komponen di `src/ui/kit/`. Jangan buat kit UI baru kalau yang ada cukup.
5. Daftarkan di `src/content/registry.ts` (impor dan tambahkan ke `TOYS`).
6. Jangan menjalankan `npm test`, `npm run build`, atau e2e per task; semuanya dijalankan di `/gate` (kecuali Bimo meminta). Catat di laporan bahwa tes ditunda.

## Cerita dan interaksi (PRD §8; kelas 1-3; berlaku juga untuk mockup)
- Explore itu mainan, bukan soal: anak mengetuk, menggeser, atau menyalakan benda lalu melihat apa yang berubah. Tanpa benar/salah, tanpa vonis, tanpa Check. Pilih jawaban, centang, dan cocokkan hanya untuk Challenge.
- Explore dan Challenge dibungkus cerita kecil (tokoh, tempat, ada yang ingin dicapai); Math dan Art & Design tidak wajib cerita (Bimo 2026-12-30). Di Explore tiap ketukan memutar potongan cerita. Di Challenge cerita tidak membocorkan jawaban.
- Di layar cukup beberapa kata; kalimat yang lebih panjang dibacakan suara.

## Gaya dan animasi (PRD §8; Math, Global Perspectives, Art & Design kelas 1-3)
- Buku pop-up kertas buatan sendiri: potongan kertas bertepi krem, serat kertas, lapisan berdiri, tokoh Hoho dan teman. Mapel baru, permainan baru, atau cara bermain yang diubah: mockup disetujui Bimo dulu (`docs/superpowers/mockups/phase2-*.html`), baru dipasang. Menyusun ulang mainan yang sudah jadi ke mode main: tanpa mockup, langsung dipasang di aplikasi (Bimo 2026-12-29).
- Latar mengikuti pembahasan, 2-3 bentuk besar, pucat dan diam, tidak membocorkan jawaban. Hanya benda yang dibahas dan tokoh yang berwarna penuh dan bergerak.
- Animasi menjelaskan isi (bereaksi, berubah, tumbuh, terisi), bukan sekadar bergeser. Visual dulu, teks pendek. Ringan, mati jika perangkat mengurangi gerak.
- Tiap pembahasan jadi tab, satu adegan per layar, tanpa scroll ke bawah.
- Adegan ada di `scenes.ts`; pakai ulang `createStage` dari `src/toys/math/measureIt/stage.ts` serta `chooser` dan `tap` dari `measureIt/rest.ts`.

## Persendian karakter (default, disetujui Bimo 2026-12-29)
Berlaku untuk Hoho, lima teman, dan karakter baru. Contoh acuan: `docs/superpowers/mockups/phase2-hoho-gerak.html` (kodenya disalin dari sana). Bentuk dan warna tokoh dari sumbernya (`src/toys/math/measureIt/art.ts`) tidak diubah.
- Bagian terpisah, urutan lapisan: kaki; lalu kelompok "atas" berisi badan, tangan belakang, kepala (dengan wajah di dalamnya), tangan depan. Kaki tetap menapak saat bagian atas bergoyang.
- Titik putar: kepala di leher, tangan di bahu, goyang badan di dekat pinggul, skala seluruh tubuh di telapak.
- Panjang tangan, sayap, atau kaki **tidak pernah dimulurkan**. Kalau tertutup kepala: geser paku sendinya keluar dan naik, miringkan kepala menjauh, lalu goyangkan badan.
- Lambai: badan bergoyang berlawanan dengan ayunan tangan, kaki mengetuk bergantian, lompatan kecil.
- Gerak halus (Bimo 2026-12-29): digambar tiap frame layar (`requestAnimationFrame`), bukan 12 pose per detik seperti di mockup; setiap gerak berangkat dari pose yang sedang tampil, tanpa lompatan.
- Gaya komik: ancang-ancang sebelum bergerak, lewat sedikit lalu diam, gepeng saat mendarat. Benda yang digeser anak tetap halus.
- Gerak dasar: diam (napas, kedip), lambai, tunjuk, senang, bingung, angguk, geleng, jalan.
- Sebelum Check, tokoh tidak menunjuk atau melirik pilihan mana pun. Perangkat yang mengurangi gerak: pose saja, tanpa animasi.
- Tokoh dengan bagian khusus (telinga, ekor, belalai) diberi sendi sendiri dan dicoba di mockup dulu.

## Aturan wajib
- Gambar adalah tombolnya (PRD §8), di Explore dan Challenge: anak mengetuk benda di adegan, tidak ada tombol kembar di bawahnya. Jawaban angka atau kata jadi label di dalam adegan, aksi dilakukan pada bendanya. Benda yang dipilih bercincin, lalu Check. Yang tetap tombol hanya tab, Check, Next, 🔊; jangan menambah tombol lain. Benda yang bisa diketuk bergoyang pelan, minimal sekitar 48 px, paling banyak sekitar 5 per adegan.
- `meta` lengkap: id unik, subject, stages, title, icon, objective (tujuan belajar Cambridge dalam kata sendiri).
- Soal tidak boleh membocorkan jawaban di `prompt`, DOM, atau atribut `data-*` saat mode challenge.
- `check` mengembalikan `hint` yang lembut. Jangan pernah menulis "Salah!".
- Semua teks yang tampil dalam Bahasa Inggris dan singkat. Pakai `rng` yang diberikan, bukan `Math.random`.
- Jangan menyalin soal atau gambar resmi Cambridge.
- Tidak menambah dependensi. Tidak menyentuh mainan lain.
- Satu mainan harus mencakup jelajah (`explore`) dan tantangan (`renderChallenge`), plus `explain`.
