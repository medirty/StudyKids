import { describe, it, expect, vi } from 'vitest';
import { count20Toy, type Count20Question } from '../../../src/toys/math/count20';
import { numberWords } from '../../../src/packs/math/count20';
import { toysFor } from '../../../src/content/registry';
import { mulberry32 } from '../../../src/core/rng';
import type { ToyContext } from '../../../src/core/types';

const q = (target: number): Count20Question => ({ id: 'q1', kind: 'make', prompt: `Show me ${target}`, target, words: false });
const mkCtx = (autoRead = false, stage: 1 | 2 | 3 = 1): ToyContext & { spoken: string[]; ticks: number } => {
  const c = {
    stage, autoRead, spoken: [] as string[], ticks: 0,
    speech: { speak: async (t: string) => { c.spoken.push(t); }, stop() {}, available: true },
    sfx: { tick: () => { c.ticks++; }, success() {}, tryAgain() {} },
    celebrate() {},
  };
  return c;
};
const all = (el: HTMLElement, sel: string) => [...el.querySelectorAll<HTMLElement>(sel)];
const press = (el: HTMLElement, label: string, times = 1, nth = 0) => {
  for (let i = 0; i < times; i++) all(el, `[aria-label="${label}"]`)[nth].dispatchEvent(new Event('click'));
};
const key = (el: HTMLElement, sel: string, name: string, times = 1) => {
  for (let i = 0; i < times; i++) el.querySelector(sel)!.dispatchEvent(new KeyboardEvent('keydown', { key: name }));
};
const count = (el: HTMLElement) => el.querySelector('[data-role="count"]')!.textContent;
const said = (el: HTMLElement) => el.querySelector('[data-role="scene-say"]')!.textContent;
const tabs = (el: HTMLElement) => all(el, '[data-role="scene-topic"]');
const pick = (el: HTMLElement, n: number) => { for (let i = 0; i < n; i++) all(el, '[aria-label="Pick an apple"]')[i].dispatchEvent(new Event('click')); };

describe('meta and registry', () => {
  it('has meta', () => {
    expect(count20Toy.meta.id).toBe('count20');
    expect(count20Toy.meta.subject).toBe('math');
    expect(count20Toy.meta.stages).toEqual([1, 2, 3]);
    expect(count20Toy.meta.title).toBe('Counting Jar');
    expect(count20Toy.meta.icon).toBe('🍎');
    expect(toysFor('math', 1).map(t => t.meta.id)).toContain('count20');
    expect(toysFor('math', 3).map(t => t.meta.id)).toContain('count20');
    expect(toysFor('math', 4).map(t => t.meta.id)).not.toContain('count20');
  });
});

