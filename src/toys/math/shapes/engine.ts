import type { ChallengeView, ToyContext, ToyEngine, View } from '../../../core/types';
import type { shapesPack, FindQuestion, QuizQuestion, ShapeQuestion } from '../../../packs/math/shapes';
import { packOf } from '../../../core/contentPack';
import { button, h } from '../../../ui/dom';
import { grade1Explore as playTopics } from '../patterns/grade1';
import { grade1Challenge, grade1Explore, grade1Show } from './grade1';
import { GRADE2_TOPICS } from './grade2';
import { grade2Challenge, grade2Show } from './grade2Challenge';
import { GRADE3_TOPICS } from './grade3';
import { grade3Challenge, grade3Show } from './grade3Challenge';
import { SIDES, clearSides, drawCirclePart, drawNet, drawShape, setSideLit } from './draw';
import { SHAPES, THREE_D, TWO_D, GRADE1_TWO_D, REGULARITY, SOLID_PARTS, factFor, type CirclePart, type ShapeId } from './data';

export { SHAPES };
export type { ShapeId, ShapeInfo } from './data';
export type { FindQuestion, QuizQuestion, ShapeQuestion };

const isQuiz = (q: ShapeQuestion): q is QuizQuestion => q.kind === 'quiz';

const STEP_MS = 650;
const DEMO_STEP_MS = 400;
const SPEECH_WAIT_MS = 3500; // never hang on a speech engine that does not report the end

// What each grade sees before tapping a shape, and how the sections are titled (matches what Challenge asks at that grade).
const START_HINT: Record<number, string> = {
  1: 'Tap a shape to learn its name.',
  2: 'Tap a shape. Count its sides, faces, edges and corners.',
  3: 'Tap a shape. Is it regular or irregular? Can you name each solid?',
};
const FLAT_TITLE: Record<number, string> = { 1: 'Flat shapes', 2: 'Flat shapes: count the sides', 3: 'Flat shapes: regular or irregular?' };
const SOLID_TITLE: Record<number, string> = { 1: 'Solid shapes', 2: 'Solid shapes: faces, edges, corners', 3: 'Solid shapes: learn each name' };
const REGULAR_TAG: Partial<Record<ShapeId, string>> = {
  square: 'Regular', rectangle: 'Irregular', triangle: 'Can be either', pentagon: 'Can be either', hexagon: 'Can be either', octagon: 'Can be either',
};

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const spokenFor = (id: ShapeId, grade: number) => `${cap(SHAPES[id].name)}. ${factFor(id, grade)}`;
const countText = (n: number, total: number) =>
  Array.from({ length: n }, (_, i) => i + 1).join(', ') + (n === total ? ' sides' : '');

function say(ctx: ToyContext, text: string): Promise<void> {
  return ctx.speech.speak(text).catch(() => {});
}

/** Sleep helper whose pending timers can all be cancelled (promises then resolve early). */
function createTimers() {
  const pending = new Map<ReturnType<typeof setTimeout>, () => void>();
  return {
    sleep: (ms: number) => new Promise<void>(resolve => {
      const t = setTimeout(() => { pending.delete(t); resolve(); }, ms);
      pending.set(t, resolve);
    }),
    cancelAll() {
      for (const [t, resolve] of pending) { clearTimeout(t); resolve(); }
      pending.clear();
    },
  };
}

function makeTile(id: ShapeId, onTap: ((id: ShapeId) => void) | null): HTMLButtonElement {
  const b = h('button', {
    class: 'toy-btn bg-white border-4 border-slate-200 rounded-2xl min-h-16 min-w-16 p-2 flex items-center justify-center select-none cursor-pointer aspect-square w-full',
    role: 'shape',
    attrs: { type: 'button', 'data-shape': id, 'data-selected': 'false', 'data-highlight': 'false', 'aria-label': SHAPES[id].name },
  }, drawShape(id));
  if (onTap) b.addEventListener('click', () => onTap(id));
  else { b.tabIndex = -1; b.setAttribute('aria-disabled', 'true'); }
  return b;
}

