import { describe, it, expect } from 'vitest';
import { treasureMapToy } from '../../../src/toys/math/treasureMap';
import { toysFor } from '../../../src/content/registry';
import { mulberry32 } from '../../../src/core/rng';
import type { Stage, ToyContext } from '../../../src/core/types';

const mkCtx = (stage: Stage): ToyContext => ({
  stage, autoRead: false,
  speech: { speak: async () => {}, stop() {}, available: true },
  sfx: { tick() {}, success() {}, tryAgain() {} },
  celebrate() {},
});
const gen = (stage: Stage, n = 300, seed = 5) => treasureMapToy.generateQuestions(stage, n, mulberry32(seed));
const $ = (el: HTMLElement, role: string) => el.querySelector<HTMLElement>(`[data-role="${role}"]`)!;
const all = (el: HTMLElement, role: string) => [...el.querySelectorAll<HTMLElement>(`[data-role="${role}"]`)];
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

describe('meta and registry', () => {
  it('is a geometry toy for grades 1-3', () => {
    expect(treasureMapToy.meta.id).toBe('treasureMap');
    expect(treasureMapToy.meta.strand).toBe('geometry');
    expect(treasureMapToy.meta.stages).toEqual([1, 2, 3]);
    for (const g of [1, 2, 3] as Stage[]) expect(toysFor('math', g).map(t => t.meta.id)).toContain('treasureMap');
  });
});

