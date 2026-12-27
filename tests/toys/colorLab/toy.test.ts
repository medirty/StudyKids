import { describe, it, expect, vi } from 'vitest';
import { colorLabToy } from '../../../src/toys/art/colorLab';
import { toysFor } from '../../../src/content/registry';
import { mulberry32 } from '../../../src/core/rng';
import type { Stage, ToyContext } from '../../../src/core/types';

const mkCtx = (stage: Stage): ToyContext => ({
  stage, autoRead: false,
  speech: { speak: async () => {}, stop() {}, available: true },
  sfx: { tick() {}, success() {}, tryAgain() {} },
  celebrate() {},
});
const gen = (stage: Stage, n = 300, seed = 5) => colorLabToy.generateQuestions(stage, n, mulberry32(seed));

describe('meta and registry', () => {
  it('is an art toy for grades 1-2', () => {
    expect(colorLabToy.meta.id).toBe('colorLab');
    expect(colorLabToy.meta.subject).toBe('art');
    expect(colorLabToy.meta.stages).toEqual([1, 2]);
    for (const g of [1, 2] as Stage[]) expect(toysFor('art', g).map(t => t.meta.id)).toContain('colorLab');
  });
});

describe('generateQuestions', () => {
  it('grade 1: three cards, one right, covers mix and recipe', () => {
    const qs = gen(1);
    expect(new Set(qs.map(q => q.kind))).toEqual(new Set(['mix', 'recipe']));
    for (const q of qs) {
      if (!('options' in q)) throw new Error('grade 1 picks a card');
      expect(q.options).toHaveLength(3);
      expect(new Set(q.options.map(o => o.id)).size).toBe(3);
      expect(q.options.map(o => o.id)).toContain(q.target);
    }
  });
  it('grade 2: swatches, covers four kinds, the target is truly darkest/lightest/lighter/darker', () => {
    const qs = gen(2);
    expect(new Set(qs.map(q => q.kind))).toEqual(new Set(['darkest', 'lightest', 'addWhite', 'addBlack']));
    for (const q of qs) {
      if (!('swatches' in q)) throw new Error('grade 2 picks a swatch');
      const order = q.kind === 'darkest' || q.kind === 'lightest';
      const size = order ? 4 : 3;
      expect(q.swatches).toHaveLength(size);
      expect(new Set(q.swatches.map(s => s.id)).size).toBe(size);
      const t = Number(q.target);
      const ids = q.swatches.map(s => Number(s.id));
      if (q.kind === 'darkest') expect(q.target).toBe([...ids].sort((a, b) => b - a).join(','));
      if (q.kind === 'lightest') expect(q.target).toBe([...ids].sort((a, b) => a - b).join(','));
      if (!order) expect(ids).toContain(t);
      if (q.kind === 'addWhite') expect(ids.filter(i => i < 2)).toEqual([t]);
      if (q.kind === 'addBlack') expect(ids.filter(i => i > 2)).toEqual([t]);
      expect(q.tip).not.toMatch(/wrong/i);
    }
  });
  it('grade 3 has no Color Lab questions', () => {
    expect(gen(3, 5)).toEqual([]);
  });
  it('does not repeat inside a round of 5', () => {
    for (const g of [1, 2] as Stage[]) {
      const qs = gen(g, 5);
      expect(new Set(qs.map(q => `${q.kind}|${q.topic}`)).size).toBe(5);
    }
  });
});

describe('check', () => {
  it('right answer only, with a soft hint otherwise', () => {
    for (const g of [1, 2] as Stage[]) {
      for (const q of gen(g, 40)) {
        expect(colorLabToy.check(q, q.target).correct).toBe(true);
        const other = 'options' in q ? q.options.find(o => o.id !== q.target)!.id : q.swatches.find(s => s.id !== q.target)!.id;
        const r = colorLabToy.check(q, other);
        expect(r.correct).toBe(false);
        expect(r.hint).toBeTruthy();
        expect(colorLabToy.check(q, null).correct).toBe(false);
      }
    }
  });
});

