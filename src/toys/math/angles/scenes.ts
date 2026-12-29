// Angles & Turns as pop-up book scenes (approved mockup phase2-angles-popup.html).
// Grade 2 (a paper turtle turns in a pond) plays in mode main: grade2.ts and grade2Challenge.ts.
// The pages here are grade 3: a paper crocodile's mouth is the angle.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import { isRight, type AngleQuestion, type AngleView } from '../../../packs/math/angles';
import { MOUTH_WORDS, THINGS, mouthOf } from './shared';
import { button, h } from '../../../ui/dom';
import { chooser, tap } from '../measureIt/rest';
import { createStage, type Piece, type Stage2D } from '../measureIt/stage';
import { BLUE_SKY, PALE_GREEN, meadow, sad, type Hoho } from '../mirrorMove/page';
import { grade2Challenge, grade2Show, isGrade2 } from './grade2Challenge';

const INK = '#3a2a24';
const L = { stroke: INK, 'stroke-width': 2.5, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' };
const PLAIN = 'bg-white border-2 border-slate-300 text-slate-700 text-lg min-h-14 !px-2';
type Say = (text: string) => void;
type ViewOf<T extends AngleView['type']> = Extract<AngleView, { type: T }>;

/** No movement: the child asked for less, or the browser cannot animate. */
const still = () => !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches || typeof Element.prototype.animate !== 'function';
const guide = (st: Stage2D) => st.hohoAt(30, 298, 0.45);
const hop = (st: Stage2D, e: Element) => st.play(e, [{ translate: '0 0' }, { translate: '0 -14px' }, { translate: '0 0' }], { duration: 360 });
const shake = (st: Stage2D, e: Element) => st.play(e, [{ translate: '0 0' }, { translate: '-7px 0' }, { translate: '7px 0' }, { translate: '0 0' }], { duration: 300, iterations: 2 });
const clickOn = (e: Element) => e.dispatchEvent(new Event('click'));

// ---------- pieces of paper ----------
const cut = (st: Stage2D, parent: Element = st.svg, cls = '') => st.paper(st.el('g', cls ? { class: cls } : {}, parent));
function paper(st: Stage2D, x: number, y: number, w: number, ht: number, fill = '#fffdf7', parent: Element = st.svg) {
  const o = cut(st, parent);
  st.el('rect', { x, y, width: w, height: ht, rx: 12, fill, stroke: INK, 'stroke-width': 2.5 }, o);
  return o;
}
function word(st: Stage2D, x: number, y: number, t: string | number, size = 17, parent: Element = st.svg, fill = INK) {
  const e = st.el('text', { x, y, 'font-size': size, fill }, parent, t);
  e.style.pointerEvents = 'none';
  return e;
}
/** A ring and a finger-sized area around anything square. */
function boxTap(st: Stage2D, o: Piece, w: number, ht: number, label: string, fn: () => void) {
  o.prepend(st.el('rect', { class: 'mi-ring', x: -w / 2 - 4, y: -ht / 2 - 4, width: w + 8, height: ht + 8, rx: 16 }, o));
  st.el('rect', { x: -w / 2, y: -ht / 2, width: w, height: ht, fill: 'transparent' }, o);
  return tap(o, label, fn) as Piece;
}
function roundTap(st: Stage2D, o: Piece, r: number, label: string, fn: () => void) {
  o.prepend(st.el('circle', { class: 'mi-ring', r: r + 7 }, o));
  st.el('circle', { r: r + 6, fill: 'transparent' }, o);
  return tap(o, label, fn) as Piece;
}

// ---------- the crocodile: its mouth is the angle ----------
function croc(st: Stage2D, hx: number, hy: number, rot: number, deg: number, len = 125) {
  const o = st.g(hx, hy), lo = st.el<SVGGElement>('g', {}, o), up = st.el<SVGGElement>('g', {}, o);
  for (const [parent, top] of [[lo, false], [up, true]] as const) {
    const b = cut(st, parent), s = top ? -1 : 1;
    st.el('path', { d: `M0 0 H${len} Q${len + 14} ${s * 11} ${len} ${s * 22} H8 Q-10 ${s * 18} 0 0Z`, fill: '#62a653', stroke: INK, 'stroke-width': 2.5 }, b);
    for (let x = 40; x < len - 6; x += 18) st.el('path', { d: `M${x} 0 l6 ${-s * 9} l6 ${s * 9}Z`, fill: '#fffdf7', stroke: INK, 'stroke-width': 1.5 }, b);
    if (!top) continue;
    st.el('circle', { cx: 22, cy: -25, r: 11, fill: '#a8dc82', stroke: INK, 'stroke-width': 2.5 }, b);
    st.el('circle', { cx: 25, cy: -27, r: 4.5, fill: INK }, b);
    st.el('circle', { cx: len - 6, cy: -16, r: 3, fill: INK }, b);
  }
  const c = {
    o, deg,
    set(v: number) { c.deg = v; lo.style.transform = `rotate(${-rot}deg)`; up.style.transform = `rotate(${-rot - v}deg)`; },
  };
  c.set(deg);
  return c;
}
type Croc = ReturnType<typeof croc>;
/** Drag anywhere (or use the arrow keys) to open and close, in steps of 15 degrees. */
function drag(st: Stage2D, ctx: ToyContext, c: Croc, hx: number, hy: number, changed: (deg: number) => void) {
  let on = false;
  const to = (v: number) => {
    v = Math.max(15, Math.min(150, Math.round(v / 15) * 15));
    if (v === c.deg) return;
    c.set(v);
    ctx.sfx.tick();
    changed(v);
  };
  const move = (ev: PointerEvent) => {
    const m = st.svg.getScreenCTM?.();
    if (!on || !m) return;
    const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse());
    to(Math.atan2(hy - p.y, p.x - hx) * 180 / Math.PI);
  };
  st.svg.style.touchAction = 'none'; // a drag must not scroll the page
  st.svg.onpointerdown = ev => { on = true; move(ev); };
  st.svg.onpointermove = move;
  st.svg.onpointerup = st.svg.onpointerleave = () => { on = false; };
  c.o.classList.add('mi-tap');
  c.o.dataset.role = 'croc';
  c.o.setAttribute('tabindex', '0');
  c.o.setAttribute('role', 'slider');
  c.o.setAttribute('aria-label', 'Crocodile mouth. Arrow keys open and close it.');
  c.o.addEventListener('keydown', ev => {
    const d = ({ ArrowUp: 15, ArrowLeft: 15, ArrowDown: -15, ArrowRight: -15 } as Record<string, number>)[ev.key];
    if (d) { ev.preventDefault(); to(c.deg + d); }
  });
}
/** The yellow square corner to compare with. */
function corner(st: Stage2D, parent: Element, s = 52) {
  const b = cut(st, parent);
  st.el('path', { d: `M0 0 H${s} V${-s} H0Z`, fill: '#ffd766', 'fill-opacity': 0.7, stroke: INK, 'stroke-width': 2.5 }, b);
  st.el('path', { d: 'M14 0 V-14 H0', fill: 'none', stroke: INK, 'stroke-width': 2.5 }, b);
}

