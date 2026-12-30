import { fitted } from '../../../src/toys/math/measureIt/grade1';
import { createStage } from '../../../src/toys/math/measureIt/stage';
import { describe, it, expect, vi } from 'vitest';
import { shapesToy, SHAPES, type FindQuestion, type QuizQuestion, type ShapeId } from '../../../src/toys/math/shapes';
import { toysFor } from '../../../src/content/registry';
import { mulberry32 } from '../../../src/core/rng';
import type { ToyContext } from '../../../src/core/types';

const IDS = Object.keys(SHAPES) as ShapeId[];
const POLYGONS = ['pentagon', 'hexagon', 'octagon'];
const GRADE1 = IDS.filter(i => !POLYGONS.includes(i));
const q = (target: ShapeId, options: ShapeId[] = ['circle', 'triangle', 'square', 'rectangle']): FindQuestion =>
  ({ id: 'q1', prompt: `Find the ${SHAPES[target].name}`, target, options });
// Grades 1-3 play on the scene (mode main); grades 4-6 keep the tile page.
const mkCtx = (autoRead = false, stage: ToyContext['stage'] = 1): ToyContext & { spoken: string[]; ticks: number } => {
  const c = {
    stage, autoRead, spoken: [] as string[], ticks: 0,
    speech: { speak: async (t: string) => { c.spoken.push(t); }, stop() {}, available: true },
    sfx: { tick: () => { c.ticks++; }, success() {}, tryAgain() {} },
    celebrate() {},
  };
  return c;
};
const tiles = (el: HTMLElement) => [...el.querySelectorAll<HTMLElement>('[data-role="shape"]')];
const tile = (el: HTMLElement, id: string) => el.querySelector<HTMLElement>(`[data-role="shape"][data-shape="${id}"]`)!;
const text = (el: HTMLElement, role: string) => el.querySelector(`[data-role="${role}"]`)!.textContent;
const part = (el: HTMLElement, sel: string) => el.querySelector(sel)!;
const tap = (el: HTMLElement, sel: string) => { part(el, sel).dispatchEvent(new Event('click')); };
const picks = (el: HTMLElement) => [...el.querySelectorAll<SVGElement>('[data-role="game-pick"]')];
const tab = (el: HTMLElement, name: string) => [...el.querySelectorAll<HTMLElement>('[data-role="scene-topic"]')].find(b => b.textContent === name)!.click();
const tappable = (el: HTMLElement) => [...el.querySelectorAll<SVGElement>('svg [data-shape]')].map(e => e.dataset.shape!);
const litSides = (el: HTMLElement) => el.querySelectorAll('[data-role="side"][data-lit="true"]').length;

describe('meta, registry, table', () => {
  it('has meta', () => {
    expect(shapesToy.meta.id).toBe('shapes');
    expect(shapesToy.meta.subject).toBe('math');
    expect(shapesToy.meta.stages).toEqual([1, 2, 3, 4, 5, 6]);
    expect(shapesToy.meta.title).toBe('Shape Spotter');
    expect(shapesToy.meta.icon).toBe('🔺');
    expect(toysFor('math', 1).map(t => t.meta.id)).toContain('shapes');
    expect(toysFor('math', 6).map(t => t.meta.id)).toContain('shapes');
  });
  it('defines all thirteen shapes with a fact', () => {
    expect([...IDS].sort()).toEqual(['circle', 'cone', 'cube', 'cuboid', 'cylinder', 'hexagon', 'octagon', 'pentagon', 'pyramid', 'rectangle', 'sphere', 'square', 'triangle']);
    for (const id of IDS) {
      expect(SHAPES[id].fact.length).toBeGreaterThan(8);
      expect(SHAPES[id].name.length).toBeGreaterThan(2);
      expect(SHAPES[id].dim).toBe(['circle', 'triangle', 'square', 'rectangle', ...POLYGONS].includes(id) ? 2 : 3);
    }
    expect(SHAPES.triangle.fact).toBe('A triangle has 3 sides and 3 corners.');
    expect(SHAPES.square.fact).toBe('A square has 4 equal sides and 4 corners.');
    expect(SHAPES.sphere.fact).toBe('A sphere is round like a ball. It can roll.');
  });
});

