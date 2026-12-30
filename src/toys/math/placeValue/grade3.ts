// Grade 3 Explore in mode main (the robot factory): the same ideas as before, laid out to the shape of
// the screen. Every drawing is made again from what the child did, so turning the device keeps it.
import type { ToyContext } from '../../../core/types';
import { numberToWords } from './words';
import { BLUE_SKY, NIGHT, field, grade2Explore } from './grade2';
import { place } from '../count20/grade1';
import { box, boxTap, counter, cut, word } from '../count20/scenes';
import { fitted, group, guide } from '../measureIt/grade1';
import type { Piece, Stage2D } from '../measureIt/stage';

const INK = '#3a2a24';
type Say = (text: string) => void;

const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;
const between = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));

export function plate(st: Stage2D, x: number, y: number, v: number, w = 62) {
  const o = st.g(x, y);
  const face = box(st, -w / 2, -34, w, 68, '#fffdf7', o);
  const t = word(st, 0, 15, v, 42, o, '#d8423a');
  return { o, t, face };
}
/** A ball sits between two hundreds and rolls down to the nearer side. */
export function hill(st: Stage2D, lo: number) {
  st.paper(st.el('path', { d: 'M60 236 Q205 20 350 236Z', fill: '#b9c7e0', stroke: INK, 'stroke-width': 2.5 }));
  for (const [x, v] of [[60, lo], [350, lo + 100]]) {
    st.el('path', { d: `M${x} 236 v-52`, stroke: INK, 'stroke-width': 3 });
    box(st, x - 30, 154, 60, 32);
    word(st, x, 177, v, 19);
  }
}
export const onHill = (p: number): [number, number] => {
  const u = 1 - p;
  return [u * u * 60 + 2 * u * p * 205 + p * p * 350, u * u * 236 + 2 * u * p * 20 + p * p * 236 - 20];
};
export function ball(st: Stage2D, n: number, parent: Element = st.svg, at = (n % 100) / 100) {
  const o = st.g(...onHill(at), parent), b = cut(st, o);
  st.el('circle', { r: 22, fill: '#ffd23f', stroke: INK, 'stroke-width': 2.5 }, b);
  word(st, 0, 6, n, 17, b);
  o.style.pointerEvents = 'none';
  return o;
}

/** Change a digit, the robot says the new name. */
function nameTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  const d = [between(1, 9), between(0, 9), between(0, 9)], places = ['hundreds', 'tens', 'ones'];
  const value = () => d[0] * 100 + d[1] * 10 + d[2];
  fitted(st, p => {
    field(st, p, NIGHT);
    guide(st, p);
    // An upright phone has the plates under the robot, a wide screen beside it.
    place(st, p, p.tall ? 260 : 460, p.tall ? 290 : 180, () => {
      const robot = st.g(p.tall ? -70 : -100, -6), body = cut(st, robot);
      box(st, 110, 40, 180, 128, '#b9c7e0', body, 22);
      for (const x of [160, 240]) {
        st.el('circle', { class: 'lids', cx: x, cy: 76, r: 15, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, body);
        st.el('circle', { cx: x, cy: 78, r: 7, fill: INK }, body);
      }
      st.el('path', { d: 'M200 40 V18', stroke: INK, 'stroke-width': 4 }, body);
      st.el('circle', { cx: 200, cy: 16, r: 8, fill: '#ff8a3c', stroke: INK, 'stroke-width': 2.5 }, body);
      const name = st.el('g', {}, robot);
      const show = () => {
        name.replaceChildren();
        numberToWords(value()).split(' and ').forEach((t, i) => word(st, 200, 122 + i * 22, (i ? 'and ' : '') + t, 17, name));
      };
      d.forEach((v, i) => {
        const tile = plate(st, (p.tall ? 50 : 242) + i * 80, p.tall ? 222 : 76, v, 70);
        word(st, 0, 56, places[i], 15, tile.o);
        boxTap(st, tile.o, 72, 72, `Change the ${places[i]}`, () => {
          d[i] = (d[i] + 1) % 10 || (i ? 0 : 1);
          tile.t.textContent = String(d[i]);
          st.play(tile.face, [{ scale: '1 0' }, { scale: '1 1' }], { duration: 220 });
          show();
          ctx.sfx.tick();
          say(numberToWords(value()));
        });
      });
      show();
    });
  });
  say('Tap a number plate. Hear the new name.');
}

