---
description: Kerjakan task berikutnya di fase yang sedang berjalan
model: sonnet
---
LANGKAH WAJIB PERTAMA (laporan gerbang): sebelum apa pun, baca docs/TES-BIMO.md dan tulis satu baris: "Gerbang: [ ] menunggu = N, poin Catatan Bimo terbuka = M." Hitung M dari poin di "Catatan Bimo (masih terbuka)" tanpa awalan "(tester)" atau "(DITUNDA)". Poin Catatan memang tidak memakai `[ ]`, jadi jangan hanya mencari `[ ]`. Jika N atau M lebih dari 0, gerbang TERTUTUP: jangan pernah menyarankan "OK bagus, lanjut" selama M lebih dari 0, karena perbaikannya belum dikerjakan. Selain itu cek baris "Posisi sekarang": kalau menyebut sesuatu "menunggu dicoba" tapi tidak ada baris `[ ]`-nya, laporkan sebagai ketidakcocokan.
LANGKAH 0 (gerbang tes Bimo): buka docs/TES-BIMO.md. Jika masih ada `[ ]`, berhenti. Tulis "Menunggu tes Bimo:" dan daftar baris `[ ]` itu, tanpa mengerjakan apa pun. Hanya Bimo yang boleh menyetujui (centang `[x]` olehnya, atau kamu mencentang setelah Bimo menulis jelas "OK bagus, lanjut" di chat). "Tes lulus" dari kamu tidak dihitung.
LANGKAH 0b (masukan baru Bimo): baca juga bagian "Catatan Bimo (masih terbuka)". Poin tanpa awalan "(tester)" atau "(DITUNDA)" adalah masukan Bimo yang belum ditangani. Jika ada, jangan ambil task baru: sebutkan poinnya, perbaiki dulu (satu poin atau satu kelompok poin per sesi), pindahkan hasilnya ke "Perbaikan Claude, menunggu dicoba Bimo" sebagai `[ ]`, hapus poin dari Catatan, lalu berhenti dengan "Task selesai. Ketik /clear, lalu /next." Poin "(tester)" dan "(DITUNDA)" menunggu penilaian Bimo, jangan dikerjakan sendiri.
Kerjakan SATU task berikutnya di fase yang sedang berjalan. Baca CLAUDE.md dan docs/FITUR.md, lalu bagian terkait di docs/PRD.md.
Kalau task ini menghasilkan sesuatu yang harus Bimo coba, tambahkan barisnya (`[ ]`, nama mainan atau halaman, kelas) ke docs/TES-BIMO.md sebelum commit.
Model dipilih otomatis: sesi ini Sonnet. Kalau fitur itu termasuk arsitektur, skema database, pembayaran/webhook, atau tinjauan keamanan (PRD §12), atau ada bug yang tetap gagal setelah dua percobaan, delegasikan ke agent `opus-worker` (satu agent, bukan banyak) dan teruskan konteks tugasnya. Selain itu kerjakan sendiri.
Ambil fitur `[ ]` pertama di fase aktif, jangan keluar dari fase itu.
Tulis kriteria sukses yang bisa dicek, lalu kerjakan.
Tes otomatis per task DIMATIKAN (keputusan Bimo): jangan jalankan npm test, npm run build, npm run e2e, atau agent `toy-tester` di sini. Semua itu dijalankan sekali di `/gate`, lalu semua masalah diperbaiki sekaligus. Laporkan "tes ditunda ke /gate". Langsung commit di cabang kerja. Bimo tetap bisa memanggil `/tes` sendiri.
Centang fitur di docs/FITUR.md hanya jika benar-benar selesai. Laporkan dalam 3 baris. Kalau ada yang tidak jelas, tanya saya. Lalu perbarui docs/PROGRES.md.
Berhenti setelah satu task. Tutup laporan dengan: "Task selesai. Ketik /clear, lalu /next."
Jika tidak ada lagi fitur `[ ]` di fase aktif, berhenti dan tulis: "Fase N selesai. Langkah berikutnya: /gate N, cek di HP dan iPad, lalu /phase N."
