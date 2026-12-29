// Grade 2 Challenge in mode main. The pictures in the scene are the buttons, and every drawing is
// made again from what the child did, so turning the device keeps the answer.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { MirrorQuestion } from '../../../packs/math/mirrorMove';
import { sign } from '../measureIt/rest';
import type { Piece } from '../measureIt/stage';
import { scene as room } from '../patterns/grade1';
import { grade1Challenge, grade1Show, picker, type Scene } from './grade1';
import { disc, pond, sheet, wheel } from './grade2';
import { cellName, type Axis, type Cell } from './shared';

type ViewOf<T extends MirrorQuestion['view']['type']> = Extract<MirrorQuestion['view'], { type: T }>;

const SKY = '#c9ecf7', GREEN = '#dff3d8', INK = '#3a2a24';

/** Is the dashed line a line of symmetry? Yes and No hang in the picture. */
const lineScene: Scene = r => {
  const { st, p, q, game } = r;
  const view = q.view as ViewOf<'sym'>, axis = view.line!;
  const layer = room(st, p, GREEN, 500, 300);
  const paper = sheet(st, view.rows, p.tall ? 194 : 220, p.tall ? 170 : 135, p.tall ? 1.45 : 1.3, layer);
  paper.line(axis);
  if (game.solved) void paper.fold(axis, 1);
  const pick = picker(r);
  q.options.forEach((key, i) => {
    const o = sign(st, p.tall ? 110 + i * 168 : 475, p.tall ? 400 : 80 + i * 110, key, () => {}, 130) as Piece;
    layer.append(o);
    pick(o, key, key);
  });
  return async ok => { if (ok) await paper.fold(axis, 700); };
};

/** Which lines of symmetry: a switch at the end of each line. Both off means "None". */
const whichScene: Scene = ({ st, p, q, game, ctx }) => {
  const view = q.view as ViewOf<'sym'>;
  const [VERTICAL, HORIZONTAL, BOTH, NONE] = q.options;
  game.chosen ??= NONE;
  const layer = room(st, p, GREEN, 500, 300);
  const x = p.tall ? 170 : 270, y = p.tall ? 220 : 165;
  const paper = sheet(st, view.rows, x, y, p.tall ? 1.4 : 1.1, layer);
  const on: Record<Axis, boolean> = {
    vertical: game.chosen === BOTH || game.chosen === VERTICAL,
    horizontal: game.chosen === BOTH || game.chosen === HORIZONTAL,
  };
  (['vertical', 'horizontal'] as Axis[]).forEach(axis => {
    const v = axis === 'vertical', line = paper.line(axis);
    line.setAttribute('opacity', on[axis] ? '1' : '.25');
    const o = disc(st, v ? x : p.tall ? 348 : 432, v ? (p.tall ? 52 : 30) : y, 28, v ? '↕' : '↔', v ? 'Line up and down' : 'Line across', layer, () => {
      if (game.busy) return;
      on[axis] = !on[axis];
      game.chosen = on.vertical && on.horizontal ? BOTH : on.vertical ? VERTICAL : on.horizontal ? HORIZONTAL : NONE;
      o.setAttribute('aria-pressed', String(on[axis]));
      line.setAttribute('opacity', on[axis] ? '1' : '.25');
      ctx.sfx.tick();
    });
    o.setAttribute('aria-pressed', String(on[axis]));
    o.dataset.role = `switch-${axis}`;
  });
  return async ok => {
    if (!ok) return;
    for (const axis of ['vertical', 'horizontal'] as Axis[]) if (on[axis] && st.alive()) { paper.open(); await paper.fold(axis, 500); }
  };
};

/** How many times does the pinwheel look the same? Count with the − and + beside it. */
const spinScene: Scene = ({ st, p, q, game, ctx }) => {
  const view = q.view as ViewOf<'petals'>;
  const layer = room(st, p, SKY, 500, 300);
  const mill = wheel(st, view.n, false, p.tall ? { x: 194, y: 182, k: 1.3 } : { x: 210, y: 128, k: 1.15 },
    i => (p.tall ? [40 + i * 61, 26] : [40, 30 + i * 46]), layer);
  const [cx, cy] = p.tall ? [194, 416] : [480, 66];
  const card = st.g(cx, cy, layer);
  st.el('rect', { x: -38, y: -38, width: 76, height: 76, rx: 14, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, st.paper(st.el('g', {}, card)));
  const shown = st.el('text', { y: 14, 'font-size': 40, fill: INK, role: 'spin-count' }, card, game.chosen ?? '?');
  const set = (value: number) => {
    if (game.busy) return;
    game.chosen = String(Math.min(6, Math.max(1, value)));
    shown.textContent = game.chosen;
    ctx.sfx.tick();
  };
  disc(st, p.tall ? 80 : 432, p.tall ? 416 : 180, 34, '−', 'One less', layer, () => set(Number(game.chosen ?? 2) - 1)).dataset.role = 'spin-less';
  disc(st, p.tall ? 308 : 528, p.tall ? 416 : 180, 34, '+', 'One more', layer, () => set(Number(game.chosen ?? 0) + 1)).dataset.role = 'spin-more';
  mill.o.style.pointerEvents = 'none';
  return async ok => {
    if (ok) for (let i = 0; i < view.n && st.alive(); i++) await mill.step(160);
  };
};

/** Where is the frog seen in the mirror? Tap the water. */
const pondScene: Scene = ({ st, p, q, game, ctx }) => {
  const view = q.view as ViewOf<'mirror'>;
  const cellAt = (name: string): Cell => [Number(name.slice(1)) - 1, 'ABCDEF'.indexOf(name[0])];
  const layer = room(st, p, SKY, 500, 300);
  let mark: Piece | undefined;
  const put = () => { mark?.remove(); if (game.chosen) mark = water.frog(cellAt(game.chosen), true); };
  const water = pond(st, p, view.axis, layer, cell => {
    if (game.busy) return;
    game.chosen = cellName(cell);
    put();
    ctx.sfx.tick();
  });
  water.frog(view.dot);
  put();
  return async ok => {
    await water.stones(view.dot, false, 110);
    if (!ok) return;
    await water.stones(view.dot, true, 110);
    if (mark) mark.style.opacity = '1';
  };
};

const SCENES: Partial<Record<MirrorQuestion['kind'], Scene>> = {
  symLine: lineScene, symWhich: whichScene, turnRepeat: spinScene, reflectPoint: pondScene,
};

// The scene never gives the answer away: a wrong try only shows what the child's own choice does.
export const grade2Challenge = (el: HTMLElement, q: MirrorQuestion, ctx: ToyContext): ChallengeView<string | null> =>
  grade1Challenge(el, q, ctx, SCENES[q.kind]);

export const grade2Show = (el: HTMLElement, q: MirrorQuestion, ctx: ToyContext): View => grade1Show(el, q, ctx, SCENES[q.kind]);
