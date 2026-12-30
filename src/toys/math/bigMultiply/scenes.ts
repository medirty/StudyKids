// The crayon workshop's paper pieces (approved mockup phase2-bigmultiply-popup.html).
// Big Multiply plays in mode main: grade3.ts (Explore) and grade3Challenge.ts (Challenge).
import { cut, word } from '../count20/scenes';
import type { Stage2D } from '../measureIt/stage';
import { paper } from '../multiply/scenes';

export const INK = '#3a2a24';
const HUE = ['#e8413a', '#ff8a3c', '#ffcf3f', '#62c24c', '#4fb3ea', '#7a6ad8'];

export const spoken = (t: string) => t.replace(/×/g, ' times ').replace(/\+/g, ' plus ').replace(/=/g, ' equals ');
export const split = (n: number) => [n - (n % 10), n % 10] as const;

/** A small drawing that never takes a tap. */
function deco(st: Stage2D, x: number, y: number, role: string, parent: Element) {
  const o = st.g(x, y, parent);
  o.style.pointerEvents = 'none';
  o.dataset.role = role;
  return o;
}
export function crayon(st: Stage2D, x: number, y: number, fill: string, parent: Element, ht = 32) {
  const o = deco(st, x, y, 'one', parent);
  st.el('path', { d: `M${-4} ${ht / 2} V${-ht / 2 + 8} L0 ${-ht / 2} L4 ${-ht / 2 + 8} V${ht / 2}Z`, fill, stroke: INK, 'stroke-width': 1.2, 'stroke-linejoin': 'round' }, o);
  st.el('rect', { x: -4, y: -1, width: 8, height: 8, fill: '#fffdf7', stroke: INK, 'stroke-width': 1 }, o);
  return o;
}
/** A wrapped bundle of ten: the tips poke out of the band. */
export function bundle(st: Stage2D, x: number, y: number, parent: Element) {
  const o = deco(st, x, y, 'ten', parent), c = cut(st, o);
  for (let i = 0; i < 10; i++) {
    const px = -13.5 + (i % 5) * 6 + (i > 4 ? 3 : 0), top = i > 4 ? -12 : -18;
    st.el('path', { d: `M${px} 0 V${top + 5} L${px + 3} ${top} L${px + 6} ${top + 5} V0Z`, fill: HUE[i % 6], stroke: INK, 'stroke-width': 1 }, c);
  }
  st.el('rect', { x: -17, y: -5, width: 37, height: 22, rx: 4, fill: '#fffdf7', stroke: INK, 'stroke-width': 2 }, c);
  word(st, 1, 11, '10', 14, c);
  return o;
}
/** One opened box as a tray: bundles on the left, loose crayons on the right. `apart` tears the two sides. */
export function tray(st: Stage2D, x: number, y: number, n: number, parent: Element, apart = false) {
  const [t, ones] = split(n), o = st.g(0, 0, parent);
  o.dataset.role = 'tray';
  if (apart) {
    paper(st, x - 92, y, 176, 44, '#f6b45e', o);
    paper(st, x + 100, y, 160, 44, '#f6b45e', o);
  } else paper(st, x, y, 348, 44, '#f6b45e', o);
  const left = apart ? x - 178 : x - 150, right = apart ? x + 52 : x + 28;
  const step = !apart && t > 40 ? 33 : 41;
  for (let i = 0; i < t / 10; i++) bundle(st, left + 28 + i * step, y + 2, o);
  for (let i = 0; i < ones; i++) crayon(st, right + i * (apart ? 11.5 : 13), y, HUE[i % 6], o);
  return o;
}
/** Closed boxes side by side around `cx`, each labelled with how many it holds. */
export function shutBoxes(st: Stage2D, n: number, k: number, cx: number, y: number, parent: Element) {
  const w = 360 / k, bw = Math.min(w - 12, 86);
  for (let i = 0; i < k; i++) {
    const o = deco(st, cx - 180 + w * (i + 0.5), y, 'box', parent), c = cut(st, o, 'mi-bob');
    st.el('rect', { x: -bw / 2, y: -22, width: bw, height: 52, rx: 8, fill: '#f6b45e', stroke: INK, 'stroke-width': 2.5 }, c);
    st.el('rect', { x: -bw / 2 - 3, y: -32, width: bw + 6, height: 14, rx: 5, fill: '#d8423a', stroke: INK, 'stroke-width': 2.5 }, c);
    st.el('rect', { x: -18, y: -10, width: 36, height: 30, rx: 6, fill: '#fffdf7', stroke: INK, 'stroke-width': 1.5 }, c);
    word(st, 0, 12, n, 19, c);
  }
}
/** Arrives from (dx, dy) away, over an arc. */
export const fly = (st: Stage2D, o: Element, dx: number, dy: number, ms = 420, delay = 0) =>
  st.play(o.firstElementChild!, [{ translate: `${dx}px ${dy}px` }, { translate: `${dx / 2}px ${dy / 2 - 46}px`, offset: 0.5 }, { translate: '0px 0px' }], { duration: ms, delay, easing: 'ease-out', fill: 'backwards' });
