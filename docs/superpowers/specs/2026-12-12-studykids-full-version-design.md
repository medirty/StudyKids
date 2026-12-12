# StudyKids Full Version: Desain

Tanggal: 2026-12-12 · Pemilik: Bimo · Status: draft untuk disetujui
Induk: `2026-11-18-kids-study-app-design.md` dan `2026-11-19-math-grades-1-6-design.md`. Dokumen ini menggantikan bagian "bukan sasaran" di spec induk (tanpa akun, tanpa server, tanpa simpan progres, tanpa rilis publik). Kontrak mainan (`Toy`), mesin ronde, kit UI, dan aturan "tidak membocorkan jawaban" tetap berlaku.

## 1. Tujuan dan alasan

Prototipe StudyKids (22 mainan Math, English, Science, offline, tanpa akun) sudah terbukti bagus untuk dua anak Bimo. Bimo ingin mengembangkannya menjadi **produk berbayar untuk umum**: web app belajar SD kelas 1 sampai 6, terinspirasi Cambridge Primary, berbahasa Inggris penuh, dengan demo gratis dan langganan bulanan.

Sukses berarti: orang tua di Indonesia bisa mencoba demo tanpa daftar, mendaftar, membayar lewat Midtrans, dan anaknya bisa belajar di gadget mana pun dengan progres yang ikut. Bimo bisa melihat penjualan dan kritik di admin, dan promosi dibantu AI agent yang hanya meminta persetujuannya.

## 2. Sasaran, bukan sasaran, anti-sasaran

**Sasaran**
- 8 mapel Cambridge: Math, English, Science, Global Perspectives, Wellbeing, Art & Design, Music, Computing. Per kelas per mapel ada 4 materi belajar.
- Demo gratis selamanya. Awalnya 3 mapel: Math, Global Perspectives, Art & Design. Bimo bisa mengunci atau membuka mapel mana pun untuk demo lewat admin. Langganan membuka semua mapel.
- Satu akun orang tua untuk maksimal 4 anak. Data anak hanya **nama (boleh nama panggilan) dan kelas**. Progres tersimpan otomatis dan bisa dilanjutkan di gadget lain.
- Laporan per anak: apa yang sudah kuat dan apa yang perlu ditingkatkan.
- Soal selalu bervariasi, penjelasan lembut kenapa salah, baca nyaring dengan suara perangkat.
- Admin web: ringkasan penjualan, transaksi, kritik dan saran, analytics dasar, dan halaman Marketing. Angka keuangan cocok dengan Midtrans.
- AI agent marketing: menyiapkan jadwal, tulisan, dan gambar promosi 2-3 hari seminggu (hari diatur di admin), lalu Bimo menyetujui lewat notifikasi.
- Ringan dan cepat, nyaman di HP sampai laptop.
- Tampilan dipercantik **sedikit, tidak ekstrim**: gaya prototipe dipertahankan, dirapikan dan diperhalus (spasi, warna, tipografi, animasi ringan). Bukan desain ulang.

**Bukan sasaran**
- Suara AI atau TTS khusus (dibuang Bimo). Cukup suara bawaan perangkat.
- Bahasa Indonesia. Seluruh aplikasi (tampilan, soal, penjelasan, email) berbahasa Inggris. Tidak perlu kamus terjemahan.
- Aplikasi native di App Store atau Play Store.
- Mode offline untuk konten (aplikasi wajib online, diputuskan Bimo).
- Tagihan otomatis (auto-debit). Perpanjangan manual.
- Dashboard admin yang rumit. Hanya data penting.
- Forum, chat, atau interaksi antar anak.

