// Grade 2 Explore in mode main: the same ideas as before (crate, fireflies, tens jar), laid out to
// the shape of the screen. Every drawing is made again from what the child did, so turning keeps it.
import type { ToyContext } from '../../../core/types';
import { fitted, guide, park, type Page } from '../measureIt/grade1';
import type { Piece, Stage2D } from '../measureIt/stage';
import { place, playExplore, type PlayTopic } from './grade1';
import { apple, box, boxTap, counter, cut, firefly, jar, unitKey, word } from './scenes';
import { numberWords } from './shared';

const INK = '#3a2a24';
type Say = (text: string, spoken?: string) => void;
type Layout = [number, number, () => void];

/** Of a few arrangements of the same things, draws the one that comes out largest on this screen. */
export function fit(st: Stage2D, p: Page, ...layouts: Layout[]) {
  const size = ([lw, lh]: Layout) => Math.min((p.W - (p.tall ? 12 : 200)) / lw, (p.H - (p.tall ? 76 : 12)) / lh);
  return place(st, p, ...layouts.reduce((a, b) => (size(b) > size(a) ? b : a)));
}

/** The night station: a pale sky with a moon, a few stars and two hills. */
export function night(st: Stage2D, p: Page) {
  const { W, H, tall, ground } = p;
  st.el('rect', { ...p.all, fill: '#d9d3f2' });
  st.paper(st.el('path', { d: `M${W - 40} ${H * 0.05 + 6} a22 22 0 1 0 14 36 a18 18 0 0 1 -14 -36z`, fill: '#ffe7a0' }));
  for (const [x, y] of [[0.1, 0.08], [0.36, 0.04], [0.62, 0.11], [0.8, 0.22]]) st.el('circle', { cx: W * x, cy: H * y, r: 3, fill: '#fffdf7' });
  const hill = (y: number, h: number, fill: string) => st.el('path', { d: `M-400 ${y} ` + Array.from({ length: Math.ceil((W + 800) / 200) }, (_, i) => `q100 ${i % 2 ? -h : -h / 3} 200 0`).join(' ') + `V${H + 900}H-400Z`, fill, stroke: INK, 'stroke-width': 2 });
  hill(ground - (tall ? 90 : 55), 44, '#b5e39a');
  hill(ground - (tall ? 34 : 20), 30, '#8fd06e');
  st.el('rect', { x: -900, y: ground, width: W + 1800, height: H + 900, fill: '#86c763' });
  st.el('rect', { ...p.all, fill: '#fffaf0', opacity: 0.45 });
}

/** A crate of one hundred, filled with sacks of ten and single apples. */
function crateTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  let n = 0, drawn = 0;
  const repaint = fitted(st, p => {
    park(st, p);
    guide(st, p);
    const crate = (x: number, sackAt: [number, number], oneAt: [number, number], numX: number) => {
      counter(st, numX, 26).set(n);
      box(st, x, 50, 252, 214, '#e8c17e');
      for (let r = 0; r < 10; r++) st.el('rect', { x: x + 6, y: 54 + r * 21, width: 240, height: 19, rx: 8, fill: r % 2 ? '#fff6dd' : '#fffdf7' });
      for (let i = 0; i < n; i++) apple(st, x + 18 + (i % 10) * 24, 254 - Math.floor(i / 10) * 21, 8, st.svg, i >= drawn ? Math.min((i - drawn) * 35, 320) : undefined);
      boxTap(st, st.g(x + 126, 157), 252, 214, 'Take apples out of the crate', () => { if (n) set(n % 10 ? n - 1 : n - 10); });
      const sack = st.g(...sackAt), sb = cut(st, sack, 'mi-bob');
      st.el('path', { d: 'M-30 30 Q-40 -8 -14 -22 L-20 -34 H20 L14 -22 Q40 -8 30 30Z', fill: '#ecd49a', stroke: INK, 'stroke-width': 2.5 }, sb);
      word(st, 0, 16, '10', 22, sb);
      boxTap(st, sack, 80, 80, 'Add a sack of ten', () => {
        if (n + 10 > 100) return say('The crate only holds one hundred.');
        set(n + 10);
      });
      const one = st.g(...oneAt);
      apple(st, 0, 6, 22, st.el('g', { class: 'mi-bob' }, one));
      boxTap(st, one, 80, 76, 'Add one apple', () => {
        if (n >= 100) return say('The crate is full.');
        set(n + 1);
      });
    };
    fit(st, p,
      [360, 270, () => crate(4, [312, 100], [312, 200], 130)],
      [300, 376, () => crate(24, [86, 328], [214, 328], 150)]);
    drawn = n;
  });
  const set = (v: number) => {
    n = v;
    repaint();
    ctx.sfx.tick();
    if (n) say(`${n}: ${numberWords(n)}.`, `${numberWords(n)}.`);
  };
  say('Tap the sack for ten. Tap the apple for one.');
}

