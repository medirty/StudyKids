// Grade 3 Challenge in mode main: the block mat and the tower of small jars. The pictures are the
// buttons, and every drawing is made again from what the child did, so turning keeps the answer.
import type { ToyContext } from '../../../core/types';
import type { Count20Question } from '../../../packs/math/count20';
import type { Piece, Stage2D } from '../measureIt/stage';
import { scene, type PlayGame } from './grade1';
import { fit } from './grade2';
import { block, pile, PLACE_NAMES } from './grade3';
import { at, box, boxTap, counter, cut, jar, word } from './scenes';

const INK = '#3a2a24';
type Q<K extends Count20Question['kind']> = Extract<Count20Question, { kind: K }>;

/** Drag (or tap) blocks onto the mat. */
function matGame(st: Stage2D, ctx: ToyContext): PlayGame {
  const d = [0, 0, 0];
  let fresh: number | 'all' | undefined;
  let spot = { s: 1, ox: 0, oy: 0 }, srcY = 262;
  let held: { i: number; o: Piece; x: number; y: number } | null = null;
  const add = (i: number) => { if (d[i] >= 9) return; d[i]++; fresh = i; ctx.sfx.tick(); s.touched(); };
  const remove = (i: number) => { if (!d[i]) return; d[i]--; ctx.sfx.tick(); s.touched(); };
  /** The block that follows the finger, as large as the ones in the picture. */
  const ghost = (i: number, x: number, y: number) => {
    const o = st.g(x, y);
    o.style.pointerEvents = 'none';
    block(st, i, st.el('g', { transform: `scale(${spot.s * 1.25})` }, o));
    return o;
  };
  const mat = (num: [number, number], colY: number, sourceY: number) => {
    srcY = sourceY;
    counter(st, ...num).set(d[0] * 100 + d[1] * 10 + d[2]);
    PLACE_NAMES.forEach((name, i) => {
      const x = 55 + i * 110, o = st.g(x, colY);
      box(st, -52, -78, 104, 158, '#fffdf7', o);
      word(st, 0, -60, name, 15, o);
      pile(st, i, d[i], 0, i === 1 ? -28 : -34, st.el('g', {}, o), fresh === 'all' ? 0 : fresh === i ? d[i] - 1 : d[i]);
      boxTap(st, o, 104, 158, `Take one away from ${name}`, () => remove(i));
      const a = st.g(x, sourceY), b = cut(st, a, 'mi-bob');
      block(st, i, st.el('g', { transform: 'scale(1.25)' }, b));
      boxTap(st, a, 80, 62, `Add a block to ${name}`, () => add(i)); // a tap (or Enter) adds one
      a.style.touchAction = 'none';
      a.addEventListener('pointerdown', ev => {
        const p = at(st, ev as PointerEvent);
        if (p) held = { i, o: ghost(i, p.x, p.y), x: p.x, y: p.y };
      });
    });
  };
  const s = scene(st, p => {
    spot = fit(st, p,
      [330, 292, () => mat([165, 28], 140, 262)],
      [440, 240, () => mat([385, 40], 84, 206)]);
    fresh = undefined;
  });
  st.svg.style.touchAction = 'none';
  st.svg.onpointermove = ev => { const p = at(st, ev); if (p && held) st.place(held.o, p.x, p.y); };
  st.svg.onpointerup = ev => {
    if (!held) return;
    const p = at(st, ev), { i, o, x, y } = held;
    held = null;
    o.remove();
    // A still finger is a tap, and the click handler above already counts it.
    if (p && (p.y - spot.oy) / spot.s < srcY - 37 && Math.hypot(p.x - x, p.y - y) >= 8) add(i);
  };
  st.svg.onpointerleave = () => { held?.o.remove(); held = null; };
  return {
    start: s.start,
    react: s.react,
    answer: () => d[0] * 100 + d[1] * 10 + d[2],
    choose: n => { [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10].forEach((v, i) => { d[i] = v; }); fresh = 'all'; s.repaint(); },
  };
}

/** Stack small jars until the tower is as tall as the filling. */
function towerGame(st: Stage2D, q: Q<'estimate'>, ctx: ToyContext): PlayGame {
  let k = 0;
  const tower = (addAt: [number, number]) => {
    const j = jar(st, 86, 100, 1000);
    j.set(q.target);
    delete j.o.dataset.count; // the picture shows how full it is; the page does not say
    counter(st, 240, 26).set(k * 100);
    for (let i = 0; i < k; i++) {
      const o = st.g(240, 206 - i * 17);
      o.dataset.role = 'small-jar';
      st.el('rect', { x: -34, y: -7, width: 68, height: 15, rx: 4, fill: i % 2 ? '#e8413a' : '#ff8a3c', stroke: INK, 'stroke-width': 1.5 }, o);
    }
    boxTap(st, st.g(240, 134), 84, 162, 'Take one small jar off the tower', () => { if (k) { k--; ctx.sfx.tick(); s.touched(); } });
    const a = st.g(...addAt), b = cut(st, a, 'mi-bob');
    box(st, -30, -14, 60, 28, '#d8f1fb', b, 7);
    word(st, 0, 6, '100', 16, b);
    boxTap(st, a, 84, 48, 'Stack one small jar of 100', () => { if (k < 10) { k++; ctx.sfx.tick(); s.touched(); } });
  };
  const s = scene(st, p => {
    fit(st, p,
      [300, 284, () => tower([240, 256])],
      [390, 226, () => tower([340, 190])]);
  });
  return { start: s.start, react: s.react, answer: () => (k ? k * 100 : null), choose: n => { k = n / 100; s.repaint(); } };
}

/** Grade 3 builds numbers from blocks and stacks small jars (see the pack). */
export function grade3Game(st: Stage2D, q: Count20Question, ctx: ToyContext): PlayGame {
  return q.kind === 'estimate' ? towerGame(st, q, ctx) : matGame(st, ctx);
}
