// Line Texture paper pieces, shared by grade1.ts and grade2.ts (approved mockup phase2-linetexture-popup.html).
import type { ToyContext } from '../../../core/types';
import { L } from '../../math/measureIt/art';
import { tap } from '../../math/measureIt/rest';
import type { Piece, Stage2D } from '../../math/measureIt/stage';

export const INK = '#3a2a24';
export type Say = (text: string) => void;
export const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

// ---------- paper pieces ----------
export const still = <T extends SVGElement>(e: T) => { e.style.pointerEvents = 'none'; return e; };
/** Makes a picture the button. The chosen one glows in its own shape. */
export function pickable(st: Stage2D, o: Piece, w: number, ht: number, dy: number, text: string, role: string, fn: (ev: Event) => void) {
  st.el('rect', { x: -w / 2, y: dy - ht + 12, width: w, height: ht, fill: 'transparent' }, o);
  o.classList.add('tm-pick');
  o.dataset.role = role;
  return tap(o, text, fn) as Piece;
}
export function sheet(st: Stage2D, x: number, y: number, w: number, ht: number, parent: Element = st.svg) {
  const o = st.g(x, y, parent), b = st.paper(st.el('g', {}, o));
  st.el('rect', { x: -w / 2, y: -ht / 2, width: w, height: ht, rx: 12, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, b);
  return o;
}

// ---------- grade 1: six kinds of line, 220 wide, centred on 0,0 ----------
const PATHS: Record<string, [d: string, dash?: string]> = {
  straight: ['M-110 0 H110'],
  curved: ['M-110 18 Q0 -52 110 18'],
  wavy: ['M-110 0 q13.75 -24 27.5 0 t27.5 0 t27.5 0 t27.5 0 t27.5 0 t27.5 0 t27.5 0 t27.5 0'],
  zigzag: ['M-110 14 L-82 -16 L-55 14 L-27 -16 L0 14 L27 -16 L55 14 L82 -16 L110 14'],
  dotted: ['M-110 0 H110', '1 17'],
  dashed: ['M-110 0 H110', '22 14'],
};
export function trail(st: Stage2D, id: string, parent: Element, colour: string) {
  const [d, dash] = PATHS[id];
  const at: Record<string, string | number> = { d, fill: 'none', stroke: colour, 'stroke-width': dash === '1 17' ? 10 : 7, 'stroke-linecap': dash === '22 14' ? 'butt' : 'round', 'stroke-linejoin': 'round' };
  if (dash) at['stroke-dasharray'] = dash;
  return st.el<SVGPathElement>('path', at, parent);
}
export function ladybird(st: Stage2D, parent: Element) {
  const o = still(st.g(0, 0, parent)), b = st.paper(st.el('g', {}, o));
  b.innerHTML = `<circle cx="12" r="7" fill="${INK}"/><ellipse rx="13" ry="11" fill="#e8413a" ${L}/><path d="M-13 0 H12" fill="none" ${L}/><circle cx="-4" cy="-5" r="2.6" fill="${INK}"/><circle cx="3" cy="5" r="2.6" fill="${INK}"/>`;
  return o;
}
let clips = 0;
/** The ladybird walks and the line appears behind it. A newer walk in the same holder takes over. */
export function walk(st: Stage2D, ctx: ToyContext, holder: Element, id: string, colour = '#2563eb') {
  const clipId = `lt-walk-${++clips}`;
  holder.replaceChildren();
  const rect = st.el('rect', { x: -120, y: -60, width: 0, height: 120 }, st.el('clipPath', { id: clipId }, holder));
  const inner = st.el('g', { 'clip-path': `url(#${clipId})` }, holder);
  inner.dataset.role = 'drawn';
  const path = trail(st, id, inner, colour), bug = ladybird(st, holder);
  // No path measuring (old browser, tests): show the whole line at once.
  if (typeof path.getTotalLength !== 'function' || globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    rect.setAttribute('width', '244');
    st.place(bug, 116, 0);
    return Promise.resolve();
  }
  return new Promise<void>(done => {
    const len = path.getTotalLength();
    let start: number | undefined, steps = 0;
    const frame = (now: number) => {
      start ??= now;
      const k = Math.min(1, (now - start) / 1500), p = path.getPointAtLength(len * k), next = path.getPointAtLength(Math.min(len, len * k + 3));
      st.place(bug, p.x, p.y, k < 1 ? Math.atan2(next.y - p.y, next.x - p.x) * 180 / Math.PI : 0);
      rect.setAttribute('width', String(p.x + 122));
      if (Math.floor(k * 8) > steps) { steps++; ctx.sfx.tick(); }
      if (k < 1 && st.alive() && holder.contains(bug)) requestAnimationFrame(frame); else done();
    };
    requestAnimationFrame(frame);
  });
}

/** Things in the world that have that line. */
export const THING: Record<string, [name: string, art: string]> = {
  straight: ['ruler', `<rect x="-30" y="-24" width="60" height="16" rx="3" fill="#ffd766" ${L}/><path d="M-20 -24 v7 M-10 -24 v5 M0 -24 v7 M10 -24 v5 M20 -24 v7" fill="none" ${L}/>`],
  curved: ['rainbow', '<path d="M-30 -4 A30 30 0 0 1 30 -4" fill="none" stroke="#e8413a" stroke-width="7"/><path d="M-23 -4 A23 23 0 0 1 23 -4" fill="none" stroke="#ffcf3f" stroke-width="7"/><path d="M-16 -4 A16 16 0 0 1 16 -4" fill="none" stroke="#4fb3ea" stroke-width="7"/>'],
  wavy: ['sea', `<path d="M-30 -22 q8 -12 15 0 t15 0 t15 0 t15 0 V-2 H-30Z" fill="#4fb3ea" ${L}/>`],
  zigzag: ['mountains', `<path d="M-32 -2 L-18 -38 L-6 -16 L8 -42 L32 -2Z" fill="#a9b8d4" ${L}/>`],
  dotted: ['rain', `<path d="M-20 -26 Q-30 -40 -12 -40 Q-6 -52 8 -44 Q28 -46 22 -26Z" fill="#fffdf7" ${L}/><g fill="#2563eb"><circle cx="-14" cy="-17" r="3.5"/><circle cx="0" cy="-12" r="3.5"/><circle cx="14" cy="-17" r="3.5"/><circle cx="-8" cy="-3" r="3.5"/><circle cx="8" cy="-2" r="3.5"/></g>`],
  dashed: ['road', `<path d="M-30 -2 L-14 -40 H14 L30 -2Z" fill="#6b6460" ${L}/><path d="M0 -36 v7 M0 -23 v8 M0 -9 v6" stroke="#fffdf7" stroke-width="4" fill="none"/>`],
};
