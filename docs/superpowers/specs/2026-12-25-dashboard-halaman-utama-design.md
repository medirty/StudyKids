# Rancangan: halaman utama dashboard baru

Tanggal: 2026-12-25. Sumber: `docs/Dashboard Project Development.md` (termasuk dua gambar coretan di dalamnya).

## Tujuan
Bimo (bukan programmer) bisa melihat progres project dan task yang sedang dikerjakan dalam satu peta bubble, tanpa istilah teknis dan tanpa pindah halaman.

## Cakupan
- Hanya StudyKids. Nama project, lokasi file, dan nama fase dikumpulkan di satu tempat di kode supaya nanti mudah dipindah ke project lain.
- Di luar cakupan: aplikasi belajar (`src/`), dependensi baru, dashboard yang menjalankan perintah Claude sendiri, mengubah isi skills, agents, atau commands dari dashboard.
- Gagal kalau: fungsi lama hilang (centang tes, tulis bug, catatan, ide, masukan, usul fitur, baca dokumen, peringatan gerbang), atau tidak bisa dipakai di layar 360px.

## Cara yang dipertimbangkan
1. **Ganti halaman utama di dashboard sekarang (dipilih Bimo).** Pembaca file dan alamat data yang ada dipakai lagi. Versi lama bisa dikembalikan lewat Git.
2. Dashboard baru di samping yang lama. Bisa dibandingkan, tapi dua tampilan harus dirawat.
3. Menambal tampilan sekarang. Ditolak: susunan halaman utamanya berbeda.

Tombol perintah: **menyalin teks** (dipilih Bimo). Menjalankan langsung ditolak karena Claude tidak bisa meminta izin di tengah jalan.

## Tampilan

```
                                              (▶)  run / stop
                    ( StudyKids ◔ )           (/next)
                     /            \           (/cont)
              (Backend)          (Progres)    (/gate)
               /  |  \             |          (/phase)
          Ide Fitur Skills ...   Fase 1..6    (/close)
                                   |
                                 task ─ sub-task
```

### Awal
- Satu bubble "StudyKids" di tengah. Lingkarannya terisi sesuai persen fitur selesai dari Fase 1-6 (`docs/FITUR.md`); penuh = 100%.
- Klik bubble: **Backend** dan **Progres** keluar ke bawah dengan animasi. Klik lagi: keduanya masuk kembali.

### Backend
- Anak: Ide, Fitur, Skills, Agents, Alur kerja, Commands.
- Klik salah satu: peta "masuk" ke bagian itu (tampilan fokus, masukan Bimo): bubble bagian itu pindah ke tengah, isinya mengelilingi seperti graphify, bagian lain disembunyikan, tanpa memuat halaman baru. Klik bubble tengah, tombol "Kembali", atau Esc: kembali ke Backend.
- Klik satu isi: pop up detail.
- Fitur dikelompokkan dulu per fase ditambah "Tambahan" (diminta Bimo setelah mencoba); klik kelompok untuk melihat fiturnya.
- Bubble **+** melayang hanya ada di Ide dan Fitur (menyimpan ke `docs/Ideas.md` dan bagian "Tambahan" `docs/FITUR.md`). Skills, Agents, Alur kerja, Commands hanya dibaca.
- Sumber: Ide dari `docs/Ideas.md`; Fitur dari `docs/FITUR.md`; Skills dari `.claude/skills/*/SKILL.md`; Agents dari `.claude/agents/*.md`; Commands dari `.claude/commands/*.md` (nama dan keterangan saja, hanya milik project ini).
- Alur kerja: urutan tetap `/next` → Bimo mencoba (`/tes`) → OK → `/close`, dan di akhir fase `/gate` → `/phase`.

### Teks di bubble (dipilih Bimo: campuran)
- Skills, agents, dan commands milik StudyKids (skills `studykids-*`, agents `opus-worker` dan `toy-tester`, semua commands): judul dan penjelasan Indonesia sederhana yang ditulis sekali, disimpan di satu tempat di kode.
- Item milik project yang belum punya judul: tampil dengan nama aslinya.
- Skills dan agents dari luar: dikumpulkan dalam bubble "Skill lain" dan "Agent lain", keterangan asli.
- Task dan sub-task: judul pendek otomatis. Pop up menampilkan judul itu, status, dan tombol "detail" untuk teks teknis lengkap.

### Progres
- Progres → Fase → task → sub-task, pohon ke bawah. Semua task tiap fase tampil.
- Sumber task: `docs/PROGRES.md`. Fase yang belum punya task di sana menampilkan fiturnya.
- Klik satu fase: masuk ke tampilan fokus fase itu (masukan Bimo): fase di atas, task ke bawah, sub-task di samping, bagian lain disembunyikan. Klik bubble fase, "Kembali", atau Esc: kembali ke Progres.
- Klik task: pop up detail. Task yang sedang berjalan diberi garis tepi dan tulisan "sedang dikerjakan".
- Klik bubble Progres lagi: kembali.

### Bubble perintah (kanan, melayang)
- Paling atas run: satu bubble, ▶ saat mati, ■ saat hidup. Saat menyala, web app terbuka otomatis dan ada bubble kecil "buka".
- Di bawahnya, menyalin teks: `/tes` (hanya muncul kalau ada yang menunggu), `/next`, `/cont`, `/gate N`, `/phase N`, `/close`.
- Abu-abu: `/next` kalau gerbang tes tertutup atau fase sudah 100% tapi belum ditutup; `/cont` kalau gerbang tes tertutup; `/gate` dan `/phase` kalau fase belum 100%.
- "Fase 100%" untuk tombol (keputusan Claude): semua fitur fase itu di `docs/FITUR.md` dicentang **dan** semua task serta sub-task-nya di `docs/PROGRES.md` selesai, kecuali task gate itu sendiri. Persen di bubble tengah tetap dihitung dari fitur.

### Panel di atas peta
- Tes dan bug, Masukan, dan Dokumen dibuka sebagai panel di atas peta, lewat bubble kecil. Isinya sama dengan tab sekarang. Bar menu atas dihapus.
- Peringatan "ada yang menunggu kamu" tetap terlihat di pojok.

### Interaksi
- Kursor diam 0,5 detik di bubble: bubble kecil berisi penjelasan fungsinya.
- Zoom masuk ke bagian yang dibuka dan keluar saat kembali, dengan animasi. Zoom scroll, geser, dan cubit dua jari di HP.
- Kalau perangkat diatur "kurangi gerakan", animasi dimatikan.
- Responsif dari 360px sampai layar besar.

### Warna
Mengikuti aplikasi: latar krem dan pasir, aksen coral, ocean, mint, amber, violet (dari tema di `src`), huruf Fredoka dan Nunito. Teks tetap gelap supaya terbaca.

## Teknis (diputuskan Claude)
- Tetap satu `scripts/dashboard.html` + `scripts/dashboard.mjs`, tanpa dependensi.
- Server menambah data skills, agents, commands. Alamat data lama tidak berubah.

## Urutan pengerjaan dan bukti selesai
1. Mockup yang bisa diklik (data contoh), disetujui Bimo dulu.
2. Halaman utama dengan data asli.
3. Bimo mencoba: bubble tengah dan persennya; buka tutup Backend dan Progres; pop up task; tambah satu ide; salin tiap perintah; run lalu stop; semua fungsi lama di panel; tampilan di lebar 360px dan laptop.
