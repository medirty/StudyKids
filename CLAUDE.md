# CLAUDE.md: StudyKids

StudyKids adalah web app belajar SD kelas 1-6 (terinspirasi Cambridge Primary), full English, demo gratis dan langganan bulanan. Stack: Vite + TypeScript strict + Tailwind v4 (sudah ada), backend PHP 8 + MySQL (baru), hosting dipilih setelah demo siap. Pemilik: Bimo, bukan programmer. Jelaskan dengan bahasa sederhana dan beri perintah persis yang bisa disalin. Dokumen proyek dalam Bahasa Indonesia, kode dan teks aplikasi dalam Bahasa Inggris.

## Baca dulu
- `docs/PRD.md`: sumber kebenaran. Kalau bertentangan dengan file lain, PRD menang.
- `docs/FITUR.md`: daftar fitur. `[x]` selesai, `[ ]` belum. Baca bagian "Tambahan" untuk permintaan baru dari Bimo.
- `docs/PROGRES.md`: ringkasan per fase dan rincian langkah. Perbarui (centang `[x]`, hitungan ringkasan) setiap task selesai, sebelum commit. `FITUR.md` tetap bersih, jangan diisi rincian.
- `docs/VARIASI.md`: matriks bentuk Explore dan Challenge per mainan dan kelas, plus aturan variasi. Wajib dibaca dan diperbarui setiap membuat atau mengubah Explore atau Challenge.
- Prompt harian Bimo ada di `docs/PROMPTS.md`. Cara kembali ke versi lama ada di `docs/REVERT.md`.
- Baca hanya file yang dibutuhkan tugas. Jangan membaca seluruh repo.

## Prinsip kerja (ringkasan `docs/karpathy-guidelines.md`)
1. Pikir sebelum menulis kode. Sebutkan asumsi. Kalau ada beberapa tafsir atau ada yang tidak jelas, tanya Bimo, jangan menebak.
2. Sederhana dulu. Kode seminimal mungkin. Tanpa fitur, abstraksi, atau konfigurasi yang tidak diminta.
3. Perubahan bedah. Sentuh hanya yang perlu. Jangan merapikan kode di sekitarnya. Cocokkan gaya yang ada. Setiap baris yang berubah harus bisa ditelusuri ke permintaan.
4. Berbasis tujuan. Tentukan kriteria sukses yang bisa dicek. Bug: tulis tes yang gagal dulu, lalu buat lulus. Refactor: tes lulus sebelum dan sesudah.

## Gerbang fase
Urutan: 1 Math 1-6, 2 Global Perspectives + Art & Design, 3 akun/progres/laporan, 4 Midtrans/langganan, 5 lima mapel sisanya, 6 admin + agent marketing.
Fase berikutnya tidak boleh dimulai sebelum fase sekarang: semua tes lulus, build bersih, dicek di HP dan iPad, dan **Bimo menyetujui**. Beri tag Git setelah selesai (`phase-1-done`). Detail di PRD §10 dan §11.

## Gerbang tes Bimo
- Semua yang harus Bimo coba dicatat di `docs/TES-BIMO.md` sebagai `[ ]`. Selama ada `[ ]`, jangan mulai task baru, jangan tutup fase: berhenti dan sebutkan yang menunggu.
- Hanya Bimo yang menyetujui: ia mencentang `[x]`, atau menulis jelas "OK bagus, lanjut" di chat (baru itu Claude boleh mencentang). "Tes lulus" dari Claude tidak dihitung.
- Ada masukan dari Bimo: perbaiki dulu, baris tetap `[ ]` sampai Bimo bilang OK.
- Poin di "Catatan Bimo (masih terbuka)" tidak memakai `[ ]` tapi tetap menutup gerbang. Sebelum menyarankan "OK bagus, lanjut" atau mengambil task baru, pastikan Catatan tidak punya poin terbuka (tanpa awalan "(tester)" atau "(DITUNDA)"). Awal setiap `/next` wajib melapor jumlah `[ ]` dan jumlah poin Catatan terbuka.
- Task yang menghasilkan sesuatu untuk dicoba Bimo wajib menambah barisnya di file itu.
- Tes otomatis per task dimatikan (keputusan Bimo, 2026-12-15): `/next`, `/cont`, `/close` tidak menjalankan npm test, build, e2e, atau agent `toy-tester`. Semua dijalankan sekali di `/gate` (akhir fase), lalu semua masalah diperbaiki sekaligus. `/tes` tetap bisa dipanggil Bimo kapan saja.
- Baris "Posisi sekarang" di atas `docs/TES-BIMO.md` (satu baris: fase dan task) wajib diperbarui setiap task selesai atau fase berganti.
- Jaga `docs/TES-BIMO.md` tetap rapi: hanya dua bagian, "Catatan Bimo (masih terbuka)" dan "Perbaikan Claude, menunggu dicoba Bimo". Hapus catatan dan perbaikan yang sudah di-OK Bimo. Jangan membuat bagian "putaran N". Saat membaca ulang, bandingkan baris per baris.

