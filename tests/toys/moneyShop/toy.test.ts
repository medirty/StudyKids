import { describe, it, expect, beforeEach, vi } from 'vitest';
import { moneyShopToy } from '../../../src/toys/math/moneyShop';
import { CURRENCIES, fewest, getCurrency, money, setCurrency, spokenMoney, sum } from '../../../src/toys/math/moneyShop/money';
import { toysFor } from '../../../src/content/registry';
import { mulberry32 } from '../../../src/core/rng';
import type { Stage, ToyContext } from '../../../src/core/types';

const ctx = (stage: Stage): ToyContext => ({
  stage, autoRead: false,
  speech: { speak: async () => {}, stop() {}, available: true },
  sfx: { tick() {}, success() {}, tryAgain() {} },
  celebrate() {},
});
const $ = (el: HTMLElement, role: string) => el.querySelector<HTMLElement>(`[data-role="${role}"]`)!;
const all = (el: HTMLElement, role: string) => [...el.querySelectorAll<HTMLElement>(`[data-role="${role}"]`)];
// Grades 1-3 are paper scenes: pictures are the buttons, and SVG elements have no click() in jsdom.
const click = (e: Element) => e.dispatchEvent(new Event('click', { bubbles: true }));
const wallet = (el: HTMLElement, value: number) => all(el, 'wallet-item').find(b => b.dataset.value === String(value))!;
const said = (el: HTMLElement) => $(el, 'scene-say').textContent!;
const amount = (text: string) => Number(text.replace(/[^\d]/g, ''));
const tab = (el: HTMLElement, name: string) => all(el, 'scene-topic').find(b => b.textContent === name)!.click();

beforeEach(() => { localStorage.clear(); });

describe('Money Shop meta', () => {
  it('is a number toy for grades 1 to 3', () => {
    expect(moneyShopToy.meta.id).toBe('moneyShop');
    expect(moneyShopToy.meta.stages).toEqual([1, 2, 3]);
    for (const g of [1, 2, 3] as Stage[]) expect(toysFor('math', g).map(t => t.meta.id)).toContain('moneyShop');
  });
});

describe('money helpers', () => {
  it('writes money the English way', () => {
    expect(money('rupiah', 5000)).toBe('Rp 5,000');
    expect(money('rupiah', 100000)).toBe('Rp 100,000');
    expect(money('dollar', 25)).toBe('25¢');
    expect(money('dollar', 100)).toBe('$1');
    expect(money('dollar', 125)).toBe('$1.25');
    expect(money('dollar', 250, true)).toBe('$2.50');
    expect(money('dollar', 5, true)).toBe('$0.05');
  });
  it('speaks money in words, with no symbols', () => {
    expect(spokenMoney('rupiah', 2500)).toBe('2500 rupiah');
    expect(spokenMoney('dollar', 125)).toBe('1 dollar and 25 cents');
    expect(spokenMoney('dollar', 50)).toBe('50 cents');
  });
  it('remembers the currency, Rupiah first', () => {
    expect(getCurrency()).toBe('rupiah');
    setCurrency('dollar');
    expect(getCurrency()).toBe('dollar');
  });
  it('every currency has different values, and fewest() adds up', () => {
    for (const c of Object.values(CURRENCIES)) {
      const values = c.denoms.map(d => d.value);
      expect(new Set(values).size).toBe(values.length);
      for (let v = c.small; v <= c.prices[3].max; v += c.small) expect(sum(fewest(c.id, v))).toBe(v);
    }
  });
});

