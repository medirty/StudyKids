# CLAUDE.md: StudyKids

StudyKids adalah web app belajar SD kelas 1-6 (terinspirasi Cambridge Primary), full English, demo gratis dan langganan bulanan. Stack: Vite + TypeScript strict + Tailwind v4 (sudah ada), backend PHP 8 + MySQL (baru), hosting dipilih setelah demo siap. Pemilik: Bimo, bukan programmer. Jelaskan dengan bahasa sederhana dan beri perintah persis yang bisa disalin. Dokumen proyek dalam Bahasa Indonesia, kode dan teks aplikasi dalam Bahasa Inggris.

## Baca dulu
- `docs/PRD.md`: sumber kebenaran. Kalau bertentangan dengan file lain, PRD menang.
- `docs/FITUR.md`: daftar fitur. `[x]` selesai, `[ ]` belum. Baca bagian "Tambahan" untuk permintaan baru dari Bimo.
- `docs/PROGRES.md`: ringkasan per fase dan rincian langkah. Perbarui (centang `[x]`, hitungan ringkasan) setiap task selesai, sebelum commit. `FITUR.md` tetap bersih, jangan diisi rincian.
- `docs/VARIASI.md`: matriks bentuk Explore dan Challenge per mainan dan kelas, plus aturan variasi. Wajib dibaca dan diperbarui setiap membuat atau mengubah Explore atau Challenge.
- `docs/END-USER-FEEDBACK.md`: masukan pengguna asli, ditulis bebas oleh Bimo di "Masukan baru". **Wajib dibaca di awal setiap sesi kerja** (`/start`, `/next`, `/cont`), file kecil, pengecualian dari "baca hanya yang dibutuhkan". Poin yang sudah dibaca dipindah ke "Sedang diproses" dengan keputusan Claude: fitur (usulkan ke Bimo dulu, baru masuk "Tambahan" `docs/FITUR.md`), perbaikan (Catatan `docs/TES-BIMO.md`), ditunda, atau ditolak. Setelah selesai, hapus dari "Sedang diproses". Lapor jumlah poin di kedua bagian.
- Prompt harian Bimo ada di `docs/PROMPTS.md`. Cara kembali ke versi lama ada di `docs/REVERT.md`.
- Baca hanya file yang dibutuhkan tugas. Jangan membaca seluruh repo.

## Prinsip kerja (ringkasan `docs/karpathy-guidelines.md`)
1. Pikir sebelum menulis kode. Sebutkan asumsi. Kalau ada beberapa tafsir atau ada yang tidak jelas, tanya Bimo, jangan menebak.
2. Sederhana dulu. Kode seminimal mungkin. Tanpa fitur, abstraksi, atau konfigurasi yang tidak diminta.
3. Perubahan bedah. Sentuh hanya yang perlu. Jangan merapikan kode di sekitarnya. Cocokkan gaya yang ada. Setiap baris yang berubah harus bisa ditelusuri ke permintaan.
4. Berbasis tujuan. Tentukan kriteria sukses yang bisa dicek. Bug: tulis tes yang gagal dulu, lalu buat lulus. Refactor: tes lulus sebelum dan sesudah.

## Default pilihan Bimo
Daftar di bawah wajib diikuti: `[x]` selalu dipakai, `[ ]` hanya jika Bimo meminta. Kalau bertentangan dengan bagian lain file ini soal dipakai atau tidaknya suatu alat atau kebiasaan, daftar ini menang (kecuali bagian "Dilarang").

@docs/Default_Pilihan.md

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

## Alat default
| Alat | Kapan dipakai |
|---|---|
| graphify | Selalu, sebelum menjawab pertanyaan atau mengerjakan task apa pun. Umumkan ke Bimo (rincian di bagian "graphify" di bawah). |
| superpowers | `brainstorming` sebelum membuat fitur baru atau mengubah perilaku; `systematic-debugging` untuk bug dan tes gagal. Aturan proyek ini menang kalau bertentangan (misalnya tes hanya di `/gate`). |
| impeccable | Semua desain, mockup, halaman baru, dan poles tampilan. Jangan pakai `frontend-design`. |
| studykids-toy | Sebelum membuat atau mengubah mainan, Explore, atau Challenge. |
| security-audit | Hanya jika Bimo meminta. |

## Pilihan model (PRD §12)
| Pekerjaan | Model |
|---|---|
| Konten mainan, UI, tes, dokumen, perbaikan rutin | **Sonnet (default)** |
| Arsitektur, skema database, logika pembayaran dan webhook, tinjauan keamanan | Opus |
| Debug sulit setelah dua percobaan Sonnet gagal | Opus |
| Verifikasi gerbang fase (`/gate`, sekali per fase) | Opus |
Ragu: pakai Sonnet.
- Subagent bawaan `general-purpose`: pakai `model: sonnet`, kecuali tugas Opus di tabel di atas.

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
- Visual dulu, baru teks. Di layar cukup beberapa kata; kalimat panjang dibacakan suara.
- Explore dan Challenge (kelas 1-3): dibungkus cerita kecil, kecuali Math dan Art & Design (tidak wajib cerita); di Explore tiap ketukan memutar potongan cerita. Explore (semua mapel) itu mainan sebab-akibat tanpa benar/salah, bukan soal. Sebelum membuat atau mengubahnya, pakai skill `studykids-toy`.
- Explore dan Challenge: animasi menarik yang menjelaskan isi (bukan sekadar bergeser), tidak membocorkan jawaban, tetap ringan, mati jika perangkat mengurangi gerak.
- Mainan Math, Global Perspectives, Art & Design kelas 1-3: gaya buku pop-up kertas buatan sendiri, latar pucat dan diam sesuai pembahasan, dikerjakan satu mainan per satu.
- Tiap pembahasan jadi tab, satu adegan per layar, tanpa scroll ke bawah.
- Di luar permainan (halaman depan, menu): poles, bukan desain ulang.
- Explore dan Challenge: gambar adalah tombolnya, tanpa tombol kembar di bawah adegan. Tombol hanya tab, Check, Next, 🔊, reset. Jangan membuat tombol yang tidak perlu (rincian PRD §8).
- Tanpa tombol "Start again" di Explore maupun Challenge: di Explore, mengetuk tab yang sama mengulang adegannya. Pengecualian: permainan yang bisa tamat boleh menampilkan "↻ Again" kecil, baru muncul setelah tamat (PRD §8).
- Default: di Explore dan Challenge tanda pilihan (kalau ada) mengikuti bentuk benda, bukan kotak atau lingkaran; tanpa garis gelap tebal.
- Tanggapan lembut untuk jawaban salah. Tidak ada kata "Salah!" yang keras.
- Semua teks aplikasi dalam Bahasa Inggris, dipisah dari logika.
- Halaman baru butuh mockup yang disetujui Bimo.

