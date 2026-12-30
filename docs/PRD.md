# StudyKids PRD (Product Requirements Document)

Tanggal: 2026-12-13 · Pemilik: Bimo · Sumber: `docs/superpowers/specs/2026-12-12-studykids-full-version-design.md` (disebut "desain")
Dokumen ini adalah **sumber kebenaran**. Kalau dokumen lain berbeda, PRD yang menang. Bagian dirujuk sebagai "PRD §n".
Bahasa: penjelasan dalam Bahasa Indonesia. Kode, nama file, dan teks aplikasi dalam Bahasa Inggris.

## 1. Ringkasan dan tujuan

StudyKids adalah web app belajar untuk anak SD kelas 1 sampai 3 (kelas 4-6 ditunda sampai ada permintaan, lihat §4 F-1.14 dan F-3.17), terinspirasi Cambridge Primary. Seluruh aplikasi berbahasa Inggris. Ada demo gratis selamanya dan langganan bulanan berbayar.

Prototipe yang sudah ada: 22 mainan (Math, English, Science), tanpa akun, tanpa server. Gayanya dipertahankan dan dikembangkan.

Sukses berarti:
- Orang tua di Indonesia bisa mencoba demo tanpa daftar.
- Mereka bisa mendaftar dan membayar lewat Midtrans.
- Anak bisa belajar di gadget mana pun, dan progresnya ikut.
- Bimo bisa melihat penjualan dan kritik di admin.
- Promosi disiapkan AI agent, dan hanya jalan setelah Bimo menyetujui.

Ukuran lain: ringan dan cepat, nyaman dari layar 360px sampai laptop.

## 2. Bukan sasaran dan anti-sasaran

**Bukan sasaran**
- Suara AI atau TTS khusus. Cukup suara bawaan perangkat.
- Bahasa Indonesia di dalam aplikasi. Tidak ada sistem terjemahan.
- Aplikasi native di App Store atau Play Store.
- Mode offline untuk konten. Aplikasi wajib online.
- Tagihan otomatis (auto-debit). Perpanjangan manual.
- Dashboard admin yang rumit. Hanya data penting.
- Forum, chat, atau interaksi antar anak.

**Anti-sasaran** (dianggap gagal walau secara teknis jalan)
- Konten berbayar bisa diambil gratis lewat alat pengembang browser.
- Angka penjualan di admin berbeda dengan Midtrans.
- Lebih dari 100 orang mendapat harga early bird karena pembayaran bersamaan.
- Data anak tersimpan lebih lama dari aturan, atau bocor.
- Demo terasa seperti iklan yang menghalangi anak bermain.
- Anak kecil menemui kata "Salah!" yang keras, atau layar penuh tulisan.
- Menyalin soal atau gambar resmi Cambridge. Hanya tujuan belajar dari framework publik yang boleh dipakai.

## 3. Pengguna dan alur

**Pengunjung demo (tanpa akun)**
1. Membuka halaman depan, memilih kelas, memilih mapel yang terbuka untuk demo.
2. Bermain langsung. Semua ada di memori browser, tidak ada yang disimpan.
3. Pop up login atau daftar muncul sebagai ajakan menyimpan progres. Tidak menghalangi bermain.

**Orang tua**
1. Daftar dengan email dan kata sandi, mencentang persetujuan data anak.
2. Menambah anak (maksimal 4). Data anak hanya **nama (boleh nama panggilan) dan kelas**.
3. Membeli langganan lewat Midtrans, dilindungi gerbang orang tua.
4. Melihat laporan per anak: apa yang sudah kuat dan apa yang perlu ditingkatkan.
5. Menerima pengingat email sebelum langganan habis. Bisa mengekspor atau menghapus data dan akun kapan saja.

**Anak**
1. Tidak punya kata sandi. Setelah orang tua masuk, anak memilih profilnya.
2. Bermain mainan, dibantu karakter pendamping. Progres tersimpan otomatis setelah tiap ronde.
3. Berpindah antar anak tidak butuh gerbang orang tua.

**Admin (Bimo)**
1. Masuk ke halaman admin terpisah dengan peran admin.
2. Mengunci atau membuka mapel untuk demo, melihat ringkasan, transaksi, kritik dan saran, analytics dasar.
3. Mengatur dan menyetujui draf marketing dari halaman Marketing, lewat tautan di email notifikasi.

## 4. Fitur per fase

