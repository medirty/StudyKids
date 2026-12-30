// Grade 3 Challenge in mode main. The pictures in the scene are the buttons, and every drawing is
// made again from what the child did, so turning the device keeps the answer.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { ChanceQuestion, ChanceView } from '../../../packs/math/chanceSpinner';
import { tap } from '../measureIt/rest';
import type { Piece } from '../measureIt/stage';
import { BLUE_SKY, PALE_GREEN } from '../mirrorMove/page';
import { field, sheet } from './grade2';
import { grade2Challenge, grade2Show, one, type Round, type Scene, type Scenes } from './grade2Challenge';
import { INK, LADDER, ball, cut, die, jar, ladder, mark, rnd, wheel, word } from './scenes';
import { CHANCE_WORDS, COLOUR_HEX, SPIN_COLOURS, chanceWord, type SpinColour } from './shared';

type ViewOf<T extends ChanceView['type']> = Extract<ChanceView, { type: T }>;
const click = (e: Element) => e.dispatchEvent(new Event('click'));

/** A wheel or a die beside the ladder; the rungs are the answers. */
function rungScene(r: Round): Scene {
  const { st, p, q, state } = r;
  const layer = field(st, p, BLUE_SKY);
  let spin: (() => void) | undefined;
  if (q.view.type === 'spinner') {
    const w = p.tall ? wheel(st, 108, 170, 96, q.view.sectors, layer) : wheel(st, 140, 122, 102, q.view.sectors, layer);
    spin = () => void w.spin();
  } else die(st, p.tall ? 108 : 140, p.tall ? 190 : 130, (state.face ??= 1 + rnd(6)), p.tall ? 1.8 : 1.9, layer);
  const rungs = st.el('g', { transform: p.tall ? 'translate(305 0) scale(1.45)' : 'translate(390 -24) scale(1.1)' }, layer);
  ladder(st, rungs);
  const scene = one(r, key => {
    const o = st.g(0, LADDER[CHANCE_WORDS.find(w => w === key)!], rungs);
    st.el('rect', { class: 'mi-ring', x: -60, y: -24, width: 120, height: 48, rx: 16 }, o);
    st.el('rect', { x: -60, y: -34, width: 120, height: 68, fill: 'transparent' }, o);
    o.dataset.label = key;
    return o;
  });
  return { ...scene, onRight: spin };
}

/** The spins lying on a sheet, to count, then one jar for each colour. */
function leastScene(r: Round): Scene {
  const { st, p, q } = r;
  const layer = field(st, p, BLUE_SKY);
  if (p.tall) sheet(st, layer, 8, 6, 372, 250);
  else sheet(st, layer, 4, 10, 272, 250);
  (q.view as ViewOf<'spins'>).results.forEach((c, i) => {
    const n = (i * 7) % 16, col = n % 4, line = Math.floor(n / 4);
    ball(st, p.tall ? 59 + col * 90 : 40 + col * 66, p.tall ? 38 + line * 62 : 45 + line * 60, c, 24, layer, i * 60);
  });
  return one(r, (key, i) => {
    const o = jar(st, key as SpinColour, 0, layer);
    o.dataset.label = `${key} jar`;
    st.place(o, p.tall ? 64 + i * 130 : 320 + i * 77, p.tall ? 384 : 190, 0, p.tall ? 1.45 : 0.95);
    o.prepend(st.el('rect', { class: 'mi-ring', x: -40, y: -82, width: 80, height: 106, rx: 16 }, o));
    st.el('rect', { x: -38, y: -80, width: 76, height: 104, fill: 'transparent' }, o);
    return o;
  });
}

