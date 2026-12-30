import { describe, it, expect, vi } from 'vitest';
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

// The scenes are pictures: their buttons are SVG, which has no .click().
const tap = (el: HTMLElement, label: string) => { el.querySelector(`svg [aria-label="${label}"]`)!.dispatchEvent(new Event('click')); };
const picture = (el: HTMLElement) => [...el.querySelectorAll('svg text')].map(t => t.textContent);

describe('challenge view', () => {
  it('draws the grid a question needs without marking the answer', () => {
    for (const x of gen(80)) {
      const el = document.createElement('div');
      const v = areaPerimeterToy.renderChallenge(el, x, mkCtx(3));
      expect(el.querySelector('svg')).not.toBeNull();
      // One rounded tile per square of the question's garden.
      if (x.grid) expect(el.querySelectorAll('svg rect[rx="5"]')).toHaveLength(x.grid.cells.length);
      expect(el.querySelector('[aria-pressed="true"]')).toBeNull();
      expect(el.innerHTML).not.toMatch(/data-(correct|answer|target)/);
      expect(all(el, 'choice')).toHaveLength(x.options.length);
      expect(v.getAnswer()).toBeNull();
      tap(el, x.options[0]);
      expect(v.getAnswer()).toBe(x.options[0]);
      v.destroy();
      expect(el.children).toHaveLength(0);
    }
  });
});

describe('explore teaches what challenge asks', () => {
  const open = () => { const el = document.createElement('div'); const v = areaPerimeterToy.explore(el, mkCtx(3)); return { el, v }; };
  const tab = (el: HTMLElement, name: string) => [...el.querySelectorAll<HTMLElement>('[data-role="scene-topic"]')].find(b => b.textContent === name)!.click();

  it('builds a rectangle and shows perimeter and area', async () => {
    const { el, v } = open();
    tap(el, 'Build the fence');
    await vi.waitFor(() => expect(picture(el).join(' ')).toContain('4 + 3 + 4 + 3 = 14'), 3000);
    tab(el, 'Grass');
    for (let i = 0; i < 3; i++) tap(el, 'Plant a row');
    expect(picture(el).join(' ')).toContain('3 rows of 4 = 12');
    expect($(el, 'scene-say').textContent).toBe('The area is 12 squares. Area is the space inside.');
    tab(el, 'Stretch');
    expect(picture(el).join(' ')).toContain('Area 6  ·  Fence 10');
    tap(el, 'Wider');
    expect(picture(el).join(' ')).toContain('Area 8  ·  Fence 12');
    tap(el, 'Square');
    expect($(el, 'scene-say').textContent).toBe('A square has four equal sides. 4 + 4 + 4 + 4 = 16.');
    v.destroy();
  });

  it('colours squares on a grid and counts them', () => {
    const { el, v } = open();
    tab(el, 'Shape');
    expect(picture(el).join(' ')).toContain('Tap squares to');
    tap(el, 'square 1,1');
    tap(el, 'square 1,2');
    expect($(el, 'scene-say').textContent).toBe('Area 2 squares. Fence 6 units.');
    tap(el, 'square 1,1'); // tapping again takes the grass away
    tap(el, 'square 1,2');
    expect($(el, 'scene-say').textContent).toBe('Tap squares to plant grass.');
    v.destroy();
  });

});
