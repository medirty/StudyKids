// Paper pieces the Graph Builder scenes share. The scenes themselves are in grade1.ts, grade2.ts and
// grade3.ts (approved mockup phase2-graph-popup.html).
import { tap } from '../measureIt/rest';
import type { Piece, Stage2D } from '../measureIt/stage';

const INK = '#3a2a24';
export const TINT = ['#f0a04a', '#e8605a', '#62a653', '#7a6ad0'];

// ---------- pieces of paper ----------
export function paper(st: Stage2D, x: number, y: number, w: number, ht: number, fill = '#fffdf7', parent: Element = st.svg) {
  const o = st.paper(st.el('g', {}, parent));
  st.el('rect', { x, y, width: w, height: ht, rx: 12, fill, stroke: INK, 'stroke-width': 2.5 }, o);
  return o;
}
export function word(st: Stage2D, x: number, y: number, t: string | number, size = 17, parent: Element = st.svg) {
  const e = st.el('text', { x, y, 'font-size': size, fill: INK }, parent, t);
  e.style.pointerEvents = 'none';
  return e;
}
function popUp(st: Stage2D, e: Element, delay = 0) {
  st.play(e, [{ scale: '1 0', rotate: '-4deg' }, { scale: '1 1', rotate: '0deg' }], { duration: 620, delay, easing: 'cubic-bezier(.3,1.7,.5,1)', fill: 'backwards' });
}
export function pic(st: Stage2D, x: number, y: number, ch: string, size: number, parent: Element = st.svg, delay = 0) {
  const o = st.g(x, y, parent), body = st.el('g', { class: 'mi-pop' }, o);
  st.thing(ch, size, body);
  popUp(st, body, delay);
  return o;
}
export const hop = (st: Stage2D, e: Element) => st.play(e, [{ translate: '0 0' }, { translate: '0 -14px' }, { translate: '0 0' }], { duration: 360 });
export const shake = (st: Stage2D, e: Element) => st.play(e, [{ translate: '0 0' }, { translate: '-7px 0' }, { translate: '7px 0' }, { translate: '0 0' }], { duration: 300, iterations: 2 });
/** A ring under it and a finger-sized area over it: the picture itself is the button. */
export function friendButton(st: Stage2D, x: number, y: number, ch: string, size: number, label: string, fn: () => void, parent: Element = st.svg) {
  const o = st.g(x, y, parent), w = Math.max(62, size + 10), ht = Math.max(62, size + 14);
  st.el('ellipse', { class: 'mi-ring', cy: 2, rx: w / 2, ry: 11 }, o);
  st.thing(ch, size, st.el('g', { class: 'mi-bob' }, o));
  st.el('rect', { x: -w / 2, y: 12 - ht, width: w, height: ht, fill: 'transparent' }, o);
  return tap(o, label, fn) as Piece;
}
/** A round yellow paper button inside the scene. */
export function disc(st: Stage2D, x: number, y: number, mark: string, label: string, fn: () => void, parent: Element = st.svg) {
  const o = st.g(x, y, parent);
  st.el('circle', { class: 'mi-ring', r: 28 }, o);
  const b = st.paper(st.el('g', {}, o));
  st.el('circle', { r: 23, fill: '#ffd766', stroke: INK, 'stroke-width': 2.5 }, b);
  word(st, 0, 8, mark, 22, b);
  st.el('circle', { r: 29, fill: 'transparent' }, o);
  return tap(o, label, fn);
}

// ---------- towers ----------
/** One paper block of a tower that stands on y = 232. */
export function block(st: Stage2D, x: number, i: number, fill: string, parent: Element = st.svg, ht = 26, base = 232) {
  const o = st.g(x, base - i * ht, parent);
  st.el('rect', { x: -24, y: -ht + 2, width: 48, height: ht - 3, rx: 6, fill, stroke: INK, 'stroke-width': 2.5 }, st.paper(st.el('g', {}, o)));
  o.dataset.role = 'block';
  return o;
}
export function drop(st: Stage2D, e: Piece, delay = 0) {
  const [x, y] = e._p;
  st.place(e, x, y - 90);
  return st.go(e, x, y, { ms: 520, delay });
}
export const BASKETS = [['red', '#e8605a'], ['yellow', '#ffd23f'], ['green', '#7cc46a']];
export const THINGS = [['🍎', 'red', 'apple'], ['🍌', 'yellow', 'banana'], ['🍃', 'green', 'leaf'], ['🍓', 'red', 'strawberry'], ['🌻', 'yellow', 'sunflower'], ['🐸', 'green', 'frog']];
