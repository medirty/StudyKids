// Grade 2 Explore in mode main: the same ideas as before (Turtle's meadow), laid out to the shape of
// the screen. Every drawing is made again from what the child did, so turning the device keeps it.
import type { ToyContext } from '../../../core/types';
import { button, h } from '../../../ui/dom';
import { numberToWords } from './words';
import { place } from '../count20/grade1';
import { box, boxTap, counter, cut, word } from '../count20/scenes';
import { fitted, guide, type Page } from '../measureIt/grade1';
import { createStage, type Piece, type Stage2D } from '../measureIt/stage';

const INK = '#3a2a24';
export const BLUE_SKY = '#c9ecf7', PALE_GREEN = '#dff3d8', NIGHT = '#d9d3f2';
type Say = (text: string) => void;

const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;
const between = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
const drop = (st: Stage2D, e: Element) => st.play(e, [{ translate: '0 -40px' }, { translate: '0 0', offset: 0.75 }, { translate: '0 -6px' }, { translate: '0 0' }], { duration: 420, easing: 'ease-in' });

/** The pale meadow, reaching every edge of the screen. */
export function field(st: Stage2D, p: Page, sky: string) {
  const { W, H, ground } = p;
  st.el('rect', { ...p.all, fill: sky });
  const hill = (y: number, rise: number, fill: string) => st.el('path', { d: `M-400 ${y} ` + Array.from({ length: Math.ceil((W + 800) / 200) }, (_, i) => `q100 ${i % 2 ? -rise : -rise / 3} 200 0`).join(' ') + `V${H + 900}H-400Z`, fill, stroke: INK, 'stroke-width': 2 });
  hill(ground - 45, 44, '#b5e39a');
  hill(ground, 16, '#86c763');
  st.el('rect', { ...p.all, fill: '#fffaf0', opacity: 0.45 });
}

// ---------- paper things ----------
function cube(st: Stage2D, x: number, y: number, parent: Element) {
  const o = st.g(x, y, parent);
  o.dataset.role = 'cube';
  st.el('rect', { x: -8, y: -8, width: 16, height: 16, rx: 3, fill: '#ffcf3f', stroke: INK, 'stroke-width': 1.5 }, o);
  return o;
}
function rod(st: Stage2D, x: number, y: number, parent: Element, len = 104) {
  const o = st.g(x, y, parent);
  o.dataset.role = 'rod';
  st.el('rect', { x: -8, y: -len / 2, width: 16, height: len, rx: 4, fill: '#62c24c', stroke: INK, 'stroke-width': 1.8 }, o);
  for (let i = 1; i < 10; i++) st.el('path', { d: `M-8 ${-len / 2 + i * len / 10} H8`, stroke: '#fffdf7', 'stroke-width': 1.2 }, o);
  return o;
}
export function house(st: Stage2D, x: number, y: number, n: number) {
  const o = st.g(x, y), b = cut(st, o);
  st.el('rect', { x: -32, y: -30, width: 64, height: 52, rx: 5, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, b);
  st.el('path', { d: 'M-40 -28 L0 -60 L40 -28Z', fill: '#d8423a', stroke: INK, 'stroke-width': 2.5 }, b);
  word(st, 0, 4, n, 22, b);
  return o;
}

/** The bench: an upright phone has the cubes under the rods, a wide screen beside them. Rods stand five to a row. */
export const benchSize = (p: Page) => p.tall
  ? { w: 300, h: 380, mid: 150, rodX: 38, rodY: 100, cube: (k: number): [number, number] => [15 + (k % 10) * 30, 256 + Math.floor(k / 10) * 28], tie: [150, 352] as const }
  : { w: 420, h: 240, mid: 210, rodX: 30, rodY: 94, cube: (k: number): [number, number] => [310 + (k % 5) * 22, 175 - Math.floor(k / 5) * 22], tie: [354, 214] as const };

/** Ten rods and loose cubes. Breaking and tying never changes the number. */
export function bench(st: Stage2D, p: Page, ctx: ToyContext, state: { t: number; o: number }, fresh: boolean, changed: (how: 'break' | 'tie') => void) {
  const g = benchSize(p), layer = st.el('g');
  for (let i = 0; i < state.t; i++) {
    boxTap(st, rod(st, g.rodX + (i % 5) * 56, g.rodY + Math.floor(i / 5) * 94, layer, 80), 56, 88, 'Break a ten into ones', () => {
      if (state.o + 10 > 29) return;
      state.t--; state.o += 10; ctx.sfx.tick(); changed('break');
    });
  }
  for (let k = 0; k < state.o; k++) {
    const c = cube(st, ...g.cube(k), layer);
    if (fresh && k >= state.o - 10) st.play(c.firstElementChild!, [{ translate: '-60px -60px', scale: '1 3' }, { translate: '0 0', scale: '1 1' }], { duration: 420, delay: (k - state.o + 10) * 35, fill: 'backwards' });
  }
  const tie = st.g(...g.tie);
  box(st, -55, -24, 110, 48, '#fffdf7', tie);
  word(st, 0, 7, 'tie 10', 19, tie);
  boxTap(st, tie, 110, 48, 'Tie ten ones into a ten', () => {
    if (state.o < 10 || state.t >= 9) return;
    state.o -= 10; state.t++; ctx.sfx.tick(); changed('tie');
  });
  return layer;
}

// ---------- Explore ----------
/** Break a ten, the number stays. */
function swapTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  const state = { t: between(3, 6), o: between(1, 9) };
  let fresh = false;
  const repaint = fitted(st, p => {
    field(st, p, BLUE_SKY);
    guide(st, p);
    const g = benchSize(p);
    place(st, p, g.w, g.h, () => {
      counter(st, g.mid, 26).set(state.t * 10 + state.o);
      bench(st, p, ctx, state, fresh, how => {
        fresh = how === 'break';
        say(`${how === 'break' ? 'One ten became ten ones.' : 'Ten ones became one ten.'} ${plural(state.t, 'ten')} and ${state.o} ones. Still ${state.t * 10 + state.o}.`);
        repaint();
      });
    });
    fresh = false;
  });
  say('Tap a green ten to break it. The number stays!');
}

