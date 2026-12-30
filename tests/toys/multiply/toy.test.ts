import { describe, it, expect, vi } from 'vitest';
import { multiplyToy, skipCount, type MultiplyQuestion } from '../../../src/toys/math/multiply';
import { toysFor } from '../../../src/content/registry';
import { mulberry32 } from '../../../src/core/rng';
import type { ToyContext } from '../../../src/core/types';

const q = (a: number, b: number): MultiplyQuestion => ({ id: 'q1', prompt: `${a} × ${b} = ?`, a, b, answer: a * b, target: a * b });
// Grade 4 by default: it is the grade that shows the dot array and number pad. Grades 2 and 3 are their own games.
const mkCtx = (autoRead = false, stage: ToyContext['stage'] = 4): ToyContext & { spoken: string[]; ticks: number } => {
  const c = {
    stage, autoRead, spoken: [] as string[], ticks: 0,
    speech: { speak: async (t: string) => { c.spoken.push(t); }, stop() {}, available: true },
    sfx: { tick: () => { c.ticks++; }, success() {}, tryAgain() {} },
    celebrate() {},
  };
  return c;
};
const $ = (el: HTMLElement, role: string) => el.querySelector<HTMLElement>(`[data-role="${role}"]`)!;
const dots = (el: HTMLElement) => el.querySelectorAll('[data-role="dot"]').length;
const key = (el: HTMLElement, k: string) => el.querySelector<HTMLElement>(`[data-role="pad-key"][data-key="${k}"]`)!.click();
const text = (el: HTMLElement, role: string) => $(el, role).textContent;
// Grades 2 and 3 are scenes: their picture buttons are SVG, which has no .click().
const fire = (el: Element) => { el.dispatchEvent(new Event('click')); };

describe('meta and registry', () => {
  it('has meta', () => {
    expect(multiplyToy.meta.id).toBe('multiply');
    expect(multiplyToy.meta.subject).toBe('math');
    expect(multiplyToy.meta.stages).toEqual([2, 3, 4]);
    expect(multiplyToy.meta.title).toBe('Times Tables');
    expect(multiplyToy.meta.icon).toBe('✖️');
    for (const g of [2, 3, 4] as const) expect(toysFor('math', g).map(t => t.meta.id)).toContain('multiply');
    expect(toysFor('math', 5).map(t => t.meta.id)).not.toContain('multiply');
    expect(toysFor('math', 1).map(t => t.meta.id)).not.toContain('multiply');
  });
});

describe('skipCount', () => {
  it('counts in b, a times', () => {
    expect(skipCount(4, 3)).toEqual([3, 6, 9, 12]);
    expect(skipCount(1, 10)).toEqual([10]);
    expect(skipCount(3, 4)).toEqual([4, 8, 12]);
  });
});

const prodOf = (x: MultiplyQuestion) => x.answer;
const tableQs = (qs: MultiplyQuestion[]) => qs.filter(x => x.kind === undefined || x.kind === 'table') as (MultiplyQuestion & { a: number; b: number })[];

