// Counting Jar as pop-up book scenes (approved mockup phase2-count20-popup.html).
// Grade 1: an orchard. Grade 2: a night station. Grade 3: a block workshop.
import type { ChallengeView, ToyContext } from '../../../core/types';
import type { Count20Question } from '../../../packs/math/count20';
import { numberWords } from './shared';
import { button, h } from '../../../ui/dom';
import { chooser, tap } from '../measureIt/rest';
import { createStage, type Piece, type Stage2D } from '../measureIt/stage';
import { BLUE_SKY, PALE_GREEN, meadow, sad, type Hoho } from '../mirrorMove/page';

const INK = '#3a2a24';
const NIGHT = '#d9d3f2';
const PLAIN = 'bg-white border-2 border-slate-300 text-slate-700 text-lg min-h-14 !px-2';
const FLASH_MS = 1500;
/** `spoken` is for lines where reading the shown text aloud would repeat a number ("1: one."). */
type Say = (text: string, spoken?: string) => void;
type Q<K extends Count20Question['kind']> = Extract<Count20Question, { kind: K }>;

const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;
const still = () => !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const guide = (st: Stage2D) => st.hohoAt(30, 298, 0.45);
const hop = (st: Stage2D, e: Element) => st.play(e, [{ translate: '0 0' }, { translate: '0 -10px' }, { translate: '0 0' }], { duration: 360 });
const move = (st: Stage2D, o: Piece, x: number, y: number, ms = 450) => void st.go(o, x, y, { ms });
const mix = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);

// ---------- pieces of paper ----------
export const cut = (st: Stage2D, parent: Element = st.svg, cls = '') => st.paper(st.el('g', cls ? { class: cls } : {}, parent));
export function box(st: Stage2D, x: number, y: number, w: number, ht: number, fill = '#fffdf7', parent: Element = st.svg, rx = 12) {
  const o = cut(st, parent);
  st.el('rect', { x, y, width: w, height: ht, rx, fill, stroke: INK, 'stroke-width': 2.5 }, o);
  return o;
}
export function word(st: Stage2D, x: number, y: number, t: string | number, size = 17, parent: Element = st.svg, fill = INK) {
  const e = st.el('text', { x, y, 'font-size': size, fill }, parent, t);
  e.style.pointerEvents = 'none';
  return e;
}
/** A ring and a see-through rectangle around anything. */
export function boxTap(st: Stage2D, o: Piece, w: number, ht: number, label: string, fn: () => void) {
  o.prepend(st.el('rect', { class: 'mi-ring', x: -w / 2 - 4, y: -ht / 2 - 4, width: w + 8, height: ht + 8, rx: 14 }, o));
  st.el('rect', { x: -w / 2, y: -ht / 2, width: w, height: ht, fill: 'transparent' }, o);
  return tap(o, label, fn) as Piece;
}
/** A small paper apple. `drop` makes it fall in, after that many milliseconds. */
function apple(st: Stage2D, x: number, y: number, r: number, parent: Element, drop?: number) {
  const o = st.g(x, y, parent), b = st.el('g', {}, o);
  o.dataset.role = 'apple';
  st.el('circle', { r, fill: '#e8413a', stroke: INK, 'stroke-width': 1.8 }, b);
  st.el('path', { d: `M0 ${-r} q${r * 0.7} ${-r * 0.8} ${r} ${-r * 0.1} q${-r * 0.4} ${r * 0.6} ${-r} ${r * 0.1}Z`, fill: '#62c24c', stroke: INK, 'stroke-width': 1.2 }, b);
  st.el('circle', { cx: -r * 0.35, cy: -r * 0.3, r: r * 0.22, fill: '#fff', opacity: 0.8 }, b);
  o.style.pointerEvents = 'none';
  if (drop !== undefined) st.play(b, [{ translate: '0 -46px', scale: '.9 1.15' }, { translate: '0 0', scale: '1.18 .82', offset: 0.7 }, { translate: '0 0', scale: '1 1' }], { duration: 420, delay: drop, easing: 'ease-in', fill: 'backwards' });
  return o;
}
/** The number on a paper tag. */
export function counter(st: Stage2D, x = 200, y = 30) {
  const o = st.g(x, y), b = st.el('g', {}, o);
  box(st, -52, -24, 104, 48, '#fffdf7', b);
  const t = word(st, 0, 11, '0', 32, b, '#d8423a');
  t.dataset.role = 'count';
  return { g: o, set(n: number | string) { t.textContent = String(n); hop(st, b); } };
}

