import { describe, it, expect } from 'vitest';
import { teamUpToy } from '../../../src/toys/gp/teamUp';
import { toysFor } from '../../../src/content/registry';
import { mulberry32 } from '../../../src/core/rng';
import type { Stage, ToyContext } from '../../../src/core/types';

const mkCtx = (stage: Stage): ToyContext => ({
  stage, autoRead: false,
  speech: { speak: async () => {}, stop() {}, available: true },
  sfx: { tick() {}, success() {}, tryAgain() {} },
  celebrate() {},
});
const gen = (stage: Stage, n = 300, seed = 5) => teamUpToy.generateQuestions(stage, n, mulberry32(seed));

describe('meta and registry', () => {
  it('is a gp toy for grades 1-3', () => {
    expect(teamUpToy.meta.id).toBe('teamUp');
    expect(teamUpToy.meta.subject).toBe('gp');
    expect(teamUpToy.meta.stages).toEqual([1, 2, 3]);
    for (const g of [1, 2, 3] as Stage[]) expect(toysFor('gp', g).map(t => t.meta.id)).toContain('teamUp');
  });
});

describe('generateQuestions', () => {
  it('grade 1: picks one card of 3, covers all four kinds', () => {
    const qs = gen(1);
    expect(new Set(qs.map(q => q.kind))).toEqual(new Set(['turns', 'jobs', 'words', 'way']));
    for (const q of qs) {
      if (!('target' in q)) throw new Error('grade 1 must pick a card');
      expect(q.options).toHaveLength(3);
      expect(new Set(q.options).size).toBe(3);
      expect(q.options).toContain(q.target);
    }
  });
  it('grade 2: sorts 4 sentences into two bins, covers all four kinds', () => {
    const qs = gen(2);
    expect(new Set(qs.map(q => q.kind))).toEqual(new Set(['whyListen', 'kindFix', 'order', 'match']));
    for (const q of qs) {
      if (!('items' in q)) throw new Error('grade 2 must sort');
      expect(q.items).toHaveLength(4);
      expect(q.bins).toHaveLength(2);
      expect(new Set(q.items.map(i => i.label)).size).toBe(4);
      expect(Object.keys(q.correct)).toHaveLength(4);
      expect(q.tip).not.toMatch(/wrong/i);
    }
  });
  it('grade 3: tick the 2 that fit out of 4, covers all four kinds', () => {
    const qs = gen(3);
    expect(new Set(qs.map(q => q.kind))).toEqual(new Set(['plan', 'polite', 'facts', 'summary']));
    for (const q of qs) {
      if (!('targets' in q)) throw new Error('grade 3 must tick');
      expect(q.options).toHaveLength(4);
      expect(new Set(q.options).size).toBe(4);
      expect(q.targets).toHaveLength(2);
      for (const t of q.targets) expect(q.options).toContain(t);
    }
  });
  it('does not repeat inside a round of 5', () => {
    for (const g of [1, 2, 3] as Stage[]) {
      const qs = gen(g, 5);
      expect(new Set(qs.map(q => `${q.kind}|${q.topic}`)).size).toBe(5);
    }
  });
});

describe('check', () => {
  it('grade 1: the right card only', () => {
    for (const q of gen(1, 20)) {
      if (!('target' in q)) continue;
      expect(teamUpToy.check(q, q.target).correct).toBe(true);
      const r = teamUpToy.check(q, q.options.find(o => o !== q.target)!);
      expect(r.correct).toBe(false);
      expect(r.hint).toBeTruthy();
    }
    expect(teamUpToy.check(gen(1, 1)[0], null).correct).toBe(false);
  });
  it('grade 2: right sort is correct, a swapped sort gets a soft hint', () => {
    for (const q of gen(2, 20)) {
      if (!('items' in q)) continue;
      expect(teamUpToy.check(q, { ...q.correct }).correct).toBe(true);
      const swapped = Object.fromEntries(Object.entries(q.correct).map(([k, v]) => [k, v === q.bins[0].id ? q.bins[1].id : q.bins[0].id]));
      const r = teamUpToy.check(q, swapped);
      expect(r.correct).toBe(false);
      expect(r.hint).toBeTruthy();
    }
  });
  it('grade 3: needs both right lines', () => {
    for (const q of gen(3, 20)) {
      if (!('targets' in q)) continue;
      expect(teamUpToy.check(q, [...q.targets]).correct).toBe(true);
      expect(teamUpToy.check(q, [q.targets[0]]).correct).toBe(false);
    }
  });
});

