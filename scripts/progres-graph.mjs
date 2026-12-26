// Membuat docs/PROGRES-GRAPH.html dari docs/PROGRES.md, docs/FITUR.md, docs/TES-BIMO.md.
// Jalankan: npm run progres  (tanpa dependensi, hanya Node)
import { readFileSync, writeFileSync } from 'node:fs';
import { currentPhase as findCurrentPhase } from './dashboard-data.mjs';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8').replace(/^﻿/, '').replace(/\r/g, '');
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// ---------- FITUR.md: hitungan per fase ----------
const fitur = read('docs/FITUR.md');
const phaseNames = {
  1: 'Math',
  2: 'Global Persp. + Art',
  3: 'Akun & laporan',
  4: 'Langganan',
  5: '5 mapel sisa',
  6: 'Admin & marketing',
};
const phases = {};
let cur = 0;
for (const line of fitur.split('\n')) {
  const h = line.match(/^## Fase (\d)/);
  if (h) { cur = +h[1]; phases[cur] = { done: 0, total: 0, features: [] }; continue; }
  if (/^## /.test(line)) { cur = 0; continue; }
  const c = line.match(/^\s*- \[( |x)\]/);
  if (c && cur) { phases[cur].total++; if (c[1] === 'x') phases[cur].done++; phases[cur].features.push({ done: c[1] === 'x' }); }
}
const phaseList = Object.keys(phaseNames).map((n) => {
  const p = phases[n] || { done: 0, total: 0, features: [] };
  return { n: +n, name: phaseNames[n], ...p };
});
const progres = read('docs/PROGRES.md');
const tasksOf = (n) => {
  const body = (progres.split(/^## /m).find((s) => s.startsWith(`Fase ${n}:`)) || '').split(/^### /m)[0];
  const list = [];
  for (const m of body.matchAll(/^(\s*)- \[( |x)\] /gm)) {
    const item = { done: m[2] === 'x', subs: [] };
    if (m[1] && list.length) list.at(-1).subs.push(item); else list.push(item);
  }
  return list;
};
const currentPhase = findCurrentPhase(phaseList.map((p) => ({ n: p.n, features: p.features, tasks: tasksOf(p.n) })));
for (const p of phaseList) p.state = p.n < currentPhase ? 'done' : p.n === currentPhase ? 'now' : 'todo';

// ---------- PROGRES.md: tugas fase berjalan ----------
const sec = progres.split(/^## /m).find((s) => /^Fase \d.*berjalan/.test(s)) || '';
const secTitle = sec.split('\n')[0];
const tasks = [];
for (const line of sec.split('\n')) {
  let m = line.match(/^- \[( |x)\] (T\d+\w*)\s+(.*)$/);
  if (m) { tasks.push({ id: m[2], checked: m[1] === 'x', raw: m[3], kids: [] }); continue; }
  m = line.match(/^  - \[( |x)\] (.*)$/);
  if (m && tasks.length) tasks.at(-1).kids.push({ checked: m[1] === 'x', raw: m[2] });
}
const label = (raw) => raw.replace(/`/g, '').split(/ \(|: | kelas |\. /)[0].replace(/^(Math) /, '$1 ').slice(0, 34);
const waiting = (raw) => raw.lastIndexOf('Menunggu') > raw.lastIndexOf('Disetujui');
for (const t of tasks) {
  t.title = label(t.raw);
  for (const k of t.kids) {
    k.title = label(k.raw);
    k.state = !k.checked ? 'todo' : waiting(k.raw) ? 'wait' : 'done';
  }
  const kd = t.kids.filter((k) => k.state === 'done').length;
  const kw = t.kids.filter((k) => k.state === 'wait').length;
  if (t.kids.length) {
    t.state = t.checked && kw === 0 ? 'done' : kd + kw === 0 ? 'todo' : kw && kd + kw === t.kids.length ? 'wait' : 'part';
    t.frac = `${kd + kw} dari ${t.kids.length}`;
  } else {
    t.state = t.checked ? (waiting(t.raw) ? 'wait' : 'done') : 'todo';
  }
}
// tugas pertama yang belum selesai = "sekarang"
const nowIdx = tasks.findIndex((t) => t.state !== 'done');

// ---------- TES-BIMO.md: gerbang ----------
const tes = read('docs/TES-BIMO.md');
const openChecks = (tes.match(/^\s*- \[ \]/gm) || []).length;
const posisi = (tes.match(/\*\*Posisi sekarang:(.*?)\*\*/s) || [, ''])[1].trim();
const notesSec = tes.split(/^## /m).find((s) => /^Catatan Bimo/.test(s)) || '';
const openNotes = notesSec.split('\n').filter((l) => /^\s*[-*] /.test(l) && !/\(tester\)|\(DITUNDA\)/.test(l)).length;
const waitingKids = tasks.flatMap((t) => t.kids.filter((k) => k.state === 'wait').map((k) => k.title));

// ---------- HTML ----------
const totalDone = phaseList.reduce((a, p) => a + p.done, 0);
const totalAll = phaseList.reduce((a, p) => a + p.total, 0);
const pct = (d, t) => (t ? Math.round((d / t) * 100) : 0);
const ICON = { done: '✓', wait: '⏳', part: '◐', todo: '○', now: '▶' };
const NAME = { done: 'Selesai', wait: 'Menunggu Bimo', part: 'Sedang jalan', todo: 'Belum', now: 'Fase sekarang' };

const pipe = phaseList.map((p, i) => `
  <div class="ph ${p.state}">
    <div class="phn">${ICON[p.state]} Fase ${p.n}</div>
    <div class="phname">${esc(p.name)}</div>
    <div class="bar"><i style="width:${pct(p.done, p.total)}%"></i></div>
    <div class="phc">${p.done} dari ${p.total} fitur</div>
  </div>${i < 5 ? '<div class="arr">→</div>' : ''}`).join('');

const taskHtml = tasks.map((t, i) => {
  const st = i === nowIdx && t.state === 'todo' ? 'next' : t.state;
  const kids = t.kids.map((k) => `<span class="chip ${k.state}" title="${esc(k.title)}">${ICON[k.state]} ${esc(k.title)}</span>`).join('');
  const frac = t.frac ? `<div class="phc">${t.frac}</div>` : '';
  const flag = st === 'next' ? '<div class="tag">berikutnya</div>' : '';
  return `<div class="tk ${st}"><div class="tkh"><b>${ICON[t.state] || '○'} ${esc(t.id)}</b>${flag}</div>
    <div class="tkt">${esc(t.title)}</div>${frac}${kids ? `<div class="chips">${kids}</div>` : ''}</div>`;
}).join('<div class="arr s">↓</div>');

const gate = `
  <div class="stat ${openChecks ? 'warn' : 'ok'}"><b>${openChecks}</b><span>kotak [ ] menunggu Bimo</span></div>
  <div class="stat ${openNotes ? 'warn' : 'ok'}"><b>${openNotes}</b><span>catatan Bimo terbuka</span></div>
  <div class="stat ${waitingKids.length ? 'warn' : 'ok'}"><b>${waitingKids.length}</b><span>mainan menunggu dicoba${waitingKids.length ? ': ' + esc(waitingKids.join(', ')) : ''}</span></div>`;

const now = new Date().toLocaleString('id-ID', { dateStyle: 'long', timeStyle: 'short' });
const html = `<!DOCTYPE html>
<html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>StudyKids: Alur kerja dan progres</title>
<style>
:root{--bg:#f7f7f5;--card:#fff;--ink:#1f2328;--mut:#656d76;--line:#d8dee4;--ok:#1a7f4b;--okb:#e3f4ea;--wt:#9a6700;--wtb:#fff3d1;--bl:#0b5cad;--blb:#ddeeff;--gr:#8c959f}
@media(prefers-color-scheme:dark){:root{--bg:#14161a;--card:#1d2026;--ink:#e6e8eb;--mut:#9aa3ad;--line:#333941;--ok:#56d18a;--okb:#16301f;--wt:#e3b341;--wtb:#33290f;--bl:#6cb6ff;--blb:#14283d;--gr:#7d8590}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.4 system-ui,sans-serif;padding:20px;max-width:1100px;margin:auto}
h1{font-size:24px;margin:0 0 4px}h2{font-size:17px;margin:28px 0 10px}.sub{color:var(--mut);font-size:14px}
.stats{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px}
.stat{flex:1 1 200px;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 14px;display:flex;gap:12px;align-items:center}
.stat b{font-size:30px;min-width:46px}.stat span{font-size:14px;color:var(--mut)}
.stat.warn{border-color:var(--wt);background:var(--wtb)}.stat.ok b{color:var(--ok)}.stat.warn b{color:var(--wt)}
.pipe{display:flex;align-items:stretch;gap:4px;overflow-x:auto;padding-bottom:6px}
.arr{color:var(--gr);align-self:center;font-size:20px}.arr.s{text-align:center;display:none}
.ph{flex:1 0 140px;background:var(--card);border:2px solid var(--line);border-radius:12px;padding:10px}
.ph.done{border-color:var(--ok);background:var(--okb)}.ph.now{border-color:var(--bl);background:var(--blb)}.ph.todo{opacity:.75}
.phn{font-weight:700;font-size:15px}.phname{font-size:14px;margin:2px 0 8px;min-height:20px}.phc{font-size:12px;color:var(--mut);margin-top:4px}
.bar{height:10px;border-radius:5px;background:var(--line);overflow:hidden}.bar i{display:block;height:100%;background:var(--ok)}.ph.now .bar i{background:var(--bl)}
.flow{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.tk{background:var(--card);border:2px solid var(--line);border-radius:12px;padding:10px 12px}
.tk.done{border-color:var(--ok);background:var(--okb)}.tk.wait{border-color:var(--wt);background:var(--wtb)}
.tk.part{border-color:var(--bl);background:var(--blb)}.tk.next{border:2px dashed var(--bl)}.tk.todo{opacity:.8}
.tkh{display:flex;justify-content:space-between;align-items:center}.tkt{font-size:14px;margin-top:2px}
.tag{font-size:11px;background:var(--bl);color:var(--card);border-radius:8px;padding:1px 8px}
.chips{display:flex;flex-wrap:wrap;gap:4px;margin-top:8px}
.chip{font-size:12px;border-radius:8px;padding:2px 7px;border:1px solid var(--line);background:var(--card)}
.chip.done{color:var(--ok);border-color:var(--ok)}.chip.wait{color:var(--wt);border-color:var(--wt)}.chip.todo{color:var(--mut)}
.legend{display:flex;gap:14px;flex-wrap:wrap;font-size:13px;color:var(--mut);margin-top:12px}
.pos{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 14px;font-size:14px}
@media(max-width:720px){.flow{grid-template-columns:1fr}.pipe{flex-direction:column}.pipe .arr{transform:rotate(90deg)}.ph{flex:none}}
</style></head><body>
<h1>StudyKids: alur kerja dan progres</h1>
<div class="sub">Dibuat otomatis dari PROGRES.md, FITUR.md, TES-BIMO.md. Terakhir diperbarui: ${esc(now)}</div>
<div class="stats">
  <div class="stat ok"><b>${pct(totalDone, totalAll)}%</b><span>seluruh fitur selesai (${totalDone} dari ${totalAll})</span></div>${gate}
</div>
<h2>1. Enam fase, satu per satu</h2>
<div class="pipe">${pipe}</div>
<div class="legend"><span>✓ selesai</span><span>▶ fase sekarang</span><span>○ belum dimulai</span><span>Fase baru boleh mulai setelah Bimo menyetujui fase sebelumnya (gerbang fase)</span></div>
<h2>2. Fase ${currentPhase}: tugas berurutan</h2>
<div class="sub">${esc(secTitle.replace(/\s*\(.*$/, ''))}</div>
<div class="flow" style="margin-top:10px">${taskHtml}</div>
<div class="legend"><span>✓ selesai dan disetujui</span><span>⏳ sudah dibuat, menunggu dicoba Bimo</span><span>◐ sebagian jalan</span><span>○ belum</span><span>garis putus = tugas berikutnya</span></div>
<h2>3. Posisi sekarang</h2>
<div class="pos">${esc(posisi) || 'Lihat docs/TES-BIMO.md'}</div>
<h2>Alur satu tugas</h2>
<div class="pipe">
  <div class="ph"><div class="phn">1 · /next</div><div class="phname">Claude membuat satu tugas</div></div><div class="arr">→</div>
  <div class="ph"><div class="phn">2 · Bimo coba</div><div class="phname">Ada baris di TES-BIMO.md</div></div><div class="arr">→</div>
  <div class="ph"><div class="phn">3 · Masukan</div><div class="phname">Claude perbaiki, ulang 2</div></div><div class="arr">→</div>
  <div class="ph"><div class="phn">4 · "OK bagus, lanjut"</div><div class="phname">Dicentang, /close, commit</div></div><div class="arr">→</div>
  <div class="ph"><div class="phn">5 · /gate</div><div class="phname">Akhir fase: tes, build, e2e</div></div><div class="arr">→</div>
  <div class="ph"><div class="phn">6 · /phase</div><div class="phname">Bimo setuju, tag Git, fase baru</div></div>
</div>
</body></html>`;

writeFileSync(new URL('../docs/PROGRES-GRAPH.html', import.meta.url), html);
console.log(`docs/PROGRES-GRAPH.html diperbarui: ${totalDone}/${totalAll} fitur, fase ${currentPhase}, ${tasks.length} tugas, ${openChecks} [ ] menunggu`);