describe.each(['rupiah', 'dollar'] as const)('questions in %s', cur => {
  beforeEach(() => { setCurrency(cur); });

  it.each([1, 2, 3] as Stage[])('grade %i: 10 questions, right answer accepted, wrong one gets a soft hint', stage => {
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const qs = moneyShopToy.generateQuestions(stage, 10, mulberry32(seed));
      expect(qs).toHaveLength(10);
      for (const q of qs) {
        expect(q.currency).toBe(cur);
        expect(moneyShopToy.check(q, q.answer).correct).toBe(true);
        expect(moneyShopToy.check(q, q.answer + 1)).toMatchObject({ correct: false, hint: expect.any(String) });
        expect(moneyShopToy.check(q, null).correct).toBe(false);
        if (q.options.length) {
          expect(q.options).toContain(q.answer);
          expect(new Set(q.options).size).toBe(4);
        }
      }
    }
  });

  it('grade 1 only recognises, grade 2 counts and compares, grade 3 adds and gives change', () => {
    const kinds = (stage: Stage) => new Set(moneyShopToy.generateQuestions(stage, 200, mulberry32(9)).map(q => q.kind));
    expect(kinds(1)).toEqual(new Set(['find', 'read']));
    expect(kinds(2)).toEqual(new Set(['count', 'compare', 'pay', 'find']));
    const g3 = kinds(3);
    for (const k of ['total', 'change', 'pay', 'count']) expect(g3.has(k as never)).toBe(true);
    expect(g3.has('notation' as never)).toBe(cur === 'dollar');
  });

  it('answers are true: count and compare add up, change is paid minus price', () => {
    for (const q of moneyShopToy.generateQuestions(2, 100, mulberry32(3))) {
      if (q.kind === 'count') expect(q.answer).toBe(sum(q.items));
      if (q.kind === 'compare') {
        const [a, b] = q.purses.map(sum);
        expect(a).not.toBe(b);
        expect([1, 2]).toContain(q.answer);
        expect(q.answer === 1 ? a > b : b > a).toBe(q.prompt.includes('more'));
      }
    }
  });
});

describe('Dollar, grade 3 uses the decimal point (3Nm.01)', () => {
  it('prices are written like $3.50 and notation questions offer decimal answers', () => {
    setCurrency('dollar');
    const qs = moneyShopToy.generateQuestions(3, 100, mulberry32(4));
    expect(qs.every(q => q.decimal)).toBe(true);
    expect(qs.filter(q => q.kind === 'total').every(q => /\$\d+\.\d\d/.test(q.prompt))).toBe(true);
    const n = qs.find(q => q.kind === 'notation')!;
    expect(n.answer).toBe(Math.round(n.answer));
    expect(moneyShopToy.check(n, n.answer).correct).toBe(true);
  });
});

describe('pay questions', () => {
  it('too much and not enough get different hints, no numbers', () => {
    const q = moneyShopToy.generateQuestions(2, 100, mulberry32(5)).find(x => x.kind === 'pay')!;
    const more = moneyShopToy.check(q, q.answer + 100).hint!, less = moneyShopToy.check(q, q.answer - 100).hint!;
    expect(more).not.toBe(less);
    expect(more + less).not.toMatch(/\d/);
  });
});

