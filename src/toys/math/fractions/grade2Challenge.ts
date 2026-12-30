// Grade 2 Challenge in mode main. The pictures in the scene are the buttons, and every drawing is
// made again from what the child did, so turning the device keeps the answer.
import type { ChallengeView, ToyContext } from '../../../core/types';
import type { FractionQuestion, FractionResponse, QuizQuestion } from '../../../packs/math/fractions';
import { box, word } from '../count20/scenes';
import {
  choices, cutScene, type Drawn, feedScene, grade1Challenge, grade1Scene, howManyScene, nameScene,
  paintScene, type Round, sign, wall,
} from './grade1';
import { bar, marble, parts, pizza, stepper } from './scenes';
import { isQuiz } from './shared';

const RED = '#f0635a', PURPLE = '#6D5BD0';
const value = (t: string) => { const [n, d] = t.split('/').map(Number); return n / (d || 1); };

/** The answers as round paper signs in one row under the picture. */
function circles(r: Round, q: QuizQuestion, layer: Element): Drawn {
  const { st, p } = r;
  const spots = q.options.map((_, i) => [p.tall ? 50 + i * 96 : 150 + i * 100, p.tall ? 386 : 230]);
  const d = p.tall ? 84 : 76;
  return choices(r, q, layer, spots, d, d, (o, option) => {
    st.el('circle', { r: d / 2, fill: '#fffdf7', stroke: '#3a2a24', 'stroke-width': 2.5 }, o);
    word(st, 0, 11, option, 30, o);
  });
}
/** A quarter (or three) of a small number: give the panda its marbles. */
const boxFood = {
  make: (st: Round['st']) => marble(st, 0, 0, PURPLE, 15),
  holder: (st: Round['st'], x: number, y: number, rx: number) => {
    const o = st.g(x, y);
    box(st, -rx, -30, rx * 2, 64, '#cdeafb', o);
    return o;
  },
  pet: 'Panda', name: 'Marble', text: 'Fill the box',
};
/** Too many to move one by one: count the picture and pick a number. */
function pileScene(r: Round, q: QuizQuestion, n: number): Drawn {
  const { st, p } = r;
  const layer = wall(st, p, '#fdeccd');
  Array.from({ length: n }, (_, i) => {
    const o = marble(st, (p.tall ? 41 : 93) + (i % 10) * (p.tall ? 34 : 46), (p.tall ? 60 : 24) + Math.floor(i / 10) * (p.tall ? 56 : 44), PURPLE, p.tall ? 14 : 15);
    layer.append(o);
  });
  return circles(r, q, layer);
}
/** One red part of a long strip. */
function stripScene(r: Round, q: QuizQuestion, d: number, red: number): Drawn {
  const { st, p } = r;
  const layer = wall(st, p, '#fdeccd');
  const [x, y, w, ht] = p.tall ? [24, 130, 340, 120] : [50, 46, 500, 90];
  bar(st, x, y, w, d, ht, layer).els[red].paint(true, RED);
  return circles(r, q, layer);
}
/** Add quarters with plus until they make the sign. */
function quarterScene(r: Round, half: boolean): Drawn {
  const { st, p, state, ctx } = r;
  const layer = wall(st, p, '#fdeccd');
  sign(st, layer, p.tall ? 194 : 90, p.tall ? 36 : 110, half ? '1 half' : '1 whole', 140, 30);
  const food = st.el('g', {}, layer);
  const draw = () => {
    food.replaceChildren();
    pizza(st, p.tall ? 194 : 300, p.tall ? 214 : 108, p.tall ? 118 : 98, 4, [0, 1, 2, 3].map(i => state.on.has(i)), food);
  };
  draw();
  const keys = st.el('g', { transform: p.tall ? 'translate(194 402) scale(1.4)' : 'translate(505 130) scale(1.25)' }, layer);
  stepper(st, 0, 0, 'Quarter', d => {
    if (state.busy) return;
    if (d > 0 && state.on.size < 4) state.on.add(state.on.size);
    if (d < 0) state.on.delete(state.on.size - 1);
    ctx.sfx.tick();
    draw();
  }, p.tall ? 56 : 34, keys);
  return {
    answer: () => (state.on.size ? String(state.on.size) : null),
    solve: () => { state.on = new Set([...Array(half ? 2 : 4).keys()]); draw(); },
  };
}
/** Paint the bottom bar until it shows the same amount as the top one. */
export function equalScene(r: Round, q: QuizQuestion, shown: string): Drawn {
  const { st, p, state, ctx } = r;
  const layer = wall(st, p, '#e3f1da');
  const [a, b] = shown.split('/').map(Number);
  const d = Number(q.target.split('/')[1] ?? 1);
  const [x, w, ht, top, low] = p.tall ? [16, 284, 100, 70, 270] : [40, 440, 76, 26, 156];
  const lx = p.tall ? 346 : 540;
  bar(st, x, top, w, b, ht, layer).els.forEach((e, i) => e.paint(i < a));
  sign(st, layer, lx, top + ht / 2, shown, 74, 28);
  const own = bar(st, x, low, w, d, ht, layer);
  const label = word(st, lx, low + ht / 2 + 10, '', 30, layer);
  const paint = () => {
    own.els.forEach((e, i) => e.paint(state.on.has(i)));
    label.textContent = `${state.on.size}/${d}`;
  };
  parts(own.els, 'Square', i => {
    if (state.busy) return;
    if (!state.on.delete(i)) state.on.add(i);
    ctx.sfx.tick();
    paint();
  });
  paint();
  return {
    answer: () => { const n = state.on.size; return !n ? null : d === 1 ? String(n) : `${n}/${d}`; },
    solve: () => { state.on = new Set([...Array(value(q.target) * d).keys()]); paint(); },
  };
}
/** Biggest or smallest. The pizzas appear only once the answer is right. */
function rankScene(r: Round, q: QuizQuestion, shown: { pizzas: boolean }): Drawn {
  const { st, p } = r;
  const layer = wall(st, p, '#e3f1da');
  const xs = q.options.map((_, i) => (p.tall ? 70 + i * 124 : 150 + i * 150));
  const d = p.tall ? 108 : 100;
  const drawn = choices(r, q, layer, xs.map(x => [x, p.tall ? 130 : 66]), d, d, (o, option) => {
    st.el('circle', { r: d / 2, fill: '#fffdf7', stroke: '#3a2a24', 'stroke-width': 2.5 }, o);
    word(st, 0, 14, option, 40, o);
  });
  const reveal = () => {
    shown.pizzas = true;
    q.options.forEach((t, i) => pizza(st, xs[i], p.tall ? 320 : 200, p.tall ? 48 : 46, 4, [0, 1, 2, 3].map(j => j < value(t) * 4), layer));
  };
  if (shown.pizzas) reveal();
  return { ...drawn, reveal };
}