**Anti-sasaran** (gagal walau secara teknis jalan)
- Konten berbayar bisa diambil gratis lewat alat pengembang browser.
- Angka penjualan di admin berbeda dengan Midtrans.
- Lebih dari 100 orang mendapat harga early bird karena pembayaran bersamaan.
- Data anak tersimpan lebih lama dari aturan, atau bocor.
- Demo terasa seperti iklan yang menghalangi anak bermain.
- Anak kecil menemui kata "Salah!" yang keras, atau layar yang penuh tulisan.
- Menyalin soal atau gambar resmi Cambridge. Hanya tujuan belajar dari framework publik yang boleh dipakai.

## 3. Batasan

- **Hosting:** cPanel shared hosting Indonesia (IDwebhost atau Hostinger). Dipilih Bimo **setelah demo siap**, jadi seluruh kode harus netral terhadap hosting.
- **Biaya:** serendah mungkin. Biaya berulang yang diizinkan: hosting, domain, biaya Midtrans per transaksi, dan pemakaian API AI untuk agent marketing (dengan batas bulanan yang diatur di admin).
- **Pengembangan:** lokal dulu. GitHub Pages boleh dipakai untuk menguji tampilan saja (tanpa PHP).
- **Platform:** web app (Chrome/Edge Windows, Chrome Android, Safari iPad/iPhone), dari layar sekitar 360px sampai laptop.
- **Pengguna:** anak SD dan orang tua. Bimo tidak memprogram dan dibantu Claude Code untuk semua pemasangan.
- **Kuota Claude:** langganan Pro dengan batas pemakaian. PRD harus memuat aturan pemakaian model (Opus vs Sonnet) dan hemat token.
- **Hukum:** data anak dan pembayaran. Perlu mengikuti UU PDP (persetujuan orang tua, pembatasan penyimpanan, hak hapus). Perlu dicek sebelum rilis.

## 4. Pendekatan yang dipertimbangkan

| | Pendekatan | Trade-off | Keputusan |
|---|---|---|---|
| **A** | Prototipe tetap dipakai, ditambah backend **PHP 8 + MySQL** | Cocok untuk hosting cPanel mana pun, biaya paling kecil, data di Indonesia, prototipe tidak dibuang. Backend ditulis dan dites sendiri. | **Dipilih Bimo** |
| B | Layanan siap pakai (Supabase atau Firebase) | Kode lebih sedikit, tapi data di luar negeri, batas paket gratis bisa menaikkan biaya, bertentangan dengan rencana hosting Indonesia. | Ditolak |
| C | Backend Node.js di hosting | Satu bahasa, tapi dukungan Node.js berbeda tiap paket dan hosting belum dipilih. | Ditolak |

## 5. Arsitektur (keputusan saya, kecuali ditandai Bimo)

```
Browser (Vite + TypeScript, aplikasi yang sudah ada)
   |  JSON lewat HTTPS
PHP API  ---- MySQL (database bawaan hosting)
   |
   +-- Midtrans (Snap untuk bayar, webhook untuk konfirmasi)
   +-- Email (SMTP hosting) dan cron job (pengingat, hapus akun)
```

