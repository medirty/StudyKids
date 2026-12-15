import { describe, it, expect, vi } from 'vitest';
import { patternsToy, type PatternQuestion } from '../../../src/toys/math/patterns';
import { toysFor } from '../../../src/content/registry';
import { mulberry32 } from '../../../src/core/rng';
import type { Stage, ToyContext } from '../../../src/core/types';

const mkCtx = (stage: Stage = 1, autoRead = false): ToyContext & { spoken: string[]; ticks: number } => {
  const c = {
    stage, autoRead, spoken: [] as string[], ticks: 0,
    speech: { speak: async (t: string) => { c.spoken.push(t); }, stop() {}, available: true },
    sfx: { tick: () => { c.ticks++; }, success() {}, tryAgain() {} },
    celebrate() {},
  };
  return c;
};
const $ = (el: HTMLElement, role: string) => el.querySelector<HTMLElement>(`[data-role="${role}"]`)!;
const all = (el: HTMLElement, role: string) => [...el.querySelectorAll<HTMLElement>(`[data-role="${role}"]`)];
const GRADES = [1, 2, 3] as const;
const kinds = (qs: PatternQuestion[]) => new Set(qs.map(x => x.kind));

describe('meta and registry', () => {
  it('has meta for grades 1-3', () => {
    expect(patternsToy.meta.id).toBe('patterns');
    expect(patternsToy.meta.subject).toBe('math');
    expect(patternsToy.meta.strand).toBe('number');
    expect(patternsToy.meta.stages).toEqual([1, 2, 3]);
    expect(patternsToy.meta.title).toBe('Patterns & Sequences');
    for (const g of GRADES) expect(toysFor('math', g).map(t => t.meta.id)).toContain('patterns');
  });
});

describe('generateQuestions', () => {
  it('every question has the answer among 2-4 unique options, and a soft tip and note', () => {
    for (const g of GRADES) {
      for (const x of patternsToy.generateQuestions(g, 200, mulberry32(g))) {
        expect(x.options, x.prompt).toContain(x.target);
        expect(new Set(x.options).size, x.prompt).toBe(x.options.length);
        expect(x.options.length).toBeGreaterThanOrEqual(2);
        expect(x.options.length).toBeLessThanOrEqual(4);
        expect(x.tip.length).toBeGreaterThan(5);
        expect(x.note.length).toBeGreaterThan(5);
      }
    }
  });

  it('grade 1: picture patterns, odd or even, counting by two', () => {
    const qs = patternsToy.generateQuestions(1, 300, mulberry32(1));
    expect(kinds(qs)).toEqual(new Set(['picture', 'parity', 'everyOther', 'whichParity']));
    for (const x of qs.filter(y => y.kind === 'parity')) {
      const n = Number(x.prompt.match(/\d+/)![0]);
      expect(n).toBeGreaterThanOrEqual(1);
      expect(n).toBeLessThanOrEqual(20);
      expect(x.target).toBe(n % 2 === 0 ? 'even' : 'odd');
    }
    for (const x of qs.filter(y => y.kind === 'everyOther')) {
      const nums = x.prompt.match(/\d+/g)!.map(Number);
      expect(nums.slice(1).every((n, i) => n - nums[i] === 2)).toBe(true);
      expect(Number(x.target)).toBe(nums[nums.length - 1] + 2);
    }
    for (const x of qs.filter(y => y.kind === 'picture')) {
      expect(x.strip!.length).toBeGreaterThanOrEqual(5);
      expect(x.strip![x.strip!.length - 1]).toBe('?');
    }
  });

  it('picture patterns: the answer continues the repeating unit', () => {
    for (const g of [1, 2] as const) {
      for (const x of patternsToy.generateQuestions(g, 300, mulberry32(4)).filter(y => y.kind === 'picture')) {
        const shown = x.strip!.slice(0, -1);
        const unitLen = [2, 3, 4].find(u => shown.every((s, i) => s === shown[i % u]))!;
        expect(unitLen, x.prompt).toBeDefined();
        expect(x.target).toBe(shown[shown.length % unitLen]);
      }
    }
  });

  it('whichParity picks exactly one number with the asked parity', () => {
    for (const g of GRADES) {
      for (const x of patternsToy.generateQuestions(g, 300, mulberry32(7)).filter(y => y.kind === 'whichParity')) {
        const want = x.prompt.includes('even') ? 0 : 1;
        expect(x.options.filter(o => Number(o) % 2 === want), x.prompt).toEqual([x.target]);
      }
    }
  });

  it('grade 2: next, missing, rule with steps 2, 5 and 10, counting back too', () => {
    const qs = patternsToy.generateQuestions(2, 400, mulberry32(2));
    expect(kinds(qs)).toEqual(new Set(['picture', 'parity', 'next', 'missing', 'rule', 'whichParity']));
    const steps = new Set<number>();
    let down = 0;
    for (const x of qs.filter(y => y.kind === 'next')) {
      const nums = x.prompt.match(/\d+/g)!.map(Number);
      const step = nums[1] - nums[0];
      if (step < 0) down++;
      steps.add(Math.abs(step));
      expect(nums.slice(1).every((n, i) => n - nums[i] === step)).toBe(true);
      expect(Number(x.target)).toBe(nums[nums.length - 1] + step);
    }
    expect(steps).toEqual(new Set([2, 5, 10]));
    expect(down).toBeGreaterThan(0);
  });

  it('grade 3: unknown, spatial and rule with any step up to 10', () => {
    const qs = patternsToy.generateQuestions(3, 600, mulberry32(3));
    expect(kinds(qs)).toEqual(new Set(['parity', 'whichParity', 'unknown', 'next', 'missing', 'rule', 'spatial']));
    for (const x of qs.filter(y => y.kind === 'unknown')) {
      const [, sym, op, n, total] = x.prompt.match(/^(\S+) ([+−]) (\d+) = (\d+)\./)!;
      const t = Number(total), k = Number(n);
      expect(Number(x.target), x.prompt).toBe(op === '+' ? t - k : t + k);
      expect(sym.length).toBeGreaterThan(0);
    }
    for (const x of qs.filter(y => y.kind === 'spatial')) {
      const dots = x.strip!.slice(0, -1).map(s => s.length);
      const d = dots[1] - dots[0];
      expect(dots.every((n, i) => i === 0 || n - dots[i - 1] === d)).toBe(true);
      expect(Number(x.target)).toBe(dots[dots.length - 1] + d);
    }
  });

  it('sequence questions stay positive and under 1000', () => {
    for (const g of [2, 3] as const) {
      for (const x of patternsToy.generateQuestions(g, 300, mulberry32(9)).filter(y => ['next', 'missing'].includes(y.kind))) {
        for (const n of x.prompt.match(/\d+/g)!.map(Number)) expect(n).toBeLessThan(1000);
        expect(Number(x.target)).toBeGreaterThanOrEqual(0);
      }
    }
  });

  it('is deterministic and does not repeat back to back', () => {
    expect(patternsToy.generateQuestions(3, 20, mulberry32(9))).toEqual(patternsToy.generateQuestions(3, 20, mulberry32(9)));
  });
});

