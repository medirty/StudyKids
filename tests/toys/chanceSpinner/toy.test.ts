import { describe, it, expect, vi } from 'vitest';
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
    expect(new Set(gen(2).map(x => x.kind))).toEqual(new Set(['regular', 'outcomes', 'count', 'most', 'diff']));
    expect(new Set(gen(3).map(x => x.kind))).toEqual(new Set(['chance', 'die', 'make', 'least', 'total']));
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
    for (const q of gen(2).filter(y => y.kind === 'count')) {
      const colour = q.prompt.match(/every (\w+) ball/)![1];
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

  it('the scene never marks the answer', () => {
    for (const stage of [2, 3] as Stage[]) for (const q of gen(stage, 80)) {
      const el = document.createElement('div');
      const v = chanceSpinnerToy.renderChallenge(el, q, mkCtx(stage));
      expect(el.innerHTML).not.toMatch(/data-answer|data-target|data-correct/);
      // Only the paint pot in hand may start pressed.
      expect([...el.querySelectorAll('[aria-pressed="true"]')].every(e => e.getAttribute('aria-label')!.endsWith(' paint'))).toBe(true);
      v.destroy();
    }
  });
});

describe('check and explain', () => {
  const q = gen(3).find(x => x.kind === 'die')!;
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

describe('make a wheel', () => {
  it('any painted wheel that behaves as asked is right', () => {
    for (const q of gen(3).filter(y => y.kind === 'make')) {
      if (q.view.type !== 'make') throw new Error('no wheel');
      expect(chanceSpinnerToy.check(q, q.target).correct, q.prompt).toBe(true);
      expect(chanceSpinnerToy.check(q, q.view.start.join(' ')).correct, q.prompt).toBe(false);
    }
  });
});

const tapOn = (el: HTMLElement, label: string) => (el.querySelector(`[aria-label="${label}"]`) as HTMLElement).dispatchEvent(new Event('click'));
const said = (el: HTMLElement) => el.querySelector('[data-role="scene-say"]')!.textContent;

describe('challenge view', () => {
  it('starts with nothing chosen, and no buttons under the scene', () => {
    for (const stage of [2, 3] as Stage[]) for (const q of gen(stage, 80)) {
      const el = document.createElement('div');
      const v = chanceSpinnerToy.renderChallenge(el, q, mkCtx(stage));
      expect(all(el, 'scene')).toHaveLength(1);
      expect(el.querySelectorAll('button')).toHaveLength(0);
      expect(v.getAnswer()).toBeNull();
      v.destroy();
    }
  });
  it('tapping every ball of the colour gives the count, and reset clears it', () => {
    const q = gen(2).find(x => x.kind === 'count')!;
    const el = document.createElement('div');
    const v = chanceSpinnerToy.renderChallenge(el, q, mkCtx(2));
    const colour = q.prompt.match(/every (\w+) ball/)![1];
    spinsOf(q).forEach((c, i) => { if (c === colour) tapOn(el, `${c} ball ${i + 1}`); });
    expect(v.getAnswer()).toBe(q.target);
    v.reset();
    expect(v.getAnswer()).toBeNull();
    v.destroy();
  });
  it('Show me draws the scene for every kind of question', () => {
    for (const stage of [2, 3] as Stage[]) for (const q of gen(stage, 80)) {
      const el = document.createElement('div');
      void chanceSpinnerToy.demonstrate!(el, q, mkCtx(stage));
      expect(all(el, 'scene'), q.kind).toHaveLength(1);
    }
  });
});

describe('Explore', () => {
  const open = (stage: Stage) => { const el = document.createElement('div'); const v = chanceSpinnerToy.explore(el, mkCtx(stage)); return { el, v }; };

  it('has its own topics at each grade', () => {
    const names = ([2, 3] as Stage[]).map(g => { const { el, v } = open(g); const n = all(el, 'scene-topic').map(b => b.textContent); v.destroy(); return n; });
    expect(names).toEqual([['Paint the wheel', 'Drum or bag'], ['Will or might', 'Roll the die', 'Spin and count']]);
  });

  it('grade 2: painting a part changes what can happen', () => {
    const { el, v } = open(2);
    tapOn(el, 'Paint part 1');
    expect(said(el)).toContain('It can land on Red or Blue.');
    expect(said(el)).toContain('It cannot land on Green or Yellow.');
    v.destroy();
  });

  it('grade 3: the slider moves between will not, might and will', () => {
    const { el, v } = open(3);
    const slider = el.querySelector<HTMLInputElement>('input[type="range"]')!;
    const set = (n: string) => { slider.value = n; slider.dispatchEvent(new Event('input')); return said(el); };
    expect(set('0')).toContain('will not land on red');
    expect(set('2')).toContain('might land on red');
    expect(set('4')).toContain('will land on red');
    v.destroy();
  });

  it('grade 3: rolling the die says what might come up', async () => {
    const { el, v } = open(3);
    all(el, 'scene-topic')[1].click();
    tapOn(el, 'Roll the die');
    await vi.waitFor(() => expect(said(el)).toContain('You will not roll 7'), { timeout: 3000 });
    v.destroy();
  });
});