describe('generateQuestions', () => {
  const gen = (stage: 1 | 2 | 3, n = 10, seed = 3) => count20Toy.generateQuestions(stage, n, mulberry32(seed));
  const kindsOf = (qs: Count20Question[]) => qs.map(x => x.kind);

  it('grade 1: 6 make, 2 flash, 2 estimate in a round of 10', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const k = kindsOf(gen(1, 10, seed));
      expect(k.filter(x => x === 'make').length).toBe(6);
      expect(k.filter(x => x === 'flash').length).toBe(2);
      expect(k.filter(x => x === 'estimate').length).toBe(2);
    }
  });
  it('grade 1 make: 0-20, zero in words, about a third in words, flash 1-10 in ten-frame order, estimate 8-20', () => {
    const qs = gen(1, 600);
    const makes = qs.filter(x => x.kind === 'make') as Extract<Count20Question, { kind: 'make' }>[];
    expect(makes.every(x => x.target >= 0 && x.target <= 20)).toBe(true);
    expect(new Set(makes.map(x => x.target)).size).toBe(21);
    expect(makes.find(x => x.target === 0)!.prompt).toBe('Pick zero apples for the basket.');
    expect(makes.find(x => x.target === 14 && x.words)!.prompt).toBe('Pick fourteen apples for the basket.');
    expect(makes.find(x => x.target === 14 && !x.words)!.prompt).toBe('Pick 14 apples for the basket.');
    const wordShare = makes.filter(x => x.words && x.target !== 0).length / makes.length;
    expect(wordShare).toBeGreaterThan(0.2);
    expect(wordShare).toBeLessThan(0.45);
    for (const x of qs) {
      if (x.kind === 'flash') {
        expect(x.target).toBeGreaterThanOrEqual(1);
        expect(x.target).toBeLessThanOrEqual(10);
        expect(x.cells).toEqual(Array.from({ length: x.target }, (_, i) => i));
      }
      if (x.kind === 'estimate') {
        expect(x.target).toBeGreaterThanOrEqual(8);
        expect(x.target).toBeLessThanOrEqual(20);
        expect(x.options.length).toBe(3);
        expect(x.options.every(o => [5, 10, 15, 20].includes(o))).toBe(true);
      }
    }
  });
  it('grade 2: make 21-100 with number names, scattered flash, estimate to 100 in tens', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const qs = gen(2, 10, seed);
      expect(kindsOf(qs).filter(x => x === 'make').length).toBe(5);
      for (const x of qs) {
        if (x.kind === 'make') { expect(x.target).toBeGreaterThanOrEqual(21); expect(x.target).toBeLessThanOrEqual(100); }
        if (x.kind === 'flash') {
          expect(x.cells.length).toBe(x.target);
          expect(new Set(x.cells).size).toBe(x.target);
          expect(Math.max(...x.cells)).toBeLessThan(20);
        }
        if (x.kind === 'estimate') {
          expect(x.target).toBeGreaterThanOrEqual(20);
          expect(x.target).toBeLessThanOrEqual(100);
          expect(x.target % 10).not.toBe(5);
          expect(x.options.every(o => o % 10 === 0)).toBe(true);
        }
      }
    }
  });
  it('grade 3: half Build it (101-999), half estimates to 1000 with four options 100 apart; the right one is nearest', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const qs = gen(3, 10, seed);
      expect(kindsOf(qs).filter(x => x === 'build').length).toBe(5);
      for (const x of qs) {
        if (x.kind === 'build') {
          expect(x.target).toBeGreaterThanOrEqual(101);
          expect(x.target).toBeLessThanOrEqual(999);
          expect(x.prompt).toBe(`Drag blocks to build ${x.target}.`);
          continue;
        }
        expect(x.kind).toBe('estimate');
        if (x.kind !== 'estimate') continue;
        expect(x.target).toBeGreaterThanOrEqual(120);
        expect(x.target).toBeLessThanOrEqual(980);
        expect(x.options.length).toBe(4);
        expect(x.options[1] - x.options[0]).toBe(100);
        const nearest = [...x.options].sort((a, b) => Math.abs(a - x.target) - Math.abs(b - x.target));
        expect(nearest[0]).toBe(x.answer);
        expect(Math.abs(nearest[1] - x.target)).toBeGreaterThan(Math.abs(nearest[0] - x.target));
        expect(x.prompt).toContain('100');
      }
    }
  });
  it('every estimate has a unique nearest option and includes it (all grades)', () => {
    for (const stage of [1, 2, 3] as const) {
      for (const x of gen(stage, 300)) {
        if (x.kind !== 'estimate') continue;
        const d = x.options.map(o => Math.abs(o - x.target)).sort((a, b) => a - b);
        expect(d[0]).toBeLessThan(d[1]);
        expect(x.options).toContain(x.answer);
        expect(Math.abs(x.answer - x.target)).toBe(d[0]);
      }
    }
  });
  it('flash options always contain the answer and stay 1-10', () => {
    for (const stage of [1, 2] as const) {
      for (const x of gen(stage, 300)) {
        if (x.kind !== 'flash') continue;
        expect(x.options).toContain(x.target);
        expect(x.options.length).toBe(3);
        expect(x.options.every(o => o >= 1 && o <= 10)).toBe(true);
      }
    }
  });
  it('ids are unique', () => { expect(new Set(gen(1, 200).map(x => x.id)).size).toBe(200); });
});