## Pilihan model (PRD §12)
| Pekerjaan | Model |
|---|---|
| Konten mainan, UI, tes, dokumen, perbaikan rutin | **Sonnet (default)** |
| Arsitektur, skema database, logika pembayaran dan webhook, tinjauan keamanan | Opus |
| Debug sulit setelah dua percobaan Sonnet gagal | Opus |
| Verifikasi gerbang fase (`/gate`, sekali per fase) | Opus |
Ragu: pakai Sonnet.

## Hemat token
- Satu task per sesi: setelah satu task selesai, berhenti dan minta Bimo `/clear` lalu `/next`. Juga `/clear` di antara fase.
- Model otomatis: command memakai `model: sonnet`; tugas Opus (tabel di atas) dioper ke agent `opus-worker`. Bimo tidak perlu memilih model.
- Tidak ada subagent fan-out kecuali Bimo meminta.
- Skill `security-audit` hanya jika Bimo meminta, dengan cakupan terbatas.
- Jangan memasang skill, plugin, atau repo tanpa persetujuan.

## Dilarang
- Mengerjakan apa pun di luar fase yang sedang berjalan.
- Menambah dependensi baru tanpa bertanya.
- Menghapus atau melemahkan tes.
- Meng-commit rahasia: `.env`, kunci API, kunci Midtrans, config SMTP.
- Merge otomatis, kecuali semua pemeriksaan lulus dan Bimo mengizinkan.
- Menyalin soal atau gambar resmi Cambridge.
- Memposting konten marketing tanpa persetujuan Bimo.
- Perintah yang menghapus pekerjaan (`reset --hard`, `push --force`) tanpa izin Bimo.

## Aturan UI (PRD §8)
- Mobile first, responsif dari 360px sampai laptop.
- Kotak dan kartu berukuran sama rata. Teks singkat.
- Animasi ringan. Poles gaya prototipe, bukan desain ulang.
- Tanggapan lembut untuk jawaban salah. Tidak ada kata "Salah!" yang keras.
- Semua teks aplikasi dalam Bahasa Inggris, dipisah dari logika.
- Halaman baru butuh mockup yang disetujui Bimo.

## Kontrak teknis yang tetap berlaku
- Kontrak `Toy`, mesin ronde, kit UI, dan aturan "tidak membocorkan jawaban" dari spec induk.
- Konten berbayar hanya dikirim server untuk mapel terbuka atau akun berlangganan. Jangan menaruhnya di folder publik.
- Data anak hanya nama dan kelas.

## Perintah
- `npm test` (vitest), `npm run build` (tsc strict + vite), `npm run e2e` (Playwright).
- Tes dan build dijalankan di `/gate`, bukan per task. Saat dijalankan, laporkan hasil apa adanya.

## Saat ada perubahan di tengah jalan (PRD §13)
- **PRD berubah:** ubah PRD dulu, lalu FITUR.md, baru kode. Lihat PRD §13.
- **Fitur baru:** Bimo menulis di bagian "Tambahan" `docs/FITUR.md`. Beri id, taruh di fase yang tepat, lapor, tunggu setuju.
- **Repo baru:** ikuti lima langkah di PRD §13 dan `docs/Repo_Pilihan.md`.
- **Kembali ke versi lama:** ikuti `docs/REVERT.md`. Pilih cara teraman, minta izin sebelum yang merusak.

## Git
- Satu commit per tugas, pesan singkat berawalan `docs:`, `feat:`, `fix:`, atau `test:`.
- Jangan bekerja langsung di `main` untuk fitur; pakai cabang.
- Akhiri pesan commit dengan baris atribusi yang diminta sesi.
