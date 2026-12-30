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

// The scenes are pictures: their buttons are SVG, which has no .click().
const fire = (el: Element) => { el.dispatchEvent(new Event('click')); };
const tab = (el: HTMLElement, name: string) => [...el.querySelectorAll<HTMLElement>('[data-role="scene-topic"]')].find(b => b.textContent === name)!.click();
const tap = (el: HTMLElement, label: string) => fire(el.querySelector(`svg [aria-label="${label}"]`)!);

describe('explore', () => {
  it('splits the number into tens and ones, step by step', () => {
    const el = document.createElement('div');
    const v = bigMultiplyToy.explore(el, ctx);
    tab(el, 'Split');
    const [n, k] = $(el, 'sum').textContent!.split(' × ').map(Number);
    const t = n - n % 10, o = n % 10;
    for (const want of [`${t} × ${k}  and  ${o} × ${k}`, `${t * k}  and  ${o * k}`, `${t * k} + ${o * k} = ${n * k}`]) {
      fire($(el, 'split-boxes'));
      expect($(el, 'sum').textContent).toBe(want);
    }
    v.destroy();
    expect(el.children).toHaveLength(0);
  });
  it('keeps the product at 100 or less', () => {
    for (let run = 0; run < 20; run++) {
      const el = document.createElement('div');
      const v = bigMultiplyToy.explore(el, ctx);
      for (let i = 0; i < 8; i++) {
        fire($(el, 'add-box'));
        const sum = $(el, 'sum').textContent!;
        const [k, n] = sum.startsWith('1 box') ? [1, Number(sum.split('of ')[1])] : sum.split(' = ')[0].split(' × ').map(Number);
        expect(k * n).toBeLessThanOrEqual(100);
      }
      v.destroy();
    }
  });
});

describe('challenge view', () => {
  it('the picture builds the answer, never shows it before', () => {
    const seen = new Set<string>();
    for (const q of bigMultiplyToy.generateQuestions(3, 30, mulberry32(2))) {
      seen.add(q.kind);
      const el = document.createElement('div');
      const v = bigMultiplyToy.renderChallenge(el, q, ctx);
      const [t, o] = [q.number - q.number % 10, q.number % 10];
      expect(v.getAnswer()).toBeNull();
      expect(el.textContent).not.toMatch(new RegExp(`= ${q.answer}(?!\\d)`));
      expect(el.querySelector('[aria-pressed="true"]')).toBeNull();
      if (q.kind === 'calc') {
        tap(el, `Tens: ${q.answer - q.answer % 10}`);
        tap(el, `Ones: ${q.answer % 10}`);
      } else if (q.kind === 'split') {
        const slider = el.querySelector<HTMLInputElement>('[data-role="ruler"]')!;
        slider.value = String(q.answer);
        slider.dispatchEvent(new Event('input'));
      } else {
        tap(el, String(t * q.times));
        tap(el, String(o * q.times));
      }
      expect(v.getAnswer()).toBe(q.answer);
      v.reset();
      expect(v.getAnswer()).toBeNull();
      v.destroy();
      expect(el.children).toHaveLength(0);
    }
    expect(seen).toEqual(new Set(['calc', 'split', 'story']));
  });
});