// ---------- grade 1 pieces: two ten-frames, the covered box ----------
function frames(st: Stage2D, ctx: ToyContext, changed: (n: number) => void, locked = false) {
  const on = new Set<number>(), layer = st.el('g'), cells: { o: Piece; a: Piece }[] = [];
  box(st, 56, 62, 288, 100, '#f7e3b0', layer);
  box(st, 56, 168, 288, 100, '#f7e3b0', layer);
  const set = (i: number, v: boolean, quiet = false) => {
    const c = cells[i];
    if (v) { if (!on.has(i)) apple(st, 0, 2, 17, c.a, 0); on.add(i); } else { on.delete(i); c.a.replaceChildren(); }
    c.o.setAttribute('aria-pressed', String(v));
    c.o.setAttribute('aria-label', `${v ? 'Apple' : 'Empty spot'} ${i + 1}`);
    if (!quiet) changed(on.size);
  };
  for (let i = 0; i < 20; i++) {
    const o = st.g(88 + (i % 5) * 56, 88 + Math.floor(i / 5) * 46 + (i > 9 ? 14 : 0), layer);
    st.el('rect', { x: -25, y: -21, width: 50, height: 43, rx: 10, fill: '#fffdf7', stroke: INK, 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }, o);
    cells[i] = { o, a: st.g(0, 0, o) };
    o.dataset.role = 'cell';
    o.setAttribute('aria-label', `Empty spot ${i + 1}`);
    if (!locked) tap(o, `Empty spot ${i + 1}`, () => { set(i, !on.has(i)); ctx.sfx.tick(); });
  }
  return { count: () => on.size, set, clear() { for (let i = 0; i < 20; i++) set(i, false, true); changed(0); } };
}
/** A wooden box with a lid: the apples show for a moment, then the lid drops and they are gone. */
function lookBox(st: Stage2D) {
  const o = st.g(200, 128), inside = st.el('g', {}, o);
  box(st, -135, -70, 270, 140, '#fffdf7', inside);
  const dots = st.el('g', {}, inside), lid = st.el<SVGGElement>('g', {}, o), lb = cut(st, lid);
  st.el('rect', { x: -139, y: -74, width: 278, height: 148, rx: 14, fill: '#c98a4b', stroke: INK, 'stroke-width': 2.5 }, lb);
  st.el('path', { d: 'M-139 -24 H139 M-139 26 H139', fill: 'none', stroke: '#9a6038', 'stroke-width': 3 }, lb);
  for (const x of [-22, 22]) {
    st.el('ellipse', { cx: x, cy: 0, rx: 11, ry: 15, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, lb);
    st.el('circle', { cx: x, cy: 3, r: 6, fill: INK }, lb);
  }
  if (!still()) lid.style.transition = 'translate .3s';
  o.dataset.role = 'look-box';
  o.dataset.hidden = 'true';
  let timer: ReturnType<typeof setTimeout> | undefined;
  return {
    o,
    show(n: number, then: () => void) {
      clearTimeout(timer);
      dots.replaceChildren();
      for (let i = 0; i < n; i++) apple(st, (i % 5 - 2) * 48, Math.floor(i / 5) * 52 - 26, 19, dots);
      o.dataset.hidden = 'false';
      lid.style.translate = '0 -170px';
      timer = setTimeout(() => {
        if (!st.alive()) return;
        o.dataset.hidden = 'true';
        dots.replaceChildren();
        lid.style.translate = '0 0';
        then();
      }, still() ? 2500 : FLASH_MS);
    },
    stop: () => clearTimeout(timer),
  };
}

// ---------- grades 2 and 3: the jar ----------
/** unit 1: apples (grade 1). unit 10 or 100: ten bands of that size. */
function jar(st: Stage2D, x: number, unit: number, max: number) {
  const o = st.g(x, 0);
  box(st, -78, 30, 156, 192, '#d8f1fb', o, 30);
  box(st, -58, 16, 116, 18, '#d8423a', o, 6);
  const fill = st.el('g', {}, o);
  let n = 0;
  const set = (v: number) => {
    v = Math.max(0, Math.min(max, v));
    fill.replaceChildren();
    if (unit === 1) for (let i = 0; i < v; i++) apple(st, (i % 5 - 2) * 27 + (Math.floor(i / 5) % 2 ? 6 : -6), 200 - Math.floor(i / 5) * 40, 15, fill);
    else for (let i = 0; i < 10; i++) {
      const part = Math.max(0, Math.min(1, v / unit - i));
      st.el('rect', { x: -64, y: 199 - i * 17, width: 128, height: 15, rx: 4, fill: '#fffdf7', opacity: 0.8 }, fill);
      if (part) st.el('rect', { x: -64, y: 199 - i * 17, width: 128 * part, height: 15, rx: 4, fill: i % 2 ? '#e8413a' : '#ff8a3c', stroke: INK, 'stroke-width': 1.2 }, fill);
    }
    n = v;
    o.dataset.count = String(v);
  };
  o.dataset.role = 'jar';
  st.el('path', { d: 'M-62 46 Q-68 110 -62 180', fill: 'none', stroke: '#fff', 'stroke-width': 6, 'stroke-linecap': 'round', opacity: 0.8 }, o);
  set(0);
  return { o, set, count: () => n };
}
/** One band (grade 2) or one small jar (grade 3), as the measuring unit. */
function unitKey(st: Stage2D, unit: number) {
  const o = st.g(58, 158);
  box(st, -44, -26, 88, 52, '#d8f1fb', o);
  st.el('rect', { x: -32, y: -12, width: 64, height: 15, rx: 4, fill: '#ff8a3c', stroke: INK, 'stroke-width': 1.5 }, o);
  word(st, 0, 20, `= ${unit}`, 15, o);
}
/** Where on the page the finger is. */
export function at(st: Stage2D, ev: PointerEvent) {
  const m = st.svg.getScreenCTM?.();
  return m && ev.clientX !== undefined ? new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse()) : null;
}
/** A drawing the child slides: drag, or arrow keys. */
export function slider(e: SVGElement, label: string, step: (d: number) => void) {
  e.classList.add('mi-tap');
  e.setAttribute('tabindex', '0');
  e.setAttribute('role', 'slider');
  e.setAttribute('aria-label', label);
  e.addEventListener('keydown', ev => {
    const d = ({ ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 } as Record<string, number>)[(ev as KeyboardEvent).key];
    if (d) { ev.preventDefault(); step(d); }
  });
}
export function dragOn(st: Stage2D, start: (p: { x: number; y: number }) => boolean, moved: (p: { x: number; y: number }) => void) {
  let on = false;
  st.svg.style.touchAction = 'none'; // a drag must not scroll the page
  st.svg.onpointerdown = ev => { const p = at(st, ev); if (p && start(p)) { on = true; moved(p); } };
  st.svg.onpointermove = ev => { const p = at(st, ev); if (p && on) moved(p); };
  st.svg.onpointerup = st.svg.onpointerleave = () => { on = false; };
}

