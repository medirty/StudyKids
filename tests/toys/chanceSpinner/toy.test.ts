import { describe, it, expect, vi, afterEach } from 'vitest';
import { chanceSpinnerToy } from '../../../src/toys/math/chanceSpinner';
import { chanceWord, isRegular, type ChanceQuestion } from '../../../src/packs/math/chanceSpinner';
import { toysFor } from '../../../src/content/registry';
import { mulberry32 } from '../../../src/core/rng';
import type { Stage, ToyContext } from '../../../src/core/types';

const mkCtx = (stage: Stage): ToyContext => ({
  stage, autoRead: false,
  speech: { speak: async () => {}, stop() {}, available: true },
  sfx: { tick() {}, success() {}, tryAgain() {} },
  celebrate() {},
});
const gen = (stage: Stage, n = 300, seed = 5) => chanceSpinnerToy.generateQuestions(stage, n, mulberry32(seed));
const $ = (el: HTMLElement, role: string) => el.querySelector<HTMLElement>(`[data-role="${role}"]`)!;
const all = (el: HTMLElement, role: string) => [...el.querySelectorAll<HTMLElement>(`[data-role="${role}"]`)];
const spinsOf = (q: ChanceQuestion) => { if (q.view.type !== 'spins') throw new Error('no spins'); return q.view.results; };

describe('meta and registry', () => {
  it('is a statistics toy for grades 2 and 3 only', () => {
    expect(chanceSpinnerToy.meta.stages).toEqual([2, 3]);
    expect(chanceSpinnerToy.meta.strand).toBe('statistics');
    for (const g of [2, 3] as Stage[]) expect(toysFor('math', g).map(t => t.meta.id)).toContain('chanceSpinner');
    expect(toysFor('math', 1).map(t => t.meta.id)).not.toContain('chanceSpinner');
  });
});

describe('generateQuestions', () => {
  it.each([2, 3] as Stage[])('grade %i: answer is among unique options, with a soft tip and note', stage => {
    for (const x of gen(stage)) {
      expect(x.options, x.prompt).toContain(x.target);
      expect(new Set(x.options).size).toBe(x.options.length);
      expect(x.options.length).toBeGreaterThanOrEqual(2);
      expect(x.options.length).toBeLessThanOrEqual(4);
      expect(x.tip.length).toBeGreaterThan(5);
      expect(x.note.length).toBeGreaterThan(5);
    }
  });

  it('each grade asks its own kinds of question', () => {
    expect(new Set(gen(2).map(x => x.kind))).toEqual(new Set(['regular', 'can', 'outcomes', 'most', 'count', 'diff']));
    expect(new Set(gen(3).map(x => x.kind))).toEqual(new Set(['chance', 'die', 'most', 'least', 'count', 'diff', 'total']));
  });

  it('grade 2 spinners have exactly two colours', () => {
    for (const x of gen(2).filter(y => y.view.type === 'spinner')) {
      if (x.view.type === 'spinner') expect(new Set(x.view.sectors).size).toBe(2);
    }
  });

  it('"regular" rows really repeat and "random" rows really do not', () => {
    for (const x of gen(2).filter(y => y.kind === 'regular')) {
      if (x.view.type !== 'sequence') throw new Error('no row');
      expect(isRegular(x.view.items), x.view.items.join('')).toBe(x.target === 'Regular');
    }
  });

  it('will / will not / might matches the wheel', () => {
    const qs = gen(3).filter(y => y.kind === 'chance');
    expect(new Set(qs.map(q => q.target))).toEqual(new Set(['will', 'will not', 'might']));
    for (const q of qs) {
      if (q.view.type !== 'spinner') throw new Error('no wheel');
      const colour = q.prompt.match(/land on (\w+)\./)![1] as never;
      expect(chanceWord(q.view.sectors, colour), q.prompt).toBe(q.target);
    }
  });

  it('counting questions agree with the spins that are shown', () => {
    for (const q of gen(3).filter(y => y.kind === 'count')) {
      const colour = q.prompt.match(/did (\w+) come up/)![1];
      expect(spinsOf(q).filter(c => c === colour).length, q.prompt).toBe(Number(q.target));
    }
    for (const q of gen(2).filter(y => y.kind === 'most')) {
      const r = spinsOf(q);
      const n = (c: string) => r.filter(x => x === c).length;
      expect(Math.max(...q.options.map(n)), q.prompt).toBe(n(q.target));
      expect(q.options.filter(o => n(o) === n(q.target))).toHaveLength(1);
    }
    for (const q of gen(3).filter(y => y.kind === 'total')) {
      if (q.view.type !== 'tally') throw new Error('no tally');
      expect(q.view.counts.reduce((s, c) => s + c.n, 0)).toBe(Number(q.target));
    }
  });

  it('the picture never shows the answer in text or data attributes', () => {
    for (const stage of [2, 3] as Stage[]) {
      for (const q of gen(stage, 40)) {
        const el = document.createElement('div');
        const v = chanceSpinnerToy.renderChallenge(el, q, mkCtx(stage));
        const pic = $(el, 'chance-picture');
        expect(pic.innerHTML).not.toMatch(/data-answer|data-target|data-correct/);
        expect(pic.textContent ?? '').not.toContain('Regular');
        expect(pic.textContent ?? '').not.toContain('Random');
        v.destroy();
      }
    }
  });
});