describe('generateQuestions', () => {
  const qs = multiplyToy.generateQuestions(3, 300, mulberry32(5));
  it('table questions have a spoken form without symbols', () => {
    for (const x of tableQs(qs)) expect(x.spoken).toBe(`${x.a} times ${x.b}`);
  });
  it('grade 3 tables: a in 1..10, b from 1-6, 8, 9, 10, answer = a*b', () => {
    expect(qs.length).toBe(300);
    const t = tableQs(qs);
    for (const x of t) {
      expect(x.a).toBeGreaterThanOrEqual(1);
      expect(x.a).toBeLessThanOrEqual(10);
      expect([1, 2, 3, 4, 5, 6, 8, 9, 10]).toContain(x.b);
      expect(x.answer).toBe(x.a * x.b);
      expect(x.target).toBe(x.answer);
      expect(x.prompt).toBe(`${x.a} × ${x.b} = ?`);
    }
    expect(new Set(t.map(x => x.b))).toEqual(new Set([1, 2, 3, 4, 5, 6, 8, 9, 10]));
    expect(new Set(qs.map(x => x.id)).size).toBe(300);
  });
  it('grade 2 tables are only 1, 2, 5, 10 and it has repeated addition and arrays', () => {
    const g2 = multiplyToy.generateQuestions(2, 300, mulberry32(6));
    for (const x of tableQs(g2)) expect([1, 2, 5, 10]).toContain(x.b);
    expect(new Set(g2.map(x => x.kind ?? 'table'))).toEqual(new Set(['table', 'repeat', 'array']));
    const rep = g2.find(x => x.kind === 'repeat')!;
    expect(rep.prompt).toMatch(/^\d+( \+ \d+)+ = \?$/);
    expect(eval(rep.prompt.replace(' = ?', ''))).toBe(rep.answer);
    const arr = g2.find(x => x.kind === 'array')!;
    const m = arr.prompt.match(/^(\d+) rows of (\d+) /)!;
    expect(Number(m[1]) * Number(m[2])).toBe(arr.answer);
  });
  it('grade 3 has swap, split and multiples; grade 4 has all tables and chains', () => {
    expect(new Set(qs.map(x => x.kind ?? 'table'))).toEqual(new Set(['table', 'swap', 'split', 'multiples']));
    for (const x of qs.filter(y => y.kind === 'swap')) {
      const [, a, b] = x.prompt.match(/^(\d+) × (\d+) = \d+ × \?$/)!.map(Number);
      expect(a).not.toBe(b);
      expect(x.answer).toBe(a);
    }
    for (const x of qs.filter(y => y.kind === 'split')) {
      const [, a, b, p] = x.prompt.match(/^(\d+) × (\d+) = \d+ × (\d+) \+ \d+ × \?$/)!.map(Number);
      expect(a * b).toBe(a * p + a * x.answer);
      expect(x.answer).toBeGreaterThan(0);
    }
    for (const x of qs.filter(y => y.kind === 'multiples')) {
      const nums = x.prompt.match(/\d+/g)!.map(Number);
      const step = nums[0];
      expect([2, 5, 10]).toContain(step);
      expect(nums.slice(1).every(n => n % step === 0)).toBe(true);
      expect(x.answer).toBe(nums[3] + step);
      expect(x.answer).toBeLessThanOrEqual(1000);
    }
    const g4 = multiplyToy.generateQuestions(4, 400, mulberry32(8));
    expect(new Set(tableQs(g4).map(x => x.b))).toEqual(new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]));
    const chains = g4.filter(x => x.kind === 'chain');
    expect(chains.length).toBeGreaterThan(0);
    for (const x of chains) expect(x.prompt.match(/\d+/g)!.map(Number).reduce((p, n) => p * n, 1)).toBe(prodOf(x));
  });
  it('no immediate duplicates', () => {
    for (let i = 1; i < qs.length; i++) expect(qs[i].prompt).not.toBe(qs[i - 1].prompt);
  });
  it('deterministic', () => {
    expect(multiplyToy.generateQuestions(3, 20, mulberry32(9))).toEqual(multiplyToy.generateQuestions(3, 20, mulberry32(9)));
  });
  it('non-table questions give a soft tip and note without a harsh word', () => {
    for (const g of [2, 3, 4] as const) {
      for (const x of multiplyToy.generateQuestions(g, 100, mulberry32(11))) {
        expect(multiplyToy.check(x, x.answer)).toEqual({ correct: true });
        const r = multiplyToy.check(x, x.answer + 1);
        expect(r.hint).toBeTruthy();
        expect(r.hint).not.toMatch(/wrong/i);
        expect(multiplyToy.explain(x, x.answer + 1).how.length).toBeLessThanOrEqual(200);
      }
    }
  });
});

describe('check / describe / explain', () => {
  it('equality', () => { expect(multiplyToy.check(q(4, 3), 12)).toEqual({ correct: true }); });
  it('wrong gives hint', () => {
    expect(multiplyToy.check(q(4, 3), 11)).toEqual({ correct: false, hint: 'Count in 3s, 4 times.' });
  });
  it('null', () => {
    expect(multiplyToy.check(q(4, 3), null)).toEqual({ correct: false, hint: 'Type your answer with the number pad.' });
    expect(multiplyToy.describeAnswer(q(4, 3), null)).toBe('nothing yet');
    expect(multiplyToy.describeAnswer(q(4, 3), 11)).toBe('11');
  });
  it('explain', () => {
    expect(multiplyToy.explain(q(4, 3), 11).why).toBe('4 × 3 is not 11.');
    expect(multiplyToy.explain(q(4, 3), 11).how).toBe('4 groups of 3: 3, 6, 9, 12. So the answer is 12.');
    expect(multiplyToy.explain(q(4, 3), null).how).toBe('4 groups of 3: 3, 6, 9, 12. So the answer is 12.');
    expect(multiplyToy.explain(q(4, 3), null).why).not.toContain('null');
  });
});

