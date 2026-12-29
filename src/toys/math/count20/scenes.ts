// Counting Jar as pop-up book scenes (approved mockup phase2-count20-popup.html).
// Grade 1: an orchard (mode main, grade1.ts). Grade 2: a night station (mode main, grade2.ts).
// Grade 3: a block workshop.
import type { ChallengeView, ToyContext } from '../../../core/types';
import type { Count20Question } from '../../../packs/math/count20';
import { numberWords } from './shared';
import { button, h } from '../../../ui/dom';
import { grade1Explore, grade1Game, type PlayGame } from './grade1';
import { grade2Explore } from './grade2';
import { grade2Game } from './grade2Challenge';
import { tap } from '../measureIt/rest';
import { createStage, type Piece, type Stage2D } from '../measureIt/stage';
import { BLUE_SKY, PALE_GREEN, meadow, sad, type Hoho } from '../mirrorMove/page';

const INK = '#3a2a24';
const PLAIN = 'bg-white border-2 border-slate-300 text-slate-700 text-lg min-h-14 !px-2';
/** `spoken` is for lines where reading the shown text aloud would repeat a number ("1: one."). */
type Say = (text: string, spoken?: string) => void;
type Q<K extends Count20Question['kind']> = Extract<Count20Question, { kind: K }>;

const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;
const guide = (st: Stage2D) => st.hohoAt(30, 298, 0.45);
const hop = (st: Stage2D, e: Element) => st.play(e, [{ translate: '0 0' }, { translate: '0 -10px' }, { translate: '0 0' }], { duration: 360 });

// ---------- pieces of paper ----------
export const cut = (st: Stage2D, parent: Element = st.svg, cls = '') => st.paper(st.el('g', cls ? { class: cls } : {}, parent));
export function box(st: Stage2D, x: number, y: number, w: number, ht: number, fill = '#fffdf7', parent: Element = st.svg, rx = 12) {
  const o = cut(st, parent);
  st.el('rect', { x, y, width: w, height: ht, rx, fill, stroke: INK, 'stroke-width': 2.5 }, o);
  return o;
}
export function word(st: Stage2D, x: number, y: number, t: string | number, size = 17, parent: Element = st.svg, fill = INK) {
  const e = st.el('text', { x, y, 'font-size': size, fill }, parent, t);
  e.style.pointerEvents = 'none';
  return e;
}
/** A ring and a see-through rectangle around anything. */
export function boxTap(st: Stage2D, o: Piece, w: number, ht: number, label: string, fn: () => void) {
  o.prepend(st.el('rect', { class: 'mi-ring', x: -w / 2 - 4, y: -ht / 2 - 4, width: w + 8, height: ht + 8, rx: 14 }, o));
  st.el('rect', { x: -w / 2, y: -ht / 2, width: w, height: ht, fill: 'transparent' }, o);
  return tap(o, label, fn) as Piece;
}
/** A small paper apple. `drop` makes it fall in, after that many milliseconds. */
export function apple(st: Stage2D, x: number, y: number, r: number, parent: Element, drop?: number) {
  const o = st.g(x, y, parent), b = st.el('g', {}, o);
  o.dataset.role = 'apple';
  st.el('circle', { r, fill: '#e8413a', stroke: INK, 'stroke-width': 1.8 }, b);
  st.el('path', { d: `M0 ${-r} q${r * 0.7} ${-r * 0.8} ${r} ${-r * 0.1} q${-r * 0.4} ${r * 0.6} ${-r} ${r * 0.1}Z`, fill: '#62c24c', stroke: INK, 'stroke-width': 1.2 }, b);
  st.el('circle', { cx: -r * 0.35, cy: -r * 0.3, r: r * 0.22, fill: '#fff', opacity: 0.8 }, b);
  o.style.pointerEvents = 'none';
  if (drop !== undefined) st.play(b, [{ translate: '0 -46px', scale: '.9 1.15' }, { translate: '0 0', scale: '1.18 .82', offset: 0.7 }, { translate: '0 0', scale: '1 1' }], { duration: 420, delay: drop, easing: 'ease-in', fill: 'backwards' });
  return o;
}
/** The number on a paper tag. */
export function counter(st: Stage2D, x = 200, y = 30) {
  const o = st.g(x, y), b = st.el('g', {}, o);
  box(st, -52, -24, 104, 48, '#fffdf7', b);
  const t = word(st, 0, 11, '0', 32, b, '#d8423a');
  t.dataset.role = 'count';
  return { g: o, set(n: number | string) { t.textContent = String(n); hop(st, b); } };
}

