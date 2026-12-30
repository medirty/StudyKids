// Grade 3 Challenge in mode main. The kite game is the grade 2 one (same picture, bigger numbers).
import type { ToyContext } from '../../../core/types';
import type { BuildQuestion, PlaceValueQuestion, QuizQuestion } from '../../../packs/math/placeValue';
import type { PlaceValueAnswer } from './columns';
import type { PlayGame } from './grade1';
import { isQuiz } from './shared';
import { numberToWords } from './words';
import { BLUE_SKY, NIGHT } from './grade2';
import { kiteGame, scene, shake } from './grade2Challenge';
import { ball, hill, onHill, plate } from './grade3';
import { place } from '../count20/grade1';
import { box, boxTap, cut, word } from '../count20/scenes';
import { group } from '../measureIt/grade1';
import type { Piece, Stage2D } from '../measureIt/stage';

const INK = '#3a2a24';
const mix = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);

/** Build the number on the board from plates. */
function plateGame(st: Stage2D, q: BuildQuestion, ctx: ToyContext): PlayGame {
  const { target } = q;
  const digits = String(target).split('').map(Number);
  const spare = mix([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter(v => !digits.includes(v))).slice(0, 2);
  const values = mix([...digits, ...spare]);
  let line: number[] = [], before: number[] | undefined;
  let plates: Piece[] = [];
  const s = scene(st, NIGHT, p => {
    // An upright phone has the plates in two rows, a wide screen in one.
    place(st, p, p.tall ? 300 : 320, p.tall ? 364 : 232, () => {
      const mid = p.tall ? 150 : 160;
      box(st, mid - 148, 4, 296, 66);
      const parts = numberToWords(target).split(' and ');
      parts.forEach((t, i) => word(st, mid, (parts.length > 1 ? 30 : 42) + i * 26, (i ? 'and ' : '') + t, 19));
      const slot = (j: number): [number, number] => [mid + (j - 1) * 72, 126];
      for (const j of [0, 1, 2]) box(st, slot(j)[0] - 30, 87, 60, 78, '#e8c17e');
      const home = (i: number): [number, number] => p.tall ? [60 + (i % 3) * 90 + (i > 2 ? 45 : 0), 230 + Math.floor(i / 3) * 90] : [36 + i * 62, 196];
      const spot = (i: number, on: number[]) => (on.includes(i) ? slot(on.indexOf(i)) : home(i));
      const w = p.tall ? 70 : 52;
      plates = values.map((v, i) => boxTap(st, plate(st, ...spot(i, line), v, w).o, w + 4, 72, `Plate ${v}`, () => {
        const k = line.indexOf(i);
        if (k < 0 && line.length >= 3) return;
        before = [...line];
        if (k >= 0) line.splice(k, 1); else line.push(i);
        ctx.sfx.tick();
        s.touched();
      }));
      if (before) plates.forEach((o, i) => { st.place(o, ...spot(i, before!)); void st.go(o, ...spot(i, line), { ms: 450 }); });
    });
    before = undefined;
  }, () => { for (const i of line) shake(st, plates[i]); });
  return {
    start: s.start,
    react: s.react,
    answer: () => {
      if (line.length < 3) return null;
      const [h, t, o] = line.map(i => values[i]);
      return { h, t, o };
    },
    choose: a => {
      const x = a as PlaceValueAnswer;
      line = [];
      for (const v of [x.h, x.t, x.o]) line.push(values.findIndex((d, i) => d === v && !line.includes(i)));
      s.repaint();
    },
  };
}

/** Pop the digit worth that much. */
function worthGame(st: Stage2D, q: QuizQuestion, ctx: ToyContext): PlayGame {
  const d = q.nums!;
  const value = Number(q.target) * [100, 10, 1][d.indexOf(Number(q.target))];
  let pick: number | null = null, balloons: Piece[] = [];
  const s = scene(st, BLUE_SKY, p => {
    place(st, p, 300, 250, () => {
      box(st, 40, 4, 220, 44);
      word(st, 150, 34, `worth ${value}`, 22);
      // Always in one row: where a digit stands is what it is worth.
      balloons = d.map((v, i) => {
        const o = st.g(52 + i * 98, 118), k = cut(st, o, 'mi-bob');
        st.el('path', { d: 'M0 46 q-8 26 6 52', fill: 'none', stroke: INK, 'stroke-width': 2 }, k);
        st.el('ellipse', { rx: 42, ry: 50, fill: ['#ff9a9a', '#a8dc82', '#c2cde2'][i], stroke: INK, 'stroke-width': 2.5 }, k);
        word(st, 0, 16, v, 46, k);
        const t = boxTap(st, o, 86, 104, `Digit ${v}`, () => { pick = v; ctx.sfx.tick(); s.touched(); });
        t.setAttribute('aria-pressed', String(pick === v));
        return t;
      });
    });
  }, () => { if (pick !== null) shake(st, balloons[d.indexOf(pick)]); });
  return {
    start: s.start,
    react: s.react,
    answer: () => (pick === null ? null : String(pick)),
    choose: a => { pick = Number(a); s.repaint(); },
  };
}

/** Send the ball to the nearer flag. */
function rollGame(st: Stage2D, q: QuizQuestion, ctx: ToyContext): PlayGame {
  const [n] = q.nums!, lo = Math.floor(n / 100) * 100;
  let pick: number | null = null, from: number | undefined, marble: Piece | undefined;
  const where = () => (pick === null ? (n % 100) / 100 : pick > lo ? 0.72 : 0.28);
  const s = scene(st, NIGHT, p => {
    place(st, p, 370, 190, () => {
      const move = 'translate(-20 -80)';
      group(st, move, () => hill(st, lo));
      const layer = st.el('g', { transform: move });
      [0, 1].forEach(i => {
        const v = lo + i * 100;
        const flag = boxTap(st, st.g(i ? 350 : 60, 208, layer), 74, 116, `Roll to ${v}`, () => {
          from = where();
          pick = v;
          ctx.sfx.tick();
          s.touched();
        });
        flag.setAttribute('aria-pressed', String(pick === v));
      });
      marble = ball(st, n, layer, where());
      if (from !== undefined) { st.place(marble, ...onHill(from)); void st.go(marble, ...onHill(where()), { ms: 250 }); }
    });
    from = undefined;
  }, () => { if (marble) shake(st, marble.firstElementChild!); });
  return {
    start: s.start,
    react: s.react,
    answer: () => (pick === null ? null : String(pick)),
    choose: a => { pick = Number(a); s.repaint(); },
  };
}

/** Grade 3 questions are only these four: the three quizzes (see the pack) and the plates build. */
export function grade3Game(st: Stage2D, q: PlaceValueQuestion, ctx: ToyContext): PlayGame {
  if (!isQuiz(q)) return plateGame(st, q, ctx);
  return q.game === 'kite' ? kiteGame(st, q, ctx) : q.game === 'worth' ? worthGame(st, q, ctx) : rollGame(st, q, ctx);
}
