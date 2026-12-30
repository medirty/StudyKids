import { describe, it, expect, vi } from 'vitest';
import { placeValueToy } from '../../src/toys/math/placeValue';
import { fractionsToy } from '../../src/toys/math/fractions';
import { multiplyToy } from '../../src/toys/math/multiply';
import { numberLineToy } from '../../src/toys/math/numberLine';
import { TRICKS, trickAnswer } from '../../src/toys/math/numberLine/tricks';
import { lineHi, lineScale, round } from '../../src/toys/math/numberLine/scale';
import { shapesToy } from '../../src/toys/math/shapes';
import { clockToy } from '../../src/toys/math/clock';
import { treasureMapToy } from '../../src/toys/math/treasureMap';
import { mirrorMoveToy } from '../../src/toys/math/mirrorMove';
import { count20Toy } from '../../src/toys/math/count20';
import type { Stage, ToyContext, ToyEngine } from '../../src/core/types';

const ctx = (stage: Stage): ToyContext => ({
  stage, autoRead: false,
  speech: { speak: async () => {}, stop() {}, available: true },
  sfx: { tick() {}, success() {}, tryAgain() {} },
  celebrate() {},
});
const open = (toy: ToyEngine<any, any>, stage: Stage) => {
  const el = document.createElement('div');
  const v = toy.explore(el, ctx(stage));
  return { el, v };
};

describe('Explore teaches what Challenge asks (grades 1-3)', () => {

  it('Fraction Pizza has its own Explore pages for each grade', () => {
    const tabs = (g: Stage) => {
      const { el, v } = open(fractionsToy, g);
      const out = [...el.querySelectorAll('[data-role="scene-topic"]')].map(b => b.textContent);
      v.destroy();
      return out;
    };
    expect(tabs(1)).toEqual(['Cut it', 'Share', 'Join']);
    expect(tabs(2)).toEqual(['Fold it', 'Bowls', 'Same']);
    expect(tabs(3)).toEqual(['Big, small', 'Group', 'Add', 'Share']);
  });

  it('Counting Jar grade 3 shows how many small jars fit in the jar', () => {
    const { el, v } = open(count20Toy, 3);
    el.querySelectorAll<HTMLElement>('[data-role="scene-topic"]')[1].click();
    const jarEl = el.querySelector('[data-role="jar"]')!;
    for (let i = 0; i < 3; i++) jarEl.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp' }));
    expect(el.querySelector('[data-role="scene-say"]')!.textContent).toContain('About 3 small jars');
    v.destroy();
  });
});

describe('Fraction Pizza Explore differs for grades 4-6', () => {

  it('two pizzas give improper fractions and a mixed number at grade 5', () => {
    const { el, v } = open(fractionsToy, 5);
    (el.querySelector('[data-role="add-pizza"]') as HTMLElement).click();
    const slices = el.querySelectorAll<SVGElement>('[data-role="slice"]');
    for (let i = 0; i < 6; i++) slices[i].dispatchEvent(new Event('click')); // 6 of 2 x 4 slices
    expect(el.querySelector('[data-role="fraction"]')!.textContent).toBe('6/4');
    expect(el.querySelector('[data-role="extra"]')!.textContent).toContain('1 2/4');
    v.destroy();
  });
});

describe('Place Value Blocks Explore differs for grades 1-3', () => {
  const topics = (g: Stage) => {
    const { el, v } = open(placeValueToy, g);
    const out = [...el.querySelectorAll('[data-role="scene-topic"]')].map(b => b.textContent);
    v.destroy();
    return out;
  };
  const tap = (el: HTMLElement, label: string, n = 1) => { for (let i = 0; i < n; i++) el.querySelector(`[aria-label="${label}"]`)!.dispatchEvent(new Event('click')); };
  const said = (el: HTMLElement) => el.querySelector('[data-role="scene-say"]')!.textContent;

  it('each grade has its own topics', () => {
    expect(topics(1)).toEqual(['Tie a ten', 'Tallest', 'The queue']);
    expect(topics(2)).toEqual(['Break a ten', 'Digit worth', 'Nearest ten']);
    expect(topics(3)).toEqual(['Number names', 'Unpack', 'The hill']);
  });

  it('grade 1 ties ten straws into one ten', () => {
    const { el, v } = open(placeValueToy, 1);
    tap(el, 'Add one straw', 10);
    expect(el.querySelector('[data-role="bundle"]')).not.toBeNull();
    expect(said(el)).toBe('Ten straws. Tie them. One ten!');
    v.destroy();
  });

  it('grade 2 breaks a ten and keeps the number', () => {
    const { el, v } = open(placeValueToy, 2);
    const before = el.querySelector('text')?.textContent;
    tap(el, 'Break a ten into ones');
    expect(said(el)).toContain('One ten became ten ones.');
    expect(el.querySelector('text')?.textContent).toBe(before);
    v.destroy();
  });
});

