---
description: Lanjutkan task terakhir dari hari sebelumnya
model: sonnet
---
LANGKAH 0 (gerbang tes Bimo): buka docs/TES-BIMO.md. Jika masih ada `[ ]`, berhenti. Tulis "Menunggu tes Bimo:" dan daftar baris `[ ]` itu, tanpa mengerjakan apa pun. Hanya Bimo yang boleh menyetujui (centang `[x]` olehnya, atau kamu mencentang setelah Bimo menulis jelas "OK bagus, lanjut" di chat). "Tes lulus" dari kamu tidak dihitung. Kalau Bimo memberi masukan, perbaiki dulu dan biarkan baris tetap `[ ]`.
Lanjutkan StudyKids dari kemarin. Baca CLAUDE.md, docs/FITUR.md, lalu bagian terkait di docs/PRD.md.
Kalau task ini menghasilkan sesuatu yang harus Bimo coba, tambahkan barisnya (`[ ]`) ke docs/TES-BIMO.md sebelum commit.
Model dipilih otomatis: sesi ini Sonnet. Kalau langkah berikutnya termasuk arsitektur, skema database, pembayaran/webhook, atau tinjauan keamanan (PRD §12), atau ada bug yang tetap gagal setelah dua percobaan, delegasikan ke agent `opus-worker` (satu agent saja). Selain itu kerjakan sendiri.
Lihat git log dan git status untuk tahu posisi terakhir.
Laporkan dalam 5 baris: sudah apa, belum apa, langkah berikutnya. Lalu selesaikan SATU task itu saja.
Kalau ada yang tidak jelas, tanya saya.
Tes otomatis (wajib kalau task menghasilkan mainan atau halaman): setelah npm test dan npm run build lulus, jalankan agent `toy-tester` (satu agent) dengan target mainan dan kelas task ini. Masalah teknis yang dilaporkannya diperbaiki sendiri, lalu ulangi tes (maksimal 2 putaran; kalau masih gagal, delegasikan ke `opus-worker`). Baru setelah itu commit. Ringkas hasil tester di laporan (1 baris).
Berhenti setelah satu task. Tutup laporan dengan: "Task selesai. Ketik /clear, lalu /next."
Jika tidak ada lagi fitur `[ ]` di fase aktif, berhenti dan tulis: "Fase N selesai. Langkah berikutnya: /gate N, cek di HP dan iPad, lalu /phase N."
