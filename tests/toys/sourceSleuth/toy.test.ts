import { describe, it, expect, vi } from 'vitest';
import { sourceSleuthPack } from '../../../src/packs/gp/sourceSleuth';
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
    const ticks = [...el.querySelectorAll('[data-role="choice"]')];
    expect(ticks).toHaveLength(4);
    const press = (e: Element) => { e.dispatchEvent(new Event('click')); };
    press(ticks[0]); press(ticks[1]);
    expect(v.getAnswer()).toHaveLength(2);
    v.reset();
    expect(v.getAnswer()).toBeNull();
    press(el.querySelector('[data-role="choice"]')!);
    press(el.querySelector('[data-role="choice"]')!); // tapping again takes it off
    expect(el.querySelector('[aria-pressed="true"]')).toBeNull();
    v.destroy();
  });
});

describe('Explore', () => {
  const challengeText = (stage: Stage) => new Set(gen(stage, 300).flatMap(q =>
    q.kind === 'where' ? q.items.map(i => i.label) : q.kind === 'trust' ? q.options : [...q.options, ...q.lines]));

  // Explore is a picture: the pictures are the buttons and the line under them tells what happened.
  const open = (stage: Stage) => { const el = document.createElement('div'); const v = sourceSleuthToy.explore(el, mkCtx(stage)); return { el, v }; };
  const pics = (el: HTMLElement, role: string) => [...el.querySelectorAll(`[data-role="${role}"]`)];
  const tap = (el: HTMLElement, role: string, i = 0) => { pics(el, role)[i].dispatchEvent(new Event('click')); };
  const said = (el: HTMLElement) => el.querySelector('[data-role="scene-say"]')!.textContent;
  const E = sourceSleuthPack.explore;

  it('grade 1: the book and each helper tell what they know; using them all finishes; lines differ from Challenge', async () => {
    const { el, v } = open(1);
    expect(pics(el, 'line')).toHaveLength(3);
    const ch = challengeText(1);
    E[1].pages.forEach(page => {
      tap(el, 'book');
      expect(said(el)).toBe(page.short);
      expect(ch.has(page.short)).toBe(false);
    });
    E[1].people.forEach((person, i) => {
      tap(el, 'line', i);
      expect(said(el)).toBe(person.name);
      expect(ch.has(person.long)).toBe(false);
    });
    await vi.waitFor(() => expect(said(el)).toBe(E[1].done.short), 3000);
    v.destroy();
  });
  it('grade 2: switching the three clues on fixes the message; lines differ from Challenge', async () => {
    const { el, v } = open(2);
    const set = E[2];
    expect(pics(el, 'clue')).toHaveLength(3);
    tap(el, 'clue', 0);
    expect(said(el)).toBe(set.clues[0].name);
    tap(el, 'clue', 0); // off again: no verdict yet
    expect(said(el)).not.toBe(set.done.short);
    set.clues.forEach((_, i) => tap(el, 'clue', i));
    await vi.waitFor(() => expect(said(el)).toBe(set.done.short), 3000);
    const ch = challengeText(2);
    for (const t of [set.message, ...set.clues.flatMap(c => [c.name, c.on, c.off])]) expect(ch.has(t), t).toBe(false);
    v.destroy();
  });
  it('grade 3: what both sources say lights up; only after putting them together', async () => {
    const { el, v } = open(3);
    const set = E[3].sources;
    expect(said(el)).toBe(set.intro.short);
    tap(el, 'website');
    await vi.waitFor(() => expect(said(el)).toBe(set.done.short), 3000);
    tap(el, 'website');
    expect(said(el)).toBe(set.apart.short);
    const ch = challengeText(3);
    for (const t of [set.intro.long, set.done.long, set.apart.long]) expect(ch.has(t), t).toBe(false);
    v.destroy();
  });
});
