// Share & Group as pop-up book scenes: grade 2 picnic, grade 3 harbour (approved mockup phase2-sharegroup-popup.html).
// Both grades play in mode main (grade2*.ts, grade3*.ts). The paper pieces are here.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { ShareGroupQuestion } from '../../../packs/math/shareGroup';
import { tap } from '../measureIt/rest';
import type { Piece, Stage2D } from '../measureIt/stage';
import { box, cut } from '../count20/scenes';
import { grade1Explore } from '../patterns/grade1';
import { GRADE2_TOPICS } from './grade2';
import { grade2Challenge } from './grade2Challenge';
import { grade3Explore } from './grade3';
import { grade3Challenge } from './grade3Challenge';

const INK = '#3a2a24';
const CHOC = '#8a5a34';

// ---------- paper pieces ----------
export const paper = (st: Stage2D, x: number, y: number, w: number, ht: number, fill = '#fffdf7', parent: Element = st.svg, rx = 12) =>
  box(st, x - w / 2, y - ht / 2, w, ht, fill, parent, rx);
/** A picture button with its own finger area. */
export function thing(st: Stage2D, x: number, y: number, w: number, ht: number, label: string, role: string, fn: () => void, draw?: (o: Piece) => void, parent: Element = st.svg, rx = 16) {
  const o = st.g(x, y, parent);
  o.classList.add('fp-card');
  st.el('rect', { class: 'mi-ring', x: -w / 2, y: -ht / 2, width: w, height: ht, rx }, o);
  draw?.(o);
  st.el('rect', { x: -w / 2, y: -ht / 2, width: w, height: ht, fill: 'transparent' }, o);
  o.dataset.role = role;
  return tap(o, label, fn) as Piece;
}
/** A small drawing that never takes a tap. */
export function deco(st: Stage2D, x: number, y: number, role: string, parent: Element) {
  const o = st.g(x, y, parent);
  o.style.pointerEvents = 'none';
  o.dataset.role = role;
  return o;
}
export function cookie(st: Stage2D, x: number, y: number, r: number, parent: Element) {
  const o = deco(st, x, y, 'cookie', parent), c = cut(st, o);
  st.el('circle', { r, fill: '#e8b86a', stroke: INK, 'stroke-width': 1.5 }, c);
  for (const [a, b] of [[-0.4, -0.3], [0.35, -0.1], [-0.05, 0.4]]) st.el('circle', { cx: a * r, cy: b * r, r: r * 0.17, fill: CHOC }, c);
  return o;
}
/** Arrives from (dx, dy) away, over an arc. */
export const fly = (st: Stage2D, o: Element, dx: number, dy: number, ms = 420, delay = 0) =>
  st.play(o.firstElementChild!, [{ translate: `${dx}px ${dy}px` }, { translate: `${dx / 2}px ${dy / 2 - 46}px`, offset: 0.5 }, { translate: '0px 0px' }], { duration: ms, delay, easing: 'ease-out', fill: 'backwards' });

// ---------- Explore ----------
export function sceneExplore(el: HTMLElement, ctx: ToyContext): View {
  if (ctx.stage !== 2) return grade3Explore(el, ctx);
  const view = grade1Explore(el, ctx, GRADE2_TOPICS);
  el.querySelector<HTMLElement>('.mi-tabs')!.style.gridTemplateColumns = 'repeat(2, minmax(0, 1fr))'; // two tabs here
  return view;
}

// ---------- Challenge ----------
export function sceneChallenge(el: HTMLElement, q: ShareGroupQuestion, ctx: ToyContext): ChallengeView<number | null> {
  return ctx.stage === 2 ? grade2Challenge(el, q, ctx) : grade3Challenge(el, q, ctx);
}