// ---------- grades 2 and 3: the jar ----------
/** Ten bands of `unit` (10 or 100) each. */
export function jar(st: Stage2D, x: number, unit: number, max: number) {
  const o = st.g(x, 0);
  box(st, -78, 30, 156, 192, '#d8f1fb', o, 30);
  box(st, -58, 16, 116, 18, '#d8423a', o, 6);
  const fill = st.el('g', {}, o);
  let n = 0;
  const set = (v: number) => {
    v = Math.max(0, Math.min(max, v));
    fill.replaceChildren();
    for (let i = 0; i < 10; i++) {
      const part = Math.max(0, Math.min(1, v / unit - i));
      st.el('rect', { x: -64, y: 199 - i * 17, width: 128, height: 15, rx: 4, fill: '#fffdf7', opacity: 0.8 }, fill);
      if (part) st.el('rect', { x: -64, y: 199 - i * 17, width: 128 * part, height: 15, rx: 4, fill: i % 2 ? '#e8413a' : '#ff8a3c', stroke: INK, 'stroke-width': 1.2 }, fill);
    }
    n = v;
    o.dataset.count = String(v);
  };
  o.dataset.role = 'jar';
  st.el('path', { d: 'M-62 46 Q-68 110 -62 180', fill: 'none', stroke: '#fff', 'stroke-width': 6, 'stroke-linecap': 'round', opacity: 0.8 }, o);
  set(0);
  return { o, set, count: () => n };
}
/** One band (grade 2) or one small jar (grade 3), as the measuring unit. */
export function unitKey(st: Stage2D, unit: number, x = 58, y = 158) {
  const o = st.g(x, y);
  box(st, -44, -26, 88, 52, '#d8f1fb', o);
  st.el('rect', { x: -32, y: -12, width: 64, height: 15, rx: 4, fill: '#ff8a3c', stroke: INK, 'stroke-width': 1.5 }, o);
  word(st, 0, 20, `= ${unit}`, 15, o);
}
/** Where on the page the finger is. */
export function at(st: Stage2D, ev: PointerEvent) {
  const m = st.svg.getScreenCTM?.();
  return m && ev.clientX !== undefined ? new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse()) : null;
}
/** A drawing the child slides: drag, or arrow keys. */
export function slider(e: SVGElement, label: string, step: (d: number) => void) {
  e.classList.add('mi-tap');
  e.setAttribute('tabindex', '0');
  e.setAttribute('role', 'slider');
  e.setAttribute('aria-label', label);
  e.addEventListener('keydown', ev => {
    const d = ({ ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 } as Record<string, number>)[(ev as KeyboardEvent).key];
    if (d) { ev.preventDefault(); step(d); }
  });
}
export function dragOn(st: Stage2D, start: (p: { x: number; y: number }) => boolean, moved: (p: { x: number; y: number }) => void) {
  let on = false;
  st.svg.style.touchAction = 'none'; // a drag must not scroll the page
  st.svg.onpointerdown = ev => { const p = at(st, ev); if (p && start(p)) { on = true; moved(p); } };
  st.svg.onpointermove = ev => { const p = at(st, ev); if (p && on) moved(p); };
  st.svg.onpointerup = st.svg.onpointerleave = () => { on = false; };
}

// ---------- grade 2: the night station ----------
export function firefly(st: Stage2D, x: number, y: number, parent: Element = st.svg) {
  const o = st.g(x, y, parent), b = st.el('g', { class: 'mi-bob' }, o);
  o.dataset.role = 'firefly';
  for (const d of [-1, 1]) st.el('ellipse', { cx: d * 9, cy: -6, rx: 8, ry: 5, fill: '#fffdf7', stroke: INK, 'stroke-width': 1.2 }, b);
  st.el('circle', { r: 10, fill: '#ffd23f', stroke: INK, 'stroke-width': 2 }, b);
  return o;
}

