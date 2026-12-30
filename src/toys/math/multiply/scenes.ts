// Shared pieces of the grade 2 bakery and grade 3 chocolate scenes (approved mockup phase2-multiply-popup.html).
// Both grades play in mode main: grade2.ts, grade2Challenge.ts, grade3.ts, grade3Challenge.ts.
import type { ToyContext, View } from '../../../core/types';
import { tap } from '../measureIt/rest';
import type { Piece, Stage2D } from '../measureIt/stage';
import { box } from '../count20/scenes';
import { grade2Explore } from './grade2';
import { grade3Explore } from './grade3';

export { bakeryChallenge } from './grade2Challenge';
export { chocolateChallenge } from './grade3Challenge';

export const INK = '#3a2a24';
export const spoken = (t: string) => t.replace(/×/g, ' times ').replace(/−/g, ' minus ').replace(/\+/g, ' plus ').replace(/=/g, ' equals ');

// ---------- paper pieces ----------
export const shake = (st: Stage2D, e: Element) => st.play(e, [{ translate: '0 0' }, { translate: '-7px 0' }, { translate: '7px 0' }, { translate: '0 0' }], { duration: 320 });
export const paper = (st: Stage2D, x: number, y: number, w: number, ht: number, fill = '#fffdf7', parent: Element = st.svg, rx = 12) =>
  box(st, x - w / 2, y - ht / 2, w, ht, fill, parent, rx);
/** A picture button with its own finger area. */
export function thing(st: Stage2D, x: number, y: number, w: number, ht: number, label: string, role: string, fn: () => void, draw?: (o: Piece) => void, parent: Element = st.svg) {
  const o = st.g(x, y, parent);
  o.classList.add('fp-card');
  st.el('rect', { class: 'mi-ring', x: -w / 2, y: -ht / 2, width: w, height: ht, rx: 16 }, o);
  draw?.(o);
  st.el('rect', { x: -w / 2, y: -ht / 2, width: w, height: ht, fill: 'transparent' }, o);
  o.dataset.role = role;
  return tap(o, label, fn) as Piece;
}
export const sceneExplore = (el: HTMLElement, ctx: ToyContext): View => (ctx.stage === 2 ? grade2Explore : grade3Explore)(el, ctx);
