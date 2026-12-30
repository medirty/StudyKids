import { describe, it, expect } from 'vitest';
import { measureItToy, type MeasureQuestion } from '../../../src/toys/math/measureIt';
import { toysFor } from '../../../src/content/registry';
import { mulberry32 } from '../../../src/core/rng';
import type { Stage, ToyContext } from '../../../src/core/types';

const mkCtx = (stage: Stage): ToyContext => ({
  stage, autoRead: false,
  speech: { speak: async () => {}, stop() {}, available: true },
  sfx: { tick() {}, success() {}, tryAgain() {} },
  celebrate() {},
});
const GRADES = [1, 2, 3] as const;
const gen = (g: Stage, n = 300, seed = g) => measureItToy.generateQuestions(g, n, mulberry32(seed));
const kinds = (qs: MeasureQuestion[]) => new Set(qs.map(x => x.kind));
const $ = (el: HTMLElement, role: string) => el.querySelector<HTMLElement>(`[data-role="${role}"]`)!;
const all = (el: HTMLElement, role: string) => [...el.querySelectorAll<HTMLElement>(`[data-role="${role}"]`)];

describe('meta and registry', () => {
  it('covers grades 1-3 in geometry and measure', () => {
    expect(measureItToy.meta.id).toBe('measureIt');
    expect(measureItToy.meta.stages).toEqual([1, 2, 3]);
    for (const g of GRADES) expect(toysFor('math', g).map(t => t.meta.id)).toContain('measureIt');
  });
});

describe('generateQuestions', () => {
  it('every question has its answer among 2-4 unique options, and a soft tip and note', () => {
    for (const g of GRADES) for (const x of gen(g)) {
      expect(x.options, x.prompt).toContain(x.target);
      expect(new Set(x.options).size, x.prompt).toBe(x.options.length);
      expect(x.options.length, x.prompt).toBeGreaterThanOrEqual(2);
      expect(x.options.length, x.prompt).toBeLessThanOrEqual(4);
      expect(x.tip.length).toBeGreaterThan(5);
      expect(x.note.length).toBeGreaterThan(5);
    }
  });

  it('grade 1: compare words, a jug, and measuring tools (no thermometer yet)', () => {
    expect(kinds(gen(1))).toEqual(new Set(['compare', 'jugLevel', 'chooseTool', 'seesaw', 'train', 'halfJug', 'toolGame']));
    for (const x of gen(1).filter(y => y.kind === 'chooseTool')) expect(x.options).not.toContain('thermometer');
    const words = gen(1).filter(y => y.kind === 'compare').map(y => y.prompt).join(' ');
    for (const w of ['longer', 'heavier', 'holds more']) expect(words).toContain(w);
  });

  it('grade 2: rulers, scales, mass, capacity and a sensible length', () => {
    expect(kinds(gen(2))).toEqual(new Set(['compare', 'massStuff', 'capHalf', 'lineRead', 'lineEnd', 'scaleRead', 'sensible', 'bridge', 'pourMl']));
    const text = gen(2).filter(y => y.kind === 'compare').map(y => y.prompt).join(' ');
    expect(text).toContain('more mass');
    expect(text).toContain('greater capacity');
    for (const x of gen(2).filter(y => y.kind === 'sensible')) expect(x.options.join(' ')).not.toMatch(/ km|\bg\b|\bml\b/);
  });

  it('grade 3: scales, estimates, units, conversions and the thermometer', () => {
    expect(kinds(gen(3))).toEqual(new Set(['scaleRead', 'sensible', 'bestUnit', 'convert', 'unitCompare', 'chooseTool', 'order']));
    expect(gen(3).some(x => x.kind === 'chooseTool' && x.options.includes('thermometer'))).toBe(true);
    expect(gen(3).some(x => x.kind === 'scaleRead' && x.scale!.unit === '°C')).toBe(true);
  });

  it('ruler and scale answers agree with the picture', () => {
    for (const g of [2, 3] as Stage[]) for (const x of gen(g, 400).filter(y => y.kind === 'scaleRead' || y.kind === 'lineRead')) {
      const v = x.scale!.value!;
      expect(x.target.startsWith(String(v)), x.prompt).toBe(true);
      expect(v % x.scale!.step).toBe(0);
      expect(v).toBeLessThanOrEqual(x.scale!.max);
    }
    for (const x of gen(2, 400).filter(y => y.kind === 'lineEnd')) {
      expect(x.scale!.value).toBeUndefined();
      expect(x.prompt).toContain(`${x.target} cm`);
    }
  });

  it('conversions and unit comparisons add up', () => {
    for (const x of gen(3, 400).filter(y => y.kind === 'convert')) {
      const [n, big] = x.prompt.match(/in (\d+) (\w+)/)!.slice(1);
      expect(Number(x.target)).toBe(Number(n) * (big === 'm' ? 100 : 1000));
    }
    for (const x of gen(3, 400).filter(y => y.kind === 'unitCompare')) {
      const [a, b] = x.prompt.match(/: (.+) or (.+)\?/)!.slice(1);
      expect(x.options.sort()).toEqual([a, b].sort());
    }
  });

  it('half full is half of the capacity', () => {
    for (const x of gen(2, 400).filter(y => y.kind === 'capHalf')) {
      expect(Number(x.target.split(' ')[0]) * 2).toBe(Number(x.prompt.match(/holds (\d+) ml/)![1]));
    }
  });
});