Id fitur (`F-fase.nomor`) dipakai oleh `docs/FITUR.md`. Satu id = satu baris di FITUR.md.
Status awal: fitur yang sudah ada di prototipe ditandai (ada).

**Fase 1: Math kelas 1-3**
- F-1.1 22 mainan prototipe (Math, English, Science) (ada)
- F-1.2 Baca nyaring dengan suara bawaan perangkat (ada)
- F-1.3 Confetti dan efek suara perayaan (ada)
- F-1.4 PWA bisa dipasang di layar utama, tanpa klaim offline (ada, klaim offline dihapus di fase ini)
- F-1.5 Kontrak Toy dipisah menjadi mesin (publik) dan data konten (bisa dikunci server)
- F-1.6 Math kelas 1-3 mencakup semua tujuan belajar Cambridge Primary Mathematics 0096, tanpa batas jumlah mainan per kelas, mengikuti `2026-11-19-math-grades-1-6-design.md` dan tabel cakupannya
- F-1.7 Soal selalu bervariasi (dibuat dari generator dengan seed)
- Aturan untuk semua mapel, kelas 1-3 (keputusan Bimo 2026-12-25): dalam satu mainan, Explore dan Challenge harus beda **jenis permainan** di tiap kelas, bukan hanya angka atau soalnya. Kalau mainan terlalu sederhana untuk itu, alasannya ditulis di `docs/VARIASI.md`. Matriks dan aturan lengkap ada di file itu.
- F-1.8 Penjelasan lembut saat jawaban salah, tanpa membocorkan jawaban
- F-1.9 Pemilih kelas 1-3 (kelas 4-6 disembunyikan, lihat F-1.14)
- F-1.10 Poles tampilan ringan (spasi, warna, tipografi, animasi), bukan desain ulang
- F-1.11 Responsif dari 360px sampai laptop, dicek di HP dan iPad
- F-1.14 Kelas 4-6 disembunyikan lewat satu pengaturan (bukan dihapus): konten dan mainan kelas 4-6 tetap di kode, hanya tidak tampil di pemilih kelas, supaya bisa dibuka lagi kalau permintaan tinggi
- F-1.15 Penjelasan visual singkat (animasi, cerita, infographic, gambar, dengan suara) di Explore dan Challenge (saat jawaban salah), untuk semua mapel, kelas, dan mainan. Bentuknya sederhana tapi menjelaskan isi yang mau disampaikan, harus beranimasi (lihat §8). Explore membantu anak memahami pelajaran, bukan membocorkan isi Challenge. Fase 1 hanya Math kelas 1-3, mapel lain ikut fasenya. Kartu "Good to know" dan tombol "Show me" di Explore dihapus dari semua mapel dan kelas (Bimo 2026-12-15). Disetujui Bimo

**Fase 2: Global Perspectives dan Art & Design (demo lengkap)**
- F-2.1 Global Perspectives kelas 1-3 mencakup semua tujuan belajar Cambridge Primary, tanpa batas jumlah mainan per kelas
- F-2.2 Art & Design kelas 1-3 mencakup semua tujuan belajar Cambridge Primary, tanpa batas jumlah mainan per kelas
- F-2.3 Halaman depan (homepage)
- F-2.4 Pemilih mapel dengan penanda terbuka atau terkunci untuk demo
- F-2.5 Karakter pendamping anak
- F-2.6 Logo StudyKids terpasang di aplikasi

**Fase 3: Akun, progres, laporan**
- F-3.1 Backend PHP 8 dan MySQL berjalan lokal dan siap dipindah ke hosting
- F-3.2 Daftar dan masuk orang tua (email, kata sandi di-hash, sesi cookie aman)
- F-3.3 Pop up login dan daftar (bukan halaman terpisah)
- F-3.4 Kotak persetujuan orang tua saat mendaftar
- F-3.5 Gerbang orang tua (soal hitung sederhana)
- F-3.6 Profil anak: nama dan kelas, maksimal 4 per akun
- F-3.7 Pilih anak setelah orang tua masuk
- F-3.8 Progres tersimpan otomatis setelah tiap ronde
- F-3.9 Lanjut belajar di gadget lain
- F-3.10 Laporan per anak: kuat dan perlu ditingkatkan, aturan sederhana tanpa AI
- F-3.11 Paket konten per mapel dikirim server hanya untuk mapel yang terbuka untuk demo atau akun yang berlangganan
- F-3.12 Ekspor data dan hapus data anak
- F-3.13 Hapus akun sendiri (transaksi menjadi anonim)
- F-3.14 Hapus akun otomatis setelah 12 bulan tidak aktif, dengan email peringatan 30 hari sebelumnya dan tombol "Pertahankan akun"
- F-3.15 Formulir kritik dan saran
- F-3.16 Pencatatan kejadian dasar untuk analytics (tabel sendiri, tanpa pelacak pihak ketiga)
- F-3.17 Tombol "Notify me for Grade 4+" untuk mengukur permintaan: orang tua memberi email dengan persetujuan, disimpan di tabel `grade_interest`, jumlahnya terlihat di admin

