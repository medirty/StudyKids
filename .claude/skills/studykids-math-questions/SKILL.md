---
name: studykids-math-questions
description: Membuat dan memeriksa soal Math kelas 1-6 StudyKids setara tujuan Cambridge Primary 0096, tanpa menyalin soal resmi. Pakai saat menulis generateQuestions atau memetakan cakupan tujuan belajar.
---
# Soal Math StudyKids

Pakai Sonnet.

## Aturan soal
- Soal dibuat oleh kode (`generateQuestions(stage, count, rng)`), bukan daftar tetap. Hasil harus beragam dan tidak mengulang dalam satu ronde.
- Tingkat kesulitan mengikuti kelas (`stage` 1-6). Bilangan, satuan, dan bentuk soal harus pantas untuk usia kelas itu.
- Dilarang menyalin soal, kalimat, atau gambar resmi Cambridge. Tulis soal sendiri untuk tujuan yang sama.
- Jawaban benar harus bisa dihitung dan dites. Hindari soal ambigu atau yang punya dua jawaban benar.
- Kalimat soal singkat, Bahasa Inggris sederhana. Soal simbol berat pakai `spoken` ("4 times 3").
- Petunjuk (`hint`) mengarahkan tanpa memberi jawaban.

## Cek cakupan
1. Baca daftar tujuan belajar kelas itu di `docs/PRD.md` dan rencana di `docs/superpowers`.
2. Untuk tiap tujuan, tunjuk mainan dan `meta.objective` yang menutupinya. Tulis tabel singkat: tujuan, mainan, ada atau belum.
3. Tujuan yang belum tercakup dilaporkan ke Bimo. Jangan membuat mainan di luar fase.

## Tes soal
- 100 soal acak per kelas: semua unik secukupnya, semua jawaban benar lulus `check`, tidak ada nilai di luar rentang kelas.
- Gunakan `rng` dengan seed tetap supaya tes stabil.