describe('check', () => {
  it('accepts the right answer and gives a soft hint for a wrong one', () => {
    for (const g of GRADES) for (const x of gen(g, 60)) {
      expect(measureItToy.check(x, x.target).correct).toBe(true);
      const wrong = x.options.find(o => o !== x.target)!;
      const r = measureItToy.check(x, wrong);
      expect(r.correct).toBe(false);
      expect(r.hint).toBe(x.tip);
      expect(measureItToy.check(x, null).correct).toBe(false);
    }
  });
});

describe('challenge view', () => {
  it('draws the picture a question needs, with nothing chosen yet', () => {
    for (const g of [1, 2, 3] as Stage[]) for (const x of gen(g, 80).filter(y => y.scale || y.jug !== undefined)) {
      const el = document.createElement('div');
      const v = measureItToy.renderChallenge(el, x, mkCtx(g));
      expect(all(el, 'scene')).toHaveLength(1);
      expect(el.querySelector('[aria-pressed="true"]')).toBeNull();
      expect(v.getAnswer()).toBeNull();
      el.querySelector('.mi-tap')!.dispatchEvent(new Event('click'));
      expect(v.getAnswer()).toBe(x.options[0]);
      v.destroy();
    }
  });

  it('makes Check wait until the scene has acted out the answer', () => {
    for (const g of GRADES) for (const x of gen(g, 40).filter(y => y.scale || y.jug !== undefined)) {
      const el = document.createElement('div');
      const v = measureItToy.renderChallenge(el, x, mkCtx(g));
      el.querySelector('.mi-tap')!.dispatchEvent(new Event('click'));
      v.getAnswer();
      expect(v.settle!(), x.kind).toBeInstanceOf(Promise);
      v.destroy();
    }
  });
});

describe('scene games', () => {
  it('keeps both things to choose again after a wrong comparison', async () => {
    const x = gen(1, 60).find(y => y.kind === 'compare')!;
    const el = document.createElement('div');
    const v = measureItToy.renderChallenge(el, x, mkCtx(1));
    const wrong = x.options.find(o => o !== x.target)!.replace(/^(a|an) /, '');
    el.querySelector(`.mi-tap[aria-label="${wrong}"]`)!.dispatchEvent(new Event('click'));
    v.getAnswer();
    await v.settle!();
    expect(el.querySelectorAll('.mi-tap')).toHaveLength(2);
    v.destroy();
  });

  it('draws a scene and can show the right answer for every game', { timeout: 60000 }, async () => { // heavy: 360 scenes, twice
    for (const g of GRADES) for (const x of gen(g, 120)) {
      const el = document.createElement('div');
      const v = measureItToy.renderChallenge(el, x, mkCtx(g));
      expect(all(el, 'scene'), x.kind).toHaveLength(1);
      v.destroy();
      const shown = await measureItToy.demonstrate!(el, x, mkCtx(g));
      expect(all(el, 'scene'), x.kind).toHaveLength(1);
      shown.destroy();
    }
  });

  it('accepts any train that is longer than the orange one', () => {
    for (const x of gen(1).filter(y => y.kind === 'train')) {
      expect(measureItToy.check(x, '9 cars').correct).toBe(true);
      expect(measureItToy.check(x, x.given!).correct).toBe(false);
    }
  });
});

