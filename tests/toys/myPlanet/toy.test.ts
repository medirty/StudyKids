import { describe, it, expect } from 'vitest';
import { myPlanetToy } from '../../../src/toys/gp/myPlanet';
import { toysFor } from '../../../src/content/registry';
import { mulberry32 } from '../../../src/core/rng';
import type { Stage, ToyContext } from '../../../src/core/types';

const mkCtx = (stage: Stage): ToyContext => ({
  stage, autoRead: false,
  speech: { speak: async () => {}, stop() {}, available: true },
  sfx: { tick() {}, success() {}, tryAgain() {} },
  celebrate() {},
});
const gen = (stage: Stage, n = 300, seed = 5) => myPlanetToy.generateQuestions(stage, n, mulberry32(seed));

describe('meta and registry', () => {
  it('is a gp toy for grades 1-3', () => {
    expect(myPlanetToy.meta.id).toBe('myPlanet');
    expect(myPlanetToy.meta.subject).toBe('gp');
    expect(myPlanetToy.meta.stages).toEqual([1, 2, 3]);
    for (const g of [1, 2, 3] as Stage[]) expect(toysFor('gp', g).map(t => t.meta.id)).toContain('myPlanet');
  });
});

describe('generateQuestions', () => {
  it('grade 1: sorts 4 sentences into two bins, mixes learnFeel and again', () => {
    const qs = gen(1);
    expect(new Set(qs.map(q => q.kind))).toEqual(new Set(['learnFeel', 'again']));
    for (const q of qs) {
      if (!('items' in q)) throw new Error('grade 1 must sort');
      expect(q.items).toHaveLength(4);
      expect(q.bins).toHaveLength(2);
      expect(new Set(q.items.map(i => i.label)).size).toBe(4);
      expect(Object.keys(q.correct)).toHaveLength(4);
      expect(q.tip).not.toMatch(/wrong/i);
    }
  });
  it('grade 2: tick the 2 that fit out of 4, mixes from and life', () => {
    const qs = gen(2);
    expect(new Set(qs.map(q => q.kind))).toEqual(new Set(['from', 'life']));
    for (const q of qs) {
      if (!('targets' in q)) throw new Error('grade 2 must tick');
      expect(q.options).toHaveLength(4);
      expect(new Set(q.options).size).toBe(4);
      expect(q.targets).toHaveLength(2);
      for (const t of q.targets) expect(q.options).toContain(t);
    }
  });
  it('grade 3: picks one card of 3, mixes changed and action', () => {
    const qs = gen(3);
    expect(new Set(qs.map(q => q.kind))).toEqual(new Set(['changed', 'action']));
    for (const q of qs) {
      if (!('target' in q)) throw new Error('grade 3 must pick a card');
      expect(q.options).toHaveLength(3);
      expect(new Set(q.options).size).toBe(3);
      expect(q.options).toContain(q.target);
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
  it('grade 1: right sort is correct, a swapped sort gets a soft hint', () => {
    for (const q of gen(1, 20)) {
      if (!('items' in q)) continue;
      expect(myPlanetToy.check(q, { ...q.correct }).correct).toBe(true);
      const swapped = Object.fromEntries(Object.entries(q.correct).map(([k, v]) => [k, v === q.bins[0].id ? q.bins[1].id : q.bins[0].id]));
      const r = myPlanetToy.check(q, swapped);
      expect(r.correct).toBe(false);
      expect(r.hint).toBeTruthy();
    }
  });
  it('grade 2: needs both right lines', () => {
    for (const q of gen(2, 20)) {
      if (!('targets' in q)) continue;
      expect(myPlanetToy.check(q, [...q.targets]).correct).toBe(true);
      expect(myPlanetToy.check(q, [q.targets[0]]).correct).toBe(false);
    }
  });
  it('grade 3: the right card only', () => {
    for (const q of gen(3, 20)) {
      if (!('target' in q)) continue;
      expect(myPlanetToy.check(q, q.target).correct).toBe(true);
      const r = myPlanetToy.check(q, q.options.find(o => o !== q.target)!);
      expect(r.correct).toBe(false);
      expect(r.hint).toBeTruthy();
    }
    expect(myPlanetToy.check(gen(3, 1)[0], null).correct).toBe(false);
  });
});

describe('Challenge does not leak the answer', () => {
  it.each([1, 2, 3] as Stage[])('grade %i: nothing in the DOM marks the answer, nothing chosen yet', stage => {
    for (const q of gen(stage, 40)) {
      const el = document.createElement('div');
      const v = myPlanetToy.renderChallenge(el, q, mkCtx(stage));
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
    const v = myPlanetToy.explore(el, mkCtx(stage));
    return { el, v };
  };
  const all = (el: HTMLElement, role: string) => [...el.querySelectorAll<SVGElement>(`[data-role="${role}"]`)];
  const tap = (e: Element) => e.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  const said = (el: HTMLElement) => el.querySelector('[data-role="scene-say"]')!.textContent!;
  const tabs = (el: HTMLElement) => all(el, 'scene-topic').map(b => b.textContent);
  it('grade 1: my day and build it; a picture shows what Kai learned', () => {
    const { el, v } = open(1);
    expect(tabs(el)).toEqual(['My day', 'Build it']);
    expect(all(el, 'act')).toHaveLength(3);
    tap(all(el, 'act')[0]);
    expect(said(el)).toMatch(/Learned/);
    expect(said(el)).not.toMatch(/wrong/i);
    v.destroy();
  });
  it('grade 2: a place before a friend is soft, a friend then a place uses the lesson', () => {
    const { el, v } = open(2);
    expect(tabs(el)).toEqual(['Friends', 'My tree']);
    expect(all(el, 'mate')).toHaveLength(3);
    tap(all(el, 'place')[0]);
    expect(said(el)).toBe('Tap a friend first.');
    tap(all(el, 'mate')[0]);
    tap(all(el, 'place')[1]);
    expect(said(el)).toBe('At school!');
    v.destroy();
  });
  it('grade 3: clues change the view, and actions change the planet', () => {
    const { el, v } = open(3);
    expect(tabs(el)).toEqual(['New view', 'Our planet']);
    expect(all(el, 'topic')).toHaveLength(2);
    expect(all(el, 'clue')).toHaveLength(3);
    tap(all(el, 'clue')[0]);
    expect(all(el, 'clue')[0].getAttribute('aria-pressed')).toBe('true');
    tap(all(el, 'scene-topic')[1]);
    expect(all(el, 'act')).toHaveLength(3);
    tap(all(el, 'act')[0]);
    expect(said(el)).toBe('clean up!');
    v.destroy();
  });
});

describe('Challenge pictures', () => {
  const tap = (e: Element) => e.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  it('every question of every grade can be drawn', { timeout: 30000 }, () => {
    for (const g of [1, 2, 3] as Stage[]) for (const q of gen(g, 300)) {
      const el = document.createElement('div');
      myPlanetToy.renderChallenge(el, q, mkCtx(g)).destroy();
    }
  });
  it('grade 1: tap a picture, then a jar, until all four are sorted', () => {
    const q = gen(1, 1)[0];
    if (!('items' in q)) throw new Error('grade 1 must sort');
    const el = document.createElement('div');
    const v = myPlanetToy.renderChallenge(el, q, mkCtx(1));
    const cards = el.querySelectorAll('[data-role="card"]'), bins = el.querySelectorAll('[data-role="bin"]');
    q.items.forEach((item, i) => { tap(cards[i]); tap(bins[q.bins.findIndex(b => b.id === q.correct[item.id])]); });
    expect(v.getAnswer()).toEqual(q.correct);
    v.destroy();
  });
  it.each([2, 3] as Stage[])('grade %i: tapping the right pictures gives the right answer', g => {
    const q = gen(g, 1)[0];
    const el = document.createElement('div');
    const v = myPlanetToy.renderChallenge(el, q, mkCtx(g));
    const want = 'targets' in q ? q.targets : 'target' in q ? [q.target] : [];
    const choices = [...el.querySelectorAll('[data-role="choice"]')];
    for (const t of want) tap(choices.find(c => c.getAttribute('aria-label') === t)!);
    expect(myPlanetToy.check(q, v.getAnswer()).correct).toBe(true);
    v.destroy();
  });
});