// ---------- grade 3: blocks ----------
/** 0 = a hundred square, 1 = a ten rod, 2 = a one cube. */
function block(st: Stage2D, kind: number, parent: Element) {
  const o = st.el('g', {}, parent);
  if (kind === 0) {
    st.el('rect', { x: -13, y: -13, width: 26, height: 26, rx: 3, fill: '#4fb3ea', stroke: INK, 'stroke-width': 1.5 }, o);
    st.el('path', { d: 'M-13 -4 H13 M-13 4 H13 M-4 -13 V13 M4 -13 V13', stroke: '#fffdf7', 'stroke-width': 1 }, o);
  } else if (kind === 1) {
    st.el('rect', { x: -4, y: -22, width: 8, height: 44, rx: 3, fill: '#62c24c', stroke: INK, 'stroke-width': 1.5 }, o);
    st.el('path', { d: 'M-4 -11 H4 M-4 0 H4 M-4 11 H4', stroke: '#fffdf7', 'stroke-width': 1 }, o);
  } else st.el('rect', { x: -7, y: -7, width: 14, height: 14, rx: 3, fill: '#ffcf3f', stroke: INK, 'stroke-width': 1.5 }, o);
  return o;
}
/** Where block k of a kind sits inside its column. */
const slot = (kind: number, k: number): [number, number] => (kind === 1 ? [(k % 5 - 2) * 17, Math.floor(k / 5) * 50] : [(k % 3 - 1) * 31, Math.floor(k / 3) * 31]);
function pile(st: Stage2D, kind: number, n: number, x: number, y: number, parent: Element) {
  for (let k = 0; k < n; k++) {
    const [a, b] = slot(kind, k), o = st.g(x + a, y + b, parent);
    o.dataset.role = 'block';
    st.play(block(st, kind, o), [{ scale: '0' }, { scale: '1' }], { duration: 300, delay: k * 60, fill: 'backwards', easing: 'cubic-bezier(.3,1.7,.5,1)' });
  }
}
const PLACE_NAMES = ['hundreds', 'tens', 'ones'];

// ---------- Explore ----------
type Topic = [string, (st: Stage2D, ctx: ToyContext, say: Say) => void | (() => void)];

let placeTurn = 0;
/** Grade 3: tap a digit and its blocks pop up. */
function digitTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  meadow(st, BLUE_SKY);
  guide(st);
  const layer = st.el('g');
  const deal = () => {
    layer.replaceChildren();
    const one = () => 1 + Math.floor(Math.random() * 9);
    const d = [one(), placeTurn++ % 3 === 2 ? 0 : one(), one()]; // every third number has no tens
    d.forEach((v, i) => {
      const x = 90 + i * 110, card = st.g(x, 48, layer), out = st.g(x, 0, layer);
      box(st, -40, -34, 80, 68, '#fffdf7', card);
      word(st, 0, 14, v, 42, card, '#d8423a');
      let open = false;
      boxTap(st, card, 80, 68, `Digit ${v}, ${PLACE_NAMES[i]}`, () => {
        if (open) return;
        open = true;
        const value = v * [100, 10, 1][i];
        box(st, -52, 92, 104, 176, '#fffdf7', out);
        word(st, 0, 116, PLACE_NAMES[i], 15, out);
        pile(st, i, v, 0, i === 1 ? 150 : 144, out);
        word(st, 0, 258, `= ${value}`, 20, out);
        ctx.sfx.tick();
        say(v ? `${v} ${PLACE_NAMES[i]} is ${value}.` : `0 ${PLACE_NAMES[i]}. There are no ${PLACE_NAMES[i]}.`);
      });
    });
    say(`This is ${d[0] * 100 + d[1] * 10 + d[2]}. Tap each digit.`);
  };
  const die = st.g(372, 272), b = cut(st, die, 'mi-bob');
  box(st, -20, -20, 40, 40, '#f58b84', b, 9);
  for (const x of [-8, 8]) for (const y of [-8, 8]) st.el('circle', { cx: x, cy: y, r: 3.5, fill: INK }, b);
  boxTap(st, die, 48, 48, 'A new number', deal);
  deal();
}

/** Grade 3: drag the jar to fill it and see how many jars of 100 that is. */
function pourTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  meadow(st, PALE_GREEN);
  guide(st);
  const j = jar(st, 230, 100, 1000);
  unitKey(st, 100);
  const num = counter(st, 200, 256);
  let last = '';
  const to = (v: number) => {
    v = Math.max(0, Math.min(1000, Math.round(v / 10) * 10));
    if (v === j.count()) return;
    j.set(v);
    ctx.sfx.tick();
    const k = Math.round(v / 100);
    num.set(k * 100);
    const t = k ? `About ${plural(k, 'small jar')} of 100. So about ${k * 100}.` : 'Less than one small jar.';
    if (t !== last) say(last = t);
  };
  dragOn(st, p => p.x > 150 && p.x < 310 && p.y < 230, p => to((214 - p.y) / 170 * 1000));
  slider(j.o, 'The jar. Drag up to fill it. Arrow keys work too.', d => to(j.count() + d * 100));
  say('Drag the jar to fill it. Each band is 100.');
}

