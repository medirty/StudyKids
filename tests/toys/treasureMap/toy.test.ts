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
// The map is a picture: things, squares, signs and arrows in the SVG are the buttons.
const tap = (el: HTMLElement, label: string) => { el.querySelector(`svg [aria-label="${label}"]`)!.dispatchEvent(new Event('click')); };
const press = (el: HTMLElement, role: string) => { el.querySelector(`[data-role="${role}"]`)!.dispatchEvent(new Event('click')); };
const settle = () => new Promise(r => setTimeout(r, 200)); // one step of the dog or boat
const square = (r: number, c: number) => `square ${r + 1}, ${c + 1}`;
const tab = (el: HTMLElement, name: string) => all(el, 'scene-topic').find(b => b.textContent === name)!.click();

/** Does in the picture what a child does to give the right answer. */
function solve(el: HTMLElement, x: ReturnType<typeof gen>[number]) {
  const named = (n: string) => x.map.items.find(i => i.name === n)!;
  if (x.kind === 'put') {
    const t = named(x.from!), [dr, dc] = ({ Above: [-1, 0], Below: [1, 0], 'Left of': [0, -1], 'Right of': [0, 1] } as Record<string, number[]>)[Object.keys({ Above: 0, Below: 0, 'Left of': 0, 'Right of': 0 }).find(k => x.target.toLowerCase().includes(k.toLowerCase()))!];
    return tap(el, square(t.r + dr, t.c + dc));
  }
  if (x.kind === 'route') {
    const [dx, dy] = x.moves!, compass = !!x.map.compass;
    for (let i = 0; i < Math.abs(dx); i++) press(el, `move-${dx > 0 ? (compass ? 'east' : 'right') : (compass ? 'west' : 'left')}`);
    for (let i = 0; i < Math.abs(dy); i++) press(el, `move-${dy > 0 ? (compass ? 'south' : 'down') : (compass ? 'north' : 'up')}`);
    return;
  }
  if (x.kind === 'move' && x.map.compass) { // grade 3 draws the path, square by square
    const { r, c } = named(x.from!), [dx, dy] = x.moves!;
    for (let i = 1; i <= Math.abs(dx); i++) tap(el, square(r, c + i * Math.sign(dx)));
    for (let i = 1; i <= Math.abs(dy); i++) tap(el, square(r + i * Math.sign(dy), c + dx));
    return;
  }
  if (x.kind === 'compassWord') return tap(el, x.target.toLowerCase());
  if (x.kind === 'relation') return tap(el, x.map.compass ? x.target.split(' ')[0].toLowerCase() : x.target);
  tap(el, x.target.toLowerCase());
}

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
    expect(new Set(gen(1).map(x => x.kind))).toEqual(new Set(['beside', 'between', 'relation', 'put']));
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
  it('draws the map without marking the answer, and the picture gives the answer', () => {
    for (const stage of [1, 2, 3] as Stage[]) for (const x of gen(stage, 40)) {
      const el = document.createElement('div');
      const v = treasureMapToy.renderChallenge(el, x, mkCtx(stage));
      expect(el.querySelector('svg')).not.toBeNull();
      if (x.map.compass) expect(el.querySelectorAll('svg [data-role="choice"], svg text').length).toBeGreaterThan(0);
      expect(el.innerHTML).not.toMatch(/data-(correct|answer|target)|aria-pressed="true"|is-selected|data-on/);
      expect(v.getAnswer()).toBeNull();
      solve(el, x);
      expect(v.getAnswer(), `${stage} ${x.kind} ${x.prompt}`).toBe(x.target);
      v.destroy();
      expect(el.children.length).toBe(0);
    }
  });
});

describe('explore teaches what challenge asks', () => {
  const open = (stage: Stage) => { const el = document.createElement('div'); const v = treasureMapToy.explore(el, mkCtx(stage)); return { el, v }; };

  it('walks around the map with plain words (grade 2) or compass points (grade 3)', async () => {
    const g2 = open(2);
    for (const sq of [square(1, 1), square(1, 2), square(2, 2)]) { tap(g2.el, sq); await settle(); }
    expect($(g2.el, 'path').textContent).toBe('2 right, 1 down');
    tab(g2.el, 'Walk'); // tapping the tab starts again
    expect($(g2.el, 'path').textContent).toBe('Your moves');
    g2.v.destroy();
    const g3 = open(3);
    expect([...g3.el.querySelectorAll('svg text')].map(t => t.textContent)).toEqual(expect.arrayContaining(['N', 'S', 'E', 'W']));
    press(g3.el, 'walk-east'); await settle();
    press(g3.el, 'walk-south'); await settle();
    expect($(g3.el, 'path').textContent).toBe('1 east, 1 south');
    g3.v.destroy();
  });

  it('stops at the edge of the map', async () => {
    const g2 = open(2);
    tab(g2.el, 'Move card');
    press(g2.el, 'move-left'); // the dog starts in the left column
    press(g2.el, 'plan-go');
    expect($(g2.el, 'scene-say').textContent).toContain('off the map');
    g2.v.destroy();
    const g3 = open(3);
    for (let i = 0; i < 8; i++) { press(g3.el, 'walk-north'); await settle(); }
    expect($(g3.el, 'scene-say').textContent).toContain('edge');
    g3.v.destroy();
  });

  // Grade 2 lost "tap a thing" with the mode main redesign; grade 3 has it.
  it('tapping a thing tells where it is from you', () => {
    const { el, v } = open(3);
    tab(el, 'Where is it?');
    const items = all(el, 'find-item');
    expect(items.length).toBeGreaterThan(3);
    items[0].dispatchEvent(new Event('click'));
    expect($(el, 'scene-say').textContent).toMatch(/from the boat/);
    v.destroy();
  });

  it('grade 1 map: tap two things to hear above, below, left, right or between', () => {
    const { el, v } = open(1);
    expect(all(el, 'walk-north')).toHaveLength(0);
    tab(el, 'The map');
    const two = (a: string, b: string) => { tap(el, a); tap(el, b); return $(el, 'scene-say').textContent; };
    expect(two('cat', 'tree')).toBe('The cat is to the right of the tree.');
    expect(two('tree', 'house')).toContain('The cat is between them');
    expect(two('fish', 'tree')).toBe('The fish is below the tree.');
    expect(two('cat', 'boat')).toContain('not in a line');
    v.destroy();
  });
});
