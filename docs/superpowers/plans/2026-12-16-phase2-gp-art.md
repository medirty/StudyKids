# Rencana Fase 2: Global Perspectives dan Art & Design (demo lengkap)

Status: DISETUJUI Bimo (2026-12-16). Cabang kerja: `phase-2-gp-art`. Fitur: F-2.1 sampai F-2.6 (`docs/FITUR.md`). Kelas 1-3 saja (kelas 4-6 ditunda).
Kriteria keluar (PRD §11): demo lengkap 3 mapel, halaman depan, karakter, logo. Lalu gerbang PRD §10.

## Asumsi (mohon dikoreksi)
- Global Perspectives (GP) dan Art & Design memakai kontrak `Toy` dan kerangka ronde yang sama dengan Math (alur Explore, Challenge, Check, tanggapan lembut, bintang). Itu kerangka tak terlihat; isi tiap mainan (tampilan, cara menjawab, soal, animasi) dibuat baru dan beda dari Math. Kerangka baru hanya jika ada mainan yang tidak muat.
- Tujuan belajar Cambridge ditulis ulang dengan kata sendiri (tabel cakupan di `docs/curriculum/`), tanpa menyalin soal atau gambar resmi.
- Halaman depan, pemilih mapel, dan karakter butuh mockup yang disetujui Bimo sebelum dibuat (PRD §8).
- Logo dan karakter belum ada (PRD §14: masih terbuka). Keputusan Bimo: dibuat dari nol. Tidak ada dokumen kurikulum resmi GP dan Art & Design, jadi kode tujuan di tabel cakupan buatan sendiri (bukan kode resmi).
- Tanpa backend: "terbuka atau terkunci" di F-2.4 hanya penanda tampilan. Penguncian sungguhan ada di Fase 3.

## Tugas (satu task per sesi)
- [x] T1 Peta cakupan: `docs/curriculum/global-perspectives.md` dan `art-design.md` (kode tujuan belajar kelas 1-3) + tes cakupan seperti `coverage-math`. Bimo menyetujui daftar mainan.
- [ ] T2 Dasar multi-mapel: `subject` di daftar mainan, paket konten per mapel (`src/packs/gp`, `src/packs/art`), gaya warna per mapel.
- [ ] T3 GP kelas 1-3, per gelombang mainan (F-2.1), Explore tidak membocorkan Challenge.
- [ ] T4 Art & Design kelas 1-3, per gelombang mainan (F-2.2).
- [ ] T5 Mockup pemilih mapel, homepage, karakter, logo: Bimo memilih dan menyetujui (F-2.3 sampai F-2.6).
- [ ] T6 Pemilih mapel dengan penanda terbuka atau terkunci (F-2.4).
- [ ] T7 Halaman depan (F-2.3).
- [ ] T8 Karakter pendamping (F-2.5) dan logo terpasang (F-2.6).
- [ ] T9 `/gate 2`, tag `phase-2-done`.

Urutan: T1 dulu. T5 (mockup) bisa jalan paralel dengan T3-T4 karena hanya butuh keputusan Bimo.
Setiap task yang bisa dicoba Bimo menambah barisnya di `docs/TES-BIMO.md`.

## Usulan agent dan skill khusus Fase 2 (belum dibuat, menunggu jawaban Bimo)
- Skill `studykids-gp-art-questions` (disetujui Bimo, dibuat saat T3): pembuat dan pemeriksa soal GP dan Art & Design setara tujuan Cambridge tanpa menyalin (seperti `studykids-math-questions`).
- Skill `studykids-ui-check` yang ada diperluas untuk halaman depan dan pemilih mapel (tanpa skill baru).
- Agent baru: tidak perlu. `toy-tester` dan `opus-worker` yang ada cukup.
