---
description: Kerjakan task berikutnya di fase yang sedang berjalan
---
Kerjakan task berikutnya di fase yang sedang berjalan. Baca CLAUDE.md dan docs/FITUR.md, lalu bagian terkait di docs/PRD.md.
Pakai Sonnet (sesi ini). Kalau fitur itu termasuk arsitektur, skema database, pembayaran/webhook, atau tinjauan keamanan (PRD §12), delegasikan ke agent `opus-worker` (satu agent, bukan banyak) dan teruskan konteks tugasnya. Selain itu kerjakan sendiri.
Ambil fitur `[ ]` pertama di fase aktif, jangan keluar dari fase itu.
Tulis kriteria sukses yang bisa dicek, kerjakan, jalankan npm test dan npm run build, lalu commit di cabang kerja.
Centang fitur di docs/FITUR.md hanya jika benar-benar selesai. Laporkan dalam 3 baris. Kalau ada yang tidak jelas, tanya saya.
Jika tidak ada lagi fitur `[ ]` di fase aktif, berhenti dan tulis: "Fase N selesai. Langkah berikutnya: /gate N, cek di HP dan iPad, lalu /phase N."
