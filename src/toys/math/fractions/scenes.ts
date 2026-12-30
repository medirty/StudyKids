// Fraction Pizza as pop-up book scenes for grades 1-3 (approved mockup phase2-fractions-popup.html).
// All three play in mode main (grade1.ts, grade2.ts, grade3.ts); the paper food they share is here.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { FractionQuestion, FractionResponse } from '../../../packs/math/fractions';
import { h } from '../../../ui/dom';
import { highlight } from '../../../ui/motion';
import { friend, L } from '../measureIt/art';
import { tap } from '../measureIt/rest';
import type { Stage2D } from '../measureIt/stage';
import { box, cut, word } from '../count20/scenes';
import { narrator } from '../numberLine/scenes';
import { isQuiz, spokenize } from './shared';
import { grade1Challenge, grade1Explore, grade1Scene } from './grade1';
import { grade2Explore } from './grade2';
import { grade2Challenge, grade2Scene } from './grade2Challenge';
import { grade3Explore } from './grade3';
import { grade3Challenge, grade3Scene } from './grade3Challenge';
import { fractionWords } from './words';

const INK = '#3a2a24';
const RED = '#f0635a', CHEESE = '#ffe9a8', CHOC = '#ecd49a', DARK = '#8a3d2a';

// ---------- paper pieces ----------
/** The kitchen table: still and pale, so the food stands out. */
export function table(st: Stage2D, sky = '#fdeccd') {
  st.el('rect', { width: 400, height: 300, fill: sky });
  st.piece(`<path d="M-10 70 Q40 34 90 70 T190 70 T290 70 T410 70 V-10 H-10Z" fill="#f0a08a" ${L}/>`, 80);
  st.piece(`<path d="M-10 236 H410 V310 H-10Z" fill="#c98a4b" ${L}/><path d="M-10 250 H410" stroke="#8a5a34" stroke-width="3"/>`, 0);
  st.el('rect', { width: 400, height: 300, fill: '#fffaf0', opacity: 0.45 });
}
// ----- paper food -----
const point = (a: number, r: number) => `${r * Math.sin(a * Math.PI / 180)} ${-r * Math.cos(a * Math.PI / 180)}`;
const wedge = (a: number, b: number, r: number) => `M0 0 L${point(a, r)} A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${point(b, r)}Z`;

