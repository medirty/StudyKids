// Panel kendali StudyKids: lihat fitur, ide, masukan, progres, tes, dan jalankan perintah dari browser.
// Jalankan: npm run dashboard  (tanpa dependensi, hanya Node). Hanya bisa dibuka dari komputer ini.
import { createServer } from 'node:http';
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { execFileSync, spawn } from 'node:child_process';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { currentPhase, phaseComplete, readBackend } from './dashboard-data.mjs';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const PORT = Number(process.env.PORT) || 4321;
const abs = (p) => join(ROOT, p);

// ---------- baca dan tulis file teks (jaga BOM dan CRLF) ----------
function readDoc(p) {
  const raw = readFileSync(abs(p), 'utf8');
  return { bom: raw.startsWith('﻿'), eol: raw.includes('\r\n') ? '\r\n' : '\n', lines: raw.replace(/^﻿/, '').split(/\r?\n/) };
}
function writeDoc(p, d) {
  writeFileSync(abs(p), (d.bom ? '﻿' : '') + d.lines.join(d.eol), 'utf8');
}
const safeRead = (p) => (existsSync(abs(p)) ? readDoc(p) : { bom: false, eol: '\n', lines: [] });

// Bagi berkas menjadi bagian "## Judul". Mengembalikan { title, start, end, lines:[{n,text}] }
function sections(d) {
  const out = [];
  let cur = null;
  d.lines.forEach((text, n) => {
    if (/^## /.test(text)) {
      cur = { title: text.slice(3).trim(), start: n, end: n, lines: [] };
      out.push(cur);
    } else if (cur) {
      cur.lines.push({ n, text });
      cur.end = n;
    }
  });
  return out;
}
const sec = (d, re) => sections(d).find((s) => re.test(s.title));

// Butir "- ..." dengan lanjutan baris menjorok digabung
function items(s) {
  const out = [];
  for (const { n, text } of s?.lines ?? []) {
    const m = text.match(/^- (?:\[( |x)\] )?(.*)$/);
    if (m) out.push({ line: n, checked: m[1] === 'x', box: m[1] !== undefined, text: m[2] });
    else if (/^\s+\S/.test(text) && out.length) out[out.length - 1].text += ' ' + text.trim();
  }
  return out;
}

// ---------- status gabungan ----------
function git(...args) {
  try {
    return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', timeout: 8000 }).trim();
  } catch {
    return '';
  }
}

