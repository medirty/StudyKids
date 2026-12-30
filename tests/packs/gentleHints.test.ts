import { describe, it, expect } from 'vitest';
import { TOYS } from '../../src/content/registry';
import { loadContentPack } from '../../src/content/packs';
import { mulberry32 } from '../../src/core/rng';
import { digitsOf } from '../../src/toys/math/placeValue/columns';
import { correctRead24 } from '../../src/packs/math/clock';
import { spokenTime, digitalTime } from '../../src/toys/math/clock/time';
import type { ContentPack, Question, Stage } from '../../src/core/types';

// F-1.8: wrong answers get a soft, short hint that does not give the answer away.
const mathToys = TOYS.filter(t => t.meta.subject === 'math');

/* eslint-disable @typescript-eslint/no-explicit-any */
// Per toy: some wrong answers, and the words the app shows for the child's own answer (so the hint may repeat them).
const wrongAnswers: Record<string, (q: any) => unknown[]> = {
  clock: q => q.kind === 'read24' ? q.options.filter((o: string) => o !== correctRead24(q)).slice(0, 2) : [(q.target + 7) % 720, (q.target + 37) % 720, (q.target + 60) % 720],
  count20: q => q.kind === 'make' || q.kind === 'build' ? [q.target === 20 ? 19 : q.target + 1, q.target > 3 ? q.target - 3 : q.target + 3]
    : [q.options.find((o: number) => o !== (q.kind === 'estimate' ? q.answer : q.target)), -1],
  fractions: q => q.kind === 'quiz' ? [q.options.find((o: string) => o !== q.target), null] : [q.num === 1 ? 2 : 1],
  multiply: q => [q.answer + 1, null],
  numberLine: q => [q.answer + 1, q.answer + 2],
  patterns: q => [q.options.find((o: string) => o !== q.target), null],
  placeValue: q => {
    if (q.kind === 'quiz') return [q.options.find((o: string) => o !== q.target), null];
    const cols = q.cols ?? ['h', 't', 'o'], d: Record<string, number> = digitsOf(q.target, cols, q.dp ?? 0) as Record<string, number>;
    const last = cols[cols.length - 1], first = cols[cols.length - 2];
    return [{ ...d, [last]: (d[last] + 1) % 10 }, { ...d, [first]: (d[first] + 1) % 10 }];
  },
  shapes: q => [q.options.find((o: string) => o !== q.target), null],
  shareGroup: q => [q.answer + 1, null],
  bigMultiply: q => [q.answer + 1, null],
  moneyShop: q => [q.answer + 1, null],
  timeTrip: q => [q.options.find((o: string) => o !== q.target), null],
  mirrorMove: q => [q.options.find((o: string) => o !== q.target), null],
  graphBuilder: q => [q.options.find((o: string) => o !== q.target), null],
  chanceSpinner: q => [q.options.find((o: string) => o !== q.target), null],
  angles: q => [q.options.find((o: string) => o !== q.target), null],
  areaPerimeter: q => [q.options.find((o: string) => o !== q.target), null],
  treasureMap: q => [q.options.find((o: string) => o !== q.target), null],
  measureIt: q => [q.options.find((o: string) => o !== q.target), null],
};
const shownAnswer: Record<string, (a: any) => string> = {
  clock: a => typeof a === 'string' ? a : `${spokenTime(a, false).phrase} ${digitalTime(a)}`,
  count20: a => String(a),
};
/* eslint-enable @typescript-eslint/no-explicit-any */

const numbersIn = (s: string) => s.match(/\d+/g) ?? [];
const HARSH = /\b(wrong|incorrect|salah|bad|fail(ed)?|no!)\b/i;
const seeds = Array.from({ length: 20 }, (_, i) => 500 + i * 7919);

describe('coverage of this test', () => {
  it('every math toy has wrong answers to try', () => {
    for (const t of mathToys) expect(wrongAnswers[t.meta.id], t.meta.id).toBeDefined();
  });
});

describe.each(mathToys.map(t => [t.meta.id, t.meta.stages] as const))('%s', (id, stages) => {
  describe.each(stages as Stage[])('grade %i', stage => {
    it('hints and explanations are soft, short, and give no new numbers away', async () => {
      const pack = (await loadContentPack(id)) as ContentPack<Question, unknown>;
      for (const s of seeds) {
        for (const q of pack.generateQuestions(stage, 6, mulberry32(s))) {
          for (const a of wrongAnswers[id](q)) {
            const r = pack.check(q, a);
            const where = `${q.prompt} / ${JSON.stringify(a)}`;
            expect(r.correct, where).toBe(false);
            expect(r.hint, where).toBeTruthy();
            expect(r.hint!, where).not.toMatch(HARSH);
            expect(r.hint!.length, where).toBeLessThanOrEqual(130);
            // Every number in a hint was already on screen: in the question or in the child's own answer.
            const allowed = new Set([...numbersIn(q.prompt), ...numbersIn(shownAnswer[id]?.(a) ?? '')]);
            // Shape facts count sides and corners; the answer there is the shape's name, which the question already shows.
            if (id !== 'shapes') for (const n of numbersIn(r.hint!)) expect(allowed.has(n), `${where} -> "${r.hint}" gives away ${n}`).toBe(true);
            const e = pack.explain(q, a);
            expect(`${e.why} ${e.how}`, where).not.toMatch(HARSH);
            expect(e.why.length, where).toBeLessThanOrEqual(130);
            expect(e.how.length, where).toBeLessThanOrEqual(200);
          }
        }
      }
    });
  });
});
