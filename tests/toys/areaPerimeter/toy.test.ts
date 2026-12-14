import { describe, it, expect } from 'vitest';
import { areaPerimeterToy } from '../../../src/toys/math/areaPerimeter';
import { perimeterOf, rectCells } from '../../../src/packs/math/areaPerimeter';
import { toysFor } from '../../../src/content/registry';
import { mulberry32 } from '../../../src/core/rng';
import type { Stage, ToyContext } from '../../../src/core/types';

const mkCtx = (stage: Stage): ToyContext => ({
  stage, autoRead: false,
  speech: { speak: async () => {}, stop() {}, available: true },
  sfx: { tick() {}, success() {}, tryAgain() {} },
  celebrate() {},
});
const gen = (n = 300, seed = 3) => areaPerimeterToy.generateQuestions(3, n, mulberry32(seed));
const $ = (el: HTMLElement, role: string) => el.querySelector<HTMLElement>(`[data-role="${role}"]`)!;
const all = (el: HTMLElement, role: string) => [...el.querySelectorAll<HTMLElement>(`[data-role="${role}"]`)];

describe('meta and registry', () => {
  it('is a grade 3 geometry toy', () => {
    expect(areaPerimeterToy.meta.id).toBe('areaPerimeter');
    expect(areaPerimeterToy.meta.stages).toEqual([3]);
    expect(toysFor('math', 3).map(t => t.meta.id)).toContain('areaPerimeter');
    expect(toysFor('math', 2).map(t => t.meta.id)).not.toContain('areaPerimeter');
  });
});

describe('perimeterOf', () => {
  it('counts the unit sides on the edge', () => {
    expect(perimeterOf(rectCells(1, 1))).toBe(4);
    expect(perimeterOf(rectCells(4, 3))).toBe(14);
    expect(perimeterOf(['0,0', '1,0', '1,1'])).toBe(8); // an L of three squares
  });
});

describe('generateQuestions', () => {
  it('every question has its answer among 2-4 unique options, and a soft tip and note', () => {
    for (const x of gen()) {
      expect(x.options, x.prompt).toContain(x.target);
      expect(new Set(x.options).size, x.prompt).toBe(x.options.length);
      expect(x.options.length).toBeGreaterThanOrEqual(2);
      expect(x.options.length).toBeLessThanOrEqual(4);
      expect(x.tip.length).toBeGreaterThan(5);
      expect(x.note.length).toBeGreaterThan(5);
    }
  });

  it('covers the words, area, perimeter and choosing a rectangle', () => {
    expect(new Set(gen().map(x => x.kind))).toEqual(new Set(['word', 'areaGrid', 'perimGrid', 'perimSides', 'whichArea', 'whichPerim']));
  });

  it('grid answers agree with the picture', () => {
    for (const x of gen(400).filter(y => y.kind === 'areaGrid')) expect(Number(x.target)).toBe(x.grid!.cells.length);
    for (const x of gen(400).filter(y => y.kind === 'perimGrid')) {
      expect(x.grid!.cells.length).toBe(x.grid!.rows * x.grid!.cols);
      expect(Number(x.target)).toBe(perimeterOf(x.grid!.cells));
    }
  });

  it('side-length answers add up', () => {
    for (const x of gen(400).filter(y => y.kind === 'perimSides')) {
      const sq = x.prompt.match(/sides of (\d+) cm/);
      const re = x.prompt.match(/is (\d+) cm long and (\d+) cm wide/);
      const p = sq ? 4 * Number(sq[1]) : 2 * (Number(re![1]) + Number(re![2]));
      expect(x.target).toBe(`${p} cm`);
    }
  });

  it('"which rectangle" has exactly one right option', () => {
    for (const x of gen(400).filter(y => y.kind === 'whichArea' || y.kind === 'whichPerim')) {
      const v = Number(x.prompt.match(/(\d+) (squares|units)/)![1]);
      const val = (o: string) => { const [a, b] = o.split(' by ').map(Number); return x.kind === 'whichArea' ? a * b : 2 * (a + b); };
      expect(x.options.filter(o => val(o) === v), x.prompt).toEqual([x.target]);
    }
  });
});

describe('check', () => {
  it('accepts the right answer and gives a soft hint for a wrong one', () => {
    for (const x of gen(60)) {
      expect(areaPerimeterToy.check(x, x.target).correct).toBe(true);
      const r = areaPerimeterToy.check(x, x.options.find(o => o !== x.target)!);
      expect(r.correct).toBe(false);
      expect(r.hint).toBe(x.tip);
      expect(areaPerimeterToy.check(x, null).correct).toBe(false);
    }
  });
});

describe('challenge view', () => {
  it('draws the grid a question needs without marking the answer', () => {
    for (const x of gen(80)) {
      const el = document.createElement('div');
      const v = areaPerimeterToy.renderChallenge(el, x, mkCtx(3));
      expect(all(el, 'grid')).toHaveLength(x.grid ? 1 : 0);
      if (x.grid) expect(all(el, 'cell')).toHaveLength(x.grid.rows * x.grid.cols);
      expect(el.innerHTML).not.toContain('is-selected');
      expect(v.getAnswer()).toBeNull();
      all(el, 'choice')[0].click();
      expect(v.getAnswer()).toBe(x.options[0]);
      v.destroy();
    }
  });
});

describe('explore teaches what challenge asks', () => {
  const open = () => { const el = document.createElement('div'); const v = areaPerimeterToy.explore(el, mkCtx(3)); return { el, v }; };

  it('builds a rectangle and shows perimeter and area', () => {
    const { el, v } = open();
    expect($(el, 'build-verdict').textContent).toContain('4 + 3 + 4 + 3 = 14');
    all(el, 'build-mode')[1].click();
    expect($(el, 'build-verdict').textContent).toContain('4 × 3 = 12 squares');
    $(el, 'build-w-up').click();
    expect($(el, 'build-verdict').textContent).toContain('5 × 3 = 15 squares');
    $(el, 'build-square').click();
    expect($(el, 'build-size').textContent).toBe('5 across, 5 down');
    all(el, 'build-mode')[0].click();
    expect($(el, 'build-verdict').textContent).toContain('= 20 units');
    v.destroy();
  });

  it('colours squares on a grid and counts them', () => {
    const { el, v } = open();
    const draw = $(el, 'draw-verdict');
    expect(draw.textContent).toBe('Tap squares to colour them.');
    const cell = (i: number) => el.querySelectorAll<HTMLElement>('[data-role="grid"]')[1].querySelectorAll<HTMLElement>('[data-role="cell"]')[i];
    cell(0).click(); cell(1).click();
    expect(draw.textContent).toContain('coloured 2 squares');
    expect(draw.textContent).toContain('edge around your shape is 6 units');
    $(el, 'draw-clear').click();
    expect(draw.textContent).toBe('Tap squares to colour them.');
    v.destroy();
  });

  it('has a "Good to know" card with the two words and the rectangle rule', () => {
    const { el, v } = open();
    const text = $(el, 'learn').textContent!;
    for (const w of ['Perimeter', 'Area', 'rectangle', 'square', 'by 4']) expect(text).toContain(w);
    v.destroy();
  });
});
