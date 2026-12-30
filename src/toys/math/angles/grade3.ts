// Grade 3 Explore in mode main: a paper crocodile's mouth is the angle, and a square corner is
// tried on things. Every drawing is made again from what the child did, so turning keeps it.
import type { ToyContext, View } from '../../../core/types';
import { h } from '../../../ui/dom';
import { at, boxTap, cut, word } from '../count20/scenes';
import { playExplore, type PlayTopic } from '../count20/grade1';
import { fit } from '../count20/grade2';
import { fitted, guide } from '../measureIt/grade1';
import type { Piece, Stage2D } from '../measureIt/stage';
import { BLUE_SKY, PALE_GREEN } from '../mirrorMove/page';
import { hop, lawn } from './grade2';
import { MOUTH_WORDS, THINGS, mouthOf } from './shared';

const INK = '#3a2a24';
const L = { stroke: INK, 'stroke-width': 2.5, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' };
type Say = (text: string) => void;
export const shake = (st: Stage2D, e: Element) => st.play(e, [{ translate: '0 0' }, { translate: '-7px 0' }, { translate: '7px 0' }, { translate: '0 0' }], { duration: 300, iterations: 2 });

export function paper(st: Stage2D, x: number, y: number, w: number, ht: number, fill = '#fffdf7', parent: Element = st.svg) {
  const o = cut(st, parent);
  st.el('rect', { x, y, width: w, height: ht, rx: 12, fill, stroke: INK, 'stroke-width': 2.5 }, o);
  return o;
}

// ---------- the crocodile: its mouth is the angle ----------
export function croc(st: Stage2D, hx: number, hy: number, rot: number, deg: number, len = 125) {
  const o = st.g(hx, hy), lo = st.el<SVGGElement>('g', {}, o), up = st.el<SVGGElement>('g', {}, o);
  for (const [parent, top] of [[lo, false], [up, true]] as const) {
    const b = cut(st, parent), s = top ? -1 : 1;
    st.el('path', { d: `M0 0 H${len} Q${len + 14} ${s * 11} ${len} ${s * 22} H8 Q-10 ${s * 18} 0 0Z`, fill: '#62a653', stroke: INK, 'stroke-width': 2.5 }, b);
    for (let x = 40; x < len - 6; x += 18) st.el('path', { d: `M${x} 0 l6 ${-s * 9} l6 ${s * 9}Z`, fill: '#fffdf7', stroke: INK, 'stroke-width': 1.5 }, b);
    if (!top) continue;
    st.el('circle', { cx: 22, cy: -25, r: 11, fill: '#a8dc82', stroke: INK, 'stroke-width': 2.5 }, b);
    st.el('circle', { cx: 25, cy: -27, r: 4.5, fill: INK }, b);
    st.el('circle', { cx: len - 6, cy: -16, r: 3, fill: INK }, b);
  }
  const c = {
    o, deg,
    set(v: number) { c.deg = v; lo.style.transform = `rotate(${-rot}deg)`; up.style.transform = `rotate(${-rot - v}deg)`; },
  };
  c.set(deg);
  return c;
}
export type Croc = ReturnType<typeof croc>;
/**
 * Drag anywhere (or use the arrow keys) to open and close, in steps of 15 degrees.
 * `hinge` is where the mouth's corner is on the page.
 */
export function drag(st: Stage2D, ctx: ToyContext, c: Croc, hinge: () => [number, number], changed: (deg: number) => void) {
  let on = false;
  const to = (v: number) => {
    v = Math.max(15, Math.min(150, Math.round(v / 15) * 15));
    if (v === c.deg) return;
    c.set(v);
    ctx.sfx.tick();
    changed(v);
  };
  const move = (ev: PointerEvent) => {
    const p = on ? at(st, ev) : null;
    if (!p) return;
    const [hx, hy] = hinge();
    to(Math.atan2(hy - p.y, p.x - hx) * 180 / Math.PI);
  };
  st.svg.style.touchAction = 'none'; // a drag must not scroll the page
  st.svg.onpointerdown = ev => { on = true; move(ev); };
  st.svg.onpointermove = move;
  st.svg.onpointerup = st.svg.onpointerleave = () => { on = false; };
  c.o.classList.add('mi-tap');
  c.o.dataset.role = 'croc';
  c.o.setAttribute('tabindex', '0');
  c.o.setAttribute('role', 'slider');
  c.o.setAttribute('aria-label', 'Crocodile mouth. Arrow keys open and close it.');
  c.o.addEventListener('keydown', ev => {
    const d = ({ ArrowUp: 15, ArrowLeft: 15, ArrowDown: -15, ArrowRight: -15 } as Record<string, number>)[ev.key];
    if (d) { ev.preventDefault(); to(c.deg + d); }
  });
}
/** The yellow square corner to compare with. */
export function corner(st: Stage2D, parent: Element, s = 52) {
  const b = cut(st, parent);
  st.el('path', { d: `M0 0 H${s} V${-s} H0Z`, fill: '#ffd766', 'fill-opacity': 0.7, stroke: INK, 'stroke-width': 2.5 }, b);
  st.el('path', { d: 'M14 0 V-14 H0', fill: 'none', stroke: INK, 'stroke-width': 2.5 }, b);
}

// ---------- things with and without square corners ----------
type Part = [string, Record<string, string | number>];
const shape = (d: string, fill: string): Part => ['path', { d, fill, ...L }];
const dot = (cx: number, cy: number, r: number, fill: string): Part => ['circle', { cx, cy, r, fill }];
/** One drawing per entry in THINGS. */
const ART: Part[][] = [
  [shape('M-26 -32 H26 V32 H-26Z', '#5aaef0'), shape('M-18 -32 V32', 'none')],
  [shape('M-30 -30 H30 V30 H-30Z', '#c9ecf7'), shape('M0 -30 V30 M-30 0 H30', 'none')],
  [shape('M-22 -34 H22 V34 H-22Z', '#c98a4b'), dot(12, 2, 4, '#ffd766')],
  [shape('M0 -34 L9 -11 L33 -10 L14 5 L21 29 L0 15 L-21 29 L-14 5 L-33 -10 L-9 -11Z', '#ffd23f')],
  [shape('M0 -34 L24 30 H-24Z', '#f58b84'), dot(0, -34, 6, '#6D5BD0')],
  [shape('M0 32 L-24 -26 Q0 -40 24 -26Z', '#ffcf3f'), dot(-5, -14, 6, '#d8423a'), dot(7, 0, 5, '#d8423a')],
];
/** Where the square corner lands on each thing: [x, y, turn]. */
export const FIT = [[-26, 32, 0], [-30, 30, 0], [-22, 34, 0], [0, -34, 135], [0, -34, 135], [0, 32, -135]] as const;
/** Where the k-th thing sits on a sheet with this many columns. */
export const spotOf = (k: number, cols: number): [number, number] => [62 + (k % cols) * 108, 58 + Math.floor(k / cols) * 104];
export function thing(st: Stage2D, k: number, cols: number, i: number, fn: () => void) {
  const o = st.g(...spotOf(k, cols)), b = cut(st, o), a = st.el('g', {}, b);
  for (const [tag, attrs] of ART[i]) st.el(tag, attrs, a);
  return boxTap(st, o, 84, 80, THINGS[i].name, fn);
}

// ---------- Explore ----------
function mouthTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  let deg = 45;
  fitted(st, p => {
    lawn(st, p, BLUE_SKY);
    guide(st, p);
    let hinge: [number, number] = [0, 0], tagAt: [number, number] = [0, 0], tag: Element;
    const show = () => {
      const [x, y] = tagAt;
      tag.replaceChildren();
      paper(st, x, y, 260, 44, deg === 90 ? '#bbf7d0' : '#fffdf7', tag);
      word(st, x + 130, y + 29, MOUTH_WORDS[mouthOf(deg)], 18, tag);
    };
    const build = (mouth: [number, number], label: [number, number]) => () => {
      hinge = mouth;
      tagAt = label;
      corner(st, st.g(...mouth));
      const c = croc(st, ...mouth, 0, deg);
      tag = st.el('g');
      drag(st, ctx, c, () => [spot.ox + hinge[0] * spot.s, spot.oy + hinge[1] * spot.s], v => {
        deg = v;
        show();
        if (v !== 90) return;
        st.burst(spot.ox + (hinge[0] + 26) * spot.s, spot.oy + (hinge[1] - 26) * spot.s);
        ctx.sfx.success();
        say('Snap! A right angle. It fits the square corner.');
      });
      show();
    };
    const spot = fit(st, p,
      [290, 256, build([145, 230], [15, 8])],
      [560, 190, build([415, 164], [10, 62])]);
  });
  say('Drag to open the mouth. Find the right angle.');
}

function cornerTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  const order = THINGS.map((_, i) => i).sort(() => Math.random() - 0.5);
  let last: number | null = null, busy = false; // the thing the square corner is on
  let tool: Piece, cols = 3;
  const els: Piece[] = [];
  const target = (i: number): [number, number, number] => {
    const [x, y] = spotOf(order.indexOf(i), cols), [dx, dy, r] = FIT[i];
    return [x + dx, y + dy, r];
  };
  const tryOn = async (i: number) => {
    if (busy) return;
    busy = true;
    last = i;
    const [x, y, r] = target(i);
    tool.parentElement!.append(tool); // over the things
    await st.go(tool, x, y, { r, ms: 600 });
    if (!st.alive()) return;
    busy = false;
    ctx.sfx.tick();
    const { name, square } = THINGS[i];
    if (square) hop(st, els[i]); else shake(st, els[i]);
    say(square ? `The ${name} fits. It has a square corner: a right angle.` : `The ${name} does not fit. No right angle there.`);
  };
  fitted(st, p => {
    lawn(st, p, PALE_GREEN);
    guide(st, p);
    const build = (n: number, park: [number, number]) => () => {
      cols = n;
      paper(st, 4, 4, n * 108 + 8, Math.ceil(6 / n) * 104 + 8);
      order.forEach((i, k) => { els[i] = thing(st, k, n, i, () => void tryOn(i)); });
      tool = st.g(...park);
      corner(st, tool, 28);
      if (last !== null) { const [x, y, r] = target(last); st.place(tool, x, y, r); }
    };
    fit(st, p,
      [340, 270, build(3, [154, 262])],
      [232, 374, build(2, [104, 366])],
      [384, 224, build(3, [348, 210])]);
  });
  say('Tap a thing. Does the square corner fit?');
}

const TOPICS: PlayTopic[] = [['Open and close', mouthTopic], ['Square corners', cornerTopic]];

export function grade3Explore(el: HTMLElement, ctx: ToyContext): View {
  const scene = playExplore(TOPICS, ctx, text => { if (ctx.autoRead) void ctx.speech.speak(text).catch(() => {}); });
  scene.el.querySelector<HTMLElement>('.mi-tabs')!.style.gridTemplateColumns = 'repeat(2, minmax(0, 1fr))';
  const root = h('div', { class: 'mi-root w-full min-w-0 max-w-[640px] mx-auto' }, scene.el);
  el.append(root);
  return { destroy: () => { scene.destroy(); root.remove(); } };
}
