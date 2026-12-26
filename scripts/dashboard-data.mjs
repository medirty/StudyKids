// Parser untuk dashboard: data Backend (.claude) dan status selesai tiap fase.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

export function parseFrontmatter(text) {
  const block = text.replace(/^\uFEFF/, '').match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
  const out = {};
  for (const line of block.split(/\r?\n/)) {
    const m = line.match(/^(name|description|model):\s*(.*)$/);
    if (m) out[m[1]] = m[2].trim().replace(/^(["'])(.*)\1$/, '$2');
  }
  return out;
}

export function readBackend(root) {
  const list = (dir) => (existsSync(join(root, dir)) ? readdirSync(join(root, dir), { withFileTypes: true }) : []);
  const item = (fallback, file, isOwn) => {
    const f = existsSync(file) ? parseFrontmatter(readFileSync(file, 'utf8')) : {};
    return { name: f.name || fallback, description: f.description || '', own: isOwn(fallback) };
  };
  const files = (dir, isOwn) => list(dir)
    .filter((e) => e.isFile() && e.name.endsWith('.md'))
    .map((e) => item(e.name.slice(0, -3), join(root, dir, e.name), isOwn));
  return {
    skills: list('.claude/skills')
      .filter((e) => e.isDirectory())
      .map((e) => item(e.name, join(root, '.claude/skills', e.name, 'SKILL.md'), (n) => n.startsWith('studykids-'))),
    agents: files('.claude/agents', (n) => n === 'opus-worker' || n === 'toy-tester'),
    commands: files('.claude/commands', () => true),
  };
}

// Task gate dikenali dari awal judulnya: task lain boleh menyebut "/gate" di rinciannya.
const isGate = (text) => /^(?:T\d+\w*\s+)?(?:\/gate\b|Gerbang\b)/.test(text);

export function phaseComplete(features, tasks) {
  return features.every((f) => f.done)
    && tasks.every((t) => isGate(t.text) || (t.done && t.subs.every((s) => s.done)));
}

// Fase sekarang: yang pertama masih punya fitur, task, atau sub-task terbuka.
// Task gate ikut dihitung: fase berikutnya belum mulai sebelum gate dicentang.
export function currentPhase(phases) {
  return phases.find((p) => !p.features.every((f) => f.done)
    || !p.tasks.every((t) => t.done && t.subs.every((s) => s.done)))?.n ?? 6;
}
