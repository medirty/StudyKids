---
description: Kerjakan task berikutnya di fase yang sedang berjalan
model: sonnet
---
LANGKAH 0 (gerbang tes Bimo): buka docs/TES-BIMO.md. Jika masih ada `[ ]`, berhenti. Tulis "Menunggu tes Bimo:" dan daftar baris `[ ]` itu, tanpa mengerjakan apa pun. Hanya Bimo yang boleh menyetujui (centang `[x]` olehnya, atau kamu mencentang setelah Bimo menulis jelas "OK bagus, lanjut" di chat). "Tes lulus" dari kamu tidak dihitung.
Kerjakan SATU task berikutnya di fase yang sedang berjalan. Baca CLAUDE.md dan docs/FITUR.md, lalu bagian terkait di docs/PRD.md.
Kalau task ini menghasilkan sesuatu yang harus Bimo coba, tambahkan barisnya (`[ ]`, nama mainan atau halaman, kelas) ke docs/TES-BIMO.md sebelum commit.
Model dipilih otomatis: sesi ini Sonnet. Kalau fitur itu termasuk arsitektur, skema database, pembayaran/webhook, atau tinjauan keamanan (PRD §12), atau ada bug yang tetap gagal setelah dua percobaan, delegasikan ke agent `opus-worker` (satu agent, bukan banyak) dan teruskan konteks tugasnya. Selain itu kerjakan sendiri.
Ambil fitur `[ ]` pertama di fase aktif, jangan keluar dari fase itu.
Tulis kriteria sukses yang bisa dicek, kerjakan, jalankan npm test dan npm run build, lalu commit di cabang kerja.
Centang fitur di docs/FITUR.md hanya jika benar-benar selesai. Laporkan dalam 3 baris. Kalau ada yang tidak jelas, tanya saya. Lalu perbarui docs/PROGRES.md.
Berhenti setelah satu task. Tutup laporan dengan: "Task selesai. Ketik /clear, lalu /next."
Jika tidak ada lagi fitur `[ ]` di fase aktif, berhenti dan tulis: "Fase N selesai. Langkah berikutnya: /gate N, cek di HP dan iPad, lalu /phase N."
