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

type Q = ReturnType<typeof gen>[number];
const ofKind = <K extends Q['kind']>(qs: Q[], k: K) => qs.filter((q): q is Q & { kind: K } => q.kind === k);

describe('generateQuestions', () => {
  it.each([1, 2, 3] as Stage[])('grade %i: soft tip and a note', stage => {
    for (const x of gen(stage)) {
      expect(x.tip.length).toBeGreaterThan(5);
      expect(x.tip).not.toMatch(/wrong/i);
      expect(x.note.length).toBeGreaterThan(5);
    }
  });
  it('grade 1: four cards, two per bin', () => {
    for (const x of ofKind(gen(1), 'where')) {
      expect(x.items).toHaveLength(4);
      expect(new Set(x.items.map(i => i.label)).size).toBe(4);
      const per = x.bins.map(b => x.items.filter(i => x.correct[i.id] === b.id).length);
      expect(per).toEqual([2, 2]);
    }
    expect(new Set(gen(1).map(q => q.kind))).toEqual(new Set(['where']));
  });
  it('grade 2: four sources, the two trusted ones are among them', () => {
    const qs = ofKind(gen(2), 'trust');
    expect(qs).toHaveLength(300);
    for (const x of qs) {
      expect(x.options).toHaveLength(4);
      expect(new Set(x.options).size).toBe(4);
      expect(x.targets).toHaveLength(2);
      for (const t of x.targets) expect(x.options).toContain(t);
    }
  });
  it('grade 3: mixes two-source and proof questions, three cards each', () => {
    const qs = gen(3);
    expect(new Set(qs.map(q => q.kind))).toEqual(new Set(['twoSources', 'proof']));
    for (const x of [...ofKind(qs, 'twoSources'), ...ofKind(qs, 'proof')]) {
      expect(x.options).toHaveLength(3);
      expect(new Set(x.options).size).toBe(3);
      expect(x.options).toContain(x.target);
    }
  });
  it('grade 3 two sources: the target is the only fact in both sources', () => {
    const qs = ofKind(gen(3), 'twoSources');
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
      const key = (q: Q) => q.kind === 'where' ? q.items.map(i => i.label).sort().join('|') : q.kind === 'trust' ? `${q.topic}|${q.targets.join('|')}` : `${q.topic}|${q.target}`;
      expect(new Set(qs.map(key)).size).toBe(10);
    }
  });
});

describe('check', () => {
  it('grade 1: all cards in the right bin is correct, otherwise a soft hint', () => {
    const [q] = ofKind(gen(1, 1), 'where');
    expect(sourceSleuthToy.check(q, { ...q.correct }).correct).toBe(true);
    const wrong = { ...q.correct, c0: q.bins.find(b => b.id !== q.correct.c0)!.id };
    const r = sourceSleuthToy.check(q, wrong);
    expect(r.correct).toBe(false);
    expect(r.hint).toBeTruthy();
    expect(sourceSleuthToy.check(q, null).correct).toBe(false);
  });
  it('grade 2: needs exactly the two trusted sources', () => {
    const [q] = ofKind(gen(2, 1), 'trust');
    expect(sourceSleuthToy.check(q, [...q.targets]).correct).toBe(true);
    const other = q.options.find(o => !q.targets.includes(o))!;
    expect(sourceSleuthToy.check(q, [q.targets[0], other]).correct).toBe(false);
    expect(sourceSleuthToy.check(q, [q.targets[0]]).correct).toBe(false);
    expect(sourceSleuthToy.check(q, [...q.targets, other]).correct).toBe(false);
    expect(sourceSleuthToy.check(q, null).correct).toBe(false);
  });
  it('grade 3: accepts the target card only', () => {
    const [q] = ofKind(gen(3, 1), 'proof').length ? ofKind(gen(3, 50), 'proof') : ofKind(gen(3, 50), 'twoSources');
    expect(sourceSleuthToy.check(q, q.target).correct).toBe(true);
    expect(sourceSleuthToy.check(q, q.options.find(o => o !== q.target)!).correct).toBe(false);
  });
});

