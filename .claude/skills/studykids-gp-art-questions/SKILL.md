---
name: studykids-gp-art-questions
description: Membuat dan memeriksa soal Global Perspectives dan Art & Design kelas 1-3 StudyKids setara tujuan belajar di tabel cakupan, tanpa menyalin soal resmi Cambridge. Pakai saat menulis generateQuestions mainan GP atau Art & Design.
---
# Soal GP dan Art & Design StudyKids

Pakai Sonnet. Kelas 1-3 saja (4-6 ditunda).

## Baca hemat
- `docs/VARIASI.md`: baca hanya §2, tabel mapel yang dikerjakan di §3, dan §4 (`graphify section "<judul>"`).
- Contoh kode: satu mainan yang bentuknya paling mirip, bukan beberapa.
- Jangan `cat` banyak file sekaligus. Pakai `graphify outline <file>`, lalu baca bagian yang perlu.

## Aturan soal
- Tujuan belajar ada di `docs/curriculum/global-perspectives.md` dan `art-design.md`. Kode di sana buatan sendiri, bukan kode resmi Cambridge.
- Soal dibuat oleh kode (`generateQuestions(stage, count, rng)`) dari bank kalimat kecil, dengan `drawFresh` supaya tidak berulang dalam satu ronde.
- Tiap soal punya tepat satu jawaban benar. GP: hindari soal opini yang jawabannya bisa dua. Pilih kasus yang jelas (fakta vs opini, pertanyaan terbuka vs ya/tidak).
- Dilarang menyalin soal, kalimat, atau gambar resmi Cambridge. Tulis sendiri.
- Bahasa Inggris sederhana, singkat. Topik ramah anak, netral, tanpa isu sensitif (politik, agama, kekerasan).
- `hint` lembut dan tidak membocorkan jawaban. Tidak pernah "Salah!".
- Explore memakai set contoh sendiri (bukan soal Challenge) dan mengajarkan aturan yang ditanyakan Challenge. Challenge tidak boleh membocorkan jawaban di DOM atau `data-*`.

## Cek cakupan
Satu baris tabel menjadi `done` hanya jika mainannya menutup kelas itu di `meta.stages` dan punya soal untuk kelas itu. Tes `tests/content/coverage-gp-art.test.ts` menjaganya.

## Tes soal
- 300 soal per kelas, rng seed tetap: jawaban benar ada di pilihan, pilihan unik, hanya satu yang benar menurut aturan bank.
- `check` menerima jawaban benar dan menolak yang lain, dengan hint lembut.