**Fase 4: Midtrans dan langganan**
- F-4.1 Halaman langganan
- F-4.2 Pembayaran lewat Midtrans Snap
- F-4.3 Webhook dengan verifikasi tanda tangan, aman dijalankan ulang (idempoten per order)
- F-4.4 Penentuan harga early bird di server dalam satu transaksi database dengan penghitung terkunci
- F-4.5 Aturan early bird putus kurang dari atau lebih dari 3 bulan
- F-4.6 Perpanjangan masa aktif satu bulan per pembayaran
- F-4.7 Pengingat email sebelum langganan habis (cron)
- F-4.8 Langganan habis: akun kembali ke mode demo, data tetap, mapel berbayar terkunci
- F-4.9 Uji pembayaran di sandbox Midtrans
- F-4.10 Harga normal dan harga early bird disimpan di pengaturan, server yang membacanya saat membuat transaksi
- F-4.11 Promo diskon dengan kode, kuota, dan masa berlaku, kuota dihitung di server dalam satu transaksi database
- F-4.12 Harga baru punya tanggal berlaku, sebelum tanggal itu harga lama dipakai untuk semua orang
- F-4.13 Suara narasi dari Piper (tambahan Bimo 2026-12-16): PHP mengirim teks ke server Piper lewat HTTP, hasil audio disimpan (cache) dan dikirim ke browser. Suara browser tetap jadi cadangan. Suara pilihan `en_US-joe-medium` (CC0), cadangan `en_GB-northern_english_male-medium` (CC BY-SA 4.0, perlu atribusi). Syarat: backend PHP dan hosting sudah ada, lisensi suara ditinjau, endpoint dibatasi. Rincian di `docs/Repo_Pilihan.md` bagian F

**Fase 5: Lima mapel sisanya**
- F-5.1 English kelas 1-3 mencakup semua tujuan belajar Cambridge Primary, tanpa batas jumlah mainan per kelas
- F-5.2 Science kelas 1-3 mencakup semua tujuan belajar Cambridge Primary, tanpa batas jumlah mainan per kelas
- F-5.3 Wellbeing kelas 1-3 mencakup semua tujuan belajar Cambridge Primary, tanpa batas jumlah mainan per kelas
- F-5.4 Music kelas 1-3 mencakup semua tujuan belajar Cambridge Primary, tanpa batas jumlah mainan per kelas
- F-5.5 Computing kelas 1-3 mencakup semua tujuan belajar Cambridge Primary, tanpa batas jumlah mainan per kelas

**Fase 6: Admin dan AI agent marketing**
- F-6.1 Login admin dengan peran admin, halaman terpisah
- F-6.2 Saklar kunci dan buka mapel untuk demo
- F-6.3 Ringkasan: pengguna, langganan aktif, pendapatan
- F-6.4 Daftar transaksi dicocokkan dengan data Midtrans, selisih ditandai
- F-6.5 Kotak masuk kritik dan saran
- F-6.6 Analytics dasar dari tabel kejadian
- F-6.7 Halaman Marketing: draf, setujui, tolak
- F-6.8 Agent berjalan lewat cron pada hari yang diatur di admin (2-3 hari seminggu)
- F-6.9 Agent menyusun jadwal dan teks lewat API AI, gambar dibuat dari templat (GD atau Imagick)
- F-6.10 Notifikasi email berisi tautan ke halaman Marketing
- F-6.11 Pemanggil API AI satu lapisan yang bisa diganti (awalnya Claude), kunci di config di luar folder publik
- F-6.12 Batas biaya bulanan agent dan tampilan biaya per proses di admin
- F-6.13 Admin mengubah harga normal dan harga early bird, dengan tanggal berlaku dan riwayat perubahan
- F-6.14 Admin membuat dan mengatur promo (besar diskon, kuota, tanggal, kode)
- F-6.15 Email pemberitahuan kenaikan harga ke pelanggan aktif sebulan sebelum berlaku (WhatsApp menyusul setelah penyedianya dipilih)

