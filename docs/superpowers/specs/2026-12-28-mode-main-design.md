# Mode main (T-4)

Tujuan: anak fokus ke permainan; permainan mengisi layar di dalam aplikasi tanpa menggulir di Explore dan Challenge.

## Pendekatan
- **A. Otomatis (dipilih Bimo 2026-12-28):** membuka mainan langsung masuk mode main; ✕ kembali ke daftar mainan.
- B. Lewat tombol "⛶ Play": tampilan lama tetap ada, tetapi menambah tombol yang harus ditemukan anak.

## Rancangan
Lihat mockup `../mockups/phase2-mode-main.html` (Measure It kelas 1, menunggu disetujui). Contoh dulu, mainan lain menyusul satu per satu.

- Adegan disusun ulang mengikuti bentuk layar, benda besar dan gambarnya jadi tombol (Bimo 2026-12-28). Dicoba dulu di "Heavy"; kalau disetujui, adegan lain menyusul satu per satu.
- Latar adegan (langit, bukit, tanah) terbentang sampai tepi layar; benda tetap di kotak 4:3 sehingga tidak terpotong; tombol mengambang di atas latar.
- Sentuhan pertama di HP/tablet menyembunyikan bilah alamat browser (Fullscreen API); ✕ mengembalikannya. iPhone tidak mendukung.
- Hasil akhir wajib bersuara seperti sekarang (Bimo 2026-12-28; mockup boleh tanpa suara). Usulan yang belum diputuskan: tombol 🔊 kecil di baris atas, karena tombol suara di header ikut tersembunyi.
- Header StudyKids hilang. Satu baris tipis: ✕, judul, nomor soal, Explore/Challenge (ikon saja di layar sempit).
- Gambar selalu 4:3 sebesar mungkin; layar miring: gambar di kiri, kendali di kanan.
- Putar alat hanya mengubah tata letak (CSS), jadi jawaban tidak hilang.
- Baris Hoho "Try it!" (kelas 1) disembunyikan; Hoho tetap ada di dalam gambar.
- Halaman hasil ronde boleh digulir.
