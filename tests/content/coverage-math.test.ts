import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { findToy } from '../../src/content/registry';

const CODE = /\b[1-6](?:N[a-z]|G[a-z]|S[a-z])\.\d\d\b/g;
const PLANNED_TOYS = [
  'clock', 'timeTrip', 'count20', 'numberLine', 'placeValue', 'patterns', 'multiply', 'shareGroup',
  'bigMultiply', 'numberDetective', 'operationOrder', 'fractions', 'fdp', 'recipeMixer', 'moneyShop',
  'measureIt', 'shapes', 'areaPerimeter', 'angles', 'mirrorMove', 'treasureMap', 'graphBuilder', 'chanceSpinner',
];

const reference = readFileSync('reference/cambridge-math-0096-objectives.md', 'utf8');
const refCodes = [...new Set(reference.match(CODE) ?? [])];

type Row = { code: string; toyId: string; stage: number; wave: string; status: string };
const rows: Row[] = readFileSync('docs/curriculum/math-0096.md', 'utf8')
  .split(/\r?\n/)
  .filter(l => /^\| [1-6][A-Z][a-z]\.\d\d \|/.test(l))
  .map(l => {
    const c = l.split('|').slice(1, -1).map(s => s.trim());
    return { code: c[0], toyId: c[2], stage: Number(c[3]), wave: c[4], status: c[5] };
  });

describe('Math 0096 coverage table', () => {
  it('reference lists all 288 codes of stages 1-6', () => {
    expect(refCodes.length).toBe(288);
  });

  it('every reference code is in exactly one row, and no row is extra', () => {
    for (const code of refCodes) {
      expect(rows.filter(r => r.code === code), code).toHaveLength(1);
    }
    expect(rows.length).toBe(refCodes.length);
  });

  it('stage column matches the code, status and wave are valid', () => {
    for (const r of rows) {
      expect(r.stage, r.code).toBe(Number(r.code[0]));
      expect(['done', 'planned'], r.code).toContain(r.status);
      expect(r.wave, r.code).toMatch(/^M[1-6]$/);
    }
  });

  it('every row names one of the 23 toys', () => {
    for (const r of rows) expect(PLANNED_TOYS, r.code).toContain(r.toyId);
  });

  it('every stage 1-3 code is done (phase 1 scope)', () => {
    const open = rows.filter(r => r.stage <= 3 && r.status !== 'done').map(r => r.code);
    expect(open).toEqual([]);
  });

  it('done rows point to a real toy that covers the stage', () => {
    for (const r of rows.filter(x => x.status === 'done')) {
      const toy = findToy(r.toyId);
      expect(toy, `${r.code}: toy ${r.toyId} exists`).toBeDefined();
      expect(toy!.meta.stages, `${r.code}: ${r.toyId} covers stage ${r.stage}`).toContain(r.stage);
    }
  });
});
