---
description: Reviewer memverifikasi fase N sesuai kriteria PRD. Contoh: /gate 1
argument-hint: [nomor fase]
model: sonnet
---
Verifikasi Fase $ARGUMENTS terhadap kriteria di docs/PRD.md §10 (gerbang kualitas) dan §11 (kriteria keluar fase).
Jalankan satu agent reviewer (Agent tool, model opus), hanya membaca, tidak mengubah file. Berikan nomor fase, PRD §10, §11, dan docs/FITUR.md.
Agent memeriksa: semua fitur fase itu `[x]` di FITUR.md, npm test lulus, npm run build bersih, npm run e2e lulus,
anggaran performa PRD §9 terpenuhi, dan tidak ada pekerjaan di luar fase.
Tambahkan satu kriteria: docs/TES-BIMO.md tidak boleh punya baris `[ ]`. Kalau ada, kriteria itu gagal dan dilaporkan sebagai "menunggu tes Bimo" beserta barisnya. Agent tidak boleh mencentang apa pun di file itu.
Tambahkan satu kriteria, tes regresi mainan: jalankan agent `toy-tester` (satu agent, sekali per fase) dengan target SEMUA mainan di SEMUA kelas fase ini. Fokus regresi: ronde Challenge selesai, tombol berfungsi, suara dipanggil benar, UI di 360/768/1280, tidak ada error console. Penilaian isi tetap milik Bimo. Masalah teknis yang ditemukan dilaporkan sebagai kriteria gagal beserta mainan dan kelasnya; jangan diperbaiki di /gate. Temuan isi ditulis tester ke docs/TES-BIMO.md (Catatan Bimo, awalan "(tester)").
Tambahkan kriteria TERAKHIR (dijalankan paling akhir, setelah semua kriteria lain), audit Good to know: untuk SEMUA mapel dan SEMUA kelas fase ini, baca kartu Good to know (Explore) dan bandingkan dengan soal Challenge (`generateQuestions`) mainan itu. Lulus hanya jika setiap mainan di setiap kelas: (1) menjelaskan konsep dengan jelas, cukup untuk menjawab semua jenis soal Challenge; (2) punya Show me berupa animasi; (3) punya suara (narasi/efek) yang dipanggil; (4) punya infographic atau visual penjelas; (5) punya cerita atau contoh bercerita; (6) TIDAK sama dengan Challenge: angka, benda, dan kalimat contoh berbeda dari yang dibuat generator, mengajarkan cara dan bukan hasil, dan Explore tiap kelas berbeda satu sama lain. Tulis hasilnya sebagai tabel mainan x kelas dengan kolom 6 butir itu, dan sebut mainan/kelas yang gagal beserta alasannya. Jangan memperbaiki di /gate; temuan masuk docs/TES-BIMO.md (Catatan Bimo, awalan "(gate)"). Acuan: skill studykids-good-to-know.
Laporkan daftar centang lulus atau gagal per kriteria, apa adanya. Bagian HP dan iPad dicek manual oleh saya, tandai sebagai "menunggu Bimo".
Jangan memberi tag atau lanjut ke fase berikutnya; itu tugas /phase setelah saya setuju.