describe('generateQuestions', () => {
  it('options contain target, 4 unique ids, same dimension; prompt', () => {
    const qs = shapesToy.generateQuestions(1, 200, mulberry32(5)) as FindQuestion[];
    expect(qs.length).toBe(200);
    for (const x of qs) {
      expect(x.options.length).toBe(4);
      expect(new Set(x.options).size).toBe(4);
      expect(x.options).toContain(x.target);
      expect(new Set(x.options.map(o => SHAPES[o].dim)).size).toBe(1);
      expect(x.prompt).toBe(`Find the ${SHAPES[x.target].name}`);
    }
    expect(new Set(qs.map(x => x.id)).size).toBe(200);
    expect(new Set(qs.map(x => x.target)).size).toBe(10);
  });
  it('is deterministic', () => {
    expect(shapesToy.generateQuestions(1, 10, mulberry32(9))).toEqual(shapesToy.generateQuestions(1, 10, mulberry32(9)));
  });
});

describe('check / describe / explain', () => {
  it('equality', () => { expect(shapesToy.check(q('square'), 'square')).toEqual({ correct: true }); });
  it('wrong gives target fact', () => {
    expect(shapesToy.check(q('triangle'), 'square')).toEqual({ correct: false, hint: 'A triangle has 3 sides and 3 corners.' });
  });
  it('null answer', () => {
    expect(shapesToy.check(q('triangle'), null)).toEqual({ correct: false, hint: 'Tap a shape first!' });
    expect(shapesToy.describeAnswer(q('triangle'), null)).toBe('nothing yet');
    const e = shapesToy.explain(q('triangle'), null);
    expect(e.how).toBe('A triangle has 3 sides and 3 corners.');
    expect(e.why.length).toBeGreaterThan(0);
  });
  it('describe and explain', () => {
    expect(shapesToy.describeAnswer(q('triangle'), 'square')).toBe('a square');
    expect(shapesToy.explain(q('triangle'), 'square').why).toBe('That is a square.');
    expect(shapesToy.explain(q('triangle'), 'square').how).toBe('A triangle has 3 sides and 3 corners.');
  });
});

