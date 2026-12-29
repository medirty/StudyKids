// Grade 2 Challenge in mode main: the train, the lily pads and the tape. The pictures are the
// buttons, and every drawing is made again from what the child did, so turning keeps the answer.
import type { ToyContext } from '../../../core/types';
import type { Count20Question } from '../../../packs/math/count20';
import type { Piece, Stage2D } from '../measureIt/stage';
import { scene, type PlayGame } from './grade1';
import { fit, night } from './grade2';
import { apple, box, boxTap, counter, cut, dragOn, firefly, jar, slider, unitKey, word } from './scenes';

const INK = '#3a2a24';
const FLASH_MS = 1500;
const still = () => !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
type Q<K extends Count20Question['kind']> = Extract<Count20Question, { kind: K }>;

/** Load the train with wagons of ten and loose apples. */
function trainGame(st: Stage2D, ctx: ToyContext): PlayGame {
  let tens = 0, ones = 0, fresh = false;
  const change = () => { ctx.sfx.tick(); s.touched(); };
  const addTen = () => { if (tens * 10 + ones + 10 > 100) return; tens++; change(); };
  const addOne = () => { if (ones >= 9 || tens * 10 + ones >= 100) return; ones++; fresh = true; change(); };
  interface Spots {
    num: [number, number]; engine: [number, number]; rails: number[]; railEnd: number;
    wagon: (i: number) => [number, number]; loose: (k: number) => [number, number]; tray: [number, number, number, number];
    addTen: [number, number]; addOne: [number, number];
  }
  const train = (d: Spots) => {
    counter(st, ...d.num).set(tens * 10 + ones);
    for (const y of d.rails) st.el('path', { d: `M14 ${y + 24} H${d.railEnd}`, stroke: '#9a6038', 'stroke-width': 5, 'stroke-linecap': 'round' });
    const e = cut(st, st.g(...d.engine));
    box(st, -26, -26, 44, 40, '#d8423a', e, 8);
    box(st, -20, -44, 14, 20, INK, e, 3);
    for (const cx of [-14, 8]) st.el('circle', { cx, cy: 18, r: 8, fill: INK }, e);
    for (let i = 0; i < tens; i++) {
      const o = st.g(...d.wagon(i));
      o.dataset.role = 'wagon';
      box(st, -28, -24, 56, 38, '#ffd766', o, 6);
      for (let k = 0; k < 10; k++) apple(st, (k % 5 - 2) * 10, -13 + Math.floor(k / 5) * 13, 4.5, o);
      for (const cx of [-16, 16]) st.el('circle', { cx, cy: 18, r: 6, fill: INK }, o);
      boxTap(st, o, 60, 54, 'Uncouple a wagon of ten', () => { tens--; change(); });
    }
    for (let k = 0; k < ones; k++) apple(st, ...d.loose(k), 12, st.svg, fresh && k === ones - 1 ? 0 : undefined);
    if (ones) {
      const [x, y, w, h] = d.tray;
      boxTap(st, st.g(x, y), w, h, 'Take one loose apple away', () => { ones--; change(); });
    }
    const w = st.g(...d.addTen), wb = cut(st, w, 'mi-bob');
    box(st, -34, -20, 68, 32, '#ffd766', wb, 6);
    for (const cx of [-18, 18]) st.el('circle', { cx, cy: 15, r: 7, fill: INK }, wb);
    word(st, 0, 3, '10', 19, wb);
    boxTap(st, w, 84, 58, 'Couple a wagon of ten', addTen);
    const a = st.g(...d.addOne);
    apple(st, 0, 2, 21, st.el('g', { class: 'mi-bob' }, a));
    boxTap(st, a, 68, 58, 'Add one loose apple', addOne);
  };
  const s = scene(st, p => {
    fit(st, p,
      [440, 250, () => train({
        num: [200, 26], engine: [34, 100], rails: [100, 160], railEnd: 370,
        wagon: i => [96 + (i % 5) * 62, 100 + Math.floor(i / 5) * 60], loose: k => [60 + k * 34, 224], tray: [196, 224, 310, 40],
        addTen: [398, 88], addOne: [398, 176],
      })],
      [300, 400, () => train({
        num: [190, 30], engine: [48, 40], rails: [108, 168, 228], railEnd: 290,
        wagon: i => [42 + (i % 4) * 72, 108 + Math.floor(i / 4) * 60], loose: k => [54 + (k % 5) * 48, 274 + Math.floor(k / 5) * 32], tray: [150, 290, 250, 66],
        addTen: [86, 362], addOne: [214, 362],
      })]);
    fresh = false;
  }, night);
  const fill = (n: number) => {
    const t = Math.floor(n / 10);
    return [
      ...Array.from({ length: t }, (_, i) => () => { addTen(); return (i + 1) * 10; }),
      ...Array.from({ length: n - t * 10 }, (_, i) => () => { addOne(); return t * 10 + i + 1; }),
    ];
  };
  return { start: s.start, react: s.react, answer: () => tens * 10 + ones, choose: n => fill(n).forEach(f => f()), steps: fill };
}

