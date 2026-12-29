# Daftar Fitur StudyKids

Baca: satu baris = satu fitur. `[x]` = sudah selesai, `[ ]` = belum.
Fitur baru? Tulis di bagian paling bawah ("Tambahan"). Claude akan membacanya. Rincian ada di `docs/PRD.md` §4.


## Fase 1: Math kelas 1-3

- [x] F-1.1 22 mainan prototipe (Math, English, Science)
- [x] F-1.2 Baca nyaring dengan suara bawaan perangkat
- [x] F-1.3 Confetti dan efek suara perayaan
- [x] F-1.4 PWA bisa dipasang di layar utama, tanpa klaim offline
- [x] F-1.5 Kontrak Toy dipisah menjadi mesin (publik) dan data konten (bisa dikunci server)
- [x] F-1.6 Math kelas 1-3 mencakup semua tujuan belajar Cambridge 0096, tanpa batas jumlah mainan per kelas
- [x] F-1.7 Soal selalu bervariasi (dibuat dari generator dengan seed)
- [x] F-1.8 Penjelasan lembut saat jawaban salah, tanpa membocorkan jawaban
- [x] F-1.9 Pemilih kelas 1-3 (kelas 4-6 disembunyikan, lihat F-1.14)
- [x] F-1.10 Poles tampilan ringan (spasi, warna, tipografi, animasi), bukan desain ulang
- [x] F-1.11 Responsif dari 360px sampai laptop, dicek di HP dan iPad
- [x] F-1.12 Layar kecil: pilihan tidak membuat anak scroll terlalu jauh; layar sedang ke atas: pilihan dibagi dua kolom (kiri dan kanan)
- [x] F-1.13 Pilihan anak selalu terlihat jelas (highlight), misalnya kata A dan kata B yang dipilih di mainan gabung kata
- [x] F-1.14 Kelas 4-6 disembunyikan lewat satu pengaturan (bukan dihapus), bisa dibuka lagi kalau permintaan tinggi
- [x] F-1.15 Penjelasan visual singkat (animasi, cerita, infographic, atau gambar, dengan suara) di Explore dan saat jawaban salah di Challenge. Explore membantu anak paham, tidak membocorkan Challenge. Berlaku di semua mapel dan kelas; Math kelas 1-3 di Fase 1, mapel lain ikut fasenya. Kartu "Good to know" dan tombol "Show me" di Explore dihapus dari semua mapel dan kelas (Bimo 2026-12-15). Disetujui Bimo

## Fase 2: Global Perspectives dan Art & Design (demo lengkap)

- [x] F-2.1 Global Perspectives kelas 1-3 mencakup semua tujuan belajar Cambridge Primary, tanpa batas jumlah mainan per kelas
- [x] F-2.2 Art & Design kelas 1-3 mencakup semua tujuan belajar Cambridge Primary, tanpa batas jumlah mainan per kelas
- [x] F-2.3 Halaman depan (homepage)
- [x] F-2.4 Pemilih mapel dengan penanda terbuka atau terkunci untuk demo
- [x] F-2.5 Karakter pendamping anak
- [x] F-2.6 Logo StudyKids terpasang di aplikasi

## Fase 3: Akun, progres, laporan

- [ ] F-3.1 Backend PHP 8 dan MySQL berjalan lokal dan siap dipindah ke hosting
- [ ] F-3.2 Daftar dan masuk orang tua (email, kata sandi di-hash, sesi cookie aman)
- [ ] F-3.3 Pop up login dan daftar (bukan halaman terpisah)
- [ ] F-3.4 Kotak persetujuan orang tua saat mendaftar
- [ ] F-3.5 Gerbang orang tua (soal hitung sederhana)
- [ ] F-3.6 Profil anak: nama dan kelas, maksimal 4 per akun
- [ ] F-3.7 Pilih anak setelah orang tua masuk
- [ ] F-3.8 Progres tersimpan otomatis setelah tiap ronde
- [ ] F-3.9 Lanjut belajar di gadget lain
- [ ] F-3.10 Laporan per anak: kuat dan perlu ditingkatkan, aturan sederhana tanpa AI
- [ ] F-3.11 Paket konten per mapel dikirim server hanya untuk mapel yang terbuka untuk demo atau akun yang berlangganan
- [ ] F-3.12 Ekspor data dan hapus data anak
- [ ] F-3.13 Hapus akun sendiri (transaksi menjadi anonim)
- [ ] F-3.14 Hapus akun otomatis setelah 12 bulan tidak aktif, dengan email peringatan 30 hari sebelumnya dan tombol "Pertahankan akun"
- [ ] F-3.15 Formulir kritik dan saran
- [ ] F-3.16 Pencatatan kejadian dasar untuk analytics (tabel sendiri, tanpa pelacak pihak ketiga)
- [ ] F-3.17 Tombol "Notify me for Grade 4+" untuk mengukur permintaan (email dengan persetujuan, jumlah terlihat di admin)