describe('Number Line Hops Explore has frog tricks that differ per grade', () => {
  const labels = (g: Stage) => (TRICKS[g] ?? []).map(t => t.label);

  it('every trick fits on its line and lands on a tick', () => {
    for (const g of [1, 2, 3, 4, 5, 6] as Stage[]) {
      for (const t of TRICKS[g] ?? []) {
        const sc = lineScale(t);
        const ans = trickAnswer(t);
        for (const n of [t.a, ans]) {
          expect(n, `${g} ${t.label}`).toBeGreaterThanOrEqual(sc.lo);
          expect(n, `${g} ${t.label}`).toBeLessThanOrEqual(lineHi(sc));
          expect(Number.isInteger(round((n - sc.lo) / sc.tick)), `${g} ${t.label} on tick`).toBe(true);
        }
        expect(Number.isInteger(round(t.b / (t.unit ?? t.tick))), `${g} ${t.label} hops`).toBe(true);
      }
    }
  });

  it('no two grades share the same set of tricks', () => {
    const sets = [4, 5, 6].map(g => labels(g as Stage).join('|'));
    expect(new Set(sets).size).toBe(3);
  });

  it('tapping a trick shows its sum and note', () => {
    const { el, v } = open(numberLineToy, 4);
    (el.querySelector('[data-trick="Cross zero"]') as HTMLElement).click();
    expect(el.querySelector('[data-role="trick-sum"]')!.textContent).toBe('−20 + 50 = 30');
    expect(el.querySelector('[data-role="trick-note"]')!.textContent).toContain('below zero');
    (el.querySelector('[data-trick="Round first"]') as HTMLElement).click();
    expect(el.querySelector('[data-role="trick-sum"]')!.textContent).toBe('296 + 512 ≈ 300 + 500 ≈ 800');
    v.destroy();
  });

  it('grade 1 teaches double and make 10; grades 2 and 3 are their own games', () => {
    const g1 = open(numberLineToy, 1);
    (g1.el.querySelectorAll('[data-role="scene-topic"]')[1] as HTMLElement).click();
    expect([...g1.el.querySelectorAll<SVGElement>('[data-role="trick"]')].map(c => c.dataset.trick)).toEqual(['Add', 'Take away', 'Double', 'Make 10']);
    g1.v.destroy();
    const g2 = open(numberLineToy, 2);
    expect(g2.el.querySelectorAll('[data-role="fish"]')).toHaveLength(3);
    g2.v.destroy();
    const g3 = open(numberLineToy, 3);
    g3.el.querySelector('[data-jump="100"]')!.dispatchEvent(new Event('click'));
    expect(g3.el.querySelector('[data-role="trail"]')!.textContent).toMatch(/^\d+ \+ 100 = \d+$/);
    g3.v.destroy();
  });
});

