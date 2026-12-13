---
description: Lanjutkan task terakhir dari hari sebelumnya
model: sonnet
---
Lanjutkan StudyKids dari kemarin. Baca CLAUDE.md, docs/FITUR.md, lalu bagian terkait di docs/PRD.md.
Model dipilih otomatis: sesi ini Sonnet. Kalau langkah berikutnya termasuk arsitektur, skema database, pembayaran/webhook, atau tinjauan keamanan (PRD §12), atau ada bug yang tetap gagal setelah dua percobaan, delegasikan ke agent `opus-worker` (satu agent saja). Selain itu kerjakan sendiri.
Lihat git log dan git status untuk tahu posisi terakhir.
Laporkan dalam 5 baris: sudah apa, belum apa, langkah berikutnya. Lalu selesaikan SATU task itu saja.
Kalau ada yang tidak jelas, tanya saya.
Berhenti setelah satu task. Tutup laporan dengan: "Task selesai. Ketik /clear, lalu /next."
Jika tidak ada lagi fitur `[ ]` di fase aktif, berhenti dan tulis: "Fase N selesai. Langkah berikutnya: /gate N, cek di HP dan iPad, lalu /phase N."
