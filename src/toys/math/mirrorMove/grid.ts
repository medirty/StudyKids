// Grade 3 games on a squared page: ink blot, mirror stick, paint the other half, find the mirror
// (approved mockup phase2-mirror-grade3.html).
import type { ToyContext } from '../../../core/types';
import type { MirrorQuestion } from '../../../packs/math/mirrorMove';
import { tap } from '../measureIt/rest';
import type { Stage2D } from '../measureIt/stage';
import { BLUE_SKY, PALE_GREEN, guide, meadow, sad, type Hoho } from './page';
import { GRID, cellName, flipCell, lineName, symShape, type Axis, type Cell, type MirrorLine } from './shared';

const INK = '#3a2a24', C = 42, GX = 100, GY = 30, MID = GRID / 2;
const CENTRE: [number, number] = [GX + MID * C, GY + MID * C];
const ALL: Cell[] = Array.from({ length: GRID * GRID }, (_, i): Cell => [Math.floor(i / GRID), i % GRID]);
/** The row or column number of a square, whichever a line of this axis cuts across. */
const across = ([r, c]: Cell, axis: Axis) => (axis === 'vertical' ? c : r);
const names = (cells: Cell[]) => cells.map(cellName).sort().join(' ');
type Say = (text: string) => void;

function pop(st: Stage2D, e: SVGElement) {
  e.style.transformBox = 'fill-box';
  e.style.transformOrigin = 'center';
  st.play(e, [{ scale: '0' }, { scale: '1.15' }, { scale: '1' }], { duration: 300 });
}
function paint(st: Stage2D, [r, c]: Cell, fill = '#ff8a3c', parent: Element = st.svg) {
  const o = st.el('rect', { x: GX + c * C + 3, y: GY + r * C + 3, width: C - 6, height: C - 6, rx: 9, fill, stroke: INK, 'stroke-width': 2.5 }, parent);
  o.style.pointerEvents = 'none';
  return o;
}
/** A see-through square the child can tap. */
function square(st: Stage2D, cell: Cell, onTap: () => void) {
  const [r, c] = cell;
  const o = st.el('rect', { x: GX + c * C + 1, y: GY + r * C + 1, width: C - 2, height: C - 2, rx: 8, fill: 'transparent' });
  o.dataset.cell = cellName(cell);
  return tap(o, `Square ${cellName(cell)}`, onTap);
}
/** Squares that paint and unpaint when tapped. */
function brush(st: Stage2D, ctx: ToyContext, cells: Cell[], fill: string, locked: () => boolean) {
  const painted = new Map<string, { cell: Cell; dot: SVGElement }>();
  const layer = st.g();
  for (const cell of cells) {
    const key = cellName(cell);
    const o = square(st, cell, () => {
      if (locked()) return;
      const old = painted.get(key);
      if (old) { old.dot.remove(); painted.delete(key); }
      else { const dot = paint(st, cell, fill, layer); pop(st, dot); painted.set(key, { cell, dot }); }
      o.setAttribute('aria-pressed', String(!old));
      ctx.sfx.tick();
    });
    o.setAttribute('aria-pressed', 'false');
  }
  return { cells: () => [...painted.values()].map(p => p.cell) };
}
function board(st: Stage2D, sky: string): Hoho {
  meadow(st, sky);
  const pip = guide(st);
  const b = st.paper(st.el('g'));
  st.el('rect', { x: GX - 8, y: GY - 8, width: GRID * C + 16, height: GRID * C + 16, rx: 14, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, b);
  for (const [r, c] of ALL) st.el('rect', { x: GX + c * C + 1, y: GY + r * C + 1, width: C - 2, height: C - 2, rx: 8, fill: (c + r) % 2 ? '#efe6d2' : '#f7f0e0' }, b);
  return pip;
}
function lineAt(st: Stage2D, { axis, at }: MirrorLine, color = '#d8423a', width = 5) {
  const v = axis === 'vertical', p = (v ? GX : GY) + at * C, end = GRID * C + 10;
  const l = st.el('line', { x1: v ? p : GX - 10, y1: v ? GY - 10 : p, x2: v ? p : GX + end, y2: v ? GY + end : p, stroke: color, 'stroke-width': width, 'stroke-dasharray': '10 7', 'stroke-linecap': 'round' });
  l.style.pointerEvents = 'none';
  return l;
}
/** The squares swing over the line, like closing a page. */
async function swing(st: Stage2D, cells: Cell[], { axis, at }: MirrorLine, ms: number) {
  const layer = st.el('g');
  layer.dataset.role = 'swing';
  layer.style.pointerEvents = 'none';
  for (const cell of cells) paint(st, cell, '#ffd766', layer).setAttribute('fill-opacity', '.8');
  const v = axis === 'vertical', p = (v ? GX : GY) + at * C, end = v ? '-1 1' : '1 -1';
  layer.style.transformOrigin = v ? `${p}px 0px` : `0px ${p}px`;
  layer.style.scale = end;
  st.play(layer, [{ scale: '1 1' }, { scale: v ? '.05 1.08' : '1.08 .05' }, { scale: end }], { duration: ms, easing: 'ease-in-out' });
  await st.wait(ms);
  return layer;
}
const clear = (st: Stage2D) => st.svg.querySelectorAll(':scope > :not(defs)').forEach(e => e.remove());

// ---------- Explore ----------
export function blotTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  let axis: Axis = 'vertical';
  const draw = () => {
    clear(st);
    const line: MirrorLine = { axis, at: MID }, v = axis === 'vertical', pip = board(st, PALE_GREEN);
    let busy = false;
    const blots = brush(st, ctx, ALL.filter(cell => across(cell, axis) < MID), '#ff8a3c', () => busy);
    const page = st.g();
    st.el('rect', { x: v ? CENTRE[0] : GX, y: v ? GY : CENTRE[1], width: (v ? MID : GRID) * C, height: (v ? GRID : MID) * C, rx: 10, fill: '#c9ecf7', 'fill-opacity': 0.75, stroke: INK, 'stroke-width': 2.5 }, page);
    st.el('text', { x: GX + (v ? 4.5 : 3) * C, y: GY + (v ? 3 : 4.5) * C + 14, 'font-size': 40, fill: INK }, page, v ? '👈' : '👆');
    tap(page, 'Fold the page over', () => {
      if (busy) return;
      const cells = blots.cells();
      if (!cells.length) { sad(st, pip); return say('Tap a square to drop some paint first.'); }
      busy = true;
      page.remove();
      void (async () => {
        const fold = await swing(st, cells, line, 1000);
        await st.wait(350);
        if (!st.alive()) return;
        fold.remove();
        for (const cell of cells) pop(st, paint(st, flipCell(cell, axis, MID)));
        // The finished print is the button for the next paper, folded the other way.
        const again = st.el('rect', { x: GX, y: GY, width: GRID * C, height: GRID * C, fill: 'transparent' });
        tap(again, 'New paper', () => { axis = v ? 'horizontal' : 'vertical'; ctx.sfx.tick(); draw(); });
        st.win(...CENTRE, pip);
        say('Two matching halves! The fold is a line of symmetry. Tap the paper for a new one.');
      })();
    });
    lineAt(st, line);
    say('Tap squares to drop paint. Then tap the blue page to fold it.');
  };
  draw();
}

