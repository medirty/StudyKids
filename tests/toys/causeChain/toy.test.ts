import { describe, it, expect } from 'vitest';
import { causeChainToy } from '../../../src/toys/gp/causeChain';
import { causeChainPack } from '../../../src/packs/gp/causeChain';
import { toysFor } from '../../../src/content/registry';
import { mulberry32 } from '../../../src/core/rng';
import type { Stage, ToyContext } from '../../../src/core/types';

const mkCtx = (stage: Stage): ToyContext => ({
  stage, autoRead: false,
  speech: { speak: async () => {}, stop() {}, available: true },
  sfx: { tick() {}, success() {}, tryAgain() {} },
  celebrate() {},
});
const gen = (stage: Stage, n = 300, seed = 5) => causeChainToy.generateQuestions(stage, n, mulberry32(seed));

describe('meta and registry', () => {
  it('is a gp toy for grades 1-3', () => {
    expect(causeChainToy.meta.id).toBe('causeChain');
    expect(causeChainToy.meta.subject).toBe('gp');
    expect(causeChainToy.meta.stages).toEqual([1, 2, 3]);
    for (const g of [1, 2, 3] as Stage[]) expect(toysFor('gp', g).map(t => t.meta.id)).toContain('causeChain');
  });
});

describe('generateQuestions', () => {
  it('grade 1: tick the 2 good reasons out of 4', () => {
    for (const q of gen(1)) {
      if (!('targets' in q)) throw new Error('grade 1 must tick');
      expect(q.options).toHaveLength(4);
      expect(new Set(q.options).size).toBe(4);
      expect(q.targets).toHaveLength(2);
      for (const t of q.targets) expect(q.options).toContain(t);
      expect(q.tip).not.toMatch(/wrong/i);
    }
  });
  it('grade 2: picks one card, mixes effect and weigh', () => {
    const qs = gen(2);
    expect(new Set(qs.map(q => q.kind))).toEqual(new Set(['effect', 'weigh']));
    for (const q of qs) {
      if (!('target' in q)) throw new Error('grade 2 must be a card question');
      expect(q.options).toHaveLength(3);
      expect(new Set(q.options).size).toBe(3);
      expect(q.options).toContain(q.target);
    }
  });
  it('grade 3: builds an order from tiles, mixes chain and rank', () => {
    const qs = gen(3);
    expect(new Set(qs.map(q => q.kind))).toEqual(new Set(['chain', 'rank']));
    for (const q of qs) {
      if (!('tiles' in q)) throw new Error('grade 3 must use tiles');
      expect(new Set(q.tiles).size).toBe(q.order.length);
      expect([...q.tiles].sort()).toEqual([...q.order].sort());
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
  it('grade 1 and 2: accepts the right answer, soft hint otherwise', () => {
    for (const q of [...gen(1, 20), ...gen(2, 20)]) {
      if ('targets' in q) {
        expect(causeChainToy.check(q, [...q.targets]).correct).toBe(true);
        expect(causeChainToy.check(q, [q.targets[0]]).correct).toBe(false);
      } else if ('target' in q) {
        expect(causeChainToy.check(q, q.target).correct).toBe(true);
        const r = causeChainToy.check(q, q.options.find(o => o !== q.target)!);
        expect(r.correct).toBe(false);
        expect(r.hint).toBeTruthy();
      }
    }
    expect(causeChainToy.check(gen(2, 1)[0], null).correct).toBe(false);
  });
  it('grade 3: only the exact order is right', () => {
    for (const q of gen(3, 20)) {
      if (!('order' in q)) continue;
      expect(causeChainToy.check(q, [...q.order]).correct).toBe(true);
      const r = causeChainToy.check(q, [...q.order].reverse());
      expect(r.correct).toBe(false);
      expect(r.hint).toBeTruthy();
    }
  });
});

describe('Challenge does not leak the answer', () => {
  it.each([1, 2, 3] as Stage[])('grade %i: nothing in the DOM marks the answer, nothing chosen yet', stage => {
    for (const q of gen(stage, 40)) {
      const el = document.createElement('div');
      const v = causeChainToy.renderChallenge(el, q, mkCtx(stage));
      expect(el.querySelector('[data-highlight]')).toBeNull();
      expect(el.innerHTML).not.toMatch(/is-correct|data-target|data-answer/);
      if (v.hasAnswer) expect(v.hasAnswer()).toBe(false);
      v.destroy();
    }
  });
});

describe('Explore differs by grade', () => {
  const E = causeChainPack.explore;
  // Explore is a picture per tab: the pictures are the buttons and the line under them tells what happened.
  const open = (stage: Stage) => { const el = document.createElement('div'); const v = causeChainToy.explore(el, mkCtx(stage)); return { el, v }; };
  const pics = (el: HTMLElement, role: string) => [...el.querySelectorAll(`[data-role="${role}"]`)];
  const tap = (el: HTMLElement, role: string, i = 0) => { pics(el, role)[i].dispatchEvent(new Event('click')); };
  const said = (el: HTMLElement) => el.querySelector('[data-role="scene-say"]')!.textContent;
  const tabs = (el: HTMLElement) => pics(el, 'scene-topic') as HTMLElement[];

  it('grade 1: every choice for every sky, and every job, shows its reason', () => {
    const { el, v } = open(1);
    const wear = E[1].wear, help = E[1].help;
    expect(tabs(el).map(t => t.textContent)).toEqual([wear.tab, help.tab]);
    for (const sky of wear.skies) {
      wear.items.forEach((item, i) => {
        tap(el, 'wear', i);
        expect(said(el)).toBe(wear.results[`${sky.id} ${item.id}`].short);
        tap(el, 'wear', i); // take it off again
      });
      tap(el, 'sky');
    }
    tabs(el)[1].click();
    help.jobs.forEach((job, i) => {
      tap(el, 'job', i);
      expect(said(el)).toBe(job.short);
      tap(el, 'job', i);
      expect(said(el)).toBe(job.undo.short);
    });
    v.destroy();
  });
  it('grade 2: the chain grows one step at a time from the newest picture; an older one only repeats', () => {
    const { el, v } = open(2);
    const path = E[2].chain.paths[0];
    tap(el, 'start', 0);
    expect(pics(el, 'step')).toHaveLength(1);
    tap(el, 'step', 0);
    expect(pics(el, 'step')).toHaveLength(2);
    tap(el, 'step', 0); // not the newest one: soft, nothing new
    expect(pics(el, 'step')).toHaveLength(2);
    expect(said(el)).toBe(path.steps[0].short);
    expect(said(el)).not.toMatch(/wrong/i);
    tap(el, 'step', 1);
    tap(el, 'step', 2);
    expect(pics(el, 'step')).toHaveLength(4);
    expect(said(el)).toBe(path.steps[3].short);
    v.destroy();
  });
  it('grade 3: each stone tap adds the next effect, near to far', () => {
    const { el, v } = open(3);
    const set = E[3].ripples;
    expect(tabs(el).map(t => t.textContent)).toEqual([set.tab, E[3].pipe.tab]);
    tap(el, 'water');
    expect(said(el)).toBe(set.first);
    tap(el, 'drop', 0);
    for (const step of set.drops[0].steps) {
      tap(el, 'water');
      expect(said(el)).toBe(step.short);
    }
    tabs(el)[1].click();
    for (const level of E[3].pipe.levels) {
      tap(el, 'pipe');
      expect(said(el)).toBe(level.short);
    }
    v.destroy();
  });
});