// ---------- things with and without square corners ----------
type Part = [string, Record<string, string | number>];
const shape = (d: string, fill: string): Part => ['path', { d, fill, ...L }];
const dot = (cx: number, cy: number, r: number, fill: string): Part => ['circle', { cx, cy, r, fill }];
/** One drawing per entry in THINGS. */
const ART: Part[][] = [
  [shape('M-26 -32 H26 V32 H-26Z', '#5aaef0'), shape('M-18 -32 V32', 'none')],
  [shape('M-30 -30 H30 V30 H-30Z', '#c9ecf7'), shape('M0 -30 V30 M-30 0 H30', 'none')],
  [shape('M-22 -34 H22 V34 H-22Z', '#c98a4b'), dot(12, 2, 4, '#ffd766')],
  [shape('M0 -34 L9 -11 L33 -10 L14 5 L21 29 L0 15 L-21 29 L-14 5 L-33 -10 L-9 -11Z', '#ffd23f')],
  [shape('M0 -34 L24 30 H-24Z', '#f58b84'), dot(0, -34, 6, '#6D5BD0')],
  [shape('M0 32 L-24 -26 Q0 -40 24 -26Z', '#ffcf3f'), dot(-5, -14, 6, '#d8423a'), dot(7, 0, 5, '#d8423a')],
];
/** Where the square corner lands on each thing: [x, y, turn]. */
const FIT = [[-26, 32, 0], [-30, 30, 0], [-22, 34, 0], [0, -34, 135], [0, -34, 135], [0, 32, -135]] as const;
const spotOf = (k: number): [number, number] => [92 + (k % 3) * 108, 66 + Math.floor(k / 3) * 108];
function thing(st: Stage2D, k: number, i: number, fn: (o: Piece) => void) {
  const [x, y] = spotOf(k), o = st.g(x, y), b = cut(st, o), a = st.el('g', {}, b);
  for (const [tag, attrs] of ART[i]) st.el(tag, attrs, a);
  return boxTap(st, o, 84, 80, THINGS[i].name, () => fn(o));
}