## Kontrak teknis yang tetap berlaku
- Kontrak `Toy`, mesin ronde, kit UI, dan aturan "tidak membocorkan jawaban" dari spec induk.
- Konten berbayar hanya dikirim server untuk mapel terbuka atau akun berlangganan. Jangan menaruhnya di folder publik.
- Data anak hanya nama dan kelas.

## Perintah
- `npm test` (vitest), `npm run build` (tsc strict + vite), `npm run e2e` (Playwright).
- `npm run dashboard`: panel kendali di http://localhost:4321 (fitur, tes, masukan, progres, dokumen, jalankan perintah, bersih-bersih). Skrip: `scripts/dashboard.mjs` dan `scripts/dashboard.html`, tanpa dependensi.
- Tes dan build dijalankan di `/gate`, bukan per task. Saat dijalankan, laporkan hasil apa adanya.

- Grafik alur kerja dan progres: `docs/PROGRES-GRAPH.html` (dibuat `npm run progres`, dari PROGRES.md, FITUR.md, TES-BIMO.md). Jalankan setiap selesai task, setelah PROGRES.md dan TES-BIMO.md diperbarui, dan commit bersama. Jangan diedit tangan.

## Saat ada perubahan di tengah jalan (PRD §13)
- **PRD berubah:** ubah PRD dulu, lalu FITUR.md, baru kode. Lihat PRD §13.
- **Fitur baru:** Bimo menulis di bagian "Tambahan" `docs/FITUR.md`. Beri id, taruh di fase yang tepat, lapor, tunggu setuju.
- **Repo baru:** ikuti lima langkah di PRD §13 dan `docs/Repo_Pilihan.md`.
- **Kembali ke versi lama:** ikuti `docs/REVERT.md`. Pilih cara teraman, minta izin sebelum yang merusak.

## Git
- Satu commit per tugas, pesan singkat berawalan `docs:`, `feat:`, `fix:`, atau `test:`.
- Jangan bekerja langsung di `main` untuk fitur; pakai cabang.
- Akhiri pesan commit dengan baris atribusi yang diminta sesi.

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

Rules:
- When graphify-out/graph.json exists, use the graph before your first grep, search or source-file read for a codebase question, and put this rule in every subagent prompt that explores code. For a precise structural lookup, run a terse `file:line` command — `graphify def NAME`, `graphify callers NAME` / `graphify callees NAME` (add `--depth 3` for callers of callers), `graphify chain FROM TO`, `graphify importers FILE`, `graphify tests NAME`, or `graphify outline FILE`; `callers` already cross-checks with rg, so do not grep again to confirm. Use `graphify query "<question>"` for a broad question about how a feature spans files. Read raw files only for the lines these commands point to. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. When the answer is under a Markdown heading, `graphify section "<heading>"` prints that section's text, so the .md need not be opened. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
- A committed graphify-out/graph.json is rewritten whole on every build, so a large diff to it in a pull request is expected. Do not flag it as churn or suggest skipping the graph rebuild or its hooks.
- **WAJIB, tanpa kecuali:** sebelum menjawab pertanyaan apa pun tentang project ini dan sebelum mengerjakan task apa pun, tanyakan graf dulu. Setiap kali membaca graf, beri tahu Bimo lewat satu baris di chat: "📖 Sedang membaca graphify: <topik>".
- StudyKids: graf mencakup kode DAN dokumen (ide, PRD, fitur, rencana, perubahan). Sebelum mengerjakan task apa pun, tanyakan graf dulu (`graphify query` atau `explain`) untuk konteks, baru baca file yang ditunjuk. Setelah mengubah dokumen di `docs/`, jalankan `/graphify . --update` (hook hanya memperbarui kode).
- Pembaruan dokumen di graf otomatis, Bimo tidak perlu mengetik apa pun. Claude menjalankan `/graphify . --update` sendiri: (1) di awal sesi kerja, kalau `git status` menunjukkan ada file `docs/` yang diubah (termasuk oleh Bimo); (2) setelah Claude mengubah `docs/`, sebelum commit; (3) saat Bimo bilang baru mengubah dokumen.
- Mind map ide dan fitur: `docs/MINDMAP-IDE-FITUR.html` (dibuat tangan dari `docs/Ideas.md` dan `docs/FITUR.md`). Wajib diperbarui setiap `docs/FITUR.md` atau `docs/Ideas.md` berubah (fitur dicentang, fitur baru, keputusan baru), dalam commit yang sama. Warna hijau = `[x]`, oranye = `[ ]`, biru = ide atau keputusan.