describe('explore', () => {
  it('grade 1 shows the basic shapes as picture buttons, over three tabs', () => {
    const el = document.createElement('div');
    const v = shapesToy.explore(el, mkCtx());
    expect([...el.querySelectorAll('[data-role="scene-topic"]')].map(b => b.textContent)).toEqual(['Corners', 'Things', 'Roll']);
    const seen = new Set(tappable(el));
    expect([...seen]).toEqual(['circle', 'triangle', 'square', 'rectangle']);
    tab(el, 'Things');
    for (const [i, solid] of ['sphere', 'cube', 'cylinder', 'cone'].entries()) {
      tap(el, `[aria-label="Thing ${i + 1}"]`);
      expect(text(el, 'scene-say')).toContain(solid);
      seen.add(solid);
    }
    tab(el, 'Roll');
    for (const id of tappable(el)) seen.add(id);
    // The pyramid left grade 1 Explore with the mode main redesign.
    expect([...seen].sort()).toEqual(GRADE1.filter(i => i !== 'pyramid').sort());
    expect(el.querySelectorAll('svg [data-shape] path').length).toBeGreaterThan(0);
    v.destroy();
  });
  it('grade 2 adds pentagon, hexagon and octagon, and counts their corners and sides', () => {
    const el = document.createElement('div');
    const v = shapesToy.explore(el, mkCtx(false, 2));
    expect(tappable(el)).toEqual(POLYGONS);
    tap(el, '[data-shape="octagon"]');
    for (let i = 1; i <= 8; i++) tap(el, `[aria-label="Corner ${i}"]`);
    expect(text(el, 'scene-say')).toBe('8 corners and 8 sides.');
    v.destroy();
  });
  it('explore teaches what the grade asks: edges and corners from grade 2, regular and irregular in grade 3', () => {
    const el2 = document.createElement('div');
    const v2 = shapesToy.explore(el2, mkCtx(false, 2));
    tab(el2, 'Cube');
    tap(el2, '[data-part="edges"]');
    expect(text(el2, 'scene-say')).toContain('A cube has 12');
    tap(el2, '[data-part="corners"]');
    expect(text(el2, 'scene-say')).toContain('A cube has 8');
    v2.destroy();
    const el3 = document.createElement('div');
    const v3 = shapesToy.explore(el3, mkCtx(false, 3));
    expect(el3.querySelector('[data-role="scene"]')!.textContent).toContain('regular');
    part(el3, '[data-role="corner"]').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    expect(text(el3, 'scene-say')).toBe('The sides are not all equal. Irregular.');
    v3.destroy();
  });
  it('grade 1 find questions never use the grade 2 polygons', () => {
    const qs = shapesToy.generateQuestions(1, 40, mulberry32(7)) as FindQuestion[];
    for (const x of qs) for (const o of [x.target, ...x.options]) expect(POLYGONS).not.toContain(o);
  });
  it('tap says what was tapped; speaks only with autoRead', () => {
    for (const autoRead of [false, true]) {
      const el = document.createElement('div');
      const ctx = mkCtx(autoRead);
      const v = shapesToy.explore(el, ctx);
      tab(el, 'Things');
      tap(el, '[aria-label="Thing 2"]');
      expect(text(el, 'scene-say')).toBe('A dice is a cube.');
      expect(ctx.spoken.includes('A dice is a cube.')).toBe(autoRead);
      if (!autoRead) expect(ctx.spoken).toEqual([]);
      v.destroy();
    }
  });
  it('grades 4-6: tap shows name and fact; speaks only with autoRead', () => {
    const el = document.createElement('div');
    const quiet = mkCtx(false, 4);
    const v = shapesToy.explore(el, quiet);
    expect(tiles(el).map(t => t.dataset.shape!).sort()).toEqual([...IDS].sort());
    for (const t of tiles(el)) {
      expect(t.className).toContain('min-h-16');
      expect(t.className).toContain('min-w-16');
      expect(t.querySelector('svg')).not.toBeNull();
    }
    tile(el, 'sphere').click();
    expect(text(el, 'name')).toBe('Sphere');
    expect(text(el, 'fact')).toContain('round like a ball');
    expect(tile(el, 'sphere').dataset.selected).toBe('true');
    expect(quiet.spoken).toEqual([]);
    v.destroy();
    const loud = mkCtx(true, 4);
    const el2 = document.createElement('div');
    const v2 = shapesToy.explore(el2, loud);
    tile(el2, 'sphere').click();
    expect(loud.spoken).toEqual([`Sphere. ${text(el2, 'fact')}`]);
    v2.destroy();
  });
  it('grades 4-6: speak button speaks the current shape', () => {
    const el = document.createElement('div');
    const ctx = mkCtx(false, 4);
    const v = shapesToy.explore(el, ctx);
    tile(el, 'cone').click();
    (el.querySelector('[data-role="speak"]') as HTMLElement).click();
    expect(ctx.spoken).toEqual([`Cone. ${text(el, 'fact')}`]);
    v.destroy();
  });
  it('grades 4-6: 2D shape traces sides with a counting highlight', async () => {
    vi.useFakeTimers();
    const el = document.createElement('div');
    document.body.append(el);
    const v = shapesToy.explore(el, mkCtx(false, 4));
    tile(el, 'triangle').click();
    await vi.advanceTimersByTimeAsync(10);
    expect(text(el, 'count')).toBe('1');
    await vi.advanceTimersByTimeAsync(5000);
    expect(tile(el, 'triangle').querySelectorAll('[data-role="side"]').length).toBe(3);
    expect(litSides(tile(el, 'triangle'))).toBe(3);
    expect(text(el, 'count')).toBe('1, 2, 3 sides');
    v.destroy();
    expect(vi.getTimerCount()).toBe(0);
    el.remove();
    vi.useRealTimers();
  });
  it('grade 1: the circle has no corners', () => {
    const el = document.createElement('div');
    const v = shapesToy.explore(el, mkCtx());
    tap(el, '[data-shape="circle"]');
    expect(text(el, 'scene-say')).toBe('Circle. No corners!');
    v.destroy();
  });
  it('grades 4-6: circle says it has no straight sides; a 3D shape has no side count', () => {
    const el = document.createElement('div');
    document.body.append(el);
    const v = shapesToy.explore(el, mkCtx(false, 4));
    tile(el, 'circle').click();
    expect(text(el, 'count')).toBe('No straight sides. It is round!');
    tile(el, 'cylinder').click();
    expect(text(el, 'count')).toBe('');
    expect(tile(el, 'cylinder').querySelectorAll('[data-role="side"]').length).toBe(0);
    v.destroy();
    el.remove();
  });
  it('destroy removes dom', () => {
    const el = document.createElement('div');
    shapesToy.explore(el, mkCtx()).destroy();
    expect(el.children.length).toBe(0);
  });
});

