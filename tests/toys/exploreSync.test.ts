import { describe, it, expect } from 'vitest';
import { placeValueEngine } from '../../src/toys/math/placeValue/engine';
import { fractionsEngine } from '../../src/toys/math/fractions/engine';
import { multiplyEngine } from '../../src/toys/math/multiply/engine';
import { numberLineEngine } from '../../src/toys/math/numberLine/engine';
import { TRICKS, trickAnswer } from '../../src/toys/math/numberLine/tricks';
import { lineHi, lineScale, round } from '../../src/toys/math/numberLine/scale';
import { count20Engine } from '../../src/toys/math/count20/engine';
import type { Stage, ToyContext, ToyEngine } from '../../src/core/types';

const ctx = (stage: Stage): ToyContext => ({
  stage, autoRead: false,
  speech: { speak: async () => {}, stop() {}, available: true },
  sfx: { tick() {}, success() {}, tryAgain() {} },
  celebrate() {},
});
const open = (toy: ToyEngine<any, any>, stage: Stage) => {
  const el = document.createElement('div');
  const v = toy.explore(el, ctx(stage));
  return { el, v };
};
const learn = (el: HTMLElement) => el.querySelector('[data-role="learn"]')?.textContent ?? '';

describe('Explore teaches what Challenge asks (grades 1-3)', () => {
  it('Place Value Blocks has a "Good to know" card that mentions comparing, per grade', () => {
    for (const g of [1, 2, 3] as Stage[]) {
      const { el, v } = open(placeValueEngine, g);
      expect(learn(el), `grade ${g}`).toContain('Compare');
      v.destroy();
    }
    const { el, v } = open(placeValueEngine, 2);
    expect(learn(el)).toContain('round');
    v.destroy();
    const g3 = open(placeValueEngine, 3);
    expect(learn(g3.el)).toContain('hundreds');
    g3.v.destroy();
  });

  it('Fraction Pizza offers only the cuts that grade asks about', () => {
    const parts = (g: Stage) => {
      const { el, v } = open(fractionsEngine, g);
      const out = [...el.querySelectorAll<HTMLElement>('[data-role="parts"]')].map(b => b.dataset.parts);
      v.destroy();
      return out;
    };
    expect(parts(1)).toEqual(['2']);
    expect(parts(2)).toEqual(['2', '4']);
    expect(parts(3)).toHaveLength(7);
  });

  it('Fraction Pizza and Times Tables have a card for each grade they cover', () => {
    for (const g of [1, 2, 3] as Stage[]) {
      const f = open(fractionsEngine, g);
      expect(learn(f.el), `fractions ${g}`).not.toBe('');
      f.v.destroy();
    }
    for (const g of [2, 3] as Stage[]) {
      const m = open(multiplyEngine, g);
      expect(learn(m.el), `multiply ${g}`).not.toBe('');
      m.v.destroy();
    }
    const m3 = open(multiplyEngine, 3);
    expect(learn(m3.el)).toContain('Swap');
    expect(learn(m3.el)).toContain('Split');
    m3.v.destroy();
  });

  it('Counting Jar grade 3 shows how many small jars fit in the jar', () => {
    const { el, v } = open(count20Engine, 3);
    const slider = el.querySelector<HTMLInputElement>('input[type="range"]')!;
    slider.value = '300';
    slider.dispatchEvent(new Event('input'));
    expect(el.querySelector('[data-role="jars"]')!.textContent).toContain('About 3 small jars');
    v.destroy();
  });
});

describe('Fraction Pizza Explore differs for grades 4-6', () => {
  it('each grade has its own card, and grades 5-6 can add a second pizza', () => {
    const cards = ([4, 5, 6] as Stage[]).map(g => {
      const { el, v } = open(fractionsEngine, g);
      const text = learn(el);
      const add = !!el.querySelector('[data-role="add-pizza"]');
      v.destroy();
      return { text, add };
    });
    expect(cards.map(c => c.text)).toHaveLength(3);
    expect(new Set(cards.map(c => c.text)).size).toBe(3);
    expect(cards.map(c => c.add)).toEqual([false, true, true]);
    expect(cards[0].text).toContain('More parts means smaller parts');
    expect(cards[1].text).toContain('mixed number');
    expect(cards[2].text).toContain('Simplest form');
  });

  it('two pizzas give improper fractions and a mixed number at grade 5', () => {
    const { el, v } = open(fractionsEngine, 5);
    (el.querySelector('[data-role="add-pizza"]') as HTMLElement).click();
    const slices = el.querySelectorAll<SVGElement>('[data-role="slice"]');
    for (let i = 0; i < 6; i++) slices[i].dispatchEvent(new Event('click')); // 6 of 2 x 4 slices
    expect(el.querySelector('[data-role="fraction"]')!.textContent).toBe('6/4');
    expect(el.querySelector('[data-role="extra"]')!.textContent).toContain('1 2/4');
    v.destroy();
  });
});