// ---------- grade 2: the night station ----------
function firefly(st: Stage2D, x: number, y: number, parent: Element = st.svg) {
  const o = st.g(x, y, parent), b = st.el('g', { class: 'mi-bob' }, o);
  o.dataset.role = 'firefly';
  for (const d of [-1, 1]) st.el('ellipse', { cx: d * 9, cy: -6, rx: 8, ry: 5, fill: '#fffdf7', stroke: INK, 'stroke-width': 1.2 }, b);
  st.el('circle', { r: 10, fill: '#ffd23f', stroke: INK, 'stroke-width': 2 }, b);
  return o;
}

// ---------- grade 3: blocks ----------
/** 0 = a hundred square, 1 = a ten rod, 2 = a one cube. */
function block(st: Stage2D, kind: number, parent: Element) {
  const o = st.el('g', {}, parent);
  if (kind === 0) {
    st.el('rect', { x: -13, y: -13, width: 26, height: 26, rx: 3, fill: '#4fb3ea', stroke: INK, 'stroke-width': 1.5 }, o);
    st.el('path', { d: 'M-13 -4 H13 M-13 4 H13 M-4 -13 V13 M4 -13 V13', stroke: '#fffdf7', 'stroke-width': 1 }, o);
  } else if (kind === 1) {
    st.el('rect', { x: -4, y: -22, width: 8, height: 44, rx: 3, fill: '#62c24c', stroke: INK, 'stroke-width': 1.5 }, o);
    st.el('path', { d: 'M-4 -11 H4 M-4 0 H4 M-4 11 H4', stroke: '#fffdf7', 'stroke-width': 1 }, o);
  } else st.el('rect', { x: -7, y: -7, width: 14, height: 14, rx: 3, fill: '#ffcf3f', stroke: INK, 'stroke-width': 1.5 }, o);
  return o;
}
/** Where block k of a kind sits inside its column. */
const slot = (kind: number, k: number): [number, number] => (kind === 1 ? [(k % 5 - 2) * 17, Math.floor(k / 5) * 50] : [(k % 3 - 1) * 31, Math.floor(k / 3) * 31]);
function pile(st: Stage2D, kind: number, n: number, x: number, y: number, parent: Element) {
  for (let k = 0; k < n; k++) {
    const [a, b] = slot(kind, k), o = st.g(x + a, y + b, parent);
    o.dataset.role = 'block';
    st.play(block(st, kind, o), [{ scale: '0' }, { scale: '1' }], { duration: 300, delay: k * 60, fill: 'backwards', easing: 'cubic-bezier(.3,1.7,.5,1)' });
  }
}
const PLACE_NAMES = ['hundreds', 'tens', 'ones'];

// ---------- Explore ----------
type Topic = [string, (st: Stage2D, ctx: ToyContext, say: Say) => void | (() => void)];

/** Grade 1: tap a spot in the ten-frames. */
function framesTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  meadow(st, BLUE_SKY);
  guide(st);
  const num = counter(st, 200, 32), f = frames(st, ctx, n => { num.set(n); say(`${n}: ${numberWords(n)}.`, `${numberWords(n)}.`); });
  const basket = st.g(366, 34), b = cut(st, basket, 'mi-bob');
  st.el('path', { d: 'M-22 -6 H22 L15 20 H-15Z M-14 -6 Q0 -32 14 -6', fill: '#c98a4b', stroke: INK, 'stroke-width': 2.5 }, b);
  boxTap(st, basket, 58, 54, 'Put all the apples back', () => { f.clear(); say('All back in the basket. Zero.'); });
  say('Tap a spot to put an apple in. Count them.');
}

const LOOK = [3, 5, 7, 4, 8, 6, 9, 2, 10];
let lookTurn = 0;
/** Grade 1: peek in the box. */
function peekTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  meadow(st, PALE_GREEN);
  guide(st);
  const b = lookBox(st);
  let busy = false;
  boxTap(st, b.o, 278, 148, 'Quick look', () => {
    if (busy) return;
    busy = true;
    const n = LOOK[lookTurn++ % LOOK.length];
    ctx.sfx.tick();
    say('Look!');
    b.show(n, () => { busy = false; say(n > 5 ? `There were ${n}. A row of 5 and ${n - 5} more.` : `There were ${n}. One look!`); });
  });
  say('Tap the box. How many apples can you see?');
  return b.stop;
}

