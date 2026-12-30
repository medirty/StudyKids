import { describe, it, expect, vi } from 'vitest';
import { mirrorMoveToy } from '../../../src/toys/math/mirrorMove';
import { GRID, SOLIDS, hasSymmetry, mirrorDistance, reflectCell, turnCells, symmetryName, type Cell } from '../../../src/packs/math/mirrorMove';
import { cellName, flipCell, lineName, matchesAcross } from '../../../src/toys/math/mirrorMove/shared';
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
    expect(new Set(gen(3).map(x => x.kind))).toEqual(new Set(['paintHalf', 'findLine']));
  });

  it('grade 1: answers agree with the pictures', () => {
    for (const x of gen(1, 400)) {
      if (x.kind === 'sameTurned' && x.view.type === 'pair') expect(x.target).toBe(sameShape(x.view.a, x.view.b) ? 'It fits' : 'No fit');
      if (x.kind === 'nameTurned' && x.view.type === 'single') {
        const found = Object.entries(SOLIDS).filter(([, cells]) => sameShape(cells, (x.view as { cells: Cell[] }).cells)).map(([n]) => n);
        expect(found).toEqual([x.target]);
      }
    }
  });

  it('symmetry answers agree with the picture, and both yes and no appear', () => {
    const lines = gen(2, 400).filter(x => x.kind === 'symLine');
    for (const x of lines) {
      if (x.view.type !== 'sym' || !x.view.line) throw new Error('no line');
      expect(x.target).toBe(hasSymmetry(x.view.rows, x.view.line) ? 'Yes' : 'No');
    }
    expect(new Set(lines.map(x => x.target))).toEqual(new Set(['Yes', 'No']));
    for (const x of gen(2, 400).filter(y => y.kind === 'symWhich')) {
      if (x.view.type === 'sym') expect(x.target).toBe(symmetryName(x.view.rows));
    }
  });

  it('petal answer is the number of petals', () => {
    for (const x of gen(2, 300).filter(y => y.kind === 'turnRepeat')) if (x.view.type === 'petals') expect(x.target).toBe(String(x.view.n));
  });

  it('grade 3: the missing half is the mirror image, and only one offered line fits', () => {
    const axes = new Set<string>();
    for (const x of gen(3, 400)) {
      if (x.view.type === 'half') {
        const { axis, cells } = x.view;
        axes.add(axis);
        expect(x.target).toBe(cells.map(c => cellName(flipCell(c, axis, GRID / 2))).sort().join(' '));
      } else if (x.view.type === 'lines') {
        const { cells, lines } = x.view;
        expect(lines).toHaveLength(4);
        expect(lines.filter(l => matchesAcross(cells, l)).map(lineName)).toEqual([x.target]);
      } else throw new Error(x.kind);
    }
    expect(axes).toEqual(new Set(['vertical', 'horizontal']));
  });

  it('grade 2 mirrors are up and down; the answer is the reflection', () => {
    expect(new Set(gen(2).filter(x => x.kind === 'reflectPoint').map(x => x.view.type === 'mirror' && x.view.axis))).toEqual(new Set(['vertical']));
    for (const x of gen(2, 400).filter(y => y.kind === 'reflectPoint')) {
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

const fire = (el: Element) => el.dispatchEvent(new Event('click'));
const q = <T extends Element>(el: HTMLElement, sel: string) => el.querySelector<T & HTMLElement>(sel)!;

describe('challenge view', () => {
  const answerOnScreen = (el: HTMLElement, kind: string, target: string) => {
    if (kind === 'turnRepeat') for (let i = 0; i < Number(target); i++) fire($(el, 'spin-more'));
    else if (kind === 'reflectPoint') fire(q(el, `[data-cell="${target}"]`));
    else if (kind === 'paintHalf') target.split(' ').forEach(name => fire(q(el, `[data-cell="${name}"]`)));
    else if (kind === 'findLine') fire(q(el, `[data-line="${target}"]`));
    else if (kind === 'symWhich') {
      if (target === 'Both' || target.startsWith('Vertical')) fire($(el, 'switch-vertical'));
      if (target === 'Both' || target.startsWith('Horizontal')) fire($(el, 'switch-horizontal'));
    } else fire(all(el, 'game-pick').find(e => e.getAttribute('aria-label')!.replace(/ box$/, '') === target)!);
  };

  it('draws the scene, marks nothing, and reads back what the child does', () => {
    for (const stage of [1, 2, 3] as Stage[]) for (const x of gen(stage, 60)) {
      const el = document.createElement('div');
      const v = mirrorMoveToy.renderChallenge(el, x, mkCtx(stage));
      expect(all(el, 'scene')).toHaveLength(1);
      expect(el.querySelector('[aria-pressed="true"]')).toBeNull();
      // Both switches off already means "None", so that question can be checked at once.
      expect(v.hasAnswer!()).toBe(x.kind === 'symWhich');
      answerOnScreen(el, x.kind, x.target);
      expect(v.getAnswer(), x.prompt).toBe(x.target);
      v.destroy();
      expect(el.children).toHaveLength(0);
    }
  });

  it('a wrong try does not give the answer away', () => {
    for (const x of gen(2, 80).concat(gen(3, 80))) {
      if (x.kind === 'sameTurned' || x.kind === 'nameTurned' || x.kind === 'symWhich') continue;
      const el = document.createElement('div');
      const v = mirrorMoveToy.renderChallenge(el, x, mkCtx(2));
      answerOnScreen(el, x.kind, x.options.find(o => o !== x.target)!);
      v.getAnswer();
      expect(el.querySelector('[data-role="flap"]')).toBeNull();
      expect(el.querySelectorAll('[data-role="reflection"]')).toHaveLength(x.kind === 'reflectPoint' ? 1 : 0);
      v.destroy();
    }
  });

  it('shows the right answer on demand and stops listening', async () => {
    for (const stage of [1, 2, 3] as Stage[]) for (const x of gen(stage, 30)) {
      const el = document.createElement('div');
      const v = await mirrorMoveToy.demonstrate!(el, x, mkCtx(stage));
      expect(all(el, 'scene')[0].style.pointerEvents).toBe('none');
      v.destroy();
    }
  });
});

describe('explore teaches what challenge asks', () => {
  const open = (stage: Stage) => { const el = document.createElement('div'); const v = mirrorMoveToy.explore(el, mkCtx(stage)); return { el, v }; };
  const said = (el: HTMLElement) => $(el, 'scene-say').textContent ?? '';

  it('grade 1: turns a block until it fits its hole', async () => {
    const { el, v } = open(1);
    document.body.append(el); // the turning block only reports when it is on the page
    expect(all(el, 'scene-topic')).toHaveLength(0);
    // the block animates its turn, so wait for each line (the second 'Still' equals the first)
    for (const expected of ['Still the L shape', 'Still the L shape', 'It fits']) {
      fire($(el, 'turn-it'));
      await new Promise(r => setTimeout(r, 400));
      expect(said(el)).toContain(expected);
    }
    fire($(el, 'shape-T shape'));
    expect(said(el)).toBe('Turn the block. Can it fit in the hole?');
    v.destroy();
    el.remove();
  });

  it('grade 2: folds paper to test a line of symmetry', async () => {
    const { el, v } = open(2);
    expect(all(el, 'scene-topic').map(b => b.textContent)).toEqual(['Fold it', 'Spin it', 'Pond mirror']);
    fire($(el, 'sym-vertical'));
    await vi.waitFor(() => expect(said(el)).toContain('It is a line of symmetry'));
    expect(q(el, '[data-role="flap"]').style.scale).toBe('-1 1');
    fire($(el, 'sym-horizontal'));
    await vi.waitFor(() => expect(said(el)).toContain('Not a line of symmetry'));
    v.destroy();
  });

  it('grade 2: blows a pinwheel and counts the matches', async () => {
    const { el, v } = open(2);
    fire(all(el, 'scene-topic')[1]);
    fire($(el, 'petals-2'));
    fire($(el, 'petal-next'));
    await vi.waitFor(() => expect(said(el)).toContain('Same shape again. 1.'));
    fire($(el, 'petal-next'));
    await vi.waitFor(() => expect(said(el)).toContain('It looked the same 2 times'));
    v.destroy();
  });

  it('grade 2: the frog is reflected in the pond', async () => {
    const g2 = open(2);
    fire(all(g2.el, 'scene-topic')[2]);
    fire(q(g2.el, '[data-cell="B2"]'));
    await vi.waitFor(() => expect(said(g2.el)).toContain('B2 is 2 squares from the mirror'), { timeout: 3000 });
    expect(said(g2.el)).toContain('E2');
    expect(all(g2.el, 'mirror-horizontal')).toHaveLength(0);
    g2.v.destroy();
  });

  it('grade 3: paint folds into two matching halves', async () => {
    const { el, v } = open(3);
    expect(all(el, 'scene-topic').map(b => b.textContent)).toEqual(['Ink blot', 'Mirror stick']);
    fire(q(el, '[data-cell="A1"]'));
    fire(q(el, '[aria-label="Fold the page over"]'));
    await vi.waitFor(() => expect(said(el)).toContain('Two matching halves'), { timeout: 3000 });
    v.destroy();
  });

  it('grade 3: moving the mirror stick finds the picture on the card', () => {
    const { el, v } = open(3);
    fire(all(el, 'scene-topic')[1]);
    for (const dot of el.querySelectorAll('[data-stick]')) {
      if (said(el).includes('You made the picture')) break;
      fire(dot);
    }
    expect(said(el)).toContain('You made the picture');
    v.destroy();
  });
});
