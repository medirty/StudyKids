import { describe, it, expect } from 'vitest';
import { anglesToy } from '../../../src/toys/math/angles';
import { PLACES, pointsAfter, type AngleQuestion } from '../../../src/packs/math/angles';
import { THINGS, mouthOf } from '../../../src/toys/math/angles/shared';
import { toysFor } from '../../../src/content/registry';
import { mulberry32 } from '../../../src/core/rng';
import type { Stage, ToyContext } from '../../../src/core/types';

const mkCtx = (stage: Stage): ToyContext => ({
  stage, autoRead: false,
  speech: { speak: async () => {}, stop() {}, available: true },
  sfx: { tick() {}, success() {}, tryAgain() {} },
  celebrate() {},
});
const gen = (stage: Stage, n = 300, seed = 5) => anglesToy.generateQuestions(stage, n, mulberry32(seed));
const all = (el: HTMLElement, sel: string) => [...el.querySelectorAll<HTMLElement>(sel)];
const tapOn = (e: Element) => e.dispatchEvent(new Event('click'));
const labelled = (el: HTMLElement, name: string) => el.querySelector<HTMLElement>(`[aria-label="${name}"]`)!;
/** Lets the turtle finish (there is no animation in the test browser). */
const settle = () => new Promise(r => setTimeout(r, 0));

describe('meta and registry', () => {
  it('is a geometry toy for grades 2 and 3', () => {
    expect(anglesToy.meta.stages).toEqual([2, 3]);
    for (const g of [2, 3] as Stage[]) expect(toysFor('math', g).map(t => t.meta.id)).toContain('angles');
    expect(toysFor('math', 1).map(t => t.meta.id)).not.toContain('angles');
  });
});

describe('generateQuestions', () => {
  it.each([2, 3] as Stage[])('grade %i: the answer does the task, with a soft tip and note', stage => {
    for (const x of gen(stage)) {
      expect(x.options, x.prompt).toContain(x.target);
      expect(new Set(x.options).size).toBe(x.options.length);
      expect(x.tip.length).toBeGreaterThan(5);
      expect(x.note.length).toBeGreaterThan(5);
    }
  });

  it('grade 2 asks about turns, grade 3 about right angles', () => {
    expect(new Set(gen(2).map(x => x.kind))).toEqual(new Set(['turnSize', 'turnWay', 'turnPoint', 'makeTurn']));
    expect(new Set(gen(3).map(x => x.kind))).toEqual(new Set(['compare', 'openMouth', 'corners']));
  });

  it('turn answers agree with the picture', () => {
    for (const x of gen(2, 400)) {
      if (x.kind === 'turnSize' && x.view.type === 'turn') {
        const d = Math.abs(x.view.delta);
        expect(x.target).toBe(d === 90 ? 'quarter turn' : d === 180 ? 'half turn' : 'whole turn');
      }
      if (x.kind === 'turnWay' && x.view.type === 'turn') expect(x.target).toBe(x.view.delta > 0 ? 'clockwise' : 'anticlockwise');
      if (x.view.type === 'point') {
        const m = x.prompt.match(/makes a (quarter|half) turn (clockwise|anticlockwise)/)!;
        expect(x.view.delta).toBe((m[1] === 'quarter' ? 90 : 180) * (m[2] === 'clockwise' ? 1 : -1));
        const dirs = ['up', 'right', 'down', 'left'];
        expect(x.target).toBe(PLACES[dirs.indexOf(pointsAfter(x.view.start, x.view.delta))]);
      }
    }
  });

  it('pointsAfter works clockwise and anticlockwise', () => {
    expect(pointsAfter(0, 90)).toBe('right');
    expect(pointsAfter(0, -90)).toBe('left');
    expect(pointsAfter(90, 180)).toBe('left');
    expect(pointsAfter(270, 90)).toBe('up');
  });

  it('grade 3 answers agree with the picture', () => {
    for (const x of gen(3, 400)) {
      if (x.view.type === 'mouth') expect(x.target).toBe(mouthOf(x.view.deg));
      if (x.view.type === 'open') {
        expect(mouthOf(Number(x.target))).toBe(x.view.want);
        expect(mouthOf(x.view.start), 'the mouth does not start solved').not.toBe(x.view.want);
      }
      if (x.view.type === 'corners') {
        expect([...x.view.order].sort()).toEqual([0, 1, 2, 3, 4, 5]);
        expect(x.target).toBe('book, window, door');
      }
    }
  });
});