describe('challenge', () => {
  it('grade 1: the picture is the answer; tap selects, one at a time; reset clears; null when untouched', () => {
    const el = document.createElement('div');
    const v = shapesToy.renderChallenge(el, q('square'), mkCtx());
    expect(picks(el).map(t => t.dataset.shape).sort()).toEqual(['circle', 'rectangle', 'square', 'triangle']);
    expect(v.getAnswer()).toBeNull();
    expect(v.hasAnswer!()).toBe(false);
    tap(el, '[data-shape="circle"][data-role="game-pick"]');
    tap(el, '[data-shape="square"][data-role="game-pick"]');
    expect(picks(el).filter(t => t.getAttribute('aria-pressed') === 'true').map(t => t.dataset.shape)).toEqual(['square']);
    expect(v.getAnswer()).toBe('square');
    v.reset();
    expect(v.getAnswer()).toBeNull();
    expect(picks(el).every(t => t.getAttribute('aria-pressed') === 'false')).toBe(true);
    v.destroy();
    expect(el.children.length).toBe(0);
  });
  it('grades 4-6: renders the 4 options; tap selects, one at a time; reset clears; null when untouched', () => {
    const el = document.createElement('div');
    const question = q('square');
    const v = shapesToy.renderChallenge(el, question, mkCtx(false, 4));
    expect(tiles(el).map(t => t.dataset.shape)).toEqual(question.options);
    expect(v.getAnswer()).toBeNull();
    tile(el, 'circle').click();
    expect(v.getAnswer()).toBe('circle');
    expect(tile(el, 'circle').dataset.selected).toBe('true');
    tile(el, 'square').click();
    expect(v.getAnswer()).toBe('square');
    expect(tile(el, 'circle').dataset.selected).toBe('false');
    v.reset();
    expect(v.getAnswer()).toBeNull();
    expect(tiles(el).every(t => t.dataset.selected === 'false')).toBe(true);
    v.destroy();
    expect(el.children.length).toBe(0);
  });
});