describe('Challenge does not leak the answer', () => {
  it.each([1, 2, 3] as Stage[])('grade %i: nothing in the DOM marks the answer', stage => {
    const [q] = gen(stage, 1);
    const el = document.createElement('div');
    const v = sourceSleuthToy.renderChallenge(el, q, mkCtx(stage));
    expect(el.querySelector('[data-highlight]')).toBeNull();
    expect(el.innerHTML).not.toMatch(/is-correct|data-target|data-answer/);
    const a = v.getAnswer();
    expect(a === null || (Array.isArray(a) && a.length === 0) || (typeof a === 'object' && Object.keys(a).length === 0)).toBe(true);
    v.destroy();
  });
  it('grade 2: tapping a source toggles it and getAnswer follows', () => {
    const [q] = ofKind(gen(2, 1), 'trust');
    const el = document.createElement('div');
    const v = sourceSleuthToy.renderChallenge(el, q, mkCtx(2));
    const ticks = [...el.querySelectorAll<HTMLElement>('[data-role="tick"]')];
    expect(ticks).toHaveLength(4);
    ticks[0].click(); ticks[1].click();
    expect(v.getAnswer()).toHaveLength(2);
    ticks[0].click();
    expect(v.getAnswer()).toHaveLength(1);
    v.reset();
    expect(v.getAnswer()).toEqual([]);
    v.destroy();
  });
});

describe('Explore', () => {
  const challengeText = (stage: Stage) => new Set(gen(stage, 300).flatMap(q =>
    q.kind === 'where' ? q.items.map(i => i.label) : q.kind === 'trust' ? q.options : [...q.options, ...q.lines]));

  it('grade 1: tapping a helper gives a verdict; the right one unlocks Next; lines differ from Challenge', () => {
    const el = document.createElement('div');
    const v = sourceSleuthToy.explore(el, mkCtx(1));
    const lines = () => [...el.querySelectorAll<HTMLElement>('[data-role="line"]')];
    expect(lines()).toHaveLength(3);
    const ask = el.querySelector('[data-role="ask"]')!.textContent!;
    expect(challengeText(1).has(ask)).toBe(false);
    const next = el.querySelector<HTMLElement>('[data-role="next"]')!;
    expect(next.classList.contains('hidden')).toBe(true);
    lines()[1].click();
    expect(el.querySelector('[data-role="verdict"]')!.textContent).not.toBe('');
    lines()[0].click();
    expect(next.classList.contains('hidden')).toBe(false);
    next.click();
    expect(el.querySelector('[data-role="ask"]')!.textContent).not.toBe(ask);
    v.destroy();
  });
  it('grade 2: tapping the three clues of a source gives a verdict; lines differ from Challenge', () => {
    const el = document.createElement('div');
    const v = sourceSleuthToy.explore(el, mkCtx(2));
    const lines = [...el.querySelectorAll<HTMLElement>('[data-role="line"]')];
    expect(lines).toHaveLength(4);
    const tapAll = (l: HTMLElement) => l.querySelectorAll<HTMLElement>('[data-role="clue"]').forEach(c => c.click());
    expect(lines[0].querySelectorAll('[data-role="clue"]')).toHaveLength(3);
    lines[0].querySelector<HTMLElement>('[data-role="clue"]')!.click();
    expect(el.querySelector('[data-role="verdict"]')!.textContent).not.toMatch(/Three ticks|Be careful/);
    tapAll(lines[0]);
    expect(el.querySelector('[data-role="verdict"]')!.textContent).toMatch(/trusted|careful/i);
    tapAll(lines[1]);
    expect(el.querySelector('[data-role="verdict"]')!.textContent).toMatch(/trusted|careful/i);
    const ch = challengeText(2);
    for (const l of lines) expect(ch.has(l.querySelector('span')!.textContent!), l.textContent!).toBe(false);
    v.destroy();
  });
  it('grade 3: matching a book fact with the same website fact turns both green; different facts do not', () => {
    const el = document.createElement('div');
    const v = sourceSleuthToy.explore(el, mkCtx(3));
    const lines = [...el.querySelectorAll<HTMLElement>('[data-role="line"]')];
    expect(lines).toHaveLength(6);
    const [book, site] = [lines.slice(0, 3), lines.slice(3)];
    const bookFact = book[0].textContent!;
    const twin = site.find(s => s.textContent === bookFact)!;
    const other = site.find(s => s.textContent !== bookFact)!;
    book[0].click(); other.click();
    expect(el.querySelector('[data-role="verdict"]')!.textContent).toMatch(/Different/);
    book[0].click(); twin.click();
    expect(book[0].classList.contains('border-mint')).toBe(true);
    expect(twin.classList.contains('border-mint')).toBe(true);
    expect(el.querySelector('[data-role="verdict"]')!.textContent).toMatch(/In both/);
    const ch = challengeText(3);
    for (const l of lines) expect(ch.has(l.textContent!), l.textContent!).toBe(false);
    v.destroy();
  });
});