describe('Place Value Blocks Explore differs for grades 1-3', () => {
  const tap = (el: HTMLElement, sel: string, n = 1) => { for (let i = 0; i < n; i++) (el.querySelector(sel) as HTMLElement).click(); };
  const info = (el: HTMLElement) => el.querySelector('[data-role="pv-info"]')!.textContent ?? '';

  it('grade 1 stops at 20, shows teen numbers and has 10 ordinal places', () => {
    const { el, v } = open(placeValueEngine, 1);
    tap(el, '[data-role="pv-plus"][data-col="t"]', 2);
    expect((el.querySelector('[data-role="pv-plus"][data-col="o"]') as HTMLButtonElement).disabled).toBe(true); // 20 is the top
    expect((el.querySelector('[data-role="pv-plus"][data-col="t"]') as HTMLButtonElement).disabled).toBe(true);
    tap(el, '[data-role="pv-minus"][data-col="t"]');
    tap(el, '[data-role="pv-plus"][data-col="o"]', 4);
    expect(info(el)).toContain('14 is 1 ten and 4 ones');
    expect(el.querySelectorAll('[data-role="pv-ordinal"]')).toHaveLength(10);
    v.destroy();
  });

  it('grade 2 shows swap and rounding, and has 20 ordinal places', () => {
    const { el, v } = open(placeValueEngine, 2);
    tap(el, '[data-role="pv-plus"][data-col="t"]', 3);
    tap(el, '[data-role="pv-plus"][data-col="o"]', 5);
    expect(info(el)).toContain('2 tens and 15 ones');
    expect(info(el)).toContain('nearest 10: 40');
    expect(el.querySelectorAll('[data-role="pv-ordinal"]')).toHaveLength(20);
    v.destroy();
  });

  it('grade 3 shows tens count and rounding to 100, and no ordinal strip', () => {
    const { el, v } = open(placeValueEngine, 3);
    tap(el, '[data-role="pv-plus"][data-col="h"]', 3);
    tap(el, '[data-role="pv-plus"][data-col="t"]', 5);
    tap(el, '[data-role="pv-plus"][data-col="o"]', 8);
    expect(info(el)).toContain('35 tens and 8 ones');
    expect(info(el)).toContain('nearest 100: 400');
    expect(el.querySelector('[data-role="pv-ordinal"]')).toBeNull();
    v.destroy();
  });

  it('Keep this number lists kept numbers in order', () => {
    const { el, v } = open(placeValueEngine, 1);
    tap(el, '[data-role="pv-plus"][data-col="o"]', 9); tap(el, '[data-role="pv-keep"]');
    tap(el, '[data-role="pv-plus"][data-col="t"]'); tap(el, '[data-role="pv-keep"]');
    expect(el.querySelector('[data-role="pv-kept"]')!.textContent).toBe('9 < 19');
    v.destroy();
  });
});

describe('Number Line Hops Explore has frog tricks that differ per grade', () => {
  const labels = (g: Stage) => TRICKS[g].map(t => t.label);

  it('every trick fits on its line and lands on a tick', () => {
    for (const g of [1, 2, 3, 4, 5, 6] as Stage[]) {
      for (const t of TRICKS[g]) {
        const sc = lineScale(t);
        const ans = trickAnswer(t);
        for (const n of [t.a, ans]) {
          expect(n, `${g} ${t.label}`).toBeGreaterThanOrEqual(sc.lo);
          expect(n, `${g} ${t.label}`).toBeLessThanOrEqual(lineHi(sc));
          expect(Number.isInteger(round((n - sc.lo) / sc.tick)), `${g} ${t.label} on tick`).toBe(true);
        }
        expect(Number.isInteger(round(t.b / (t.unit ?? t.tick))), `${g} ${t.label} hops`).toBe(true);
      }
    }
  });

  it('no two grades share the same set of tricks', () => {
    const sets = [1, 2, 3, 4, 5, 6].map(g => labels(g as Stage).join('|'));
    expect(new Set(sets).size).toBe(6);
  });

  it('tapping a trick shows its sum and note', () => {
    const { el, v } = open(numberLineEngine, 4);
    (el.querySelector('[data-trick="Cross zero"]') as HTMLElement).click();
    expect(el.querySelector('[data-role="trick-sum"]')!.textContent).toBe('−20 + 50 = 30');
    expect(el.querySelector('[data-role="trick-note"]')!.textContent).toContain('below zero');
    (el.querySelector('[data-trick="Round first"]') as HTMLElement).click();
    expect(el.querySelector('[data-role="trick-sum"]')!.textContent).toBe('296 + 512 ≈ 300 + 500 ≈ 800');
    v.destroy();
  });

  it('grade 1 teaches double and make 10, grade 3 teaches swap', () => {
    expect(labels(1)).toEqual(expect.arrayContaining(['Double', 'Make 10']));
    expect(labels(3)).toContain('Swap it');
    const { el, v } = open(numberLineEngine, 3);
    (el.querySelector('[data-trick="Swap it"]') as HTMLElement).click();
    expect(el.querySelector('[data-role="trick-sum"]')!.textContent).toBe('3 + 245 = 248');
    v.destroy();
  });
});
