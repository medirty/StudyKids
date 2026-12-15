import { describe, it, expect } from 'vitest';
import { anglesToy } from '../../../src/toys/math/angles';
import { pointsAfter } from '../../../src/packs/math/angles';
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
const $ = (el: HTMLElement, role: string) => el.querySelector<HTMLElement>(`[data-role="${role}"]`)!;
const all = (el: HTMLElement, role: string) => [...el.querySelectorAll<HTMLElement>(`[data-role="${role}"]`)];

describe('meta and registry', () => {
  it('is a geometry toy for grades 2 and 3', () => {
    expect(anglesToy.meta.stages).toEqual([2, 3]);
    for (const g of [2, 3] as Stage[]) expect(toysFor('math', g).map(t => t.meta.id)).toContain('angles');
    expect(toysFor('math', 1).map(t => t.meta.id)).not.toContain('angles');
  });
});

describe('generateQuestions', () => {
  it.each([2, 3] as Stage[])('grade %i: answer is among 2-4 unique options, with a soft tip and note', stage => {
    for (const x of gen(stage)) {
      expect(x.options, x.prompt).toContain(x.target);
      expect(new Set(x.options).size).toBe(x.options.length);
      expect(x.options.length).toBeGreaterThanOrEqual(2);
      expect(x.options.length).toBeLessThanOrEqual(4);
      expect(x.tip.length).toBeGreaterThan(5);
      expect(x.note.length).toBeGreaterThan(5);
    }
  });

  it('grade 2 asks about turns, grade 3 about right angles', () => {
    expect(new Set(gen(2).map(x => x.kind))).toEqual(new Set(['turnSize', 'turnWay', 'turnPoint', 'turnCount']));
    expect(new Set(gen(3).map(x => x.kind))).toEqual(new Set(['compare', 'rightThing']));
  });

  it('turn answers agree with the picture', () => {
    for (const x of gen(2, 400)) {
      if (x.kind === 'turnSize' && x.view?.type === 'turn') {
        const d = Math.abs(x.view.delta);
        expect(x.target).toBe(d === 90 ? 'quarter turn' : d === 180 ? 'half turn' : 'whole turn');
      }
      if (x.kind === 'turnWay' && x.view?.type === 'turn') expect(x.target).toBe(x.view.delta > 0 ? 'clockwise' : 'anticlockwise');
      if (x.kind === 'turnPoint') {
        const start = (x.view as { start: number }).start;
        const m = x.prompt.match(/makes a (quarter|half) turn (clockwise|anticlockwise)/)!;
        const delta = (m[1] === 'quarter' ? 90 : 180) * (m[2] === 'clockwise' ? 1 : -1);
        expect(x.target).toBe(pointsAfter(start, delta));
      }
    }
  });

  it('pointsAfter works clockwise and anticlockwise', () => {
    expect(pointsAfter(0, 90)).toBe('right');
    expect(pointsAfter(0, -90)).toBe('left');
    expect(pointsAfter(90, 180)).toBe('left');
    expect(pointsAfter(270, 90)).toBe('up');
  });

  it('angle answers agree with the picture', () => {
    for (const x of gen(3, 400).filter(y => y.kind === 'compare')) {
      const deg = (x.view as { deg: number }).deg;
      expect(x.target).toBe(deg < 90 ? 'smaller than a right angle' : deg === 90 ? 'the same as a right angle' : 'bigger than a right angle');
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
});

describe('challenge view', () => {
  it('shows the picture and does not mark the answer', () => {
    for (const stage of [2, 3] as Stage[]) for (const x of gen(stage, 60)) {
      const el = document.createElement('div');
      const v = anglesToy.renderChallenge(el, x, mkCtx(stage));
      expect(all(el, 'angle-picture')).toHaveLength(x.view ? 1 : 0);
      expect(el.innerHTML).not.toContain('is-selected');
      expect(v.getAnswer()).toBeNull();
      all(el, 'choice')[0].click();
      expect(v.getAnswer()).toBe(x.options[0]);
      v.destroy();
    }
  });
});

describe('explore teaches what challenge asks', () => {
  const open = (stage: Stage) => { const el = document.createElement('div'); const v = anglesToy.explore(el, mkCtx(stage)); return { el, v }; };

  it('turns the arrow and says where it points', () => {
    const { el, v } = open(2);
    expect($(el, 'turn-verdict').textContent).toContain('points up');
    $(el, 'turn-quarter-cw').click();
    expect($(el, 'turn-verdict').textContent).toContain('quarter turn clockwise');
    expect($(el, 'turn-verdict').textContent).toContain('points right');
    $(el, 'turn-quarter-ccw').click(); $(el, 'turn-quarter-ccw').click();
    expect($(el, 'turn-verdict').textContent).toContain('points left');
    $(el, 'turn-half').click();
    expect($(el, 'turn-verdict').textContent).toContain('2 quarter turns');
    expect($(el, 'turn-verdict').textContent).toContain('points right');
    $(el, 'turn-whole').click();
    expect($(el, 'turn-verdict').textContent).toContain('4 quarter turns');
    $(el, 'turn-reset').click();
    expect($(el, 'turn-verdict').textContent).toContain('points up');
    expect(all(el, 'angle-verdict')).toHaveLength(0);
    v.destroy();
  });

  it('grade 3 opens an angle and compares it with a right angle', () => {
    const { el, v } = open(3);
    expect($(el, 'angle-verdict').textContent).toContain('smaller than a right angle');
    $(el, 'angle-up').click(); $(el, 'angle-up').click();
    expect($(el, 'angle-verdict').textContent).toContain('right angle!');
    $(el, 'angle-up').click();
    expect($(el, 'angle-verdict').textContent).toContain('bigger than a right angle');
    v.destroy();
  });

  it('has a "Good to know" card for each grade', () => {
    const g2 = open(2); const t2 = $(g2.el, 'learn').textContent!;
    for (const w of ['half turn', 'quarter turn', 'Clockwise', 'Anticlockwise']) expect(t2).toContain(w);
    const g3 = open(3); const t3 = $(g3.el, 'learn').textContent!;
    for (const w of ['right angle', 'smaller', 'bigger', 'square corner']) expect(t3.toLowerCase()).toContain(w);
    g2.v.destroy(); g3.v.destroy();
  });
});