## Fase 4: Midtrans dan langganan

- [ ] F-4.1 Halaman langganan
- [ ] F-4.2 Pembayaran lewat Midtrans Snap
- [ ] F-4.3 Webhook dengan verifikasi tanda tangan, aman dijalankan ulang (idempoten per order)
- [ ] F-4.4 Penentuan harga early bird di server dalam satu transaksi database dengan penghitung terkunci
- [ ] F-4.5 Aturan early bird putus kurang dari atau lebih dari 3 bulan
- [ ] F-4.6 Perpanjangan masa aktif satu bulan per pembayaran
- [ ] F-4.7 Pengingat email sebelum langganan habis (cron)
- [ ] F-4.8 Langganan habis: akun kembali ke mode demo, data tetap, mapel berbayar terkunci
- [ ] F-4.9 Uji pembayaran di sandbox Midtrans
- [ ] F-4.10 Harga normal dan harga early bird disimpan di pengaturan, server yang membacanya saat membuat transaksi
- [ ] F-4.11 Promo diskon dengan kode, kuota, dan masa berlaku, kuota dihitung di server dalam satu transaksi database
- [ ] F-4.12 Harga baru punya tanggal berlaku, sebelum tanggal itu harga lama dipakai untuk semua orang
- [ ] F-4.13 Suara narasi dari Piper (tambahan Bimo 2026-12-16): PHP mengirim teks ke server Piper lewat HTTP, hasil audio disimpan (cache) dan dikirim ke browser. Suara browser tetap jadi cadangan. Suara pilihan `en_US-joe-medium` (CC0), cadangan `en_GB-northern_english_male-medium` (CC BY-SA 4.0, perlu atribusi). Syarat: backend PHP dan hosting sudah ada, lisensi suara ditinjau, endpoint dibatasi. Rincian di `docs/Repo_Pilihan.md` bagian F (disetujui Bimo 2026-12-16)

## Fase 5: Lima mapel sisanya

- [ ] F-5.1 English kelas 1-3 mencakup semua tujuan belajar Cambridge Primary, tanpa batas jumlah mainan per kelas
- [ ] F-5.2 Science kelas 1-3 mencakup semua tujuan belajar Cambridge Primary, tanpa batas jumlah mainan per kelas
- [ ] F-5.3 Wellbeing kelas 1-3 mencakup semua tujuan belajar Cambridge Primary, tanpa batas jumlah mainan per kelas
- [ ] F-5.4 Music kelas 1-3 mencakup semua tujuan belajar Cambridge Primary, tanpa batas jumlah mainan per kelas
- [ ] F-5.5 Computing kelas 1-3 mencakup semua tujuan belajar Cambridge Primary, tanpa batas jumlah mainan per kelas

## Fase 6: Admin dan AI agent marketing

