import { describe, it, expect } from 'vitest';
import { bigMultiplyToy } from '../../../src/toys/math/bigMultiply';
import { toysFor } from '../../../src/content/registry';
import { mulberry32 } from '../../../src/core/rng';
import type { ToyContext } from '../../../src/core/types';

const ctx: ToyContext = {
  stage: 3, autoRead: false,
  speech: { speak: async () => {}, stop() {}, available: true },
  sfx: { tick() {}, success() {}, tryAgain() {} },
  celebrate() {},
};
const $ = (el: HTMLElement, role: string) => el.querySelector<HTMLElement>(`[data-role="${role}"]`)!;
const all = (el: HTMLElement, role: string) => el.querySelectorAll(`[data-role="${role}"]`);

describe('Big Multiply meta', () => {
  it('is a number toy for grade 3 only (grades 4-6 wait)', () => {
    expect(bigMultiplyToy.meta.id).toBe('bigMultiply');
    expect(bigMultiplyToy.meta.stages).toEqual([3]);
    expect(toysFor('math', 3).map(t => t.meta.id)).toContain('bigMultiply');
    expect(toysFor('math', 2).map(t => t.meta.id)).not.toContain('bigMultiply');
  });
});

describe('questions', () => {
  it('10 questions, every answer is right and accepted, wrong and empty answers get a gentle hint', () => {
    const qs = bigMultiplyToy.generateQuestions(3, 10, mulberry32(3));
    expect(qs).toHaveLength(10);
    for (const q of qs) {
      expect(bigMultiplyToy.check(q, q.answer).correct).toBe(true);
      expect(bigMultiplyToy.check(q, q.answer + 1)).toMatchObject({ correct: false, hint: expect.any(String) });
      expect(bigMultiplyToy.check(q, null).correct).toBe(false);
    }
  });
  it('multiplies by 2 to 5 with products up to 100, in all three kinds', () => {
    const qs = bigMultiplyToy.generateQuestions(3, 150, mulberry32(7));
    expect(new Set(qs.map(q => q.kind))).toEqual(new Set(['calc', 'split', 'story']));
    for (const q of qs) {
      expect([2, 3, 4, 5]).toContain(q.times);
      expect(q.number * q.times).toBeLessThanOrEqual(100);
      expect(q.number).toBeGreaterThanOrEqual(11);
      if (q.kind !== 'split') expect(q.answer).toBe(q.number * q.times);
      else expect(q.answer).toBe((q.number % 10) * q.times);
    }
  });
  it('explain shows the split into tens and ones', () => {
    const q = bigMultiplyToy.generateQuestions(3, 1, mulberry32(1))[0];
    expect(bigMultiplyToy.explain(q, null).how).toContain(String(q.number * q.times));
  });
});

describe('explore', () => {
  it('shows tens rods and ones, and the split follows the steppers', () => {
    const el = document.createElement('div');
    const v = bigMultiplyToy.explore(el, ctx);
    expect($(el, 'equation').textContent).toBe('23 × 4 = 92');
    expect(all(el, 'ten-rod')).toHaveLength(8);
    expect(all(el, 'one-block')).toHaveLength(12);
    expect($(el, 'split').textContent).toContain('20 × 4 = 80');
    expect($(el, 'split').textContent).toContain('3 × 4 = 12');
    expect($(el, 'split').textContent).toContain('80 + 12 = 92');
    $(el, 'times-up').click();
    expect($(el, 'equation').textContent).toBe('20 × 5 = 100');
    v.destroy();
    expect(el.children).toHaveLength(0);
  });
  it('keeps the product at 100 or less', () => {
    const el = document.createElement('div');
    bigMultiplyToy.explore(el, ctx);
    for (let i = 0; i < 4; i++) $(el, 'times-up').click();
    for (let i = 0; i < 40; i++) $(el, 'number-up').click();
    expect($(el, 'equation').textContent).toBe('20 × 5 = 100');
  });
});

describe('challenge view', () => {
  it('number pad builds the answer, never shows it before', () => {
    const el = document.createElement('div');
    const q = bigMultiplyToy.generateQuestions(3, 1, mulberry32(2))[0];
    const v = bigMultiplyToy.renderChallenge(el, q, ctx);
    expect(v.getAnswer()).toBeNull();
    expect(el.innerHTML).not.toContain(`>${q.answer}<`);
    el.querySelector<HTMLElement>('[data-key="4"]')!.click();
    el.querySelector<HTMLElement>('[data-key="2"]')!.click();
    expect(v.getAnswer()).toBe(42);
    v.reset();
    expect(v.getAnswer()).toBeNull();
    v.destroy();
  });
});
