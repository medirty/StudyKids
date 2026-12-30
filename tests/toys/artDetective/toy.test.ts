import { describe, it, expect } from 'vitest';
import { artDetectiveToy, type ArtAnswer, type ArtQuestion } from '../../../src/toys/art/artDetective';
import { toysFor } from '../../../src/content/registry';
import { mulberry32 } from '../../../src/core/rng';
import type { Stage, ToyContext } from '../../../src/core/types';

const mkCtx = (stage: Stage): ToyContext => ({
  stage, autoRead: false,
  speech: { speak: async () => {}, stop() {}, available: true },
  sfx: { tick() {}, success() {}, tryAgain() {} },
  celebrate() {},
});
const gen = (stage: Stage, n = 300, seed = 5) => artDetectiveToy.generateQuestions(stage, n, mulberry32(seed));
const right = (q: ArtQuestion): ArtAnswer => {
  if ('options' in q) return q.right;
  if ('spots' in q) return q.target;
  return Object.fromEntries(q.cards.map(c => [c.id, c.bin]));
};
const wrong = (q: ArtQuestion): ArtAnswer => {
  if ('options' in q) return q.options.filter(o => !q.right.includes(o));
  if ('spots' in q) return q.spots.find(s => s.id !== q.target)!.id;
  return Object.fromEntries(q.cards.map(c => [c.id, q.bins[0].id]));
};

describe('Art Detective', () => {
  it('is an art toy for grades 1-3', () => {
    expect(artDetectiveToy.meta.stages).toEqual([1, 2, 3]);
    for (const g of [1, 2, 3] as Stage[]) expect(toysFor('art', g).map(t => t.meta.id)).toContain('artDetective');
    expect(gen(4, 5)).toEqual([]);
  });
  it('each grade has its own kinds, no repeats in a round', () => {
    expect(new Set(gen(1).map(q => q.kind))).toEqual(new Set(['like', 'why', 'around']));
    expect(new Set(gen(2).map(q => q.kind))).toEqual(new Set(['name', 'change', 'form']));
    expect(new Set(gen(3).map(q => q.kind))).toEqual(new Set(['compare', 'kind', 'time', 'story']));
    for (const g of [1, 2, 3] as Stage[]) expect(new Set(gen(g, 5).map(q => `${q.kind}|${q.topic}`)).size).toBe(5);
  });
  it('options and cards are unique, answers are among them', () => {
    for (const q of [...gen(1), ...gen(2), ...gen(3)]) {
      if ('options' in q) {
        expect(new Set(q.options).size).toBe(4);
        for (const r of q.right) expect(q.options).toContain(r);
      } else if ('spots' in q) {
        expect(q.spots.map(s => s.id)).toContain(q.target);
        expect(new Set(q.spots.map(s => s.name)).size).toBe(4);
      } else expect(new Set(q.cards.map(c => c.text)).size).toBe(4);
    }
  });
  it.each([1, 2, 3] as Stage[])('grade %i: checks gently and marks nothing in the DOM', stage => {
    for (const q of gen(stage, 60)) {
      expect(artDetectiveToy.check(q, right(q)).correct).toBe(true);
      const r = artDetectiveToy.check(q, wrong(q));
      expect(r.correct).toBe(false);
      expect(r.hint).toBeTruthy();
      expect(r.hint).not.toMatch(/wrong/i);
      const el = document.createElement('div');
      const v = artDetectiveToy.renderChallenge(el, q, mkCtx(stage));
      expect(el.innerHTML).not.toMatch(/is-correct|data-target|data-answer|data-bin/);
      v.destroy();
    }
  });
  const all = (el: HTMLElement, role: string) => [...el.querySelectorAll(`[data-role="${role}"]`)];
  const tap = (e: Element) => e.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  const tabs = (el: HTMLElement) => all(el, 'scene-topic').map(b => b.textContent);
  const said = (el: HTMLElement) => el.querySelector('[data-role="scene-say"]')!.textContent;
  const open = (stage: Stage) => {
    const el = document.createElement('div');
    return { el, v: artDetectiveToy.explore(el, mkCtx(stage)) };
  };
  it('grade 1 Explore: a room to look at, then hands that make art', () => {
    const { el, v } = open(1);
    expect(tabs(el)).toEqual(['Art walk', 'Made by hands']);
    expect(all(el, 'thing')).toHaveLength(4);
    tap(all(el, 'thing')[0]);
    expect(said(el)).toBe('wall painting');
    tap(all(el, 'scene-topic')[1]);
    expect(all(el, 'material')).toHaveLength(3);
    v.destroy();
  });
  it('grade 2 Explore: magic glasses and art tools', () => {
    const { el, v } = open(2);
    expect(tabs(el)).toEqual(['Magic glasses', 'Art tools']);
    tap(all(el, 'sun')[0]);
    expect(said(el)).toBe('Night now!');
    tap(all(el, 'glass')[1]);
    expect(said(el)).toBe('lines');
    tap(all(el, 'scene-topic')[1]);
    tap(all(el, 'tool')[1]);
    expect(said(el)).toBe('Sculpture');
    v.destroy();
  });
  it('grade 3 Explore: the time machine and kind words', () => {
    const { el, v } = open(3);
    expect(tabs(el)).toEqual(['Time machine', 'Kind words']);
    const slider = el.querySelector<HTMLInputElement>('[data-role="slider"]')!;
    slider.value = '2';
    slider.dispatchEvent(new Event('input'));
    expect(said(el)).toBe('Today');
    tap(all(el, 'scene-topic')[1]);
    tap(all(el, 'star')[0]);
    expect(said(el)).toBe('Now one idea.');
    v.destroy();
  });
});
