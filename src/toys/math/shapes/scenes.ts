// Shape Spotter grades 1-3 as pop-up book pieces (approved mockup phase2-shapes-popup.html): the paper
// drawings and picture buttons shared by grade1.ts, grade2*.ts and grade3*.ts.
import { SHAPES, type ShapeId } from './data';
import { friend } from '../measureIt/art';
import { tap } from '../measureIt/rest';
import type { Piece, Stage2D } from '../measureIt/stage';

const INK = '#3a2a24';
const BLUE = '#4fb3ea', GOLD = '#ffcf3f', GREEN = '#62c24c', CORAL = '#ff8a6b', PLUM = '#9b85e0', WHITE = '#fffdf7';
type Pt = [number, number];

// ---------- paper ----------
const cut = (st: Stage2D, parent: Element = st.svg, cls = '') => st.paper(st.el('g', cls ? { class: cls } : {}, parent));
/** A paper card, centred on x,y. */
export function paper(st: Stage2D, x: number, y: number, w: number, ht: number, fill = WHITE, parent: Element = st.svg, rx = 12) {
  const o = cut(st, parent);
  st.el('rect', { x: x - w / 2, y: y - ht / 2, width: w, height: ht, rx, fill, stroke: INK, 'stroke-width': 2.5 }, o);
  return o;
}
export function word(st: Stage2D, x: number, y: number, t: string | number, size = 17, parent: Element = st.svg, fill = INK) {
  const e = st.el('text', { x, y, 'font-size': size, fill }, parent, t);
  e.style.pointerEvents = 'none';
  return e;
}
// ---------- flat shapes ----------
export type Flat = 'circle' | 'triangle' | 'square' | 'rectangle' | 'pentagon' | 'hexagon' | 'octagon';
const around = (n: number, r: number, turn = 0): Pt[] => Array.from({ length: n }, (_, i) => {
  const a = -Math.PI / 2 + turn + i * 2 * Math.PI / n;
  return [+(r * Math.cos(a)).toFixed(1), +(r * Math.sin(a)).toFixed(1)];
});
export const FLAT: Record<Flat, { c: string; p?: (r: number) => Pt[] }> = {
  circle: { c: CORAL },
  triangle: { c: GOLD, p: r => [[0, -r], [r, r * 0.75], [-r, r * 0.75]] },
  square: { c: BLUE, p: r => { const a = r * 0.82; return [[-a, -a], [a, -a], [a, a], [-a, a]]; } },
  rectangle: { c: GREEN, p: r => [[-r * 1.2, -r * 0.65], [r * 1.2, -r * 0.65], [r * 1.2, r * 0.65], [-r * 1.2, r * 0.65]] },
  pentagon: { c: PLUM, p: r => around(5, r) },
  hexagon: { c: CORAL, p: r => around(6, r) },
  octagon: { c: GOLD, p: r => around(8, r, Math.PI / 8) },
};
const dOf = (p: Pt[]) => 'M' + p.map(q => q.join(' ')).join('L') + 'Z';
export const flatD = (id: Flat, r: number) => {
  const f = FLAT[id].p;
  return f ? dOf(f(r)) : `M${-r} 0a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
};
export function flatCut(st: Stage2D, id: Flat, r: number, parent: Element, fill = FLAT[id].c) {
  const c = cut(st, parent);
  st.el('path', { d: flatD(id, r), fill, stroke: INK, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, c);
  return c;
}

// ---------- solid shapes, drawn on a 100 x 100 card centred on 0,0 ----------
/** `hull` is the outline the choice mark follows; each face is light ('l'), plain or dark ('d'). */
const SOLID: Record<string, { c: string; hull: string; f: [string, string][] }> = {
  cube: { c: BLUE, hull: 'M0 -42L38 -22V22L0 42L-38 22V-22Z', f: [['M0 -42L38 -22L0 -2L-38 -22Z', 'l'], ['M-38 -22L0 -2V42L-38 22Z', ''], ['M0 -2L38 -22V22L0 42Z', 'd']] },
  cuboid: { c: GREEN, hull: 'M-44 -8L-22 -28H44V20L22 40H-44Z', f: [['M-44 -8L-22 -28H44L22 -8Z', 'l'], ['M-44 -8H22V40H-44Z', ''], ['M22 -8L44 -28V20L22 40Z', 'd']] },
  sphere: { c: CORAL, hull: 'M-40 0a40 40 0 1 0 80 0a40 40 0 1 0 -80 0Z', f: [['M-40 0a40 40 0 1 0 80 0a40 40 0 1 0 -80 0Z', ''], ['M-22 -14a11 8 0 1 0 22 0a11 8 0 1 0 -22 0Z', 'l']] },
  cylinder: { c: PLUM, hull: 'M-30 -26A30 12 0 0 1 30 -26V26A30 12 0 0 1 -30 26Z', f: [['M-30 -26V26A30 12 0 0 0 30 26V-26Z', ''], ['M-30 -26A30 12 0 0 0 30 -26A30 12 0 0 0 -30 -26Z', 'l']] },
  cone: { c: GOLD, hull: 'M0 -42L34 26A34 13 0 0 1 -34 26Z', f: [['M0 -42L34 26A34 13 0 0 1 -34 26Z', ''], ['M0 -42L34 26L10 36Z', 'd']] },
  pyramid: { c: CORAL, hull: 'M0 -42L42 20L2 42L-42 24Z', f: [['M0 -42L-42 24L2 42Z', ''], ['M0 -42L2 42L42 20Z', 'd']] },
};
export function solidCut(st: Stage2D, id: ShapeId, k: number, parent: Element) {
  const c = cut(st, parent), g = st.el('g', { transform: `scale(${k})` }, c);
  for (const [d, shade] of SOLID[id].f) {
    st.el('path', { d, fill: SOLID[id].c, stroke: INK, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, g);
    if (shade) st.el('path', { d, fill: shade === 'l' ? '#fff' : '#000', 'fill-opacity': shade === 'l' ? 0.4 : 0.18 }, g);
  }
  return c;
}

/** Real things, one per solid. */
const K = `stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"`;
const THING: Record<string, string> = {
  sphere: `<circle r="30" fill="${WHITE}" ${K}/><path d="M0 -12L12 -3L7 11H-7L-12 -3Z" fill="${INK}"/><path d="M0 -12V-30M12 -3L28 -10M7 11L17 25M-7 11L-17 25M-12 -3L-28 -10" fill="none" ${K}/>`,
  cube: `<path d="M-26 -16L-12 -30H30V14L16 28H-26Z" fill="${WHITE}" ${K}/><path d="M-26 -16H16V28M16 -16L30 -30" fill="none" ${K}/><circle cx="-14" cy="-4" r="4" fill="#e8413a"/><circle cx="-5" cy="6" r="4" fill="#e8413a"/><circle cx="4" cy="16" r="4" fill="#e8413a"/>`,
  cylinder: `<path d="M-22 -26V26A22 8 0 0 0 22 26V-26Z" fill="#c9d3da" ${K}/><ellipse cy="-26" rx="22" ry="8" fill="#e8eef2" ${K}/><path d="M-22 -12Q0 -4 22 -12V14Q0 22 -22 14Z" fill="#e8413a" ${K}/>`,
  cone: `<path d="M0 -36L26 26Q0 38 -26 26Z" fill="#7a6ad8" ${K}/><path d="M-9 -15Q0 -10 9 -15M-19 9Q0 17 19 9" fill="none" stroke="#ffd766" stroke-width="6"/><circle cy="-37" r="7" fill="#ff8a3c" ${K}/>`,
  cuboid: `<path d="M-36 -6L-20 -20H36V14L20 28H-36Z" fill="#f6b45e" ${K}/><path d="M-36 -6H20V28M20 -6L36 -20" fill="none" ${K}/><path d="M-22 4H6" stroke="${WHITE}" stroke-width="6"/>`,
  pyramid: `<path d="M0 -34L-36 22L2 34Z" fill="#f4c979" ${K}/><path d="M0 -34L2 34L36 18Z" fill="#d9a25f" ${K}/><path d="M-8 26L-2 4L6 29Z" fill="#8a5a34" ${K}/>`,
};
export function thingCut(st: Stage2D, id: ShapeId, parent: Element, k = 1) {
  const c = cut(st, parent);
  c.innerHTML = `<g transform="scale(${k})">${THING[id]}</g>`;
  return c;
}
export function turtle(st: Stage2D, x: number, y: number, k: number) {
  const o = st.g(x, y);
  o.classList.add('mi-ghost');
  cut(st, st.el('g', { class: 'mi-bob' }, o)).innerHTML = friend('Turtle', 'calm', k);
  return o;
}

// ---------- picture buttons: the choice mark has the outline of the picture ----------
export function shaped(st: Stage2D, x: number, y: number, d: string, label: string, fn: () => void, draw: (parent: Element) => void, parent: Element = st.svg, hit = 86, ring = 1.22) {
  const o = st.g(x, y, parent);
  o.classList.add('sh-pick');
  st.el('path', { class: 'mi-ring', d, transform: `scale(${ring})` }, o);
  draw(st.el('g', { class: 'mi-bob' }, o));
  st.el('rect', { x: -hit / 2, y: -hit / 2, width: hit, height: hit, fill: 'transparent' }, o);
  return tap(o, label, fn) as Piece;
}
export const flatBtn = (st: Stage2D, x: number, y: number, id: Flat, r: number, label: string, fn: () => void, parent: Element = st.svg) =>
  shaped(st, x, y, flatD(id, r), label, fn, b => flatCut(st, id, r, b), parent, Math.max(56, r * 2.3));
export const solidBtn = (st: Stage2D, x: number, y: number, id: ShapeId, k: number, label: string, fn: () => void, parent: Element = st.svg, hit = 100 * k) =>
  shaped(st, x, y, SOLID[id].hull, label, fn, b => solidCut(st, id, k, b), parent, hit, 1.22 * k);
/** A square paper button with words or a drawing on it. */
export function boxBtn(st: Stage2D, x: number, y: number, w: number, ht: number, label: string, fn: () => void, draw: (parent: Element) => void, parent: Element = st.svg) {
  const o = st.g(x, y, parent);
  o.classList.add('sh-pick');
  st.el('rect', { class: 'mi-ring', x: -w / 2 - 4, y: -ht / 2 - 4, width: w + 8, height: ht + 8, rx: 16 }, o);
  draw(o);
  st.el('rect', { x: -w / 2, y: -ht / 2, width: w, height: ht, fill: 'transparent' }, o);
  return tap(o, label, fn) as Piece;
}
