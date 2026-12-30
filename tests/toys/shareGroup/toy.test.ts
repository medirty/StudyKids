import { describe, it, expect } from 'vitest';
import { shareGroupToy, type ShareGroupQuestion } from '../../../src/toys/math/shareGroup';
import { toysFor } from '../../../src/content/registry';
import { mulberry32 } from '../../../src/core/rng';
import type { ToyContext } from '../../../src/core/types';

const mkCtx = (stage: 2 | 3 = 2): ToyContext => ({
  stage, autoRead: false,
  speech: { speak: async () => {}, stop() {}, available: true },
  sfx: { tick() {}, success() {}, tryAgain() {} },
  celebrate() {},
});
const $ = (el: HTMLElement, role: string) => el.querySelector<HTMLElement>(`[data-role="${role}"]`)!;
const all = (el: HTMLElement, role: string) => el.querySelectorAll(`[data-role="${role}"]`);
// The scenes are pictures: their buttons are SVG, which has no .click().
const fire = (el: Element) => { el.dispatchEvent(new Event('click')); };
const tap = (el: HTMLElement, label: string) => fire(el.querySelector(`svg [aria-label="${label}"]`)!);
const tabs = (el: HTMLElement) => [...el.querySelectorAll<HTMLElement>('[data-role="scene-topic"]')];
const tab = (el: HTMLElement, name: string) => tabs(el).find(b => b.textContent === name)!.click();
const open = (stage: 2 | 3) => { const el = document.createElement('div'); return { el, v: shareGroupToy.explore(el, mkCtx(stage)) }; };

describe('Share & Group meta', () => {
  it('is a number toy for grades 2 and 3', () => {
    expect(shareGroupToy.meta.id).toBe('shareGroup');
    expect(shareGroupToy.meta.stages).toEqual([2, 3]);
    for (const g of [2, 3] as const) expect(toysFor('math', g).map(t => t.meta.id)).toContain('shareGroup');
    expect(toysFor('math', 1).map(t => t.meta.id)).not.toContain('shareGroup');
  });
});

describe('questions', () => {
  it.each([2, 3] as const)('grade %i: 10 questions, every answer is right and accepted', stage => {
    const qs = shareGroupToy.generateQuestions(stage, 10, mulberry32(3));
    expect(qs).toHaveLength(10);
    for (const q of qs) {
      expect(q.total % q.parts).toBe(0);
      expect(shareGroupToy.check(q, q.answer).correct).toBe(true);
      expect(shareGroupToy.check(q, q.answer + 1)).toMatchObject({ correct: false, hint: expect.any(String) });
    }
  });
  it('grade 2 has only share and group, totals up to 30', () => {
    for (const q of shareGroupToy.generateQuestions(2, 60, mulberry32(9))) {
      expect(['share', 'group']).toContain(q.kind);
      expect(q.total).toBeLessThanOrEqual(30);
    }
  });
  it('grade 3 has fact families and division up to 100 by 2-5', () => {
    const qs = shareGroupToy.generateQuestions(3, 120, mulberry32(5));
    expect(new Set(qs.map(q => q.kind))).toEqual(new Set(['share', 'group', 'family', 'calc']));
    for (const q of qs.filter(x => x.kind === 'calc')) {
      expect(q.total).toBeLessThanOrEqual(100);
      expect([2, 3, 4, 5]).toContain(q.parts);
    }
  });
  it('null answer asks for a number, and explain does not use harsh words', () => {
    const q = shareGroupToy.generateQuestions(2, 1, mulberry32(1))[0] as ShareGroupQuestion;
    expect(shareGroupToy.check(q, null).correct).toBe(false);
    expect(shareGroupToy.explain(q, null).how).toContain(String(q.total));
  });
});