// ---------- Explore ----------
type Topic = [string, (st: Stage2D, ctx: ToyContext, say: Say) => void];

function mouthTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  meadow(st, BLUE_SKY);
  guide(st);
  corner(st, st.g(170, 220));
  const c = croc(st, 170, 220, 0, 45), tag = st.el('g');
  const show = (v: number) => {
    tag.replaceChildren();
    paper(st, 70, 14, 260, 44, v === 90 ? '#bbf7d0' : '#fffdf7', tag);
    word(st, 200, 43, MOUTH_WORDS[mouthOf(v)], 18, tag);
  };
  drag(st, ctx, c, 170, 220, v => {
    show(v);
    if (v !== 90) return;
    st.burst(196, 194);
    ctx.sfx.success();
    say('Snap! A right angle. It fits the square corner.');
  });
  show(45);
  say('Drag to open the mouth. Find the right angle.');
}

function cornerTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  meadow(st, PALE_GREEN);
  guide(st);
  paper(st, 34, 8, 336, 224);
  const tool = st.g(370, 276);
  corner(st, tool, 28);
  const order = THINGS.map((_, i) => i).sort(() => Math.random() - 0.5);
  let busy = false;
  order.forEach((i, k) => thing(st, k, i, async o => {
    if (busy) return;
    busy = true;
    st.svg.append(tool);
    const [x, y] = spotOf(k), [dx, dy, r] = FIT[i];
    await st.go(tool, x + dx, y + dy, { r, ms: 600 });
    if (!st.alive()) return;
    busy = false;
    ctx.sfx.tick();
    const { name, square } = THINGS[i];
    if (square) hop(st, o); else shake(st, o);
    say(square ? `The ${name} fits. It has a square corner: a right angle.` : `The ${name} does not fit. No right angle there.`);
  }));
  say('Tap a thing. Does the square corner fit?');
}

const TOPICS: Topic[] = [['Open and close', mouthTopic], ['Square corners', cornerTopic]];

export function sceneExplore(ctx: ToyContext, speak: Say): { el: HTMLElement; destroy(): void } {
  const topics = TOPICS;
  const out = h('p', { class: 'text-center font-display font-bold text-lg min-h-14', role: 'scene-say' });
  out.setAttribute('aria-live', 'polite');
  const holder = h('div');
  let st: Stage2D | undefined;
  const tabs = topics.map(([name], i) => button(name, () => show(i), PLAIN, 'scene-topic'));
  function show(topic: number) {
    st?.destroy();
    const page = st = createStage();
    let ready = false; // the first line is shown, not spoken
    const say: Say = text => { if (!page.alive()) return; out.textContent = text; if (ready) speak(text); };
    holder.replaceChildren(page.root);
    topics[topic][1](page, ctx, say);
    ready = true;
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === topic)));
  }
  show(0);
  const el = h('div', { class: 'flex flex-col gap-2 w-full min-w-0' }, h('div', { class: 'grid grid-flow-col auto-cols-fr gap-2' }, ...tabs), holder, out);
  return { el, destroy: () => st?.destroy() };
}

// ---------- Challenge ----------
// The scene never gives the answer away: a wrong try only gets a puzzled Hoho.
interface Game {
  answer(): string | null;
  /** Sets the answer, for "Show me". */
  choose(answer: string): void;
  /** What happens in the scene on Check. */
  react(ok: boolean): void;
}
type Maker = (st: Stage2D, q: AngleQuestion, ctx: ToyContext) => Game;

/** Pictures that are the answer buttons: tap one, then Check. */
function picks(st: Stage2D, ctx: ToyContext, pip: Hoho, add: (ch: (key: string, make: (pick: () => void) => SVGElement) => void) => void, onRight?: () => void): Game {
  const ch = chooser(ctx);
  const made = new Map<string, SVGElement>();
  add((key, make) => {
    const e = ch.add(key, make) as SVGElement;
    e.dataset.role = 'game-pick';
    made.set(key, e);
  });
  return {
    answer: ch.get,
    choose: key => { const e = made.get(key); if (e) clickOn(e); },
    react(ok) {
      const e = made.get(ch.get() ?? '');
      if (!ok) { sad(st, pip); if (e) shake(st, e); return; }
      if (e) hop(st, e);
      st.win(200, 120, pip);
      onRight?.();
    },
  };
}

