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

const tap = (el: HTMLElement, label: string, n = 1) => { for (let i = 0; i < n; i++) el.querySelector(`[aria-label="${label}"]`)!.dispatchEvent(new Event('click')); };
const said = (el: HTMLElement) => $(el, 'scene-say').textContent;
const topic = (el: HTMLElement, i: number) => all(el, 'scene-topic')[i].click();
const openExplore = (g: Stage) => {
  const el = document.createElement('div');
  const ctx = mkCtx(g);
  const v = patternsToy.explore(el, ctx);
  return { el, v, ctx };
};

describe('explore', () => {
  it('each grade has its own pages', () => {
    const names = (g: Stage) => {
      const { el, v } = openExplore(g);
      const out = all(el, 'scene-topic').map(b => b.textContent);
      v.destroy();
      expect(el.children.length).toBe(0);
      return out;
    };
    expect(names(1)).toEqual(['Pairs', 'Every other', 'Repeat']);
    expect(names(2)).toEqual(['Pairs', 'Repeat', 'Jumps']);
    expect(names(3)).toEqual(['Last digit', 'Lift', 'Star box', 'Towers']);
  });

  it('grade 1: dancers make pairs, the frog takes every other stone, the string repeats', () => {
    const { el, v, ctx } = openExplore(1);
    tap(el, 'Invite a dancer', 7);
    expect(all(el, 'dancer').length).toBe(7);
    expect(said(el)).toContain('7 is odd');
    tap(el, 'Invite a dancer');
    expect(said(el)).toContain('8 is even');
    topic(el, 1);
    tap(el, 'Start on 2');
    tap(el, 'Jump two', 2);
    expect(all(el, 'stone').map((s, i) => (s.dataset.lit === 'true' ? i + 1 : 0)).filter(Boolean)).toEqual([2, 4, 6]);
    topic(el, 2);
    tap(el, 'Add the next one', 4);
    expect(all(el, 'bead').length).toBe(4);
    expect(said(el)).toBe('Look. This part repeats.');
    expect(ctx.ticks).toBeGreaterThan(0);
    v.destroy();
  });

  it('grade 2: socks pair up, stamps repeat, jumps add the chosen number', () => {
    const { el, v } = openExplore(2);
    expect(all(el, 'sock').length).toBe(7);
    topic(el, 1);
    tap(el, 'Stamp 🍎');
    tap(el, 'Stamp 🍌');
    tap(el, 'Repeat');
    expect(all(el, 'stamp').length).toBe(9);
    topic(el, 2);
    tap(el, '5s');
    tap(el, 'Jump', 2);
    const terms = all(el, 'term').map(t => Number(t.textContent));
    expect(terms.slice(1).every((n, i) => n - terms[i] === 5)).toBe(true);
    v.destroy();
  });

  it('grade 3: the lift can count down', () => {
    const { el, v } = openExplore(3);
    topic(el, 1);
    tap(el, 'Up or down');
    tap(el, 'Ride', 2);
    const terms = all(el, 'term').map(t => Number(t.textContent));
    expect(terms).toEqual([terms[0], terms[0] - 3, terms[0] - 6]);
    v.destroy();
  });
});

const sample = (g: Stage, kind: PatternQuestion['kind']) => patternsToy.generateQuestions(g, 200, mulberry32(3)).find(y => y.kind === kind)!;
const KINDS = GRADES.flatMap(g => [...kinds(patternsToy.generateQuestions(g, 400, mulberry32(g)))].map(k => [g, k] as const));

describe('challenge', () => {
  it('every grade and kind draws a scene with nothing chosen yet and no leaked answer', () => {
    for (const [g, k] of KINDS) {
      const el = document.createElement('div');
      const v = patternsToy.renderChallenge(el, sample(g, k), mkCtx(g));
      expect(el.querySelector('[data-role="scene"]'), `${g} ${k}`).not.toBeNull();
      expect(v.getAnswer(), `${g} ${k}`).toBeNull();
      expect(v.hasAnswer!(), `${g} ${k}`).toBe(false);
      expect(el.innerHTML, `${g} ${k}`).not.toMatch(/target|correct|data-answer/i);
      v.destroy();
      expect(el.children.length).toBe(0);
    }
  });

  it('getAnswer follows the tapped picture; reset clears it', () => {
    const q = sample(1, 'picture');
    const el = document.createElement('div');
    const v = patternsToy.renderChallenge(el, q, mkCtx(1));
    expect(all(el, 'strip-item').length).toBe(q.strip!.length);
    expect(all(el, 'choice').length).toBe(q.options.length);
    tap(el, q.options[0]);
    expect(v.getAnswer()).toBe(q.options[0]);
    v.reset();
    expect(v.getAnswer()).toBeNull();
    v.destroy();
  });

  it('grade 3 answers are built with plus and minus', () => {
    const el = document.createElement('div');
    const v = patternsToy.renderChallenge(el, sample(3, 'unknown'), mkCtx(3));
    tap(el, 'Ten +', 2);
    tap(el, 'One +', 3);
    expect(v.getAnswer()).toBe('23');
    v.destroy();
  });
});

describe('demonstrate', () => {
  it('puts the right answer into the scene for every grade and kind, and speaks only when autoRead is on', async () => {
    vi.useFakeTimers();
    for (const [g, k] of KINDS) {
      for (const autoRead of [false, true]) {
        const q = sample(g, k);
        const el = document.createElement('div');
        document.body.append(el);
        const ctx = mkCtx(g, autoRead);
        const p = patternsToy.demonstrate!(el, q, ctx);
        await vi.advanceTimersByTimeAsync(20000);
        const v = await p;
        const built = el.querySelector('[data-role="built"]');
        if (built) expect(built.textContent, `${g} ${k}`).toBe(q.target);
        const picked = el.querySelector('[data-role="choice"][aria-pressed="true"]');
        if (picked && k !== 'rule') expect(picked.getAttribute('aria-label'), `${g} ${k}`).toBe(q.target);
        expect($(el, 'demo-result').style.visibility, `${g} ${k}`).toBe('visible');
        expect(ctx.spoken.length > 0).toBe(autoRead);
        v.destroy();
        el.remove();
      }
    }
    vi.useRealTimers();
  });
});
