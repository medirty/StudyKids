// Pattern Maker paper pieces (approved mockup phase2-patternmaker-popup.html). Grade 2 lives in grade2.ts,
// grade 3 in grade3.ts.
import { SHAPE_LABEL, type ShapeId } from '../../../packs/art/patternDraw';
import { L } from '../../math/measureIt/art';
import { tap } from '../../math/measureIt/rest';
import type { Piece, Stage2D } from '../../math/measureIt/stage';

export const INK = '#3a2a24';

// ---------- paper pieces ----------
/** Makes a picture the button. The chosen one glows in its own shape. */
export function pickable(st: Stage2D, o: Piece, w: number, ht: number, dy: number, text: string, role: string, fn: (ev: Event) => void) {
  st.el('rect', { x: -w / 2, y: dy - ht + 12, width: w, height: ht, fill: 'transparent' }, o);
  o.classList.add('tm-pick');
  o.dataset.role = role;
  return tap(o, text, fn) as Piece;
}
export function paperRect(st: Stage2D, x: number, y: number, w: number, ht: number, rx: number, parent: Element = st.svg, fill = '#fffdf7') {
  return st.paper(st.el('rect', { x, y, width: w, height: ht, rx, fill, stroke: INK, 'stroke-width': 2.5 }, parent));
}
export const slot = (st: Stage2D, x: number, y: number, w = 54, ht = 54, parent: Element = st.svg) =>
  st.el('rect', { x: x - w / 2, y: y - ht / 2, width: w, height: ht, rx: 10, fill: '#fffdf7', stroke: '#b79b72', 'stroke-width': 2.5, 'stroke-dasharray': '6 6' }, parent);

// ---------- paper shapes ----------
export type Shape = ShapeId | 'star';
export const SHAPES: Record<Shape, [name: string, colour: string, tag: string]> = {
  triangle: ['triangle', '#EF4444', '<path d="M0 -20 L22 18 H-22Z"'],
  square: ['square', '#3B82F6', '<rect x="-18" y="-18" width="36" height="36" rx="3"'],
  circle: ['circle', '#FACC15', '<circle r="19"'],
  rectangle: ['long box', '#92400E', '<rect x="-9" y="-22" width="18" height="44" rx="3"'],
  star: ['star', '#22c55e', '<path d="M0 -22 L6 -7 L22 -6 L10 5 L14 21 L0 12 L-14 21 L-10 5 L-22 -6 L-6 -7Z"'],
};
/** The question's tiles (from the content pack) as paper shapes. */
export const FROM_TILE: Record<string, Shape> = { '🔺': 'triangle', '🟦': 'square', '🟡': 'circle', '⭐': 'star',
  ...Object.fromEntries(Object.entries(SHAPE_LABEL).map(([id, label]) => [label, id as ShapeId])) };
export function shape(st: Stage2D, parent: Element, id: Shape, k = 1) {
  const o = st.paper(st.el('g', {}, parent));
  o.innerHTML = `<g transform="scale(${k})">${SHAPES[id][2]} fill="${SHAPES[id][1]}" ${L}/></g>`;
  return o;
}
/** A wooden stamp block with a shape on it. */
export function block(st: Stage2D, parent: Element, x: number, y: number, k: number, id: Shape, role: string, fn: () => void) {
  const o = st.g(x, y, parent), b = st.el('g', {}, o);
  st.place(o, x, y, 0, k);
  paperRect(st, -27, -27, 54, 54, 12, b, '#f3d9a8');
  shape(st, b, id, 0.9);
  return pickable(st, o, 60, 60, 18, SHAPES[id][0], role, fn);
}
/** A picture's shapes, stacked from top to bottom. */
export const picture = (st: Stage2D, parent: Element, parts: ShapeId[], x: number, y: number, k: number, gap = 0) =>
  parts.map((id, i) => { const o = st.g(x, y + (i - 1) * (44 + gap) * k, parent); shape(st, o, id, k); return o; });