const TOPICS: Topic[] = [['Read a number', digitTopic], ['Fill the jar', pourTopic]];

export function sceneExplore(ctx: ToyContext, speak: (text: string) => void): { el: HTMLElement; destroy(): void } {
  if (ctx.stage === 1) return grade1Explore(ctx, speak);
  if (ctx.stage === 2) return grade2Explore(ctx, speak);
  const topics = TOPICS;
  const out = h('p', { class: 'text-center font-display font-bold text-lg min-h-14', role: 'scene-say' });
  out.setAttribute('aria-live', 'polite');
  const holder = h('div');
  let st: Stage2D | undefined, stop: void | (() => void);
  const tabs = topics.map(([name], i) => button(name, () => show(i), PLAIN, 'scene-topic'));
  const close = () => { stop?.(); st?.destroy(); };
  function show(topic: number) {
    close();
    const page = st = createStage();
    let ready = false; // the first line is shown, not spoken
    const say: Say = (text, spoken = text) => { if (!page.alive()) return; out.textContent = text; if (ready) speak(spoken); };
    holder.replaceChildren(page.root);
    stop = topics[topic][1](page, ctx, say);
    ready = true;
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === topic)));
  }
  show(0);
  const el = h('div', { class: 'flex flex-col gap-2 w-full min-w-0' }, h('div', { class: 'grid grid-flow-col auto-cols-fr gap-2' }, ...tabs), holder, out);
  return { el, destroy: close };
}

// ---------- Challenge ----------
// The scene never gives the answer away: a wrong try only gets a puzzled Hoho.
export interface Game {
  /** null while the child has not done anything yet. */
  answer(): number | null;
  /** Puts an answer on the page at once, for "Show me". */
  choose(answer: number): void;
  /** "Show me" one piece at a time, for counting questions: each call adds the next apple or wagon and returns the total. */
  steps?(target: number): (() => number)[];
  stop?(): void;
}
type Maker = (st: Stage2D, q: Count20Question, ctx: ToyContext) => Game;

/** Grade 3: drag (or tap) blocks onto the mat. */
const matGame: Maker = (st, _q, ctx) => {
  meadow(st, BLUE_SKY);
  const d = [0, 0, 0], num = counter(st, 200, 28), X = (i: number) => 90 + i * 110, cols: SVGElement[] = [];
  const total = () => d[0] * 100 + d[1] * 10 + d[2];
  const draw = (i: number) => {
    cols[i].replaceChildren();
    pile(st, i, d[i], 0, i === 1 ? -28 : -34, cols[i]);
    num.set(total());
  };
  PLACE_NAMES.forEach((name, i) => {
    const o = st.g(X(i), 140);
    box(st, -52, -78, 104, 158, '#fffdf7', o);
    word(st, 0, -60, name, 15, o);
    cols[i] = st.el('g', {}, o);
    boxTap(st, o, 104, 158, `Take one away from ${name}`, () => { if (d[i]) { d[i]--; draw(i); ctx.sfx.tick(); } });
  });
  const add = (i: number) => { if (d[i] >= 9) return; d[i]++; draw(i); ctx.sfx.tick(); };
  let held: { i: number; o: Piece; x: number; y: number } | null = null;
  [0, 1, 2].forEach(i => {
    const a = st.g(X(i), 262), b = cut(st, a, 'mi-bob');
    block(st, i, st.el('g', { transform: 'scale(1.25)' }, b));
    boxTap(st, a, 80, 62, `Add a block to ${PLACE_NAMES[i]}`, () => add(i)); // a tap (or Enter) adds one
    a.style.touchAction = 'none';
    a.addEventListener('pointerdown', ev => {
      const p = at(st, ev as PointerEvent);
      if (!p) return;
      held = { i, o: st.g(p.x, p.y), x: p.x, y: p.y };
      held.o.style.pointerEvents = 'none';
      block(st, i, held.o);
    });
  });
  st.svg.style.touchAction = 'none';
  st.svg.onpointermove = ev => { const p = at(st, ev); if (p && held) st.place(held.o, p.x, p.y); };
  st.svg.onpointerup = ev => {
    if (!held) return;
    const p = at(st, ev);
    held.o.remove();
    // A still finger is a tap, and the click handler above already counts it.
    if (p && p.y < 225 && Math.hypot(p.x - held.x, p.y - held.y) >= 8) add(held.i);
    held = null;
  };
  st.svg.onpointerleave = () => { held?.o.remove(); held = null; };
  return {
    answer: total,
    choose: n => [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10].forEach((v, i) => { d[i] = v; draw(i); }),
  };
};

