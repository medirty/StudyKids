import { describe, it, expect } from 'vitest';
import { clockToy, type ClockQuestion } from '../../../src/toys/math/clock';
import { mulberry32 } from '../../../src/core/rng';
import { digital24, spokenDigital } from '../../../src/toys/math/clock/time';
import type { ToyContext } from '../../../src/core/types';

const gen = (stage: 1 | 2 | 3 | 4, n = 200, seed = 3) => clockToy.generateQuestions(stage, n, mulberry32(seed));
const ctx = (stage: 1 | 2 | 3 | 4): ToyContext => ({
  stage, autoRead: false,
  speech: { speak: async () => {}, stop() {}, available: true }, sfx: { tick() {}, success() {}, tryAgain() {} }, celebrate() {},
});
const read24 = (qs: ClockQuestion[]) => qs.filter((x): x is Extract<ClockQuestion, { kind: 'read24' }> => x.kind === 'read24');

describe('clock stage 2', () => {
  it('shows multiples of 5 in words and digital12 only', () => {
    const qs = gen(2);
    for (const x of qs) { expect(x.kind).toBe('show'); expect(x.target % 5).toBe(0); }
    const formats = new Set(qs.map(x => x.kind === 'show' && x.format));
    expect(formats).toEqual(new Set(['words', 'digital12']));
  });
  it('digital prompt is written and spoken without symbols', () => {
    const d = gen(2).find(x => x.kind === 'show' && x.format === 'digital12')!;
    expect(d.prompt).toMatch(/^Show me \d{1,2}:\d\d$/);
    expect(d.spoken).toBeTruthy();
    expect(d.spoken).not.toMatch(/[:\d]/);
  });
});

describe('clock stage 2 and "to" times', () => {
  it('writes times after half past as digits and never says "to"', () => {
    const late = gen(2).filter(x => x.target % 60 > 30);
    expect(late.length).toBeGreaterThan(0);
    for (const x of late) {
      expect(x.prompt).toMatch(/^Show me \d{1,2}:\d\d$/);
      const wrong = (x.target + 690) % 720;
      const said = [clockToy.check(x, wrong).hint, clockToy.explain(x, wrong).why, clockToy.describeAnswer(x, x.target)].join(' ');
      expect(said).not.toMatch(/\bto (\d|the next)|"to"/i);
    }
  });
});

describe('clock stage 3', () => {
  it('mixes words and digital12 about 7 to 3', () => {
    const qs = gen(3, 10);
    expect(qs.filter(x => x.kind === 'show' && x.format === 'digital12')).toHaveLength(3);
    expect(qs.every(x => x.kind === 'show' && x.format !== 'digital24')).toBe(true);
  });
});

describe('clock stage 4', () => {
  it('mixes digital24 and read24 six to four', () => {
    const qs = gen(4, 10);
    expect(read24(qs)).toHaveLength(4);
    expect(qs.filter(x => x.kind === 'show' && x.format === 'digital24')).toHaveLength(6);
  });
  it('24-hour prompts cover the whole day, many in the afternoon', () => {
    const hours = gen(4, 200).filter(x => x.kind === 'show').map(x => Number(x.prompt.slice(8, 10)));
    expect(Math.max(...hours)).toBeGreaterThanOrEqual(13);
    expect(hours.filter(h => h >= 12).length / hours.length).toBeGreaterThanOrEqual(0.3);
    const tenQs = gen(4, 10, 9).filter(x => x.kind === 'show').map(x => Number(x.prompt.slice(8, 10)));
    expect(tenQs.filter(h => h >= 12).length / tenQs.length).toBeGreaterThanOrEqual(0.3);
  });
  it('digital24 check accepts the hands at the 12-hour spot', () => {
    const q = gen(4, 40).find(x => x.kind === 'show' && x.prompt === 'Show me 16:05') ?? { id: 'q', prompt: 'Show me 16:05', kind: 'show' as const, format: 'digital24' as const, target: 4 * 60 + 5 };
    expect(clockToy.check(q, 4 * 60 + 5).correct).toBe(true);
    expect(spokenDigital(16, 5, true)).toBe('sixteen oh five');
    expect(spokenDigital(16, 0, true)).toBe('sixteen hundred');
    expect(digital24(4, 5)).toBe('04:05');
  });
  it('read24 has 4 distinct options, one right, and the 12-hour-off twin', () => {
    for (const q of read24(gen(4, 200))) {
      expect(new Set(q.options).size).toBe(4);
      const right = q.options.filter(o => clockToy.check(q, o).correct);
      expect(right).toHaveLength(1);
      const h = Number(right[0].slice(0, 2));
      const twin = `${String(h >= 12 ? h - 12 : h + 12).padStart(2, '0')}${right[0].slice(2)}`;
      expect(q.options).toContain(twin);
    }
  });
  it('read24 hint for the twin points at the badge and never shows the answer', () => {
    const q = read24(gen(4, 50))[0];
    const right = q.options.find(o => clockToy.check(q, o).correct)!;
    const h = Number(right.slice(0, 2));
    const twin = `${String(h >= 12 ? h - 12 : h + 12).padStart(2, '0')}${right.slice(2)}`;
    const r = clockToy.check(q, twin);
    expect(r.correct).toBe(false);
    expect(r.hint).toContain('badge');
    expect(r.hint).not.toContain(right);
    expect(clockToy.explain(q, twin).how).toContain(right);
  });
  it('every kind renders, checks, explains and demonstrates alone', async () => {
    for (const q of [...read24(gen(4, 5)), ...gen(4, 12).filter(x => x.kind === 'show')]) {
      const el = document.createElement('div');
      document.body.append(el);
      const view = clockToy.renderChallenge(el, q, ctx(4));
      expect(() => clockToy.check(q, view.getAnswer())).not.toThrow();
      expect(clockToy.explain(q, view.getAnswer()).how.length).toBeGreaterThan(0);
      expect(clockToy.describeAnswer(q, view.getAnswer())).toBeTruthy();
      view.reset();
      view.destroy();
      el.remove();
    }
  });
  it('explore at stage 4 has the morning/afternoon toggle and a 24-hour readout', () => {
    const el = document.createElement('div');
    document.body.append(el);
    const v = clockToy.explore(el, ctx(4));
    const toggle = el.querySelector<HTMLElement>('[data-role="ampm"]')!;
    expect(el.querySelector('[data-role="digital24"]')!.textContent).toBe('03:15');
    toggle.click();
    expect(el.querySelector('[data-role="digital24"]')!.textContent).toBe('15:15');
    v.destroy();
  });
});
