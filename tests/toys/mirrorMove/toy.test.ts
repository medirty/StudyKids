import { describe, it, expect } from 'vitest';
import { mirrorMoveToy } from '../../../src/toys/math/mirrorMove';
import { GRID, SOLIDS, hasSymmetry, mirrorDistance, reflectCell, turnCells, symmetryName, type Cell } from '../../../src/packs/math/mirrorMove';
import { toysFor } from '../../../src/content/registry';
import { mulberry32 } from '../../../src/core/rng';
import type { Stage, ToyContext } from '../../../src/core/types';

const mkCtx = (stage: Stage): ToyContext => ({
  stage, autoRead: false,
  speech: { speak: async () => {}, stop() {}, available: true },
  sfx: { tick() {}, success() {}, tryAgain() {} },
  celebrate() {},
});
const gen = (stage: Stage, n = 300, seed = 5) => mirrorMoveToy.generateQuestions(stage, n, mulberry32(seed));
const $ = (el: HTMLElement, role: string) => el.querySelector<HTMLElement>(`[data-role="${role}"]`)!;
const all = (el: HTMLElement, role: string) => [...el.querySelectorAll<HTMLElement>(`[data-role="${role}"]`)];
const sameShape = (a: Cell[], b: Cell[]) => [0, 1, 2, 3].some(k => JSON.stringify(turnCells(a, k)) === JSON.stringify(turnCells(b, 0)));

describe('meta and registry', () => {
  it('is a geometry toy for grades 1 to 3', () => {
    expect(mirrorMoveToy.meta.stages).toEqual([1, 2, 3]);
    for (const g of [1, 2, 3] as Stage[]) expect(toysFor('math', g).map(t => t.meta.id)).toContain('mirrorMove');
  });
});

describe('geometry helpers', () => {
  it('turning four times gives the shape back, and a quarter turn of the line is horizontal', () => {
    for (const cells of Object.values(SOLIDS)) expect(turnCells(cells, 4)).toEqual(turnCells(cells, 0));
    expect(turnCells(SOLIDS['Straight line'], 1)).toEqual([[0, 0], [0, 1], [0, 2], [0, 3]]);
  });
  it('finds lines of symmetry', () => {
    expect(hasSymmetry(['..#..', '.###.', '#####'], 'vertical')).toBe(true);
    expect(hasSymmetry(['..#..', '.###.', '#####'], 'horizontal')).toBe(false);
    expect(symmetryName(['#.#', '###', '#.#'])).toBe('Both');
    expect(symmetryName(['#..', '#..', '###'])).toBe('None');
  });
  it('reflects a square and measures its distance from the mirror', () => {
    expect(reflectCell([1, 0], 'vertical')).toEqual([1, GRID - 1]);
    expect(reflectCell([1, 4], 'horizontal')).toEqual([GRID - 2, 4]);
    expect(mirrorDistance([0, 2], 'vertical')).toBe(1);
    expect(mirrorDistance([0, 0], 'vertical')).toBe(3);
    expect(mirrorDistance([0, 3], 'vertical')).toBe(1);
    expect(mirrorDistance([5, 0], 'horizontal')).toBe(3);
  });
});

describe('generateQuestions', () => {
  it.each([1, 2, 3] as Stage[])('grade %i: answer is among 2-4 unique options, with a soft tip and note', stage => {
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
    expect(new Set(gen(1).map(x => x.kind))).toEqual(new Set(['sameTurned', 'nameTurned']));
    expect(new Set(gen(2).map(x => x.kind))).toEqual(new Set(['symLine', 'symWhich', 'turnRepeat', 'reflectPoint']));
    expect(new Set(gen(3).map(x => x.kind))).toEqual(new Set(['symLine', 'symWhich', 'reflectPoint']));
  });

  it('grade 1: answers agree with the pictures', () => {
    for (const x of gen(1, 400)) {
      if (x.kind === 'sameTurned' && x.view.type === 'pair') expect(x.target).toBe(sameShape(x.view.a, x.view.b) ? 'Yes, just turned' : 'No, a different shape');
      if (x.kind === 'nameTurned' && x.view.type === 'single') {
        const found = Object.entries(SOLIDS).filter(([, cells]) => sameShape(cells, (x.view as { cells: Cell[] }).cells)).map(([n]) => n);
        expect(found).toEqual([x.target]);
      }
    }
  });

  it('symmetry answers agree with the picture, and both yes and no appear', () => {
    const lines = gen(2, 400).concat(gen(3, 400)).filter(x => x.kind === 'symLine');
    for (const x of lines) {
      if (x.view.type !== 'sym' || !x.view.line) throw new Error('no line');
      expect(x.target).toBe(hasSymmetry(x.view.rows, x.view.line) ? 'Yes' : 'No');
    }
    expect(new Set(lines.map(x => x.target))).toEqual(new Set(['Yes', 'No']));
    for (const x of gen(3, 400).filter(y => y.kind === 'symWhich')) {
      if (x.view.type === 'sym') expect(x.target).toBe(symmetryName(x.view.rows));
    }
  });

  it('petal answer is the number of petals', () => {
    for (const x of gen(2, 300).filter(y => y.kind === 'turnRepeat')) if (x.view.type === 'petals') expect(x.target).toBe(String(x.view.n));
  });

  it('grade 2 mirrors are up and down; grade 3 uses both; the answer is the reflection', () => {
    expect(new Set(gen(2).filter(x => x.kind === 'reflectPoint').map(x => x.view.type === 'mirror' && x.view.axis))).toEqual(new Set(['vertical']));
    expect(new Set(gen(3).filter(x => x.kind === 'reflectPoint').map(x => x.view.type === 'mirror' && x.view.axis))).toEqual(new Set(['vertical', 'horizontal']));
    for (const stage of [2, 3] as Stage[]) for (const x of gen(stage, 400).filter(y => y.kind === 'reflectPoint')) {
      if (x.view.type !== 'mirror') throw new Error('no mirror');
      const [r, c] = reflectCell(x.view.dot, x.view.axis);
      expect(x.target).toBe(`${'ABCDEF'[c]}${r + 1}`);
      expect(x.options).not.toContain(`${'ABCDEF'[x.view.dot[1]]}${x.view.dot[0] + 1}`);
    }
  });
});

