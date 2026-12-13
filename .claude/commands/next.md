---
description: Kerjakan task berikutnya di fase yang sedang berjalan
model: sonnet
---
Kerjakan SATU task berikutnya di fase yang sedang berjalan. Baca CLAUDE.md dan docs/FITUR.md, lalu bagian terkait di docs/PRD.md.
Model dipilih otomatis: sesi ini Sonnet. Kalau fitur itu termasuk arsitektur, skema database, pembayaran/webhook, atau tinjauan keamanan (PRD §12), atau ada bug yang tetap gagal setelah dua percobaan, delegasikan ke agent `opus-worker` (satu agent, bukan banyak) dan teruskan konteks tugasnya. Selain itu kerjakan sendiri.
Ambil fitur `[ ]` pertama di fase aktif, jangan keluar dari fase itu.
Tulis kriteria sukses yang bisa dicek, kerjakan, jalankan npm test dan npm run build, lalu commit di cabang kerja.
Centang fitur di docs/FITUR.md hanya jika benar-benar selesai. Laporkan dalam 3 baris. Kalau ada yang tidak jelas, tanya saya. Lalu perbarui docs/PROGRES.md.
Berhenti setelah satu task. Tutup laporan dengan: "Task selesai. Ketik /clear, lalu /next."
Jika tidak ada lagi fitur `[ ]` di fase aktif, berhenti dan tulis: "Fase N selesai. Langkah berikutnya: /gate N, cek di HP dan iPad, lalu /phase N."
