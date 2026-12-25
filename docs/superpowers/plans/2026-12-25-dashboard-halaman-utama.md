# Halaman Utama Dashboard Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ganti halaman utama dashboard dengan peta bubble StudyKids → Backend dan Progres, sesuai rancangan.

**Architecture:** Server `scripts/dashboard.mjs` tetap membaca file project; parser baru (data Backend dan status fase) dipisah ke `scripts/dashboard-data.mjs` supaya bisa dites. `scripts/dashboard.html` tetap satu berkas, tampilan petanya diganti.

**Tech Stack:** Node (tanpa dependensi), HTML, CSS, SVG, JavaScript biasa, vitest.

**Spec:** `docs/superpowers/specs/2026-12-25-dashboard-halaman-utama-design.md`

## Global Constraints

- Tanpa dependensi baru. `src/` tidak disentuh.
- Alamat data (endpoint) dan fungsi server yang ada tidak berubah; `state()` hanya menambah isian.
- Semua teks dashboard Bahasa Indonesia sederhana.
- Fungsi lama tetap ada: centang tes, tulis bug dan catatan, ide, masukan, usul fitur, baca dokumen, peringatan gerbang.
- Lebar 360px sampai laptop. Animasi mati kalau "kurangi gerakan" aktif.
- Warna: cream `#FFFDF7`, sand `#F5EFE0`, coral `#FF6B6B`, ocean `#3B82F6`, mint `#10B981`, amber `#F59E0B`, violet `#8B5CF6`; teks gelap. Huruf Fredoka dan Nunito.
- Hanya StudyKids: nama project, lokasi file, judul Indonesia, dan nama fase ada di satu objek `CONFIG`.
- Tes (`npm test`) dijalankan di `/gate`, bukan per task (aturan `CLAUDE.md`). Per task cukup `node --check scripts/dashboard.mjs`.
- Satu task per sesi. Satu commit per task.

## Review Focus

- File atau folder sumber tidak ada atau kosong (skill tanpa `SKILL.md`, frontmatter tanpa `description`): item tetap tampil dengan nama foldernya, dashboard tidak error.
- File berakhiran CRLF dan ber-BOM: frontmatter dan kotak centang tetap terbaca.
- Teks project berisi `<`, `&`, atau tanda kutip: tampil sebagai teks, bukan jadi kode HTML.
- Layar 360px dengan Progres terbuka penuh (30+ task): bisa digeser dan dicubit, bubble perintah tidak menutupi pop up.
- File berubah saat dashboard terbuka (Claude sedang bekerja): muat ulang data tidak menutup bagian yang sedang dibuka.

---

### Task 1: Mockup yang bisa diklik (gerbang: disetujui Bimo)

**Files:**
- Create: `docs/superpowers/mockups/dashboard-mockup.html`
- Modify: `docs/TES-BIMO.md` (baris `[ ]`)

**Interfaces:**
- Produces: bentuk bubble, posisi, warna, dan animasi yang ditiru Task 3-6.

- [x] **Step 1:** Buat satu berkas mandiri dengan data contoh: bubble tengah berlingkaran persen, buka-tutup Backend dan Progres, sub-jaringan Backend, pohon Progres, pop up, bubble perintah, hover 0,5 detik, zoom dan cubit.
- [x] **Step 2:** Cek skripnya tidak error. Catat di `docs/TES-BIMO.md` sebagai `[ ]`, jalankan `npm run progres`, commit `docs: mockup halaman utama dashboard`.
- [x] **Step 3:** Bimo membuka berkas dan mencoba. Task 2 baru dimulai setelah Bimo OK.

### Task 2: Data Backend dan status fase

**Files:**
- Create: `scripts/dashboard-data.mjs`, `scripts/dashboard-data.d.mts`, `tests/dashboard/data.test.ts`
- Modify: `scripts/dashboard.mjs` (`state()`)