describe('Explore differs per grade: Times Tables, Shape Spotter, Tick-Tock, Treasure Map, Mirror & Move', () => {
  const click = (el: HTMLElement, sel: string, n = 1) => { for (let i = 0; i < n; i++) el.querySelector(sel)!.dispatchEvent(new Event('click')); };
  const text = (el: HTMLElement, sel: string) => el.querySelector(sel)?.textContent ?? '';

  it('Times Tables: grade 2 fills boxes, grade 3 turns and breaks chocolate, grade 4 swaps, splits and multiplies three numbers', () => {
    const g2 = open(multiplyToy, 2);
    expect(g2.el.querySelectorAll('[data-role="box"]')).toHaveLength(2);
    expect(g2.el.querySelector('[data-role="turn"]')).toBeNull();
    g2.v.destroy();

    const g3 = open(multiplyToy, 3);
    expect(g3.el.querySelector('[data-role="box"]')).toBeNull();
    const tab = (name: string) => [...g3.el.querySelectorAll<HTMLElement>('[data-role="scene-topic"]')].find(b => b.textContent === name)!.click();
    tab('Break');
    click(g3.el, '[data-role="break"][data-col="5"]');
    expect(`${text(g3.el, '[data-role="sum"]')} ${text(g3.el, '[data-role="sum-total"]')}`).toBe('4 × 5 + 4 × 3 = 20 + 12 = 32');
    tab('Turn'); // starts at 3 rows x 7 columns
    click(g3.el, '[data-role="turn"]');
    expect(text(g3.el, '[data-role="sum"]')).toBe('7 × 3 = 21');
    g3.v.destroy();

    const g4 = open(multiplyToy, 4); // starts at 3 rows x 4 columns
    click(g4.el, '[data-role="swap"]');
    expect(text(g4.el, '[data-role="equation"]')).toBe('4 × 3 = 12');
    click(g4.el, '[data-role="split"]'); // 4 rows x 3 columns, split at 2
    expect(text(g4.el, '[data-role="split-line"]')).toBe('4 × 3 = 4 × 2 + 4 × 1 = 8 + 4 = 12');
    expect(g4.el.querySelectorAll('[data-role="dot"].bg-ocean')).toHaveLength(4);
    click(g4.el, '[data-role="chain"]');
    expect(text(g4.el, '[data-role="chain-line"]')).toBe('4 × 3 × 2 = 12 × 2 = 24');
    g4.v.destroy();
  });

  it('Shape Spotter: grade 1 has its own topics, grade 2 corners, circle and cube, grade 3 regular or irregular and faces', () => {
    const topics = (stage: Stage) => {
      const g = open(shapesToy, stage);
      const names = [...g.el.querySelectorAll('[data-role="scene-topic"]')].map(b => b.textContent);
      return { ...g, names };
    };
    const tab = (el: HTMLElement, name: string) => [...el.querySelectorAll<HTMLElement>('[data-role="scene-topic"]')].find(b => b.textContent === name)!.click();
    const g1 = topics(1);
    expect(g1.names).toEqual(['Corners', 'Things', 'Roll']);
    expect(g1.el.querySelector('[data-part]')).toBeNull();
    g1.v.destroy();

    const g2 = topics(2);
    expect(g2.names).toEqual(['Corners', 'Circle', 'Cube']);
    tab(g2.el, 'Circle');
    click(g2.el, '[data-part="boundary"]');
    expect(text(g2.el, '[data-role="scene-say"]')).toContain('boundary');
    tab(g2.el, 'Cube');
    click(g2.el, '[data-part="edges"]');
    expect(g2.el.querySelector('svg')!.textContent).toContain('12 edges');
    expect(g2.el.querySelector('svg')!.textContent).not.toContain('regular');
    g2.v.destroy();

    const g3 = topics(3);
    expect(g3.names).toEqual(['Regular', 'Faces']);
    click(g3.el, '[data-shape="hexagon"]');
    expect(g3.el.querySelector('svg')!.textContent).toContain('regular');
    g3.el.querySelector('[data-role="corner"]')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    expect(g3.el.querySelector('svg')!.textContent).toContain('irregular');
    g3.v.destroy();
  });

  it('Tick-Tock Time: grade 2 counts the long hand in 5s, grade 3 shows past and to', () => {
    const turn = (el: HTMLElement, n: number) => { for (let i = 0; i < n; i++) el.querySelector('[data-role="clock-face"] [role="slider"]')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp' })); };
    const picture = (el: HTMLElement) => [...el.querySelectorAll('svg text')].map(t => t.textContent);
    const g2 = open(clockToy, 2);
    turn(g2.el, 3);
    expect(picture(g2.el)).toContain('3 fives = 15 minutes');
    g2.v.destroy();
    const g3 = open(clockToy, 3);
    expect(picture(g3.el)).toEqual(expect.arrayContaining(['past', 'to']));
    turn(g3.el, 3);
    expect(picture(g3.el)).toContain('15 past 3');
    turn(g3.el, 6);
    expect(picture(g3.el)).toContain('15 to 4');
    g3.v.destroy();
  });

  it('Treasure Map: grade 2 writes and follows a move, grade 3 records a compass path', async () => {
    const settle = () => new Promise(r => setTimeout(r, 200)); // one step of the dog or boat
    const tab = (el: HTMLElement, name: string) => [...el.querySelectorAll<HTMLElement>('[data-role="scene-topic"]')].find(b => b.textContent === name)!.click();
    const g2 = open(treasureMapToy, 2);
    document.body.append(g2.el); // the dog only reports on a page that is on screen
    tab(g2.el, 'Move card');
    click(g2.el, '[data-role="move-right"]', 2);
    click(g2.el, '[data-role="move-down"]');
    expect(g2.el.querySelector('svg')!.textContent).toContain('2 right · 1 down');
    click(g2.el, '[data-role="plan-go"]');
    await vi.waitFor(() => expect(text(g2.el, '[data-role="scene-say"]')).toContain('You followed 2 right'), 3000);
    expect(g2.el.querySelector('[data-role="path"]')).toBeNull();
    g2.v.destroy();
    g2.el.remove();

    const g3 = open(treasureMapToy, 3);
    expect(g3.el.querySelector('[data-role="plan-go"]')).toBeNull();
    for (const way of ['east', 'east', 'south']) { click(g3.el, `[data-role="walk-${way}"]`); await settle(); }
    expect(text(g3.el, '[data-role="path"]')).toBe('2 east, 1 south');
    tab(g3.el, 'Compass'); // tapping the tab starts again
    expect(text(g3.el, '[data-role="path"]')).toBe('Your path');
    g3.v.destroy();
  });

  it('Mirror & Move: grade 1 turns, grade 2 folds and spins, grade 3 paints and places a mirror', () => {
    const topics = (stage: Stage) => {
      const g = open(mirrorMoveToy, stage);
      const names = [...g.el.querySelectorAll('[data-role="scene-topic"]')].map(b => b.textContent);
      const turn = g.el.querySelector('[data-role="turn-it"]') !== null;
      g.v.destroy();
      return { names, turn };
    };
    expect(topics(1)).toEqual({ names: [], turn: true });
    expect(topics(2)).toEqual({ names: ['Fold it', 'Spin it', 'Pond mirror'], turn: false });
    expect(topics(3)).toEqual({ names: ['Ink blot', 'Mirror stick'], turn: false });
  });
});