describe('explore', () => {
  it('shows 3 × 4 = 12, dots, skip count; steppers change it', () => {
    const el = document.createElement('div');
    const ctx = mkCtx(false);
    const v = multiplyToy.explore(el, ctx);
    expect(text(el, 'equation')).toBe('3 × 4 = 12');
    expect(text(el, 'skip')).toBe('4, 8, 12');
    expect(dots(el)).toBe(12);
    $(el, 'rows-up').click();
    expect(text(el, 'equation')).toBe('4 × 4 = 16');
    expect(text(el, 'skip')).toBe('4, 8, 12, 16');
    expect(dots(el)).toBe(16);
    $(el, 'cols-down').click();
    expect(text(el, 'equation')).toBe('4 × 3 = 12');
    expect(text(el, 'skip')).toBe('3, 6, 9, 12');
    expect(ctx.spoken).toEqual([]);
    expect(ctx.ticks).toBe(2);
    v.destroy();
    expect(el.children.length).toBe(0);
  });
  it('steppers clamp at 1..10', () => {
    const el = document.createElement('div');
    const v = multiplyToy.explore(el, mkCtx());
    for (let i = 0; i < 20; i++) { $(el, 'rows-up').click(); $(el, 'cols-up').click(); }
    expect(text(el, 'equation')).toBe('10 × 10 = 100');
    expect(dots(el)).toBe(100);
    for (let i = 0; i < 20; i++) { $(el, 'rows-down').click(); $(el, 'cols-down').click(); }
    expect(text(el, 'equation')).toBe('1 × 1 = 1');
    expect(dots(el)).toBe(1);
    v.destroy();
  });
  it('speak button says it; autoRead speaks on change only', () => {
    const el = document.createElement('div');
    const ctx = mkCtx(false);
    const v = multiplyToy.explore(el, ctx);
    $(el, 'speak').click();
    expect(ctx.spoken).toEqual(['3 times 4 is 12']);
    v.destroy();
    const el2 = document.createElement('div');
    const ctx2 = mkCtx(true);
    const v2 = multiplyToy.explore(el2, ctx2);
    $(el2, 'rows-up').click();
    expect(ctx2.spoken).toEqual(['4 times 4 is 16']);
    v2.destroy();
  });
  it('controls are at least 48px (min-h-12 min-w-12)', () => {
    const el = document.createElement('div');
    const v = multiplyToy.explore(el, mkCtx());
    for (const r of ['rows-up', 'rows-down', 'cols-up', 'cols-down', 'speak']) {
      expect($(el, r).className).toMatch(/min-h-12/);
      expect($(el, r).className).toMatch(/min-w-12/);
    }
    v.destroy();
  });
});

describe('challenge', () => {
  it('number pad builds answer, max 3 digits, backspace, null when empty', () => {
    const el = document.createElement('div');
    const ctx = mkCtx();
    const v = multiplyToy.renderChallenge(el, q(4, 3), ctx);
    expect(el.querySelectorAll('[data-role="pad-key"]').length).toBe(11);
    expect(v.getAnswer()).toBeNull();
    key(el, '1'); key(el, '2');
    expect(v.getAnswer()).toBe(12);
    expect(text(el, 'answer')).toBe('12');
    key(el, '3'); key(el, '4');
    expect(v.getAnswer()).toBe(123);
    key(el, 'back');
    expect(v.getAnswer()).toBe(12);
    key(el, 'back'); key(el, 'back'); key(el, 'back');
    expect(v.getAnswer()).toBeNull();
    key(el, '5');
    v.reset();
    expect(v.getAnswer()).toBeNull();
    v.destroy();
    expect(el.children.length).toBe(0);
  });
  it('pad keys are >= 48px', () => {
    const el = document.createElement('div');
    const v = multiplyToy.renderChallenge(el, q(4, 3), mkCtx());
    for (const k of el.querySelectorAll<HTMLElement>('[data-role="pad-key"]')) {
      expect(k.className).toMatch(/min-h-12/);
      expect(k.className).toMatch(/min-w-12/);
    }
    v.destroy();
  });
  it('physical keyboard digits/backspace work and listener is removed on destroy', () => {
    const el = document.createElement('div');
    document.body.append(el);
    const v = multiplyToy.renderChallenge(el, q(4, 3), mkCtx());
    document.dispatchEvent(new KeyboardEvent('keydown', { key: '7' }));
    document.dispatchEvent(new KeyboardEvent('keydown', { key: '2' }));
    expect(v.getAnswer()).toBe(72);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace' }));
    expect(v.getAnswer()).toBe(7);
    v.destroy();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: '9' }));
    expect(v.getAnswer()).toBe(7);
    el.remove();
  });
  it('show dots toggle is off by default and draws a rows of b', () => {
    const el = document.createElement('div');
    const v = multiplyToy.renderChallenge(el, q(4, 3), mkCtx());
    expect(dots(el)).toBe(0);
    $(el, 'dots-toggle').click();
    expect(dots(el)).toBe(12);
    $(el, 'dots-toggle').click();
    expect(dots(el)).toBe(0);
    v.destroy();
  });
});

