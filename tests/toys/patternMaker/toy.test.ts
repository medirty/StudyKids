import { describe, it, expect, vi } from 'vitest';
import { patternMakerToy, type PatternMakerAnswer, type PatternMakerQuestion } from '../../../src/toys/art/patternMaker';
import { toysFor } from '../../../src/content/registry';
import { mulberry32 } from '../../../src/core/rng';
import type { Stage, ToyContext } from '../../../src/core/types';

const mkCtx = (stage: Stage): ToyContext => ({
  stage, autoRead: false,
  speech: { speak: async () => {}, stop() {}, available: true },
  sfx: { tick() {}, success() {}, tryAgain() {} },
  celebrate() {},
});
const gen = (stage: Stage, n = 300, seed = 5) => patternMakerToy.generateQuestions(stage, n, mulberry32(seed));
const right = (q: PatternMakerQuestion): PatternMakerAnswer =>
  q.kind === 'sort' ? Object.fromEntries(q.cards.map(c => [c.id, c.place])) : q.kind === 'which' ? q.place : q.order;
const wrong = (q: PatternMakerQuestion): PatternMakerAnswer =>
  q.kind === 'sort' ? Object.fromEntries(q.cards.map(c => [c.id, q.places[0]]))
    : q.kind === 'which' ? q.options.find(o => o !== q.place)! : [...q.order].slice(1);
const press = (e: Element) => e.dispatchEvent(new Event('click'));

describe('Pattern Maker', () => {
  it('is an art toy for grades 2-3 only', () => {
    expect(patternMakerToy.meta.stages).toEqual([2, 3]);
    for (const g of [2, 3] as Stage[]) expect(toysFor('art', g).map(t => t.meta.id)).toContain('patternMaker');
    expect(gen(1, 5)).toEqual([]);
  });
  it('grade 2 sorts and picks a cloth, grade 3 repeats and builds, no repeats in a round', () => {
    expect(new Set(gen(2).map(q => q.kind))).toEqual(new Set(['sort', 'which']));
    expect(new Set(gen(3).map(q => q.kind))).toEqual(new Set(['repeat', 'build']));
    for (const g of [2, 3] as Stage[]) expect(new Set(gen(g, 5).map(q => `${q.kind}|${q.topic}`)).size).toBe(5);
  });
  it('tiles hold every part of the answer', () => {
    for (const q of gen(3)) {
      if (q.kind !== 'repeat' && q.kind !== 'build') continue;
      const pool = [...q.tiles];
      for (const part of q.order) {
        const i = pool.indexOf(part);
        expect(i).toBeGreaterThanOrEqual(0);
        pool.splice(i, 1);
      }
      expect(pool).toHaveLength(1);
      expect(q.order).not.toContain(pool[0]);
    }
  });
  it.each([2, 3] as Stage[])('grade %i: checks gently and marks nothing in the DOM', stage => {
    for (const q of gen(stage, 40)) {
      expect(patternMakerToy.check(q, right(q)).correct).toBe(true);
      const r = patternMakerToy.check(q, wrong(q));
      expect(r.correct).toBe(false);
      expect(r.hint).toBeTruthy();
      expect(r.hint).not.toMatch(/wrong/i);
      const el = document.createElement('div');
      const v = patternMakerToy.renderChallenge(el, q, mkCtx(stage));
      expect(el.innerHTML).not.toMatch(/is-correct|data-target|data-answer|data-place|indonesia-art/);
      v.destroy();
    }
  });
  it('grade 2 Explore: visiting four places finishes', async () => {
    const el = document.createElement('div');
    const v = patternMakerToy.explore(el, mkCtx(2));
    el.querySelectorAll('[data-role="line"]').forEach(press);
    await vi.waitFor(() => expect(el.querySelector('[data-role="scene-say"]')!.textContent).toMatch(/all four places/), 3000);
    v.destroy();
  });
  it('grade 3 Explore: two prints, then three pictures', async () => {
    vi.useFakeTimers();
    const el = document.createElement('div');
    const v = patternMakerToy.explore(el, mkCtx(3));
    const stamps = el.querySelectorAll('[data-role="tick"]');
    const print = el.querySelector('[data-role="next"]')!;
    press(stamps[0]); press(stamps[1]); press(print);
    await vi.advanceTimersByTimeAsync(5000);
    press(stamps[2]); press(print);
    await vi.advanceTimersByTimeAsync(5000);
    expect(el.textContent).toMatch(/makes a pattern/);
    press(el.querySelectorAll('[data-role="scene-topic"]')[1]);
    el.querySelectorAll('[data-role="line"]').forEach(press);
    expect(el.textContent).toMatch(/Great printing/);
    v.destroy();
    vi.useRealTimers();
  });
});