/** Picks the picture that fits the words of the question. `keep` survives a redraw. */
function draw(r: Round, q: FractionQuestion, keep: { red: number; pizzas: boolean }): Drawn {
  if (!isQuiz(q)) return paintScene(r, q.num, q.den);
  const text = q.prompt;
  let m: RegExpMatchArray | null;
  if (text.includes('Which cut did')) return cutScene(r, q);
  if ((m = text.match(/into (\d+) equal parts\. What do we call/))) return nameScene(r, q, Number(m[1]));
  if ((m = text.match(/into (\d+) equal parts\. What fraction/))) return stripScene(r, q, Number(m[1]), Math.floor(keep.red * Number(m[1])));
  if ((m = text.match(/^What is (half|a quarter|three quarters) of (\d+)\?/))) {
    const n = Number(m[2]);
    if (n > 20) return pileScene(r, q, n);
    return feedScene(r, n, Number(q.target), m[1] === 'half' ? undefined : boxFood);
  }
  if ((m = text.match(/^How many quarters make 1 (whole|half)/))) return quarterScene(r, m[1] === 'half');
  if ((m = text.match(/^How many (?:halves|quarters) are in (\d+)/))) return howManyScene(r, q, Number(m[1]), false);
  if (text.startsWith('Which is the')) return rankScene(r, q, keep);
  if ((m = text.match(/same as (\S+)\?/))) return equalScene(r, q, m[1]);
  throw new Error(`not a grade 2 question: ${text}`);
}

export function grade2Scene(el: HTMLElement, q: FractionQuestion, ctx: ToyContext, note?: HTMLElement) {
  const keep = { red: Math.random(), pizzas: false };
  return grade1Scene(el, q, ctx, note, r => draw(r, q, keep));
}

export const grade2Challenge = (el: HTMLElement, q: FractionQuestion, ctx: ToyContext): ChallengeView<FractionResponse> =>
  grade1Challenge(el, q, ctx, grade2Scene);
