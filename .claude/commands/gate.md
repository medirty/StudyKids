---
description: Reviewer memverifikasi fase N sesuai kriteria PRD. Contoh: /gate 1
argument-hint: [nomor fase]
model: sonnet
---
Verifikasi Fase $ARGUMENTS terhadap kriteria di docs/PRD.md §10 (gerbang kualitas) dan §11 (kriteria keluar fase).
Tanyakan graf dulu: `graphify query "fase $ARGUMENTS fitur dan kriteria keluar"`, dan tulis "📖 Sedang membaca graphify: <topik>". Teruskan aturan ini ke agent reviewer dan toy-tester.
Jalankan satu agent reviewer (Agent tool, model opus), hanya membaca, tidak mengubah file. Berikan nomor fase, PRD §10, §11, dan docs/FITUR.md.
Agent memeriksa: semua fitur fase itu `[x]` di FITUR.md, npm test lulus, npm run build bersih, npm run e2e lulus,
anggaran performa PRD §9 terpenuhi, dan tidak ada pekerjaan di luar fase.
Tambahkan satu kriteria: docs/TES-BIMO.md tidak boleh punya baris `[ ]`. Kalau ada, kriteria itu gagal dan dilaporkan sebagai "menunggu tes Bimo" beserta barisnya. Agent tidak boleh mencentang apa pun di file itu.
Tambahkan satu kriteria, tes regresi mainan: jalankan agent `toy-tester` (satu agent, sekali per fase) dengan target SEMUA mainan di SEMUA kelas fase ini. Fokus regresi: ronde Challenge selesai, tombol berfungsi, suara dipanggil benar, UI di 360/768/1280, tidak ada error console. Penilaian isi tetap milik Bimo. Tester juga wajib mengecek dua aturan variasi untuk tiap mainan dan kelas: (1) Explore mengajarkan semua jenis soal Challenge, (2) Explore tiap kelas tidak sama dengan kelas lain di mainan yang sama; bandingkan juga hasilnya dengan matriks docs/VARIASI.md dan laporkan kalau matriks tidak cocok dengan kode. Masalah teknis yang ditemukan dilaporkan sebagai kriteria gagal beserta mainan dan kelasnya; jangan diperbaiki di /gate. Temuan isi ditulis tester ke docs/TES-BIMO.md (Catatan Bimo, awalan "(tester)").
Tambahkan satu kriteria: keseragaman gaya, UI, UX, tulisan, animasi, dan variasi (butir 9 `toy-tester`, dikerjakan dalam tes regresi yang sama). Berlaku di setiap gate. Targetnya lebih luas dari tes regresi: semua mainan yang sudah jadi, dari fase ini DAN fase-fase sebelumnya (termasuk Math), semua mapel, kelas yang ditunda dilewati, ditambah halaman depan dan menu. Sebutkan setiap temuannya di laporan gate sebagai "menunggu keputusan Bimo"; kriteria ini tidak ditandai lulus selama Bimo belum memutuskan temuannya.
Tambahkan satu kriteria, soal berulang: jalankan `npm run cek-soal` dan nilai hanya baris mapel dan kelas fase ini (kelas yang ditunda dilewati). Baris KEMBAR adalah kriteria gagal. Baris SERING ULANG dilaporkan sebagai "menunggu keputusan Bimo"; kriteria ini tidak ditandai lulus selama Bimo belum memutuskannya. Jangan diperbaiki di /gate.
Tambahkan satu kriteria, tanpa "Start again" (PRD §8): tidak boleh ada tombol "Start again" atau reset di Explore maupun Challenge mainan mana pun, termasuk yang digambar di dalam adegan (cari "Start again" di src/toys). Tiap temuan adalah kriteria gagal; sebutkan mainan, kelas, dan apakah anak masih bisa membetulkan jawabannya tanpa tombol itu.
Laporkan daftar centang lulus atau gagal per kriteria, apa adanya. Bagian HP dan iPad dicek manual oleh saya, tandai sebagai "menunggu Bimo".
Jangan memberi tag atau lanjut ke fase berikutnya; itu tugas /phase setelah saya setuju.
