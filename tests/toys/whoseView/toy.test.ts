import { describe, it, expect } from 'vitest';
import { whoseViewToy } from '../../../src/toys/gp/whoseView';
import { toysFor } from '../../../src/content/registry';
import { mulberry32 } from '../../../src/core/rng';
import type { Stage, ToyContext } from '../../../src/core/types';

const mkCtx = (stage: Stage): ToyContext => ({
  stage, autoRead: false,
  speech: { speak: async () => {}, stop() {}, available: true },
  sfx: { tick() {}, success() {}, tryAgain() {} },
  celebrate() {},
});
const gen = (stage: Stage, n = 300, seed = 5) => whoseViewToy.generateQuestions(stage, n, mulberry32(seed));

describe('meta and registry', () => {
  it('is a gp toy for grades 1-3', () => {
    expect(whoseViewToy.meta.id).toBe('whoseView');
    expect(whoseViewToy.meta.subject).toBe('gp');
    expect(whoseViewToy.meta.stages).toEqual([1, 2, 3]);
    for (const g of [1, 2, 3] as Stage[]) expect(toysFor('gp', g).map(t => t.meta.id)).toContain('whoseView');
  });
});

describe('generateQuestions', () => {
  it.each([1, 2, 3] as Stage[])('grade %i: unique options, one correct, soft tip, note', stage => {
    for (const x of gen(stage)) {
      expect(x.options.length, x.prompt).toBeGreaterThanOrEqual(3);
      expect(new Set(x.options).size, x.prompt).toBe(x.options.length);
      expect(x.options).toContain(x.target);
      expect(x.tip).not.toMatch(/wrong/i);
      expect(x.note.length).toBeGreaterThan(5);
    }
  });
  it('grade 1: mixes matching a view and fairness', () => {
    expect(new Set(gen(1).map(q => q.kind))).toEqual(new Set(['view', 'fair']));
  });
  it('grade 2: mixes fact or opinion and a missing view', () => {
    expect(new Set(gen(2).map(q => q.kind))).toEqual(new Set(['factOpinion', 'missing']));
  });
  it('grade 3: mixes same and different', () => {
    expect(new Set(gen(3).map(q => q.kind))).toEqual(new Set(['same', 'differ']));
  });
  it('grade 3 compare: the target is the only option that fits', () => {
    for (const x of gen(3)) {
      expect(x.lines).toHaveLength(2);
      const holders = (o: string) => x.lines.filter(l => l.includes(o)).length;
      for (const o of x.options) expect(holders(o), o).toBeGreaterThan(0);
      if (x.kind === 'same') expect(x.options.filter(o => holders(o) === 2)).toEqual([x.target]);
      else expect(x.options.filter(o => holders(o) === 1).length).toBe(2);
      if (x.kind === 'differ') expect(holders(x.target)).toBe(1);
    }
  });
  it('grade 2 missing: the target is not among those who spoke', () => {
    for (const x of gen(2).filter(q => q.kind === 'missing')) {
      expect(x.lines.some(l => l.startsWith(`${x.target}:`))).toBe(false);
      for (const o of x.options.filter(o => o !== x.target)) expect(x.lines.some(l => l.startsWith(`${o}:`)), o).toBe(true);
    }
  });
  it('does not repeat inside a round of 10', () => {
    for (const g of [1, 2, 3] as Stage[]) {
      const qs = gen(g, 10);
      expect(new Set(qs.map(q => `${q.kind}|${q.topic}|${q.target}`)).size).toBe(10);
    }
  });
});

describe('check', () => {
  it('accepts the target and gives a soft hint otherwise', () => {
    const [q] = gen(2, 1);
    expect(whoseViewToy.check(q, q.target).correct).toBe(true);
    const r = whoseViewToy.check(q, q.options.find(o => o !== q.target)!);
    expect(r.correct).toBe(false);
    expect(r.hint).toBeTruthy();
    expect(whoseViewToy.check(q, null).correct).toBe(false);
  });
});

describe('Challenge does not leak the answer', () => {
  it.each([1, 2, 3] as Stage[])('grade %i: nothing in the DOM marks the target', stage => {
    const [q] = gen(stage, 1);
    const el = document.createElement('div');
    const v = whoseViewToy.renderChallenge(el, q, mkCtx(stage));
    expect(el.querySelector('[data-highlight]')).toBeNull();
    expect(el.innerHTML).not.toMatch(/is-correct|data-target|data-answer/);
    expect(v.getAnswer()).toBeNull();
    v.destroy();
  });
});

describe('Explore', () => {
  it.each([1, 2, 3] as Stage[])('grade %i: six lines, each tap gives a verdict, lines differ from Challenge', stage => {
    const el = document.createElement('div');
    const v = whoseViewToy.explore(el, mkCtx(stage));
    const lines = [...el.querySelectorAll<HTMLElement>('[data-role="line"]')];
    expect(lines).toHaveLength(6);
    lines[0].click();
    expect(el.querySelector('[data-role="verdict"]')!.textContent).not.toBe('');
    const challenge = new Set(gen(stage, 300).flatMap(q => [...q.options, ...q.lines]));
    for (const l of lines) expect(challenge.has(l.textContent!), l.textContent!).toBe(false);
    v.destroy();
  });
});