const setSelected = (t: HTMLElement, on: boolean) => {
  t.dataset.selected = String(on);
  t.classList.toggle('border-ocean', on);
  t.classList.toggle('bg-sky-50', on);
  t.classList.toggle('border-slate-200', !on);
  t.classList.toggle('ring-4', on);
  t.classList.toggle('ring-ocean/30', on);
};
const setHighlight = (t: HTMLElement, on: boolean) => {
  t.dataset.highlight = String(on);
  t.classList.toggle('border-amber-toy', on);
  t.classList.toggle('bg-amber-50', on);
  t.classList.toggle('border-slate-200', !on);
};
const setPulsing = (t: HTMLElement, on: boolean) => {
  t.dataset.pulsing = String(on);
  t.classList.toggle('animate-pulse', on);
};

/** Lights the sides one by one, calling onStep(n, total). Stops when alive() turns false. */
async function traceSides(
  tile: HTMLElement, id: ShapeId, sleep: (ms: number) => Promise<void>, alive: () => boolean,
  onStep: (n: number, total: number) => void, stepMs: number,
): Promise<boolean> {
  const total = SIDES[id]?.length ?? 0;
  const svg = tile.querySelector('svg')!;
  clearSides(svg);
  for (let i = 0; i < total; i++) {
    if (!alive()) return false;
    setSideLit(svg, i, true);
    onStep(i + 1, total);
    await sleep(stepMs);
  }
  return alive();
}

