// Cek soal Challenge yang berulang, semua mapel. Jalankan: npm run cek-soal
// Hanya membaca dan melapor; tidak mengubah apa pun.
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const ROUND = 10; // sama dengan ROUND_SIZE di src/ui/screens/toyScreen.ts
const PLAYS = 200; // berapa kali "anak bermain dua ronde" disimulasikan

// Daftar yang urutannya diacak: urutan berbeda tetap soal yang sama.
const SHUFFLED = new Set(['options', 'tiles', 'cards', 'items', 'bins', 'spots', 'pics', 'swatches', 'words', 'letters', 'targets']);

const canon = (v, key) => {
  if (Array.isArray(v)) {
    const out = v.map(x => canon(x));
    return SHUFFLED.has(key) ? out.sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b))) : out;
  }
  if (v && typeof v === 'object') return Object.fromEntries(Object.keys(v).sort().map(k => [k, canon(v[k], k)]));
  return v;
};
const sig = q => JSON.stringify(canon({ ...q, id: undefined }));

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