describe('demonstrate', () => {
  it('2D: shows options, highlights target, traces sides, speaks the fact', async () => {
    vi.useFakeTimers();
    const el = document.createElement('div');
    document.body.append(el);
    const ctx = mkCtx(true, 4);
    const p = shapesToy.demonstrate!(el, q('rectangle'), ctx);
    await vi.advanceTimersByTimeAsync(10000);
    const v = await p;
    expect(tiles(el).length).toBe(4);
    expect(tile(el, 'rectangle').dataset.highlight).toBe('true');
    expect(tile(el, 'circle').dataset.highlight).toBe('false');
    expect(litSides(tile(el, 'rectangle'))).toBe(4);
    expect(ctx.spoken).toEqual(['Here is the rectangle.', "Let's count the sides."]);
    v.destroy();
    el.remove();
    vi.useRealTimers();
  });
  it('3D: pulses target and speaks the fact', async () => {
    vi.useFakeTimers();
    const el = document.createElement('div');
    document.body.append(el);
    const ctx = mkCtx(true, 4);
    const p = shapesToy.demonstrate!(el, q('cone', ['cube', 'cone', 'sphere', 'pyramid']), ctx);
    await vi.advanceTimersByTimeAsync(10000);
    const v = await p;
    expect(tile(el, 'cone').dataset.highlight).toBe('true');
    expect(tile(el, 'cone').dataset.pulsing).toBe('true');
    expect(ctx.spoken).toEqual(['Here is the cone.']);
    v.destroy();
    el.remove();
    vi.useRealTimers();
  });
  it('grade 1: the scene chooses the target and says its fact', async () => {
    const el = document.createElement('div');
    const ctx = mkCtx(true);
    const v = await shapesToy.demonstrate!(el, q('rectangle'), ctx);
    expect(picks(el).filter(t => t.getAttribute('aria-pressed') === 'true').map(t => t.dataset.shape)).toEqual(['rectangle']);
    expect(ctx.spoken).toEqual([SHAPES.rectangle.fact]);
    v.destroy();
  });
  it.each(['wrapper.remove', 'body.replaceChildren'])('stops speaking and ticking when an ancestor is detached (%s)', async how => {
    vi.useFakeTimers();
    const wrapper = document.createElement('div');
    const el = document.createElement('div');
    wrapper.append(el);
    document.body.append(wrapper);
    const ctx = mkCtx(true);
    const p = shapesToy.demonstrate!(el, q('square'), ctx);
    await vi.advanceTimersByTimeAsync(1200);
    const spoken = ctx.spoken.length;
    const ticks = ctx.ticks;
    expect(ticks).toBeGreaterThan(0);
    if (how === 'wrapper.remove') wrapper.remove(); else document.body.replaceChildren();
    await vi.advanceTimersByTimeAsync(10000);
    const view = await p;
    expect(ctx.spoken.length).toBe(spoken);
    expect(ctx.ticks).toBe(ticks);
    expect(vi.getTimerCount()).toBe(0);
    view.destroy();
    vi.useRealTimers();
  });
});

describe('demonstrate without autoRead (R13)', () => {
  it('animates silently when autoRead is off', async () => {
    vi.useFakeTimers();
    const el = document.createElement('div');
    document.body.append(el);
    const ctx = mkCtx(false);
    const p = shapesToy.demonstrate!(el, q('rectangle'), ctx);
    await vi.advanceTimersByTimeAsync(20000);
    const v = await p;
    expect(ctx.ticks).toBeGreaterThan(0);
    expect(ctx.spoken).toEqual([]);
    v.destroy();
    el.remove();
    vi.useRealTimers();
  });
});

const quizzes = (stage: 2 | 3 | 4 | 5 | 6, n = 60, seed = 3) => shapesToy.generateQuestions(stage, n, mulberry32(seed)) as QuizQuestion[];