describe('dot array fits narrow screens', () => {
  it('10 x 10 grid is width-capped, not fixed pixel wider than 360', () => {
    const el = document.createElement('div');
    const v = multiplyToy.explore(el, mkCtx());
    for (let i = 0; i < 10; i++) { $(el, 'rows-up').click(); $(el, 'cols-up').click(); }
    const grid = $(el, 'dot-grid');
    expect(grid.style.gridTemplateColumns).toMatch(/^repeat\(10, minmax\(0(px)?, 1fr\)\)$/);
    expect(grid.style.width).toContain('min(100%');
    v.destroy();
  });
});

describe('demonstrate', () => {
  it('draws row by row speaking the running skip count, then the answer', async () => {
    vi.useFakeTimers();
    const el = document.createElement('div');
    document.body.append(el);
    const ctx = mkCtx(true);
    const p = multiplyToy.demonstrate!(el, q(4, 3), ctx);
    await vi.advanceTimersByTimeAsync(600);
    expect(dots(el)).toBe(3);
    await vi.advanceTimersByTimeAsync(5000);
    const v = await p;
    expect(dots(el)).toBe(12);
    expect(ctx.spoken.slice(0, 5)).toEqual(['4 rows of 3. Let us count.', '3', '6', '9', '12']);
    expect(ctx.spoken[ctx.spoken.length - 1]).toBe('4 times 3 is 12');
    expect(text(el, 'equation')).toBe('4 × 3 = 12');
    await vi.advanceTimersByTimeAsync(4000); // the speech safety timeout fires after the last line
    expect(vi.getTimerCount()).toBe(0);
    v.destroy();
    el.remove();
    vi.useRealTimers();
  });
  it('stops cleanly if destroyed midway', async () => {
    vi.useFakeTimers();
    const el = document.createElement('div');
    document.body.append(el);
    const ctx = mkCtx(true);
    const p = multiplyToy.demonstrate!(el, q(10, 8), ctx);
    await vi.advanceTimersByTimeAsync(1200);
    expect(ctx.spoken.length).toBeGreaterThan(0);
    el.replaceChildren();
    await vi.advanceTimersByTimeAsync(10000);
    const view = await p;
    expect(ctx.spoken.length).toBeLessThan(5);
    expect(vi.getTimerCount()).toBe(0);
    view.destroy();
    vi.useRealTimers();
  });
  it.each(['wrapper.remove', 'body.replaceChildren'])('stops speaking and ticking when an ancestor is detached (%s)', async how => {
    vi.useFakeTimers();
    const wrapper = document.createElement('div');
    const el = document.createElement('div');
    wrapper.append(el);
    document.body.append(wrapper);
    const ctx = mkCtx(true);
    const p = multiplyToy.demonstrate!(el, q(10, 5), ctx);
    await vi.advanceTimersByTimeAsync(1200);
    const spoken = ctx.spoken.length;
    const ticks = ctx.ticks;
    expect(spoken).toBeGreaterThan(0);
    if (how === 'wrapper.remove') wrapper.remove(); else document.body.replaceChildren();
    await vi.advanceTimersByTimeAsync(10000);
    const view = await p;
    expect(ctx.spoken.length).toBe(spoken);
    expect(ctx.ticks).toBe(ticks);
    expect(vi.getTimerCount()).toBe(0);
    view.destroy();
    vi.useRealTimers();
  });
});

