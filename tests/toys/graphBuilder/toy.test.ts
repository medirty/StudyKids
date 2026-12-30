import { describe, it, expect } from 'vitest';
import { graphBuilderToy } from '../../../src/toys/math/graphBuilder';
import { PET_NAMES, TWO_WAY, ZONES, boxName, type GraphQuestion } from '../../../src/packs/math/graphBuilder';
import { toysFor } from '../../../src/content/registry';
import { mulberry32 } from '../../../src/core/rng';
import type { Stage, ToyContext } from '../../../src/core/types';

const mkCtx = (stage: Stage): ToyContext => ({
  stage, autoRead: false,
  speech: { speak: async () => {}, stop() {}, available: true },
  sfx: { tick() {}, success() {}, tryAgain() {} },
  celebrate() {},
});
const gen = (stage: Stage, n = 300, seed = 5) => graphBuilderToy.generateQuestions(stage, n, mulberry32(seed));
const all = (el: HTMLElement, sel: string) => [...el.querySelectorAll<HTMLElement>(sel)];
const tapAll = (el: HTMLElement, label: string) => (el.querySelector(`[aria-label="${label}"]`) as HTMLElement).dispatchEvent(new Event('click'));
const said = (el: HTMLElement) => el.querySelector('[data-role="scene-say"]')!.textContent;

describe('meta and registry', () => {
  it('is a statistics toy for grades 1 to 3', () => {
    expect(graphBuilderToy.meta.stages).toEqual([1, 2, 3]);
    expect(graphBuilderToy.meta.strand).toBe('statistics');
    for (const g of [1, 2, 3] as Stage[]) expect(toysFor('math', g).map(t => t.meta.id)).toContain('graphBuilder');
  });
});

describe('generateQuestions', () => {
  it.each([1, 2, 3] as Stage[])('grade %i: answer is among unique options, with a soft tip and note', stage => {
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
    expect(new Set(gen(1).map(x => x.kind))).toEqual(new Set(['tallest', 'build']));
    expect(new Set(gen(2).map(x => x.kind))).toEqual(new Set(['more', 'same', 'total', 'table', 'sort']));
    expect(new Set(gen(3).map(x => x.kind))).toEqual(new Set(['sky', 'who', 'tally']));
  });

  it('every answer agrees with the data', () => {
    for (const stage of [1, 2, 3] as Stage[]) for (const x of gen(stage, 400)) {
      const v = x.view;
      if (v.type === 'towers') expect(v.counts[PET_NAMES.indexOf(x.target)]).toBe(x.prompt.includes('MOST') ? Math.max(...v.counts) : Math.min(...v.counts));
      if (x.kind === 'build' || x.kind === 'table') expect(x.target).toBe((v as { counts: number[] }).counts.join(' '));
      if (v.type === 'rows' && x.kind === 'more') expect(Number(x.target)).toBe(v.counts[v.a] - v.counts[v.b]);
      if (v.type === 'rows' && x.kind === 'same') {
        expect(v.counts[PET_NAMES.indexOf(x.target)]).toBe(v.counts[v.a]);
        expect(PET_NAMES.indexOf(x.target)).not.toBe(v.a);
      }
      if (v.type === 'rows' && x.kind === 'total') expect(Number(x.target)).toBe(v.counts.reduce((a, b) => a + b));
      if (v.type === 'item') {
        const it = TWO_WAY.find(i => i.emoji === v.emoji)!;
        expect(x.target).toBe(boxName(it));
        expect(x.options).toHaveLength(4);
      }
      if (v.type === 'sky') {
        const c = v.counts, m = /more (\w+)s than (\w+)s/.exec(x.prompt);
        const want = m ? c[PET_NAMES.indexOf(m[1])] - c[PET_NAMES.indexOf(m[2])] : x.prompt.includes('range') ? Math.max(...c) - Math.min(...c) : c.reduce((a, b) => a + b);
        expect(Number(x.target)).toBe(want);
      }
      if (v.type === 'who') {
        const want = x.prompt.includes('BOTH') ? ['both'] : x.prompt.includes('ONLY') ? ['onlyA'] : x.prompt.includes('neither') ? ['neither'] : ['onlyA', 'both'];
        expect(x.target).toBe(ZONES.map((z, i) => (want.includes(z) ? v.counts[i] : 0)).join(' '));
      }
      if (v.type === 'votes') expect(x.target).toBe(v.counts.join(' '));
    }
  });
});