describe('grades 2-6 quiz questions', () => {
  it.each([2, 3, 4, 5, 6] as const)('grade %i: unique options, includes the answer, soft tip', stage => {
    for (const x of quizzes(stage)) {
      expect(x.kind).toBe('quiz');
      expect(x.options).toContain(x.target);
      expect(new Set(x.options).size).toBe(x.options.length);
      expect(x.options.length).toBeGreaterThanOrEqual(2);
      // The grade 2 "How many corners?" scene shows the numbers 1 to 10 to tap.
      expect(x.options.length).toBeLessThanOrEqual(x.view?.type === 'corners' ? 10 : 4);
      expect(x.tip.length).toBeGreaterThan(5);
      expect(x.tip.toLowerCase()).not.toContain(x.target.toLowerCase().length > 3 ? x.target.toLowerCase() : '\u0000');
      expect(shapesToy.check(x, x.target)).toEqual({ correct: true });
      const other = x.options.find(o => o !== x.target)!;
      expect(shapesToy.check(x, other)).toEqual({ correct: false, hint: x.tip });
      expect(shapesToy.check(x, null).correct).toBe(false);
    }
  });
  it('grade 6 radius and diameter questions do the sums right', () => {
    const rd = quizzes(6, 300, 11).filter(x => /^A circle has a (radius|diameter) of/.test(x.prompt));
    expect(rd.length).toBeGreaterThan(10);
    for (const x of rd) {
      const n = Number(/of (\d+) cm/.exec(x.prompt)![1]);
      expect(x.target).toBe(x.prompt.includes('radius of') ? `${2 * n} cm` : `${n / 2} cm`);
    }
  });
  it('grade 5 triangle kinds match their sides', () => {
    const tri = quizzes(5, 300, 4).filter(x => x.prompt.startsWith('A triangle has sides'));
    expect(tri.length).toBeGreaterThan(10);
    for (const x of tri) {
      const sides = x.prompt.match(/\d+/g)!.map(Number);
      const distinct = new Set(sides).size;
      expect(x.target).toBe(distinct === 1 ? 'equilateral' : distinct === 2 ? 'isosceles' : 'scalene');
    }
  });
  it('compound block counts multiply', () => {
    const blocks = quizzes(6, 300, 5).filter(x => x.prompt.startsWith('A block is'));
    expect(blocks.length).toBeGreaterThan(5);
    for (const x of blocks) {
      const [a, b, c] = x.prompt.match(/\d+/g)!.map(Number);
      expect(x.target).toBe(String(a * b * c));
    }
  });
  it('explain gives a short note; describeAnswer repeats the pick', () => {
    const x = quizzes(2)[0];
    const wrong = x.options.find(o => o !== x.target)!;
    expect(shapesToy.describeAnswer(x, wrong)).toBe(wrong);
    expect(shapesToy.describeAnswer(x, null)).toBe('nothing yet');
    expect(shapesToy.explain(x, wrong)).toEqual({ why: `You picked ${wrong}.`, how: x.note });
  });
  it('renders choices and a picture without leaking the answer in the DOM', () => {
    const withPicture = quizzes(6, 300, 6).find(x => x.visual?.type === 'circle')!;
    const el = document.createElement('div');
    const v = shapesToy.renderChallenge(el, withPicture, mkCtx(false, 6));
    const choices = [...el.querySelectorAll<HTMLElement>('[data-role="choice"]')];
    expect(choices.map(c => c.textContent)).toEqual(withPicture.options);
    expect(el.querySelector('[data-role="picture"] svg')).not.toBeNull();
    for (const c of choices) expect(c.className).toContain('min-h-16');
    expect(el.innerHTML).not.toMatch(/data-(correct|answer|target)/);
    expect(v.getAnswer()).toBeNull();
    choices[1].click();
    expect(v.getAnswer()).toBe(withPicture.options[1]);
    expect(choices[1].dataset.selected).toBe('true');
    choices[0].click();
    expect(choices[1].dataset.selected).toBe('false');
    v.reset();
    expect(v.getAnswer()).toBeNull();
    v.destroy();
    expect(el.children.length).toBe(0);
  });
  it('draws nets and circle parts', () => {
    const nets = quizzes(5, 300, 8).filter(x => x.visual?.type === 'net');
    expect(nets.length).toBeGreaterThan(3);
    const el = document.createElement('div');
    shapesToy.renderChallenge(el, nets[0], mkCtx(false, 5));
    expect(el.querySelectorAll('svg[data-role="net"] rect').length).toBe(6);
  });
  it.each([2, 3] as const)('grade %i scenes mark nothing as right before the child chooses', stage => {
    for (const x of quizzes(stage)) {
      const el = document.createElement('div');
      const v = shapesToy.renderChallenge(el, x, mkCtx(false, stage));
      expect(el.innerHTML).not.toMatch(/data-(correct|answer|target|highlight)/);
      expect(el.querySelector('[aria-pressed="true"]')).toBeNull();
      expect(v.getAnswer()).toBeNull();
      v.destroy();
      expect(el.children.length).toBe(0);
    }
  });
  it('demonstrate highlights the right choice and speaks the answer', async () => {
    vi.useFakeTimers();
    const x = quizzes(4)[0];
    const el = document.createElement('div');
    document.body.append(el);
    const ctx = mkCtx(true, 4);
    const p = shapesToy.demonstrate!(el, x, ctx);
    await vi.advanceTimersByTimeAsync(5000);
    const view = await p;
    const lit = [...el.querySelectorAll<HTMLElement>('[data-role="choice"][data-highlight="true"]')];
    expect(lit.map(c => c.textContent)).toEqual([x.target]);
    expect(ctx.spoken).toEqual([`${x.prompt} This one: ${x.target}. ${x.note}`]);
    view.destroy();
    el.remove();
    vi.useRealTimers();
  });
});