/** Grade 1: handfuls of five into a jar. */
function handTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  meadow(st, BLUE_SKY);
  guide(st);
  const j = jar(st, 200, 1, 20), num = counter(st, 200, 256);
  boxTap(st, st.g(200, 126), 156, 190, 'Drop a handful of five apples in', () => {
    if (j.count() >= 20) return say('The jar is full.');
    j.set(j.count() + 5);
    num.set(j.count());
    ctx.sfx.tick();
    say(`About ${j.count()}. ${plural(j.count() / 5, 'handful')} of five.`);
  });
  boxTap(st, st.g(200, 25), 130, 34, 'Empty the jar', () => { j.set(0); num.set(0); say('Empty again.'); });
  say('Tap the jar. Each handful is five.');
}

/** Grade 2: a crate of one hundred, filled with sacks of ten and single apples. */
function crateTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  meadow(st, BLUE_SKY);
  guide(st);
  const num = counter(st, 200, 26);
  let n = 0;
  box(st, 52, 50, 252, 214, '#e8c17e');
  for (let r = 0; r < 10; r++) st.el('rect', { x: 58, y: 54 + r * 21, width: 240, height: 19, rx: 8, fill: r % 2 ? '#fff6dd' : '#fffdf7' });
  const layer = st.el('g');
  const set = (v: number) => {
    while (layer.children.length > v) layer.lastElementChild?.remove();
    for (let i = layer.children.length; i < v; i++) apple(st, 70 + (i % 10) * 24, 254 - Math.floor(i / 10) * 21, 8, layer, Math.min(Math.max(0, i - n) * 35, 320));
    n = v;
    num.set(n);
    ctx.sfx.tick();
    if (n) say(`${n}: ${numberWords(n)}.`, `${numberWords(n)}.`);
  };
  const sack = st.g(354, 116), sb = cut(st, sack, 'mi-bob');
  st.el('path', { d: 'M-30 30 Q-40 -8 -14 -22 L-20 -34 H20 L14 -22 Q40 -8 30 30Z', fill: '#ecd49a', stroke: INK, 'stroke-width': 2.5 }, sb);
  word(st, 0, 16, '10', 22, sb);
  boxTap(st, sack, 72, 76, 'Add a sack of ten', () => {
    if (n + 10 > 100) return say('The crate only holds one hundred.');
    set(n + 10);
  });
  const one = st.g(354, 210);
  apple(st, 0, 6, 22, st.el('g', { class: 'mi-bob' }, one));
  boxTap(st, one, 72, 70, 'Add one apple', () => {
    if (n >= 100) return say('The crate is full.');
    set(n + 1);
  });
  boxTap(st, st.g(178, 157), 252, 214, 'Take apples out of the crate', () => { if (n) set(n % 10 ? n - 1 : n - 10); });
  say('Tap the sack for ten. Tap the apple for one.');
}

/** Grade 2: fireflies into a ring make two groups. */
function flyTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  meadow(st, NIGHT);
  guide(st);
  const n = 4 + Math.floor(Math.random() * 6), spots = mix([...Array(12).keys()]).slice(0, n);
  const ring = cut(st);
  st.el('ellipse', { cx: 104, cy: 122, rx: 82, ry: 92, fill: '#fffdf7', 'fill-opacity': 0.6, stroke: INK, 'stroke-width': 3, 'stroke-dasharray': '8 8' }, ring);
  const inside: Piece[] = [], home = new Map<Piece, [number, number]>();
  const settle = () => inside.forEach((o, k) => move(st, o, 62 + (k % 3) * 42, 70 + Math.floor(k / 3) * 48));
  for (const i of spots) {
    const x = 232 + (i % 3) * 58, y = 48 + Math.floor(i / 3) * 54, o = firefly(st, x, y);
    home.set(o, [x, y]);
    boxTap(st, o, 50, 46, 'Firefly', () => {
      const k = inside.indexOf(o);
      if (k < 0) inside.push(o); else { inside.splice(k, 1); move(st, o, ...home.get(o)!); }
      settle();
      ctx.sfx.tick();
      say(`${inside.length} inside, ${n - inside.length} outside. ${inside.length} and ${n - inside.length} make ${n}.`);
    });
  }
  say('Tap fireflies into the ring. Make two groups.');
}

/** Grade 2: the jar grows one ten at a time. */
function bandTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  meadow(st, NIGHT);
  guide(st);
  const j = jar(st, 230, 10, 100);
  unitKey(st, 10);
  const num = counter(st, 200, 256);
  boxTap(st, st.g(230, 126), 156, 190, 'Add a band of ten', () => {
    if (j.count() >= 100) return say('The jar is full. 100.');
    j.set(j.count() + 10);
    num.set(j.count());
    ctx.sfx.tick();
    say(`${plural(j.count() / 10, 'band')}. ${j.count()}.`);
  });
  boxTap(st, st.g(230, 25), 130, 34, 'Empty the jar', () => { j.set(0); num.set(0); say('Empty again.'); });
  say('Tap the jar. Count in tens.');
}