/** What each digit is worth. */
function digitTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  const t = between(2, 9), o = between(1, 9);
  let pick: number | null = null, fresh = false;
  const repaint = fitted(st, p => {
    field(st, p, PALE_GREEN);
    guide(st, p);
    place(st, p, 300, 272, () => {
      [t, o].forEach((v, i) => {
        const c = st.g(95 + i * 110, 46);
        box(st, -40, -42, 80, 84, '#fffdf7', c);
        word(st, 0, 17, v, 50, c, i ? '#c9780a' : '#2f7d32');
        boxTap(st, c, 80, 84, `Digit ${v}`, () => {
          pick = i;
          fresh = true;
          ctx.sfx.tick();
          say(`The ${v} is worth ${numberToWords(i ? v : v * 10)}.`);
          repaint();
        });
      });
      if (pick === null) return;
      const v = pick ? o : t;
      for (let k = 0; k < v; k++) {
        const x = 150 + (k - (v - 1) / 2) * 29;
        const piece = pick ? cube(st, x, 160, st.svg) : rod(st, x, 160, st.svg);
        if (fresh) drop(st, piece.firstElementChild!);
      }
      box(st, 70, 228, 160, 40);
      word(st, 150, 255, `${v} is worth ${pick ? v : v * 10}`, 19);
    });
    fresh = false;
  });
  say(`This is ${t * 10 + o}. Tap each digit.`);
}

/** Turtle walks a letter to the nearest ten. */
function streetTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  const lo = between(1, 8) * 10, X = (v: number) => 45 + (v - lo) * 27;
  let at = lo + 5, busy = false, turtle: Piece;
  fitted(st, p => {
    field(st, p, BLUE_SKY);
    guide(st, p);
    place(st, p, 360, 218, () => {
      house(st, X(lo), 66, lo);
      house(st, X(lo + 10), 66, lo + 10);
      st.el('path', { d: 'M35 144 H325', stroke: '#9a6038', 'stroke-width': 6, 'stroke-linecap': 'round' });
      turtle = st.g(X(at), 134);
      st.thing('🐢', 44, turtle);
      turtle.style.pointerEvents = 'none';
      for (const k of [1, 3, 5, 7, 9]) {
        const s = st.g(X(lo + k), 188);
        box(st, -25, -26, 50, 52, '#fffdf7', s, 8);
        word(st, 0, 7, lo + k, 19, s);
        boxTap(st, s, 52, 56, `Post to ${lo + k}`, async () => {
          if (busy) return;
          busy = true;
          const to = k >= 5 ? lo + 10 : lo;
          at = lo + k;
          await st.go(turtle, X(at), 134, { ms: 350 });
          if (!st.alive()) return;
          say(k === 5 ? `${lo + k} is halfway. Halfway goes up.` : `${lo + k} is closer to ${to}.`);
          await st.wait(600);
          if (!st.alive()) return;
          at = to;
          await st.go(turtle, X(at), 134, { ms: 600 });
          busy = false;
          ctx.sfx.tick();
        });
      }
    });
  });
  say('Tap a letter. Turtle walks to the nearest ten.');
}

const TOPICS = [['Break a ten', swapTopic], ['Digit worth', digitTopic], ['Nearest ten', streetTopic]] as const;

/** The tabs and page; grade 3 passes its own three topics. */
export function grade2Explore(ctx: ToyContext, speak: Say, topics: readonly (readonly [string, (st: Stage2D, ctx: ToyContext, say: Say) => void])[] = TOPICS): { el: HTMLElement; destroy(): void } {
  const out = h('p', { class: 'text-center font-display font-bold text-lg', role: 'scene-say' });
  out.setAttribute('aria-live', 'polite');
  const holder = h('div', { class: 'mi-page' });
  let st: Stage2D | undefined;
  const tabs = topics.map(([name], i) => button(name, () => show(i), 'bg-white border-2 border-slate-300 text-slate-700 text-lg min-h-14 !px-2', 'scene-topic'));
  function show(topic: number) {
    st?.destroy();
    const page = st = createStage();
    const say: Say = text => { if (!page.alive()) return; out.textContent = text; speak(text); };
    holder.replaceChildren(page.root);
    topics[topic][1](page, ctx, say);
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === topic)));
  }
  const el = h('div', { class: 'mi-explore flex flex-col gap-2 w-full min-w-0' }, h('div', { class: 'mi-tabs grid grid-cols-3 gap-2' }, ...tabs), holder, out, h('div', { class: 'mi-tools' }));
  show(0);
  return { el, destroy: () => st?.destroy() };
}