describe('grade 1 explore in mode main', () => {
  // styles.css passes the screen height down with `.explore-frame > div` and `.mi-root`;
  // an extra wrapper in between leaves the picture 0 px tall (a white screen).
  it('puts the game directly in the holder', () => {
    const el = document.createElement('div');
    const v = shapesToy.explore(el, mkCtx());
    expect(el.firstElementChild?.classList.contains('mi-root')).toBe(true);
    v.destroy();
    expect(el.childElementCount).toBe(0);
  });
  // Drawn off screen, the size is a guess; keeping that guess made the game shrink on the next visit.
  it('draws again as soon as a page made off screen gets its real size', () => {
    let resized = () => {};
    vi.stubGlobal('ResizeObserver', class { constructor(cb: () => void) { resized = cb; } observe() {} disconnect() {} });
    const st = createStage();
    let drawings = 0;
    fitted(st, () => { drawings++; });
    Object.defineProperties(st.root, { clientWidth: { value: 400 }, clientHeight: { value: 300 } });
    resized();
    resized();
    expect(drawings).toBe(2);
    st.destroy();
    vi.unstubAllGlobals();
  });

  it('the automatic first walk does not cut off the opening line', async () => {
    vi.useFakeTimers();
    const el = document.createElement('div');
    document.body.append(el);
    const ctx = mkCtx(true);
    let finish = () => {};
    ctx.speech.speak = (line: string) => { ctx.spoken.push(line); return new Promise<void>(r => { finish = r; }); };
    const v = shapesToy.explore(el, ctx);
    await vi.advanceTimersByTimeAsync(2000);
    expect(ctx.spoken).toEqual(['Tap a shape!']);
    finish();
    await vi.advanceTimersByTimeAsync(10);
    expect(ctx.spoken).toEqual(['Tap a shape!', 'triangle.']);
    v.destroy();
    el.remove();
    vi.useRealTimers();
  });

  it('the turtle starts counting only after the voice has finished', async () => {
    vi.useFakeTimers();
    const el = document.createElement('div');
    document.body.append(el);
    const ctx = mkCtx(true);
    let finish = () => {};
    ctx.speech.speak = (line: string) => { ctx.spoken.push(line); return new Promise<void>(r => { finish = r; }); };
    const v = shapesToy.explore(el, ctx);
    el.querySelector('[data-shape="triangle"]')!.dispatchEvent(new Event('click'));
    await vi.advanceTimersByTimeAsync(2000);
    expect(ctx.spoken).toEqual(['Tap a shape!', 'triangle.']);
    finish();
    await vi.advanceTimersByTimeAsync(10);
    expect(ctx.spoken).toEqual(['Tap a shape!', 'triangle.', '1']);
    v.destroy();
    el.remove();
    vi.useRealTimers();
  });
});