let placeTurn = 0;
/** Grade 3: tap a digit and its blocks pop up. */
function digitTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  meadow(st, BLUE_SKY);
  guide(st);
  const layer = st.el('g');
  const deal = () => {
    layer.replaceChildren();
    const one = () => 1 + Math.floor(Math.random() * 9);
    const d = [one(), placeTurn++ % 3 === 2 ? 0 : one(), one()]; // every third number has no tens
    d.forEach((v, i) => {
      const x = 90 + i * 110, card = st.g(x, 48, layer), out = st.g(x, 0, layer);
      box(st, -40, -34, 80, 68, '#fffdf7', card);
      word(st, 0, 14, v, 42, card, '#d8423a');
      let open = false;
      boxTap(st, card, 80, 68, `Digit ${v}, ${PLACE_NAMES[i]}`, () => {
        if (open) return;
        open = true;
        const value = v * [100, 10, 1][i];
        box(st, -52, 92, 104, 176, '#fffdf7', out);
        word(st, 0, 116, PLACE_NAMES[i], 15, out);
        pile(st, i, v, 0, i === 1 ? 150 : 144, out);
        word(st, 0, 258, `= ${value}`, 20, out);
        ctx.sfx.tick();
        say(v ? `${v} ${PLACE_NAMES[i]} is ${value}.` : `0 ${PLACE_NAMES[i]}. There are no ${PLACE_NAMES[i]}.`);
      });
    });
    say(`This is ${d[0] * 100 + d[1] * 10 + d[2]}. Tap each digit.`);
  };
  const die = st.g(372, 272), b = cut(st, die, 'mi-bob');
  box(st, -20, -20, 40, 40, '#f58b84', b, 9);
  for (const x of [-8, 8]) for (const y of [-8, 8]) st.el('circle', { cx: x, cy: y, r: 3.5, fill: INK }, b);
  boxTap(st, die, 48, 48, 'A new number', deal);
  deal();
}

/** Grade 3: drag the jar to fill it and see how many jars of 100 that is. */
function pourTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  meadow(st, PALE_GREEN);
  guide(st);
  const j = jar(st, 230, 100, 1000);
  unitKey(st, 100);
  const num = counter(st, 200, 256);
  let last = '';
  const to = (v: number) => {
    v = Math.max(0, Math.min(1000, Math.round(v / 10) * 10));
    if (v === j.count()) return;
    j.set(v);
    ctx.sfx.tick();
    const k = Math.round(v / 100);
    num.set(k * 100);
    const t = k ? `About ${plural(k, 'small jar')} of 100. So about ${k * 100}.` : 'Less than one small jar.';
    if (t !== last) say(last = t);
  };
  dragOn(st, p => p.x > 150 && p.x < 310 && p.y < 230, p => to((214 - p.y) / 170 * 1000));
  slider(j.o, 'The jar. Drag up to fill it. Arrow keys work too.', d => to(j.count() + d * 100));
  say('Drag the jar to fill it. Each band is 100.');
}

const TOPICS: Record<number, Topic[]> = {
  1: [['Count', framesTopic], ['Quick look', peekTopic], ['Handfuls', handTopic]],
  2: [['Tens and ones', crateTopic], ['Fireflies', flyTopic], ['Tens jar', bandTopic]],
  3: [['Read a number', digitTopic], ['Fill the jar', pourTopic]],
};

export function sceneExplore(ctx: ToyContext, speak: (text: string) => void): { el: HTMLElement; destroy(): void } {
  const topics = TOPICS[ctx.stage] ?? TOPICS[1];
  const out = h('p', { class: 'text-center font-display font-bold text-lg min-h-14', role: 'scene-say' });
  out.setAttribute('aria-live', 'polite');
  const holder = h('div');
  let st: Stage2D | undefined, stop: void | (() => void);
  const tabs = topics.map(([name], i) => button(name, () => show(i), PLAIN, 'scene-topic'));
  const close = () => { stop?.(); st?.destroy(); };
  function show(topic: number) {
    close();
    const page = st = createStage();
    let ready = false; // the first line is shown, not spoken
    const say: Say = (text, spoken = text) => { if (!page.alive()) return; out.textContent = text; if (ready) speak(spoken); };
    holder.replaceChildren(page.root);
    stop = topics[topic][1](page, ctx, say);
    ready = true;
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === topic)));
  }
  show(0);
  const el = h('div', { class: 'flex flex-col gap-2 w-full min-w-0' }, h('div', { class: 'grid grid-flow-col auto-cols-fr gap-2' }, ...tabs), holder, out);
  return { el, destroy: close };
}

// ---------- Challenge ----------
// The scene never gives the answer away: a wrong try only gets a puzzled Hoho.
export interface Game {
  /** null while the child has not done anything yet. */
  answer(): number | null;
  /** Puts an answer on the page at once, for "Show me". */
  choose(answer: number): void;
  /** "Show me" one piece at a time, for counting questions: each call adds the next apple or wagon and returns the total. */
  steps?(target: number): (() => number)[];
  stop?(): void;
}
/** `show` is true for "Show me": nothing hides or waits. */
type Maker = (st: Stage2D, q: Count20Question, ctx: ToyContext, pip: Hoho, show: boolean) => Game;