describe('explore', () => {
  it('shares into equal parts and fills equal bags, and the equation follows the picture', () => {
    const { el, v } = open(2);
    for (let i = 0; i < 4; i++) fire($(el, 'basket'));
    expect(all(el, 'cookie')).toHaveLength(12);
    expect($(el, 'sum').textContent).toBe('12 ÷ 3 = 4');
    fire($(el, 'friend-more'));
    for (let i = 0; i < 3; i++) fire($(el, 'basket'));
    expect($(el, 'sum').textContent).toBe('12 ÷ 4 = 3');
    tab(el, 'Bags');
    for (let i = 0; i < 4; i++) fire($(el, 'tray'));
    expect(all(el, 'bag')).toHaveLength(4);
    expect($(el, 'sum').textContent).toBe('20 ÷ 5 = 4');
    tap(el, 'Bags of 2');
    for (let i = 0; i < 10; i++) fire($(el, 'tray'));
    expect($(el, 'sum').textContent).toBe('20 ÷ 2 = 10');
    v.destroy();
    expect(el.children).toHaveLength(0);
  });
  it('grade 2 has Share and Bags; grade 3 has its own three topics', () => {
    expect(tabs(open(2).el).map(b => b.textContent)).toEqual(['Share', 'Bags']);
    expect(tabs(open(3).el).map(b => b.textContent)).toEqual(['Boats', 'Family', 'Treasure']);
  });
  it('grade 3 fact family: hide a number, then multiply or divide to find it', () => {
    const { el } = open(3);
    tab(el, 'Family');
    expect(all(el, 'flower')).toHaveLength(24);
    expect($(el, 'sum').textContent).toBe('4 × 6 = 24');
    fire($(el, 'window-t'));
    expect($(el, 'sum').textContent).toBe('4 × 6 = ?');
    fire($(el, 'window-a'));
    expect($(el, 'sum').textContent).toBe('24 ÷ 6 = ?');
    fire($(el, 'window-b'));
    expect($(el, 'sum').textContent).toBe('24 ÷ 4 = ?');
    fire($(el, 'window-b'));
    expect($(el, 'sum').textContent).toBe('4 × 6 = 24');
  });
  it('grade 3 big numbers: share the tens, then the ones', () => {
    const { el } = open(3);
    tab(el, 'Treasure');
    expect($(el, 'sum').textContent).toBe('84 ÷ 4');
    expect(all(el, 'ten')).toHaveLength(8);
    expect(all(el, 'one')).toHaveLength(4);
    expect(all(el, 'chest')).toHaveLength(4);
    fire($(el, 'treasure'));
    expect($(el, 'scene-say').textContent).toBe('Tens shared: 20 each.');
    fire($(el, 'treasure'));
    expect($(el, 'sum').textContent).toBe('84 ÷ 4 = 21');
    expect($(el, 'scene-say').textContent).toBe('20 + 1 = 21 each.');
  });
  it('big numbers never go above 100', () => {
    const { el } = open(3);
    tab(el, 'Treasure');
    for (let i = 0; i < 100; i++) {
      tap(el, `${2 + (i % 4)} chests`);
      expect(Number($(el, 'sum').textContent!.match(/^(\d+) ÷/)![1])).toBeLessThanOrEqual(100);
    }
  });
});

describe('challenge', () => {
  it('the picture builds the answer and does not leak it', () => {
    for (const q of shareGroupToy.generateQuestions(2, 20, mulberry32(2))) {
      const el = document.createElement('div');
      const v = shareGroupToy.renderChallenge(el, q, mkCtx());
      expect(v.hasAnswer!()).toBe(false);
      expect(v.getAnswer()).toBeNull();
      expect(el.textContent).not.toMatch(new RegExp(`= ${q.answer}(?!\\d)`));
      if (q.kind === 'share') {
        for (let n = 0; n < q.answer; n++) for (let i = 1; i <= q.parts; i++) tap(el, `Plate ${i}`);
      } else {
        for (let i = 0; i < q.answer; i++) fire($(el, 'tray'));
        expect(el.querySelector('[aria-pressed="true"]')).toBeNull();
        tap(el, `${q.answer} bags`);
      }
      expect(v.getAnswer(), `${q.kind} ${q.total} ${q.parts}`).toBe(q.answer);
      v.reset();
      expect(v.hasAnswer!()).toBe(false);
      expect(v.getAnswer()).toBeNull();
      v.destroy();
      expect(el.children).toHaveLength(0);
    }
  });
});
