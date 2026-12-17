import { describe, it, expect } from 'vitest';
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
  it('grade 1: drawing all six lines finishes', () => {
    const el = document.createElement('div');
    const v = lineTextureToy.explore(el, mkCtx(1));
    const btns = [...el.querySelectorAll<HTMLElement>('[data-role="line"]')];
    expect(btns).toHaveLength(6);
    btns.forEach(b => b.click());
    expect(el.querySelectorAll('[data-role="drawn"]').length).toBeGreaterThan(0);
    expect(verdict(el)).toMatch(/every kind of line/);
    v.destroy();
  });
  it('grade 2: stamping each mark four times finishes', () => {
    const el = document.createElement('div');
    const v = lineTextureToy.explore(el, mkCtx(2));
    const marks = [...el.querySelectorAll<HTMLElement>('[data-role="tick"]')];
    const paper = el.querySelector<HTMLElement>('[data-role="paper"]')!;
    expect(marks).toHaveLength(4);
    marks[0].click(); paper.click();
    expect(verdict(el)).toMatch(/rough/);
    for (const m of marks) { m.click(); for (let i = 0; i < 4; i++) paper.click(); }
    expect(verdict(el)).toMatch(/four textures/);
    v.destroy();
  });
});