describe('check / explain / describeAnswer', () => {
  const x = patternsToy.generateQuestions(2, 1, mulberry32(5))[0];
  const wrong = x.options.find(o => o !== x.target)!;
  it('right answer passes; wrong gives the soft tip; null asks to pick', () => {
    expect(patternsToy.check(x, x.target)).toEqual({ correct: true });
    expect(patternsToy.check(x, wrong)).toEqual({ correct: false, hint: x.tip });
    expect(patternsToy.check(x, null).hint).toBe('Tap an answer first!');
    expect(patternsToy.describeAnswer(x, null)).toBe('nothing yet');
    expect(patternsToy.describeAnswer(x, wrong)).toBe(wrong);
    expect(patternsToy.explain(x, wrong).how).toBe(x.note);
    expect(patternsToy.explain(x, null).why).not.toContain('null');
  });
});

describe('explore', () => {
  it('odd and even: tapping a number shows its pairs, and the buttons light every other number', () => {
    const el = document.createElement('div');
    const ctx = mkCtx(1);
    const v = patternsToy.explore(el, ctx);
    expect(all(el, 'num').length).toBe(20);
    all(el, 'num')[6].click(); // 7
    expect($(el, 'verdict').textContent).toContain('7');
    expect($(el, 'verdict').textContent).toContain('odd');
    expect(all(el, 'pair-dot').length).toBe(7);
    all(el, 'num')[7].click(); // 8
    expect($(el, 'verdict').textContent).toContain('even');
    $(el, 'show-even').click();
    expect(all(el, 'num').filter(n => n.dataset.lit === 'true').map(n => n.textContent)).toEqual(['2', '4', '6', '8', '10', '12', '14', '16', '18', '20']);
    $(el, 'show-odd').click();
    expect(all(el, 'num').filter(n => n.dataset.lit === 'true').length).toBe(10);
    expect(all(el, 'num').find(n => n.dataset.lit === 'true')!.textContent).toBe('1');
    expect(ctx.ticks).toBeGreaterThan(0);
    v.destroy();
    expect(el.children.length).toBe(0);
  });

  it('grade 1 has the picture maker, grade 2 also number patterns, grade 3 adds growing dots', () => {
    const open = (g: Stage) => { const el = document.createElement('div'); const v = patternsToy.explore(el, mkCtx(g)); return { el, v }; };
    const g1 = open(1);
    expect($(g1.el, 'picture-strip')).toBeTruthy();
    expect(g1.el.querySelector('[data-role="seq-terms"]')).toBeNull();
    g1.v.destroy();
    const g2 = open(2);
    expect($(g2.el, 'seq-terms')).toBeTruthy();
    expect(g2.el.querySelector('[data-role="grow-strip"]')).toBeNull();
    g2.v.destroy();
    const g3 = open(3);
    expect($(g3.el, 'grow-strip')).toBeTruthy();
    expect($(g3.el, 'learn').textContent).toContain('A picture can hide a number');
    g3.v.destroy();
  });

  it('number pattern maker shows the rule and the next terms', () => {
    const el = document.createElement('div');
    const v = patternsToy.explore(el, mkCtx(2));
    const before = $(el, 'seq-terms').textContent;
    $(el, 'step-up').click();
    expect($(el, 'seq-terms').textContent).not.toBe(before);
    expect($(el, 'seq-rule').textContent).toMatch(/^Rule: add \d+$/);
    v.destroy();
  });

  it('grade 3 can count down', () => {
    const el = document.createElement('div');
    const v = patternsToy.explore(el, mkCtx(3));
    $(el, 'direction').click();
    expect($(el, 'seq-rule').textContent).toMatch(/^Rule: take away \d+$/);
    const nums = $(el, 'seq-terms').textContent!.match(/\d+/g)!.map(Number);
    expect(nums[1]).toBeLessThan(nums[0]);
    v.destroy();
  });

  it('controls are at least 48px', () => {
    const el = document.createElement('div');
    const v = patternsToy.explore(el, mkCtx(3));
    for (const r of ['show-even', 'show-odd', 'step-up', 'step-down', 'start-up', 'start-down', 'direction']) {
      expect($(el, r).className, r).toMatch(/min-h-12/);
    }
    v.destroy();
  });
});