describe('generateQuestions', () => {
  it.each([1, 2, 3] as Stage[])('grade %i: answer is among 2-4 unique options, soft tip, note, a map', stage => {
    for (const x of gen(stage)) {
      expect(x.options, x.prompt).toContain(x.target);
      expect(new Set(x.options).size, x.prompt).toBe(x.options.length);
      expect(x.options.length).toBeGreaterThanOrEqual(2);
      expect(x.options.length).toBeLessThanOrEqual(4);
      expect(x.tip.length).toBeGreaterThan(5);
      expect(x.note.length).toBeGreaterThan(5);
      expect(x.map.items.length).toBeGreaterThan(1);
      for (const it of x.map.items) { expect(it.r).toBeLessThan(x.map.rows); expect(it.c).toBeLessThan(x.map.cols); }
      expect(new Set(x.map.items.map(i => `${i.r},${i.c}`)).size).toBe(x.map.items.length);
    }
  });

  it('grade 1 uses position words, grade 2 adds moves, grade 3 uses compass points', () => {
    expect(new Set(gen(1).map(x => x.kind))).toEqual(new Set(['beside', 'between', 'relation']));
    expect(new Set(gen(2).map(x => x.kind))).toEqual(new Set(['beside', 'relation', 'move', 'route']));
    expect(new Set(gen(3).map(x => x.kind))).toEqual(new Set(['beside', 'relation', 'move', 'route', 'compassWord']));
    for (const x of gen(1).concat(gen(2))) expect(`${x.prompt} ${x.options.join(' ')}`).not.toMatch(/north|south|east|west/i);
    for (const x of gen(3).filter(y => y.kind !== 'compassWord')) expect(x.map.compass).toBe(true);
    for (const x of gen(2)) expect(x.map.compass).toBeFalsy();
  });

  it('"move" answers match the picture', () => {
    const W = { right: [0, 1], left: [0, -1], down: [1, 0], up: [-1, 0], east: [0, 1], west: [0, -1], south: [1, 0], north: [-1, 0] } as Record<string, number[]>;
    for (const stage of [2, 3] as Stage[]) for (const x of gen(stage, 400).filter(y => y.kind === 'move')) {
      const name = x.prompt.match(/Start at the (\w+)\./)![1];
      const start = x.map.items.find(i => i.name === name)!;
      let r = start.r, c = start.c;
      for (const m of x.prompt.matchAll(/(\d) (right|left|up|down|north|south|east|west)/g)) { r += W[m[2]][0] * Number(m[1]); c += W[m[2]][1] * Number(m[1]); }
      const end = x.map.items.find(i => i.r === r && i.c === c)!;
      expect(end, x.prompt).toBeDefined();
      expect(x.target).toBe(cap(end.name));
      expect(x.options).not.toContain(cap(name));
    }
  });

  it('"route" has exactly one option that reaches the target', () => {
    const W = { right: [0, 1], left: [0, -1], down: [1, 0], up: [-1, 0], east: [0, 1], west: [0, -1], south: [1, 0], north: [-1, 0] } as Record<string, number[]>;
    for (const stage of [2, 3] as Stage[]) for (const x of gen(stage, 400).filter(y => y.kind === 'route')) {
      const [a, b] = x.prompt.match(/the (\w+) to the (\w+)\?/)!.slice(1);
      const from = x.map.items.find(i => i.name === a)!, to = x.map.items.find(i => i.name === b)!;
      const reach = (o: string) => { let r = from.r, c = from.c; for (const m of o.matchAll(/(\d) (\w+)/g)) { r += W[m[2]][0] * Number(m[1]); c += W[m[2]][1] * Number(m[1]); } return r === to.r && c === to.c; };
      expect(x.options.filter(reach), x.prompt).toEqual([x.target]);
    }
  });

  it('"beside" and "relation" agree with the picture', () => {
    for (const stage of [1, 2, 3] as Stage[]) for (const x of gen(stage, 400)) {
      if (x.kind === 'beside') {
        const m = x.prompt.match(/What is (above|below|to the left of|to the right of|north of|south of|west of|east of) the (\w+)\?/)!;
        const from = x.map.items.find(i => i.name === m[2])!;
        const d = { above: [-1, 0], 'north of': [-1, 0], below: [1, 0], 'south of': [1, 0], 'to the left of': [0, -1], 'west of': [0, -1], 'to the right of': [0, 1], 'east of': [0, 1] }[m[1]]!;
        const hit = x.map.items.find(i => i.r === from.r + d[0] && i.c === from.c + d[1])!;
        expect(cap(hit.name), x.prompt).toBe(x.target);
      }
      if (x.kind === 'relation') {
        const m = x.prompt.match(/The (\w+) is \.\.\. the (\w+)\./)!;
        const a = x.map.items.find(i => i.name === m[1])!, b = x.map.items.find(i => i.name === m[2])!;
        const word = a.r < b.r ? 'above|north' : a.r > b.r ? 'below|south' : a.c < b.c ? 'left|west' : 'right|east';
        expect(a.r === b.r || a.c === b.c).toBe(true);
        expect(x.target.toLowerCase(), x.prompt).toMatch(new RegExp(word));
      }
    }
  });

  it('"between" names the item in the middle', () => {
    for (const x of gen(1, 300).filter(y => y.kind === 'between')) {
      const m = x.prompt.match(/between the (\w+) and the (\w+)\?/)!;
      const [a, b] = [m[1], m[2]].map(n => x.map.items.find(i => i.name === n)!);
      expect(Math.abs(a.c - b.c)).toBe(2);
      expect(x.map.items.find(i => i.c === (a.c + b.c) / 2 && i.r === a.r)!.name).toBe(x.target.toLowerCase());
    }
  });

  it('does not leak the answer in the prompt', () => {
    for (const stage of [1, 2, 3] as Stage[]) for (const x of gen(stage, 200)) expect(x.prompt.toLowerCase()).not.toContain(`: ${x.target.toLowerCase()}`);
  });
});

describe('check', () => {
  it('accepts the right answer and gives a soft hint for a wrong one', () => {
    for (const stage of [1, 2, 3] as Stage[]) for (const x of gen(stage, 60)) {
      expect(treasureMapToy.check(x, x.target).correct).toBe(true);
      const r = treasureMapToy.check(x, x.options.find(o => o !== x.target)!);
      expect(r.correct).toBe(false);
      expect(r.hint).toBe(x.tip);
      expect(r.hint).not.toMatch(/\d/);
      expect(treasureMapToy.check(x, null).correct).toBe(false);
    }
  });
});

