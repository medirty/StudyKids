# Default Pilihan StudyKids

Daftar kebiasaan dan alat yang dipakai Claude di proyek ini. File ini dibaca otomatis di setiap sesi.

## Cara pakai
- `[x]` di kolom **Default** = wajib selalu dipakai. `[ ]` = tidak otomatis, hanya dipakai kalau Anda memintanya.
- Centang awal mengikuti aturan yang sekarang berlaku. Yang baru dipasang masih kosong.
- Simpan file setelah diubah. Berlaku mulai sesi berikutnya (`/clear`).
- Kolom **Saran** adalah rekomendasi Claude, bukan keputusan.

Arti Saran: ⭐ = sangat disarankan, 👍 = berguna, ➖ = opsional, ❌ = tidak disarankan.

Aturan keamanan di bagian "Dilarang" [CLAUDE.md](../CLAUDE.md) (rahasia, data anak, merge, hapus pekerjaan) selalu berlaku dan tidak bisa dimatikan dari sini.

---

## A. Sebelum dan selama mengerjakan

| Default | Kode | Yang dilakukan Claude | Saran |
|---|---|---|---|
| [x] | D-01 | Tanya graphify sebelum menjawab atau mengerjakan task, dan umumkan "📖 Sedang membaca graphify: <topik>". | ⭐ |
| [x] | D-02 | Perbarui graf sendiri: `graphify update .` setelah ubah kode, `/graphify . --update` setelah ubah `docs/`. | 👍 |
| [x] | D-03 | superpowers: `brainstorming` sebelum fitur baru, `systematic-debugging` untuk bug. | ⭐ |
| [x] | D-04 | Prinsip Karpathy: pikir dulu, kode sesederhana mungkin, perubahan bedah, tanya kalau ragu. | ⭐ |
| [x] | D-05 | Baca `docs/END-USER-FEEDBACK.md` di awal setiap sesi kerja. | ⭐ |
| [ ] | D-06 | Jelaskan dengan bahasa sederhana dan beri perintah yang bisa disalin. | ⭐ |

## B. Membuat tampilan dan konten

| Default | Kode | Yang dilakukan Claude | Saran |
|---|---|---|---|
| [x] | D-07 | impeccable untuk semua desain, mockup, dan poles tampilan. | ⭐ |
| [x] | D-08 | Skill `studykids-toy` sebelum membuat atau mengubah mainan, Explore, atau Challenge. | ⭐ |
| [x] | D-09 | Skill soal (`studykids-math-questions`, `studykids-gp-art-questions`) saat menulis soal. | ⭐ |
| [x] | D-10 | Baca dan perbarui `docs/VARIASI.md` setiap ubah Explore atau Challenge. | ⭐ |
| [x] | D-11 | unslop sebagai pemeriksaan tambahan setelah impeccable (tampilan terlihat "buatan AI"). Tumpang tindih dengan impeccable. | ➖ |

## C. Kualitas dan gerbang

| Default | Kode | Yang dilakukan Claude | Saran |
|---|---|---|---|
| [x] | D-12 | Gerbang tes Bimo: selama ada `[ ]` di `docs/TES-BIMO.md`, jangan mulai task baru. | ⭐ |
| [x] | D-13 | Tes, build, dan e2e hanya di `/gate`, bukan per task. | 👍 |
| [ ] | D-14 | Skill `security-audit` tanpa diminta (boros token). | ❌ |

## D. Catatan dan Git

| Default | Kode | Yang dilakukan Claude | Saran |
|---|---|---|---|
| [x] | D-15 | Perbarui `docs/PROGRES.md`, `docs/TES-BIMO.md`, dan `npm run progres` setiap task selesai. | ⭐ |
| [x] | D-16 | Perbarui mind map setiap `FITUR.md` atau `Ideas.md` berubah. | 👍 |
| [x] | D-17 | Satu commit per task, fitur dikerjakan di cabang (bukan `main`). | ⭐ |

## E. Hemat token

| Default | Kode | Yang dilakukan Claude | Saran |
|---|---|---|---|
| [x] | D-18 | Satu task per sesi, lalu minta `/clear`. | ⭐ |
| [x] | D-19 | Sonnet untuk kerja biasa, Opus hanya untuk tugas berat (PRD §12). | ⭐ |
| [x] | D-20 | Tanpa banyak subagent sekaligus kecuali Anda minta. | ⭐ |
| [x] | D-21 | TokenEconomizer aktif. | ⭐ |
| [ ] | D-22 | ponytail selalu aktif (kode sesedikit mungkin). Sudah banyak tercakup D-04. | ➖ |
| [x] | D-23 | caveman selalu aktif (jawaban sangat singkat). Bertentangan dengan D-06. | ❌ |
| [x] | D-24 | claude-mem merekam sesi dan mengingatnya di sesi berikutnya. Memakai token tambahan untuk meringkas, dan sebagian tumpang tindih dengan ingatan bawaan Claude. | ➖ |

---

## Catatan untuk Claude
- D-11 `[x]`: skill unslop dipakai sebagai pemeriksaan tambahan setelah impeccable.
- D-22 dan D-23 diatur di `.claude/settings.json` (`env`): `[x]` berarti `PONYTAIL_DEFAULT_MODE=full` / `CAVEMAN_DEFAULT_MODE=caveman`, `[ ]` berarti `off` / `manual`.
- D-24 diatur lewat `enabledPlugins` `claude-mem@thedotmack` di file yang sama.
- Kalau Bimo mengubah centang, sesuaikan pengaturan itu di sesi berikutnya.
