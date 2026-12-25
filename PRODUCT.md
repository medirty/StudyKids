# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Bimo, pemilik StudyKids (bukan programmer). Membuka dashboard lokal di laptop hampir setiap hari untuk melihat progres, mencentang tes yang sudah dicoba, mencatat bug, ide, dan masukan pengguna, membaca dokumen proyek, dan menjalankan web app. Hanya Bimo yang memakai (dikonfirmasi).

## Product Purpose
Panel kendali lokal (`npm run dashboard`, http://localhost:4321) untuk proyek StudyKids, web app belajar SD kelas 1-6. Menampilkan satu peta bubble (StudyKids, lalu Backend dan Progres fase > task > sub-task), gerbang tes (apa yang menunggu Bimo), bug dan catatan, ide dan masukan, serta dokumen. Sukses: Bimo tahu dalam sekilas apa yang harus ia lakukan berikutnya.

## Capabilities and Constraints
- Halaman utama peta bubble (SVG: zoom, geser, cubit dua jari) tanpa bar menu. Tes dan bug, Masukan, dan Dokumen dibuka sebagai panel di atas peta lewat bubble kecil kiri bawah. Bubble kanan: jalankan web app dan salin perintah.
- Warna mengikuti aplikasi: krem, pasir, coral, ocean, mint, amber, violet; teks gelap.
- Satu berkas `scripts/dashboard.html` tanpa dependensi, dilayani `scripts/dashboard.mjs`. Font Fredoka dan Nunito dilayani dari `/font/`.
- Teks dashboard Bahasa Indonesia. Fungsi, id, dan endpoint tidak boleh berubah.
- Rancangan halaman utama: `docs/superpowers/specs/2026-12-25-dashboard-halaman-utama-design.md`. Fungsi lama tetap ada.
- Responsif dari 360px sampai laptop.

## Product Principles
- Jawab "apa yang menunggu saya?" lebih dulu, sebelum angka progres.
- Bahasa sederhana untuk non-programmer.
- Status (selesai, sedang dikerjakan, belum) harus terbaca tanpa bergantung pada warna saja.