/** Grade 1: pick apples off the tree into the basket. */
const treeGame: Maker = (st, _q, ctx) => {
  meadow(st, BLUE_SKY);
  const leaves = cut(st);
  for (const [cx, cy, r] of [[110, 80, 76], [200, 66, 86], [290, 80, 76], [150, 130, 66], [250, 130, 66]]) st.el('circle', { cx, cy, r, fill: '#8fce6a' }, leaves);
  const picked: number[] = [];
  const home = (i: number): [number, number] => [96 + (i % 5) * 52, 34 + Math.floor(i / 5) * 40];
  const nest = (k: number): [number, number] => [138 + (k % 10) * 20, 222 + Math.floor(k / 10) * 20];
  box(st, -108, -28, 216, 62, '#c98a4b', st.g(228, 234));
  const num = counter(st, 362, 240);
  st.go(num.g, 362, 240, { s: 0.6, ms: 1 });
  const rim = st.g(228, 238), apples: Piece[] = [];
  boxTap(st, rim, 216, 56, 'Put one apple back', () => {
    const i = picked.pop();
    if (i === undefined) return;
    apples[i].style.pointerEvents = '';
    move(st, apples[i], ...home(i));
    num.set(picked.length);
    ctx.sfx.tick();
  });
  const pick = (i: number) => {
    if (picked.includes(i)) return;
    picked.push(i);
    move(st, apples[i], ...nest(picked.length - 1));
    apples[i].style.pointerEvents = 'none';
    num.set(picked.length);
    ctx.sfx.tick();
  };
  for (let i = 0; i < 20; i++) {
    const o = st.g(...home(i));
    apple(st, 0, 0, 14, o);
    apples[i] = boxTap(st, o, 46, 38, 'Pick an apple', () => pick(i));
  }
  const fill = (n: number) => Array.from({ length: n }, (_, i) => () => { pick(i); return i + 1; });
  return { answer: () => picked.length, choose: n => fill(n).forEach(f => f()), steps: fill };
};

/** Grade 1: look in the box, then make the same. */
const copyGame: Maker = (st, q, ctx, _pip, show) => {
  meadow(st, PALE_GREEN);
  let f: ReturnType<typeof frames> | undefined;
  let b: ReturnType<typeof lookBox> | undefined;
  const make = () => {
    b?.o.remove();
    const num = counter(st, 200, 32);
    f = frames(st, ctx, v => num.set(v), show);
  };
  if (show) make();
  else { b = lookBox(st); b.show((q as Q<'flash'>).target, make); }
  return {
    answer: () => f?.count() || null,
    choose: n => { for (let i = 0; i < 20; i++) f?.set(i, i < n); },
    stop: () => b?.stop(),
  };
};

/** Grade 1: which small jar looks like the big one? */
const sampleGame: Maker = (st, q, ctx) => {
  const { target, options } = q as Q<'estimate'>;
  meadow(st, BLUE_SKY);
  const miniJar = (x: number, y: number, n: number, k: number) => {
    const o = st.g(x, y), g = st.el('g', { transform: `scale(${k})` }, o);
    box(st, -38, -40, 76, 88, '#d8f1fb', g, 16);
    box(st, -28, -48, 56, 9, '#d8423a', g, 4);
    for (let i = 0; i < n; i++) apple(st, (i % 5 - 2) * 13.5, 38 - Math.floor(i / 5) * 17, 7.5, g);
    return o;
  };
  const big = miniJar(200, 82, target, 1.45);
  big.dataset.role = 'jar';
  big.dataset.count = String(target);
  const ch = chooser(ctx), made = new Map<number, SVGElement>();
  options.forEach((v, i) => made.set(v, ch.add(String(v), pick => {
    const o = miniJar(116 + i * 106, 226, v, 0.95);
    o.dataset.role = 'game-pick';
    word(st, 0, 66, `about ${v}`, 15, o);
    return boxTap(st, o, 84, 100, `About ${v}`, pick);
  })));
  return {
    answer: () => (ch.get() === null ? null : Number(ch.get())),
    choose: v => made.get(v)?.dispatchEvent(new Event('click')),
  };
};

/** Grade 2: load the train with wagons of ten and loose apples. */
const trainGame: Maker = (st, _q, ctx) => {
  meadow(st, NIGHT);
  let tens = 0, ones = 0;
  const num = counter(st, 200, 28);
  for (const y of [112, 172]) st.el('path', { d: `M40 ${y + 24} H392`, stroke: '#9a6038', 'stroke-width': 5, 'stroke-linecap': 'round' });
  const e = cut(st, st.g(34, 112));
  box(st, -26, -26, 44, 40, '#d8423a', e, 8);
  box(st, -20, -44, 14, 20, INK, e, 3);
  for (const cx of [-14, 8]) st.el('circle', { cx, cy: 18, r: 8, fill: INK }, e);
  const train = st.el('g'), loose = st.el('g');
  const draw = () => {
    train.replaceChildren();
    loose.replaceChildren();
    for (let i = 0; i < tens; i++) {
      const o = st.g(96 + (i % 5) * 62, 112 + Math.floor(i / 5) * 60, train);
      o.dataset.role = 'wagon';
      box(st, -28, -24, 56, 38, '#ffd766', o, 6);
      for (let k = 0; k < 10; k++) apple(st, (k % 5 - 2) * 10, -13 + Math.floor(k / 5) * 13, 4.5, o);
      for (const cx of [-16, 16]) st.el('circle', { cx, cy: 18, r: 6, fill: INK }, o);
      boxTap(st, o, 60, 50, 'Uncouple a wagon of ten', () => { tens--; draw(); ctx.sfx.tick(); });
    }
    for (let k = 0; k < ones; k++) apple(st, 96 + k * 30, 218, 11, loose, k === ones - 1 ? 0 : undefined);
    if (ones) boxTap(st, st.g(216, 218, loose), 280, 30, 'Take one loose apple away', () => { ones--; draw(); ctx.sfx.tick(); });
    num.set(tens * 10 + ones);
  };
  const addTen = () => { if (tens * 10 + ones + 10 > 100) return; tens++; draw(); ctx.sfx.tick(); };
  const addOne = () => { if (ones >= 9 || tens * 10 + ones >= 100) return; ones++; draw(); ctx.sfx.tick(); };
  const w = st.g(150, 262), wb = cut(st, w, 'mi-bob');
  box(st, -30, -18, 60, 28, '#ffd766', wb, 6);
  for (const cx of [-16, 16]) st.el('circle', { cx, cy: 14, r: 6, fill: INK }, wb);
  word(st, 0, 3, '10', 17, wb);
  boxTap(st, w, 78, 48, 'Couple a wagon of ten', addTen);
  const a = st.g(292, 260);
  apple(st, 0, 2, 18, st.el('g', { class: 'mi-bob' }, a));
  boxTap(st, a, 60, 50, 'Add one loose apple', addOne);
  draw();
  const fill = (n: number) => {
    const t = Math.floor(n / 10);
    return [
      ...Array.from({ length: t }, (_, i) => () => { addTen(); return (i + 1) * 10; }),
      ...Array.from({ length: n - t * 10 }, (_, i) => () => { addOne(); return t * 10 + i + 1; }),
    ];
  };
  return { answer: () => tens * 10 + ones, choose: n => fill(n).forEach(f => f()), steps: fill };
};

