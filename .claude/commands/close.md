---
description: Tutup hari kerja (tes, centang, commit, push, ringkasan)
model: sonnet
---
Saya selesai untuk hari ini. Pakai Sonnet.
1. Jangan jalankan npm test atau npm run build (tes hanya di `/gate`, keputusan Bimo). Tulis "tes ditunda ke /gate".
2. Perbarui centang di docs/FITUR.md hanya untuk fitur yang benar-benar selesai.
3. Perbarui docs/PROGRES.md: centang langkah yang selesai dan hitungan di tabel ringkasan.
4. Perbarui graf: `graphify update .` (kode). Kalau ada file di `docs/` yang berubah, jalankan `/graphify . --update`. Kalau FITUR.md atau Ideas.md berubah, pastikan docs/MINDMAP-IDE-FITUR.html ikut diperbarui.
5. Perbarui grafik progres: `npm run progres` (membuat docs/PROGRES-GRAPH.html), ikut di-commit.
6. Commit pekerjaan hari ini dan push ke GitHub.
7. Tulis ringkasan 5 baris untuk besok: sudah apa, sedang apa, masalah yang ada,
   langkah pertama besok, dan hal yang perlu saya putuskan.
Jika tidak ada lagi fitur `[ ]` di fase aktif, berhenti dan tulis: "Fase N selesai. Langkah berikutnya: /gate N, cek di HP dan iPad, lalu /phase N."
