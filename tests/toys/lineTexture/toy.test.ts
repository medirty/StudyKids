import { describe, it, expect, vi } from 'vitest';
import { lineTextureToy } from '../../../src/toys/art/lineTexture';
import { toysFor } from '../../../src/content/registry';
import { mulberry32 } from '../../../src/core/rng';
import type { Stage, ToyContext } from '../../../src/core/types';

const mkCtx = (stage: Stage): ToyContext => ({
  stage, autoRead: false,
  speech: { speak: async () => {}, stop() {}, available: true },
  sfx: { tick() {}, success() {}, tryAgain() {} },
  celebrate() {},
});
const gen = (stage: Stage, n = 300, seed = 5) => lineTextureToy.generateQuestions(stage, n, mulberry32(seed));
const choices = (q: ReturnType<typeof gen>[number]) => ('options' in q ? q.options.map(o => o.id) : q.pics.map(p => p.id));

describe('meta and questions', () => {
  it('is an art toy for grades 1-2', () => {
    expect(lineTextureToy.meta.id).toBe('lineTexture');
    expect(lineTextureToy.meta.stages).toEqual([1, 2]);
    for (const g of [1, 2] as Stage[]) expect(toysFor('art', g).map(t => t.meta.id)).toContain('lineTexture');
  });
  it.each([1, 2] as Stage[])('grade %i: three unique choices, one right, two kinds', stage => {
    const qs = gen(stage);
    expect(new Set(qs.map(q => q.kind)).size).toBe(2);
    for (const q of qs) {
      const ids = choices(q);
      expect(ids).toHaveLength(3);
      expect(new Set(ids).size).toBe(3);
      expect(ids).toContain(q.target);
      expect(q.tip).not.toMatch(/wrong/i);
    }
  });
  it('grade 3 has none, and a round of 5 does not repeat', () => {
    expect(gen(3, 5)).toEqual([]);
    for (const g of [1, 2] as Stage[]) expect(new Set(gen(g, 5).map(q => `${q.kind}|${q.topic}`)).size).toBe(5);
  });
});

describe('check and leaks', () => {
  it.each([1, 2] as Stage[])('grade %i: right answer only; DOM marks nothing', stage => {
    for (const q of gen(stage, 40)) {
      expect(lineTextureToy.check(q, q.target).correct).toBe(true);
      const r = lineTextureToy.check(q, choices(q).find(id => id !== q.target)!);
      expect(r.correct).toBe(false);
      expect(r.hint).toBeTruthy();
      const el = document.createElement('div');
      const v = lineTextureToy.renderChallenge(el, q, mkCtx(stage));
      expect(el.innerHTML).not.toMatch(/is-correct|data-target|data-answer|data-highlight/);
      expect(v.getAnswer()).toBeNull();
      v.destroy();
    }
  });
});

describe('Explore differs by grade', () => {
  const verdict = (el: HTMLElement) => el.querySelector('[data-role="verdict"]')!.textContent!;
  const tap = async (e: Element) => { e.dispatchEvent(new MouseEvent('click')); await vi.advanceTimersByTimeAsync(3000); };
  it('grade 1: drawing all six lines finishes', async () => {
    vi.useFakeTimers();
    const el = document.createElement('div');
    const v = lineTextureToy.explore(el, mkCtx(1));
    const things = [...el.querySelectorAll('[data-role="line"]')];
    expect(things).toHaveLength(6);
    for (const t of things) await tap(t);
    expect(el.querySelector('[data-role="drawn"]')).not.toBeNull();
    expect(verdict(el)).toMatch(/every kind of line/);
    v.destroy();
    vi.useRealTimers();
  });
  it('grade 2: six stamps on each of the four shapes finishes', async () => {
    vi.useFakeTimers();
    const el = document.createElement('div');
    const v = lineTextureToy.explore(el, mkCtx(2));
    const stamps = [...el.querySelectorAll('[data-role="tick"]')];
    expect(stamps).toHaveLength(4);
    for (const [i, s] of stamps.entries()) {
      await tap(s);
      for (let n = 0; n < 6; n++) await tap(el.querySelector('[data-role="paper"]')!);
      if (i === 0) expect(verdict(el)).toMatch(/rough/);
    }
    expect(verdict(el)).toMatch(/four textures/);
    v.destroy();
    vi.useRealTimers();
  });
});

describe('Challenge play', () => {
  const tap = (el: HTMLElement, role: string) => el.querySelector(`[data-role="${role}"]`)!.dispatchEvent(new MouseEvent('click'));
  it('grade 2: every question draws, and a skin needs a stamp and a mark on the shape', () => {
    for (const q of gen(2, 300)) {
      const el = document.createElement('div');
      const v = lineTextureToy.renderChallenge(el, q, mkCtx(2));
      tap(el, 'choice');
      if (q.kind === 'marks') {
        expect(v.hasAnswer!()).toBe(false);
        tap(el, 'paper');
      }
      expect(v.hasAnswer!()).toBe(true);
      v.reset();
      expect(v.getAnswer()).toBeNull();
      v.destroy();
    }
  });
});
