# Rencana Fase 2: Global Perspectives dan Art & Design (demo lengkap)

Status: DRAF, menunggu persetujuan Bimo. Fitur: F-2.1 sampai F-2.6 (`docs/FITUR.md`). Kelas 1-3 saja (kelas 4-6 ditunda).
Kriteria keluar (PRD §11): demo lengkap 3 mapel, halaman depan, karakter, logo. Lalu gerbang PRD §10.

## Asumsi (mohon dikoreksi)
- Global Perspectives (GP) dan Art & Design memakai kontrak `Toy` dan mesin ronde yang sama dengan Math. Tidak ada mesin baru kecuali mainan menuntutnya.
- Tujuan belajar Cambridge ditulis ulang dengan kata sendiri (tabel cakupan di `docs/curriculum/`), tanpa menyalin soal atau gambar resmi.
- Halaman depan, pemilih mapel, dan karakter butuh mockup yang disetujui Bimo sebelum dibuat (PRD §8).
- Logo dan karakter belum ada (PRD §14: masih terbuka). Bimo memutuskan apakah dibuat dari nol atau diberikan.
- Tanpa backend: "terbuka atau terkunci" di F-2.4 hanya penanda tampilan. Penguncian sungguhan ada di Fase 3.

## Tugas (satu task per sesi)
- [ ] T1 Peta cakupan: `docs/curriculum/global-perspectives.md` dan `art-design.md` (kode tujuan belajar kelas 1-3) + tes cakupan seperti `coverage-math`. Bimo menyetujui daftar mainan.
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
- Skill `studykids-gp-art-questions`: pembuat dan pemeriksa soal GP dan Art & Design setara tujuan Cambridge tanpa menyalin (seperti `studykids-math-questions`).
- Skill `studykids-ui-check` yang ada diperluas untuk halaman depan dan pemilih mapel (tanpa skill baru).
- Agent baru: tidak perlu. `toy-tester` dan `opus-worker` yang ada cukup.
