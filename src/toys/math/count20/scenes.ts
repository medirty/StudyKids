// Counting Jar as pop-up book scenes (approved mockup phase2-count20-popup.html).
// Grade 1: an orchard (mode main, grade1.ts). Grade 2: a night station (mode main, grade2.ts).
// Grade 3: a block workshop (mode main, grade3.ts).
import type { ChallengeView, ToyContext } from '../../../core/types';
import type { Count20Question } from '../../../packs/math/count20';
import { h } from '../../../ui/dom';
import { grade1Explore, grade1Game, type PlayGame } from './grade1';
import { grade2Explore } from './grade2';
import { grade2Game } from './grade2Challenge';
import { grade3Explore } from './grade3';
import { grade3Game } from './grade3Challenge';
import { tap } from '../measureIt/rest';
import { createStage, type Piece, type Stage2D } from '../measureIt/stage';

const INK = '#3a2a24';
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

// ---------- Explore ----------
export function sceneExplore(ctx: ToyContext, speak: (text: string) => void): { el: HTMLElement; destroy(): void } {
  return (ctx.stage === 1 ? grade1Explore : ctx.stage === 2 ? grade2Explore : grade3Explore)(ctx, speak);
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
export const estimateUnit = (q: Extract<Count20Question, { kind: 'estimate' }>, stage: number) => q.unit ?? (stage === 3 ? 100 : stage === 2 ? 10 : 0);

export function buildGame(el: HTMLElement, q: Count20Question, ctx: ToyContext, show = false) {
  const st = createStage();
  // Mode main: the scene takes the shape of the free space, and redraws Hoho with everything else.
  const game: PlayGame = ctx.stage === 1 ? grade1Game(st, q, ctx, show) : ctx.stage === 2 ? grade2Game(st, q, ctx, show) : grade3Game(st, q, ctx);
  const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root));
  el.append(root);
  game.start();
  return { game, st, root, destroy: () => { game.stop?.(); st.destroy(); root.remove(); } };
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
      page.game.react(a === right);
      acting = page.st.wait(700);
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
