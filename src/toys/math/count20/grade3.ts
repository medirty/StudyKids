// Grade 3 Explore in mode main: tap a digit for its blocks, and fill the big jar. Laid out to the
// shape of the screen; every drawing is made again from what the child did, so turning keeps it.
import type { ToyContext } from '../../../core/types';
import { fitted, guide, park } from '../measureIt/grade1';
import type { Stage2D } from '../measureIt/stage';
import { playExplore, type PlayTopic } from './grade1';
import { fit } from './grade2';
import { box, boxTap, counter, cut, dragOn, jar, slider, unitKey, word } from './scenes';

const INK = '#3a2a24';
type Say = (text: string, spoken?: string) => void;
export const PLACE_NAMES = ['hundreds', 'tens', 'ones'];
const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;

/** 0 = a hundred square, 1 = a ten rod, 2 = a one cube. */
export function block(st: Stage2D, kind: number, parent: Element) {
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
/** Blocks from number `from` on pop up; the ones before are already there. */
export function pile(st: Stage2D, kind: number, n: number, x: number, y: number, parent: Element, from = 0) {
  for (let k = 0; k < n; k++) {
    const [a, b] = slot(kind, k), o = st.g(x + a, y + b, parent);
    o.dataset.role = 'block';
    const e = block(st, kind, o);
    if (k >= from) st.play(e, [{ scale: '0' }, { scale: '1' }], { duration: 300, delay: (k - from) * 60, fill: 'backwards', easing: 'cubic-bezier(.3,1.7,.5,1)' });
  }
}

let placeTurn = 0;
/** Tap a digit and its blocks pop up. */
function digitTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  let d: number[] = [], fresh: number | undefined;
  const open = new Set<number>();
  const deal = () => {
    const one = () => 1 + Math.floor(Math.random() * 9);
    d = [one(), placeTurn++ % 3 === 2 ? 0 : one(), one()]; // every third number has no tens
    open.clear();
  };
  deal();
  const intro = () => say(`This is ${d[0] * 100 + d[1] * 10 + d[2]}. Tap each digit.`);
  const repaint = fitted(st, p => {
    park(st, p);
    guide(st, p);
    const digits = (xs: number[], die: [number, number]) => {
      d.forEach((v, i) => {
        const x = xs[i], card = st.g(x, 40);
        box(st, -40, -34, 80, 68, '#fffdf7', card);
        word(st, 0, 14, v, 42, card, '#d8423a');
        boxTap(st, card, 80, 68, `Digit ${v}, ${PLACE_NAMES[i]}`, () => {
          if (open.has(i)) return;
          open.add(i);
          fresh = i;
          repaint();
          ctx.sfx.tick();
          say(v ? `${v} ${PLACE_NAMES[i]} is ${v * [100, 10, 1][i]}.` : `0 ${PLACE_NAMES[i]}. There are no ${PLACE_NAMES[i]}.`);
        });
        if (!open.has(i)) return;
        const out = st.g(x, -6);
        box(st, -52, 92, 104, 176, '#fffdf7', out);
        word(st, 0, 116, PLACE_NAMES[i], 15, out);
        pile(st, i, v, 0, i === 1 ? 150 : 144, out, i === fresh ? 0 : v);
        word(st, 0, 258, `= ${v * [100, 10, 1][i]}`, 20, out);
      });
      const o = st.g(...die), b = cut(st, o, 'mi-bob');
      box(st, -20, -20, 40, 40, '#f58b84', b, 9);
      for (const x of [-8, 8]) for (const y of [-8, 8]) st.el('circle', { cx: x, cy: y, r: 3.5, fill: INK }, b);
      boxTap(st, o, 52, 52, 'A new number', () => { deal(); repaint(); intro(); });
    };
    fit(st, p,
      [400, 272, () => digits([56, 166, 276], [366, 40])],
      [330, 340, () => digits([55, 165, 275], [165, 304])]);
    fresh = undefined;
  });
  intro();
}

/** Drag the jar to fill it and see how many jars of 100 that is. */
function pourTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  let v = 0, last = '', at = { s: 1, ox: 0, oy: 0 };
  let show: (v: number) => void = () => {};
  const to = (next: number) => {
    next = Math.max(0, Math.min(1000, Math.round(next / 10) * 10));
    if (next === v) return;
    v = next;
    show(v);
    ctx.sfx.tick();
    const k = Math.round(v / 100);
    const t = k ? `About ${plural(k, 'small jar')} of 100. So about ${k * 100}.` : 'Less than one small jar.';
    if (t !== last) say(last = t);
  };
  fitted(st, p => {
    park(st, p);
    guide(st, p);
    at = fit(st, p, [300, 272, () => {
      const j = jar(st, 200, 100, 1000);
      st.place(j.o, 200, -10);
      unitKey(st, 100, 56, 148);
      const num = counter(st, 200, 244);
      show = n => { j.set(n); num.set(Math.round(n / 100) * 100); };
      show(v);
      slider(j.o, 'The jar. Drag up to fill it. Arrow keys work too.', d => to(v + d * 100));
    }]);
  });
  /** Where the finger is, in the picture's own measure. */
  const local = (pt: { x: number; y: number }) => ({ x: (pt.x - at.ox) / at.s, y: (pt.y - at.oy) / at.s });
  dragOn(st, pt => { const { x, y } = local(pt); return x > 120 && x < 280 && y < 220; }, pt => to((204 - local(pt).y) / 170 * 1000));
  say('Drag the jar to fill it. Each band is 100.');
}

const TOPICS: PlayTopic[] = [['Read a number', digitTopic], ['Fill the jar', pourTopic]];

export const grade3Explore = (ctx: ToyContext, speak: (text: string) => void) => playExplore(TOPICS, ctx, speak);
