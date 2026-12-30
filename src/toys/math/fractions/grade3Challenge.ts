// Grade 3 Challenge in mode main. The pictures in the scene are the buttons, and every drawing is
// made again from what the child did, so turning the device keeps the answer.
import type { ChallengeView, ToyContext } from '../../../core/types';
import type { FractionQuestion, FractionResponse, QuizQuestion } from '../../../packs/math/fractions';
import { box, word } from '../count20/scenes';
import { choices, type Drawn, grade1Challenge, grade1Scene, paintScene, type Round, sign, wall } from './grade1';
import { PETS } from './grade3';
import { equalScene } from './grade2Challenge';
import { bar, marble, parts, pet, pizza, stepper } from './scenes';
import { isQuiz } from './shared';

const INK = '#3a2a24', RED = '#f0635a', GREY = '#c9d3da', PURPLE = '#6D5BD0';
const COLOURS: Record<string, string> = { red: RED, blue: '#5aaef0', green: '#62c24c', yellow: '#ffcf3f' };
/** What survives a redraw, besides the chosen card and the coloured parts. */
interface Keep { flip: boolean; spots?: number[]; top: number; bottom: number; cuts: number; shown: boolean }

/** The answers as round paper signs in one row. */
function circles(r: Round, q: QuizQuestion, layer: Element, y: number, d = 84, size = 30): Drawn {
  const { st, p } = r;
  const n = q.options.length, gap = p.tall ? (d > 90 ? 128 : 96) : 130;
  const spots = q.options.map((_, i) => [(p.tall ? 194 : 300) + (i - (n - 1) / 2) * gap, y]);
  return choices(r, q, layer, spots, d, d, (o, option) => {
    st.el('circle', { r: d / 2, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, o);
    word(st, 0, size / 3, option, size, o);
  });
}
/** Too many to move one by one: count the picture and pick a number. */
function pileScene(r: Round, q: QuizQuestion, n: number): Drawn {
  const { st, p } = r;
  const layer = wall(st, p, '#fdeccd');
  const per = !p.tall && n > 40 ? 20 : 10, rows = Math.ceil(n / per);
  const dx = p.tall ? 37 : per === 20 ? 29 : 52, dy = Math.min(40, (p.tall ? 330 : 180) / rows);
  Array.from({ length: n }, (_, i) => layer.append(marble(st,
    (p.tall ? 194 : 300) + (i % per - (Math.min(n, per) - 1) / 2) * dx, 22 + Math.floor(i / per) * dy, PURPLE, Math.min(p.tall || per === 10 ? 16 : 12, dy * 0.42))));
  return circles(r, q, layer, p.tall ? 410 : 236);
}
/** Biggest or smallest. The bars appear only once the answer is right. */
function rankScene(r: Round, q: QuizQuestion, keep: Keep): Drawn {
  const { st, p } = r;
  const layer = wall(st, p, '#e3f1da');
  const drawn = circles(r, q, layer, p.tall ? 80 : 54, p.tall ? 112 : 96, 36);
  const reveal = () => {
    keep.shown = true;
    q.options.forEach((t, i) => {
      const [a, b] = t.split('/').map(Number);
      const [x, y, w, ht] = p.tall ? [86, 190 + i * 76, 286, 54] : [130, 122 + i * 50, 420, 36];
      bar(st, x, y, w, b || 1, ht, layer).els.forEach((e, j) => e.paint(j < a));
      word(st, x - 44, y + ht / 2 + 9, t, 26, layer);
    });
  };
  if (keep.shown) reveal();
  return { ...drawn, reveal };
}
/** Add or take away: paint the answer on the bar. */
function sumScene(r: Round, q: QuizQuestion, a: string, op: string, b: string): Drawn {
  const { st, p, state, ctx } = r;
  const layer = wall(st, p, '#e3f1da');
  const mid = p.tall ? 194 : 300, top = p.tall ? 56 : 36, d = Number(a.split('/')[1]);
  sign(st, layer, mid - 110, top, a, 100, 36);
  word(st, mid, top + 13, op, 40, layer);
  sign(st, layer, mid + 110, top, b, 100, 36);
  word(st, mid, p.tall ? 122 : 92, 'Paint the answer.', 20, layer);
  const [x, y, w, ht] = p.tall ? [12, 152, 364, 150] : [30, 108, 540, 94];
  const { els } = bar(st, x, y, w, d, ht, layer);
  const label = word(st, mid, p.tall ? 366 : 250, '', 36, layer);
  const paint = () => {
    els.forEach((e, i) => e.paint(state.on.has(i)));
    label.textContent = `${state.on.size}/${d}`;
  };
  parts(els, 'Square', i => {
    if (state.busy) return;
    if (!state.on.delete(i)) state.on.add(i);
    ctx.sfx.tick();
    paint();
  });
  paint();
  return {
    answer: () => (state.on.size ? `${state.on.size}/${d}` : null),
    solve: () => { state.on = new Set([...Array(Number(q.target.split('/')[0])).keys()]); paint(); },
  };
}
/** Who eats more: two halves of different pizzas, or the same. */
function bigScene(r: Round, q: QuizQuestion, [big, small]: string[], keep: Keep): Drawn {
  const { st, p } = r; // the question always gives the big one to the first name
  const layer = wall(st, p, '#e3f1da');
  const places = p.tall ? [[108, 150], [288, 150]] : [[110, 116], [308, 116]];
  if (keep.flip) places.reverse();
  const same = q.options.find(o => o !== big && o !== small)!;
  const spots = q.options.map(o => o === same
    ? (p.tall ? [194, 372, 240, 64] : [498, 116, 174, 64])
    : [...places[o === big ? 0 : 1], 176, 230]);
  word(st, p.tall ? 194 : 300, p.tall ? 454 : 258, 'Each one eats the red half.', 20, layer);
  return choices(r, q, layer, spots, 176, 230, (o, option) => {
    if (option === same) {
      box(st, -spots[q.options.indexOf(same)][2] / 2, -32, spots[q.options.indexOf(same)][2], 64, '#fffdf7', o);
      word(st, 0, 7, option, 18, o);
      return;
    }
    pizza(st, 0, -22, option === big ? 78 : 48, 2, [1], o);
    word(st, 0, 96, option, 28, o);
  });
}
/** A group of marbles: build the fraction with minus and plus. */
function setScene(r: Round, q: QuizQuestion, d: number, n: number, colour: string, keep: Keep): Drawn {
  const { st, p, state, ctx } = r;
  const layer = wall(st, p, '#fdeccd');
  keep.spots ??= [...Array(d).keys()].map(i => [Math.random(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  keep.spots.forEach((spot, i) => {
    const row = Math.floor(spot / 5), inRow = Math.min(5, d - row * 5);
    layer.append(marble(st, (p.tall ? 194 : 172) + (spot % 5 - (inRow - 1) / 2) * (p.tall ? 72 : 60),
      (p.tall ? 44 : d > 5 ? 74 : 112) + row * (p.tall ? 70 : 76), i < n ? COLOURS[colour] : GREY, p.tall ? 30 : 26));
  });
  const x = p.tall ? 194 : 460, up = p.tall ? 222 : 62, down = p.tall ? 358 : 188;
  const topText = word(st, x, up + 16, '', 46, layer), bottomText = word(st, x, down + 16, '', 46, layer);
  box(st, x - 60, (up + down) / 2 - 4, 120, 8, INK, layer, 4);
  word(st, p.tall ? 194 : 300, p.tall ? 440 : 258, 'Make the fraction with minus and plus.', 19, layer);
  const show = () => { topText.textContent = String(keep.top); bottomText.textContent = String(keep.bottom); };
  ([[up, 'Top number', 'top', 0], [down, 'Bottom number', 'bottom', 2]] as const).forEach(([y, label, key, min]) => {
    const keys = st.el('g', { transform: `translate(${x} ${y}) scale(1.3)` }, layer);
    stepper(st, 0, 0, label, v => {
      if (state.busy) return;
      keep[key] = Math.max(min, Math.min(10, keep[key] + v));
      ctx.sfx.tick();
      show();
    }, 66, keys);
  });
  show();
  return {
    answer: () => (keep.top ? `${keep.top}/${keep.bottom}` : null),
    solve: () => { [keep.top, keep.bottom] = q.target.split('/').map(Number); show(); },
  };
}
/** Share between friends: cut the pizza, colour one share. */
function cutShareScene(r: Round, d: number, keep: Keep): Drawn {
  const { st, p, state, ctx } = r;
  const layer = wall(st, p, '#e3f1da');
  Array.from({ length: d }, (_, i) => {
    const gap = p.tall ? Math.min(62, 340 / d) : 58, inRow = p.tall ? d : Math.min(5, d - Math.floor(i / 5) * 5);
    pet(st, PETS[i % PETS.length], (p.tall ? 194 : 440) + ((p.tall ? i : i % 5) - (inRow - 1) / 2) * gap,
      p.tall ? 76 : 62 + Math.floor(i / 5) * 62, p.tall ? 0.2 : 0.22, layer);
  });
  const food = st.el('g', {}, layer);
  const draw = () => {
    food.replaceChildren();
    const { els } = pizza(st, p.tall ? 194 : 160, p.tall ? 232 : 130, p.tall ? 128 : 116, keep.cuts, Array.from({ length: keep.cuts }, (_, i) => state.on.has(i)), food);
    parts(els, 'Slice', i => {
      if (state.busy) return;
      const on = !state.on.delete(i);
      if (on) state.on.add(i);
      els[i].paint(on);
      ctx.sfx.tick();
    });
  };
  draw();
  const keys = st.el('g', { transform: p.tall ? 'translate(194 406) scale(1.2)' : 'translate(440 188) scale(1.3)' }, layer);
  stepper(st, 0, 0, 'Parts', v => {
    if (state.busy) return;
    keep.cuts = Math.max(2, Math.min(10, keep.cuts + v));
    state.on.clear();
    ctx.sfx.tick();
    draw();
  }, 60, keys);
  word(st, p.tall ? 194 : 300, p.tall ? 458 : 258, 'Cut with plus, then colour one share.', 19, layer);
  return {
    answer: () => (state.on.size ? `${state.on.size}/${keep.cuts}` : null),
    solve: () => { keep.cuts = d; state.on = new Set([0]); draw(); },
  };
}

/** Picks the picture that fits the words of the question. */
function draw(r: Round, q: FractionQuestion, keep: Keep): Drawn {
  if (!isQuiz(q)) return paintScene(r, q.num, q.den);
  const text = q.prompt;
  let m: RegExpMatchArray | null;
  if ((m = text.match(/^What is 1\/\d+ of (\d+)\?/))) return pileScene(r, q, Number(m[1]));
  if (text.startsWith('Which is the')) return rankScene(r, q, keep);
  if ((m = text.match(/same as (\S+)\?/))) return equalScene(r, q, m[1]);
  if ((m = text.match(/^What is (\S+) ([+−]) (\S+)\?/))) return sumScene(r, q, m[1], m[2], m[3]);
  if ((m = text.match(/^(\w+) eats half of a big .*?\. (\w+) eats/))) return bigScene(r, q, [m[1], m[2]], keep);
  if ((m = text.match(/^A bag has (\d+) \w+\. (\d+) of them (?:is|are) (\w+)/))) return setScene(r, q, Number(m[1]), Number(m[2]), m[3], keep);
  if ((m = text.match(/between (\d+) friends/))) return cutShareScene(r, Number(m[1]), keep);
  const { st, p } = r;
  return circles(r, q, wall(st, p, '#fdeccd'), p.tall ? 230 : 135);
}

export function grade3Scene(el: HTMLElement, q: FractionQuestion, ctx: ToyContext, note?: HTMLElement) {
  const keep: Keep = { flip: Math.random() < 0.5, top: 0, bottom: 2, cuts: 2, shown: false };
  return grade1Scene(el, q, ctx, note, r => draw(r, q, keep));
}

export const grade3Challenge = (el: HTMLElement, q: FractionQuestion, ctx: ToyContext): ChallengeView<FractionResponse> =>
  grade1Challenge(el, q, ctx, grade3Scene);
