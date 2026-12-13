import { describe, it, expect } from 'vitest';
import { placeValueEngine } from '../../src/toys/math/placeValue/engine';
import { fractionsEngine } from '../../src/toys/math/fractions/engine';
import { multiplyEngine } from '../../src/toys/math/multiply/engine';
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