/** Grades 1-3 play on pop-up pages in mode main; grades 4-6 keep the tiles below. */
function explore(el: HTMLElement, ctx: ToyContext): View {
  // Mode main takes its height from the screen, so no wrapper may sit in between.
  if (ctx.stage === 1) {
    const scene = grade1Explore(ctx, t => (ctx.autoRead ? say(ctx, t) : undefined));
    el.append(scene.el);
    return { destroy: () => { scene.destroy(); scene.el.remove(); } };
  }
  if (ctx.stage === 2) return playTopics(el, ctx, GRADE2_TOPICS);
  if (ctx.stage === 3) {
    const view = playTopics(el, ctx, GRADE3_TOPICS);
    el.querySelector<HTMLElement>('.mi-tabs')!.style.gridTemplateColumns = 'repeat(2, minmax(0, 1fr))';
    return view;
  }
  const timers = createTimers();
  let gen = 0;
  let current: ShapeId | null = null;
  const tilesById = new Map<ShapeId, HTMLButtonElement>();

  const nameEl = h('div', { class: 'font-display text-3xl font-bold text-coral leading-tight', role: 'name', text: 'Tap a shape!' });
  const factEl = h('p', { class: 'text-base font-bold text-slate-600', role: 'fact', text: START_HINT[Math.min(ctx.stage, 3)] });
  const countEl = h('div', { class: 'font-display text-2xl font-bold text-ocean min-h-8', role: 'count' });
  countEl.setAttribute('aria-live', 'polite');
  const speakBtn = button('🔊', () => { if (current) say(ctx, spokenFor(current, ctx.stage)); }, 'bg-amber-toy text-white text-2xl shrink-0', 'speak');
  speakBtn.setAttribute('aria-label', 'Say it');
  speakBtn.disabled = true;
  const info = h('div', { class: 'bg-white rounded-3xl p-4 border-4 border-sky-100 toy-card flex items-center gap-3 min-w-0 sticky top-2 z-10' },
    h('div', { class: 'flex-1 min-w-0 flex flex-col gap-1' }, nameEl, factEl, countEl), speakBtn);

  // Grade 2 and up: a small panel under the name shows what Challenge asks about (circle parts, faces and edges, regular or not).
  const partsBox = h('div', { class: 'bg-amber-50 rounded-2xl border-4 border-amber-200 p-3 flex flex-col items-center gap-2 text-center', role: 'parts' });
  partsBox.hidden = true;
  const showParts = (id: ShapeId) => {
    partsBox.replaceChildren();
    partsBox.hidden = true;
    if (ctx.stage < 2) return;
    if (id === 'circle') {
      const pic = h('div', { class: 'w-28 h-28', role: 'circle-pic' }, drawCirclePart('centre'));
      const label = h('p', { class: 'text-sm font-bold text-slate-700', role: 'circle-label', text: 'Tap a part of the circle.' });
      const show = (part: CirclePart, text: string) => { pic.replaceChildren(drawCirclePart(part)); label.textContent = text; ctx.sfx.tick(); };
      const btn = (part: CirclePart, text: string) => {
        const b = button(part === 'centre' ? 'Centre' : 'Boundary', () => show(part, text), 'bg-white border-2 border-amber-300 text-amber-900 text-sm', 'circle-part');
        b.dataset.part = part;
        return b;
      };
      partsBox.append(pic, h('div', { class: 'flex gap-2' },
        btn('centre', 'The centre is the dot in the middle.'),
        btn('boundary', 'The boundary is the line all around the outside.')), label);
      partsBox.hidden = false;
    } else if (SOLID_PARTS[id]) {
      partsBox.append(h('p', { class: 'text-sm font-bold text-slate-700', role: 'solid-parts', text: SOLID_PARTS[id] }));
      partsBox.hidden = false;
    } else if (ctx.stage >= 3 && REGULARITY[id]) {
      partsBox.append(h('p', { class: 'text-sm font-bold text-slate-700', role: 'regularity', text: REGULARITY[id] }));
      partsBox.hidden = false;
    }
  };

  const select = (id: ShapeId) => {
    const myGen = ++gen;
    timers.cancelAll();
    if (current) { setSelected(tilesById.get(current)!, false); clearSides(tilesById.get(current)!); }
    current = id;
    speakBtn.disabled = false;
    const tile = tilesById.get(id)!;
    setSelected(tile, true);
    nameEl.textContent = cap(SHAPES[id].name);
    factEl.textContent = factFor(id, ctx.stage);
    countEl.textContent = '';
    showParts(id);
    ctx.sfx.tick();
    if (ctx.autoRead) say(ctx, spokenFor(id, ctx.stage));
    if (SHAPES[id].dim === 2) {
      if (!SIDES[id]) { countEl.textContent = 'No straight sides. It is round!'; return; }
      void traceSides(tile, id, timers.sleep, () => myGen === gen && root.isConnected, (n, total) => {
        countEl.textContent = countText(n, total);
        ctx.sfx.tick();
      }, STEP_MS);
    }
  };

  const section = (title: string, ids: ShapeId[]) => {
    const grid = h('div', { class: 'grid grid-cols-2 min-[420px]:grid-cols-3 sm:grid-cols-4 gap-3' });
    for (const id of ids) {
      const t = makeTile(id, select); tilesById.set(id, t);
      const tag = ctx.stage >= 3 ? REGULAR_TAG[id] : undefined;
      grid.append(tag ? h('div', { class: 'flex flex-col gap-1 items-center' }, t, h('span', { class: 'text-xs font-bold text-slate-500', role: 'regular-tag', text: tag })) : t);
    }
    return h('div', { class: 'flex flex-col gap-2' }, h('h3', { class: 'font-display text-lg font-bold text-slate-500', text: title }), grid);
  };

  const root = h('div', { class: 'flex flex-col gap-4 w-full min-w-0 max-w-[640px] mx-auto' },
    info, partsBox, section(FLAT_TITLE[Math.min(ctx.stage, 3)], ctx.stage >= 2 ? TWO_D : GRADE1_TWO_D), section(SOLID_TITLE[Math.min(ctx.stage, 3)], THREE_D));
  el.append(root);
  return { destroy: () => { gen++; timers.cancelAll(); root.remove(); } };
}

function quizPicture(q: QuizQuestion): HTMLElement | null {
  const v = q.visual;
  if (!v) return null;
  const svg = v.type === 'shape' ? drawShape(v.id) : v.type === 'net' ? drawNet(v.cells) : drawCirclePart(v.part);
  return h('div', { class: 'bg-white border-4 border-slate-200 rounded-2xl p-2 w-40 h-40 shrink-0', role: 'picture' }, svg);
}

