import { describe, it, expect, vi } from 'vitest';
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

const bank = (stage: Stage) => new Set(gen(stage, 300).flatMap(q => [...q.lines, ...('options' in q ? q.options : []), ...('items' in q ? q.items.map(i => i.label) : [])]));

describe('generateQuestions', () => {
  it('grade 1: picks one card, mixes matching a view and fairness', () => {
    const qs = gen(1);
    expect(new Set(qs.map(q => q.kind))).toEqual(new Set(['view', 'fair']));
    for (const q of qs) {
      if (!('target' in q)) throw new Error('grade 1 must be a card question');
      expect(q.options.length).toBe(3);
      expect(new Set(q.options).size).toBe(3);
      expect(q.options).toContain(q.target);
      expect(q.tip).not.toMatch(/wrong/i);
      expect(q.note.length).toBeGreaterThan(5);
    }
  });
  it('grade 2: sorts sentences or people into two bins', () => {
    const qs = gen(2);
    expect(new Set(qs.map(q => q.kind))).toEqual(new Set(['factOpinion', 'missing']));
    for (const q of qs) {
      if (!('items' in q)) throw new Error('grade 2 must be a sort question');
      expect(q.items).toHaveLength(4);
      expect(new Set(q.items.map(i => i.label)).size).toBe(4);
      expect(q.bins).toHaveLength(2);
      for (const bin of q.bins) expect(Object.values(q.correct).filter(b => b === bin.id), bin.id).toHaveLength(2);
      expect(q.tip).not.toMatch(/wrong/i);
    }
  });
  it('grade 2 missing: the two people not asked never spoke', () => {
    for (const q of gen(2).filter(x => x.kind === 'missing')) {
      if (!('items' in q)) continue;
      const spoke = q.items.filter(i => q.correct[i.id] === 'spoke').map(i => i.label);
      for (const l of spoke) expect(q.lines.some(x => x.startsWith(`${l}:`)), l).toBe(true);
      for (const l of q.items.filter(i => q.correct[i.id] === 'unheard').map(i => i.label)) expect(q.lines.some(x => x.startsWith(`${l}:`)), l).toBe(false);
    }
  });
  it('grade 3: mixes what is the same and what is only in one place', () => {
    expect(new Set(gen(3).map(q => q.kind))).toEqual(new Set(['same', 'differ']));
  });
  it('grade 3 same: exactly two options are written in both places', () => {
    for (const x of gen(3).filter(q => q.kind === 'same')) {
      if (!('targets' in x)) throw new Error('same must tick');
      expect(x.lines).toHaveLength(2);
      const holders = (o: string) => x.lines.filter(l => l.includes(o)).length;
      expect(x.options).toHaveLength(4);
      expect(x.options.filter(o => holders(o) === 2).sort()).toEqual([...x.targets].sort());
      expect(x.options.filter(o => holders(o) === 1)).toHaveLength(2);
    }
  });
  it('grade 3 differ: the targets are written only in the starred place', () => {
    for (const x of gen(3).filter(q => q.kind === 'differ')) {
      if (x.kind !== 'differ') throw new Error('differ');
      expect(x.lines).toHaveLength(2);
      expect(x.options).toHaveLength(4);
      expect(x.targets).toHaveLength(2);
      for (const o of x.options) {
        const holders = x.lines.filter(l => l.includes(o));
        expect(holders, o).toHaveLength(1);
        expect(holders[0] === x.lines[x.place], o).toBe(x.targets.includes(o));
      }
    }
  });
  it('does not repeat inside a round of 10', () => {
    for (const g of [1, 2, 3] as Stage[]) {
      const qs = gen(g, 10);
      expect(new Set(qs.map(q => `${q.kind}|${q.topic}|${JSON.stringify(q.note)}`)).size).toBe(10);
    }
  });
});