describe('Challenge does not leak the answer', () => {
  it.each([1, 2, 3] as Stage[])('grade %i: nothing in the DOM marks the answer, nothing chosen yet', stage => {
    for (const q of gen(stage, 40)) {
      const el = document.createElement('div');
      const v = teamUpToy.renderChallenge(el, q, mkCtx(stage));
      expect(el.querySelector('[data-highlight]')).toBeNull();
      expect(el.innerHTML).not.toMatch(/is-correct|data-target|data-answer/);
      if (v.hasAnswer) expect(v.hasAnswer()).toBe(false);
      v.destroy();
    }
  });
});

describe('Explore differs by grade', () => {
  const open = (stage: Stage) => {
    const el = document.createElement('div');
    const v = teamUpToy.explore(el, mkCtx(stage));
    return { el, v };
  };
  const all = (el: HTMLElement, role: string) => [...el.querySelectorAll<SVGElement>(`[data-role="${role}"]`)];
  const tap = (e: Element) => e.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  const said = (el: HTMLElement) => el.querySelector('[data-role="scene-say"]')!.textContent!;
  const tabs = (el: HTMLElement) => all(el, 'scene-topic').map(b => b.textContent);
  it('grade 1: pass the star, share it; a friend does their job', () => {
    const { el, v } = open(1);
    expect(tabs(el)).toEqual(['Pass the star', 'Share it']);
    expect(all(el, 'friend')).toHaveLength(3);
    tap(all(el, 'friend')[0]);
    expect(said(el)).toBe('Mia draws the sun.');
    tap(all(el, 'scene-topic')[1]);
    expect(all(el, 'way')).toHaveLength(3);
    v.destroy();
  });
  it('grade 2: a voice before a listener is soft, then the listener reacts', () => {
    const { el, v } = open(2);
    expect(tabs(el)).toEqual(['Who listens?', 'The bridge']);
    expect(all(el, 'listener')).toHaveLength(2);
    tap(all(el, 'voice')[0]);
    expect(said(el)).toBe('Who listens?');
    tap(all(el, 'listener')[0]);
    expect(said(el)).toBe('Hee hee!');
    v.destroy();
  });
  it('grade 3: an idea goes on the board, words change the garden', () => {
    const { el, v } = open(3);
    expect(tabs(el)).toEqual(['Our plan', 'Ask for it']);
    tap(all(el, 'idea')[0]);
    expect(all(el, 'idea')[0].getAttribute('aria-pressed')).toBe('true');
    expect(said(el)).not.toMatch(/wrong/i);
    tap(all(el, 'scene-topic')[1]);
    expect(all(el, 'words')).toHaveLength(4);
    tap(all(el, 'words')[0]);
    expect(said(el)).toBe('clean air');
    v.destroy();
  });
});

describe('Challenge pictures', () => {
  const tap = (e: Element) => e.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  it('every question of every grade can be drawn', { timeout: 30000 }, () => {
    for (const g of [1, 2, 3] as Stage[]) for (const q of gen(g, 600)) {
      const el = document.createElement('div');
      teamUpToy.renderChallenge(el, q, mkCtx(g)).destroy();
    }
  });
  it('grade 2: tap a picture, then a box, until all four are sorted', () => {
    const q = gen(2, 1)[0];
    if (!('items' in q)) throw new Error('grade 2 must sort');
    const el = document.createElement('div');
    const v = teamUpToy.renderChallenge(el, q, mkCtx(2));
    const cards = el.querySelectorAll('[data-role="card"]'), bins = el.querySelectorAll('[data-role="bin"]');
    q.items.forEach((item, i) => { tap(cards[i]); tap(bins[q.bins.findIndex(b => b.id === q.correct[item.id])]); });
    expect(v.getAnswer()).toEqual(q.correct);
    v.destroy();
  });
  it.each([1, 3] as Stage[])('grade %i: tapping the right pictures gives the right answer', g => {
    const q = gen(g, 1)[0];
    const el = document.createElement('div');
    const v = teamUpToy.renderChallenge(el, q, mkCtx(g));
    const want = 'targets' in q ? q.targets : 'target' in q ? [q.target] : [];
    const choices = [...el.querySelectorAll('[data-role="choice"]')];
    for (const t of want) tap(choices.find(c => c.getAttribute('aria-label') === t)!);
    expect(teamUpToy.check(q, v.getAnswer()).correct).toBe(true);
    v.destroy();
  });
});