/** Grade 2: fireflies flash, then the turtle hops to that number. */
const hopGame: Maker = (st, q, ctx, _pip, show) => {
  const { cells } = q as Q<'flash'>;
  meadow(st, NIGHT);
  const sky = st.el('g');
  for (const i of cells) firefly(st, 86 + (i % 5) * 62, 36 + Math.floor(i / 5) * 38, sky);
  const timer = show ? undefined : setTimeout(() => sky.replaceChildren(), still() ? 2500 : FLASH_MS);
  const ch = chooser(ctx), pads: SVGElement[] = [];
  let frog: Piece | undefined;
  for (let i = 0; i < 10; i++) {
    const x = 104 + (i % 5) * 62, y = 208 + Math.floor(i / 5) * 56;
    pads[i] = ch.add(String(i + 1), pick => {
      const o = st.g(x, y);
      o.dataset.role = 'game-pick';
      st.el('ellipse', { rx: 26, ry: 20, fill: '#8fce6a', stroke: INK, 'stroke-width': 2.5 }, o);
      word(st, 0, 7, i + 1, 20, o);
      return boxTap(st, o, 56, 46, String(i + 1), () => { pick(); if (frog) move(st, frog, x, y - 22, 380); });
    });
  }
  frog = st.g(40, 200);
  st.thing('🐢', 44, frog);
  frog.style.pointerEvents = 'none';
  return {
    answer: () => (ch.get() === null ? null : Number(ch.get())),
    choose: n => pads[n - 1]?.dispatchEvent(new Event('click')),
    stop: () => clearTimeout(timer),
  };
};

/** Grade 2: slide the pin along the tape to the nearest ten. */
const tapeGame: Maker = (st, q, ctx) => {
  const { target } = q as Q<'estimate'>;
  meadow(st, NIGHT);
  const j = jar(st, 220, 10, 100);
  j.set(target);
  unitKey(st, 10);
  box(st, 68, 240, 320, 44, '#ffd766');
  const X = (v: number) => 84 + v * 2.88;
  for (let v = 0; v <= 100; v += 10) {
    st.el('path', { d: `M${X(v)} 244 v10`, stroke: INK, 'stroke-width': 2.5 });
    word(st, X(v), 276, v, 13);
  }
  let val: number | null = null;
  const pin = st.g(X(0), 236), p = cut(st, pin);
  st.el('path', { d: 'M0 20 L-14 -4 Q-16 -18 0 -20 Q16 -18 14 -4Z', fill: '#e8413a', stroke: INK, 'stroke-width': 2.5 }, p);
  const set = (v: number) => {
    v = Math.max(0, Math.min(100, Math.round(v / 10) * 10));
    if (v === val) return;
    val = v;
    move(st, pin, X(v), 236, 150);
    ctx.sfx.tick();
  };
  pin.dataset.role = 'pin';
  slider(pin, 'Pointer on the tape. Arrow keys move it.', d => set((val ?? 0) + d * 10));
  dragOn(st, at => at.y > 215, at => set((at.x - 84) / 2.88));
  return { answer: () => val, choose: set };
};

