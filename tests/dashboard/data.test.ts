import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { currentPhase, parseFrontmatter, phaseComplete, readBackend } from '../../scripts/dashboard-data.mjs';

describe('parseFrontmatter', () => {
  it('reads CRLF frontmatter with BOM', () => {
    expect(parseFrontmatter('\uFEFF---\r\nname: a\r\ndescription: B: c\r\n---\r\nx')).toEqual({ name: 'a', description: 'B: c' });
  });

  it('drops the quotes around a value', () => {
    expect(parseFrontmatter('---\ndescription: "Say \'hi\': now"\n---\n')).toEqual({ description: "Say 'hi': now" });
  });

  it('returns {} without frontmatter', () => expect(parseFrontmatter('# x')).toEqual({}));
});

describe('readBackend', () => {
  let root: string;
  const put = (path: string, text: string) => {
    mkdirSync(join(root, path, '..'), { recursive: true });
    writeFileSync(join(root, path), text);
  };
  beforeEach(() => { root = mkdtempSync(join(tmpdir(), 'dash-')); });
  afterEach(() => rmSync(root, { recursive: true, force: true }));

  it('falls back to folder name and empty description', () => {
    mkdirSync(join(root, '.claude/skills/kosong'), { recursive: true });
    expect(readBackend(root).skills).toEqual([{ name: 'kosong', description: '', own: false }]);
    expect(readBackend(root).agents).toEqual([]);
    expect(readBackend(root).commands).toEqual([]);
  });

  it('marks project skills, agents and all commands as own', () => {
    put('.claude/skills/studykids-toy/SKILL.md', '---\nname: studykids-toy\ndescription: Toy\n---\n');
    put('.claude/skills/seo-audit/SKILL.md', '---\nname: seo-audit\n---\n');
    put('.claude/agents/toy-tester.md', '---\nname: toy-tester\ndescription: Tester\n---\n');
    put('.claude/agents/other.md', '# no frontmatter');
    put('.claude/commands/next.md', '---\ndescription: Next\n---\n');
    expect(readBackend(root)).toEqual({
      skills: [
        { name: 'seo-audit', description: '', own: false },
        { name: 'studykids-toy', description: 'Toy', own: true },
      ],
      agents: [
        { name: 'other', description: '', own: false },
        { name: 'toy-tester', description: 'Tester', own: true },
      ],
      commands: [{ name: 'next', description: 'Next', own: true }],
    });
  });
});

describe('phaseComplete', () => {
  const features = [{ done: true }];
  const task = (done: boolean, text: string, subs: { done: boolean }[] = []) => ({ done, text, subs });

  it('is not complete while a feature, task or sub-task is open', () => {
    expect(phaseComplete([{ done: false }], [])).toBe(false);
    expect(phaseComplete(features, [task(false, 'T3b variasi')])).toBe(false);
    expect(phaseComplete(features, [task(true, 'T4 Art', [{ done: false }])])).toBe(false);
  });

  it('ignores the gate task itself', () => {
    expect(phaseComplete(features, [task(false, 'T9 /gate 2 dan tag')])).toBe(true);
    expect(phaseComplete(features, [task(false, 'T10 Gerbang Fase 1 (`/gate 1`), lalu tag')])).toBe(true);
  });

  it('keeps a normal task that only mentions /gate', () => {
    expect(phaseComplete(features, [task(false, 'T2 Dasar multi-mapel. Tes ditunda ke /gate')])).toBe(false);
  });
});

describe('currentPhase', () => {
  const phase = (n: number, featureDone: boolean, tasks: { done: boolean; subs: { done: boolean }[] }[]) =>
    ({ n, features: [{ done: featureDone }], tasks });
  const task = (done: boolean, subs: { done: boolean }[] = []) => ({ done, subs });

  it('stays on a phase whose features are done but a task, sub-task or gate is open', () => {
    const next = phase(3, false, []);
    expect(currentPhase([phase(2, true, [task(false)]), next])).toBe(2);
    expect(currentPhase([phase(2, true, [task(true, [{ done: false }])]), next])).toBe(2);
  });

  it('moves on once features and tasks are all done', () => {
    expect(currentPhase([phase(2, true, [task(true)]), phase(3, false, [])])).toBe(3);
  });
});