type Part = SVGElement & { paint(on: boolean | number, colour?: string): void };
function part(e: SVGElement, off: string, on: string): Part {
  return Object.assign(e, {
    paint(v: boolean | number, colour = on) { e.dataset.on = String(!!v); e.setAttribute('fill', v ? colour : off); },
  });
}
const count = (els: Part[]) => els.filter(e => e.dataset.on === 'true').length;
/** `cuts` = where each slice ends, in degrees; a number means that many equal parts. */
export function pizza(st: Stage2D, x: number, y: number, r: number, cuts: number | number[], on: (number | boolean)[] = [], parent: Element = st.svg) {
  const o = st.g(x, y, parent), b = st.el('g', { class: 'mi-pop' }, o), c = cut(st, b);
  st.play(b, [{ scale: '1 0' }, { scale: '1 1' }], { duration: 620, easing: 'cubic-bezier(.3,1.7,.5,1)', fill: 'backwards' });
  const ends = typeof cuts === 'number' ? Array.from({ length: cuts }, (_, i) => (i + 1) * 360 / cuts) : cuts;
  st.el('circle', { r: r + 6, fill: '#e8b866', stroke: INK, 'stroke-width': 2.5 }, c);
  const els = ends.map((end, i) => {
    const e = part(ends.length === 1 ? st.el('circle', { r }, c) : st.el('path', { d: wedge(i ? ends[i - 1] : 0, end, r) }, c), CHEESE, RED);
    e.setAttribute('stroke', '#fffdf7');
    e.setAttribute('stroke-width', '3');
    e.paint(!!on[i]);
    return e;
  });
  return { o, els };
}
/** A bar of `n` equal squares. */
export function bar(st: Stage2D, x: number, y: number, w: number, n: number, ht = 46, parent: Element = st.svg) {
  const o = st.g(x, y, parent), c = cut(st, o);
  st.el('rect', { x: -4, y: -4, width: w + 8, height: ht + 8, rx: 8, fill: '#8a5a34', stroke: INK, 'stroke-width': 2.5 }, c);
  const els = Array.from({ length: n }, (_, i) => {
    const e = part(st.el('rect', { x: i * w / n, y: 0, width: w / n, height: ht, rx: 4, stroke: '#fffdf7', 'stroke-width': 3 }, c), CHOC, DARK);
    e.paint(false);
    return e;
  });
  return { o, els };
}
/** Makes every slice or square a button. */
export function parts(els: Part[], name: string, fn: (i: number) => void) {
  els.forEach((e, i) => {
    e.dataset.role = 'slice';
    e.classList.add('fp-slice');
    tap(e, `${name} ${i + 1}`, () => fn(i));
  });
}
export function halfPizza(st: Stage2D, x: number, y: number, r: number, side: number) {
  const o = st.g(x, y), c = cut(st, o);
  st.el('path', { d: wedge(side ? 180 : 0, side ? 360 : 180, r), fill: CHEESE, stroke: '#e8b866', 'stroke-width': 6 }, c);
  return o;
}
export function berry(st: Stage2D, x: number, y: number) {
  const o = st.g(x, y), c = cut(st, o);
  st.el('path', { d: 'M0 14 C-16 6 -16 -10 -6 -10 Q0 -12 6 -10 C16 -10 16 6 0 14Z', fill: '#e8413a', stroke: INK, 'stroke-width': 2 }, c);
  st.el('path', { d: 'M-8 -10 L0 -7 L8 -10 L3 -15 L-3 -15Z', fill: '#62c24c', stroke: INK, 'stroke-width': 1.5 }, c);
  return o;
}
export function marble(st: Stage2D, x: number, y: number, fill: string, r = 11) {
  const o = st.g(x, y), b = cut(st, o);
  const ball = st.el('circle', { r, fill, stroke: INK, 'stroke-width': 2 }, b);
  st.el('circle', { cx: -r / 3, cy: -r / 3, r: r / 4, fill: '#fff' }, b);
  return Object.assign(o, { ball });
}
export function plate(st: Stage2D, x: number, y: number, rx = 56) {
  const o = st.g(x, y);
  st.el('ellipse', { rx, ry: 22, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, cut(st, o));
  return o;
}
export function pet(st: Stage2D, name: string, x: number, y: number, k = 0.3, parent: Element = st.svg) {
  const o = st.g(x, y, parent), b = st.el('g', { class: 'mi-bob' }, o);
  cut(st, b).innerHTML = friend(name, 'calm', k);
  return o;
}
/** Round minus and plus buttons on each side of x. */
export function stepper(st: Stage2D, x: number, y: number, label: string, fn: (d: number) => void, half = 46, parent: Element = st.svg) {
  [['−', -half], ['+', half]].forEach(([t, dx]) => {
    const o = st.g(x + Number(dx), y, parent), b = cut(st, o);
    st.el('circle', { class: 'mi-ring', r: 30 }, o);
    o.append(b);
    st.el('circle', { r: 23, fill: '#047857', stroke: INK, 'stroke-width': 2.5 }, b);
    word(st, 0, 9, t, 27, b, '#fffdf7');
    st.el('circle', { r: 28, fill: 'transparent' }, o);
    tap(o, `${label} ${t}`, () => fn(t === '+' ? 1 : -1));
  });
}

/** How each pizza in the "which cut" question is sliced. */
export const CUTS: Record<string, number[]> = {
  'Two parts the same size': [180, 360],
  'Two parts, one bigger than the other': [250, 360],
  'Three parts the same size': [120, 240, 360],
  'Four parts the same size': [90, 180, 270, 360],
  'Four parts, some bigger than others': [60, 120, 240, 360],
};

// ---------- Explore ----------
export function sceneExplore(el: HTMLElement, ctx: ToyContext): View {
  if (ctx.stage === 1) return grade1Explore(el, ctx);
  if (ctx.stage === 2) return grade2Explore(el, ctx);
  return grade3Explore(el, ctx);
}

// ---------- Challenge ----------
export function gameChallenge(el: HTMLElement, q: FractionQuestion, ctx: ToyContext): ChallengeView<FractionResponse> {
  if (ctx.stage === 1) return grade1Challenge(el, q, ctx);
  if (ctx.stage === 2) return grade2Challenge(el, q, ctx);
  return grade3Challenge(el, q, ctx);
}

// ---------- "Show me" ----------
export async function gameDemonstrate(el: HTMLElement, q: FractionQuestion, ctx: ToyContext): Promise<View> {
  const note = h('p', { class: 'text-center font-display text-lg font-bold text-emerald-700 w-full', role: 'demo-result', text: isQuiz(q) ? q.note : `${q.num}/${q.den} means ${q.num} of ${q.den} equal parts.` });
  note.style.visibility = 'hidden';
  const scene = ctx.stage === 1 ? grade1Scene : ctx.stage === 2 ? grade2Scene : grade3Scene;
  const page = scene(el, q, ctx, note);
  page.st.root.style.pointerEvents = 'none'; // pictures are buttons, so the page stops listening
  const view: View = { destroy: page.destroy };
  const nar = narrator(ctx, () => page.root.isConnected); // removed (self or any ancestor) mid-way: stop cleanly
  if (isQuiz(q)) {
    nar.speak(spokenize(q.tip));
    if (!await nar.beat()) return view;
    page.game.solve();
    page.game.reveal(); // only some games have an extra picture
    ctx.sfx.tick();
    nar.speak(spokenize(`The answer is ${q.target}.`));
  } else {
    nar.speak(`The pizza has ${q.den} equal parts.`);
    for (let i = 0; i < q.num; i++) {
      if (!await nar.beat()) return view;
      page.game.paint(i);
      ctx.sfx.tick();
      nar.speak(fractionWords(i + 1, q.den)); // "one quarter", "two quarters", ...
    }
  }
  if (!await nar.beat()) return view;
  note.style.visibility = 'visible';
  highlight(note);
  nar.speak(spokenize(note.textContent!));
  await nar.beat();
  return view;
}