/** Fireflies flash, then the turtle hops to that number. `show`: they stay. */
function hopGame(st: Stage2D, q: Q<'flash'>, ctx: ToyContext, show: boolean): PlayGame {
  let pick: number | null = null, peek = true;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let flies: SVGElement | undefined;
  const s = scene(st, p => {
    const pond = (lit: (i: number) => [number, number], pad: (i: number) => [number, number], start: [number, number]) => {
      flies = st.el('g');
      if (peek) for (const i of q.cells) firefly(st, ...lit(i), flies);
      const pads: SVGElement[] = [];
      let frog: Piece | undefined;
      const perch = (): [number, number] => {
        if (pick === null) return start;
        const [x, y] = pad(pick - 1);
        return [x, y - 22];
      };
      for (let i = 0; i < 10; i++) {
        const o = st.g(...pad(i));
        o.dataset.role = 'game-pick';
        st.el('ellipse', { rx: 26, ry: 20, fill: '#8fce6a', stroke: INK, 'stroke-width': 2.5 }, o);
        word(st, 0, 7, i + 1, 20, o);
        pads.push(boxTap(st, o, 56, 54, String(i + 1), () => {
          pick = i + 1;
          pads.forEach((e, j) => e.setAttribute('aria-pressed', String(j === i)));
          ctx.sfx.tick();
          s.calm();
          if (frog) void st.go(frog, ...perch(), { ms: 380 });
        }));
        o.setAttribute('aria-pressed', String(pick === i + 1));
      }
      frog = st.g(...perch());
      st.thing('🐢', 40, frog);
      frog.style.pointerEvents = 'none';
    };
    fit(st, p,
      [480, 210, () => pond(i => [24 + (i % 5) * 44, 40 + Math.floor(i / 5) * 42], i => [248 + (i % 5) * 58, 84 + Math.floor(i / 5) * 70], [222, 30])],
      [300, 310, () => pond(i => [46 + (i % 5) * 52, 24 + Math.floor(i / 5) * 40], i => [34 + (i % 5) * 58, 218 + Math.floor(i / 5) * 64], [34, 174])]);
  }, night);
  return {
    start() {
      s.start();
      if (!show) timer = setTimeout(() => { peek = false; flies?.replaceChildren(); }, still() ? 2500 : FLASH_MS);
    },
    react: s.react,
    answer: () => pick,
    choose: n => { pick = n; s.repaint(); },
    stop: () => clearTimeout(timer),
  };
}

/** Slide the pin along the tape to the nearest ten. */
function tapeGame(st: Stage2D, q: Q<'estimate'>, ctx: ToyContext): PlayGame {
  let val: number | null = null;
  let pin: Piece | undefined, at0 = { s: 1, ox: 0, oy: 0 };
  const X = (v: number) => 26 + v * 2.88;
  const set = (v: number) => {
    v = Math.max(0, Math.min(100, Math.round(v / 10) * 10));
    if (v === val) return;
    val = v;
    s.calm();
    if (pin) void st.go(pin, X(v), 254, { ms: 150 });
    ctx.sfx.tick();
  };
  const s = scene(st, p => {
    at0 = fit(st, p, [340, 306, () => {
      const j = jar(st, 200, 10, 100);
      j.set(q.target);
      delete j.o.dataset.count; // the picture shows how full it is; the page does not say
      unitKey(st, 10, 56, 158);
      box(st, 10, 258, 320, 44, '#ffd766');
      for (let v = 0; v <= 100; v += 10) {
        st.el('path', { d: `M${X(v)} 262 v10`, stroke: INK, 'stroke-width': 2.5 });
        word(st, X(v), 294, v, 13);
      }
      pin = st.g(X(val ?? 0), 254);
      const head = cut(st, pin);
      st.el('path', { d: 'M0 20 L-14 -4 Q-16 -18 0 -20 Q16 -18 14 -4Z', fill: '#e8413a', stroke: INK, 'stroke-width': 2.5 }, head);
      st.el('rect', { x: -24, y: -26, width: 48, height: 52, fill: 'transparent' }, pin);
      pin.dataset.role = 'pin';
      slider(pin, 'Pointer on the tape. Arrow keys move it.', d => set((val ?? 0) + d * 10));
    }]);
  }, night);
  /** Where the finger is, in the picture's own measure. */
  const local = (pt: { x: number; y: number }) => ({ x: (pt.x - at0.ox) / at0.s, y: (pt.y - at0.oy) / at0.s });
  dragOn(st, pt => local(pt).y > 232, pt => set((local(pt).x - 26) / 2.88));
  return { start: s.start, react: s.react, answer: () => val, choose: v => { val = v; s.repaint(); } };
}

/** Grade 2 questions are of these three kinds (see the pack). */
export function grade2Game(st: Stage2D, q: Count20Question, ctx: ToyContext, show: boolean): PlayGame {
  if (q.kind === 'flash') return hopGame(st, q, ctx, show);
  if (q.kind === 'estimate') return tapeGame(st, q, ctx);
  return trainGame(st, ctx);
}