describe('check / describe / explain', () => {
  it('equality', () => { expect(count20Toy.check(q(7), 7)).toEqual({ correct: true }); });
  it('hints', () => {
    expect(count20Toy.check(q(7), 5).hint).toBe("That's 5. Try more apples. Count again!");
    expect(count20Toy.check(q(7), 9).hint).toBe("That's 9. Try fewer apples. Count again!");
    expect(count20Toy.check(q(7), 0).hint).toBe("That's 0. Try more apples. Count again!");
  });
  it('describeAnswer', () => {
    expect(count20Toy.describeAnswer(q(7), 5)).toBe('5 apples');
    expect(count20Toy.describeAnswer(q(7), 1)).toBe('1 apple');
  });
  it('explain', () => {
    expect(count20Toy.explain(q(14), 12).why).toBe('You put 12. We needed 14, that is 2 more.');
    expect(count20Toy.explain(q(14), 12).how).toBe('Pick 10 first, then 4 more.');
    expect(count20Toy.explain(q(5), 8).why).toBe('You put 8. We needed 5, that is 3 fewer.');
    expect(count20Toy.explain(q(5), 8).how).toBe('Pick 5 apples, counting 1, 2, 3… up to 5.');
    expect(count20Toy.explain(q(10), 0).how).toBe('Pick 10 apples, counting 1, 2, 3… up to 10.');
    expect(count20Toy.explain(q(47), 40).how).toBe('Couple 4 wagons of ten, then add 7 more.');
    expect(count20Toy.explain(q(60), 50).how).toBe('Couple 6 wagons of ten.');
    expect(count20Toy.explain(q(0), 3).how).toBe('Leave the basket empty. Zero means none!');
  });
});

describe('explore', () => {
  it('each grade has its own topics', () => {
    const names = ([1, 2, 3] as const).map(stage => {
      const el = document.createElement('div');
      const v = count20Toy.explore(el, mkCtx(false, stage));
      const out = tabs(el).map(b => b.textContent);
      v.destroy();
      expect(el.children.length).toBe(0);
      return out;
    });
    expect(names).toEqual([['🍎 Count', '👀 Quick look', '✋ Handfuls'], ['Tens and ones', 'Fireflies', 'Tens jar'], ['Read a number', 'Fill the jar']]);
  });
  it('grade 1: tap a spot to add or remove an apple; the count is said when autoRead is on', () => {
    const el = document.createElement('div');
    const ctx = mkCtx(true, 1);
    const v = count20Toy.explore(el, ctx);
    expect(all(el, '[data-role="cell"]').length).toBe(20);
    press(el, 'Empty spot 4');
    press(el, 'Empty spot 16');
    expect(count(el)).toBe('2');
    press(el, 'Apple 4');
    expect(count(el)).toBe('1');
    expect(ctx.spoken).toEqual(['Tap a spot to put an apple in. Count them.', 'one.', 'two.', 'one.']); // the number is said once
    expect(said(el)).toBe('1: one.');
    press(el, 'Put all the apples back');
    expect(count(el)).toBe('0');
    v.destroy();
  });
  it('grade 1: quick look hides the apples, then tells how many', () => {
    vi.useFakeTimers();
    const el = document.createElement('div');
    const v = count20Toy.explore(el, mkCtx(false, 1));
    tabs(el)[1].click();
    press(el, 'Quick look');
    expect(all(el, '[data-role="apple"]').length).toBeGreaterThan(0);
    vi.advanceTimersByTime(1600);
    expect(all(el, '[data-role="apple"]').length).toBe(0);
    expect(said(el)).toMatch(/^There were \d+\./);
    v.destroy();
    vi.useRealTimers();
  });
  it('grade 2: a sack adds ten, an apple adds one, and the crate empties again', () => {
    const el = document.createElement('div');
    const v = count20Toy.explore(el, mkCtx(false, 2));
    press(el, 'Add a sack of ten', 2);
    press(el, 'Add one apple');
    expect(count(el)).toBe('21');
    press(el, 'Take apples out of the crate', 2);
    expect(count(el)).toBe('10');
    v.destroy();
  });
  it('grade 2: the crate says the number once', () => {
    const el = document.createElement('div');
    const ctx = mkCtx(true, 2);
    const v = count20Toy.explore(el, ctx);
    press(el, 'Add a sack of ten');
    expect(ctx.spoken).toEqual(['Tap the sack for ten. Tap the apple for one.', 'ten.']);
    expect(said(el)).toBe('10: ten.');
    v.destroy();
  });
  it('grade 3: blocks pop up for a digit, and the jar is filled with arrow keys', () => {
    const el = document.createElement('div');
    const v = count20Toy.explore(el, mkCtx(false, 3));
    el.querySelector('[aria-label$=", hundreds"]')!.dispatchEvent(new Event('click'));
    expect(all(el, '[data-role="block"]').length).toBeGreaterThan(0);
    tabs(el)[1].click();
    key(el, '[data-role="jar"]', 'ArrowUp', 3);
    expect(count(el)).toBe('300');
    expect(said(el)).toBe('About 3 small jars of 100. So about 300.');
    v.destroy();
    expect(el.children.length).toBe(0);
  });
});

