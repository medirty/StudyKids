// Pieces the Measure It scenes share: settings, pictures that are buttons, the paper gauge.
import type { ToyContext } from '../../../core/types';
import { L } from './art';
import { seesaw, type Thing } from './props';
import type { Piece, Stage2D } from './stage';
import type { Family } from './words';

export interface Game {
  tools: HTMLElement;
  answer(): string | null;
  /** What happens in the scene on Check. */
  react(ok: boolean): Promise<void>;
  /** Puts the scene in the right state for "Show me". */
  solve(): void;
}
type Hoho = ReturnType<Stage2D['hohoAt']>;

// ---------- one pale, still setting per subject, so a child sees what we are talking about ----------
const box = (x: number, y: number, w: number, ht: number, f: string, r = 4) => `<rect x="${x}" y="${y}" width="${w}" height="${ht}" rx="${r}" fill="${f}" ${L}/>`;
const shape = (d: string, f: string) => `<path d="${d}" fill="${f}" ${L}/>`;
const dot = (x: number, y: number, r: number, f: string) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${L}/>`;
const each = <T>(a: T[], fn: (v: T, i: number) => string) => a.map(fn).join('');
const n = (count: number) => [...Array(count).keys()];
/** Wall colour, floor colour, drawings. */
export const SETS: Record<string, [string, string, string]> = {
  playground: ['#c9ecf7', '#86c763', shape('M22 250 L62 120 H92 V250 H80 V136 H70 L40 250Z', '#e8413a') + shape('M92 124 Q130 140 150 250 H128 Q118 164 92 150Z', '#ffcf3f') + shape('M292 250 L320 110 H376 L402 250 H390 L368 124 H328 L304 250Z', '#4fb3ea') + shape('M336 122 V200 M362 122 V200', 'none') + box(328, 198, 42, 10, '#9a6038')],
  garden: ['#dff3d8', '#86c763', each([[40, 250, 1.4], [96, 250, 0.9], [320, 250, 1], [376, 250, 1.5]], ([x, y, k]) => shape(`M${x} ${y} C${x - 60 * k} ${y - 60 * k} ${x - 20 * k} ${y - 130 * k} ${x} ${y - 140 * k} C${x + 20 * k} ${y - 130 * k} ${x + 60 * k} ${y - 60 * k} ${x} ${y}Z`, '#4f9a3c') + shape(`M${x} ${y} V${y - 110 * k}`, 'none'))],
  pond: ['#c9ecf7', '#62b7d9', shape('M-10 250 Q80 190 170 250 Q290 180 410 250Z', '#86c763') + each([[30, -8], [48, 6], [360, -4], [378, 8]], ([x, d]) => shape(`M${x} 262 Q${x + d} 210 ${x + d} 170`, 'none') + box(x + d - 6, 150, 12, 30, '#9a6038', 6)) + each([[80, 280], [300, 288], [210, 296]], ([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="28" ry="8" fill="#62c24c" ${L}/>`)],
  toolroom: ['#ecd49a', '#b98a55', box(30, 44, 340, 120, '#d9a25f', 10) + each(n(27), i => `<circle cx="${56 + i % 9 * 36}" cy="${68 + Math.floor(i / 9) * 36}" r="3" fill="#8a5a34"/>`) + box(20, 186, 360, 14, '#8a5a34') + each([44, 120, 260, 330], x => box(x, 200, 26, 50, '#9a6038'))],
  shop: ['#f5eedc', '#c9a88a', each(n(8), i => shape(`M${i * 50} 0 H${i * 50 + 50} V34 Q${i * 50 + 25} 56 ${i * 50} 34Z`, i % 2 ? '#fffdf7' : '#e8413a')) + box(24, 110, 352, 10, '#8a5a34') + box(24, 180, 352, 10, '#8a5a34') + each([50, 110, 290, 344], x => shape(`M${x - 20} 180 Q${x - 30} 148 ${x - 8} 140 H${x + 8} Q${x + 30} 148 ${x + 20} 180Z`, '#ecd49a')) + each([60, 130, 310], x => box(x - 18, 80, 36, 30, '#d9a25f'))],
  lab: ['#e3f1f5', '#b7c9d8', box(24, 70, 120, 10, '#9a6038') + box(266, 70, 120, 10, '#9a6038') + each([[44, '#62c24c'], [84, '#b58be0'], [288, '#4fb3ea'], [340, '#f9a23c']] as [number, string][], ([x, c]) => shape(`M${x} 34 H${x + 14} V46 L${x + 26} 70 H${x - 12} L${x} 46Z`, c)) + box(150, 30, 100, 76, '#c9ecf7') + shape('M200 30 V106 M150 68 H250', 'none') + box(-10, 238, 420, 14, '#94A3B8')],
  street: ['#c9ecf7', '#8f9fbc', each([[10, 130, '#e0bd7a'], [96, 170, '#f6dfb4'], [262, 150, '#d9a25f'], [344, 110, '#e0bd7a']] as [number, number, string][], ([x, y, c]) => box(x, y, 72, 250 - y, c) + shape(`M${x - 8} ${y + 2} L${x + 36} ${y - 42} L${x + 80} ${y + 2}Z`, '#d8423a') + box(x + 14, y + 18, 18, 20, '#c9ecf7') + box(x + 42, y + 18, 18, 20, '#c9ecf7')) + shape('M10 278 H70 M130 278 H190 M250 278 H310 M370 278 H400', 'none')],
  treehouse: ['#d9a25f', '#9a6038', each(n(9), i => box(i * 46 - 6, -10, 44, 270, i % 2 ? '#e0bd7a' : '#d9a25f')) + dot(345, 66, 40, '#c9ecf7') + shape('M345 26 V106 M305 66 H385', 'none') + each([[290, 28], [396, 40], [300, 108]], ([x, y]) => dot(x, y, 14, '#62c24c'))],
  sewing: ['#fbe3ea', '#c9a88a', box(20, 56, 170, 10, '#9a6038') + box(230, 56, 150, 10, '#9a6038') + each([[40, '#e8413a'], [80, '#4fb3ea'], [120, '#ffcf3f'], [160, '#62c24c'], [260, '#b58be0'], [310, '#f9a23c']] as [number, string][], ([x, c]) => box(x - 12, 22, 24, 34, c) + box(x - 16, 18, 32, 7, '#9a6038') + box(x - 16, 50, 32, 7, '#9a6038')) + each(n(20), i => shape(`M${i * 22} 244 H${i * 22 + 12}`, 'none'))],
};
// ---------- the picture is the button ----------
export function tap(e: SVGElement, label: string, fn: (ev: Event) => void) {
  e.setAttribute('role', 'button');
  e.setAttribute('tabindex', '0');
  e.setAttribute('aria-label', label);
  e.classList.add('mi-tap');
  e.addEventListener('click', fn);
  e.addEventListener('keydown', ev => { const k = (ev as KeyboardEvent).key; if (k === 'Enter' || k === ' ') { ev.preventDefault(); fn(ev); } });
  return e;
}
/** A drawing that bobs, with a ring under it and a finger-sized area over it. */
export function item(st: Stage2D, x: number, y: number, ch: string, size: number, label: string, fn: () => void, parent: Element = st.svg) {
  const o = st.g(x, y, parent);
  const w = Math.max(62, size + 10), ht = Math.max(62, size + 14);
  st.el('ellipse', { class: 'mi-ring', cy: 2, rx: w / 2, ry: 11 }, o);
  st.thing(ch, size, st.el('g', { class: 'mi-bob' }, o));
  st.el('rect', { x: -w / 2, y: 12 - ht, width: w, height: ht, fill: 'transparent' }, o);
  return tap(o, label, fn) as Piece;
}
/** A hanging paper label with a word or a number. */
export function sign(st: Stage2D, x: number, y: number, text: string, fn: () => void, w = 96) {
  const o = st.g(x, y);
  st.el('rect', { class: 'mi-ring', x: -w / 2 - 5, y: -33, width: w + 10, height: 66, rx: 18 }, o);
  const b = st.paper(st.el('g', { class: 'mi-bob' }, o));
  st.el('rect', { x: -w / 2, y: -28, width: w, height: 56, rx: 14, fill: '#fffdf7', stroke: '#3a2a24', 'stroke-width': 2.5 }, b);
  st.el('text', { y: 7, 'font-size': 19, fill: '#3a2a24' }, b, text);
  return tap(o, text, fn);
}
/** Remembers which picture was chosen and rings it. */
export function chooser(ctx: ToyContext, onPick?: (key: string) => void) {
  let chosen: string | null = null;
  const all: SVGElement[] = [];
  return {
    add(key: string, make: (pick: () => void) => SVGElement) {
      const e = make(() => { chosen = key; all.forEach(x => x.setAttribute('aria-pressed', String(x === e))); ctx.sfx.tick(); onPick?.(key); });
      e.setAttribute('aria-pressed', 'false');
      all.push(e);
      return e;
    },
    get: () => chosen,
  };
}
/** A small paper tag with words on it. */
export function tag(st: Stage2D, x: number, y: number, text: string, fill = '#fffdf7', w = 90, parent: Element = st.svg) {
  const t = st.g(x, y, parent);
  st.paper(t);
  st.el('rect', { x: -w / 2, y: -17, width: w, height: 34, rx: 10, fill }, t);
  st.el('text', { y: 7, 'font-size': 18, fill: '#3a2a24' }, t, text);
  return t;
}
function prop(st: Stage2D, ch: string, x: number, y: number, size = 56, parent: Element = st.svg) {
  const o = st.g(x, y, parent);
  st.thing(ch, size, st.g(0, 0, o));
  st.play(o.firstElementChild!, [{ scale: '1 0' }, { scale: '1 1' }], { duration: 500, delay: 80, fill: 'backwards' });
  return o;
}
// ---------- 1. compare: longer, heavier, holds more ----------
type Ranked = [string, string, number]; // drawing, name, rank
export const FAM: Record<Family, { ask: string; bg: string; set: Ranked[] }> = {
  length: { ask: 'longer', bg: 'garden', set: [['✏️', 'pencil', 2], ['🛏️', 'bed', 4], ['🚌', 'bus', 6]] },
  mass: { ask: 'heavier', bg: 'playground', set: [['🍎', 'apple', 2], ['🐕', 'dog', 3], ['🐘', 'elephant', 5]] },
  capacity: { ask: 'holds more', bg: 'pond', set: [['☕', 'cup', 2], ['🪣', 'bucket', 4], ['🛁', 'bath', 5]] },
};
/** Show the difference with things a child can count or watch. */
export function measureTwo(st: Stage2D, fam: Family, two: Ranked[]) {
  const pip = fam === 'mass' ? st.hohoAt(380, 268, 0.5) : st.hohoAt(362, 268, 0.7);
  if (fam === 'mass') {
    const see = seesaw(st);
    see.put(see.left, two[0] as Thing);
    see.put(see.right, two[1] as Thing);
    void st.wait(600).then(() => { if (st.alive()) see.tilt(Math.sign(two[1][2] - two[0][2])); });
    return pip;
  }
  two.forEach(([ch, , rank], i) => {
    const y = i ? 250 : 142;
    if (fam === 'length') {
      prop(st, ch, 52, y - 30, 48);
      const bar = st.paper(st.el('rect', { x: 92, y: y - 44, width: rank * 42, height: 20, rx: 10, fill: i ? '#8B5CF6' : '#EF4444' }));
      bar.style.transformBox = 'fill-box';
      st.play(bar, [{ scale: '0 1' }, { scale: '1 1' }], { duration: 1000, delay: 250, fill: 'backwards' });
    } else {
      prop(st, ch, 52, y, 56);
      for (let k = 0; k < rank; k++) {
        const cup = st.g(112 + k * 34, y - 6);
        st.thing('☕', 28, cup);
        st.play(cup.firstElementChild!, [{ scale: '0' }, { scale: '1' }], { duration: 300, delay: 300 + k * 220, fill: 'backwards' });
      }
    }
  });
  return pip;
}
// ---------- read a scale ----------
interface Dial { max: number; step: number; labelEvery: number; u: string; ch: string; c: string }
/** One tall paper gauge for every unit, so a child learns one way of reading. */
export function gauge(st: Stage2D, d: Dial) {
  const top = 40, ht = 210, x = 150, steps = d.max / d.step, y = (v: number) => top + ht - ht * v / d.max;
  st.paper(st.el('rect', { x: x - 6, y: top - 14, width: 56, height: ht + 28, rx: 26, fill: '#fffdf7' }));
  const fill = st.el('rect', { class: 'mi-water', x: x + 6, width: 32, rx: 8, fill: d.c, y: y(0), height: 0 });
  for (let i = 0; i <= steps; i++) {
    const at = y(i * d.step), big = i % d.labelEvery === 0;
    st.el('line', { x1: x + 50, x2: x + (big ? 70 : 61), y1: at, y2: at, stroke: '#3a2a24', 'stroke-width': big ? 3 : 2 });
    if (big) st.el('text', { x: x + 94, y: at + 5, 'font-size': 15 }, st.svg, i * d.step);
  }
  prop(st, d.ch, 70, 150, 70);
  st.el('text', { x: 70, y: 190, 'font-size': 22 }, st.svg, d.u);
  return { y, x: x + 50, set(v: number) { fill.setAttribute('y', String(y(v))); fill.setAttribute('height', String(ht * v / d.max)); } };
}
/** Hoho hops up the small steps and counts along. */
export async function countUp(st: Stage2D, sc: ReturnType<typeof gauge>, d: Dial, v: number, pip: Hoho, ctx: ToyContext, mark: { at?: Element; on?: Element }) {
  for (let i = 1; i <= v / d.step; i++) {
    await st.go(pip, 300, sc.y(i * d.step) + 20, { s: 0.45, ms: 220 });
    if (!st.alive()) return;
    ctx.sfx.tick();
    mark.at?.remove();
    mark.at = tag(st, sc.x + 86, sc.y(i * d.step), String(i * d.step), '#ffd766', 52, mark.on);
  }
}
export const DIALS: Record<string, Dial> = {
  t: { max: 40, step: 2, labelEvery: 5, u: '°C', ch: '🌡️', c: '#e8413a' },
  g: { max: 1000, step: 100, labelEvery: 2, u: 'g', ch: '⚖️', c: '#f9a23c' },
  ml3: { max: 500, step: 50, labelEvery: 2, u: 'ml', ch: '🫗', c: '#38BDF8' },
  ml2: { max: 100, step: 10, labelEvery: 2, u: 'ml', ch: '🫗', c: '#38BDF8' },
};
// ---------- 5. how big is it: number and unit ----------
export const GROW: Record<string, number> = { cm: 0.35, m: 1, km: 2.6, g: 0.5, kg: 1.4, ml: 0.5, l: 1.4 };
export const DRAW: Record<string, number> = { cm: 0.8, m: 1.6, km: 1.9, g: 0.8, kg: 1.3, ml: 0.8, l: 1.3 };
export const SIZES = [{ ch: '📎', name: 'paper clip', v: 3, u: 'cm', k: 0.5 }, { ch: '✏️', name: 'pencil', v: 15, u: 'cm', k: 0.8 }, { ch: '🚪', name: 'door', v: 2, u: 'm', k: 1.6 }, { ch: '🚌', name: 'bus', v: 10, u: 'm', k: 1.9 }];