function state() {
  const fitur = readDoc('docs/FITUR.md');
  const phases = [];
  let tambahan = [];
  for (const s of sections(fitur)) {
    const m = s.title.match(/^Fase (\d):\s*(.*)$/);
    if (m) {
      phases.push({ n: +m[1], name: m[2], items: items(s).filter((i) => i.box).map((i) => {
        const x = i.text.match(/^(\S+)\s+(.*)$/);
        return { line: i.line, done: i.checked, id: x?.[1] ?? '', text: x?.[2] ?? i.text };
      }) });
    } else if (/^Tambahan/.test(s.title)) {
      tambahan = items(s).filter((i) => i.box).map((i) => {
        const x = i.text.match(/^(\S+)\s+(.*)$/);
        return { line: i.line, done: i.checked, id: x?.[1] ?? '', text: x?.[2] ?? i.text };
      });
    }
  }
  const progres = readDoc('docs/PROGRES.md');
  // tugas "- [ ] T4 Judul: rincian" dan sub-tugas menjorok "  - [ ] A1 Nama ..."
  const cut = (t, n) => { const c = t.replace(/[*`]/g, '').split(/ \(|: |; |\. /)[0].trim(); return c.length > n ? c.slice(0, n - 1) + '…' : c; };
  const progresSections = sections(progres)
    .filter((s) => /^Fase \d/.test(s.title))
    .map((s) => {
      const tasks = [];
      for (const { text } of s.lines) {
        if (/^### /.test(text)) break;
        let m;
        if ((m = text.match(/^- \[( |x)\] (.*)$/))) {
          const x = m[2].match(/^(T\d+\w*)\s+(.*)$/);
          tasks.push({ done: m[1] === 'x', id: x?.[1] ?? '', title: cut(x?.[2] ?? m[2], 40), text: m[2], subs: [] });
        } else if ((m = text.match(/^\s+- \[( |x)\] (.*)$/)) && tasks.length) {
          const x = m[2].match(/^([A-Z]\d+)\s+(.*)$/);
          tasks.at(-1).subs.push({ done: m[1] === 'x', id: x?.[1] ?? '', title: cut(x?.[2] ?? m[2], 34), text: m[2] });
        } else if (/^\s+\S/.test(text) && tasks.length) tasks.at(-1).text += ' ' + text.trim();
      }
      return { title: s.title, tasks };
    });
  const tasksFor = (p) => progresSections.find((s) => s.title.startsWith(`Fase ${p.n}`))?.tasks ?? [];
  for (const p of phases) p.complete = phaseComplete(p.items, tasksFor(p));
  const now = currentPhase(phases.map((p) => ({ n: p.n, features: p.items, tasks: tasksFor(p) })));

  const tes = readDoc('docs/TES-BIMO.md');
  const posisi = (tes.lines.find((l) => /Posisi sekarang/.test(l)) || '').replace(/\*\*/g, '').replace(/^Posisi sekarang:\s*/, '');
  const catatan = items(sec(tes, /^Catatan Bimo/)).map((i) => ({
    line: i.line,
    text: i.text,
    blocking: !/^\((tester|DITUNDA)/i.test(i.text),
  }));
  const perbaikan = items(sec(tes, /^Perbaikan Claude/)).map((i) => ({ line: i.line, done: i.checked, box: i.box, text: i.text }));

  const fb = readDoc('docs/END-USER-FEEDBACK.md');
  const feedbackNew = items(sec(fb, /^Masukan baru/)).filter((i) => !/^\(kosong\)/.test(i.text));
  const feedbackBusy = items(sec(fb, /^Sedang diproses/));

  const ideas = (readDoc('docs/Ideas.md').lines.map((text, line) => ({ line, text })).filter((l) => /^\* /.test(l.text)).map((l) => ({ line: l.line, text: l.text.slice(2).trim() })));

  const waiting = perbaikan.filter((i) => i.box && !i.done).length;
  const openNotes = catatan.filter((c) => c.blocking).length;

  const docs = [];
  const walk = (dir) => {
    for (const f of readdirSync(abs(dir), { withFileTypes: true })) {
      const p = `${dir}/${f.name}`;
      if (f.isDirectory()) walk(p);
      else if (/\.(md|html)$/.test(f.name)) docs.push(p);
    }
  };
  walk('docs');
  for (const f of ['CLAUDE.md', 'PANDUAN.md', 'CREDITS.md']) if (existsSync(abs(f))) docs.push(f);

  return {
    branch: git('rev-parse', '--abbrev-ref', 'HEAD'),
    lastCommit: git('log', '-1', '--pretty=%s'),
    dirty: git('status', '--short').split('\n').filter(Boolean).length,
    tags: git('tag').split('\n').filter(Boolean),
    now, phases, tambahan, progresSections,
    tes: { posisi, catatan, perbaikan, waiting, openNotes, gateClosed: waiting + openNotes > 0 },
    feedback: { fresh: feedbackNew, busy: feedbackBusy },
    ideas,
    backend: readBackend(ROOT),
    docs: docs.sort(),
  };
}

// ---------- tulis: hanya tindakan yang jelas dan terbatas ----------
const clean = (t) => String(t || '').replace(/\s+/g, ' ').trim().slice(0, 1000);
const today = () => new Date().toISOString().slice(0, 10);

function insertInSection(file, re, makeLine, { dropPlaceholder } = {}) {
  const d = readDoc(file);
  const s = sec(d, re);
  if (!s) throw new Error('Bagian tidak ditemukan di ' + file);
  let at = s.start + 1;
  for (const { n, text } of s.lines) if (text.trim() && !/^\(kosong\)/.test(text)) at = n + 1;
  if (dropPlaceholder) {
    const ph = s.lines.find((l) => /^\(kosong\)/.test(l.text));
    if (ph) { d.lines.splice(ph.n, 1); at = Math.min(at, ph.n); }
  }
  // lewati baris lanjutan butir terakhir
  while (d.lines[at] !== undefined && /^\s+\S/.test(d.lines[at])) at++;
  d.lines.splice(at, 0, makeLine);
  writeDoc(file, d);
}

function toggleTes(line) {
  const d = readDoc('docs/TES-BIMO.md');
  const t = d.lines[line] || '';
  if (!/^- \[( |x)\] /.test(t)) throw new Error('Baris itu bukan kotak centang.');
  d.lines[line] = t.replace(/^- \[( |x)\]/, (_, c) => (c === ' ' ? '- [x]' : '- [ ]'));
  writeDoc('docs/TES-BIMO.md', d);
}

function removeLine(file, re, line, text) {
  const d = readDoc(file);
  const s = sec(d, re);
  if (!s || !s.lines.some((l) => l.n === line) || !d.lines[line].startsWith('- ')) throw new Error('Butir tidak ditemukan.');
  if (text && !d.lines[line].includes(text.slice(0, 40))) throw new Error('Berkas berubah, muat ulang halaman.');
  let end = line + 1;
  while (d.lines[end] !== undefined && /^\s+\S/.test(d.lines[end])) end++;
  d.lines.splice(line, end - line);
  writeDoc(file, d);
}

// ---------- web app (npm run dev -- --host), hanya perintah tetap ini ----------
const app = { proc: null, state: 'stopped', url: '', lan: '' };
function startApp() {
  if (app.proc) return;
  Object.assign(app, { state: 'starting', url: '', lan: '' });
  const proc = spawn('npm', ['run', 'dev', '--', '--host'], { cwd: ROOT, shell: true, windowsHide: true });
  app.proc = proc;
  const onData = (b) => {
    const t = b.toString().replace(/\x1b\[[0-9;]*m/g, '');
    const l = t.match(/Local:\s+(http:\/\/\S+)/), n = t.match(/Network:\s+(http:\/\/\S+)/);
    if (n) app.lan = n[1];
    if (l && !app.url) { app.url = l[1]; app.state = 'running'; }
  };
  proc.stdout.on('data', onData);
  proc.stderr.on('data', onData);
  proc.on('exit', () => { app.proc = null; app.state = 'stopped'; app.url = ''; app.lan = ''; });
}
function stopApp() {
  if (!app.proc) return;
  try {
    if (process.platform === 'win32') execFileSync('taskkill', ['/pid', String(app.proc.pid), '/T', '/F'], { stdio: 'ignore' });
    else app.proc.kill();
  } catch { /* sudah berhenti */ }
}

// ---------- server ----------
const send = (res, code, body, type = 'application/json; charset=utf-8') => {
  res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body));
};
const FONTS = {
  'fredoka-600.woff2': '@fontsource/fredoka/files/fredoka-latin-600-normal.woff2',
  'fredoka-700.woff2': '@fontsource/fredoka/files/fredoka-latin-700-normal.woff2',
  'nunito-400.woff2': '@fontsource/nunito/files/nunito-latin-400-normal.woff2',
  'nunito-700.woff2': '@fontsource/nunito/files/nunito-latin-700-normal.woff2',
};
const docAllowed = (p) => /^(docs\/.+\.(md|html)|CLAUDE\.md|PANDUAN\.md|CREDITS\.md)$/.test(p) && !p.includes('..');

const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  try {
    // hanya dari komputer ini, dan tulis hanya dari halaman panel sendiri
    const host = req.headers.host || '';
    if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)) return send(res, 403, { error: 'ditolak' });
    if (req.method === 'POST' && req.headers['x-studykids'] !== '1') return send(res, 403, { error: 'ditolak' });

    if (req.method === 'GET') {
      if (url.pathname === '/') return send(res, 200, readFileSync(new URL('./dashboard.html', import.meta.url)), 'text/html; charset=utf-8');
      if (url.pathname.startsWith('/font/')) {
        const f = FONTS[url.pathname.slice(6)];
        if (!f || !existsSync(abs('node_modules/' + f))) return send(res, 404, '');
        return send(res, 200, readFileSync(abs('node_modules/' + f)), 'font/woff2');
      }
      if (url.pathname === '/api/state') return send(res, 200, state());
      if (url.pathname === '/api/app') return send(res, 200, { state: app.state, url: app.url, lan: app.lan });
      if (url.pathname === '/api/doc') {
        const p = url.searchParams.get('path') || '';
        if (!docAllowed(p) || !existsSync(abs(p))) return send(res, 404, { error: 'tidak ada' });
        return send(res, 200, { path: p, html: p.endsWith('.html'), text: readDoc(p).lines.join('\n') });
      }
      if (url.pathname === '/api/find') {
        const q = (url.searchParams.get('q') || '').trim().toLowerCase();
        if (q.length < 3) return send(res, 200, []);
        const hits = [];
        const walk2 = (dir) => { for (const f of readdirSync(abs(dir), { withFileTypes: true })) { const p = dir + '/' + f.name; if (f.isDirectory()) walk2(p); else if (f.name.endsWith('.md')) { readDoc(p).lines.forEach((l, i) => { if (l.toLowerCase().includes(q) && hits.length < 40) hits.push({ path: p, line: i + 1, text: l.trim().slice(0, 260) }); }); } } };
        walk2('docs');
        return send(res, 200, hits);
      }
      if (url.pathname === '/api/raw') {
        const p = url.searchParams.get('path') || '';
        if (!docAllowed(p) || !p.endsWith('.html') || !existsSync(abs(p))) return send(res, 404, '');
        return send(res, 200, readFileSync(abs(p)), 'text/html; charset=utf-8');
      }
      return send(res, 404, { error: 'tidak ada' });
    }

    if (req.method === 'POST') {
      let body = '';
      for await (const c of req) body += c;
      const b = body ? JSON.parse(body) : {};
      switch (url.pathname) {
        case '/api/app/start': startApp(); return send(res, 200, { state: app.state, url: app.url, lan: app.lan });
        case '/api/app/stop': stopApp(); Object.assign(app, { state: 'stopped', url: '', lan: '' }); return send(res, 200, { state: app.state, url: '', lan: '' });
        case '/api/tes/toggle': toggleTes(+b.line); return send(res, 200, { ok: true });
        case '/api/feedback/add': {
          const t = clean(b.text); if (!t) throw new Error('Tulis dulu masukannya.');
          insertInSection('docs/END-USER-FEEDBACK.md', /^Masukan baru/, `- ${t}`, { dropPlaceholder: true });
          return send(res, 200, { ok: true });
        }
        case '/api/catatan/add': {
          const t = clean(b.text); if (!t) throw new Error('Tulis dulu catatannya.');
          insertInSection('docs/TES-BIMO.md', /^Catatan Bimo/, `- ${t}`);
          return send(res, 200, { ok: true });
        }
        case '/api/fitur/add': {
          const t = clean(b.text); if (!t) throw new Error('Tulis dulu fiturnya.');
          const d = readDoc('docs/FITUR.md');
          const s = sec(d, /^Tambahan/);
          const nums = (s?.lines ?? []).map((l) => l.text.match(/^- \[.\] T-(\d+)/)?.[1]).filter(Boolean).map(Number);
          const id = `T-${(nums.length ? Math.max(...nums) : 0) + 1}`;
          insertInSection('docs/FITUR.md', /^Tambahan/, `- [ ] ${id} (Bimo ${today()}, dari panel) ${t}`);
          return send(res, 200, { ok: true, id });
        }
        case '/api/idea/add': {
          const t = clean(b.text); if (!t) throw new Error('Tulis dulu idenya.');
          const d = readDoc('docs/Ideas.md');
          while (d.lines.length && !d.lines.at(-1).trim()) d.lines.pop();
          d.lines.push('* ' + t, '');
          writeDoc('docs/Ideas.md', d);
          return send(res, 200, { ok: true });
        }
        case '/api/catatan/remove': removeLine('docs/TES-BIMO.md', /^Catatan Bimo/, +b.line, b.text); return send(res, 200, { ok: true });
        case '/api/feedback/remove': removeLine('docs/END-USER-FEEDBACK.md', /^(Masukan baru|Sedang diproses)/, +b.line, b.text); return send(res, 200, { ok: true });
      }
    }
    send(res, 404, { error: 'tidak ada' });
  } catch (e) {
    send(res, 400, { error: e.message });
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`\nPanel StudyKids siap: http://localhost:${PORT}\nTekan Ctrl+C untuk menutup.\n`);
});
const shutdown = () => { stopApp(); process.exit(0); };
process.on('exit', stopApp);
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