function makeChoice(text: string, onTap: ((text: string) => void) | null): HTMLButtonElement {
  const b = h('button', {
    class: 'toy-btn bg-white border-4 border-slate-200 rounded-2xl min-h-16 min-w-16 px-3 py-2 flex items-center justify-center text-center font-display text-lg font-bold text-slate-700 select-none cursor-pointer w-full',
    role: 'choice',
    attrs: { type: 'button', 'data-selected': 'false', 'data-highlight': 'false' },
    text,
  });
  if (onTap) b.addEventListener('click', () => onTap(text));
  else { b.tabIndex = -1; b.setAttribute('aria-disabled', 'true'); }
  return b;
}

function renderQuiz(el: HTMLElement, q: QuizQuestion, ctx: ToyContext): ChallengeView<string | null> {
  let selected: string | null = null;
  const byText = new Map<string, HTMLButtonElement>();
  const grid = h('div', { class: 'grid grid-cols-2 auto-rows-fr gap-3 w-full max-w-[420px]' });
  const choose = (text: string) => {
    selected = text;
    for (const [k, t] of byText) setSelected(t, k === text);
    ctx.sfx.tick();
  };
  for (const o of q.options) { const b = makeChoice(o, choose); byText.set(o, b); grid.append(b); }
  const root = h('div', { class: 'flex flex-col items-center gap-3 w-full min-w-0 mx-auto' });
  const pic = quizPicture(q);
  if (pic) root.append(pic);
  root.append(grid);
  el.append(root);
  return {
    getAnswer: () => selected,
    reset: () => { selected = null; for (const t of byText.values()) setSelected(t, false); },
    destroy: () => root.remove(),
  };
}

function renderChallenge(el: HTMLElement, q: ShapeQuestion, ctx: ToyContext): ChallengeView<string | null> {
  if (ctx.stage <= 3) {
    // Only grade 1 asks "find" questions.
    if (!isQuiz(q)) return grade1Challenge(el, q, ctx);
    return ctx.stage === 2 ? grade2Challenge(el, q, ctx) : grade3Challenge(el, q, ctx);
  }
  return isQuiz(q) ? renderQuiz(el, q, ctx) : renderFind(el, q, ctx);
}

function renderFind(el: HTMLElement, q: FindQuestion, ctx: ToyContext): ChallengeView<ShapeId | null> {
  let selected: ShapeId | null = null;
  const tilesById = new Map<ShapeId, HTMLButtonElement>();
  const grid = h('div', { class: 'grid grid-cols-2 gap-3 w-full max-w-[420px]' });
  const choose = (id: ShapeId) => {
    selected = id;
    for (const [k, t] of tilesById) setSelected(t, k === id);
    ctx.sfx.tick();
  };
  for (const id of q.options) { const t = makeTile(id, choose); tilesById.set(id, t); grid.append(t); }
  const root = h('div', { class: 'flex flex-col items-center gap-3 w-full min-w-0 mx-auto' }, grid);
  el.append(root);
  return {
    getAnswer: () => selected,
    reset: () => { selected = null; for (const t of tilesById.values()) setSelected(t, false); },
    destroy: () => root.remove(),
  };
}

const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));

async function demonstrateQuiz(el: HTMLElement, q: QuizQuestion, ctx: ToyContext): Promise<View> {
  const grid = h('div', { class: 'grid grid-cols-2 gap-3 w-full max-w-[420px]' });
  const byText = new Map<string, HTMLButtonElement>();
  for (const o of q.options) { const b = makeChoice(o, null); byText.set(o, b); grid.append(b); }
  const root = h('div', { class: 'flex flex-col items-center gap-3 w-full min-w-0 mx-auto' });
  const pic = quizPicture(q);
  if (pic) root.append(pic);
  root.append(grid);
  el.append(root);
  const view: View = { destroy: () => root.remove() };
  await sleep(DEMO_STEP_MS);
  if (!root.isConnected) return view;
  const tile = byText.get(q.target)!;
  setHighlight(tile, true);
  setPulsing(tile, true);
  ctx.sfx.tick();
  const note = packOf<typeof shapesPack>(ctx).explain(q, q.target).how;
  root.append(h('p', { class: 'text-center font-display text-lg font-bold text-emerald-700 w-full max-w-[420px]', role: 'demo-result', text: note }));
  if (ctx.autoRead) await Promise.race([ctx.speech.speak(`${q.prompt} This one: ${q.target}. ${note}`).catch(() => {}), sleep(SPEECH_WAIT_MS)]);
  await sleep(DEMO_STEP_MS * 3);
  return view;
}


