# Cara Kembali ke Versi Lama

Panduan ini untuk Bimo. Ikuti urutannya: **cara paling aman ada di atas**. Cara yang bisa menghapus pekerjaan ada di paling bawah.
Anda tidak harus menjalankan perintah sendiri. Cukup salin kalimat di bagian F dan tempel ke Claude.

## A. Cari versi yang bagus

Setiap simpanan di Git disebut **commit**. Cari commit terakhir yang menurut Anda masih bagus.

- **GitHub Desktop:** buka tab **History**. Klik satu commit untuk melihat apa yang berubah.
- **Terminal:** jalankan ini, lalu catat kode 7 huruf di sebelah kiri commit yang dituju.

```
git log --oneline
```

Contoh hasil: `a1b2c3d docs: add PRD`. Kode `a1b2c3d` adalah nama commit itu.

## B. Cara teraman: `git revert`

Membuat commit **baru** yang membatalkan satu perubahan. Riwayat tetap utuh dan tidak ada yang hilang. Aman untuk di-push.

```
git revert a1b2c3d
```

Ganti `a1b2c3d` dengan kode commit yang ingin dibatalkan. Untuk beberapa commit, ulangi satu per satu, mulai dari yang terbaru. Kalau commit itu hasil penggabungan (merge), minta Claude yang menjalankannya. Kalau ada pekerjaan yang belum di-commit, minta Claude menyimpannya dulu (`git stash`) sebelum pindah cabang.

## C. Kembali ke keadaan lama tanpa menghapus riwayat

Buat cabang baru dari commit lama. Pekerjaan sekarang tetap aman di cabang lama.

```
git switch -c kembali-ke-versi-lama a1b2c3d
```

Lalu:
1. Jalankan aplikasi dan tes di cabang ini. Pastikan ini versi yang Anda mau.
2. Kalau cocok, minta Claude memutuskan bersama Anda: menggabungkan (merge) cabang ini ke `main`, atau menggeser `main` ke commit lama. Claude akan menjelaskan akibat tiap pilihan; keputusan tetap di tangan Anda.
3. Kalau tidak cocok, kembali dengan `git switch main`. Tidak ada yang hilang.

## D. Cara merusak: hanya setelah bertanya ke Claude

> **PERINGATAN: dua perintah ini MENGHAPUS pekerjaan.**
> - `git reset --hard <commit>` membuang semua perubahan setelah commit itu, termasuk yang belum disimpan di commit.
> - `git push --force` (atau `--force-with-lease`) menimpa riwayat di GitHub. Orang lain atau perangkat lain bisa kehilangan pekerjaan.
>
> **Sebelum memakainya:**
> 1. **Tanya Claude dulu.** Jangan jalankan sendiri.
> 2. **Buat cadangan.** Tanggal hari ini sebagai nama:
>    ```
>    git branch backup-2026-12-13
>    ```
> 3. Pastikan semua pekerjaan sudah di-commit atau sengaja ingin dibuang.
>
> Setelah ada cadangan, barulah:
> ```
> git reset --hard a1b2c3d
> ```
> Dan hanya jika benar-benar perlu menyamakan GitHub:
> ```
> git push --force-with-lease
> ```
> Kalau menyesal, kembali ke cadangan: `git reset --hard backup-2026-12-13`.

## E. Beri tag di tiap fase selesai

Tag adalah label tetap untuk satu titik di riwayat. Setelah sebuah fase disetujui, minta Claude menjalankan:

```
git tag phase-1-done
git push origin phase-1-done
```

Ganti angka sesuai fase (`phase-2-done`, dst.). Kembali ke tag semudah membuat cabang dari tag itu (aman, seperti bagian C):

```
git switch -c kembali-ke-fase-1 phase-1-done
```

Lihat semua tag: `git tag`.

## F. Kalimat untuk ditempel ke Claude

```
Ada yang salah dan saya mau kembali ke versi lama. Baca docs/REVERT.md.
Tunjukkan 10 commit terakhir (git log --oneline), lalu bantu saya memilih.
Pakai cara paling aman dulu (git revert atau cabang baru). Jangan menjalankan
perintah yang menghapus pekerjaan (reset keras atau push paksa) tanpa izin
saya, dan buat cabang cadangan lebih dulu.
```