describe('check', () => {
  it('accepts the right answer and gives a soft hint for a wrong one', () => {
    for (const stage of [2, 3] as Stage[]) for (const x of gen(stage, 60)) {
      expect(anglesToy.check(x, x.target).correct).toBe(true);
      const r = anglesToy.check(x, x.options.find(o => o !== x.target)!);
      expect(r.correct).toBe(false);
      expect(r.hint).toBe(x.tip);
      expect(anglesToy.check(x, null).correct).toBe(false);
    }
  });

  it('accepts any mouth of the asked kind', () => {
    const q = gen(3).find(x => x.view.type === 'open' && x.view.want === 'bigger')!;
    for (const deg of ['105', '150']) expect(anglesToy.check(q, deg).correct).toBe(true);
    expect(anglesToy.check(q, '90').correct).toBe(false);
  });
});

describe('challenge view', () => {
  const render = (stage: Stage, q: AngleQuestion) => {
    const el = document.createElement('div');
    return { el, v: anglesToy.renderChallenge(el, q, mkCtx(stage)) };
  };

  it('draws a scene with nothing chosen and nothing marked', () => {
    for (const stage of [2, 3] as Stage[]) for (const x of gen(stage, 60)) {
      const { el, v } = render(stage, x);
      expect(all(el, '[data-role="scene"]')).toHaveLength(1);
      expect(all(el, '[aria-pressed="true"]')).toHaveLength(0);
      expect(v.hasAnswer!()).toBe(false);
      expect(v.getAnswer()).toBeNull();
      v.destroy();
    }
  });

  it('the pictures are the answer buttons', () => {
    for (const x of gen(2, 60).filter(y => y.kind !== 'makeTurn')) {
      const { el, v } = render(2, x);
      tapOn(all(el, '[data-role="game-pick"]')[0]);
      expect(x.options).toContain(v.getAnswer());
      v.destroy();
    }
  });

  it('counts the quarter turns the child makes', async () => {
    const { el, v } = render(2, gen(2).find(x => x.kind === 'makeTurn')!);
    for (let i = 0; i < 2; i++) { tapOn(el.querySelector('[data-role="game-add"]')!); await settle(); }
    expect(v.getAnswer()).toBe('2');
    v.destroy();
  });

  it('opens the crocodile mouth with the arrow keys', () => {
    const q = gen(3).find(x => x.view.type === 'open' && x.view.want === 'right')!;
    const { el, v } = render(3, q);
    for (let i = 0; i < 3; i++) el.querySelector('[data-role="croc"]')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp' }));
    expect(v.getAnswer()).toBe('90');
    v.destroy();
  });

  it('lists every thing the child picked', () => {
    const { el, v } = render(3, gen(3).find(x => x.kind === 'corners')!);
    for (const name of ['door', 'book', 'window']) tapOn(labelled(el, name));
    expect(v.getAnswer()).toBe('book, window, door');
    v.destroy();
  });
});

describe('explore teaches what challenge asks', () => {
  const open = (stage: Stage) => { const el = document.createElement('div'); const v = anglesToy.explore(el, mkCtx(stage)); return { el, v }; };
  const line = (el: HTMLElement) => el.querySelector('[data-role="scene-say"]')!.textContent;

  it('grade 2 counts quarter turns and shows which way is clockwise', async () => {
    const { el, v } = open(2);
    for (let i = 0; i < 2; i++) { tapOn(labelled(el, 'Turn the turtle')); await settle(); }
    expect(line(el)).toContain('half turn');
    all(el, '[data-role="scene-topic"]')[1].click();
    tapOn(labelled(el, 'anticlockwise'));
    expect(line(el)).toContain('Anticlockwise');
    v.destroy();
  });

  it('grade 3 compares a mouth and things with a square corner', async () => {
    const { el, v } = open(3);
    const croc = () => el.querySelector('[data-role="croc"]')!;
    for (let i = 0; i < 3; i++) croc().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp' }));
    expect(line(el)).toContain('A right angle');
    all(el, '[data-role="scene-topic"]')[1].click();
    for (const t of THINGS) {
      tapOn(labelled(el, t.name));
      await settle();
      expect(line(el)).toContain(t.square ? 'fits. It has a square corner' : 'does not fit');
    }
    v.destroy();
  });
});
