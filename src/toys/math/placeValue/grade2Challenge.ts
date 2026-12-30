// Grade 2 Challenge in mode main. The pictures in the scene are the buttons, and every drawing is
// made again from what the child did, so turning the device keeps the answer.
// The scene never gives the answer away: a wrong try only gets a puzzled Hoho and a shake.
import type { ToyContext } from '../../../core/types';
import type { BuildQuestion, PlaceValueQuestion, QuizQuestion } from '../../../packs/math/placeValue';
import type { PlaceValueAnswer } from './columns';
import type { PlayGame } from './grade1';
import { isQuiz } from './shared';
import { BLUE_SKY, NIGHT, bench, benchSize, field, house } from './grade2';
import { place } from '../count20/grade1';
import { box, boxTap, cut, word } from '../count20/scenes';
import { fitted, guide, type Page } from '../measureIt/grade1';
import type { Piece, Stage2D } from '../measureIt/stage';

const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;
export const shake = (st: Stage2D, e: Element) => st.play(e, [{ translate: '0 0' }, { translate: '-7px 0' }, { translate: '7px 0' }, { translate: '0 0' }], { duration: 320 });

/** What the three games share: the meadow, Hoho and their mood, and the redraw. */
export function scene(st: Stage2D, sky: string, draw: (p: Page) => void, wrong: () => void) {
  let mood: 'calm' | 'happy' | 'hmm' = 'calm';
  let repaint = () => {};
  let hoho: ReturnType<typeof guide>;
  let mid: [number, number] = [200, 100];
  return {
    start() {
      repaint = fitted(st, p => {
        field(st, p, sky);
        hoho = guide(st, p);
        hoho.mood(mood);
        mid = [p.W / 2, p.H * 0.35];
        draw(p);
      });
    },
    repaint: () => repaint(),
    /** The child did something new: Hoho calms down. */
    touched() { mood = 'calm'; repaint(); },
    react(ok: boolean) {
      mood = ok ? 'happy' : 'hmm';
      repaint();
      if (ok) st.win(mid[0], mid[1], hoho);
      else wrong();
    },
  };
}

/** Same number, fewer tens. */
function breakGame(st: Stage2D, q: BuildQuestion, ctx: ToyContext): PlayGame {
  const { target, tens = 0 } = q;
  const state = { t: Math.floor(target / 10), o: target % 10 };
  let fresh = false, layer: Element | undefined;
  const s = scene(st, BLUE_SKY, p => {
    const g = benchSize(p);
    place(st, p, g.w, g.h, () => {
      box(st, g.mid - 144, 4, 288, 44);
      word(st, g.mid, 33, `${target} with only ${plural(tens, 'ten')}`, 20);
      layer = bench(st, p, ctx, state, fresh, how => { fresh = how === 'break'; s.touched(); });
    });
    fresh = false;
  }, () => { if (layer) shake(st, layer); });
  return {
    start: s.start,
    react: s.react,
    answer: () => ({ ...state }),
    choose: a => { const x = a as PlaceValueAnswer; state.t = x.t ?? 0; state.o = x.o ?? 0; s.repaint(); },
  };
}

/** Which sign goes between the two kites? */
export function kiteGame(st: Stage2D, q: QuizQuestion, ctx: ToyContext): PlayGame {
  let pick: string | null = null, mark: Element | undefined;
  const s = scene(st, NIGHT, p => {
    const y = p.tall ? 262 : 204;
    place(st, p, 340, y + 40, () => {
      q.nums!.forEach((n, i) => {
        const o = st.g(70 + i * 200, 74), k = cut(st, o, 'mi-bob');
        st.el('path', { d: 'M0 -62 L52 0 L0 62 L-52 0Z', fill: i ? '#ff8a3c' : '#4fb3ea', stroke: '#3a2a24', 'stroke-width': 2.5 }, k);
        box(st, -30, -22, 60, 44, '#fffdf7', k);
        word(st, 0, 10, n, 28, k);
      });
      const slot = st.g(170, 74);
      box(st, -24, -28, 48, 56, '#fffdf7', slot);
      mark = word(st, 0, 11, pick ?? '?', 32, slot, '#d8423a').parentElement!;
      ['<', '=', '>'].forEach((sign, i) => {
        const o = st.g(74 + i * 96, y);
        st.el('ellipse', { rx: 40, ry: 32, fill: '#fffdf7', stroke: '#3a2a24', 'stroke-width': 2.5 }, o);
        word(st, 0, 12, sign, 36, o);
        boxTap(st, o, 82, 66, sign === '<' ? 'is smaller than' : sign === '>' ? 'is bigger than' : 'is equal to', () => { pick = sign; ctx.sfx.tick(); s.touched(); })
          .setAttribute('aria-pressed', String(pick === sign));
      });
    });
  }, () => { if (mark) shake(st, mark); });
  return {
    start: s.start,
    react: s.react,
    answer: () => pick,
    choose: a => { pick = String(a); s.repaint(); },
  };
}

/** Post the letter to the nearest ten. */
function postGame(st: Stage2D, q: QuizQuestion, ctx: ToyContext): PlayGame {
  const [n, ...values] = q.nums!;
  let pick: number | null = null, from: [number, number] | undefined, letterBody: Element | undefined;
  const X = (i: number) => 60 + i * 110;
  const s = scene(st, BLUE_SKY, p => {
    const home: [number, number] = [170, p.tall ? 250 : 210];
    const spot = (v: number): [number, number] => [X(values.indexOf(v)), 148];
    place(st, p, 340, home[1] + 30, () => {
      values.forEach((v, i) => boxTap(st, house(st, X(i), 64, v), 90, 112, `House ${v}`, () => {
        from = pick === null ? home : spot(pick);
        pick = v;
        ctx.sfx.tick();
        s.touched();
      }).setAttribute('aria-pressed', String(pick === v)));
      const end = pick === null ? home : spot(pick);
      const letter: Piece = st.g(...end), l = cut(st, letter, 'mi-bob');
      letterBody = l;
      box(st, -34, -22, 68, 44, '#fffdf7', l, 6);
      st.el('path', { d: 'M-34 -20 L0 4 L34 -20', fill: 'none', stroke: '#3a2a24', 'stroke-width': 1.5 }, l);
      word(st, 0, 17, n, 19, l);
      letter.style.pointerEvents = 'none';
      if (from) { st.place(letter, ...from); void st.go(letter, ...end, { ms: 450 }); }
    });
    from = undefined;
  }, () => { if (letterBody) shake(st, letterBody); });
  return {
    start: s.start,
    react: s.react,
    answer: () => (pick === null ? null : String(pick)),
    choose: a => { pick = Number(a); s.repaint(); },
  };
}

/** Grade 2 questions are only these three: the two quizzes (see the pack) and the fewer-tens build. */
export function grade2Game(st: Stage2D, q: PlaceValueQuestion, ctx: ToyContext): PlayGame {
  if (isQuiz(q)) return q.game === 'kite' ? kiteGame(st, q, ctx) : postGame(st, q, ctx);
  return breakGame(st, q, ctx);
}