/** Fireflies into a ring make two groups. */
function flyTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  const n = 4 + Math.floor(Math.random() * 6);
  const spots = [...Array(12).keys()].sort(() => Math.random() - 0.5).slice(0, n);
  const inside: number[] = []; // spot numbers, in the order they flew in
  fitted(st, p => {
    night(st, p);
    guide(st, p);
    const group = (ringX: number, out: (i: number) => [number, number]) => {
      const ring = cut(st);
      st.el('ellipse', { cx: ringX, cy: 120, rx: 92, ry: 100, fill: '#fffdf7', 'fill-opacity': 0.6, stroke: INK, 'stroke-width': 3, 'stroke-dasharray': '8 8' }, ring);
      const flies = new Map<number, Piece>();
      const where = (i: number): [number, number] => {
        const k = inside.indexOf(i);
        return k < 0 ? out(i) : [ringX - 46 + (k % 3) * 46, 68 + Math.floor(k / 3) * 52];
      };
      for (const i of spots) {
        const o = firefly(st, ...where(i));
        flies.set(i, o);
        boxTap(st, o, 56, 50, 'Firefly', () => {
          const k = inside.indexOf(i);
          if (k < 0) inside.push(i); else inside.splice(k, 1);
          for (const [j, f] of flies) if (j === i || inside.includes(j)) void st.go(f, ...where(j), { ms: 450 });
          ctx.sfx.tick();
          say(`${inside.length} inside, ${n - inside.length} outside. ${inside.length} and ${n - inside.length} make ${n}.`);
        });
      }
    };
    fit(st, p,
      [420, 240, () => group(104, i => [248 + (i % 3) * 64, 30 + Math.floor(i / 3) * 60])],
      [280, 410, () => group(140, i => [44 + (i % 4) * 64, 262 + Math.floor(i / 4) * 60])]);
  });
  say('Tap fireflies into the ring. Make two groups.');
}

/** The jar grows one ten at a time. */
function bandTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  let n = 0;
  const repaint = fitted(st, p => {
    night(st, p);
    guide(st, p);
    fit(st, p, [280, 292, () => {
      const j = jar(st, 192, 10, 100);
      st.place(j.o, 192, 14);
      j.set(n);
      unitKey(st, 10, 52, 172);
      counter(st, 192, 264).set(n);
      boxTap(st, st.g(192, 148), 156, 180, 'Add a band of ten', () => {
        if (n >= 100) return say('The jar is full. 100.');
        n += 10;
        repaint();
        ctx.sfx.tick();
        say(`${n / 10} band${n === 10 ? '' : 's'}. ${n}.`);
      });
      boxTap(st, st.g(192, 32), 130, 44, 'Empty the jar', () => { n = 0; repaint(); say('Empty again.'); });
    }]);
  });
  say('Tap the jar. Count in tens.');
}

const TOPICS: PlayTopic[] = [['Tens and ones', crateTopic], ['Fireflies', flyTopic], ['Tens jar', bandTopic]];

export const grade2Explore = (ctx: ToyContext, speak: (text: string) => void) => playExplore(TOPICS, ctx, speak);
