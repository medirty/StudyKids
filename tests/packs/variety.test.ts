import { describe, it, expect } from 'vitest';
import { TOYS } from '../../src/content/registry';
import { loadContentPack } from '../../src/content/packs';
import { mulberry32 } from '../../src/core/rng';
import { correctRead24 } from '../../src/packs/math/clock';
import { digitsOf } from '../../src/toys/math/placeValue/columns';
import type { ContentPack, Question, Stage } from '../../src/core/types';

// F-1.7: questions come from a seeded generator, vary between seeds, and the right answer always passes `check`.
const ROUND = 10;
const mathToys = TOYS.filter(t => t.meta.subject === 'math');

// The correct answer for a question, per toy (each toy has its own answer shape).
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const correctAnswer: Record<string, (q: any) => unknown> = {
  clock: q => q.kind === 'read24' ? correctRead24(q) : q.target,
  count20: q => q.kind === 'estimate' ? q.answer : q.target,
  fractions: q => q.kind === 'quiz' ? q.target : q.num,
  multiply: q => q.answer,
  numberLine: q => q.answer,
  patterns: q => q.target,
  placeValue: q => q.kind === 'quiz' ? q.target : q.tens !== undefined ? { t: q.tens, o: q.target - q.tens * 10 } : digitsOf(q.target, q.cols, q.dp),
  shapes: q => q.target,
  shareGroup: q => q.answer,
  bigMultiply: q => q.answer,
  moneyShop: q => q.answer,
  timeTrip: q => q.target,
  measureIt: q => q.target,
  treasureMap: q => q.target,
  areaPerimeter: q => q.target,
  angles: q => q.target,
  mirrorMove: q => q.target,
  graphBuilder: q => q.target,
  chanceSpinner: q => q.target,
};

const sig = (q: Question) => JSON.stringify({ ...q, id: undefined });
const seeds = Array.from({ length: 50 }, (_, i) => 1000 + i * 7919);

describe('coverage of this test', () => {
  it('every math toy has a correct-answer rule', () => {
    for (const t of mathToys) expect(correctAnswer[t.meta.id], t.meta.id).toBeDefined();
  });
});

describe.each(mathToys.map(t => [t.meta.id, t.meta.stages] as const))('%s', (id, stages) => {
  describe.each(stages as Stage[])('grade %i', stage => {
    const packP = loadContentPack(id) as Promise<ContentPack<Question, unknown>>;

    it('same seed gives the same questions', async () => {
      const pack = await packP;
      expect(pack.generateQuestions(stage, ROUND, mulberry32(42))).toEqual(pack.generateQuestions(stage, ROUND, mulberry32(42)));
    });
    it('different seeds give different rounds', async () => {
      const pack = await packP;
      const rounds = new Set(seeds.map(s => pack.generateQuestions(stage, ROUND, mulberry32(s)).map(sig).join('|')));
      expect(rounds.size).toBeGreaterThan(40);
    });
    it('a long run (more questions than the pool) finishes and never repeats back to back', async () => {
      const pack = await packP;
      const qs = pack.generateQuestions(stage, 300, mulberry32(7));
      expect(qs.length).toBe(300);
      for (let i = 1; i < qs.length; i++) expect(sig(qs[i])).not.toBe(sig(qs[i - 1]));
    });
    it('over 50 seeds: right answer passes check, no twin question in a round', async () => {
      const pack = await packP;
      for (const s of seeds) {
        const qs = pack.generateQuestions(stage, ROUND, mulberry32(s));
        expect(qs.length).toBe(ROUND);
        expect(new Set(qs.map(sig)).size, `seed ${s}`).toBe(ROUND);
        for (const q of qs) expect(pack.check(q, correctAnswer[id](q)).correct, `seed ${s} ${q.prompt}`).toBe(true);
      }
    });
  });
});