describe('challenge view', () => {
  it('draws the map without marking the answer, and selects a choice', () => {
    for (const stage of [1, 2, 3] as Stage[]) for (const x of gen(stage, 40)) {
      const el = document.createElement('div');
      const v = treasureMapToy.renderChallenge(el, x, mkCtx(stage));
      expect(all(el, 'cell')).toHaveLength(x.map.rows * x.map.cols);
      expect(!!$(el, 'compass')).toBe(!!x.map.compass);
      expect(el.innerHTML).not.toContain('is-selected');
      expect(v.getAnswer()).toBeNull();
      all(el, 'choice')[0].click();
      expect(v.getAnswer()).toBe(x.options[0]);
      v.destroy();
    }
  });
});

describe('explore teaches what challenge asks', () => {
  const open = (stage: Stage) => { const el = document.createElement('div'); const v = treasureMapToy.explore(el, mkCtx(stage)); return { el, v }; };

  it('walks around the map with plain words (grades 1-2) or compass points (grade 3)', () => {
    const g2 = open(2);
    $(g2.el, 'walk-right').click(); $(g2.el, 'walk-right').click(); $(g2.el, 'walk-down').click();
    expect($(g2.el, 'walk-verdict').textContent).toContain('2 right, 1 down');
    $(g2.el, 'walk-reset').click();
    expect($(g2.el, 'walk-verdict').textContent).not.toContain('2 right');
    g2.v.destroy();
    const g3 = open(3);
    $(g3.el, 'walk-east').click(); $(g3.el, 'walk-south').click();
    expect($(g3.el, 'walk-verdict').textContent).toContain('1 east, 1 south');
    expect(!!$(g3.el, 'compass')).toBe(true);
    g3.v.destroy();
  });

  it('stops at the edge of the map', () => {
    const { el, v } = open(2);
    for (let i = 0; i < 8; i++) $(el, 'walk-up').click();
    expect($(el, 'walk-verdict').textContent).toContain('edge');
    v.destroy();
  });

  it('tapping a thing tells where it is from you', () => {
    const { el, v } = open(2);
    const items = all(el, 'find-item');
    expect(items.length).toBeGreaterThan(3);
    items[0].click();
    expect($(el, 'walk-verdict').textContent).toMatch(/from you|standing/);
    v.destroy();
  });

  it('grade 1 has one card: tap two things to hear above, below, left, right or between', () => {
    const { el, v } = open(1);
    expect(all(el, 'walk-up')).toHaveLength(0);
    const tap = (n: string) => all(el, 'pick-item').find(b => b.getAttribute('aria-label') === n)!.click();
    tap('cat'); tap('tree');
    expect($(el, 'pick-verdict').textContent).toBe('The cat is to the right of the tree.');
    tap('tree'); tap('house');
    expect($(el, 'pick-verdict').textContent).toContain('The cat is between them');
    tap('fish'); tap('tree');
    expect($(el, 'pick-verdict').textContent).toBe('The fish is below the tree.');
    tap('cat'); tap('boat');
    expect($(el, 'pick-verdict').textContent).toContain('not in a line');
    v.destroy();
  });

  it('has a "Good to know" card for each grade with the words Challenge uses', () => {
    const words: Record<number, string[]> = { 1: ['Above', 'Below', 'Between', 'left', 'right'], 2: ['2 right', 'across', 'first'], 3: ['North', 'South', 'East', 'West', 'opposite'] };
    for (const g of [1, 2, 3] as Stage[]) {
      const { el, v } = open(g);
      const text = $(el, 'learn').textContent!;
      for (const w of words[g]) expect(text.toLowerCase(), `grade ${g}`).toContain(w.toLowerCase());
      v.destroy();
    }
  });
});