/** Grade 3: drag (or tap) blocks onto the mat. */
const matGame: Maker = (st, _q, ctx) => {
  meadow(st, BLUE_SKY);
  const d = [0, 0, 0], num = counter(st, 200, 28), X = (i: number) => 90 + i * 110, cols: SVGElement[] = [];
  const total = () => d[0] * 100 + d[1] * 10 + d[2];
  const draw = (i: number) => {
    cols[i].replaceChildren();
    pile(st, i, d[i], 0, i === 1 ? -28 : -34, cols[i]);
    num.set(total());
  };
  PLACE_NAMES.forEach((name, i) => {
    const o = st.g(X(i), 140);
    box(st, -52, -78, 104, 158, '#fffdf7', o);
    word(st, 0, -60, name, 15, o);
    cols[i] = st.el('g', {}, o);
    boxTap(st, o, 104, 158, `Take one away from ${name}`, () => { if (d[i]) { d[i]--; draw(i); ctx.sfx.tick(); } });
  });
  const add = (i: number) => { if (d[i] >= 9) return; d[i]++; draw(i); ctx.sfx.tick(); };
  let held: { i: number; o: Piece; x: number; y: number } | null = null;
  [0, 1, 2].forEach(i => {
    const a = st.g(X(i), 262), b = cut(st, a, 'mi-bob');
    block(st, i, st.el('g', { transform: 'scale(1.25)' }, b));
    boxTap(st, a, 80, 62, `Add a block to ${PLACE_NAMES[i]}`, () => add(i)); // a tap (or Enter) adds one
    a.style.touchAction = 'none';
    a.addEventListener('pointerdown', ev => {
      const p = at(st, ev as PointerEvent);
      if (!p) return;
      held = { i, o: st.g(p.x, p.y), x: p.x, y: p.y };
      held.o.style.pointerEvents = 'none';
      block(st, i, held.o);
    });
  });
  st.svg.style.touchAction = 'none';
  st.svg.onpointermove = ev => { const p = at(st, ev); if (p && held) st.place(held.o, p.x, p.y); };
  st.svg.onpointerup = ev => {
    if (!held) return;
    const p = at(st, ev);
    held.o.remove();
    // A still finger is a tap, and the click handler above already counts it.
    if (p && p.y < 225 && Math.hypot(p.x - held.x, p.y - held.y) >= 8) add(held.i);
    held = null;
  };
  st.svg.onpointerleave = () => { held?.o.remove(); held = null; };
  return {
    answer: total,
    choose: n => [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10].forEach((v, i) => { d[i] = v; draw(i); }),
  };
};

/** Grade 3: stack small jars until the tower is as tall as the filling. */
const towerGame: Maker = (st, q, ctx) => {
  const { target } = q as Q<'estimate'>;
  meadow(st, PALE_GREEN);
  const j = jar(st, 140, 100, 1000);
  j.set(target);
  let k = 0;
  const num = counter(st, 300, 26), stack = st.el('g');
  const draw = () => {
    stack.replaceChildren();
    for (let i = 0; i < k; i++) {
      const o = st.g(300, 206 - i * 17, stack);
      o.dataset.role = 'small-jar';
      st.el('rect', { x: -34, y: -7, width: 68, height: 15, rx: 4, fill: i % 2 ? '#e8413a' : '#ff8a3c', stroke: INK, 'stroke-width': 1.5 }, o);
    }
    num.set(k * 100);
  };
  boxTap(st, st.g(300, 130), 84, 170, 'Take one small jar off the tower', () => { if (k) { k--; draw(); ctx.sfx.tick(); } });
  st.svg.append(stack);
  stack.style.pointerEvents = 'none';
  const add = st.g(300, 258), b = cut(st, add, 'mi-bob');
  box(st, -30, -14, 60, 28, '#d8f1fb', b, 7);
  word(st, 0, 6, '100', 16, b);
  boxTap(st, add, 84, 48, 'Stack one small jar of 100', () => { if (k < 10) { k++; draw(); ctx.sfx.tick(); } });
  draw();
  return { answer: () => (k ? k * 100 : null), choose: n => { k = n / 100; draw(); } };
};

export const estimateUnit = (q: Q<'estimate'>, stage: number) => q.unit ?? (stage === 3 ? 100 : stage === 2 ? 10 : 0);

function makerFor(q: Count20Question, stage: number): Maker {
  if (q.kind === 'build') return matGame;
  if (q.kind === 'make') return stage === 2 || q.target > 20 ? trainGame : treeGame;
  if (q.kind === 'flash') return stage === 1 ? copyGame : hopGame;
  const unit = estimateUnit(q, stage);
  return unit === 100 ? towerGame : unit === 10 ? tapeGame : sampleGame;
}

export function buildGame(el: HTMLElement, q: Count20Question, ctx: ToyContext, show = false) {
  const st = createStage(), pip = guide(st);
  const game = makerFor(q, ctx.stage)(st, q, ctx, pip, show);
  st.svg.append(pip); // Hoho stands in front of the scenery
  const root = h('div', { class: 'w-full min-w-0 max-w-[640px] mx-auto' }, st.root);
  el.append(root);
  return { game, st, pip, root, destroy: () => { game.stop?.(); st.destroy(); root.remove(); } };
}

export function gameChallenge(el: HTMLElement, q: Count20Question, ctx: ToyContext): ChallengeView<number> {
  let page = buildGame(el, q, ctx);
  const right = q.kind === 'estimate' ? q.answer : q.target;
  return {
    // Check calls this: the scene then shows how Hoho feels about it.
    getAnswer: () => {
      const a = page.game.answer();
      if (a === null) return -1;
      if (a === right) page.st.win(200, 120, page.pip); else sad(page.st, page.pip);
      return a;
    },
    // Building answers can be empty (zero apples is a real answer), so only choosing needs something done.
    ...(q.kind === 'flash' || q.kind === 'estimate' ? { hasAnswer: () => page.game.answer() !== null } : {}),
    reset: () => { page.destroy(); page = buildGame(el, q, ctx); },
    destroy: () => page.destroy(),
  };
}
