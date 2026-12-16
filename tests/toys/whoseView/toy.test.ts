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
  it('grade 3: mixes ticking what is the same and sorting what differs', () => {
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
  it('grade 3 differ: each thing sits in the place whose line holds it', () => {
    for (const x of gen(3).filter(q => q.kind === 'differ')) {
      if (!('items' in x)) throw new Error('differ must sort');
      expect(x.bins).toHaveLength(2);
      for (const i of x.items) {
        const holders = x.lines.filter(l => l.includes(i.label));
        expect(holders, i.label).toHaveLength(1);
        const bin = x.bins.find(b => b.id === x.correct[i.id])!;
        expect(holders[0].includes(bin.label), i.label).toBe(true);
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
  it('grade 2 and 3 differ: right when every card is in its bin', () => {
    for (const q of [...gen(2, 20), ...gen(3, 40)]) {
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
  const lineTexts = (el: HTMLElement) => [...el.querySelectorAll<HTMLElement>('[data-role="line"]')].map(l => l.textContent!);
  it('grade 1: scenes, tap all three people, then Next', () => {
    const el = document.createElement('div');
    const v = whoseViewToy.explore(el, mkCtx(1));
    expect(el.querySelector('[data-role="next"]')!.classList.contains('hidden')).toBe(true);
    const lines = [...el.querySelectorAll<HTMLElement>('[data-role="line"]')];
    expect(lines).toHaveLength(3);
    lines[0].click();
    expect(el.querySelector('[data-role="verdict"]')!.textContent).not.toBe('');
    lines[1].click(); lines[2].click();
    expect(el.querySelector('[data-role="next"]')!.classList.contains('hidden')).toBe(false);
    (el.querySelector('[data-role="next"]') as HTMLElement).click();
    expect(el.querySelector('[data-role="scene"]')).not.toBeNull();
    for (const t of lineTexts(el)) expect(bank(1).has(t), t).toBe(false);
    v.destroy();
  });
  it('grade 2: a wrong judge answer is soft, the right one opens Next', () => {
    const el = document.createElement('div');
    const v = whoseViewToy.explore(el, mkCtx(2));
    const text = el.querySelector('[data-role="statement"]')!.textContent!;
    expect(bank(2).has(text)).toBe(false);
    const [fact, opinion] = [...el.querySelectorAll<HTMLElement>('[data-role="judge"]')];
    fact.click();
    const ok = !el.querySelector('[data-role="next"]')!.classList.contains('hidden');
    if (!ok) {
      expect(el.querySelector('[data-role="verdict"]')!.textContent).not.toMatch(/wrong/i);
      opinion.click();
    }
    expect(el.querySelector('[data-role="next"]')!.classList.contains('hidden')).toBe(false);
    v.destroy();
  });
  it('grade 3: six topics, tapping one opens two place cards', () => {
    const el = document.createElement('div');
    const v = whoseViewToy.explore(el, mkCtx(3));
    const lines = [...el.querySelectorAll<HTMLElement>('[data-role="line"]')];
    expect(lines).toHaveLength(6);
    lines[0].click();
    expect(el.querySelector('[data-role="cards"]')!.children).toHaveLength(2);
    expect(el.querySelector('[data-role="verdict"]')!.textContent).not.toBe('');
    v.destroy();
  });
});