describe('challenge: make', () => {
  it('grade 1: pick apples off the tree; reset puts them back', () => {
    const el = document.createElement('div');
    const v = count20Toy.renderChallenge(el, q(6), mkCtx());
    expect(v.getAnswer()).toBe(0);
    pick(el, 3);
    expect(v.getAnswer()).toBe(3);
    press(el, 'Put one apple back');
    expect(v.getAnswer()).toBe(2);
    v.reset();
    expect(v.getAnswer()).toBe(0);
    v.destroy();
    expect(el.children.length).toBe(0);
  });
  it('grade 2: wagons of ten and loose apples load the train', () => {
    const el = document.createElement('div');
    const v = count20Toy.renderChallenge(el, q(34), mkCtx(false, 2));
    press(el, 'Couple a wagon of ten', 3);
    press(el, 'Add one loose apple', 4);
    expect(v.getAnswer()).toBe(34);
    press(el, 'Uncouple a wagon of ten');
    expect(v.getAnswer()).toBe(24);
    v.reset();
    expect(v.getAnswer()).toBe(0);
    v.destroy();
  });
});

describe('demonstrate', () => {
  const run = async (question: Count20Question, ctx: ReturnType<typeof mkCtx>) => {
    const el = document.createElement('div');
    document.body.append(el);
    const p = count20Toy.demonstrate!(el, question, ctx);
    await vi.advanceTimersByTimeAsync(20000);
    const v = await p;
    return { el, done: () => { v.destroy(); el.remove(); } };
  };
  it('grade 1 picks apples one by one, speaking each count', async () => {
    vi.useFakeTimers();
    const ctx = mkCtx(true);
    const { el, done } = await run(q(3), ctx);
    expect(count(el)).toBe('3');
    expect(ctx.spoken).toEqual(['1', '2', '3', '3 apples.']);
    done();
    vi.useRealTimers();
  });
  it('grade 2 counts in tens, then ones', async () => {
    vi.useFakeTimers();
    const ctx = mkCtx(true, 2);
    const { el, done } = await run(q(23), ctx);
    expect(ctx.spoken).toEqual(['Count in tens: one full wagon is 10.', '10', '20', 'Now 3 more, one at a time.', '21', '22', '23', '23 apples.']);
    expect(count(el)).toBe('23');
    done();
    vi.useRealTimers();
  });
  it('animates silently when autoRead is off', async () => {
    vi.useFakeTimers();
    const ctx = mkCtx(false);
    const { done } = await run(q(3), ctx);
    expect(ctx.ticks).toBeGreaterThan(0);
    expect(ctx.spoken).toEqual([]);
    done();
    vi.useRealTimers();
  });
  it.each(['wrapper.remove', 'body.replaceChildren'])('stops speaking and ticking when an ancestor is detached (%s)', async how => {
    vi.useFakeTimers();
    const wrapper = document.createElement('div');
    const el = document.createElement('div');
    wrapper.append(el);
    document.body.append(wrapper);
    const ctx = mkCtx(true);
    const p = count20Toy.demonstrate!(el, q(15), ctx);
    await vi.advanceTimersByTimeAsync(900);
    const spoken = ctx.spoken.length;
    const ticks = ctx.ticks;
    expect(spoken).toBeGreaterThan(0);
    expect(spoken).toBeLessThan(15);
    if (how === 'wrapper.remove') wrapper.remove(); else document.body.replaceChildren();
    await vi.advanceTimersByTimeAsync(10000);
    const view = await p;
    expect(ctx.spoken.length).toBe(spoken);
    expect(ctx.ticks).toBe(ticks);
    view.destroy();
    vi.useRealTimers();
  });
});

describe('number names', () => {
  it('0 to 100 in words', () => {
    expect([0, 7, 13, 20, 21, 47, 90, 100].map(numberWords)).toEqual(['zero', 'seven', 'thirteen', 'twenty', 'twenty-one', 'forty-seven', 'ninety', 'one hundred']);
  });
  it('grade 2 prompts use the same names', () => {
    const makes = count20Toy.generateQuestions(2, 300, mulberry32(4)).filter(x => x.kind === 'make' && x.words);
    expect(makes.length).toBeGreaterThan(10);
    for (const x of makes) expect(x.prompt).toBe(`Load the train with ${numberWords(x.target)} apples.`);
  });
});

