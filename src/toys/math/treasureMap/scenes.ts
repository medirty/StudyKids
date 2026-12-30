// Treasure Map grades 1-3 as pop-up book scenes (approved mockup phase2-treasuremap-popup.html).
// The paper pieces shared by the mode main scenes of all three grades (grade1.ts, grade2*.ts, grade3*.ts).
import type { ToyContext } from '../../../core/types';
import type { MapItem } from '../../../packs/math/treasureMap';
import { ART, L, friend } from '../measureIt/art';
import { tap } from '../measureIt/rest';
import type { Stage2D } from '../measureIt/stage';
import { paper, popUp, word } from '../clock/scenes';
import { THINGS, type Way } from './shared';

const INK = '#3a2a24', CREAM = '#fdeccd', WHITE = '#fffdf7', CORAL = '#e8413a';
type Cell = { r: number; c: number };

export const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
export const spoken = (move: string) => move.replace(', ', ', then ');

// ---------- our own cut-paper things, feet at 0,0 ----------
const OWN: Record<string, string> = {
  tree: `<path d="M-5 0 V-22 H5 V0Z" fill="#8a5a34" ${L}/><path d="M-22 -22 C-36 -34 -22 -52 -12 -46 C-12 -64 14 -64 12 -48 C28 -54 34 -30 22 -22 C10 -16 -10 -16 -22 -22Z" fill="#62c24c" ${L}/>`,
  house: `<path d="M-22 0 V-30 H22 V0Z" fill="#ffd766" ${L}/><path d="M-30 -28 L0 -56 L30 -28Z" fill="#e8413a" ${L}/><path d="M-7 0 V-18 H7 V0Z" fill="#8a5a34" ${L}/>`,
  star: `<path d="M0 -56 L8 -38 L28 -36 L13 -22 L17 -2 L0 -13 L-17 -2 L-13 -22 L-28 -36 L-8 -38Z" fill="#ffcf3f" ${L}/>`,
  boat: `<path d="M-30 -16 H30 L20 0 H-20Z" fill="#8a5a34" ${L}/><path d="M0 -16 V-56" fill="none" ${L}/><path d="M3 -54 L26 -22 H3Z" fill="#e8413a" ${L}/><path d="M-3 -46 L-20 -22 H-3Z" fill="#fffdf7" ${L}/>`,
  flower: `<path d="M0 0 V-22" fill="none" stroke="#4f8f46" stroke-width="6" stroke-linecap="round"/>${[0, 72, 144, 216, 288].map(a => `<ellipse cy="-48" rx="10" ry="13" fill="#ff9ac1" ${L} transform="rotate(${a} 0 -34)"/>`).join('')}<circle cy="-34" r="8" fill="#ffcf3f" ${L}/>`,
  moon: `<path d="M8 -56 C-30 -54 -34 -4 8 -2 C18 -2 26 -6 30 -14 C0 -10 -6 -46 8 -56Z" fill="#ffd766" ${L}/>`,
  key: `<circle cx="-14" cy="-30" r="15" fill="#ffcf3f" ${L}/><circle cx="-14" cy="-30" r="6" fill="#fffdf7" ${L}/><path d="M1 -34 H30 V-18 H23 V-26 H17 V-20 H11 V-26 H1Z" fill="#ffcf3f" ${L}/>`,
  drum: `<path d="M-24 -34 V-8 Q0 6 24 -8 V-34Z" fill="#e8413a" ${L}/><path d="M-24 -30 L-12 -2 L0 -28 L12 -2 L24 -30" fill="none" stroke="#fffdf7" stroke-width="3"/><ellipse cy="-34" rx="24" ry="9" fill="#fff1d8" ${L}/>`,
  chest: `<path d="M-30 0 V-30 H30 V0Z" fill="#c98a4b" ${L}/><path d="M-30 -30 Q0 -52 30 -30Z" fill="#8a5a34" ${L}/><rect x="-6" y="-34" width="12" height="14" rx="3" fill="#ffcf3f" ${L}/>`,
};
export function art(st: Stage2D, name: string, k: number, parent: Element) {
  const o = st.paper(st.el('g', {}, st.el('g', {}, parent)));
  o.setAttribute('transform', `scale(${k})`);
  o.innerHTML = name === 'cat' || name === 'dog' ? friend(cap(name), 'calm', 0.34) : OWN[name] ?? ART[name === 'fish' ? '🐠' : '🍎'];
  return o;
}

