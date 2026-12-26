// Cek soal Challenge yang berulang, semua mapel. Jalankan: npm run cek-soal
// Hanya membaca dan melapor; tidak mengubah apa pun.
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const ROUND = 10; // sama dengan ROUND_SIZE di src/ui/screens/toyScreen.ts
const PLAYS = 200; // berapa kali "anak bermain dua ronde" disimulasikan

// Soal dianggap sama kalau yang ditanyakan sama, walau pilihan salahnya, urutannya, atau nomor kartunya berbeda.
const IGNORE = new Set(['id', 'options', 'swatches', 'pics', 'variant', 'tip', 'note']);
// Daftar yang urutannya diacak.
const SHUFFLED = new Set(['tiles', 'cards', 'items', 'bins', 'spots', 'words', 'letters', 'targets', 'places']);
const byText = (a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b));

const canon = (v, key, names) => {
  if (Array.isArray(v)) {
    const out = v.map(x => canon(x, undefined, names));
    return SHUFFLED.has(key) ? out.sort(byText) : out;
  }
  if (v && typeof v === 'object') {
    const entries = Object.entries(v).filter(([k]) => !IGNORE.has(k)).map(([k, x]) => [names.get(k) ?? k, canon(x, k, names)]);
    return Object.fromEntries(entries.sort((a, b) => a[0].localeCompare(b[0])));
  }
  return names.get(v) ?? v;
};
const sig = q => {
  // Nomor kartu (c0, p1, ...) hanya penanda posisi: ganti dengan isi kartunya.
  const names = new Map([...(q.items ?? []), ...(q.cards ?? [])].filter(c => c?.id).map(c => [c.id, JSON.stringify(canon(c, undefined, new Map()))]));
  // Kalau ada urutan jawaban, tiles hanya tambahan pengecoh.
  return JSON.stringify(canon(q.order ? { ...q, tiles: undefined } : q, undefined, names));
};

const server = await createServer({
  root: fileURLToPath(new URL('..', import.meta.url)),
  server: { middlewareMode: true, hmr: false, watch: null },
  appType: 'custom',
  logLevel: 'error',
});

try {
  const { TOYS } = await server.ssrLoadModule('/src/content/registry.ts');
  const { resolveToy } = await server.ssrLoadModule('/src/content/packs.ts');
  const { mulberry32 } = await server.ssrLoadModule('/src/core/rng.ts');
  const rows = [];

  for (const entry of TOYS) {
    const toy = await resolveToy(entry);
    for (const stage of entry.meta.stages) {
      const pool = new Set();
      let twins = 0;
      let again = 0;
      for (let play = 0; play < PLAYS; play++) {
        const rng = mulberry32(1000 + play * 7919); // satu rng untuk dua ronde, seperti di aplikasi
        const first = toy.generateQuestions(stage, ROUND, rng).map(sig);
        const second = toy.generateQuestions(stage, ROUND, rng).map(sig);
        for (const round of [first, second]) {
          if (new Set(round).size < round.length) twins++;
          round.forEach(s => pool.add(s));
        }
        const seen = new Set(first);
        again += second.filter(s => seen.has(s)).length;
      }
      rows.push({
        mapel: entry.meta.subject,
        mainan: entry.meta.id,
        kelas: stage,
        kembar: Math.round((twins / (PLAYS * 2)) * 100),
        ulang: again / PLAYS,
        stok: pool.size,
      });
    }
  }

  // Yang paling perlu diperbaiki di atas.
  rows.sort((a, b) => b.kembar - a.kembar || b.ulang - a.ulang || a.stok - b.stok);
  const verdict = r => (r.kembar > 0 ? 'KEMBAR' : r.ulang >= 3 ? 'SERING ULANG' : 'ok');
  const line = cells => cells.map((c, i) => String(c).padEnd([17, 16, 6, 14, 17, 6, 12][i])).join('');

  console.log(line(['MAPEL', 'MAINAN', 'KELAS', 'RONDE KEMBAR', 'ULANG DI RONDE 2', 'STOK', 'HASIL']));
  for (const r of rows) console.log(line([r.mapel, r.mainan, r.kelas, `${r.kembar}%`, `${r.ulang.toFixed(1)} dari ${ROUND}`, r.stok, verdict(r)]));

  const count = v => rows.filter(r => verdict(r) === v).length;
  console.log(`
${rows.length} pasangan mainan+kelas: ${count('KEMBAR')} KEMBAR, ${count('SERING ULANG')} SERING ULANG, ${count('ok')} ok.
RONDE KEMBAR     = persen ronde yang berisi soal sama dua kali.
ULANG DI RONDE 2 = rata-rata soal ronde kedua yang sudah muncul di ronde pertama.
STOK             = jumlah soal berbeda yang ditemukan dalam ${PLAYS * 2} ronde.`);
} finally {
  await server.close();
}
