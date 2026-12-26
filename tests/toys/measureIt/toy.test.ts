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
  it('shows the ruler, scale or jug a question needs, without marking the answer', () => {
    for (const g of [1, 2, 3] as Stage[]) for (const x of gen(g, 80).filter(y => y.scale || y.jug !== undefined)) {
      const el = document.createElement('div');
      const v = measureItToy.renderChallenge(el, x, mkCtx(g));
      expect(all(el, 'scale').length + all(el, 'jug').length).toBe(1);
      expect(el.innerHTML).not.toContain('is-selected');
      expect(v.getAnswer()).toBeNull();
      all(el, 'choice')[0].click();
      expect(v.getAnswer()).toBe(x.options[0]);
      v.destroy();
    }
  });
});

describe('scene games', () => {
  const games = ['seesaw', 'train', 'halfJug', 'toolGame', 'bridge', 'pourMl', 'order'];
  it('draws a scene and can show the right answer for every game', async () => {
    for (const g of GRADES) for (const x of gen(g, 120).filter(y => games.includes(y.kind))) {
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

  it('grade 1: longer, heavier and holds more words, a jug, and the tools', () => {
    const { el, v } = open(1);
    expect(all(el, 'ladder-chip')).toHaveLength(0); // pick the topic first
    expect($(el, 'ladder-intro').textContent).toContain('First pick');
    all(el, 'fam-chip')[0].click();
    expect($(el, 'ladder-intro').textContent).toContain('Length tells how long');
    all(el, 'ladder-chip')[2].click();
    expect($(el, 'ladder-verdict').textContent).toBe('A book is longer than a pencil and it is shorter than a bed.');
    all(el, 'fam-chip')[1].click();
    all(el, 'ladder-chip')[1].click();
    expect($(el, 'ladder-verdict').textContent).toContain('is heavier than a feather');
    all(el, 'fam-chip')[2].click();
    all(el, 'ladder-chip')[1].click();
    expect($(el, 'ladder-verdict').textContent).toContain('holds more than a spoon');
    all(el, 'jug-chip')[0].click();
    expect($(el, 'jug-verdict').textContent).toBe('The jug is empty.');
    all(el, 'tool-chip')[1].click();
    expect($(el, 'tool-verdict').textContent).toContain('Scales measure how heavy');
    expect(all(el, 'tool-chip')).toHaveLength(3);
    v.destroy();
  });

  it('grade 3 staircase: the very first tap on a step speaks that step, not the one before', () => {
    const said: string[] = [];
    const ctx: ToyContext = { ...mkCtx(3), autoRead: true, speech: { speak: async (t: string) => { said.push(t); }, stop() {}, available: true } };
    const el = document.createElement('div');
    const v = measureItToy.explore(el, ctx);
    $(el, 'stair-all').click();
    said.length = 0;
    all(el, 'stair-step')[1].click(); // hm
    expect(said.at(-1)).toContain('2 kilometres is 20 hectometres');
    all(el, 'stair-step')[3].click(); // m
    expect(said.at(-1)).toContain('2 kilometres is 2,000 metres');
    v.destroy();
  });

  it('grade 2: ruler, scale, mass, capacity and a sensible size', () => {
    const { el, v } = open(2);
    all(el, 'fam-chip')[1].click();
    expect($(el, 'ladder-intro').textContent).toContain('Mass is how much stuff');
    all(el, 'ladder-chip')[3].click();
    expect($(el, 'ladder-verdict').textContent).toContain('has more mass than');
    expect($(el, 'ruler-verdict').textContent).toContain('stops at 7');
    $(el, 'ruler-up').click();
    expect($(el, 'ruler-verdict').textContent).toContain('8 cm (centimetres) long');
    expect($(el, 'scale-verdict').textContent).toBe('Each small step is 10 ml (millilitres). The bar reaches 30 ml (millilitres).');
    expect(all(el, 'scale-chip')).toHaveLength(0); // the ruler card already covers the ruler
    expect($(el, 'ladder-verdict').textContent).toContain('Mass is how much stuff is inside');
    all(el, 'unit-chip')[2].click();
    expect($(el, 'unit-verdict').textContent).toContain('ml means millilitres');
    all(el, 'mass-chip')[0].click();
    expect($(el, 'mass-pics').textContent).toContain('more mass');
    expect($(el, 'mass-verdict').textContent).toContain('has more mass than a big balloon');
    expect($(el, 'cap-verdict').textContent).toContain('capacity is 400 ml');
    all(el, 'cap-state')[1].click();
    expect($(el, 'cap-verdict').textContent).toBe('Half of 400 is 200. Half full is 200 ml (millilitres).');
    all(el, 'thing-chip')[1].click();
    expect($(el, 'thing-verdict').textContent).toContain('about 15 cm');
    expect(all(el, 'stair-step').map(b => b.textContent)).toEqual(['m', 'cm']);
    expect($(el, 'stair-link').textContent).toBe('↓ 1 m = 100 cm');
    all(el, 'stair-step')[1].click();
    expect($(el, 'stair-verdict').textContent).toContain('2 m (metres) = 200 cm (centimetres)');
    expect(all(el, 'stair-value').map(b => b.textContent)).toEqual(['2 m (metres)', '200 cm (centimetres)']);
    $(el, 'stair-amount-up').click();
    expect(all(el, 'stair-value')[1].textContent).toBe('300 cm (centimetres)');
    v.destroy();
  });

  it('grade 3: scales with a thermometer, sizes, conversions and the thermometer tool', () => {
    const { el, v } = open(3);
    all(el, 'scale-chip')[2].click();
    expect($(el, 'scale-verdict').textContent).toBe('Each small step is 2°C (degrees Celsius). The bar reaches 6°C (degrees Celsius).');
    expect(all(el, 'thing-chip')).toHaveLength(0);
    all(el, 'thing-fam')[1].click();
    expect($(el, 'thing-intro').textContent).toContain('Mass is how much stuff');
    all(el, 'thing-chip')[0].click();
    expect($(el, 'thing-verdict').textContent).toContain('Use g (grams) for light things');
    expect(all(el, 'stair-step').map(b => b.textContent)).toEqual(['km', 'm', 'cm']);
    all(el, 'stair-fam')[1].click();
    expect(all(el, 'stair-step').map(b => b.textContent)).toEqual(['kg', 'g']);
    all(el, 'stair-step')[1].click();
    expect($(el, 'stair-verdict').textContent).toContain('2 kg (kilograms) = 2,000 g (grams)');
    $(el, 'stair-all').click();
    expect(all(el, 'stair-step').map(b => b.textContent)).toEqual(['kg', 'hg', 'dag', 'g', 'dg', 'cg', 'mg']);
    all(el, 'stair-step')[6].click();
    expect($(el, 'stair-verdict').textContent).toContain('2 kg (kilograms) = 2,000,000 mg (milligrams)');
    all(el, 'conv-chip')[2].click();
    expect($(el, 'conv-verdict').textContent).toBe('1 kg (kilogram) = 1000 g (grams). 2 kg (kilograms) = 2000 g (grams). 3 kg (kilograms) = 3000 g (grams).');
    expect(all(el, 'tool-chip')).toHaveLength(4);
    all(el, 'tool-chip')[3].click();
    expect($(el, 'tool-verdict').textContent).toContain('hot or cold');
    v.destroy();
  });
});