/** Grade 3: stack small jars until the tower is as tall as the filling. */
const towerGame: Maker = (st, q, ctx) => {
  const { target } = q as Q<'estimate'>;
  meadow(st, PALE_GREEN);
  const j = jar(st, 140, 100, 1000);
  j.set(target);
  let k = 0;
  const num = counter(st, 300, 26), stack = st.el('g');
  const draw = () => {
    stack.replaceChildren();
    for (let i = 0; i < k; i++) {
      const o = st.g(300, 206 - i * 17, stack);
      o.dataset.role = 'small-jar';
      st.el('rect', { x: -34, y: -7, width: 68, height: 15, rx: 4, fill: i % 2 ? '#e8413a' : '#ff8a3c', stroke: INK, 'stroke-width': 1.5 }, o);
    }
    num.set(k * 100);
  };
  boxTap(st, st.g(300, 130), 84, 170, 'Take one small jar off the tower', () => { if (k) { k--; draw(); ctx.sfx.tick(); } });
  st.svg.append(stack);
  stack.style.pointerEvents = 'none';
  const add = st.g(300, 258), b = cut(st, add, 'mi-bob');
  box(st, -30, -14, 60, 28, '#d8f1fb', b, 7);
  word(st, 0, 6, '100', 16, b);
  boxTap(st, add, 84, 48, 'Stack one small jar of 100', () => { if (k < 10) { k++; draw(); ctx.sfx.tick(); } });
  draw();
  return { answer: () => (k ? k * 100 : null), choose: n => { k = n / 100; draw(); } };
};

export const estimateUnit = (q: Q<'estimate'>, stage: number) => q.unit ?? (stage === 3 ? 100 : stage === 2 ? 10 : 0);

/** Grade 3 builds numbers from blocks and stacks small jars. */
const makerFor = (q: Count20Question): Maker => (q.kind === 'build' ? matGame : towerGame);

export function buildGame(el: HTMLElement, q: Count20Question, ctx: ToyContext, show = false) {
  const st = createStage();
  let game: Game, pip: Hoho | undefined, root: HTMLElement;
  if (ctx.stage <= 2) {
    // Mode main: the scene takes the shape of the free space, and redraws Hoho with everything else.
    const play = (ctx.stage === 1 ? grade1Game : grade2Game)(st, q, ctx, show);
    root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root));
    el.append(root);
    play.start();
    game = play;
  } else {
    pip = guide(st);
    game = makerFor(q)(st, q, ctx);
    st.svg.append(pip); // Hoho stands in front of the scenery
    root = h('div', { class: 'w-full min-w-0 max-w-[640px] mx-auto' }, st.root);
    el.append(root);
  }
  return { game, st, pip, root, destroy: () => { game.stop?.(); st.destroy(); root.remove(); } };
}

export function gameChallenge(el: HTMLElement, q: Count20Question, ctx: ToyContext): ChallengeView<number> {
  let page = buildGame(el, q, ctx);
  const right = q.kind === 'estimate' ? q.answer : q.target;
  let acting: Promise<void> | undefined;
  return {
    // Check calls this: the scene then shows how Hoho feels about it.
    getAnswer: () => {
      const a = page.game.answer();
      if (a === null) return -1;
      if (!page.pip) {
        (page.game as PlayGame).react(a === right);
        acting = page.st.wait(700);
      } else if (a === right) page.st.win(200, 120, page.pip);
      else sad(page.st, page.pip);
      return a;
    },
    // Mode main: the verdict waits until Hoho has reacted.
    settle: () => acting,
    // Building answers can be empty (zero apples is a real answer), so only choosing needs something done.
    ...(q.kind === 'flash' || q.kind === 'estimate' ? { hasAnswer: () => page.game.answer() !== null } : {}),
    reset: () => { page.destroy(); page = buildGame(el, q, ctx); },
    destroy: () => page.destroy(),
  };
}