describe('explore teaches what challenge asks', () => {
  const open = (g: Stage) => { const el = document.createElement('div'); const v = measureItToy.explore(el, mkCtx(g)); return { el, v }; };
  const topic = (el: HTMLElement, name: string) => all(el, 'scene-topic').find(b => b.textContent!.includes(name))!.click();
  const tapOn = (el: HTMLElement, label: string) => el.querySelector(`.mi-tap[aria-label="${label}"]`)!.dispatchEvent(new Event('click'));
  const said = (el: HTMLElement) => $(el, 'scene-say').textContent;

  it('grade 1: longer, heavier and holds more words, a jug, and the tools', () => {
    const { el, v } = open(1);
    topic(el, 'Compare');
    tapOn(el, 'pencil'); tapOn(el, 'bus');
    expect(said(el)).toBe('The bus is longer.');
    all(el, 'scene-sub')[1].click();
    tapOn(el, 'apple'); tapOn(el, 'dog');
    expect(said(el)).toBe('The dog is heavier.');
    all(el, 'scene-sub')[2].click();
    tapOn(el, 'cup'); tapOn(el, 'bath');
    expect(said(el)).toBe('The bath holds more.');
    topic(el, 'How full');
    tapOn(el, 'empty');
    expect(said(el)).toBe('Empty. No water at all.');
    topic(el, 'Tools');
    tapOn(el, 'scales');
    expect(said(el)).toBe('Scales tell how heavy the cat is.');
    expect(el.querySelector('.mi-tap[aria-label="thermometer"]')).toBeNull();
    v.destroy();
  });

  it('grade 2: ruler, scale, mass, a sensible size and the stairs, with no old cards', () => {
    const { el, v } = open(2);
    expect(said(el)).toContain('Hoho will walk along it');
    for (const thing of ['crayon', 'worm', 'brush']) expect(el.querySelector(`.mi-tap[aria-label="${thing}"]`)).not.toBeNull();
    // the things to pick are pictures inside the scene, not cards under it
    for (const pick of all(el, 'scene-pick')) expect(pick.closest('svg')).not.toBeNull();
    topic(el, 'Mass');
    tapOn(el, 'Pull the block');
    expect(said(el)).toContain('More mass');
    topic(el, 'Scales');
    expect(all(el, 'scene-sub')).toHaveLength(0);
    expect(el.querySelector('.mi-tap[aria-label="➗ Half"]')).not.toBeNull();
    topic(el, 'How big');
    tapOn(el, 'pencil');
    expect(said(el)).toBe('The pencil is about 15 centimetres.');
    topic(el, 'Stairs');
    expect(el.querySelector('.mi-tap[aria-label="Step metre"]')).not.toBeNull();
    expect(el.querySelector('.mi-tap[aria-label="Step kilometre"]')).toBeNull();
    for (const old of ['unit-chip', 'stair-step']) expect(all(el, old)).toHaveLength(0);
    v.destroy();
  });

  it('grade 3: scales with a thermometer, sizes, ribbons, the stairs and the thermometer tool, with no old cards', () => {
    const { el, v } = open(3);
    topic(el, 'Scales');
    expect(all(el, 'scene-sub').map(b => b.textContent)).toEqual(['🌡️ Hot', '⚖️ Grams', '🫗 Water']);
    topic(el, 'Which is more');
    tapOn(el, '1 m');
    expect(said(el)).toContain('1 metre is 100 centimetres');
    topic(el, 'Tools');
    tapOn(el, 'thermometer');
    expect(said(el)).toContain('how hot the drink is');
    topic(el, 'Stairs');
    expect(all(el, 'scene-sub')).toHaveLength(3);
    expect(el.querySelector('.mi-tap[aria-label="Step kilometre"]')).not.toBeNull();
    for (const old of ['unit-chip', 'stair-step']) expect(all(el, old)).toHaveLength(0);
    v.destroy();
  });
});
