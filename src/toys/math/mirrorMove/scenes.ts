// The paper blocks and wooden hole of the turning games (approved mockup phase2-mirror-popup.html).
// Grade 1 plays in grade1.ts, grade 2 in grade2.ts and grade 3 in grade3.ts (all mode main).
import type { Piece, Stage2D } from '../measureIt/stage';
import { turnCells, type Cell } from './shared';

const INK = '#3a2a24';

// ---------- shapes made of paper blocks ----------
export function cells(st: Stage2D, parent: Element, shape: Cell[], U: number, fill: string) {
  const ht = Math.max(...shape.map(c => c[0])) + 1, w = Math.max(...shape.map(c => c[1])) + 1;
  for (const [r, k] of shape) st.el('rect', { x: (k - w / 2) * U + 1, y: (r - ht / 2) * U + 1, width: U - 2, height: U - 2, rx: 6, fill, stroke: INK, 'stroke-width': 2.5 }, parent);
}
export function block(st: Stage2D, x: number, y: number, shape: Cell[], U = 28, parent: Element = st.svg) {
  const o = st.g(x, y, parent), body = st.paper(st.el('g', {}, o));
  cells(st, body, shape, U, '#4fb3ea');
  return Object.assign(o, {
    async turnTo(next: Cell[], ms = 420) {
      body.replaceChildren();
      cells(st, body, next, U, '#4fb3ea');
      st.play(body, [{ rotate: '-90deg' }, { rotate: '0deg' }], { duration: ms, easing: 'cubic-bezier(.3,1.6,.5,1)' });
      await st.wait(ms);
    },
  });
}
/** A wooden board with a hole the shape of `shape`. */
export function hole(st: Stage2D, x: number, y: number, shape: Cell[], parent: Element = st.svg) {
  const o = st.g(x, y, parent);
  st.el('rect', { x: -70, y: -70, width: 140, height: 140, rx: 16, fill: '#d9a25f', stroke: INK, 'stroke-width': 2.5 }, st.paper(st.el('g', {}, o)));
  cells(st, o, shape, 28, '#6b4426');
}
export const shake = async (st: Stage2D, o: Piece) => {
  const [x, y] = o._p;
  await st.go(o, x + 14, y, { ms: 90 });
  await st.go(o, x - 14, y, { ms: 90 });
  await st.go(o, x, y, { ms: 160 });
};
export const sameShape = (a: Cell[], b: Cell[]) => JSON.stringify(turnCells(a, 0)) === JSON.stringify(turnCells(b, 0));