**Interfaces:**
- Produces:
  - `parseFrontmatter(text: string): { name?: string; description?: string; model?: string }`
  - `readBackend(root: string): { skills: Item[]; agents: Item[]; commands: Item[] }`, `Item = { name: string; description: string; own: boolean }`
  - `phaseComplete(features: {done:boolean}[], tasks: {done:boolean; text:string; subs:{done:boolean}[]}[]): boolean`
  - `state()` mendapat `backend` (hasil `readBackend`) dan `complete: boolean` di tiap anggota `phases`.
- `own` benar untuk: skills `studykids-*`, agents `opus-worker` dan `toy-tester`, semua commands.

- [x] **Step 1: Tulis tes**

```ts
it('reads CRLF frontmatter with BOM', () => {
  expect(parseFrontmatter('\uFEFF---\r\nname: a\r\ndescription: B: c\r\n---\r\nx')).toEqual({ name: 'a', description: 'B: c' });
});
it('returns {} without frontmatter', () => expect(parseFrontmatter('# x')).toEqual({}));
it('falls back to folder name and empty description', () => {
  // root sementara berisi .claude/skills/kosong/ tanpa SKILL.md
  expect(readBackend(root).skills).toEqual([{ name: 'kosong', description: '', own: false }]);
  expect(readBackend(root).agents).toEqual([]);
});
it('phase is not complete while a task or sub-task is open', () => {
  const f = [{ done: true }];
  expect(phaseComplete(f, [{ done: false, text: 'T3b variasi', subs: [] }])).toBe(false);
  expect(phaseComplete(f, [{ done: true, text: 'T4 Art', subs: [{ done: false }] }])).toBe(false);
});
it('ignores the gate task itself', () => {
  expect(phaseComplete([{ done: true }], [{ done: false, text: 'T9 /gate 2 dan tag', subs: [] }])).toBe(true);
});
```

- [x] **Step 2:** Implementasi. Task gate dikenali dari awal judulnya (`/gate` atau `Gerbang`), karena task lain juga menyebut "/gate" di rinciannya; cek bahwa baris gate di `docs/PROGRES.md` Fase 2 memang menyebut `/gate`.
- [x] **Step 3:** `npx vitest run tests/dashboard` → PASS (hanya berkas ini). `npm run dashboard`, buka `/api/state`: ada `backend` dan `complete`.
- [x] **Step 4:** Commit `feat: data backend dashboard`.

### Task 3: Peta utama dan pohon Progres

**Files:**
- Modify: `scripts/dashboard.html` (`GROUPS_DEF`, `buildGraph`, `nodeSvg`, `vBeranda`, klik; hapus kode pengelompokan per mapel yang tidak terpakai)

**Interfaces:**
- Consumes: `state().phases[].complete`.
- Produces: `CONFIG` (objek di atas skrip); `OPEN: Set<string>` berisi id bubble yang terbuka (`root`, `progres`, `backend`, `p2`, `t:2:3`); `buildGraph(): {nodes, edges}` membaca `OPEN`.

- [x] **Step 1:** Bubble tengah `root`, lingkaran = `Math.round(fitur selesai / semua fitur Fase 1-6 * 100)`. Klik membuka dan menutup `progres` dan `backend`.
- [x] **Step 2:** Progres → Fase → task → sub-task ke bawah. Fase tanpa task menampilkan fiturnya. Klik fase mengisi `FOCUS: string | null` (misal `p2`): hanya fase itu, task ke bawah, sub-task di samping; klik bubble fase, "Kembali", atau Esc mengosongkannya (Task 4 memakai `FOCUS` yang sama). Task berjalan (`curTaskIdx`) bergaris tepi dan "sedang dikerjakan". Judul pendek; pop up: judul, status, tombol "detail" untuk teks lengkap.
- [x] **Step 3:** `load()` ulang tidak mengosongkan `OPEN`.
- [x] **Step 4:** Cek di browser: persen, buka-tutup, pop up, outline. Commit `feat: peta utama dan progres di dashboard`.

