---
description: Selesaikan fase N dan siapkan fase berikutnya. Contoh: /phase 1
argument-hint: [nomor fase yang baru selesai]
model: sonnet
---
Fase $ARGUMENTS sudah selesai dan saya setujui. Baca CLAUDE.md, docs/FITUR.md, dan docs/PRD.md §10, §11.
Tanyakan graf dulu: `graphify query "fase $ARGUMENTS selesai dan fase berikutnya"`, dan tulis "📖 Sedang membaca graphify: <topik>".
Model dipilih otomatis: sesi ini Sonnet (Opus hanya jika PRD §12 mewajibkan, lewat agent `opus-worker`).
0a. Gerbang tes Bimo: buka docs/TES-BIMO.md. Jika masih ada `[ ]`, berhenti, daftar barisnya, dan tulis "Menunggu tes Bimo". Jangan lanjut. Persetujuan hanya dari Bimo (centang `[x]` olehnya, atau "OK bagus, lanjut" di chat); "tes lulus" dari kamu tidak dihitung.
0. Cek docs/FITUR.md: semua fitur Fase $ARGUMENTS harus `[x]`. Jika masih ada `[ ]`, berhenti, sebutkan id-nya, dan tulis: "Fase belum selesai. Ketik /next." Jangan lanjut ke langkah 1.
1. Periksa gerbang fase: tes lulus, build bersih, dicek di HP dan iPad. Laporkan.
2. Jika lulus, beri tag git phase-$ARGUMENTS-done (jika belum ada), lalu buat rencana untuk fase berikutnya.
   Di rencana itu, usulkan agent dan skill khusus StudyKids yang dibutuhkan fase berikutnya (contoh: Fase 4 pembayaran Midtrans, Fase 6 agent marketing). Tanya saya dulu sebelum membuatnya.
3. Ingatkan saya menjalankan /clear sebelum mulai mengerjakannya.