## 5. Harga dan aturan langganan

- Harga awal: **Rp49.900 per bulan** untuk 100 pembeli pertama (early bird), **Rp99.900 per bulan** untuk berikutnya. Angka ini bisa diubah admin (aturan di bawah).
- Early bird dihitung dari **pembayaran pertama yang berhasil** (konfirmasi webhook), bukan dari klik bayar. Yang dihitung adalah akun unik pada pembayaran pertamanya.
- Server menentukan harga dalam satu transaksi database yang mengunci penghitung, supaya pembayaran bersamaan tidak membuat lebih dari 100 early bird.
- Early bird yang berhenti kurang dari 3 bulan lalu berlangganan lagi tetap membayar harga early bird yang berlaku. Berhenti lebih dari 3 bulan, harganya menjadi harga normal yang berlaku.
- Kuota early bird tetap 100 dan hanya untuk peluncuran pertama.
- Admin bisa mengubah harga normal dan harga early bird. Setiap harga baru punya tanggal berlaku paling cepat 30 hari dari saat diubah. Sebelum tanggal itu harga lama berlaku untuk semua orang. Setelah itu harga baru berlaku untuk semua, termasuk pembeli baru, pelanggan early bird, dan pelanggan lama, mulai pembayaran berikutnya (perpanjangan manual, jadi tidak ada penagihan mengejutkan).
- Pelanggan aktif diberi tahu lewat email sebulan sebelum tanggal berlaku (WhatsApp menyusul setelah penyedianya dipilih). Setiap perubahan harga dicatat (kapan, dari berapa ke berapa).
- Promo diskon (misal 20% untuk 10 orang) diatur admin: kode, besar diskon, kuota, masa berlaku. Berlaku untuk pembayaran pertama saja dan tidak digabung dengan early bird, pembeli mendapat satu harga terbaik. Kuota promo dihitung dari pembayaran yang berhasil, dalam satu transaksi database yang mengunci penghitung, sama seperti early bird.
- Satu pembayaran = satu bulan. Tidak ada bayar beberapa bulan di muka di v1.
- Masa aktif bertambah satu bulan dihitung dari tanggal yang lebih akhir antara sekarang dan masa aktif saat ini.
- Perpanjangan manual. Pengingat email (dan mungkin WhatsApp) dikirim cron sebelum habis.
- Saat habis: akun kembali ke mode demo, progres tetap tersimpan, mapel berbayar terkunci. Berlangganan lagi membuka semuanya tanpa kehilangan data.
- Satu akun orang tua maksimal 4 anak.
- Demo gratis selamanya. Awalnya 3 mapel: Math, Global Perspectives, Art & Design. Mapel demo bisa dikunci atau dibuka lewat admin.
- Midtrans: Snap untuk bayar, uji di sandbox dulu. Metode bayar mengikuti yang aktif di akun Midtrans Bimo.
- Tidak ada batas jumlah perangkat di v1. Ditinjau kembali jika terlihat ada berbagi akun.

## 6. Data dan retensi

Tabel (tingkat nama saja, kolom dirancang di rencana Fase 3):
- `users`: akun orang tua dan admin (email, hash kata sandi, peran, persetujuan, login terakhir).
- `children(name, grade)`: hanya nama dan kelas. Tidak ada avatar atau data lain.
- `progress_rounds`: hasil ringkas per ronde (mainan, kelas, jumlah benar dan salah, kode tujuan belajar). Bukan setiap klik.
- `subscriptions`: masa aktif dan status harga early bird.
- `payments`: transaksi, dicocokkan dengan Midtrans.
- `feedback`: kritik dan saran.
- `events`: kejadian untuk analytics dasar.
- `grade_interest`: email orang tua yang menekan "Notify me for Grade 4+" (email, tanggal, persetujuan). Dihapus kalau kelas 4-6 tidak jadi dibuat atau setelah pemberitahuan terkirim.
- `settings`: saklar mapel demo, hari jalan agent, batas biaya agent, harga yang berlaku dan harga terjadwal.
- `marketing_drafts`: draf jadwal, teks, dan gambar promosi beserta statusnya.
- `price_changes`: riwayat perubahan harga (kapan, harga lama, harga baru, tanggal berlaku).
- `promos`: kode promo, besar diskon, kuota, pemakaian, masa berlaku.