- [ ] F-6.1 Login admin dengan peran admin, halaman terpisah
- [ ] F-6.2 Saklar kunci dan buka mapel untuk demo
- [ ] F-6.3 Ringkasan: pengguna, langganan aktif, pendapatan
- [ ] F-6.4 Daftar transaksi dicocokkan dengan data Midtrans, selisih ditandai
- [ ] F-6.5 Kotak masuk kritik dan saran
- [ ] F-6.6 Analytics dasar dari tabel kejadian
- [ ] F-6.7 Halaman Marketing: draf, setujui, tolak
- [ ] F-6.8 Agent berjalan lewat cron pada hari yang diatur di admin (2-3 hari seminggu)
- [ ] F-6.9 Agent menyusun jadwal dan teks lewat API AI, gambar dibuat dari templat (GD atau Imagick)
- [ ] F-6.10 Notifikasi email berisi tautan ke halaman Marketing
- [ ] F-6.11 Pemanggil API AI satu lapisan yang bisa diganti (awalnya Claude), kunci di config di luar folder publik
- [ ] F-6.12 Batas biaya bulanan agent dan tampilan biaya per proses di admin
- [ ] F-6.13 Admin mengubah harga normal dan harga early bird, dengan tanggal berlaku dan riwayat perubahan
- [ ] F-6.14 Admin membuat dan mengatur promo (besar diskon, kuota, tanggal, kode)
- [ ] F-6.15 Email pemberitahuan kenaikan harga ke pelanggan aktif sebulan sebelum berlaku (WhatsApp menyusul setelah penyedianya dipilih)

## Tambahan (tulis di sini)

- [x] T-1 (Fase 1, Bimo 2026-12-15, menggantikan keputusan "hapus Show me saja") Hapus kartu "Good to know" (tulisan dan animasi Show me di dalamnya) dari Explore semua mainan Math. Berlaku juga untuk semua mapel dan kelas berikutnya: tidak ada kartu Good to know. Animasi penjelasan saat jawaban salah di Challenge tetap ada.
- [x] T-2 (Fase 2, Bimo 2026-12-17, dari masukan pengguna: kelas 1 belum bisa membaca) Soal kelas 1 berbasis visual. (A) Soal kelas 1 yang baru memakai gambar/emoji, teks minimal; mainan lama diperiksa per mainan. (B) Tokoh Hoho si burung hantu, animasi SVG/CSS (menggantikan stickman, Bimo 2026-12-25), sebagai pemandu di Explore kelas 1 dan petunjuk saat jawaban salah di Challenge. Tokoh ini sebaiknya disatukan dengan F-2.5 Karakter. Mockup tokoh disetujui Bimo 2026-12-25. Tombol "bacakan soal" tidak dipilih (Bimo: A dan B dulu). Video ditunda.
- [x] T-3 (Fase 2, Bimo 2026-12-26) Animasi menarik di setiap Explore dan Challenge, visual dulu baru teks (PRD §8). Acuan rasa: Khan Academy Kids, dengan tokoh dan gambar buatan sendiri. Contoh dulu: Measure It kelas 1-3; setelah disetujui, satu mainan per satu untuk Math, Global Perspectives, dan Art kelas 1-3. Gaya default: buku pop-up kertas buatan sendiri; materi lama ikut diubah jadi adegan (Bimo 2026-12-26)
- [ ] T-4 (Fase 2, Bimo 2026-12-26) Mode main: permainan mengisi seluruh layar begitu mainan dibuka, latar adegan sampai ke tepi; di HP Android dan tablet bilah alamat browser ikut disembunyikan (Bimo 2026-12-28, menggantikan "bukan layar penuh browser"; iPhone tidak mendukung). Header StudyKids disembunyikan, header mainan jadi satu baris tipis, tombol keluar jelas, soal dan 🔊 tetap terlihat. Nyaman di HP, iPad, dan laptop, tegak maupun miring, tanpa menggulir di Explore dan Challenge; kalau ada permainan yang tidak muat, dilaporkan ke Bimo. Putar alat di tengah soal, jawaban tidak hilang. Contoh dulu: Measure It kelas 1; setelah disetujui, mainan lain satu per satu
- [x] T-5 (Fase 2, Bimo 2026-12-26) Default semua permainan: tombol reset kecil di kiri atas setiap Explore, dan tanda pilihan mengikuti bentuk benda. Diubah Bimo 2026-12-29: tombol reset dihapus dari Explore dan Challenge; "↻ Again" hanya muncul di permainan yang sudah tamat (PRD §8)
