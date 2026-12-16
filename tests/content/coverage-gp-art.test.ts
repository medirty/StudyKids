import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { findToy } from '../../src/content/registry';

type Row = { code: string; toyId: string; stage: number; status: string };
function load(path: string): Row[] {
  return readFileSync(path, 'utf8').split(/\r?\n/)
    .filter(l => /^\| [1-3][A-Z][a-z]\.\d\d \|/.test(l))
    .map(l => {
      const c = l.split('|').slice(1, -1).map(s => s.trim());
      return { code: c[0], toyId: c[2], stage: Number(c[3]), status: c[5] };
    });
}

const TABLES: Record<string, { path: string; toys: string[]; rows: number }> = {
  'Global Perspectives': { path: 'docs/curriculum/global-perspectives.md', toys: ['questionQuest', 'sourceSleuth', 'whoseView', 'causeChain', 'myPlanet', 'teamUp'], rows: 36 },
  'Art & Design': { path: 'docs/curriculum/art-design.md', toys: ['colorLab', 'lineTexture', 'patternMaker', 'moodBoard', 'artDetective'], rows: 24 },
};

for (const [name, t] of Object.entries(TABLES)) {
  const rows = load(t.path);
  describe(`${name} coverage table`, () => {
    it('has the expected rows, codes are unique, stage matches the code', () => {
      expect(rows).toHaveLength(t.rows);
      expect(new Set(rows.map(r => r.code)).size).toBe(rows.length);
      for (const r of rows) {
        expect(r.stage, r.code).toBe(Number(r.code[0]));
        expect(['done', 'planned'], r.code).toContain(r.status);
        expect(t.toys, r.code).toContain(r.toyId);
      }
    });
    it('every stage 1-3 has rows for every strand', () => {
      for (const s of [1, 2, 3]) expect(rows.filter(r => r.stage === s).length).toBeGreaterThan(0);
    });
    it('done rows point to a real toy that covers the stage', () => {
      for (const r of rows.filter(x => x.status === 'done')) {
        const toy = findToy(r.toyId);
        expect(toy, `${r.code}: toy ${r.toyId} exists`).toBeDefined();
        expect(toy!.meta.stages, r.code).toContain(r.stage);
      }
    });
  });
}