Aturan retensi:
- Cron harian. Akun tanpa login dan tanpa langganan selama **12 bulan**: kirim email peringatan 30 hari sebelumnya dengan tombol "Pertahankan akun", lalu hapus data anak dan akun.
- Catatan transaksi disimpan tanpa data anak. Hapus akun menghapus tautan transaksi ke pengguna (transaksi menjadi anonim).
- Orang tua bisa menghapus akun sendiri dan mengekspor data.
- Mengikuti UU PDP: persetujuan orang tua, pembatasan penyimpanan, hak hapus. Isi kebijakan privasi ditinjau sebelum rilis.
- Kata sandi di-hash. Kunci API dan data rahasia tidak pernah masuk Git.

## 7. Arsitektur dan struktur folder

```
Browser (Vite + TypeScript, aplikasi yang sudah ada)
   |  JSON lewat HTTPS
PHP API ---- MySQL
   +-- Midtrans (Snap + webhook)
   +-- Email (SMTP hosting) dan cron (pengingat, hapus akun, agent marketing)
```

Keputusan: Vite + TypeScript strict + Tailwind v4 tanpa framework baru; backend PHP 8 + MySQL (cocok dengan hosting cPanel mana pun, data di Indonesia). Kode netral terhadap hosting; hosting (IDwebhost atau Hostinger) dipilih setelah demo siap. Pengembangan lokal di Windows. GitHub Pages hanya untuk uji tampilan (tanpa PHP).

Struktur folder (yang sudah ada tetap, yang baru ditandai):

```
src/            aplikasi frontend (app.ts, main.ts, core/, content/, toys/, ui/)
tests/          tes unit (vitest)
e2e/            tes browser (Playwright)
public/         aset statis dan ikon PWA
docs/           PRD, FITUR, PROMPTS, REVERT, desain, rencana
api/            BARU: backend PHP (rute, akun, progres, pembayaran, cron)
api/private/    BARU: paket konten berbayar, tidak bisa dibuka langsung dari browser
admin/          BARU: halaman admin
```

Pengaturan rahasia (kunci Midtrans, kunci API AI, SMTP) berada di file config **di luar folder publik** dan masuk `.gitignore`.

Konten: konten dipecah menjadi paket per mainan (lazy-load), dikelompokkan per mapel untuk urusan kunci. Mesin dan UI mainan tetap publik. Yang dikunci server hanya data soal, penjelasan, dan aset khusus mapel. Server mengirim paket sebuah mainan hanya jika mapelnya sedang terbuka untuk demo atau akun berlangganan aktif. Paket di-cache browser.

Akun dan sesi: orang tua masuk dengan email dan kata sandi, sesi lewat cookie aman. Pembelian dan pengaturan dilindungi gerbang orang tua.

PWA: tetap bisa dipasang, tidak mengklaim offline. Service worker hanya menyimpan kerangka aplikasi.

## 8. Aturan UI dan UX

