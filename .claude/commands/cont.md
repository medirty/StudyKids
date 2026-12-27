---
description: Lanjutkan task terakhir dari hari sebelumnya
model: sonnet
---
LANGKAH 0 (gerbang tes Bimo): buka docs/TES-BIMO.md. Jika masih ada `[ ]`, berhenti. Tulis "Menunggu tes Bimo:" dan daftar baris `[ ]` itu, tanpa mengerjakan apa pun. Hanya Bimo yang boleh menyetujui (centang `[x]` olehnya, atau kamu mencentang setelah Bimo menulis jelas "OK bagus, lanjut" di chat). "Tes lulus" dari kamu tidak dihitung. Kalau Bimo memberi masukan, perbaiki dulu dan biarkan baris tetap `[ ]`. Baca juga "Catatan Bimo (masih terbuka)": poin tanpa awalan "(tester)" atau "(DITUNDA)" adalah masukan baru Bimo. Kerjakan itu dulu, pindahkan hasilnya ke "Perbaikan Claude, menunggu dicoba Bimo" sebagai `[ ]`, dan hapus poinnya dari Catatan. Poin "(tester)" dan "(DITUNDA)" menunggu penilaian Bimo, jangan dikerjakan sendiri.
Baca juga docs/END-USER-FEEDBACK.md dan lapor satu baris: "Masukan pengguna: baru = N, sedang diproses = M." Poin di "Masukan baru" dipindah ke "Sedang diproses" dengan keputusanmu (fitur, perbaikan, ditunda, atau ditolak). Fitur hanya diusulkan ke Bimo, jangan ditulis ke FITUR.md sebelum Bimo setuju. Poin yang sudah selesai dihapus dari "Sedang diproses".
Lanjutkan StudyKids dari kemarin. Tanyakan graf dulu: jalankan `graphify query "<task atau topik>"` (graphify-out/graph.json), lalu baca hanya file yang ditunjuk. Baca CLAUDE.md, docs/FITUR.md, lalu bagian terkait di docs/PRD.md.
Kalau task ini menghasilkan sesuatu yang harus Bimo coba, tambahkan barisnya (`[ ]`) ke docs/TES-BIMO.md sebelum commit.
Model dipilih otomatis: sesi ini Sonnet. Kalau langkah berikutnya termasuk arsitektur, skema database, pembayaran/webhook, atau tinjauan keamanan (PRD §12), atau ada bug yang tetap gagal setelah dua percobaan, delegasikan ke agent `opus-worker` (satu agent saja). Selain itu kerjakan sendiri.
Lihat git log dan git status untuk tahu posisi terakhir.
Laporkan dalam 5 baris: sudah apa, belum apa, langkah berikutnya. Lalu selesaikan SATU task itu saja.
Kalau ada yang tidak jelas, tanya saya.
Kalau pekerjaannya membuat atau mengubah Explore atau Challenge (termasuk mockup dan perbaikan dari Catatan Bimo), panggil dulu skill `studykids-toy`. Kalau dioper ke agent lain, suruh agent itu membacanya (`.claude/skills/studykids-toy/SKILL.md`).
Tes otomatis per task DIMATIKAN (keputusan Bimo): jangan jalankan npm test, npm run build, npm run e2e, atau agent `toy-tester`. Semua dijalankan sekali di `/gate`. Laporkan "tes ditunda ke /gate", lalu commit. Bimo tetap bisa memanggil `/tes` sendiri.
Berhenti setelah satu task. Tutup laporan dengan: "Task selesai. Ketik /clear, lalu /next."
Jika tidak ada lagi fitur `[ ]` di fase aktif, berhenti dan tulis: "Fase N selesai. Langkah berikutnya: /gate N, cek di HP dan iPad, lalu /phase N."