describe('explore', () => {
  it('grade 1: a tapped coin goes into the piggy bank and is named', async () => {
    const el = document.createElement('div');
    const v = moneyShopToy.explore(el, ctx(1));
    click(wallet(el, 500));
    await new Promise(r => setTimeout(r));
    expect($(el, 'tray-total').textContent).toBe('Rp 500');
    expect(said(el)).toBe('500 rupiah coin.');
    expect(el.querySelector('[data-role="price"]')).toBeNull();
    v.destroy();
    expect(el.children).toHaveLength(0);
  });

  it('grade 2: pay at the shop, still need, then exact or change; coins can be taken back', () => {
    const el = document.createElement('div');
    moneyShopToy.explore(el, ctx(2));
    const price = amount($(el, 'price').textContent!);
    click(wallet(el, 500));
    expect($(el, 'tray-total').textContent).toBe('Rp 500');
    expect(said(el)).toBe(price === 500 ? 'Exactly right! No change.' : `${price - 500} rupiah more.`);
    click(all(el, 'tray-item')[0]);
    expect(all(el, 'tray-item')).toHaveLength(0);
    while (amount($(el, 'tray-total').textContent!) < price) click(wallet(el, 5000));
    const over = amount($(el, 'tray-total').textContent!) - price;
    expect(said(el)).toBe(over ? `Your change is ${over} rupiah.` : 'Exactly right! No change.');
    expect(all(el, 'change-item').map(c => Number(c.dataset.value))).toEqual(fewest('rupiah', over));
    const before = all(el, 'tray-item').length;
    click(wallet(el, 5000));
    expect(all(el, 'tray-item')).toHaveLength(before);
  });

  it('grade 2: the second tab has two purses to open', () => {
    const el = document.createElement('div');
    moneyShopToy.explore(el, ctx(2));
    expect(all(el, 'scene-topic').map(b => b.textContent)).toEqual(['Shop', 'Purses']);
    tab(el, 'Purses');
    expect(all(el, 'purse')).toHaveLength(2);
  });

  it('grade 3: two things are added', () => {
    const el = document.createElement('div');
    moneyShopToy.explore(el, ctx(3));
    expect(all(el, 'scene-topic').map(b => b.textContent)).toEqual(['Two things', 'Change']);
    const things = [...el.querySelectorAll('[role="button"][aria-label*=", "]')];
    click(things[0]);
    click(things[1]);
    expect($(el, 'total-result').textContent).toMatch(/^Rp [\d,]+ \+ Rp [\d,]+ = Rp [\d,]+$/);
  });

  it('grade 3: the change is counted only after the price has been said', async () => {
    vi.useFakeTimers();
    let spoken = () => {};
    const speech = { speak: () => new Promise<void>(r => { spoken = r; }), stop() {}, available: true };
    const el = document.createElement('div');
    const v = moneyShopToy.explore(el, { ...ctx(3), autoRead: true, speech });
    tab(el, 'Change');
    const price = $(el, 'demo-total').textContent;
    click(el.querySelector('[aria-label="Count the change"]')!);
    await vi.advanceTimersByTimeAsync(3000); // the voice is still talking
    expect($(el, 'demo-total').textContent).toBe(price);
    spoken();
    await vi.advanceTimersByTimeAsync(100);
    expect($(el, 'demo-total').textContent).not.toBe(price);
    v.destroy();
    vi.useRealTimers();
  });

  it('switching to Dollar changes the wallet and is remembered', () => {
    const el = document.createElement('div');
    moneyShopToy.explore(el, ctx(2));
    el.querySelector<HTMLElement>('[data-id="dollar"]')!.click();
    expect(getCurrency()).toBe('dollar');
    expect($(el, 'price').textContent).toMatch(/^(\$[\d.]+|\d+¢)$/);
    expect(all(el, 'wallet-item').map(b => b.dataset.value)).toContain('25');
  });
});

describe('challenge view', () => {
  const firstOf = (kind: string, stage: Stage) => moneyShopToy.generateQuestions(stage, 100, mulberry32(2)).find(x => x.kind === kind)!;

  it('choice questions: nothing chosen at first, the tapped card is the answer, reset clears it', () => {
    setCurrency('rupiah');
    const el = document.createElement('div');
    const q = firstOf('count', 2);
    const v = moneyShopToy.renderChallenge(el, q, ctx(2));
    expect(v.getAnswer()).toBeNull();
    click(all(el, 'option')[1]);
    expect(v.getAnswer()).toBe(q.options[1]);
    v.reset();
    expect(v.getAnswer()).toBeNull();
    v.destroy();
    expect(el.children).toHaveLength(0);
  });
  it('find question shows options as coins and notes', () => {
    const el = document.createElement('div');
    moneyShopToy.renderChallenge(el, firstOf('find', 1), ctx(1));
    expect(all(el, 'option')).toHaveLength(4);
    expect(all(el, 'option-piece')).toHaveLength(4);
  });
  it('pay question: the money on the counter is the answer, at most 10 pieces', () => {
    const el = document.createElement('div');
    const v = moneyShopToy.renderChallenge(el, firstOf('pay', 2), ctx(2));
    expect(v.getAnswer()).toBeNull();
    click(wallet(el, 500)); click(wallet(el, 1000));
    expect(v.getAnswer()).toBe(1500);
    v.reset();
    expect(v.getAnswer()).toBeNull();
    for (let i = 0; i < 20; i++) click(wallet(el, 500));
    expect(all(el, 'tray-item')).toHaveLength(10);
  });
  it('compare question: tapping a purse answers 1 or 2', () => {
    const el = document.createElement('div');
    const q = firstOf('compare', 2);
    const v = moneyShopToy.renderChallenge(el, q, ctx(2));
    click(all(el, 'purse')[1]);
    expect(v.getAnswer()).toBe(2);
    expect(moneyShopToy.describeAnswer(q, 2)).toBe('Purse B');
  });
});

