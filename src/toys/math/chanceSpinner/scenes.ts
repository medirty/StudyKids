// Chance Spinner's pieces of paper (approved mockup phase2-chance-popup.html): wheel, balls, jars,
// ladder and die, shared by the grade 2 and grade 3 scenes.
import { COLOUR_HEX, type SpinColour } from './shared';
import { tap } from '../measureIt/rest';
import type { Piece, Stage2D } from '../measureIt/stage';

export const INK = '#3a2a24';
/** Every colour also carries its own shape, so colour is never the only clue. */
const MARK: Record<SpinColour, string> = {
  Red: 'M0 7 C-12 -2 -8 -11 0 -4 C8 -11 12 -2 0 7Z',
  Blue: 'M0 -9 C7 0 9 7 0 8 C-9 7 -7 0 0 -9Z',
  Green: 'M-9 7 C-10 -6 2 -10 9 -8 C8 3 -1 9 -9 7Z',
  Yellow: 'M0 -10 L3 -3 L10 -3 L4 2 L6 9 L0 5 L-6 9 L-4 2 L-10 -3 L-3 -3Z',
};

export const rnd = (n: number) => Math.floor(Math.random() * n);
export const hop = (st: Stage2D, e: Element) => st.play(e, [{ translate: '0 0' }, { translate: '0 -14px' }, { translate: '0 0' }], { duration: 360 });
export const shake = (st: Stage2D, e: Element) => st.play(e, [{ translate: '0 0' }, { translate: '-7px 0' }, { translate: '7px 0' }, { translate: '0 0' }], { duration: 300, iterations: 2 });
function popUp(st: Stage2D, e: Element, delay = 0) {
  st.play(e, [{ scale: '1 0', rotate: '-4deg' }, { scale: '1 1', rotate: '0deg' }], { duration: 620, delay, easing: 'cubic-bezier(.3,1.7,.5,1)', fill: 'backwards' });
}

