import type { ChallengeView, ToyContext, ToyEngine, View } from '../../../core/types';
import type { shapesPack, FindQuestion, QuizQuestion, ShapeQuestion } from '../../../packs/math/shapes';
import { packOf } from '../../../core/contentPack';
import { button, h } from '../../../ui/dom';
import { learnCard } from '../learnCard';
import { SIDES, clearSides, drawCirclePart, drawNet, drawShape, setSideLit } from './draw';
import { SHAPES, THREE_D, TWO_D, GRADE1_TWO_D, REGULARITY, SOLID_PARTS, factFor, type CirclePart, type ShapeId } from './data';

export { SHAPES };
export type { ShapeId, ShapeInfo } from './data';
export type { FindQuestion, QuizQuestion, ShapeQuestion };

const LEARN: Partial<Record<number, string[]>> = {
  1: [
    'Flat shapes: circle, triangle, square, rectangle.',
    'Solid shapes you can hold: cube, sphere, cone.',
    '"Find the cube" means tap the cube picture.',
    'Tap a shape. Watch its sides light up.',
  ],
  2: [
    'Side = a straight edge. Corner = where two sides meet.',
    'Circle: the centre is the middle dot.',
    'Circle: the boundary is the line around it.',
    'Solids: faces are flat sides, edges are where faces meet.',
    'Tap a shape and read its numbers.',
  ],
  3: [
    'Regular shape: all sides and angles are equal.',
    'Irregular shape: some sides are different.',
    'Look at a picture, then name the solid.',
    'A dice is a cube. A tin is a cylinder.',
    'Tap Show me and watch a question.',
  ],
};

const isQuiz = (q: ShapeQuestion): q is QuizQuestion => q.kind === 'quiz';

const STEP_MS = 650;
const DEMO_STEP_MS = 400;
const SPEECH_WAIT_MS = 3500; // never hang on a speech engine that does not report the end

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const spokenFor = (id: ShapeId, grade: number) => `${cap(SHAPES[id].name)}. ${factFor(id, grade)}`;
const countText = (n: number, total: number) =>
  Array.from({ length: n }, (_, i) => i + 1).join(', ') + (n === total ? ' sides' : '');

function say(ctx: ToyContext, text: string): void {
  void ctx.speech.speak(text).catch(() => {});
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

function explore(el: HTMLElement, ctx: ToyContext): View {
  const timers = createTimers();
  let gen = 0;
  let current: ShapeId | null = null;
  const tilesById = new Map<ShapeId, HTMLButtonElement>();

  const nameEl = h('div', { class: 'font-display text-3xl font-bold text-coral leading-tight', role: 'name', text: 'Tap a shape!' });
  const factEl = h('p', { class: 'text-base font-bold text-slate-600', role: 'fact' });
  const countEl = h('div', { class: 'font-display text-2xl font-bold text-ocean min-h-8', role: 'count' });
  countEl.setAttribute('aria-live', 'polite');
  const speakBtn = button('🔊', () => { if (current) say(ctx, spokenFor(current, ctx.stage)); }, 'bg-amber-toy text-white text-2xl shrink-0', 'speak');
  speakBtn.setAttribute('aria-label', 'Say it');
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
    for (const id of ids) { const t = makeTile(id, select); tilesById.set(id, t); grid.append(t); }
    return h('div', { class: 'flex flex-col gap-2' }, h('h3', { class: 'font-display text-lg font-bold text-slate-500', text: title }), grid);
  };

  const root = h('div', { class: 'flex flex-col gap-4 w-full min-w-0 max-w-[640px] mx-auto' },
    info, partsBox, section('Flat shapes', ctx.stage >= 2 ? TWO_D : GRADE1_TWO_D), section('Solid shapes', THREE_D),
    ...(LEARN[ctx.stage] ? [learnCard(LEARN[ctx.stage]!, showMeCard(ctx))] : []));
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
  const grid = h('div', { class: 'grid grid-cols-2 gap-3 w-full max-w-[420px]' });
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

/** Explore "Show me": plays the same steps as the Challenge reveal, on a fresh sample. */
function showMeCard(ctx: ToyContext): HTMLElement {
  const stageBox = h('div', { class: 'w-full min-w-0 flex flex-col items-center gap-2', role: 'showme-stage' });
  let view: View | null = null;
  let run = 0;
  let turn = 0;
  let samples = packOf<typeof shapesPack>(ctx).generateQuestions(ctx.stage, 4, Math.random);
  const play = () => {
    ctx.sfx.tick();
    const mine = ++run;
    view?.destroy(); view = null;
    stageBox.replaceChildren();
    if (turn > 0 && turn % samples.length === 0) samples = packOf<typeof shapesPack>(ctx).generateQuestions(ctx.stage, 4, Math.random);
    const q = samples[turn++ % samples.length];
    stageBox.append(h('p', { class: 'font-display text-lg font-bold text-slate-700 text-center', text: q.prompt }));
    void shapesEngine.demonstrate!(stageBox, q, ctx).then(v => {
      if (mine !== run) v.destroy(); else view = v;
    });
  };
  return h('div', { class: 'bg-white rounded-3xl p-3 border-4 border-emerald-100 toy-card flex flex-col items-center gap-2 w-full', role: 'showme-card' },
    h('span', { class: 'text-xs font-extrabold uppercase tracking-wider text-slate-400', text: 'Watch how it works' }),
    button('▶️ Show me', play, 'bg-emerald-100 text-emerald-900 border-2 border-emerald-200 text-base', 'showme'),
    stageBox);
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