describe('check and explain', () => {
  const q = gen(3, 1)[0];
  it('accepts the right answer, hints softly on a wrong one, asks for an answer when there is none', () => {
    expect(chanceSpinnerToy.check(q, q.target).correct).toBe(true);
    const wrong = q.options.find(o => o !== q.target)!;
    const r = chanceSpinnerToy.check(q, wrong);
    expect(r.correct).toBe(false);
    expect(r.hint).toBe(q.tip);
    expect(chanceSpinnerToy.check(q, null).hint).toMatch(/Tap an answer/);
    expect(chanceSpinnerToy.explain(q, wrong).how).toBe(q.note);
  });
});

describe('challenge view', () => {
  it('picks an answer and resets', () => {
    const q = gen(2, 1)[0];
    const el = document.createElement('div');
    const v = chanceSpinnerToy.renderChallenge(el, q, mkCtx(2));
    expect(v.getAnswer()).toBeNull();
    el.querySelector<HTMLButtonElement>('button')!.click();
    expect(v.getAnswer()).not.toBeNull();
    v.reset();
    expect(v.getAnswer()).toBeNull();
    v.destroy();
  });
});

describe('Explore', () => {
  afterEach(() => { vi.restoreAllMocks(); });
  const open = (stage: Stage) => { const el = document.createElement('div'); const v = chanceSpinnerToy.explore(el, mkCtx(stage)); return { el, v }; };

  it('grade 2: spin adds results and the words match the Challenge', () => {
    const { el, v } = open(2);
    expect($(el, 'spinner-verdict').textContent).toContain('It cannot land on');
    const rnd = vi.spyOn(Math, 'random');
    [0, 0, 0, 0, 0, 0, 0, 0.3, 0.3, 0.3].forEach(x => rnd.mockReturnValueOnce(x)); // 7 Red, 3 Blue
    $(el, 'spin-ten').click();
    expect(all(el, 'spins-picture')[0].children).toHaveLength(10);
    expect($(el, 'spin-verdict').textContent).toBe('Red 7, Blue 3. Red came up the most. Red came up 4 more than Blue.');
    $(el, 'spin-clear').click();
    expect($(el, 'spin-verdict').textContent).toContain('Tap Spin');
    v.destroy();
  });

  it('grade 2: regular or random card gives soft answers', () => {
    const { el, v } = open(2);
    $(el, 'pattern-random').click(); // the first row is regular
    expect($(el, 'pattern-verdict').textContent).toContain('Look again');
    $(el, 'pattern-regular').click();
    expect($(el, 'pattern-verdict').textContent).toContain('regular');
    $(el, 'pattern-next').click();
    $(el, 'pattern-regular').click(); // the second row is random
    expect($(el, 'pattern-verdict').textContent).toContain('Look again');
    expect($(el, 'pattern-verdict').textContent).not.toMatch(/wrong/i);
    v.destroy();
  });

  it('grade 3 differs from grade 2: will, will not, might, a die, and totals', () => {
    const g2 = open(2), g3 = open(3);
    expect($(g3.el, 'spinner-verdict').textContent).toContain('might land on Red');
    $(g3.el, 'spinner-2').click(); // blue and green
    expect($(g3.el, 'spinner-verdict').textContent).toContain('It will not land on Red.');
    $(g3.el, 'spinner-1').click(); // all red
    expect($(g3.el, 'spinner-verdict').textContent).toContain('It will land on Red.');
    expect($(g3.el, 'spinner-verdict').textContent).toContain('It will not land on Blue.');
    $(g3.el, 'spin-ten').click();
    expect($(g3.el, 'spin-verdict').textContent).toContain('= 10 spins altogether');
    expect(all(g3.el, 'die-roll')).toHaveLength(1);
    expect(all(g2.el, 'die-roll')).toHaveLength(0);
    expect(all(g3.el, 'pattern-regular')).toHaveLength(0);
    expect($(g3.el, 'learn').textContent).toContain('Might');
    expect($(g2.el, 'learn').textContent).toContain('regular');
    g2.v.destroy(); g3.v.destroy();
  });

  it('grade 3 die card says will, will not and might', () => {
    const { el, v } = open(3);
    const facts = $(el, 'die-facts').textContent ?? '';
    for (const w of ['will roll', 'will not roll', 'might roll', 'even number']) expect(facts).toContain(w);
    $(el, 'die-roll').click();
    expect($(el, 'die-verdict').textContent).toContain('You rolled');
    v.destroy();
  });
});
