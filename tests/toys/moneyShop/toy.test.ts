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
const wallet = (el: HTMLElement, value: number) => all(el, 'wallet-item').find(b => b.dataset.value === String(value))!;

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
  it('grade 1: tapping coins fills the tray and shows the total, tapping in the tray takes one out', () => {
    const el = document.createElement('div');
    const v = moneyShopToy.explore(el, ctx(1));
    expect($(el, 'tray-total').textContent).toBe('Rp 0');
    wallet(el, 500).click();
    wallet(el, 2000).click();
    expect($(el, 'tray-total').textContent).toBe('Rp 2,500');
    expect(all(el, 'tray-item')).toHaveLength(2);
    all(el, 'tray-item')[0].click();
    expect($(el, 'tray-total').textContent).toBe('Rp 500');
    expect(el.querySelector('[data-role="price"]')).toBeNull();
    $(el, 'clear').click();
    expect(all(el, 'tray-item')).toHaveLength(0);
    v.destroy();
    expect(el.children).toHaveLength(0);
  });

  it('grade 3: price tag, still need, exact, then change shown as coins and notes', () => {
    const el = document.createElement('div');
    moneyShopToy.explore(el, ctx(3));
    expect($(el, 'price').textContent).toBe('Rp 6,500');
    expect($(el, 'result').textContent).toContain('You still need Rp 6,500');
    wallet(el, 5000).click(); wallet(el, 1000).click(); wallet(el, 500).click();
    expect($(el, 'result').textContent).toContain('Exactly right');
    wallet(el, 10000).click();
    expect($(el, 'result').textContent).toContain('Change: Rp 16,500 − Rp 6,500 = Rp 10,000');
    expect(all(el, 'change-item').map(b => b.dataset.value)).toEqual(['10000']);
    $(el, 'price-up-big').click();
    expect($(el, 'price').textContent).toBe('Rp 11,500');
  });

  it('switching to Dollar changes the wallet and is remembered', () => {
    const el = document.createElement('div');
    moneyShopToy.explore(el, ctx(3));
    el.querySelector<HTMLElement>('[data-id="dollar"]')!.click();
    expect(getCurrency()).toBe('dollar');
    expect($(el, 'price').textContent).toBe('$3.50');
    expect(all(el, 'wallet-item').map(b => b.dataset.value)).toContain('25');
  });

  it('the tray holds at most 12 pieces', () => {
    const el = document.createElement('div');
    moneyShopToy.explore(el, ctx(1));
    for (let i = 0; i < 20; i++) wallet(el, 100).click();
    expect(all(el, 'tray-item')).toHaveLength(12);
  });
});

describe('explore teaches every Challenge kind', () => {
  it('the tray writes the running addition, biggest first', () => {
    const el = document.createElement('div');
    moneyShopToy.explore(el, ctx(2));
    wallet(el, 500).click(); wallet(el, 2000).click();
    expect($(el, 'tray-sum').textContent).toBe('Rp 2,000 + Rp 500 = Rp 2,500');
  });

  it('grade 2 shows two purses with totals and says which has more', () => {
    const el = document.createElement('div');
    moneyShopToy.explore(el, ctx(2));
    expect($(el, 'compare-card')).not.toBeNull();
    expect($(el, 'compare-result').textContent).toMatch(/^Purse [AB] has more: /);
    expect(el.querySelector('[data-role="total-card"]')).toBeNull();
    $(el, 'compare-new').click();
    expect(all(el, 'compare-item').length).toBeGreaterThanOrEqual(4);
  });

  it('grade 3 adds two prices; Dollar also splits dollars and cents', () => {
    const el = document.createElement('div');
    moneyShopToy.explore(el, ctx(3));
    expect($(el, 'total-result').textContent).toMatch(/^Rp [\d,]+ \+ Rp [\d,]+ = Rp [\d,]+$/);
    expect(el.querySelector('[data-role="compare-card"]')).toBeNull();
    el.querySelector<HTMLElement>('[data-id="dollar"]')!.click();
    expect($(el, 'price-split').textContent).toBe('3 dollars and 50 cents = $3.50');
    $(el, 'price-up').click();
    expect($(el, 'price-split').textContent).toBe('3 dollars and 55 cents = $3.55');
  });
});