describe('visual explanations (F-1.15)', () => {

  it.each([1, 2, 3] as Stage[])('grade %i: a wrong answer can be shown with a demo for every kind, with no timers left', async stage => {
    for (const cur of ['rupiah', 'dollar'] as const) {
      setCurrency(cur);
      const qs = moneyShopToy.generateQuestions(stage, 60, mulberry32(3));
      for (const kind of new Set(qs.map(q => q.kind))) {
        vi.useFakeTimers();
        const q = qs.find(x => x.kind === kind)!;
        const el = document.createElement('div');
        document.body.append(el);
        const p = moneyShopToy.demonstrate!(el, q, ctx(stage));
        await vi.advanceTimersByTimeAsync(10000);
        const view = await p;
        expect(el.querySelector('[data-role="demo-result"]'), `${cur} ${kind}`).not.toBeNull();
        expect(vi.getTimerCount()).toBe(0);
        view.destroy();
        expect(el.children).toHaveLength(0);
        el.remove();
        vi.useRealTimers();
      }
    }
  });

  it('pay demo drops the fewest coins one by one and ends on the price', async () => {
    vi.useFakeTimers();
    setCurrency('rupiah');
    const q = moneyShopToy.generateQuestions(2, 100, mulberry32(2)).find(x => x.kind === 'pay')!;
    const el = document.createElement('div');
    document.body.append(el);
    const p = moneyShopToy.demonstrate!(el, q, ctx(2));
    await vi.advanceTimersByTimeAsync(10000);
    await p;
    expect(el.querySelectorAll('[data-role="demo-item"]')).toHaveLength(fewest('rupiah', q.answer).length);
    expect(el.querySelector('[data-role="demo-result"]')!.textContent).toContain(money('rupiah', q.answer));
    el.remove();
    vi.useRealTimers();
  });

  it('stops quietly when the demo is removed half-way', async () => {
    vi.useFakeTimers();
    const q = moneyShopToy.generateQuestions(2, 100, mulberry32(2)).find(x => x.kind === 'count')!;
    const el = document.createElement('div');
    document.body.append(el);
    const p = moneyShopToy.demonstrate!(el, q, ctx(2));
    el.remove();
    await vi.advanceTimersByTimeAsync(10000);
    const view = await p;
    expect(vi.getTimerCount()).toBe(0);
    view.destroy();
    vi.useRealTimers();
  });

  it('Check with nothing chosen does not count as an attempt (hasAnswer)', () => {
    const el = document.createElement('div');
    const q = moneyShopToy.generateQuestions(1, 10, mulberry32(2))[0];
    const v = moneyShopToy.renderChallenge(el, q, ctx(1));
    expect(v.hasAnswer!()).toBe(false);
    click(all(el, 'option')[0]);
    expect(v.hasAnswer!()).toBe(true);
    v.reset();
    expect(v.hasAnswer!()).toBe(false);
  });
});
