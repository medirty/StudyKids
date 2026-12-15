# Repo Pilihan StudyKids

Sumber: https://github.com/stars/medirty/lists/bimo-skills (41 repo, diperbarui 15 Des 2026; daftar privat, dibaca lewat akun GitHub Anda).

## Cara pakai
- Ganti `[ ]` menjadi `[x]` di kolom **Pakai** untuk repo yang mau dipasang. Kosongkan kalau tidak.
- Kolom **Saran** adalah rekomendasi Claude. Itu bukan keputusan; keputusan ada di kolom Pakai.
- Kolom **Status** menunjukkan apakah repo sudah terpasang di Claude Code Anda sekarang.
- Rekomendasi ditulis dari deskripsi repo di GitHub, belum dari membaca isi kodenya. Sebelum dipasang, Claude akan memeriksa isinya dulu.

Arti Saran: ⭐ = sangat disarankan, 👍 = berguna, ➖ = opsional, ❌ = tidak relevan untuk StudyKids.

---

## A. Proses kerja dan kualitas kode (inti proyek)

| Pakai | Repo | Fungsi singkat | Saran | Status |
|---|---|---|---|---|
| [x] | [obra/superpowers](https://github.com/obra/superpowers) | Alur kerja: brainstorming, rencana, TDD, debugging, review. Cocok dengan aturan "bertahap dan bebas bug". | ⭐ | Terpasang |
| [x] | [multica-ai/andrej-karpathy-skills](https://github.com/multica-ai/andrej-karpathy-skills) | Satu file CLAUDE.md untuk mencegah kebiasaan buruk AI saat menulis kode. | ⭐ | Terpasang |
| [ ] | [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail) | Membuat agent menulis kode seminimal mungkin. Cocok untuk tujuan "kode efisien, kurang refactor". | 👍 | Belum |
| [ ] | [mattpocock/skills](https://github.com/mattpocock/skills) | Kumpulan skill engineering dari Matt Pocock (TypeScript). | 👍 | Belum |
| [x] | [anthropics/skills](https://github.com/anthropics/skills) | Skill resmi Anthropic (dokumen, desain, dll). | 👍 | Sebagian terpasang |
| [ ] | [affaan-m/ECC](https://github.com/affaan-m/ECC) | Sistem besar: skill, memori, keamanan. Banyak tumpang tindih dengan superpowers. | ➖ | Belum |
| [ ] | [google/elephant-goldfish-model](https://github.com/google/elephant-goldfish-model) | Plugin untuk mendesain dan mereview software dengan agent. | ➖ | Belum |
| [ ] | [google-research/harness2](https://github.com/google-research/harness2) | Tanpa deskripsi, kemungkinan riset harness agent. | ❌ | Belum |
| [ ] | [msitarzewski/agency-agents](https://github.com/msitarzewski/agency-agents) | Banyak agent ahli siap pakai (frontend, komunitas, dll). Bisa jadi bahan "agent khusus proyek". | ➖ | Belum |

## B. Hemat token dan konteks (aturan "irit token")

| Pakai | Repo | Fungsi singkat | Saran | Status |
|---|---|---|---|---|
| [x] | [microsoft/TokenEconomizer](https://github.com/microsoft/TokenEconomizer) | Mengurangi biaya token Claude Code secara otomatis. | ⭐ | Terpasang |
| [ ] | [JuliusBrussee/caveman](https://github.com/JuliusBrussee/caveman) | Jawaban dan output tool lebih pendek, hemat token. | 👍 | Belum |
| [ ] | [thedotmack/claude-mem](https://github.com/thedotmack/claude-mem) | Ingatan antar sesi, berguna untuk prompt "lanjut besok". | 👍 | Belum |
| [x] | [Graphify-Labs/graphify](https://github.com/Graphify-Labs/graphify) | Mengubah kode dan dokumen menjadi knowledge graph agar agent tidak membaca semua file. | ➖ | Terpasang (skill `/graphify`, tanpa hook) |
| [ ] | [cheaper-inference/OmniRoute](https://github.com/cheaper-inference/OmniRoute) | Router model gratis dan murah. Rumit, dan Anda memakai langganan Pro. | ❌ | Belum |

## C. UI, UX, dan desain (aturan "UI rapi, menarik, tidak seperti template AI")

| Pakai | Repo | Fungsi singkat | Saran | Status |
|---|---|---|---|---|
| [x] | [pbakaus/impeccable](https://github.com/pbakaus/impeccable) | Perintah desain (polish, critique, audit) untuk merapikan UI. | ⭐ | Terpasang |
| [ ] | [heydamir/unslop](https://github.com/heydamir/unslop) | Mengubah UI yang terlihat "buatan AI" menjadi desain yang layak. | 👍 | Belum |
| [ ] | [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) | Arahan seni, gambar referensi, dan cek di browser. | 👍 | Belum |
| [ ] | [FortAwesome/Font-Awesome](https://github.com/FortAwesome/Font-Awesome) | Ikon SVG. Ada versi gratis, tapi bisa menambah ukuran aplikasi jika tidak dipilih per ikon. | ➖ | Belum |

## D. Testing dan keamanan (aturan "bebas bug")

| Pakai | Repo | Fungsi singkat | Saran | Status |
|---|---|---|---|---|
| [x] | [microsoft/playwright](https://github.com/microsoft/playwright) | Tes otomatis di browser, termasuk ukuran layar HP. | ⭐ | MCP terpasang |
| [x] | [cloudflare/security-audit-skill](https://github.com/cloudflare/security-audit-skill) | Audit keamanan bertahap. Penting karena ada pembayaran dan data anak. | 👍 | Terpasang |
| [ ] | [web-infra-dev/midscene](https://github.com/web-infra-dev/midscene) | Tes E2E dengan bahasa biasa; agent melihat layar lewat gambar. Butuh model visi berbayar per langkah, sementara Playwright dan `toy-tester` sudah cukup. | ➖ | Belum |

## E. Marketing (AI agent marketing dan promosi)

| Pakai | Repo | Fungsi singkat | Saran | Status |
|---|---|---|---|---|
| [x] | [coreyhaines31/marketingskills](https://github.com/coreyhaines31/marketingskills) | Skill copywriting, SEO, CRO, analitik. Dasar untuk agent marketing. | ⭐ | Terpasang |
| [ ] | [AgriciDaniel/claude-seo](https://github.com/AgriciDaniel/claude-seo) | Audit SEO lengkap. Berguna setelah web live. | 👍 | Belum |
| [x] | [Jakeschincariol/founder-skill](https://github.com/Jakeschincariol/founder-skill) | Menguji ide bisnis: harga, kompetitor, panel pembeli, rencana peluncuran. Cocok untuk validasi harga Rp49.900 / Rp99.900. | 👍 | Terpasang |
| [ ] | [Panniantong/Agent-Reach](https://github.com/Panniantong/Agent-Reach) | Agent bisa membaca Twitter, Reddit, YouTube, dll. Untuk riset tren konten. | ➖ | Belum |
| [ ] | [remotion-dev/remotion](https://github.com/remotion-dev/remotion) | Membuat video dengan React, untuk konten TikTok dan Reels. | ➖ | Belum |
| [ ] | [remotion-dev/skills](https://github.com/remotion-dev/skills) | Skill agent untuk Remotion. Dipasang bersama Remotion. | ➖ | Belum |
| [ ] | [doorlessai/stickman-video-director](https://github.com/doorlessai/stickman-video-director) | Video animasi stickman dari naskah, untuk Shorts dan TikTok. | ➖ | Belum |
| [ ] | [lemomo-ai/lemo-opuscar](https://github.com/lemomo-ai/lemo-opuscar) | Gaya film yang dibuat dengan kode. | ❌ | Belum |
| [ ] | [hexgrad/kokoro](https://github.com/hexgrad/kokoro) | Suara TTS ringan. Bisa dipakai untuk suara karakter atau narasi, tapi menambah beban. | ➖ | Belum |
| [ ] | [OpenBMB/VoxCPM](https://github.com/OpenBMB/VoxCPM) | Suara AI 30 bahasa, termasuk Indonesia. Model 2B butuh GPU, tidak bisa jalan di hosting cPanel. Cocok untuk membuat file suara sekali jalan di luar server. | ➖ | Belum |

## F. Animasi penjelasan dan suara (tambahan 15 Des 2026)

| Pakai | Repo | Fungsi singkat | Saran | Status |
|---|---|---|---|---|
| [x] | [juliangarnier/anime](https://github.com/juliangarnier/anime) | Mesin animasi JavaScript ringan dengan timeline. Cocok untuk animasi penjelasan langkah demi langkah di dalam mainan. Pilih salah satu dengan GSAP. | ⭐ | Terpasang (`animejs` 5.0.1, belum dipakai di kode) |
| [ ] | [greensock/GSAP](https://github.com/greensock/GSAP) | Mesin animasi paling lengkap, gratis semua plugin. Lebih besar dan rumit daripada anime. | 👍 | Belum |
| [x] | [kyutai-labs/pocket-tts](https://github.com/kyutai-labs/pocket-tts) | Suara narasi (TTS) yang jalan di CPU biasa. Lebih ringan daripada VoxCPM; file suara dibuat sekali di luar server. | 👍 | Terpasang lewat `uvx pocket-tts` (di luar proyek). Suara aman komersial: marius, javert (CC0). |
| [ ] | [airbnb/lottie-web](https://github.com/airbnb/lottie-web) | Memutar animasi dari file After Effects. Pustaka berat dan butuh file animasi buatan desainer. | ➖ | Belum |
| [ ] | [animate-css/animate.css](https://github.com/animate-css/animate.css) | Efek CSS siap pakai. Hanya efek sederhana, dan Tailwind sudah punya animasi dasar. | ➖ | Belum |

---

## G. Tidak terkait proyek ini

| Pakai | Repo | Fungsi singkat | Saran | Status |
|---|---|---|---|---|
| [ ] | [earthtojake/text-to-cad](https://github.com/earthtojake/text-to-cad) | Desain CAD 3D. | ❌ | Belum (sudah dicopot) |
| [ ] | [wrong-nebula/sculta](https://github.com/wrong-nebula/sculta) | Mesin modeling 3D untuk agent. | ❌ | Belum |
| [ ] | [morluto/rea](https://github.com/morluto/rea) | Reverse engineering. | ❌ | Belum |
| [ ] | [gamedev-skills/awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills) | Skill game engine (Godot, Unity, Phaser, three.js, dll). Mungkin berguna untuk mini games, tapi isinya dominan engine yang tidak dipakai. | ➖ | Belum |
| [ ] | [Donchitos/Claude-Code-Game-Studios](https://github.com/Donchitos/Claude-Code-Game-Studios) | Studio game dengan 49 agent. Terlalu besar untuk proyek ini. | ❌ | Belum |

---

## Paket minimal yang disarankan Claude
Cukup 7 repo supaya ringan dan hemat token:
1. obra/superpowers (sudah ada)
2. microsoft/TokenEconomizer (sudah ada)
3. multica-ai/andrej-karpathy-skills
4. pbakaus/impeccable
5. microsoft/playwright (sudah ada)
6. coreyhaines31/marketingskills
7. cloudflare/security-audit-skill

Tambahan kalau mau: ponytail, caveman, claude-mem, unslop.

## Catatan
- Jangan pasang semua. Setiap skill menambah konteks yang dibaca tiap sesi, dan itu menambah pemakaian token.
- Pemasangan dilakukan Claude setelah Anda memilih. Anda tidak perlu menjalankan perintah apa pun sendiri.