describe('check', () => {
  it('accepts the right answer and gives a soft hint for a wrong one', () => {
    for (const stage of [1, 2, 3] as Stage[]) for (const x of gen(stage, 60)) {
      expect(mirrorMoveToy.check(x, x.target).correct).toBe(true);
      const r = mirrorMoveToy.check(x, x.options.find(o => o !== x.target)!);
      expect(r.correct).toBe(false);
      expect(r.hint).toBe(x.tip);
      expect(mirrorMoveToy.check(x, null).correct).toBe(false);
    }
  });
});

describe('challenge view', () => {
  it('shows the picture and does not mark the answer', () => {
    for (const stage of [1, 2, 3] as Stage[]) for (const x of gen(stage, 60)) {
      const el = document.createElement('div');
      const v = mirrorMoveToy.renderChallenge(el, x, mkCtx(stage));
      expect(all(el, 'mirror-picture')).toHaveLength(1);
      expect(el.querySelectorAll('svg')).toHaveLength(x.view.type === 'pair' ? 2 : 1);
      expect(el.innerHTML).not.toContain('is-selected');
      expect(v.getAnswer()).toBeNull();
      all(el, 'choice')[0].click();
      expect(v.getAnswer()).toBe(x.options[0]);
      v.destroy();
    }
  });
});

describe('explore teaches what challenge asks', () => {
  const open = (stage: Stage) => { const el = document.createElement('div'); const v = mirrorMoveToy.explore(el, mkCtx(stage)); return { el, v }; };

  it('grade 1: turns a shape and says it is still the same shape', () => {
    const { el, v } = open(1);
    expect($(el, 'turn-verdict').textContent).toContain('L shape');
    $(el, 'turn-it').click();
    expect($(el, 'turn-verdict').textContent).toContain('still the L shape');
    $(el, 'shape-T shape').click();
    expect($(el, 'turn-verdict').textContent).toContain('This is the T shape');
    expect(all(el, 'sym-verdict')).toHaveLength(0);
    v.destroy();
  });

  it('grade 2: tests lines of symmetry', () => {
    const { el, v } = open(2);
    $(el, 'sym-vertical').click();
    expect($(el, 'sym-verdict').textContent).toContain('is a line of symmetry'); // the first shape is a triangle
    $(el, 'sym-horizontal').click();
    expect($(el, 'sym-verdict').textContent).toContain('is not a line of symmetry');
    v.destroy();
  });

  it('grade 2: the fold animation turns one half over the dashed line', () => {
    const { el, v } = open(2);
    expect(el.querySelector('clipPath')).toBeNull(); // no line picked yet, nothing to fold
    $(el, 'sym-vertical').click();
    expect(el.querySelectorAll('clipPath')).toHaveLength(2);
    $(el, 'sym-fold').click();
    const flap = el.querySelector('g[clip-path]')!.nextElementSibling as SVGElement;
    expect(flap.style.transform).toBe('scaleX(-1)');
    $(el, 'sym-horizontal').click();
    $(el, 'sym-fold').click();
    expect((el.querySelector('g[clip-path]')!.nextElementSibling as SVGElement).style.transform).toBe('scaleY(-1)');
    v.destroy();
  });

  it('grade 2: turns a flower and counts the repeats', () => {
    const { el, v } = open(2);
    for (let i = 0; i < 2; i++) $(el, 'petal-next').click();
    expect($(el, 'petal-verdict').textContent).toContain('2 times');
    $(el, 'petal-next').click();
    expect($(el, 'petal-verdict').textContent).toContain('A whole turn! It looked the same 3 times');
    $(el, 'petals-5').click();
    expect($(el, 'petal-verdict').textContent).toContain('5 petals');
    v.destroy();
  });

  it('grade 2: tapping a square shows its reflection and distance', () => {
    const { el, v } = open(2);
    el.querySelector<SVGElement>('[data-cell="B2"]')!.dispatchEvent(new Event('click'));
    expect($(el, 'mirror-verdict').textContent).toContain('B2 is 2 squares from the mirror');
    expect($(el, 'mirror-verdict').textContent).toContain('E2');
    expect(all(el, 'mirror-horizontal')).toHaveLength(0);
    v.destroy();
  });

  it('grade 3: can switch the mirror across', () => {
    const { el, v } = open(3);
    $(el, 'mirror-horizontal').click();
    el.querySelector<SVGElement>('[data-cell="B1"]')!.dispatchEvent(new Event('click'));
    expect($(el, 'mirror-verdict').textContent).toContain('B1 is 3 squares from the mirror');
    expect($(el, 'mirror-verdict').textContent).toContain('B6');
    expect(all(el, 'petal-next')).toHaveLength(0);
    v.destroy();
  });

  it('has a "Good to know" card for each grade', () => {
    const want: Record<number, string[]> = { 1: ['does not change', 'turn'], 2: ['line of symmetry', 'reflection', 'all the way round'], 3: ['vertical', 'horizontal', 'reflection'] };
    for (const g of [1, 2, 3] as Stage[]) {
      const { el, v } = open(g);
      for (const w of want[g]) expect($(el, 'learn').textContent!.toLowerCase()).toContain(w);
      v.destroy();
    }
  });
});