describe('flash and estimate answers', () => {
  const flash = (target: number): Count20Question => ({ id: 'f', kind: 'flash', prompt: 'How many dots did you see?', target, cells: Array.from({ length: target }, (_, i) => i), options: [target - 1 || 2, target, target + 1] });
  const est: Count20Question = { id: 'e', kind: 'estimate', prompt: 'About how many apples are in the jar?', target: 12, answer: 10, options: [5, 10, 15] };
  it('flash needs the exact number', () => {
    expect(count20Toy.check(flash(6), 6).correct).toBe(true);
    expect(count20Toy.check(flash(6), 7).correct).toBe(false);
    expect(count20Toy.check(flash(6), -1).hint).toBe('Pick an answer first, then check!');
  });
  it('estimate needs the nearest option, not the exact number', () => {
    expect(count20Toy.check(est, 10).correct).toBe(true);
    expect(count20Toy.check(est, 15).correct).toBe(false);
    expect(count20Toy.check(est, 15).hint).toBe('You chose 15. Look at the jar again. Are there more or fewer than that?');
  });
});

describe('challenge: flash', () => {
  const fq: Count20Question = { id: 'f', kind: 'flash', prompt: 'How many?', target: 3, cells: [0, 1, 2], options: [2, 3, 4] };
  it('grade 1: the apples hide after 1.5 s, then the child makes the same; reset shows them again', () => {
    vi.useFakeTimers();
    const el = document.createElement('div');
    const v = count20Toy.renderChallenge(el, fq, mkCtx(false, 1));
    expect(all(el, '[data-role="apple"]').length).toBe(3);
    expect(v.hasAnswer!()).toBe(false);
    vi.advanceTimersByTime(1500);
    expect(all(el, '[data-role="apple"]').length).toBe(0);
    expect(v.getAnswer()).toBe(-1);
    for (const i of [1, 2, 3]) press(el, `Empty spot ${i}`);
    expect(v.getAnswer()).toBe(3);
    v.reset();
    expect(v.getAnswer()).toBe(-1);
    expect(all(el, '[data-role="apple"]').length).toBe(3);
    v.destroy();
    vi.advanceTimersByTime(200); // Hoho's short reaction to the checked answer; a hide timer (1.5 s) would still be left
    expect(vi.getTimerCount()).toBe(0);
    expect(el.children.length).toBe(0);
    vi.useRealTimers();
  });
  it('grade 2: fireflies hide, then the child hops to a number', () => {
    vi.useFakeTimers();
    const el = document.createElement('div');
    const v = count20Toy.renderChallenge(el, fq, mkCtx(false, 2));
    expect(all(el, '[data-role="firefly"]').length).toBe(3);
    vi.advanceTimersByTime(1500);
    expect(all(el, '[data-role="firefly"]').length).toBe(0);
    expect(v.hasAnswer!()).toBe(false);
    press(el, '3');
    expect(v.getAnswer()).toBe(3);
    v.destroy();
    vi.useRealTimers();
  });
  it('demonstrate shows the answer and says how to see it', async () => {
    vi.useFakeTimers();
    const el = document.createElement('div');
    document.body.append(el);
    const ctx = mkCtx(true);
    const p = count20Toy.demonstrate!(el, fq, ctx);
    await vi.advanceTimersByTimeAsync(20000);
    const v = await p;
    expect(all(el, '[data-role="apple"]').length).toBe(3);
    expect(ctx.spoken).toEqual(['There were 3. Spot the group in one look.']);
    v.destroy();
    el.remove();
    vi.useRealTimers();
  });
});