/** The tally cards, and the numbers to choose from. */
function totalScene(r: Round): Scene {
  const { st, p, q } = r;
  const layer = field(st, p, PALE_GREEN);
  (q.view as ViewOf<'tally'>).counts.forEach(({ colour, n }, i) => {
    const x = p.tall ? 68 + i * 126 : 56 + i * 104;
    sheet(st, layer, x - 48, p.tall ? 40 : 30, 96, 200);
    const y = p.tall ? 0 : -10;
    ball(st, x, y + 80, colour, 24, layer, i * 100);
    word(st, x, y + 170, n, 56, layer);
    word(st, x, y + 214, 'times', 18, layer);
  });
  return one(r, (v, i) => {
    const o = st.g(p.tall ? 50 + i * 96 : 370 + (i % 2) * 100, p.tall ? 330 : 82 + Math.floor(i / 2) * 110, layer);
    st.el('circle', { class: 'mi-ring', r: 45 }, o);
    const b = cut(st, o);
    st.el('circle', { r: 40, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, b);
    word(st, 0, 12, v, 34, b);
    st.el('circle', { r: 45, fill: 'transparent' }, o);
    o.dataset.label = v;
    return o;
  });
}

/** Pick a paint pot, then tap the parts of the wheel. */
function makeScene({ st, p, q, state, ctx }: Round): Scene {
  const { colour, start } = q.view as ViewOf<'make'>;
  const layer = field(st, p, PALE_GREEN);
  const w = p.tall ? wheel(st, 194, 140, 120, state.parts ?? start, layer) : wheel(st, 260, 122, 104, state.parts ?? start, layer);
  const brush = () => state.brush ?? colour;
  const pots: Piece[] = SPIN_COLOURS.map((c, i) => {
    const o = p.tall ? st.g(50 + i * 96, 364, layer) : st.g(i < 2 ? 80 : 440, i % 2 ? 188 : 70, layer);
    st.el('circle', { class: 'mi-ring', r: 40, cy: 2 }, o);
    const b = cut(st, st.el('g', { transform: 'scale(1.2)' }, o));
    st.el('path', { d: 'M-22 -16 H22 L18 24 H-18Z', fill: '#c9d3da', stroke: INK, 'stroke-width': 2.5 }, b);
    st.el('ellipse', { cy: -16, rx: 22, ry: 8, fill: COLOUR_HEX[c], stroke: INK, 'stroke-width': 2.5 }, b);
    mark(st, c, b, 1, 0, 6);
    st.el('circle', { r: 42, fill: 'transparent' }, o);
    tap(o, `${c} paint`, () => {
      if (state.busy) return;
      state.brush = c;
      pots.forEach(x => x.setAttribute('aria-pressed', String(x === o)));
      ctx.sfx.tick();
    });
    o.setAttribute('aria-pressed', String(c === brush()));
    return o;
  });
  w.els.forEach((e, i) => {
    tap(e.p, `Paint part ${i + 1}`, () => {
      if (state.busy) return;
      w.paint(i, brush());
      state.parts = [...w.parts];
      ctx.sfx.tick();
    });
    e.p.setAttribute('data-role', 'game-add');
  });
  return {
    answer: () => state.parts?.join(' ') ?? null,
    solve: () => q.target.split(' ').forEach((c, i) => { click(pots[SPIN_COLOURS.indexOf(c as SpinColour)]); click(w.els[i].p); }),
    picked: () => [],
    onRight: () => void w.spin(),
  };
}

const SCENES: Scenes = { chance: rungScene, die: rungScene, make: makeScene, least: leastScene, total: totalScene };

/** Same rule as the pack's check: a painted wheel is right when it behaves as asked. */
const isRight = (q: ChanceQuestion, a: string) =>
  (q.view.type === 'make' ? chanceWord(a.split(' ') as SpinColour[], q.view.colour) === q.view.want : a === q.target);

export const grade3Challenge = (el: HTMLElement, q: ChanceQuestion, ctx: ToyContext): ChallengeView<string | null> =>
  grade2Challenge(el, q, ctx, SCENES, a => isRight(q, a));

export const grade3Show = (el: HTMLElement, q: ChanceQuestion, ctx: ToyContext): View => grade2Show(el, q, ctx, SCENES);