- Mobile first. Responsif dari layar terbesar sampai terkecil (sekitar 360px).
- Kotak dan kartu berukuran sama rata. Tidak ada kotak yang tidak sejajar.
- Teks singkat. Tidak ada kalimat panjang untuk anak kecil, tidak ada layar penuh tulisan.
- Visual dulu, baru teks (Bimo 2026-12-26).
- Teks sedikit di Explore dan Challenge: di layar cukup beberapa kata; kalimat yang lebih panjang dibacakan suara (Bimo 2026-12-27).
- Cerita (Bimo 2026-12-27; kelas 1-3; semua mapel kecuali Math dan Art & Design, yang tidak wajib cerita, Bimo 2026-12-30): Explore dan Challenge dibungkus cerita kecil (tokoh, tempat, ada yang ingin dicapai). Di Explore tiap ketukan memutar potongan cerita. Di Challenge cerita tidak boleh membocorkan jawaban.
- Explore itu mainan, bukan soal (Bimo 2026-12-27; semua mapel, kelas 1-3): sebab-akibat, anak mengetuk, menggeser, atau menyalakan benda lalu melihat apa yang berubah. Tanpa benar/salah dan tanpa vonis. Pilih jawaban, centang, dan cocokkan hanya untuk Challenge.
- Setiap Explore dan Challenge punya animasi yang menarik dan menjelaskan isinya: benda atau tokoh bereaksi, berubah, tumbuh, atau terisi, bukan sekadar bergeser. Berlaku di semua mapel dan kelas, menggantikan "tidak harus benda bergerak" di F-1.15. Di Challenge, animasi tidak boleh membocorkan jawaban sebelum anak menjawab.
- Animasi tetap ringan: tidak boleh memberatkan, dan dimatikan jika perangkat diatur mengurangi gerak.
- Gaya default permainan (Bimo 2026-12-26): buku pop-up kertas buatan sendiri (potongan kertas bertepi krem, serat kertas, lapisan yang berdiri, tokoh Hoho dan teman). Berlaku untuk Explore dan Challenge semua mainan Math, Global Perspectives, dan Art & Design kelas 1-3, dikerjakan satu mainan per satu, Measure It dulu sebagai standar. Semua materi tetap ada, hanya bentuknya yang berubah. Tidak menyalin gambar atau dokumen gaya pihak lain.
- Persendian karakter default (Bimo 2026-12-29): tokoh digambar sebagai boneka kertas bersendi (kaki, badan, tangan, kepala terpisah), bergerak bergaya komik tetapi halus (tidak patah-patah), dan panjang anggota badan tidak pernah dimulurkan. Rincian di skill `studykids-toy`.
- Latar adegan mengikuti pembahasan (misalnya kolam untuk isi air, stasiun untuk kereta), 2-3 bentuk besar saja, dan tidak membocorkan jawaban (Bimo 2026-12-26). Latar adegan pucat dan diam; hanya benda yang dijelaskan atau ditanyakan dan tokohnya yang berwarna penuh dan bergerak (Bimo 2026-12-26).
- Tiap pembahasan jadi tab, satu adegan per layar, tanpa scroll ke bawah untuk pindah materi (Bimo 2026-12-26).
- Mode main (Bimo 2026-12-28): membuka mainan langsung mengisi layar. Latar adegan terbentang sampai tepi layar, tombol mengambang di atasnya. Browser tidak dipaksa layar penuh: bilah alamat tetap terlihat di HP dan tablet (Bimo 2026-12-29, menggantikan penyembunyian bilah alamat).
- Gambar adalah tombolnya (Bimo 2026-12-26): anak mengetuk benda di adegan, tidak ada tombol kembar di bawahnya. Jawaban angka atau kata jadi label di dalam adegan, aksi dilakukan pada bendanya (keran, gergaji, anak tangga). Benda yang dipilih bercincin, lalu Check. Tetap tombol: tab, Check, Next, 🔊. Benda yang bisa diketuk bergoyang pelan, ukuran sentuh minimal sekitar 48 px, paling banyak sekitar 5 per adegan.
- Tanpa tombol "Start again" di Explore maupun Challenge (Bimo 2026-12-29, menggantikan keputusan 2026-12-26): di Explore, mengetuk tab yang sama mengulang adegannya. Pengecualian: permainan yang bisa tamat sampai tidak ada lagi yang bisa diketuk boleh menampilkan "↻ Again" kecil, baru muncul setelah tamat.
- Di Challenge, jawaban yang menumpuk (piring, kapal, peti) tetap harus bisa dibetulkan dengan mengetuk bendanya sebelum Check.
- Default tanda pilihan (Bimo 2026-12-26): berlaku di Explore dan Challenge; tanda pilihan, kalau ada, mengikuti bentuk benda yang dipilih, bukan kotak atau lingkaran di sekelilingnya. Diubah Bimo 2026-12-26: garis tebal gelap di sekeliling pilihan dihapus karena mengganggu.
- Di luar permainan (halaman depan, menu): poles, bukan desain ulang.
- Jawaban salah ditanggapi lembut. Dilarang memakai kata "Salah!" yang keras.
- Alur pendek, tidak berputar-putar. Login dan daftar berbentuk pop up.
- Demo tidak boleh terasa seperti iklan yang menghalangi bermain.
- Seluruh teks aplikasi dalam Bahasa Inggris, dipisah dari logika.
- Mockup disetujui Bimo sebelum sebuah halaman baru, mapel baru, atau permainan baru dibuat, juga kalau cara bermain di mainan lama diubah. Menyusun ulang mainan yang sudah jadi ke mode main tidak perlu mockup: langsung dipasang di aplikasi, lalu dicoba Bimo (Bimo 2026-12-29).