- **Frontend:** tetap Vite + TypeScript + Tailwind tanpa framework baru. Ditambah: halaman depan, pop up login, pilih anak, pengaturan, laporan, halaman langganan, pergantian bahasa.
- **Konten per mapel dipecah menjadi paket terpisah** (lazy-load) dan semuanya disimpan di folder yang tidak bisa dibuka langsung. PHP mengirim paket sebuah mapel kalau mapel itu **sedang dibuka untuk demo** (pengaturan di admin, awalnya Math, GP, Art) atau akun punya langganan aktif. Dengan begitu kunci dan buka mapel demo cukup satu saklar di admin, dan konten berbayar tidak bisa diambil gratis. Paket diberi cache di browser agar tetap cepat.
- **Akun:** orang tua mendaftar dengan email dan kata sandi (kata sandi di-hash, sesi lewat cookie aman). Anak tidak punya kata sandi sendiri: setelah orang tua masuk, anak dipilih dari profil (hanya nama dan kelas, tanpa avatar atau data lain). Pembelian dan pengaturan dilindungi "gerbang orang tua" sederhana.
- **Tanpa akun (demo):** semua berjalan di memori browser, tanpa menyimpan apa pun. Pop up login hanya ajakan.
- **Progres:** disimpan otomatis ke server setiap ronde selesai. Yang disimpan adalah hasil ringkas per ronde (mainan, kelas, jumlah benar dan salah, kode tujuan belajar), bukan setiap klik. Laporan kekuatan dan hal yang perlu ditingkatkan dihitung dari data itu dengan aturan sederhana, tanpa AI, agar murah.
- **Langganan:** 1 bulan = masa aktif bertambah satu bulan dari tanggal yang lebih akhir antara sekarang dan masa aktif saat ini. Pengingat email (dan mungkin WhatsApp) sebelum habis, dikirim cron. Saat habis, akun kembali ke mode demo, data tetap.
- **Harga:** Rp49.900 per bulan untuk 100 pembeli pertama, Rp99.900 untuk berikutnya. Penentuan dilakukan di server dalam satu transaksi database yang mengunci penghitung, dihitung dari pembayaran pertama yang berhasil (konfirmasi webhook), bukan dari klik bayar. Early bird yang berhenti kurang dari 3 bulan tetap Rp49.900, lebih dari 3 bulan menjadi Rp99.900.
- **Midtrans:** Snap untuk pembayaran, webhook dengan verifikasi tanda tangan, dan proses yang aman dijalankan ulang (idempoten per order). Uji di sandbox lebih dulu. Metode bayar mengikuti yang tersedia di akun Midtrans Bimo.
- **Admin:** halaman terpisah dengan peran admin. Isi: saklar kunci/buka mapel untuk demo, ringkasan (pengguna, langganan aktif, pendapatan), daftar transaksi yang dicocokkan dengan data Midtrans untuk menandai selisih, kotak masuk kritik dan saran, dan analytics dasar dari tabel kejadian sendiri (tanpa pelacak pihak ketiga, agar ringan dan menjaga privasi anak).
- **Retensi:** cron harian. Akun tanpa login dan tanpa langganan 12 bulan: kirim email peringatan 30 hari sebelumnya dengan tombol "Pertahankan akun", lalu hapus data anak dan akun. Catatan transaksi disimpan tanpa data anak. Orang tua bisa menghapus akun sendiri.
- **Bahasa:** hanya Inggris. Tidak ada sistem terjemahan. Teks tetap dipisah dari logika agar mudah dirawat.
- **PWA:** tetap bisa dipasang di layar utama, tetapi tidak lagi mengklaim offline. Service worker hanya menyimpan kerangka aplikasi.
- **AI agent marketing (pilihan saya, setelah usul Bimo memakai API berbayar):** berjalan di backend PHP lewat cron harian. Setiap hari cron memeriksa apakah hari itu termasuk hari jalan yang diatur di admin (2-3 hari seminggu). Jika ya, agent memanggil API AI untuk menyusun jadwal dan teks, lalu membuat gambar dengan templat (teks dan elemen merek di atas latar, memakai GD atau Imagick di PHP, karena model bahasa tidak membuat gambar). Hasilnya masuk sebagai draf. Bimo menerima notifikasi email berisi tautan ke halaman Marketing di admin untuk menyetujui atau menolak. Tidak ada yang diposting tanpa persetujuan.
  - Pemanggil API dibuat satu lapisan yang bisa diganti (penyedia, model, dan kunci di file config di luar folder publik). Awalnya Claude.
  - Admin mengatur hari jalan, batas biaya bulanan (agent berhenti jika batas tercapai), dan melihat biaya per proses.
  - Posting otomatis ke Instagram, Facebook, dan TikTok bergantung pada persetujuan API masing-masing platform. Jika belum ada, Bimo menyalin dan mengunggah dari draf yang sudah disiapkan.
  - Teks promosi untuk pasar Indonesia mengikuti arahan Bimo. Dasar saya: hanya aplikasi yang berbahasa Inggris penuh, bukan postingnya.