describe('check', () => {
  it('accepts the right answer and gives a soft hint for a wrong one', () => {
    for (const stage of [1, 2, 3] as Stage[]) for (const x of gen(stage, 60)) {
      expect(graphBuilderToy.check(x, x.target).correct).toBe(true);
      const r = graphBuilderToy.check(x, x.options.find(o => o !== x.target)!);
      expect(r.correct).toBe(false);
      expect(r.hint).toBe(x.tip);
      expect(graphBuilderToy.check(x, null).correct).toBe(false);
    }
  });
});

describe('challenge view', () => {
  it('starts with nothing chosen, and no buttons under the scene', { timeout: 30000 }, () => { // heavy: 240 scenes
    for (const stage of [1, 2, 3] as Stage[]) for (const x of gen(stage, 80)) {
      const el = document.createElement('div');
      const v = graphBuilderToy.renderChallenge(el, x, mkCtx(stage));
      expect(all(el, '[data-role="scene"]')).toHaveLength(1);
      expect(all(el, 'button')).toHaveLength(0);
      expect(all(el, '[aria-pressed="true"]')).toHaveLength(0);
      expect(v.getAnswer()).toBeNull();
      v.destroy();
    }
  });
  it('the right answer can be given by tapping the pictures', { timeout: 30000 }, () => { // heavy: 240 scenes
    for (const stage of [1, 2, 3] as Stage[]) for (const x of gen(stage, 80)) {
      const el = document.createElement('div');
      void graphBuilderToy.demonstrate!(el, x, mkCtx(stage));
      expect(all(el, '[data-role="scene"]'), x.kind).toHaveLength(1);
    }
    const el = document.createElement('div');
    const x = gen(1).find(q => q.kind === 'build')!;
    const v = graphBuilderToy.renderChallenge(el, x, mkCtx(1));
    x.target.split(' ').forEach((n, i) => { for (let j = 0; j < Number(n); j++) tapAll(el, `Add block ${PET_NAMES[i]}`); });
    expect(v.getAnswer()).toBe(x.target);
    v.destroy();
  });
});

describe('explore teaches what challenge asks', () => {
  const open = (stage: Stage) => { const el = document.createElement('div'); const v = graphBuilderToy.explore(el, mkCtx(stage)); return { el, v }; };
  const tabs = (el: HTMLElement) => all(el, '[data-role="scene-topic"]');

  it('has its own two topics at each grade', () => {
    const names = ([1, 2, 3] as Stage[]).map(g => { const { el, v } = open(g); const n = tabs(el).map(b => b.textContent); v.destroy(); return n; });
    expect(names).toEqual([['Block towers', 'Colour baskets'], ['Sticker chart', 'Two-way house'], ['Tally and city', 'Who likes what']]);
  });

  it('grade 1: a vote adds a block and names the tallest tower', () => {
    const { el, v } = open(1);
    tapAll(el, 'Vote cat');
    expect(all(el, '[data-role="block"]')).toHaveLength(1);
    expect(said(el)).toContain('cat tower is the tallest');
    v.destroy();
  });

  it('grade 2: stickers add up, the chart flips to a table, and the house replies softly', () => {
    const { el, v } = open(2);
    tapAll(el, 'Sticker dog');
    expect(said(el)).toContain('Altogether 7');
    tapAll(el, 'Show table');
    expect(all(el, '[data-role="table-count"]').map(e => e.textContent)).toEqual(['3', '3', '1']);
    tabs(el)[1].click();
    tapAll(el, 'yellow, not fruit'); // the first thing is a red apple
    expect(said(el)).toContain('Ask two things');
    expect(said(el)).not.toMatch(/wrong/i);
    v.destroy();
  });

  it('grade 3: tally sticks become a bar chart, and a child walks into a hoop', () => {
    const { el, v } = open(3);
    tapAll(el, 'Count dog');
    expect(all(el, '[data-role="stick"]')).toHaveLength(1);
    tapAll(el, 'Show bar chart');
    expect(said(el)).toContain('Bar chart');
    tabs(el)[1].click();
    tapAll(el, 'Child who likes 🥪');
    expect(said(el)).toContain('outside both hoops');
    v.destroy();
  });
});