describe('check', () => {
  it('grade 1: accepts the target and gives a soft hint otherwise', () => {
    const [q] = gen(1, 1);
    if (!('target' in q)) throw new Error('card');
    expect(whoseViewToy.check(q, q.target).correct).toBe(true);
    const r = whoseViewToy.check(q, q.options.find(o => o !== q.target)!);
    expect(r.correct).toBe(false);
    expect(r.hint).toBeTruthy();
    expect(whoseViewToy.check(q, null).correct).toBe(false);
  });
  it('grade 2: right when every card is in its bin', () => {
    for (const q of gen(2, 20)) {
      if (!('items' in q)) continue;
      expect(whoseViewToy.check(q, { ...q.correct }).correct).toBe(true);
      const swapped = { ...q.correct, [q.items[0].id]: q.correct[q.items[0].id] === q.bins[0].id ? q.bins[1].id : q.bins[0].id };
      const r = whoseViewToy.check(q, swapped);
      expect(r.correct).toBe(false);
      expect(r.hint).toBeTruthy();
    }
  });
  it('grade 3 same: needs exactly the two shared facts', () => {
    const q = gen(3, 40).find(x => 'targets' in x)!;
    if (!('targets' in q)) throw new Error('tick');
    expect(whoseViewToy.check(q, [...q.targets]).correct).toBe(true);
    expect(whoseViewToy.check(q, [q.targets[0]]).correct).toBe(false);
    expect(whoseViewToy.check(q, q.options.filter(o => !q.targets.includes(o))).correct).toBe(false);
  });
});

describe('Challenge does not leak the answer', () => {
  it.each([1, 2, 3] as Stage[])('grade %i: nothing in the DOM marks the answer, nothing chosen yet', stage => {
    for (const q of gen(stage, 40)) {
      const el = document.createElement('div');
      const v = whoseViewToy.renderChallenge(el, q, mkCtx(stage));
      expect(el.querySelector('[data-highlight]')).toBeNull();
      expect(el.innerHTML).not.toMatch(/is-correct|data-target|data-answer/);
      if (v.hasAnswer) expect(v.hasAnswer()).toBe(false);
      v.destroy();
    }
  });
});

describe('Explore differs by grade', () => {
  const tap = (e: Element) => e.dispatchEvent(new MouseEvent('click'));
  const all = (el: Element, role: string) => [...el.querySelectorAll(`[data-role="${role}"]`)];
  const verdict = (el: Element) => el.querySelector('[data-role="scene-say"]')!.textContent!;
  it('grade 1: three tabs, tapping all three friends shows three views', () => {
    const el = document.createElement('div');
    const v = whoseViewToy.explore(el, mkCtx(1));
    expect(all(el, 'scene-topic')).toHaveLength(3);
    expect(all(el, 'line')).toHaveLength(3);
    all(el, 'line').forEach(tap);
    expect(verdict(el)).toMatch(/three views/);
    expect(el.querySelector('[data-role="start-again"]')).toBeNull(); // Bimo 2026-12-29: the tab restarts
    v.destroy();
  });
  it('grade 2: a wrong judge answer is soft, the right one says why', async () => {
    const el = document.createElement('div');
    const v = whoseViewToy.explore(el, mkCtx(2));
    const [, opinion] = all(el, 'judge');
    tap(opinion); // spiders have eight legs: a fact
    expect(verdict(el)).toMatch(/other one/);
    expect(verdict(el)).not.toMatch(/wrong/i);
    await new Promise(r => setTimeout(r, 250));
    tap(all(el, 'judge')[0]);
    await vi.waitFor(() => expect(verdict(el)).toMatch(/Fact!/), { timeout: 1000, interval: 20 });
    v.destroy();
  });
  it('grade 3: three topics, looking at all of them finishes', () => {
    const el = document.createElement('div');
    const v = whoseViewToy.explore(el, mkCtx(3));
    expect(all(el, 'line')).toHaveLength(3);
    all(el, 'line').forEach(tap);
    expect(el.querySelector('[data-role="scene"]')).not.toBeNull();
    expect(verdict(el)).not.toBe('');
    v.destroy();
  });
});
