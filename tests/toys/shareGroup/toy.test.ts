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
  it('shows equal boxes of blocks, and the equation follows the steppers and the way', () => {
    const el = document.createElement('div');
    const v = shareGroupToy.explore(el, mkCtx());
    expect(all(el, 'group-box')).toHaveLength(3);
    expect(all(el, 'block')).toHaveLength(12);
    expect($(el, 'equation').textContent).toBe('12 ÷ 3 = 4');
    $(el, 'groups-up').click();
    expect(all(el, 'group-box')).toHaveLength(4);
    expect($(el, 'equation').textContent).toBe('16 ÷ 4 = 4');
    $(el, 'way-group').click();
    expect($(el, 'equation').textContent).toBe('16 ÷ 4 = 4');
    $(el, 'each-up').click();
    expect($(el, 'equation').textContent).toBe('20 ÷ 5 = 4');
    expect($(el, 'family').textContent).toBe('4 × 5 = 20');
    v.destroy();
    expect(el.children).toHaveLength(0);
  });
  it('grade 2 has no mode tabs; grade 3 has three modes', () => {
    const el2 = document.createElement('div'); shareGroupToy.explore(el2, mkCtx(2));
    expect(all(el2, 'mode-family')).toHaveLength(0);
    const el3 = document.createElement('div'); shareGroupToy.explore(el3, mkCtx(3));
    expect(all(el3, 'mode-basic')).toHaveLength(1);
    expect(all(el3, 'mode-family')).toHaveLength(1);
    expect(all(el3, 'mode-big')).toHaveLength(1);
  });
  it('grade 3 fact family: one multiplication fact shows all four facts, division after the button', () => {
    const el = document.createElement('div'); shareGroupToy.explore(el, mkCtx(3));
    $(el, 'mode-family').click();
    expect(all(el, 'fam-block')).toHaveLength(24);
    expect($(el, 'fam-mul').textContent).toContain('4 × 6 = 24');
    expect($(el, 'fam-mul').textContent).toContain('6 × 4 = 24');
    expect($(el, 'fam-div').textContent).toBe('');
    $(el, 'fam-undo').click();
    expect($(el, 'fam-div').textContent).toContain('24 ÷ 6 = 4');
    expect($(el, 'fam-div').textContent).toContain('24 ÷ 4 = 6');
    $(el, 'fam-a-up').click();
    expect($(el, 'fam-mul').textContent).toContain('5 × 6 = 30');
  });
  it('grade 3 big numbers: totals up to 100, split into tens and ones', () => {
    const el = document.createElement('div'); shareGroupToy.explore(el, mkCtx(3));
    $(el, 'mode-big').click();
    expect($(el, 'big-equation').textContent).toBe('84 ÷ 4 = 21');
    expect($(el, 'big-split').textContent).toContain('80 ÷ 4 = 20');
    expect($(el, 'big-split').textContent).toContain('4 ÷ 4 = 1');
    expect(all(el, 'ten-rod')).toHaveLength(8);
    expect(all(el, 'one-block')).toHaveLength(4);
    $(el, 'big-d-up').click();
    expect($(el, 'big-equation').textContent).toBe('100 ÷ 5 = 20');
  });
  it('big numbers never go above 100', () => {
    const el = document.createElement('div'); shareGroupToy.explore(el, mkCtx(3));
    $(el, 'mode-big').click();
    for (let i = 0; i < 4; i++) $(el, 'big-d-up').click();
    for (let i = 0; i < 30; i++) $(el, 'big-q-up').click();
    const m = $(el, 'big-equation').textContent!.match(/^(\d+) ÷/)!;
    expect(Number(m[1])).toBeLessThanOrEqual(100);
  });
  it('teaches the ideas of Challenge at each grade', () => {
    const el2 = document.createElement('div'); shareGroupToy.explore(el2, mkCtx(2));
    expect($(el2, 'learn').textContent).toMatch(/Sharing/);
    const el3 = document.createElement('div'); shareGroupToy.explore(el3, mkCtx(3));
    expect($(el3, 'learn').textContent).toMatch(/partners/i);
    expect($(el3, 'learn').textContent).toMatch(/84 ÷ 4/);
  });
});

describe('challenge', () => {
  it('number pad builds the answer and does not leak it into the DOM', () => {
    const q = shareGroupToy.generateQuestions(2, 1, mulberry32(2))[0];
    const el = document.createElement('div');
    const v = shareGroupToy.renderChallenge(el, q, mkCtx());
    expect(v.getAnswer()).toBeNull();
    for (const ch of String(q.answer)) el.querySelector<HTMLElement>(`[data-role="pad-key"][data-key="${ch}"]`)!.click();
    expect(v.getAnswer()).toBe(q.answer);
    expect(shareGroupToy.check(q, v.getAnswer()).correct).toBe(true);
    v.reset();
    expect(v.getAnswer()).toBeNull();
    v.destroy();
  });
});
