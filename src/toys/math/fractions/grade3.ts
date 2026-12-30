// Grade 3 Explore in mode main: parts of wholes and of groups, laid out to the shape of the screen.
// Every drawing is made again from what the child did, so turning the device keeps it.
import type { ToyContext, View } from '../../../core/types';
import { word } from '../count20/scenes';
import { tap } from '../measureIt/rest';
import { hop, playExplore, type Topic, wall } from './grade1';
import { bar, marble, parts, pet, pizza, stepper } from './scenes';
import { fractionWords } from './words';

const RED = '#f0635a', DARK = '#8a3d2a', ORANGE = '#f6a24e', GREY = '#c9d3da';
export const PETS = ['Dog', 'Cat', 'Turtle', 'Panda', 'Elephant'];
const pickOne = (a: number[]) => a[Math.floor(Math.random() * a.length)];

/** Half of a small pizza laid on half of a big one. */
const sizes: Topic<{ on: boolean }> = {
  name: 'Big, small', start: () => ({ on: false }), hello: () => 'Tap the small pizza. Put it on the big one.',
  draw({ st, p, say, ctx }, s) {
    const layer = wall(st, p, '#e3f1da');
    const [bx, by, br, sx, sy, sr] = p.tall ? [194, 138, 118, 194, 354, 70] : [185, 122, 108, 450, 135, 64];
    pizza(st, bx, by, br, 2, [1], layer);
    word(st, p.tall ? 344 : bx, p.tall ? 34 : 262, 'big 1/2', 22, layer);
    word(st, p.tall ? 332 : sx, p.tall ? 362 : 236, 'small 1/2', 22, layer);
    const small = pizza(st, s.on ? bx : sx, s.on ? by : sy, sr, 2, [1], layer);
    st.el('circle', { r: sr + 6, fill: 'transparent' }, small.o);
    tap(small.o, 'Move the small half', async () => {
      s.on = !s.on;
      ctx.sfx.tick();
      await st.go(small.o, s.on ? bx : sx, s.on ? by : sy, { ms: 800 });
      if (!st.alive()) return;
      say(s.on ? 'Both are one half. But half of the big pizza is more.' : 'A half of a small pizza is smaller.');
    });
  },
};

/** Paint some marbles of a group red. */
const group: Topic<{ d: number; on: Set<number> }> = {
  name: 'Group', start: () => ({ d: pickOne([4, 5]), on: new Set<number>() }), hello: () => 'Tap marbles to paint them red.',
  draw({ st, p, say, ctx }, s) {
    const layer = wall(st, p, '#fdeccd');
    const tallSpots = s.d === 4 ? [[114, 110], [274, 110], [114, 260], [274, 260]] : [[66, 110], [194, 110], [322, 110], [130, 250], [258, 250]];
    const caption = word(st, p.tall ? 194 : 300, p.tall ? 400 : 236, `${s.on.size}/${s.d}`, 56, layer);
    const r = p.tall ? 52 : 46;
    Array.from({ length: s.d }, (_, i) => {
      const [x, y] = p.tall ? tallSpots[i] : [300 + (i - (s.d - 1) / 2) * 112, 112];
      const o = marble(st, x, y, s.on.has(i) ? RED : GREY, r);
      layer.append(o);
      st.el('circle', { r: r + 6, fill: 'transparent' }, o);
      tap(o, `Marble ${i + 1}`, () => {
        if (!s.on.delete(i)) s.on.add(i);
        o.ball.setAttribute('fill', s.on.has(i) ? RED : GREY);
        hop(st, o.firstElementChild!);
        ctx.sfx.tick();
        caption.textContent = `${s.on.size}/${s.d}`;
        say(s.on.size ? `${s.on.size} of the ${s.d} marbles are red: ${fractionWords(s.on.size, s.d)}.` : 'No red marbles.');
      });
    });
  },
};

/** Two colours on one bar: the bottom number stays. */
const add: Topic<{ colour: number[] }> = {
  name: 'Add', start: () => ({ colour: Array(pickOne([5, 8])).fill(0) }), hello: () => 'Tap once for dark, twice for orange. Watch the sum.',
  draw({ st, p, say, ctx }, s) {
    const layer = wall(st, p, '#e3f1da');
    const d = s.colour.length;
    const [x, y, w, ht] = p.tall ? [10, 120, 368, 180] : [20, 46, 560, 140];
    const { els } = bar(st, x, y, w, d, ht, layer);
    const caption = word(st, p.tall ? 194 : 300, p.tall ? 390 : 250, '', 36, layer);
    const paint = () => {
      els.forEach((e, i) => e.paint(s.colour[i], s.colour[i] === 2 ? ORANGE : DARK));
      const a = s.colour.filter(v => v === 1).length, b = s.colour.filter(v => v === 2).length;
      caption.textContent = a || b ? `${a}/${d} + ${b}/${d} = ${a + b}/${d}` : '';
      return [a, b];
    };
    parts(els, 'Square', i => {
      s.colour[i] = (s.colour[i] + 1) % 3;
      ctx.sfx.tick();
      const [a, b] = paint();
      say(a || b ? `${a} plus ${b} is ${fractionWords(a + b, d)}. The bottom number stays ${d}.` : 'Tap the squares.');
    });
    paint();
  },
};

/** One pizza, more friends: smaller parts. */
const friends: Topic<{ d: number }> = {
  name: 'Share', start: () => ({ d: 2 }), hello: () => 'Add friends with plus. Watch each part.',
  draw({ st, p, say, ctx }, s) {
    const layer = wall(st, p, '#fdeccd');
    const food = st.el('g', {}, layer);
    const draw = () => {
      food.replaceChildren();
      pizza(st, p.tall ? 194 : 150, p.tall ? 136 : 130, p.tall ? 122 : 114, s.d, [1], food);
      const gap = p.tall ? 76 : 66;
      Array.from({ length: s.d }, (_, i) => pet(st, PETS[i], (p.tall ? 194 : 440) + (i - (s.d - 1) / 2) * gap, p.tall ? 404 : 188, p.tall ? 0.32 : 0.3, food));
      word(st, p.tall ? 194 : 440, p.tall ? 454 : 250, `1 ÷ ${s.d} = 1/${s.d}`, 30, food);
    };
    const keys = st.el('g', { transform: p.tall ? 'translate(194 306) scale(1.15)' : 'translate(440 56) scale(1.25)' }, layer);
    stepper(st, 0, 0, 'Friends', x => {
      s.d = Math.max(2, Math.min(5, s.d + x));
      ctx.sfx.tick();
      draw();
      say(`One pizza shared by ${s.d}. Each friend gets ${fractionWords(1, s.d)}.`);
    }, 66, keys);
    draw();
  },
};

export const grade3Explore = (el: HTMLElement, ctx: ToyContext): View =>
  playExplore(el, ctx, [sizes, group, add, friends] as unknown as Topic<object>[]);
