// Grade 3 Challenge in mode main: paint the other half, find the mirror. The pictures are the
// buttons, and every drawing is made again from what the child did, so turning keeps the answer.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { MirrorQuestion } from '../../../packs/math/mirrorMove';
import { tap } from '../measureIt/rest';
import type { Stage2D } from '../measureIt/stage';
import { grade1Challenge, grade1Show, type Scene } from './grade1';
import { ALL, C, GX, GY, INK, MID, across, board, brush, lineAt, names, paint, swing } from './grade3';
import { BLUE_SKY, PALE_GREEN } from './page';
import { GRID, cellName, lineName, type Cell, type MirrorLine } from './shared';

type ViewOf<T extends MirrorQuestion['view']['type']> = Extract<MirrorQuestion['view'], { type: T }>;

const fade = async (st: Stage2D, layer: SVGElement) => {
  st.play(layer, [{ opacity: 1 }, { opacity: 0 }], { duration: 500, fill: 'forwards' });
  await st.wait(500);
  layer.remove();
};

/** Paint the other half, so both sides of the red line match. */
const halfScene: Scene = ({ st, p, q, game, ctx }) => {
  const view = q.view as ViewOf<'half'>;
  const line: MirrorLine = { axis: view.axis, at: MID };
  const { layer } = board(st, p, PALE_GREEN);
  for (const cell of view.cells) paint(st, layer, cell);
  const free = ALL.filter(cell => across(cell, view.axis) >= MID);
  const painted = new Set(game.chosen?.split(' ') ?? []);
  const mine = (): Cell[] => free.filter(cell => painted.has(cellName(cell)));
  brush(st, ctx, layer, free, painted, '#7cc4e4', () => game.busy, () => { game.chosen = names(mine()) || null; });
  lineAt(st, layer, line);
  return async ok => {
    if (ok) return void (await swing(st, layer, view.cells, line, 700));
    await fade(st, await swing(st, layer, mine(), line, 700));
  };
};

/** Where is the line of symmetry? Tap its mirror. */
const findScene: Scene = ({ st, p, q, game, ctx }) => {
  const view = q.view as ViewOf<'lines'>;
  const { layer } = board(st, p, BLUE_SKY, [90, -8, 310, 300]);
  for (const cell of view.cells) paint(st, layer, cell);
  const drawn = view.lines.map(line => lineAt(st, layer, line));
  const mark = () => drawn.forEach((l, i) => l.setAttribute('opacity', lineName(view.lines[i]) === game.chosen ? '1' : '.35'));
  const mirrors = view.lines.map(line => {
    const o = line.axis === 'vertical' ? st.g(GX + line.at * C, GY - 16, layer) : st.g(GX + GRID * C + 26, GY + line.at * C, layer);
    st.el('circle', { class: 'mi-ring', r: 19 }, o);
    const face = st.paper(st.el('g', {}, o));
    st.el('circle', { r: 13, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, face);
    st.el('text', { y: 6, 'font-size': 17 }, face, '🪞');
    st.el('circle', { r: 21, fill: 'transparent' }, o);
    o.dataset.line = lineName(line);
    o.setAttribute('aria-pressed', String(game.chosen === lineName(line)));
    return tap(o, `Mirror on ${lineName(line)}`, () => {
      if (game.busy) return;
      game.chosen = lineName(line);
      mirrors.forEach(m => m.setAttribute('aria-pressed', String(m === o)));
      mark();
      ctx.sfx.tick();
    });
  });
  mark();
  return async ok => {
    const picked = view.lines.find(line => lineName(line) === game.chosen);
    if (!picked) return;
    const fold = await swing(st, layer, view.cells, picked, 700);
    if (st.alive() && !ok) await fade(st, fold);
  };
};

const sceneFor = (q: MirrorQuestion) => (q.kind === 'paintHalf' ? halfScene : findScene);

// A wrong try never shows the answer: only what the child's own choice does.
export const grade3Challenge = (el: HTMLElement, q: MirrorQuestion, ctx: ToyContext): ChallengeView<string | null> =>
  grade1Challenge(el, q, ctx, sceneFor(q));

export const grade3Show = (el: HTMLElement, q: MirrorQuestion, ctx: ToyContext): View => grade1Show(el, q, ctx, sceneFor(q));