const compareGame: Maker = (st, q, ctx) => {
  const { deg, rot } = q.view as ViewOf<'mouth'>;
  meadow(st, BLUE_SKY);
  const pip = guide(st), tool = st.g(356, 44);
  corner(st, tool, 34);
  croc(st, 178, 170, rot, deg, 112);
  st.svg.append(tool); // the square corner lies over the mouth
  const fit = () => void st.go(tool, 178, 170, { r: -rot, s: 1.4 });
  let out = false;
  roundTap(st, tool, 34, 'Try the square corner', () => {
    out = !out;
    if (out) fit(); else void st.go(tool, 356, 44);
  });
  return picks(st, ctx, pip, add => {
    ([['smaller', 'smaller', 45], ['right', 'right angle', 90], ['bigger', 'bigger', 135]] as const).forEach(([key, name, a], i) => add(key, pick => {
      const o = st.g(118 + i * 104, 250), b = cut(st, o);
      st.el('rect', { x: -48, y: -44, width: 96, height: 88, rx: 14, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, b);
      const e = a * Math.PI / 180, cx = a > 90 ? 6 : -16;
      st.el('path', { d: `M${cx + 34} 10 H${cx} L${cx + 34 * Math.cos(e)} ${10 - 34 * Math.sin(e)}`, fill: 'none', stroke: '#047857', 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, b);
      word(st, 0, 35, name, 16, b);
      return boxTap(st, o, 96, 88, name, pick);
    }));
  }, fit);
};

const openGame: Maker = (st, q, ctx) => {
  const { want, start } = q.view as ViewOf<'open'>;
  meadow(st, PALE_GREEN);
  const pip = guide(st), c = croc(st, 200, 230, 0, start);
  paper(st, 20, 12, 360, 46);
  word(st, 200, 42, want === 'right' ? 'exactly a right angle' : MOUTH_WORDS[want], 18);
  let moved = false;
  drag(st, ctx, c, 200, 230, () => { moved = true; });
  return {
    answer: () => (moved ? String(c.deg) : null),
    choose: a => { c.set(Number(a)); moved = true; },
    react(ok) {
      if (!ok) return sad(st, pip);
      st.win(200, 120, pip);
    },
  };
};

const cornersGame: Maker = (st, q, ctx) => {
  const { order } = q.view as ViewOf<'corners'>;
  meadow(st, BLUE_SKY);
  const pip = guide(st);
  paper(st, 34, 8, 336, 224);
  const on = new Set<number>(), els: Piece[] = [];
  order.forEach((i, k) => {
    const o = thing(st, k, i, () => {
      const was = on.has(i);
      if (was) on.delete(i); else on.add(i);
      o.setAttribute('aria-pressed', String(!was));
      ctx.sfx.tick();
    });
    o.setAttribute('aria-pressed', 'false');
    o.dataset.role = 'game-pick';
    els[i] = o;
  });
  return {
    answer: () => (on.size ? THINGS.filter((_, i) => on.has(i)).map(t => t.name).join(', ') : null),
    choose: a => a.split(', ').forEach(name => clickOn(els[THINGS.findIndex(t => t.name === name)])),
    react(ok) {
      if (!ok) return sad(st, pip);
      on.forEach(i => hop(st, els[i]));
      st.win(200, 120, pip);
    },
  };
};

const GAMES: Partial<Record<AngleQuestion['kind'], Maker>> = {
  compare: compareGame, openMouth: openGame, corners: cornersGame,
};

function build(el: HTMLElement, q: AngleQuestion, ctx: ToyContext) {
  const st = createStage(), game = GAMES[q.kind]!(st, q, ctx);
  const root = h('div', { class: 'w-full min-w-0 max-w-[640px] mx-auto' }, st.root);
  el.append(root);
  return { game, destroy: () => { st.destroy(); root.remove(); } };
}

export function gameChallenge(el: HTMLElement, q: AngleQuestion, ctx: ToyContext): ChallengeView<string | null> {
  if (isGrade2(q)) return grade2Challenge(el, q, ctx);
  let page = build(el, q, ctx);
  return {
    // Check calls this: the scene then shows what the child's answer does.
    getAnswer: () => {
      const a = page.game.answer();
      if (a !== null) page.game.react(isRight(q, a));
      return a;
    },
    hasAnswer: () => page.game.answer() !== null,
    reset: () => { page.destroy(); page = build(el, q, ctx); },
    destroy: () => page.destroy(),
  };
}

export function gameShow(el: HTMLElement, q: AngleQuestion, ctx: ToyContext): View {
  const page = isGrade2(q) ? null : build(el, q, ctx);
  const view = page ?? grade2Show(el, q, ctx);
  page?.game.choose(q.target);
  page?.game.react(true);
  // Pictures in the scene are buttons, so the whole page stops listening.
  el.querySelectorAll<HTMLElement>('[data-role="scene"]').forEach(e => { e.style.pointerEvents = 'none'; });
  return { destroy: view.destroy };
}
