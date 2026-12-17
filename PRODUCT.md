# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Bimo, pemilik StudyKids (bukan programmer). Membuka dashboard lokal di laptop hampir setiap hari untuk melihat progres, mencentang tes yang sudah dicoba, mencatat bug, ide, dan masukan pengguna, membaca dokumen proyek, dan menjalankan web app. Hanya Bimo yang memakai (dikonfirmasi).

## Product Purpose
Panel kendali lokal (`npm run dashboard`, http://localhost:4321) untuk proyek StudyKids, web app belajar SD kelas 1-6. Menampilkan peta progres mapel > fase > task, gerbang tes (apa yang menunggu Bimo), bug dan catatan, ide dan masukan, serta dokumen. Sukses: Bimo tahu dalam sekilas apa yang harus ia lakukan berikutnya.

## Capabilities and Constraints
- Empat tab: Peta Project (graf SVG bisa zoom/geser), Tes dan bug, Ide dan masukan, Dokumen. Tombol "Jalankan web app".
- Satu berkas `scripts/dashboard.html` tanpa dependensi, dilayani `scripts/dashboard.mjs`. Font Fredoka dan Nunito dilayani dari `/font/`.
- Teks dashboard Bahasa Indonesia. Fungsi, id, dan endpoint tidak boleh berubah.
- Cakupan redesign (dikonfirmasi): tampilan saja, susunan dan fitur tetap.
- Dipakai di laptop; layar kecil cukup tetap rapi.

## Product Principles
- Jawab "apa yang menunggu saya?" lebih dulu, sebelum angka progres.
- Bahasa sederhana untuk non-programmer.
- Status (selesai, sedang dikerjakan, belum) harus terbaca tanpa bergantung pada warna saja.
