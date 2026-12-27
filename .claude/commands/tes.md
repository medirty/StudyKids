---
description: Uji mainan yang sedang menunggu Bimo (docs/TES-BIMO.md), tanpa semua mainan. Contoh: /tes atau /tes Graph Builder kelas 2
model: sonnet
---
Tanyakan graf dulu: `graphify query "<mainan yang diuji>"`, dan tulis "📖 Sedang membaca graphify: <topik>". Teruskan aturan ini ke agent.
Jalankan agent `toy-tester` (satu agent saja). Target: $ARGUMENTS. Kalau kosong, pakai baris `[ ]` dan "Perbaikan Claude, menunggu dicoba Bimo" di docs/TES-BIMO.md, atau task yang baru dikerjakan di sesi ini. Jangan menguji mainan di luar itu.
Teruskan ke agent: target, dan aturan bahwa Explore harus mengajarkan apa yang ditanyakan Challenge serta Explore tiap kelas tidak boleh sama. Minta ia juga mengecek suara (speech dan sfx dipanggil dengan teks dan waktu yang benar) dan setiap tombol yang diketuk (label, hasil, dan keadaan sesuai konteks soal).
Setelah agent selesai, ringkas laporannya dalam maksimal 5 baris. Jangan mencentang apa pun: hanya Bimo yang menyetujui.