// ---------- pieces of paper ----------
export const cut = (st: Stage2D, parent: Element = st.svg, cls = '') => st.paper(st.el('g', cls ? { class: cls } : {}, parent));
export function paper(st: Stage2D, x: number, y: number, w: number, ht: number, parent: Element = st.svg) {
  const o = cut(st, parent);
  st.el('rect', { x, y, width: w, height: ht, rx: 12, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, o);
  return o;
}
export function word(st: Stage2D, x: number, y: number, t: string | number, size = 17, parent: Element = st.svg, fill = INK) {
  const e = st.el('text', { x, y, 'font-size': size, fill }, parent, t);
  e.style.pointerEvents = 'none';
  return e;
}
export function mark(st: Stage2D, c: SpinColour, parent: Element, k = 1, x = 0, y = 0) {
  const p = st.el('path', { d: MARK[c], fill: '#fffdf7', transform: `translate(${x} ${y}) scale(${k})` }, parent);
  p.style.pointerEvents = 'none';
  return p;
}
/** A paper ball of one colour. */
export function ball(st: Stage2D, x: number, y: number, c: SpinColour, r = 15, parent: Element = st.svg, delay?: number) {
  const o = st.g(x, y, parent), b = st.el('g', { class: 'mi-pop' }, o), p = cut(st, b);
  st.el('circle', { r, fill: COLOUR_HEX[c], stroke: INK, 'stroke-width': 2.5 }, p);
  mark(st, c, p, r / 15);
  o.dataset.colour = c;
  if (delay !== undefined) popUp(st, b, delay);
  return o;
}
/** A ring and a finger-sized area, for round things. */
export function roundTap(st: Stage2D, o: Piece, r: number, label: string, fn: () => void) {
  o.prepend(st.el('circle', { class: 'mi-ring', r: r + 7 }, o));
  st.el('circle', { r: r + 6, fill: 'transparent' }, o);
  return tap(o, label, fn) as Piece;
}

// ---------- the spinner: a paper wheel on a stick ----------
export function wheel(st: Stage2D, cx: number, cy: number, r: number, start: SpinColour[], parent: Element = st.svg, from = 0) {
  const parts = [...start], n = parts.length, o = st.g(cx, cy, parent);
  st.el('path', { d: `M-14 ${r + 26} L-5 0 H5 L14 ${r + 26}Z`, fill: '#8a5a34', stroke: INK, 'stroke-width': 2.5 }, cut(st, o));
  st.el('circle', { r: r + 7, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, cut(st, o));
  const disc = st.g(0, 0, o);
  const at = (deg: number, d: number) => [d * Math.sin(deg * Math.PI / 180), -d * Math.cos(deg * Math.PI / 180)];
  const els = parts.map((c, i) => {
    const a = i * 360 / n, b = (i + 1) * 360 / n, [x1, y1] = at(a, r), [x2, y2] = at(b, r), [mx, my] = at(a + 180 / n, r * 0.66);
    const p = st.el('g', {}, disc);
    const slice = st.el('path', { d: `M0 0 L${x1.toFixed(2)} ${y1.toFixed(2)} A${r} ${r} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)}Z`, fill: COLOUR_HEX[c], stroke: '#fffdf7', 'stroke-width': 4 }, p);
    slice.dataset.colour = c;
    const m = mark(st, c, p, r / 55, mx, my);
    return { p, slice, m };
  });
  st.el('path', { d: `M0 ${-r + 14} L-13 ${-r - 14} H13Z`, fill: INK, stroke: '#fffdf7', 'stroke-width': 2 }, cut(st, o));
  let turn = from;
  st.place(disc, 0, 0, turn);
  return {
    parts, els,
    turn: () => turn,
    /** The colour under the pointer once the wheel stops. */
    landed: () => parts[Math.floor(((360 - turn % 360) % 360) / (360 / n))],
    paint(i: number, c: SpinColour) {
      parts[i] = c;
      els[i].slice.setAttribute('fill', COLOUR_HEX[c]);
      els[i].slice.dataset.colour = c;
      els[i].m.setAttribute('d', MARK[c]);
    },
    /** Turns the wheel so the pointer ends on a random part, and gives that colour. */
    spin(): Promise<SpinColour> {
      const i = rnd(n);
      turn = (Math.floor(turn / 360) + 4) * 360 - (i + 0.5) * 360 / n;
      return st.go(disc, 0, 0, { r: turn, ms: 1500, ease: 'cubic-bezier(.15,.7,.2,1)' }).then(() => parts[i]);
    },
  };
}
/** The big round knob that spins. */
export function knob(st: Stage2D, x: number, y: number, fn: () => void, parent: Element = st.svg) {
  const o = st.g(x, y, parent), b = cut(st, o, 'mi-bob');
  st.el('circle', { r: 30, fill: '#047857', stroke: INK, 'stroke-width': 2.5 }, b);
  st.el('path', { d: 'M-13 4 A13 13 0 1 1 6 12', fill: 'none', stroke: '#fffdf7', 'stroke-width': 5, 'stroke-linecap': 'round' }, b);
  st.el('path', { d: 'M11 4 L5 14 L16 17Z', fill: '#fffdf7' }, b);
  return roundTap(st, o, 30, 'Spin', fn);
}

export function jar(st: Stage2D, c: SpinColour, n: number, parent: Element = st.svg) {
  const o = st.g(0, 0, parent), b = cut(st, o);
  st.el('path', { d: 'M-30 -64 H30 L26 14 Q0 22 -26 14Z', fill: '#eefaff', 'fill-opacity': 0.85, stroke: INK, 'stroke-width': 2.5 }, b);
  st.el('rect', { x: -34, y: -74, width: 68, height: 12, rx: 5, fill: COLOUR_HEX[c], stroke: INK, 'stroke-width': 2.5 }, b);
  st.el('circle', { cy: -38, r: 13, fill: COLOUR_HEX[c], stroke: INK, 'stroke-width': 2 }, b);
  mark(st, c, b, 0.9, 0, -38);
  for (let k = 0; k < n; k++) st.el('circle', { cx: -15 + (k % 3) * 15, cy: 8 - Math.floor(k / 3) * 13, r: 6.5, fill: COLOUR_HEX[c], stroke: INK, 'stroke-width': 1.5 }, b);
  return o;
}
export async function fly(st: Stage2D, c: SpinColour, from: [number, number], to: [number, number]) {
  const b = ball(st, from[0], from[1], c, 12);
  await st.go(b, to[0], to[1], { ms: 600, ease: 'cubic-bezier(.4,-.4,.6,1)' });
  b.remove();
}

export const LADDER: Record<string, number> = { will: 62, might: 132, 'will not': 202 };
export function ladder(st: Stage2D, parent: Element) {
  const o = st.g(0, 0, parent), b = cut(st, o);
  for (const dx of [-42, 42]) st.el('rect', { x: dx - 4, y: 34, width: 8, height: 220, rx: 4, fill: '#c98a4b', stroke: INK, 'stroke-width': 2 }, b);
  for (const [k, y] of Object.entries(LADDER)) {
    st.el('rect', { x: -52, y: y - 17, width: 104, height: 34, rx: 12, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, b);
    word(st, 0, y + 6, k, 17, b);
  }
  return o;
}

const PIPS: Record<number, number[][]> = {
  1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
};
export function die(st: Stage2D, x: number, y: number, n: number, k = 1, parent: Element = st.svg) {
  const o = st.g(x, y, parent), body = st.el('g', {}, o), b = cut(st, body);
  st.el('rect', { x: -40 * k, y: -40 * k, width: 80 * k, height: 80 * k, rx: 16 * k, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, b);
  const dots = st.el('g', {}, b);
  const face = (v: number) => {
    dots.replaceChildren();
    for (const [px, py] of PIPS[v]) st.el('circle', { cx: px * 20 * k, cy: py * 20 * k, r: 7.5 * k, fill: INK }, dots);
  };
  face(n);
  return { o, body, face };
}