describe('demonstrate without autoRead (R13)', () => {
  it('animates silently when autoRead is off', async () => {
    vi.useFakeTimers();
    const el = document.createElement('div');
    document.body.append(el);
    const ctx = mkCtx(false);
    const p = multiplyToy.demonstrate!(el, q(4, 3), ctx);
    await vi.advanceTimersByTimeAsync(20000);
    const v = await p;
    expect(ctx.ticks).toBeGreaterThan(0);
    expect(ctx.spoken).toEqual([]);
    v.destroy();
    el.remove();
    vi.useRealTimers();
  });
});

describe('questions without an array', () => {
  const split = multiplyToy.generateQuestions(3, 200, mulberry32(3)).find(x => x.kind === 'split')!;
  it('challenge has no show-dots button', () => {
    const el = document.createElement('div');
    const v = multiplyToy.renderChallenge(el, split, mkCtx());
    expect(el.querySelector('[data-role="dots-toggle"]')).toBeNull();
    v.destroy();
  });
  it('demonstrate shows the tip, then the note, and speaks both', async () => {
    vi.useFakeTimers();
    const el = document.createElement('div');
    document.body.append(el);
    const ctx = mkCtx(true);
    const p = multiplyToy.demonstrate!(el, split, ctx);
    await vi.advanceTimersByTimeAsync(5000);
    const v = await p;
    const said = (t: string) => t.replace(/×/g, ' times ').replace(/\+/g, ' plus ').replace(/=/g, ' equals ');
    expect(text(el, 'equation')).toBe(split.tip);
    expect(text(el, 'demo-result')).toBe(split.note);
    expect(ctx.spoken).toEqual([said(split.tip!), said(split.note!)]);
    v.destroy();
    el.remove();
    vi.useRealTimers();
  });
});

describe('grade 2 bakery', () => {
  const tap = (el: HTMLElement, i: number) => fire(el.querySelectorAll('[data-role="cell"]')[i]);

  it('Explore adds boxes of cookies as repeated addition', () => {
    const el = document.createElement('div');
    const v = multiplyToy.explore(el, mkCtx(false, 2));
    expect(text(el, 'sum')).toBe('5 + 5 = 10');
    fire($(el, 'box-more'));
    expect(text(el, 'sum')).toBe('5 + 5 + 5 = 15');
    expect(text(el, 'scene-say')).toBe('3 boxes of 5. 3 × 5 = 15');
    v.destroy();
  });
  it('the number pad opens only after the order is on the tray, turned is fine', () => {
    const el = document.createElement('div');
    const v = multiplyToy.renderChallenge(el, q(3, 5), mkCtx(false, 2));
    fire($(el, 'bake'));
    expect(el.querySelector('[data-role="pad-key"]')).toBeNull();
    expect(v.hasAnswer!()).toBe(false);
    tap(el, 42); // row 5, column 3
    fire($(el, 'bake')); // the scene is drawn again with the keys once the tray is in the oven
    return vi.waitFor(() => {
      fire(el.querySelector('[data-key="1"]')!);
      fire(el.querySelector('[data-key="5"]')!);
      expect(v.getAnswer()).toBe(15);
      v.destroy();
    });
  });
});

describe('grade 3 chocolate', () => {
  it('Challenge: the chest opens only for the right number', () => {
    const el = document.createElement('div');
    const v = multiplyToy.renderChallenge(el, q(6, 8), mkCtx(false, 3));
    expect(v.hasAnswer!()).toBe(false);
    expect(el.querySelectorAll('[data-role="square"]')).toHaveLength(48);
    for (let i = 0; i < 4; i++) fire($(el, 'tens-up'));
    expect($(el, 'chest').dataset.open).toBe('false');
    expect(v.getAnswer()).toBe(40);
    expect($(el, 'chest').dataset.open).toBe('false');
    for (let i = 0; i < 8; i++) fire($(el, 'ones-up'));
    expect(v.getAnswer()).toBe(48);
    expect($(el, 'chest').dataset.open).toBe('true');
    v.destroy();
  });
  it('count-on questions have no bar', () => {
    const el = document.createElement('div');
    const count = multiplyToy.generateQuestions(3, 200, mulberry32(3)).find(x => x.kind === 'multiples')!;
    const v = multiplyToy.renderChallenge(el, count, mkCtx(false, 3));
    expect(el.querySelector('[data-role="bar"]')).toBeNull();
    v.destroy();
  });
});