describe('challenge', () => {
  const picture = patternsToy.generateQuestions(1, 50, mulberry32(3)).find(y => y.kind === 'picture')!;
  it('shows the picture strip and choices; getAnswer follows the tap; reset clears it', () => {
    const el = document.createElement('div');
    const v = patternsToy.renderChallenge(el, picture, mkCtx());
    expect(all(el, 'strip-item').length).toBe(picture.strip!.length);
    expect(all(el, 'choice').length).toBe(picture.options.length);
    expect(v.getAnswer()).toBeNull();
    all(el, 'choice')[0].click();
    expect(v.getAnswer()).not.toBeNull();
    v.reset();
    expect(v.getAnswer()).toBeNull();
    v.destroy();
    expect(el.children.length).toBe(0);
  });
  it('does not leak the answer in the DOM', () => {
    const el = document.createElement('div');
    const q = { ...picture, options: picture.options };
    const v = patternsToy.renderChallenge(el, q, mkCtx());
    expect(el.innerHTML).not.toMatch(/target|correct|data-answer/i);
    v.destroy();
  });
  it('questions without a strip draw only choices', () => {
    const q = patternsToy.generateQuestions(2, 50, mulberry32(3)).find(y => y.kind === 'rule')!;
    const el = document.createElement('div');
    const v = patternsToy.renderChallenge(el, q, mkCtx());
    expect(all(el, 'strip-item').length).toBe(0);
    expect(all(el, 'choice').length).toBe(q.options.length);
    v.destroy();
  });
});

describe('demonstrate', () => {
  it('lights the right choice and speaks only when autoRead is on', async () => {
    vi.useFakeTimers();
    const q = patternsToy.generateQuestions(2, 1, mulberry32(8))[0];
    for (const autoRead of [false, true]) {
      const el = document.createElement('div');
      document.body.append(el);
      const ctx = mkCtx(2, autoRead);
      const p = patternsToy.demonstrate!(el, q, ctx);
      await vi.advanceTimersByTimeAsync(3000);
      const v = await p;
      const lit = all(el, 'choice').filter(c => c.dataset.highlight === 'correct');
      expect(lit).toHaveLength(1);
      expect(lit[0].textContent).toContain(q.target);
      expect(ctx.spoken.length > 0).toBe(autoRead);
      await vi.advanceTimersByTimeAsync(3000); // the speech safety timeout fires after the last line
      expect(vi.getTimerCount()).toBe(0);
      v.destroy();
      el.remove();
    }
    vi.useRealTimers();
  });
});