## 6. Tahapan dan aturan lanjut

Urutan (disepakati Bimo): **1)** Math kelas 1-6, **2)** Global Perspectives dan Art & Design (demo lengkap), **3)** akun, progres, laporan anak, **4)** Midtrans dan langganan, **5)** 5 mapel sisanya, **6)** admin dan AI agent marketing.

- Sebelum tahap 1: PRD, FITUR.md, CLAUDE.md, file prompt, mockup dan logo, dan penyiapan lingkungan.
- Tidak boleh lanjut ke tahap berikutnya sebelum tahap sekarang: semua tes lulus, build bersih, dicek di HP dan iPad, dan disetujui Bimo.
- Tahap 1 mengikuti spec Math yang sudah disetujui (`2026-11-19-math-grades-1-6-design.md`).
- Aturan perubahan di tengah jalan (PRD berubah, fitur baru, repo baru, cara kembali ke versi lama di GitHub) ditulis di PRD.

## 7. Keputusan yang sudah diambil Bimo
Dasar kode dipertahankan; mapel demo bisa dikunci/dibuka dari admin; data anak hanya nama dan kelas; tampilan dipercantik sedikit, tidak ekstrim; wajib online; full English tanpa Bahasa Indonesia; satu materi = satu mainan, maksimal 4 per kelas per mapel (kualitas mainan setara prototipe); agent marketing pakai API berbayar 2-3 hari seminggu, diatur di admin; hosting diputuskan setelah demo siap (IDwebhost atau Hostinger); harga dan aturan early bird; satu akun maksimal 4 anak; demo tanpa akun dan tanpa simpan progres; progres tersimpan otomatis setelah login; perpanjangan manual dengan pengingat; akun kembali ke mode demo saat langganan berakhir; hapus akun setelah 12 bulan tidak aktif; tanpa suara AI; urutan tahap di atas.

## 7b. Keputusan saya setelah pemeriksaan builder (bisa dikoreksi Bimo)
- **Pemisahan konten:** mesin dan UI mainan tetap publik. Yang dikunci server hanya data soal, penjelasan, dan aset khusus mapel berbayar. Kontrak `Toy` dipisah menjadi "mesin" dan "data konten" mulai tahap 1.
- **Gerbang orang tua:** soal hitung sederhana yang sulit untuk anak kelas 1-2, dipakai untuk pembelian dan pengaturan akun. Berpindah antar anak tidak butuh gerbang.
- **Perangkat:** tidak ada batas jumlah perangkat atau sesi di v1. Dicatat untuk ditinjau kalau terlihat ada berbagi akun.
- **Pembayaran:** satu pembayaran = satu bulan. Tidak ada bayar beberapa bulan di muka di v1. Itu menyederhanakan aturan early bird: yang dihitung adalah akun unik pada pembayaran pertamanya.
- **Persetujuan data anak:** kotak persetujuan orang tua saat mendaftar, ditambah fitur ekspor dan hapus data. Hapus akun menghapus tautan transaksi ke pengguna (transaksi menjadi anonim). Isi kebijakan privasi perlu ditinjau sebelum rilis.
- **Lingkungan lokal:** Windows, PHP 8 dan MySQL/MariaDB lokal (Claude yang memasang dan memandu). Versi disesuaikan dengan hosting setelah dipilih.

## 8. Dibiarkan untuk builder atau masih terbuka
- Penyedia WhatsApp (opsional, "mungkin"), email pengirim, dan nama domain.
- Pendaftaran Midtrans dan metode bayar yang diaktifkan.
- Desain karakter pendamping, logo, dan halaman depan (lewat mockup).
- Alat pengembangan lokal untuk PHP dan MySQL (dipasang Claude).
- Cara menjalankan cron dan email di hosting yang nanti dipilih.
- Penulisan konten 5 mapel baru dan jumlah mainan per mapel.