describe('challenge: estimate', () => {
  const eq = (target: number, answer: number, options: number[], unit?: number): Count20Question => ({ id: 'e', kind: 'estimate', prompt: 'About how many?', target, answer, options, unit });
  it('grade 1: choose the small jar; nothing is chosen at first', () => {
    const el = document.createElement('div');
    const v = count20Toy.renderChallenge(el, eq(12, 10, [5, 10, 15]), mkCtx(false, 1));
    expect(el.querySelector<HTMLElement>('[data-role="jar"]')!.dataset.count).toBe('12');
    expect(v.getAnswer()).toBe(-1);
    expect(v.hasAnswer!()).toBe(false);
    press(el, 'About 15');
    expect(v.hasAnswer!()).toBe(true);
    expect(v.getAnswer()).toBe(15);
    v.reset();
    expect(v.getAnswer()).toBe(-1);
    v.destroy();
    expect(el.children.length).toBe(0);
  });
  it('grade 2: the pin slides along the tape in tens', () => {
    const el = document.createElement('div');
    const v = count20Toy.renderChallenge(el, eq(47, 50, [40, 50, 60], 10), mkCtx(false, 2));
    expect(v.hasAnswer!()).toBe(false);
    key(el, '[data-role="pin"]', 'ArrowRight', 5);
    expect(v.getAnswer()).toBe(50);
    v.destroy();
  });
  it('grade 3: stack small jars of 100', () => {
    const el = document.createElement('div');
    const v = count20Toy.renderChallenge(el, eq(430, 400, [200, 300, 400, 500], 100), mkCtx(false, 3));
    expect(v.hasAnswer!()).toBe(false);
    press(el, 'Stack one small jar of 100', 5);
    press(el, 'Take one small jar off the tower');
    expect(v.getAnswer()).toBe(400);
    v.destroy();
  });
  it('generated grade 2 estimates carry unit 10 and say what a band is', () => {
    for (const x of count20Toy.generateQuestions(2, 100, mulberry32(5))) {
      if (x.kind === 'estimate') { expect(x.unit).toBe(10); expect(x.prompt).toContain('band'); }
    }
  });
  it('demonstrate builds the nearest answer and says to count the bands', async () => {
    vi.useFakeTimers();
    const el = document.createElement('div');
    document.body.append(el);
    const p = count20Toy.demonstrate!(el, eq(430, 400, [200, 300, 400, 500], 100), mkCtx(false, 3));
    await vi.advanceTimersByTimeAsync(5000);
    const v = await p;
    expect(all(el, '[data-role="small-jar"]').length).toBe(4);
    expect(el.querySelector('[data-role="demo-result"]')!.textContent).toBe('Count the bands: 4 of 100. So about 400.');
    v.destroy();
    el.remove();
    vi.useRealTimers();
  });
});

describe('grade 3: build a number', () => {
  const bq: Count20Question = { id: 'b', kind: 'build', prompt: 'Drag blocks to build 342.', target: 342 };
  const add = (el: HTMLElement, place: string, n: number) => press(el, `Add a block to ${place}`, n);
  it('hundreds, tens and ones make the answer; reset clears', () => {
    const el = document.createElement('div');
    const v = count20Toy.renderChallenge(el, bq, mkCtx(false, 3));
    expect(v.getAnswer()).toBe(0);
    add(el, 'hundreds', 3); add(el, 'tens', 4); add(el, 'ones', 2);
    expect(v.getAnswer()).toBe(342);
    expect(count(el)).toBe('342');
    press(el, 'Take one away from tens');
    expect(v.getAnswer()).toBe(332);
    press(el, 'Take one away from ones', 5); // never below zero
    expect(v.getAnswer()).toBe(330);
    v.reset();
    expect(v.getAnswer()).toBe(0);
    v.destroy();
    expect(el.children.length).toBe(0);
  });
  it('a column stops at 9', () => {
    const el = document.createElement('div');
    const v = count20Toy.renderChallenge(el, bq, mkCtx(false, 3));
    add(el, 'ones', 12);
    expect(v.getAnswer()).toBe(9);
    v.destroy();
  });
  it('check, describe and explain', () => {
    expect(count20Toy.check(bq, 342)).toEqual({ correct: true });
    expect(count20Toy.check(bq, 332).hint).toContain('Try more');
    expect(count20Toy.check(bq, 352).hint).toContain('Try less');
    expect(count20Toy.describeAnswer(bq, 332)).toBe('You chose 332');
    expect(count20Toy.explain(bq, 332).how).toBe('342 is 3 hundreds, 4 tens and 2 ones. Give each column that many blocks.');
  });
  it('demonstrate shows the blocks of the target', async () => {
    vi.useFakeTimers();
    const el = document.createElement('div');
    document.body.append(el);
    const p = count20Toy.demonstrate!(el, bq, mkCtx(false, 3));
    await vi.advanceTimersByTimeAsync(5000);
    const v = await p;
    expect(count(el)).toBe('342');
    expect(all(el, '[data-role="block"]').length).toBe(9);
    v.destroy();
    el.remove();
    vi.useRealTimers();
  });
});