export function stickTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  const draw = () => {
    clear(st);
    const axis: Axis = Math.random() < 0.5 ? 'vertical' : 'horizontal', k = 2 + Math.floor(Math.random() * 3);
    const goal = symShape(Math.random, axis, k), half = goal.filter(cell => across(cell, axis) < k);
    const pip = board(st, BLUE_SKY), shown = st.g();
    let done = false, stick: SVGElement | undefined;
    const show = (cells: Cell[], image: Cell[]) => {
      shown.replaceChildren();
      for (const cell of cells) paint(st, cell, '#ff8a3c', shown);
      for (const cell of image) { const o = paint(st, cell, '#7cc4e4', shown); o.dataset.role = 'reflection'; pop(st, o); }
    };
    show(half, []);
    // The little card: the picture to make.
    const card = st.g(36, 60);
    st.el('rect', { x: -32, y: -32, width: 64, height: 64, rx: 10, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, st.paper(st.el('g', {}, card)));
    for (const [r, c] of goal) st.el('rect', { x: -27 + c * 9, y: -27 + r * 9, width: 8, height: 8, rx: 2, fill: '#ff8a3c' }, card);
    const put = ({ axis: a, at }: MirrorLine) => {
      if (done) return;
      const near = half.filter(cell => across(cell, a) < at);
      const image = near.map(cell => flipCell(cell, a, at)).filter(([r, c]) => r >= 0 && r < GRID && c >= 0 && c < GRID);
      show(near, image);
      stick?.remove();
      stick = lineAt(st, { axis: a, at }, '#8b9cbd', 9);
      ctx.sfx.tick();
      if (a !== axis || at !== k) return say('Look in the mirror. Is it the picture on the card?');
      done = true;
      // Once it is right, the card is the button for a new picture.
      tap(card, 'New picture', () => { ctx.sfx.tick(); draw(); });
      st.win(...CENTRE, pip);
      say('You made the picture! The mirror is on the line of symmetry. Tap the card for a new one.');
    };
    for (let at = 1; at < GRID; at++) for (const a of ['vertical', 'horizontal'] as Axis[]) {
      const o = a === 'vertical' ? st.g(GX + at * C, GY - 18) : st.g(GX - 20, GY + at * C);
      st.el('circle', { class: 'mi-ring', r: 17 }, o);
      st.el('circle', { r: 11, fill: '#c9d3da', stroke: INK, 'stroke-width': 2.5 }, st.paper(st.el('g', {}, o)));
      st.el('circle', { r: 19, fill: 'transparent' }, o);
      o.dataset.stick = lineName({ axis: a, at });
      tap(o, `Mirror on ${lineName({ axis: a, at })}`, () => put({ axis: a, at }));
    }
    say('Tap a silver dot to stand the mirror there. Make the picture on the card.');
  };
  draw();
}

