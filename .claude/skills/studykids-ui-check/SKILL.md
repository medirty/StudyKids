---
name: studykids-ui-check
description: Memeriksa tampilan halaman atau mainan StudyKids terhadap aturan UI PRD §8 (mobile first, kotak sama rata, teks singkat, animasi ringan). Pakai sebelum menyatakan UI selesai.
---
# Cek UI StudyKids

Pakai Sonnet. Hanya memeriksa dan melaporkan, perbaiki hanya bagian yang diminta.

## Daftar cek (PRD §8)
1. **Lebar layar:** 360, 768 (iPad), dan 1280 px. Tidak ada scroll horizontal, tidak ada teks terpotong atau tumpang tindih.
2. **Kotak dan kartu:** ukuran sama rata dan sejajar dalam satu baris atau grid.
3. **Teks:** singkat, tidak ada kalimat panjang atau layar penuh tulisan.
4. **Target sentuh:** minimal sekitar 48 px untuk tombol dan area geser.
5. **Animasi:** ringan (transform dan opacity), tidak ada loop berat. Hormati `prefers-reduced-motion`.
6. **Jawaban salah:** nada lembut, tidak ada kata "Salah!".
7. **Teks aplikasi:** Bahasa Inggris dan terpisah dari logika.
8. **Alur:** tidak berputar, tidak ada langkah yang tidak perlu. Halaman baru harus punya mockup yang disetujui Bimo.
9. **Performa:** pantau anggaran PRD §9.
10. **Gambar adalah tombolnya** (Explore dan Challenge): tidak ada tombol kembar di bawah adegan, tombol hanya tab, Check, Next, 🔊. Benda pilihan bercincin, paling banyak sekitar 5 benda yang bisa diketuk per adegan.
11. **Satu layar per tab:** tiap pembahasan jadi tab, satu adegan, tanpa scroll ke bawah untuk pindah materi.
12. **Gaya dan gerak** (Math, GP, Art kelas 1-3 yang sudah dikerjakan ulang): buku pop-up, latar pucat dan diam, animasi menjelaskan isi dan tidak membocorkan jawaban.

## Cara
- Jalankan `npm run dev` dan buka dengan Playwright (alat browser yang tersedia) pada tiga lebar di atas, ambil screenshot.
- Laporkan per butir: lulus atau gagal, disertai tempat masalahnya.
- Pengecekan di HP dan iPad sungguhan tetap dilakukan Bimo, tandai "menunggu Bimo".