// ---------- the map sheet ----------
export interface Sheet { rows: number; cols: number; cell: number; top: number; x0: number; xy(r: number, c: number): [number, number]; inside(r: number, c: number): boolean }
export function sheet(st: Stage2D, rows: number, cols: number, cell: number, top: number, sea = false, parent: Element = st.svg, cx = 200): Sheet {
  const x0 = cx - cols * cell / 2;
  const xy = (r: number, c: number): [number, number] => [x0 + c * cell + cell / 2, top + r * cell + cell / 2];
  paper(st, cx, top + rows * cell / 2, cols * cell + 14, rows * cell + 14, sea ? '#d9eefa' : '#f7e7bd', parent, 14);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++)
    st.el('rect', { x: x0 + c * cell + 2, y: top + r * cell + 2, width: cell - 4, height: cell - 4, rx: 9, fill: (r + c) % 2 ? (sea ? '#c7e4f5' : '#efdba6') : (sea ? '#d2eaf8' : '#f4e4b4') }, parent);
  return { rows, cols, cell, top, x0, xy, inside: (r, c) => r >= 0 && c >= 0 && r < rows && c < cols };
}
/** A thing standing in a square; a button when `fn` is given. */
export function stand(st: Stage2D, m: Sheet, t: MapItem, fn?: () => void, role = 'map-item', parent: Element = st.svg) {
  const [x, y] = m.xy(t.r, t.c), o = st.g(x, y + m.cell * 0.38, parent), b = st.el('g', {}, o);
  art(st, t.name, m.cell / 86, b);
  popUp(st, b);
  if (!fn) { o.classList.add('mi-ghost'); return o; }
  b.classList.add('mi-bob');
  o.classList.add('tm-pick');
  o.setAttribute('data-role', role);
  st.el('rect', { x: -m.cell / 2 + 3, y: -m.cell * 0.86, width: m.cell - 6, height: m.cell - 6, fill: 'transparent' }, o);
  return tap(o, t.name, fn);
}
/** A square you can tap. */
export function spot(st: Stage2D, m: Sheet, r: number, c: number, label: string, fn: () => void, parent: Element = st.svg) {
  const o = st.g(...m.xy(r, c), parent);
  o.setAttribute('data-role', 'map-square');
  st.el('rect', { x: -m.cell / 2 + 3, y: -m.cell / 2 + 3, width: m.cell - 6, height: m.cell - 6, fill: 'transparent' }, o);
  return tap(o, label, fn);
}
/** A paper dog (or boat) that goes square by square and leaves a trail. */
export function explorer(st: Stage2D, ctx: ToyContext, m: Sheet, from: Cell, boat = false) {
  const trail = st.el('g'), [x, y] = m.xy(from.r, from.c), low = m.cell * 0.4;
  const o = st.g(x, y + low), body = st.el('g', { class: 'mi-bob' }, o);
  o.classList.add('mi-ghost');
  if (boat) art(st, 'boat', m.cell / 80, body);
  else body.innerHTML = friend('Dog', 'calm', m.cell / 230);
  let at = { ...from };
  async function step(dr: number, dc: number) {
    const [px, py] = m.xy(at.r, at.c);
    const mark = st.el('g', {}, trail);
    if (boat) st.el('path', { d: `M${px - 10} ${py} q5 -6 10 0 t10 0`, stroke: WHITE, 'stroke-width': 3, fill: 'none' }, mark);
    else for (const [a, b] of [[-7, 4], [7, -6]]) st.el('ellipse', { cx: px + a, cy: py + b + 8, rx: 4, ry: 5.5, fill: '#8a5a34' }, mark);
    at = { r: at.r + dr, c: at.c + dc };
    const [nx, ny] = m.xy(at.r, at.c);
    ctx.sfx.tick();
    st.play(body, [{ translate: '0 0' }, { translate: '0 -14px' }, { translate: '0 0' }], { duration: 360 });
    await st.go(o, nx, ny + low, { ms: 420 });
    await st.wait(60);
  }
  return {
    o, step, trail,
    at: () => ({ ...at }),
    async walk(dx: number, dy: number) {
      for (let i = 0; i < Math.abs(dx); i++) { if (!st.alive()) return; await step(0, Math.sign(dx)); }
      for (let i = 0; i < Math.abs(dy); i++) { if (!st.alive()) return; await step(Math.sign(dy), 0); }
    },
    home() { at = { ...from }; trail.replaceChildren(); void st.go(o, x, y + low, { ms: 300 }); },
  };
}
/** A dotted arrow from one square to another. */
export function arrow(st: Stage2D, m: Sheet, a: Cell, b: Cell, parent: Element) {
  const [x1, y1] = m.xy(a.r, a.c), [x2, y2] = m.xy(b.r, b.c), o = st.el('g', {}, parent);
  o.classList.add('mi-ghost');
  const ang = Math.atan2(y2 - y1, x2 - x1), ex = x2 - Math.cos(ang) * 26, ey = y2 - Math.sin(ang) * 26;
  st.el('path', { d: `M${x1} ${y1}L${ex} ${ey}`, stroke: CORAL, 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-dasharray': '2 12', fill: 'none' }, o);
  st.el('path', { d: 'M14 0L-4 -10L-4 10Z', fill: CORAL, transform: `translate(${ex} ${ey}) rotate(${ang * 180 / Math.PI})` }, o);
  st.play(o, [{ opacity: 0 }, { opacity: 1 }], { duration: 400 });
}
/** Where the four compass signs go: north, south, west, east. */
export type Signs = readonly [number, number][];
/** The four compass signs; big buttons when `fn` is given. `hidden` leaves the letters off. */
export function compass(st: Stage2D, at: Signs, fn?: (way: string) => void, hidden = false) {
  return new Map(['north', 'south', 'west', 'east'].map((way, i) => {
    const o = st.g(...at[i]), b = st.paper(st.el('g', {}, o));
    st.el('circle', { r: fn ? 23 : 13, fill: way === 'north' ? CORAL : WHITE, stroke: INK, 'stroke-width': 2 }, b);
    const text = word(st, 0, fn ? 8 : 6, hidden ? '?' : way[0].toUpperCase(), fn ? 22 : 14, b, way === 'north' ? WHITE : INK);
    if (fn) {
      b.classList.add('mi-bob');
      o.classList.add('tm-pick');
      o.setAttribute('data-role', `walk-${way}`);
      st.el('circle', { r: 27, fill: 'transparent' }, o);
      tap(o, way, () => fn(way));
    } else o.classList.add('mi-ghost');
    return [way, { o, show: () => { text.textContent = way[0].toUpperCase(); } }] as const;
  }));
}
export const lit = (all: Iterable<Element>, one: Element | null) => { for (const e of all) e.setAttribute('aria-pressed', String(e === one)); };
export function treasure(st: Stage2D, m: Sheet, at: Cell, parent: Element = st.svg) {
  const [x, y] = m.xy(at.r, at.c), o = st.g(x, y + m.cell * 0.4, parent), b = st.el('g', {}, o);
  o.classList.add('mi-ghost');
  art(st, 'chest', m.cell / 90, b);
  popUp(st, b);
  if (parent === st.svg) st.burst(x, y - 10, ['#ffcf3f', '#ffd766', '#f59e0b'], 14);
}
/** A round green key with a sign on it. */
export function key(st: Stage2D, x: number, y: number, turn: number, label: string, role: string, fn: () => void) {
  const o = st.g(x, y), b = st.paper(st.el('g', {}, o));
  o.setAttribute('data-role', role);
  st.el('circle', { r: 21, fill: '#047857', stroke: INK, 'stroke-width': 2.5 }, b);
  st.el('path', { d: 'M11 0L-5.5 -10V10Z', fill: WHITE, transform: `rotate(${turn})` }, b);
  st.el('circle', { r: 23, fill: 'transparent' }, o);
  return tap(o, label, fn);
}
export const place = (list: readonly (readonly [string, number, number])[]): MapItem[] => list.map(([name, r, c]) => ({ ...THINGS.find(t => t.name === name)!, r, c }));
export function relationOf(ways: Way[], a: Cell, b: Cell) { return ways.find(k => Math.sign(a.r - b.r) === k.dr && Math.sign(a.c - b.c) === k.dc)!; }