// ---------- Challenge ----------
// A wrong try never shows the answer: only what the child's own choice does.
const fade = async (st: Stage2D, layer: SVGElement) => {
  st.play(layer, [{ opacity: 1 }, { opacity: 0 }], { duration: 500, fill: 'forwards' });
  await st.wait(500);
  layer.remove();
};

export function halfGame(st: Stage2D, q: MirrorQuestion, ctx: ToyContext) {
  const view = q.view as Extract<MirrorQuestion['view'], { type: 'half' }>;
  const line: MirrorLine = { axis: view.axis, at: MID }, pip = board(st, PALE_GREEN);
  for (const cell of view.cells) paint(st, cell);
  const free = ALL.filter(cell => across(cell, view.axis) >= MID);
  const mine = brush(st, ctx, free, '#7cc4e4', () => false);
  lineAt(st, line);
  return {
    answer: () => names(mine.cells()) || null,
    choose(answer: string) {
      for (const name of answer.split(' ')) st.svg.querySelector(`[data-cell="${name}"]`)!.dispatchEvent(new Event('click'));
    },
    async react(ok: boolean) {
      if (ok) {
        await swing(st, view.cells, line, 700);
        if (st.alive()) st.win(...CENTRE, pip);
        return;
      }
      sad(st, pip);
      await fade(st, await swing(st, mine.cells(), line, 700));
    },
  };
}

export function findGame(st: Stage2D, q: MirrorQuestion, ctx: ToyContext) {
  const view = q.view as Extract<MirrorQuestion['view'], { type: 'lines' }>;
  const pip = board(st, BLUE_SKY);
  for (const cell of view.cells) paint(st, cell);
  const drawn = view.lines.map(line => { const l = lineAt(st, line); l.setAttribute('opacity', '.35'); return l; });
  let picked: MirrorLine | null = null;
  const buttons = view.lines.map((line, i) => {
    const o = line.axis === 'vertical' ? st.g(GX + line.at * C, GY - 16) : st.g(GX + GRID * C + 26, GY + line.at * C);
    st.el('circle', { class: 'mi-ring', r: 19 }, o);
    const face = st.paper(st.el('g', {}, o));
    st.el('circle', { r: 13, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, face);
    st.el('text', { y: 6, 'font-size': 17 }, face, '🪞');
    st.el('circle', { r: 20, fill: 'transparent' }, o);
    o.dataset.line = lineName(line);
    o.setAttribute('aria-pressed', 'false');
    return tap(o, `Mirror on ${lineName(line)}`, () => {
      picked = line;
      drawn.forEach((l, j) => l.setAttribute('opacity', j === i ? '1' : '.35'));
      buttons.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
      ctx.sfx.tick();
    });
  });
  return {
    answer: () => (picked ? lineName(picked) : null),
    choose(answer: string) { buttons.find(b => b.getAttribute('data-line') === answer)!.dispatchEvent(new Event('click')); },
    async react(ok: boolean) {
      if (!picked) return;
      const fold = await swing(st, view.cells, picked, 700);
      if (!st.alive()) return;
      if (ok) st.win(...CENTRE, pip);
      else { sad(st, pip); await fade(st, fold); }
    },
  };
}