/** Open a hundred into ten tens. */
function unpackTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  const hundreds = between(2, 4), t = between(1, 4);
  let open = 0, fresh = false;
  const repaint = fitted(st, p => {
    field(st, p, BLUE_SKY);
    guide(st, p);
    place(st, p, p.tall ? 240 : 300, p.tall ? 424 : 262, () => {
      counter(st, p.tall ? 120 : 150, 26).set(hundreds * 100 + t * 10);
      for (let i = 0; i < hundreds - open; i++) {
        const f = st.g(0, 0);
        if (p.tall) st.place(f, 72 + (i % 2) * 96, 104 + Math.floor(i / 2) * 92, 0, 1.35);
        else st.place(f, 45 + i * 70, 98);
        f.dataset.role = 'flat';
        st.el('rect', { x: -30, y: -30, width: 60, height: 60, rx: 4, fill: '#4fb3ea', stroke: INK, 'stroke-width': 1.8 }, f);
        for (let k = 1; k < 10; k++) st.el('path', { d: `M${-30 + k * 6} -30 V30 M-30 ${-30 + k * 6} H30`, stroke: '#fffdf7', 'stroke-width': 0.8 }, f);
        boxTap(st, f, 62, 62, 'Unpack a hundred', () => {
          open++;
          fresh = true;
          ctx.sfx.tick();
          say(`One hundred is ten tens. Now ${plural(hundreds - open, 'hundred')} and ${open * 10 + t} tens. Still ${hundreds * 100 + t * 10}.`);
          repaint();
        });
      }
      const tens = open * 10 + t, row = p.tall ? 15 : 22;
      for (let k = 0; k < tens; k++) {
        const r = st.g((p.tall ? 15 : 14) + (k % row) * (p.tall ? 15 : 13), (p.tall ? 272 : 174) + Math.floor(k / row) * 60);
        r.dataset.role = 'rod';
        const e = st.el('rect', { x: -5, y: -26, width: 10, height: 52, rx: 3, fill: '#62c24c', stroke: INK, 'stroke-width': 1.3 }, r);
        if (fresh && k >= tens - 10) st.play(e, [{ scale: '0' }, { scale: '1' }], { duration: 260, delay: (k - tens + 10) * 50, fill: 'backwards' });
      }
    });
    fresh = false;
  });
  say('Tap a blue hundred. Count the tens inside.');
}

/** Which way does the ball roll? */
function hillTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  const lo = between(1, 8) * 100;
  let rolled: number | null = null, turn = 0;
  fitted(st, p => {
    field(st, p, BLUE_SKY);
    guide(st, p);
    let at = rolled === null ? null : rolled >= 50 ? 1 : 0; // where a finished roll left the ball
    // An upright phone has the numbers in two rows, a wide screen in one.
    place(st, p, p.tall ? 350 : 400, p.tall ? 296 : 222, () => {
      const move = `translate(${p.tall ? -30 : -5} -82)`;
      group(st, move, () => hill(st, lo));
      const holder = st.el('g', { transform: move });
      if (rolled !== null) ball(st, lo + rolled, holder, at!);
      [12, 37, 50, 68, 91].forEach((k, i) => {
        const s = p.tall ? st.g(75 + (i % 3) * 100 + (i > 2 ? 50 : 0), 195 + Math.floor(i / 3) * 70) : st.g(48 + i * 76, 194);
        const w = p.tall ? 84 : 66, ht = p.tall ? 56 : 48;
        box(st, -w / 2, -ht / 2, w, ht, '#fffdf7', s, 8);
        word(st, 0, 8, lo + k, 23, s);
        boxTap(st, s, w, ht, `Roll ${lo + k}`, async () => {
          const run = ++turn;
          rolled = k;
          at = null;
          holder.replaceChildren();
          const b: Piece = ball(st, lo + k, holder);
          await st.wait(500);
          const to = k >= 50 ? 1 : 0;
          for (let step = 1; step <= 8 && st.alive() && run === turn; step++) {
            const q = k / 100 + (to - k / 100) * step / 8;
            await st.go(b, ...onHill(q), { ms: 70, ease: 'linear' });
          }
          if (!st.alive() || run !== turn) return;
          ctx.sfx.tick();
          say(k === 50 ? `${lo + k} is halfway. Halfway goes up to ${lo + 100}.` : `${lo + k} rolls to ${lo + to * 100}.`);
        });
      });
    });
  });
  say('Tap a number. Which way does the ball roll?');
}

const TOPICS = [['Number names', nameTopic], ['Unpack', unpackTopic], ['The hill', hillTopic]] as const;

export const grade3Explore = (ctx: ToyContext, speak: Say) => grade2Explore(ctx, speak, TOPICS);
