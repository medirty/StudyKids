---
description: Selesaikan fase N dan siapkan fase berikutnya. Contoh: /phase 1
argument-hint: [nomor fase yang baru selesai]
---
Fase $ARGUMENTS sudah selesai dan saya setujui. Baca CLAUDE.md dan docs/PRD.md §10, §11.
Pakai Sonnet (Opus hanya jika PRD §12 mewajibkan).
1. Periksa gerbang fase: tes lulus, build bersih, dicek di HP dan iPad. Laporkan.
2. Jika lulus, beri tag git phase-$ARGUMENTS-done (jika belum ada), lalu buat rencana untuk fase berikutnya.
   Di rencana itu, usulkan agent dan skill khusus StudyKids yang dibutuhkan fase berikutnya (contoh: Fase 4 pembayaran Midtrans, Fase 6 agent marketing). Tanya saya dulu sebelum membuatnya.
3. Ingatkan saya menjalankan /clear sebelum mulai mengerjakannya.