describe('challenge view', () => {
  it('choice questions: nothing chosen at first, the tapped option is the answer, reset clears it', () => {
    setCurrency('rupiah');
    const el = document.createElement('div');
    const q = moneyShopToy.generateQuestions(2, 100, mulberry32(2)).find(x => x.kind === 'count')!;
    const v = moneyShopToy.renderChallenge(el, q, ctx(2));
    expect(v.getAnswer()).toBeNull();
    all(el, 'option')[1].click();
    expect(v.getAnswer()).toBe(q.options[1]);
    v.reset();
    expect(v.getAnswer()).toBeNull();
    v.destroy();
  });
  it('find question shows options as coins and notes', () => {
    const el = document.createElement('div');
    const q = moneyShopToy.generateQuestions(1, 100, mulberry32(2)).find(x => x.kind === 'find')!;
    moneyShopToy.renderChallenge(el, q, ctx(1));
    expect(all(el, 'option')).toHaveLength(4);
    expect(all(el, 'option-piece')).toHaveLength(4);
  });
  it('pay question: the tray total is the answer', () => {
    const el = document.createElement('div');
    const q = moneyShopToy.generateQuestions(2, 100, mulberry32(2)).find(x => x.kind === 'pay')!;
    const v = moneyShopToy.renderChallenge(el, q, ctx(2));
    expect(v.getAnswer()).toBeNull();
    wallet(el, 500).click(); wallet(el, 200).click();
    expect(v.getAnswer()).toBe(700);
    v.reset();
    expect(v.getAnswer()).toBeNull();
  });
  it('compare question: tapping a purse answers 1 or 2', () => {
    const el = document.createElement('div');
    const q = moneyShopToy.generateQuestions(2, 100, mulberry32(2)).find(x => x.kind === 'compare')!;
    const v = moneyShopToy.renderChallenge(el, q, ctx(2));
    all(el, 'purse')[1].click();
    expect(v.getAnswer()).toBe(2);
    expect(moneyShopToy.describeAnswer(q, 2)).toBe('Purse B');
  });
});

describe('visual explanations (F-1.15)', () => {
  it('Explore grade 1 "Good to know" card has a small picture of coins and notes', () => {
    const el = document.createElement('div');
    const v = moneyShopToy.explore(el, ctx(1));
    const card = el.querySelector('[data-role="learn"]')!;
    expect(card.querySelector('[data-role="learn-visual"]')).not.toBeNull();
    expect(card.querySelectorAll('[data-role="learn-visual"] [data-value]').length).toBeGreaterThanOrEqual(2);
    v.destroy();
  });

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

  it('the Show me animation sits inside the Good to know card in every grade', () => {
    for (const stage of [1, 2, 3] as Stage[]) {
      const el = document.createElement('div');
      document.body.append(el);
      const v = moneyShopToy.explore(el, ctx(stage));
      expect($(el, 'learn').contains($(el, 'showme-card')), `grade ${stage}`).toBe(true);
      v.destroy();
      el.remove();
    }
  });

  it('Explore has a Show me button that plays the coin animation in every grade and currency', async () => {
    for (const stage of [1, 2, 3] as Stage[]) {
      for (const cur of ['rupiah', 'dollar'] as const) {
        setCurrency(cur);
        vi.useFakeTimers();
        const el = document.createElement('div');
        document.body.append(el);
        const v = moneyShopToy.explore(el, ctx(stage));
        expect($(el, 'showme-stage').children).toHaveLength(0);
        $(el, 'showme').click();
        await vi.advanceTimersByTimeAsync(10000);
        expect($(el, 'showme-stage').querySelector('[data-role="demo-result"]'), `${stage} ${cur}`).not.toBeNull();
        expect($(el, 'showme-stage').querySelectorAll('[data-role="demo-item"], [data-role="demo-option"]').length + ($(el, 'showme-stage').querySelector('[data-role="demo-result"]')?.textContent ? 1 : 0)).toBeGreaterThan(0);
        $(el, 'showme').click(); // replay replaces, never stacks
        await vi.advanceTimersByTimeAsync(10000);
        expect($(el, 'showme-stage').querySelectorAll('[data-role="demo-result"]')).toHaveLength(1);
        v.destroy();
        expect(vi.getTimerCount()).toBe(0);
        el.remove();
        vi.useRealTimers();
      }
    }
  });

  it('Show me walks through every kind of question the Challenge asks, each with a result line', async () => {
    const plays: Record<number, number> = { 1: 2, 2: 4, 3: 5 };
    for (const stage of [1, 2, 3] as Stage[]) {
      setCurrency('dollar');
      vi.useFakeTimers();
      const el = document.createElement('div');
      document.body.append(el);
      const v = moneyShopToy.explore(el, ctx(stage));
      for (let i = 0; i < plays[stage]; i++) {
        $(el, 'showme').click();
        await vi.advanceTimersByTimeAsync(20000);
        expect($(el, 'showme-stage').querySelector('[data-role="demo-result"]')?.textContent, `grade ${stage} play ${i}`).toBeTruthy();
      }
      v.destroy();
      el.remove();
      vi.useRealTimers();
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
    all(el, 'option')[0].click();
    expect(v.hasAnswer!()).toBe(true);
    v.reset();
    expect(v.hasAnswer!()).toBe(false);
  });
});
