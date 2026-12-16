# Prompt Siap Pakai untuk Bimo

Salin satu blok, tempel ke Claude Code. Setiap prompt menyuruh Claude membaca `CLAUDE.md`, `docs/PRD.md`, dan `docs/FITUR.md` sendiri, jadi Anda tidak perlu menjelaskan ulang.
Model: **otomatis**. Command di bawah memakai Sonnet sendiri dan mengoper tugas berat ke agent `opus-worker` (Opus) sesuai tabel `docs/PRD.md` §12. Anda tidak perlu memilih model. Ganti bagian dalam `[kurung siku]` sesuai kebutuhan.

**Alur harian:** `/cont` (pagi) → task selesai → `/clear` → `/next` → task selesai → `/clear` → `/next` … → `/close`. Satu task, satu sesi, supaya hemat token.

## Command singkat (ketik di Claude Code)

| Command | Fungsi |
|---|---|
| `/start` | Mulai proyek: baca dokumen, buat rencana fase yang berjalan |
| `/next` | Kerjakan satu task berikutnya di fase yang sedang berjalan, lalu `/clear` |
| `/cont` | Lanjutkan task terakhir dari hari sebelumnya, lalu `/clear` |
| `/close` | Tutup hari: tes, centang FITUR.md, commit, push, ringkasan |
| `/gate N` | Reviewer (Opus) memeriksa Fase N terhadap kriteria PRD (biasanya di akhir fase) |
| `/phase N` | Selesaikan Fase N, beri tag, siapkan fase berikutnya. Hanya jika semua task Fase N sudah `[x]` (`/phase 0` untuk mulai Fase 1) |

Isi command ada di `.claude/commands/`. Prompt panjang di bawah tetap bisa disalin manual.

## Mulai proyek

```
Mulai kerja di proyek StudyKids. Baca CLAUDE.md, docs/PRD.md, dan docs/FITUR.md.
Pakai Sonnet. Cari fase yang sedang berjalan dari fitur yang belum dicentang di FITUR.md.
Jangan menulis kode dulu. Tulis rencana singkat untuk fase itu (langkah dan cara memeriksanya),
tanyakan hal yang tidak jelas, dan tunggu persetujuan saya.
```

## Lanjut besok

```
Lanjutkan StudyKids dari kemarin. Baca CLAUDE.md, docs/FITUR.md, lalu bagian terkait di docs/PRD.md.
Pakai Sonnet. Lihat git log dan git status untuk tahu posisi terakhir.
Laporkan dalam 5 baris: sudah apa, belum apa, langkah berikutnya. Lalu kerjakan langkah berikutnya.
Kalau ada yang tidak jelas, tanya saya.
```

## Tutup hari

```
Saya selesai untuk hari ini. Pakai Sonnet.
1. Jalankan npm test dan npm run build, laporkan hasilnya apa adanya.
2. Perbarui centang di docs/FITUR.md hanya untuk fitur yang benar-benar selesai.
3. Commit pekerjaan hari ini dan push ke GitHub.
4. Tulis ringkasan 5 baris untuk besok: sudah apa, sedang apa, masalah yang ada,
   langkah pertama besok, dan hal yang perlu saya putuskan.
```

## Mulai fase baru

```
Fase [nomor] sudah selesai dan saya setujui. Baca CLAUDE.md dan docs/PRD.md §10, §11.
Pakai Sonnet (Opus hanya jika PRD §12 mewajibkan).
1. Periksa gerbang fase: tes lulus, build bersih, dicek di HP dan iPad. Laporkan.
2. Jika lulus, beri tag git phase-[nomor]-done, lalu buat rencana untuk Fase [nomor+1].
3. Ingatkan saya menjalankan /clear sebelum mulai mengerjakannya.
```

## Tambah fitur

```
Saya menambah fitur di bagian "Tambahan" docs/FITUR.md. Baca CLAUDE.md, docs/FITUR.md, dan docs/PRD.md §4, §5, §13.
Pakai Sonnet. Beri id fitur, tentukan fase yang tepat, dan periksa apakah mengubah harga, data, atau jadwal.
Laporkan: apa yang akan berubah di PRD dan FITUR.md, perkiraan ukuran pekerjaan, dan apakah di luar fase sekarang.
Jangan mengerjakan sebelum saya setuju.
```

## PRD berubah

```
Saya mau mengubah PRD: [tulis perubahannya].
Baca CLAUDE.md dan docs/PRD.md §13. Pakai Sonnet.
Ubah PRD dulu, lalu docs/FITUR.md dan CLAUDE.md jika terpengaruh. Pastikan angka (harga, 12 bulan, 3 bulan, maksimal 4 anak)
tetap sama di semua file. Satu commit docs:, jangan ubah kode. Laporkan apa saja yang berubah.
```

## Tambah repo baru

```
Saya mencentang repo baru di docs/Repo_Pilihan.md: [nama repo].
Baca CLAUDE.md, docs/PRD.md §13, dan docs/Repo_Pilihan.md. Pakai Sonnet. Ikuti lima langkah:
1. Periksa isi repo (bukan hanya deskripsinya).
2. Periksa tumpang tindih atau konflik dengan yang sudah terpasang.
3. Laporkan manfaat, risiko, dan dampak ke token. Tunggu persetujuan saya.
4. Setelah saya setuju, pasang.
5. Catat hasilnya di docs/Repo_Pilihan.md.
```

## Ada bug

```
Ada bug: [jelaskan apa yang terlihat dan di layar mana].
Baca CLAUDE.md. Pakai Sonnet. Tulis tes yang menggagalkan bug itu lebih dulu, perbaiki sekecil mungkin, lalu
jalankan npm test dan npm run build. Jika dua percobaan gagal, berhenti dan laporkan; PRD §12 membolehkan Opus untuk kasus itu.
Laporkan penyebab, perbaikan, dan hasil tes.
```

## Kembali ke versi lama

```
Ada yang salah dan saya mau kembali ke versi lama. Baca docs/REVERT.md.
Tunjukkan 10 commit terakhir (git log --oneline), lalu bantu saya memilih.
Pakai cara paling aman dulu (git revert atau cabang baru). Jangan menjalankan perintah yang menghapus pekerjaan
(reset keras atau push paksa) tanpa izin saya, dan buat cabang cadangan lebih dulu.
```

## Coba di HP atau iPad

HP/iPad dan laptop harus di WiFi yang sama. Ketik di terminal laptop (bukan di chat):

```
npm run dev -- --host
```

Buka alamat di baris `Network:` (misalnya `http://192.168.1.23:5173/`) di browser HP/iPad. Jangan pakai yang `localhost`.
Kalau tidak terbuka: di pop-up firewall Windows klik Allow access, centang Private networks (atau izinkan Node.js di Windows Security > Firewall).

## Cek sebelum merge

```
Saya mau menggabungkan cabang [nama cabang] ke main. Baca CLAUDE.md dan docs/PRD.md §10. Pakai Sonnet.
Jalankan npm test, npm run build, dan npm run e2e. Periksa: tidak ada rahasia di diff, tidak ada tes yang dihapus,
tidak ada pekerjaan di luar fase, dan fitur yang selesai sudah dicentang di docs/FITUR.md.
Laporkan lulus atau tidak. Jangan merge sebelum saya bilang boleh.
```