### Task 4: Pohon Backend

**Files:**
- Modify: `scripts/dashboard.html`

**Interfaces:**
- Consumes: `state().backend`, `state().ideas`, `state().phases`, `state().tambahan`, `OPEN`.
- Produces: `CONFIG.titles: Record<string, {title: string; desc: string}>`, kunci `skill:studykids-toy`, `agent:toy-tester`, `command:next`, dan seterusnya.

- [x] **Step 1:** Anak Backend: Ide, Fitur, Skills, Agents, Alur kerja, Commands. Klik anak masuk ke tampilan fokus: `FOCUS: string | null` (id cabang); `buildGraph()` mengembalikan hanya cabang itu di tengah dan isinya (memakai `layout()` yang ada). Klik bubble tengah, "Kembali", atau Esc mengosongkan `FOCUS`.
- [x] **Step 2:** Isi `CONFIG.titles` untuk 4 skill `studykids-*`, 2 agent, 7 command. Tanpa judul: nama asli. Item `own:false` masuk bubble "Skill lain" / "Agent lain".
- [x] **Step 3:** Alur kerja: urutan tetap `/next` → `/tes` → OK → `/close` → (akhir fase) `/gate` → `/phase`.
- [x] **Step 4:** Bubble **+** di Ide (`POST /api/idea/add`) dan Fitur (`POST /api/fitur/add`) dengan kotak tulis di pop up.
- [x] **Step 5:** Cek di browser, termasuk satu ide berisi `<b>&"`. Commit `feat: pohon backend di dashboard`.

### Task 5: Bubble perintah dan run

**Files:**
- Modify: `scripts/dashboard.html` (`cmdBar`, `.fabs`, `fabUpdate`)

**Interfaces:**
- Consumes: `state().phases[].complete`, `state().tags`, `state().tes`; `/api/app`, `/api/app/start`, `/api/app/stop`.

- [x] **Step 1:** Kolom bubble di kanan: run (▶ mati, ■ hidup, "menyalakan"), bubble kecil "buka" saat hidup, lalu `/tes` (hanya kalau ada yang menunggu), `/next`, `/cont`, `/gate N`, `/phase N`, `/close`. Klik menyalin teks.
- [x] **Step 2:** Aturan abu-abu, dengan `wait = tes.gateClosed`, `closing` = fase pertama `complete` tanpa tag `phase-N-done`: `/next` mati jika `wait || closing`; `/cont` mati jika `wait`; `/gate` dan `/phase` mati jika tidak `closing`.
- [x] **Step 3:** Cek salin tiap perintah, run lalu stop. Commit `feat: bubble perintah dashboard`.

### Task 6: Panel, hover, zoom, warna, responsif

**Files:**
- Modify: `scripts/dashboard.html`, `PRODUCT.md`

- [x] **Step 1:** Hapus bar menu atas. Bubble kecil Tes dan bug (dengan angka), Masukan, Dokumen membuka panel di atas peta berisi `vBug()`, `vIde()`, `vDokumen()`. Peringatan gerbang di pojok.
- [x] **Step 2:** Tooltip bubble setelah 500 ms diam (ganti `<title>` SVG).
- [x] **Step 3:** Zoom beranimasi ke bagian yang dibuka dan balik; cubit dua jari; hilangkan `min-width:640px` yang mengenai `#gsvg`; matikan animasi saat `prefers-reduced-motion`.
- [x] **Step 4:** Terapkan warna dari Global Constraints.
- [x] **Step 5:** Perbarui `PRODUCT.md`, `graphify update .` dan `/graphify . --update`, tambah baris `[ ]` di `docs/TES-BIMO.md`, `npm run progres`, commit `feat: tampilan baru dashboard`. (`/graphify . --update` dilewati: 187 file berubah, butuh banyak subagent.)
- [ ] **Step 6:** Bimo mencoba daftar "bukti selesai" di rancangan.