export const shapesEngine: ToyEngine<ShapeQuestion, string | null> = {
  meta: {
    id: 'shapes', subject: 'math', strand: 'geometry', stages: [1, 2, 3, 4, 5, 6], title: 'Shape Spotter', icon: '🔺',
    objective: {
      1: 'Recognise and name flat and solid shapes, and say simple things about their sides, corners and faces.',
      2: 'Count the sides and corners of flat shapes, the parts of a circle, and the faces, edges and corners of solids.',
      3: 'Tell regular from irregular polygons, and name and describe solid shapes from their pictures.',
      4: 'Join shapes to make new ones, tile a surface, find the flat faces of solids and match nets to solids.',
      5: 'Sort triangles by their sides, picture solids in different positions and spot nets of a cube.',
      6: 'Classify quadrilaterals, name the parts of a circle, build compound solids and match nets to solids.',
    },
  },
  explore,
  renderChallenge,
  describeAnswer: (q, answer) => {
    if (answer === null) return 'nothing yet';
    return isQuiz(q) ? answer : `a ${SHAPES[answer as ShapeId].name}`;
  },
  async demonstrate(el, q, ctx) {
    if (ctx.stage <= 3) {
      const view = !isQuiz(q) ? grade1Show(el, q, ctx) : ctx.stage === 2 ? grade2Show(el, q, ctx) : grade3Show(el, q, ctx);
      if (ctx.autoRead) say(ctx, isQuiz(q) ? q.note : SHAPES[q.target].fact);
      return view;
    }
    if (isQuiz(q)) return demonstrateQuiz(el, q, ctx);
    const countEl = h('div', { class: 'font-display text-2xl font-bold text-ocean min-h-8 text-center', role: 'count' });
    const grid = h('div', { class: 'grid grid-cols-2 gap-3 w-full max-w-[420px]' });
    const tilesById = new Map<ShapeId, HTMLButtonElement>();
    for (const id of q.options) { const t = makeTile(id, null); tilesById.set(id, t); grid.append(t); }
    const root = h('div', { class: 'flex flex-col items-center gap-3 w-full min-w-0 mx-auto' }, grid, countEl);
    el.append(root);
    const view: View = { destroy: () => root.remove() };
    const alive = () => root.isConnected; // false if self or any ancestor was removed

    await sleep(DEMO_STEP_MS);
    if (!alive()) return view;
    const tile = tilesById.get(q.target)!;
    setHighlight(tile, true);
    ctx.sfx.tick();
    if (ctx.autoRead) say(ctx, `Here is the ${SHAPES[q.target].name}.`);
    await sleep(DEMO_STEP_MS * 2);
    if (!alive()) return view;

    if (ctx.autoRead && SHAPES[q.target].dim === 2 && SIDES[q.target]) say(ctx, "Let's count the sides.");
    if (SHAPES[q.target].dim === 2) {
      if (!SIDES[q.target]) { setPulsing(tile, true); countEl.textContent = 'No straight sides. It is round!'; return view; }
      await traceSides(tile, q.target, sleep, alive, (n, total) => {
        countEl.textContent = countText(n, total);
        ctx.sfx.tick();
      }, STEP_MS);
    } else {
      setPulsing(tile, true);
      ctx.sfx.tick();
      await sleep(DEMO_STEP_MS * 3);
    }
    return view;
  },
};