describe('Challenge does not leak the answer', () => {
  it.each([1, 2] as Stage[])('grade %i: nothing in the DOM marks the answer, nothing chosen yet', stage => {
    for (const q of gen(stage, 40)) {
      const el = document.createElement('div');
      const v = colorLabToy.renderChallenge(el, q, mkCtx(stage));
      expect(el.querySelector('[data-highlight]')).toBeNull();
      expect(el.innerHTML).not.toMatch(/is-correct|data-target|data-answer/);
      expect(v.getAnswer()).toBeNull();
      if (v.hasAnswer) expect(v.hasAnswer()).toBe(false);
      v.destroy();
    }
  });
  const tap = (el: HTMLElement, role: string, i = 0) =>
    el.querySelectorAll(`[data-role="${role}"]`)[i].dispatchEvent(new MouseEvent('click'));
  it('grade 2: the line-up is ready only when all four fish are in it', () => {
    const q = gen(2, 40).find(x => x.kind === 'darkest')!;
    const el = document.createElement('div');
    const v = colorLabToy.renderChallenge(el, q, mkCtx(2));
    for (const i of [0, 1, 2]) tap(el, 'fish', i);
    expect(v.hasAnswer!()).toBe(false);
    tap(el, 'fish', 3);
    expect(v.hasAnswer!()).toBe(true);
    v.reset();
    expect(v.getAnswer()).toBeNull();
    v.destroy();
  });
  it('grade 1: a first wrong try does not show the colour, and a second tap is still possible', async () => {
    vi.useFakeTimers();
    const q = gen(1, 40).find(x => 'given' in x && x.given.length === 2)!;
    if (!('options' in q)) throw new Error('grade 1');
    const el = document.createElement('div');
    const v = colorLabToy.renderChallenge(el, q, mkCtx(1));
    const wrong = q.options.findIndex(o => o.id !== q.target);
    tap(el, 'choice', wrong);
    v.getAnswer();
    await vi.advanceTimersByTimeAsync(3000);
    expect(el.querySelector('[data-role="bowl"]')).toBeNull();
    tap(el, 'choice', q.options.findIndex(o => o.id === q.target));
    expect(v.getAnswer()).toBe(q.target);
    await vi.advanceTimersByTimeAsync(3000);
    v.destroy();
    vi.useRealTimers();
  });
});

describe('Explore differs by grade', () => {
  const lines = (el: HTMLElement) => [...el.querySelectorAll('[data-role="line"]')];
  const verdict = (el: HTMLElement) => el.querySelector('[data-role="verdict"]')!.textContent!;
  const tap = async (e: Element) => { e.dispatchEvent(new MouseEvent('click')); await vi.advanceTimersByTimeAsync(3000); };
  it('grade 1: the same pot twice is soft, mixing all three pairs finishes', async () => {
    vi.useFakeTimers();
    const el = document.createElement('div');
    const v = colorLabToy.explore(el, mkCtx(1));
    const [red, yellow, blue] = lines(el);
    expect(lines(el)).toHaveLength(3);
    await tap(red); await tap(red);
    expect(verdict(el)).not.toMatch(/wrong/i);
    await tap(yellow);
    expect(verdict(el)).toMatch(/orange/);
    await tap(yellow); await tap(blue);
    expect(verdict(el)).toMatch(/green/);
    await tap(red); await tap(blue);
    expect(verdict(el)).toMatch(/all the new colours/);
    v.destroy();
    vi.useRealTimers();
  });
  it('grade 2: white goes lighter, black goes darker, both ends finish', async () => {
    vi.useFakeTimers();
    const el = document.createElement('div');
    const v = colorLabToy.explore(el, mkCtx(2));
    const [white, black] = lines(el);
    const hex = () => el.querySelector('[data-role="blob"]')!.getAttribute('data-hex');
    const mid = hex();
    await tap(white);
    expect(hex()).not.toBe(mid);
    expect(verdict(el)).toMatch(/lighter/);
    await tap(white);
    expect(verdict(el)).toMatch(/lighter/);
    for (let i = 0; i < 4; i++) await tap(black);
    expect(verdict(el)).toMatch(/light tone and a dark tone/);
    v.destroy();
    vi.useRealTimers();
  });
});