## 9. Anggaran performa (disetujui Bimo 2026-12-13)

Batas awal, bisa diubah setelah diukur di Fase 1:
- JS kerangka aplikasi saat pertama dibuka: maksimal 150 KB (gzip), tidak termasuk paket mainan.
- Satu paket mainan: maksimal 100 KB (gzip), dimuat saat mainan dibuka.
- Time to interactive: maksimal 4 detik di HP kelas menengah dengan jaringan 4G (diukur dengan throttling Lighthouse mobile).
- Largest Contentful Paint: maksimal 2,5 detik pada kondisi yang sama.
- Respons API normal: di bawah 500 ms.
- Tidak ada pustaka baru yang menambah lebih dari 20 KB gzip tanpa persetujuan Bimo.

## 10. Tes dan gerbang kualitas

Perintah yang ada: `npm test` (vitest), `npm run build` (tsc strict + vite), `npm run e2e` (Playwright).
Backend PHP: kerangka tes dipilih di rencana Fase 3 dan dimintakan persetujuan Bimo sebelum dipasang.

Gerbang untuk menyelesaikan sebuah fase. Semua harus terpenuhi:
1. Semua tes lulus.
2. Build bersih tanpa peringatan.
3. Dicek di HP dan iPad (atau emulasi ukurannya lewat Playwright, ditambah cek manual Bimo).
4. Anggaran performa §9 terpenuhi.
5. Bimo menyetujui.

Aturan tes:
- Perbaikan bug dimulai dengan tes yang menggagalkannya.
- Tes tidak boleh dihapus atau dilemahkan agar lulus.
- Fase Midtrans diuji di sandbox sebelum uang sungguhan.
- Tinjauan keamanan sebelum rilis (§12).
- Setelah fase selesai, beri tag Git (`phase-1-done`, dst.).

## 11. Roadmap fase dan kriteria keluar

Urutan (disepakati Bimo). Sebelum Fase 1: PRD, FITUR.md, CLAUDE.md, file prompt, mockup dan logo, dan penyiapan lingkungan lokal.

| Fase | Isi | Kriteria keluar (selain gerbang §10) |
|---|---|---|
| 1 | Math kelas 1-3 | Math 1-3 lengkap (semua tujuan belajar 0096 tercakup, tanpa batas jumlah mainan), kontrak Toy terpisah, kualitas mainan setara prototipe |
| 2 | Global Perspectives dan Art & Design | Demo lengkap 3 mapel, halaman depan, karakter, logo |
| 3 | Akun, progres, laporan | Daftar, anak, progres otomatis, laporan, konten dikunci server, ekspor dan hapus, retensi jalan |
| 4 | Midtrans dan langganan | Bayar sandbox berhasil, early bird tidak lebih dari 100 pada uji bersamaan, webhook idempoten, kedaluwarsa kembali ke demo |
| 5 | Lima mapel sisanya | English, Science, Wellbeing, Music, Computing kelas 1-3 |
| 6 | Admin dan agent marketing | Angka admin cocok dengan Midtrans, agent hanya membuat draf, tidak ada posting tanpa persetujuan |

Aturan: **tidak boleh lanjut ke fase berikutnya** sebelum fase sekarang melewati gerbang §10. Setiap fase punya rencana sendiri di `docs/superpowers/plans/`.
Hosting dipilih setelah demo siap (akhir Fase 2 atau 3, keputusan Bimo). Sebelum itu, semua dikembangkan dan dites lokal.

## 12. Aturan untuk Claude

**Pilihan model** (hemat kuota langganan Pro)

| Pekerjaan | Model |
|---|---|
| Konten mainan, UI, tes, dokumen, perbaikan rutin (default) | Sonnet |
| Arsitektur | Opus |
| Skema database | Opus |
| Logika pembayaran dan webhook | Opus |
| Tinjauan keamanan | Opus |
| Debug sulit setelah dua percobaan Sonnet gagal | Opus |
| Verifikasi gerbang fase (`/gate`, sekali per fase) | Opus |

Sonnet adalah standar. Opus hanya untuk enam kasus di atas. Ragu: pakai Sonnet dulu.

**Hemat token**
- `/clear` di antara fase.
- Baca hanya file yang dibutuhkan. Jangan membaca seluruh repo.
- Jangan menjalankan banyak subagent sekaligus kecuali Bimo meminta.
- Skill `security-audit` hanya atas permintaan eksplisit Bimo, dengan cakupan terbatas.
- Jangan memasang skill atau plugin tambahan tanpa persetujuan (lihat §13).

