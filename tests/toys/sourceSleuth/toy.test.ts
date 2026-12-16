import { describe, it, expect } from 'vitest';
import { sourceSleuthToy } from '../../../src/toys/gp/sourceSleuth';
import { toysFor } from '../../../src/content/registry';
import { mulberry32 } from '../../../src/core/rng';
import type { Stage, ToyContext } from '../../../src/core/types';

const mkCtx = (stage: Stage): ToyContext => ({
  stage, autoRead: false,
  speech: { speak: async () => {}, stop() {}, available: true },
  sfx: { tick() {}, success() {}, tryAgain() {} },
  celebrate() {},
});
const gen = (stage: Stage, n = 300, seed = 5) => sourceSleuthToy.generateQuestions(stage, n, mulberry32(seed));

describe('meta and registry', () => {
  it('is a gp toy for grades 1-3', () => {
    expect(sourceSleuthToy.meta.id).toBe('sourceSleuth');
    expect(sourceSleuthToy.meta.subject).toBe('gp');
    expect(sourceSleuthToy.meta.stages).toEqual([1, 2, 3]);
    for (const g of [1, 2, 3] as Stage[]) expect(toysFor('gp', g).map(t => t.meta.id)).toContain('sourceSleuth');
  });
});

describe('generateQuestions', () => {
  it.each([1, 2, 3] as Stage[])('grade %i: three unique options, one correct, soft tip, note', stage => {
    const qs = gen(stage);
    expect(qs).toHaveLength(300);
    for (const x of qs) {
      expect(x.options, x.prompt).toHaveLength(3);
      expect(new Set(x.options).size, x.prompt).toBe(3);
      expect(x.options).toContain(x.target);
      expect(x.tip.length).toBeGreaterThan(5);
      expect(x.tip).not.toMatch(/wrong/i);
      expect(x.note.length).toBeGreaterThan(5);
    }
  });
  it('grade 1: shows the question as a line', () => {
    for (const x of gen(1)) { expect(x.kind).toBe('where'); expect(x.lines).toHaveLength(1); expect(x.lines[0].endsWith('?')).toBe(true); }
  });
  it('grade 2: asks which source to trust', () => {
    for (const x of gen(2)) expect(x.kind).toBe('trust');
  });
  it('grade 3: mixes two-source and proof questions', () => {
    const qs = gen(3);
    expect(new Set(qs.map(q => q.kind))).toEqual(new Set(['twoSources', 'proof']));
  });
  it('grade 3 two sources: the target is the only fact in both sources', () => {
    const qs = gen(3).filter(q => q.kind === 'twoSources');
    expect(qs.length).toBeGreaterThan(20);
    for (const x of qs) {
      expect(x.lines).toHaveLength(2);
      const inBoth = x.options.filter(o => x.lines.every(l => l.includes(o)));
      expect(inBoth).toEqual([x.target]);
      for (const o of x.options) expect(x.lines.some(l => l.includes(o)), o).toBe(true);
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
    expect(sourceSleuthToy.check(q, q.target).correct).toBe(true);
    const wrong = q.options.find(o => o !== q.target)!;
    const r = sourceSleuthToy.check(q, wrong);
    expect(r.correct).toBe(false);
    expect(r.hint).toBeTruthy();
    expect(sourceSleuthToy.check(q, null).correct).toBe(false);
  });
});

describe('Challenge does not leak the answer', () => {
  it.each([1, 2, 3] as Stage[])('grade %i: nothing in the DOM marks the target', stage => {
    const [q] = gen(stage, 1);
    const el = document.createElement('div');
    const v = sourceSleuthToy.renderChallenge(el, q, mkCtx(stage));
    expect(el.querySelector('[data-highlight]')).toBeNull();
    expect(el.innerHTML).not.toMatch(/is-correct|data-target|data-answer/);
    expect(v.getAnswer()).toBeNull();
    v.destroy();
  });
});

describe('Explore', () => {
  it.each([1, 2, 3] as Stage[])('grade %i: six lines, each tap gives a verdict, lines differ from Challenge', stage => {
    const el = document.createElement('div');
    const v = sourceSleuthToy.explore(el, mkCtx(stage));
    const lines = [...el.querySelectorAll<HTMLElement>('[data-role="line"]')];
    expect(lines).toHaveLength(6);
    lines[0].click();
    expect(el.querySelector('[data-role="verdict"]')!.textContent).not.toBe('');
    const challenge = new Set(gen(stage, 300).flatMap(q => [...q.options, ...q.lines]));
    for (const l of lines) expect(challenge.has(l.textContent!), l.textContent!).toBe(false);
    v.destroy();
  });
});
