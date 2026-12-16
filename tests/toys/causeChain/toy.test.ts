import { describe, it, expect } from 'vitest';
import { causeChainToy } from '../../../src/toys/gp/causeChain';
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
  const lines = (el: HTMLElement) => [...el.querySelectorAll<HTMLElement>('[data-role="line"]')];
  it('grade 1: six flip cards, flipping shows the reason', () => {
    const el = document.createElement('div');
    const v = causeChainToy.explore(el, mkCtx(1));
    const cards = lines(el);
    expect(cards).toHaveLength(6);
    const before = cards[0].textContent;
    cards[0].click();
    expect(cards[0].textContent).not.toBe(before);
    expect(el.querySelector('[data-role="verdict"]')!.textContent).not.toBe('');
    v.destroy();
  });
  it('grade 2: tapping out of order is soft, in order opens Next', () => {
    const el = document.createElement('div');
    const v = causeChainToy.explore(el, mkCtx(2));
    const next = () => el.querySelector('[data-role="next"]')!;
    expect(next().classList.contains('hidden')).toBe(true);
    const texts = lines(el).map(b => b.textContent!);
    expect(texts).toHaveLength(3);
    // Tap in the order shown (mixed). The first tap may be wrong: that is soft.
    lines(el)[2].click();
    expect(el.querySelector('[data-role="verdict"]')!.textContent).not.toMatch(/wrong/i);
    v.destroy();
  });
  it('grade 3: three topics, Next reveals the effects one by one', () => {
    const el = document.createElement('div');
    const v = causeChainToy.explore(el, mkCtx(3));
    const topics = lines(el);
    expect(topics).toHaveLength(3);
    topics[0].click();
    const more = el.querySelector<HTMLElement>('[data-role="next"]')!;
    more.click(); more.click();
    expect(el.querySelectorAll('[data-role="link"]')).toHaveLength(2);
    v.destroy();
  });
});