**Dilarang**
- Mengerjakan sesuatu di luar fase yang sedang berjalan.
- Menambah dependensi baru tanpa bertanya.
- Menghapus atau melemahkan tes.
- Menyimpan rahasia (`.env`, kunci API, kunci Midtrans) di Git.
- Merge otomatis kecuali semua pemeriksaan lulus dan Bimo mengizinkannya.
- Menyalin soal atau gambar resmi Cambridge.
- Memposting konten marketing tanpa persetujuan Bimo.

**Wajib**
- Mengikuti PRD. Kalau PRD tidak jelas atau bertentangan, bertanya pada Bimo, jangan menebak.
- Tidak ada scope creep: setiap baris perubahan harus bisa ditelusuri ke permintaan atau fitur di FITUR.md.
- Kode rapi dan efisien supaya tidak perlu banyak refactor.
- Menjelaskan kepada Bimo dengan bahasa sederhana, dan memberi perintah persis yang bisa disalin.
- Mengikuti prinsip di `docs/karpathy-guidelines.md`.

## 13. Prosedur perubahan

**PRD berubah.** Bimo menyampaikan perubahan. Claude mengubah PRD dulu (termasuk id fitur dan nilai yang terpengaruh di bagian lain), lalu `docs/FITUR.md` dan `CLAUDE.md` bila terpengaruh, baru kode. Satu commit `docs:` per perubahan, tanpa mengubah kode di commit yang sama.

**Fitur baru.** Bimo menulis di bagian "Tambahan" pada `docs/FITUR.md`. Claude memberi id, menaruhnya di fase yang tepat di PRD §4, memeriksa apakah mengubah harga, data, atau jadwal, lalu melapor. Kerja dimulai setelah Bimo setuju.

**Repo baru.** Lima langkah: (1) Bimo mencentang repo di `docs/Repo_Pilihan.md`; (2) Claude memeriksa isinya, bukan hanya deskripsinya; (3) Claude memeriksa tumpang tindih atau konflik dengan yang terpasang; (4) Claude melapor dan, setelah Bimo setuju, memasang; (5) Claude mencatat hasilnya di `docs/Repo_Pilihan.md`.

**Kembali ke versi lama.** Ikuti `docs/REVERT.md`. Pilihan teraman lebih dulu. Perintah yang menghapus pekerjaan hanya dijalankan atas izin Bimo dan setelah cadangan.

## 14. Hal yang masih terbuka

- Hosting: IDwebhost atau Hostinger (setelah demo siap), nama domain, dan cara menjalankan cron dan email di sana.
- Pendaftaran Midtrans dan metode bayar yang diaktifkan.
- Penyedia WhatsApp untuk pengingat (opsional, "mungkin") dan alamat email pengirim.
- Diputuskan Bimo 2026-12-25 (mockup di `docs/superpowers/mockups/phase2-*.html`): halaman depan "Intip per kelas" (orang tua membuka lebih dulu), logo huruf K tiga warna, tokoh pendamping Hoho si burung hantu (gambar bisa diganti nanti), pemilih mapel dengan tiga mapel demo dan lima "Coming soon".
- Diubah Bimo 2026-12-25 (mockup `phase2-home-one-page.html`): halaman depan dan pemilih mapel digabung jadi satu halaman untuk anak. Tab kelas, lalu kartu mapel langsung membuka daftar permainan. Tidak ada tombol "Play Grade" dan "Intip per kelas" tidak dipakai lagi. Warna halaman depan "Candy" (mockup `phase2-home-colors.html`, pilihan A): ceria untuk anak, tulisan gelap di kartu terang.
- Persetujuan API Instagram, Facebook, dan TikTok untuk posting otomatis. Selama belum ada, Bimo menyalin dan mengunggah dari draf.
- Promo diskon diatur Bimo lewat kode di admin (§5, F-4.11, F-6.14). Agent marketing hanya menyebutkannya di konten. Masih terbuka: apakah pembeli berkode promo yang masuk 100 pertama tetap dihitung sebagai early bird.
- Penulisan konten lima mapel baru. Daftar mainan per mapel dan tabel cakupan tujuan belajar dibuat di rencana fasenya.
- Kebijakan privasi dan tinjauan hukum UU PDP sebelum rilis.
