---
name: studykids-toy
description: Membuat satu mainan (Toy) baru StudyKids sesuai kontrak di src/core/types.ts. Pakai saat mengerjakan fitur Fase 1 yang meminta mainan baru.
---
# Membuat mainan StudyKids

Pakai Sonnet. Kerjakan satu mainan per tugas, di fase yang aktif.

## Langkah
0. Baca `docs/VARIASI.md`. Pilih bentuk Explore dan Challenge yang tidak sama dengan mainan lain di mapel dan kelas itu, dan beda tiap kelas. Perbarui matriksnya di commit yang sama.
1. Baca `src/core/types.ts` (kontrak `Toy`) dan satu mainan contoh, misalnya `src/toys/math/fractions/index.ts`.
2. Baca baris F-x.x di `docs/FITUR.md` dan tujuan belajarnya di `docs/PRD.md`.
3. Tulis tes dulu di `tests/toys/<nama>/toy.test.ts` (pola: `tests/toys/clock/toy.test.ts`): `generateQuestions` menghasilkan jumlah dan kelas yang benar, `check` menerima jawaban benar dan menolak yang salah.
4. Buat `src/toys/math/<nama>/index.ts` yang mengekspor `<nama>Toy`. Pakai `h`, `button` dari `src/ui/dom.ts` dan komponen di `src/ui/kit/`. Jangan buat kit UI baru kalau yang ada cukup.
5. Daftarkan di `src/content/registry.ts` (impor dan tambahkan ke `TOYS`).
6. Jangan menjalankan `npm test`, `npm run build`, atau e2e per task; semuanya dijalankan di `/gate` (kecuali Bimo meminta). Catat di laporan bahwa tes ditunda.

## Aturan wajib
- Gambar adalah tombolnya (PRD §8), di Explore dan Challenge: anak mengetuk benda di adegan, tidak ada tombol kembar di bawahnya. Jawaban angka atau kata jadi label di dalam adegan, aksi dilakukan pada bendanya. Benda yang dipilih bercincin, lalu Check. Yang tetap tombol hanya tab, Check, Next, 🔊; jangan menambah tombol lain. Benda yang bisa diketuk bergoyang pelan, minimal sekitar 48 px, paling banyak sekitar 5 per adegan.
- `meta` lengkap: id unik, subject, stages, title, icon, objective (tujuan belajar Cambridge dalam kata sendiri).
- Soal tidak boleh membocorkan jawaban di `prompt`, DOM, atau atribut `data-*` saat mode challenge.
- `check` mengembalikan `hint` yang lembut. Jangan pernah menulis "Salah!".
- Semua teks yang tampil dalam Bahasa Inggris dan singkat. Pakai `rng` yang diberikan, bukan `Math.random`.
- Jangan menyalin soal atau gambar resmi Cambridge.
- Tidak menambah dependensi. Tidak menyentuh mainan lain.
- Satu mainan harus mencakup jelajah (`explore`) dan tantangan (`renderChallenge`), plus `explain`.
