// Grade 3 Explore in mode main: ink blot and mirror stick on a squared page (approved mockup
// phase2-mirror-grade3.html). Laid out to the shape of the screen; every drawing is made again from
// what the child did, so turning the device keeps it.
import type { ToyContext } from '../../../core/types';
import { playExplore, type PlayTopic } from '../count20/grade1';
import { fitted } from '../measureIt/grade1';
import { tap } from '../measureIt/rest';
import type { Stage2D } from '../measureIt/stage';
import { guide, type Page } from '../patterns/grade1';
import { BLUE_SKY, PALE_GREEN } from './page';
import { GRID, cellName, flipCell, lineName, symShape, type Axis, type Cell, type MirrorLine } from './shared';

export const INK = '#3a2a24', C = 42, GX = 100, GY = 30, MID = GRID / 2;
export const ALL: Cell[] = Array.from({ length: GRID * GRID }, (_, i): Cell => [Math.floor(i / GRID), i % GRID]);
/** The row or column number of a square, whichever a line of this axis cuts across. */
export const across = ([r, c]: Cell, axis: Axis) => (axis === 'vertical' ? c : r);
export const names = (cells: Cell[]) => cells.map(cellName).sort().join(' ');
const cellOf = (name: string): Cell => [Number(name.slice(1)) - 1, 'ABCDEF'.indexOf(name[0])];
type Say = (text: string) => void;
/** A part of the picture, as x, y, width, height in board measure. */
type Box = [number, number, number, number];
const BOARD: Box = [90, 20, 272, 272];

function pop(st: Stage2D, e: SVGElement) {
  e.style.transformBox = 'fill-box';
  e.style.transformOrigin = 'center';
  st.play(e, [{ scale: '0' }, { scale: '1.15' }, { scale: '1' }], { duration: 300 });
}
export function paint(st: Stage2D, parent: Element, [r, c]: Cell, fill = '#ff8a3c') {
  const o = st.el('rect', { x: GX + c * C + 3, y: GY + r * C + 3, width: C - 6, height: C - 6, rx: 9, fill, stroke: INK, 'stroke-width': 2.5 }, parent);
  o.style.pointerEvents = 'none';
  return o;
}
/** Squares that paint and unpaint when tapped. `painted` holds their names and lives outside the drawing. */
export function brush(st: Stage2D, ctx: ToyContext, parent: Element, cells: Cell[], painted: Set<string>, fill: string, locked: () => boolean, changed: () => void = () => {}) {
  const layer = st.el('g', {}, parent), dots = new Map<string, SVGElement>();
  for (const cell of cells) {
    const key = cellName(cell), [r, c] = cell;
    if (painted.has(key)) dots.set(key, paint(st, layer, cell, fill));
    const o = st.el('rect', { x: GX + c * C + 1, y: GY + r * C + 1, width: C - 2, height: C - 2, rx: 8, fill: 'transparent', 'data-cell': key }, parent);
    tap(o, `Square ${key}`, () => {
      if (locked()) return;
      const on = !painted.has(key);
      if (on) { painted.add(key); const dot = paint(st, layer, cell, fill); dots.set(key, dot); pop(st, dot); }
      else { painted.delete(key); dots.get(key)?.remove(); }
      o.setAttribute('aria-pressed', String(on));
      changed();
      ctx.sfx.tick();
    });
    o.setAttribute('aria-pressed', String(painted.has(key)));
  }
}
/** A meadow that reaches the edges of the screen. */
function field(st: Stage2D, p: Page, sky: string) {
  const { W, H, ground } = p;
  st.el('rect', { ...p.all, fill: sky });
  const hill = (y: number, h: number, fill: string) => st.el('path', { d: `M-400 ${y} ` + Array.from({ length: Math.ceil((W + 800) / 200) }, (_, i) => `q100 ${i % 2 ? -h : -h / 3} 200 0`).join(' ') + `V${H + 900}H-400Z`, fill, stroke: INK, 'stroke-width': 2 });
  hill(ground - 56, 44, '#b5e39a');
  hill(ground, 16, '#86c763');
  st.el('rect', { ...p.all, fill: '#fffaf0', opacity: 0.45 });
}
/** The squared page, as large as the screen allows; `box` is what has to stay in view. */
export function board(st: Stage2D, p: Page, sky: string, [x, y, w, h]: Box = BOARD) {
  field(st, p, sky);
  const bottom = p.tall ? 70 : 8; // room for Hoho
  const k = Math.min((p.W - (p.tall ? 8 : 200)) / w, (p.H - bottom) / h);
  const tx = (p.W - w * k) / 2 - x * k, ty = (p.H - bottom - h * k) * 0.45 - y * k + 4;
  const layer = st.el('g', { transform: `translate(${tx} ${ty}) scale(${k})` });
  const b = st.paper(st.el('g', {}, layer));
  st.el('rect', { x: GX - 8, y: GY - 8, width: GRID * C + 16, height: GRID * C + 16, rx: 14, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, b);
  for (const [r, c] of ALL) st.el('rect', { x: GX + c * C + 1, y: GY + r * C + 1, width: C - 2, height: C - 2, rx: 8, fill: (c + r) % 2 ? '#efe6d2' : '#f7f0e0' }, b);
  /** The middle of the squares, in the picture's own measure. */
  const centre: [number, number] = [tx + (GX + MID * C) * k, ty + (GY + MID * C) * k];
  return { layer, centre };
}
export function lineAt(st: Stage2D, parent: Element, { axis, at }: MirrorLine, color = '#d8423a', width = 5) {
  const v = axis === 'vertical', p = (v ? GX : GY) + at * C, end = GRID * C + 10;
  const l = st.el('line', { x1: v ? p : GX - 10, y1: v ? GY - 10 : p, x2: v ? p : GX + end, y2: v ? GY + end : p, stroke: color, 'stroke-width': width, 'stroke-dasharray': '10 7', 'stroke-linecap': 'round' }, parent);
  l.style.pointerEvents = 'none';
  return l;
}
/** The squares swing over the line, like closing a page. */
export async function swing(st: Stage2D, parent: Element, cells: Cell[], { axis, at }: MirrorLine, ms: number) {
  const layer = st.el('g', {}, parent);
  layer.dataset.role = 'swing';
  layer.style.pointerEvents = 'none';
  for (const cell of cells) paint(st, layer, cell, '#ffd766').setAttribute('fill-opacity', '.8');
  const v = axis === 'vertical', p = (v ? GX : GY) + at * C, end = v ? '-1 1' : '1 -1';
  layer.style.transformOrigin = v ? `${p}px 0px` : `0px ${p}px`;
  layer.style.scale = end;
  st.play(layer, [{ scale: '1 1' }, { scale: v ? '.05 1.08' : '1.08 .05' }, { scale: end }], { duration: ms, easing: 'ease-in-out' });
  await st.wait(ms);
  return layer;
}
// ---------- Explore ----------
function blotTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  const s = { axis: 'vertical' as Axis, painted: new Set<string>(), folded: false };
  const hello = 'Tap squares to drop paint. Then tap the blue page to fold it.';
  let hoho: ReturnType<typeof guide>, mid: [number, number] = [200, 150];
  const repaint: () => void = fitted(st, p => {
    const v = s.axis === 'vertical', line: MirrorLine = { axis: s.axis, at: MID };
    const { layer, centre } = board(st, p, PALE_GREEN);
    mid = centre;
    const near = ALL.filter(cell => across(cell, s.axis) < MID);
    /** The finished print is the button for the next paper, folded the other way. */
    const print = () => {
      for (const key of s.painted) pop(st, paint(st, layer, flipCell(cellOf(key), s.axis, MID)));
      const again = st.el('rect', { x: GX, y: GY, width: GRID * C, height: GRID * C, fill: 'transparent' }, layer);
      tap(again, 'New paper', () => {
        Object.assign(s, { axis: v ? 'horizontal' : 'vertical', painted: new Set<string>(), folded: false });
        ctx.sfx.tick();
        repaint();
        say(hello);
      });
    };
    brush(st, ctx, layer, near, s.painted, '#ff8a3c', () => s.folded);
    if (s.folded) {
      lineAt(st, layer, line);
      print();
    } else {
      const page = st.el('g', {}, layer);
      st.el('rect', { x: v ? GX + MID * C : GX, y: v ? GY : GY + MID * C, width: (v ? MID : GRID) * C, height: (v ? GRID : MID) * C, rx: 10, fill: '#c9ecf7', 'fill-opacity': 0.75, stroke: INK, 'stroke-width': 2.5 }, page);
      st.el('text', { x: GX + (v ? 4.5 : 3) * C, y: GY + (v ? 3 : 4.5) * C + 14, 'font-size': 40, fill: INK }, page, v ? '👈' : '👆');
      tap(page, 'Fold the page over', () => {
        if (s.folded) return;
        const sheet = s.painted, cells = [...sheet].map(cellOf);
        if (!cells.length) { hoho.mood('hmm'); return say('Tap a square to drop some paint first.'); }
        s.folded = true;
        page.remove();
        void (async () => {
          const fold = await swing(st, layer, cells, line, 1000);
          await st.wait(350);
          if (!st.alive() || s.painted !== sheet) return;
          // Drawn again while folding (the device turned): that drawing already shows the print.
          if (layer.isConnected) { fold.remove(); print(); }
          st.win(...mid, hoho);
          say('Two matching halves! The fold is a line of symmetry. Tap the paper for a new one.');
        })();
      });
      lineAt(st, layer, line);
    }
    hoho = guide(st, p);
  });
  say(hello);
}

function stickTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  const deal = () => {
    const axis: Axis = Math.random() < 0.5 ? 'vertical' : 'horizontal', k = 2 + Math.floor(Math.random() * 3);
    const goal = symShape(Math.random, axis, k), half = goal.filter(cell => across(cell, axis) < k);
    return { axis, k, goal, half, at: null as MirrorLine | null, done: false };
  };
  let s = deal();
  const hello = 'Tap a silver dot to stand the mirror there. Make the picture on the card.';
  const repaint: () => void = fitted(st, p => {
    // The card stands beside the page, or under it on a tall screen.
    const { layer, centre } = board(st, p, BLUE_SKY, p.tall ? [57, -10, 306, 384] : [-14, -10, 377, 303]);
    const hoho = guide(st, p);
    const shown = st.el('g', {}, layer), mirror = st.el('g', {}, layer);
    // The little card: the picture to make.
    const card = p.tall ? st.g(GX + MID * C, 336, layer) : st.g(22, 60, layer);
    st.el('rect', { x: -32, y: -32, width: 64, height: 64, rx: 10, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, st.paper(st.el('g', {}, card)));
    for (const [r, c] of s.goal) st.el('rect', { x: -27 + c * 9, y: -27 + r * 9, width: 8, height: 8, rx: 2, fill: '#ff8a3c' }, card);
    const show = () => {
      shown.replaceChildren();
      mirror.replaceChildren();
      const line = s.at;
      const near = line ? s.half.filter(cell => across(cell, line.axis) < line.at) : s.half;
      for (const cell of near) paint(st, shown, cell);
      if (!line) return;
      const image = near.map(cell => flipCell(cell, line.axis, line.at)).filter(([r, c]) => r >= 0 && r < GRID && c >= 0 && c < GRID);
      for (const cell of image) { const o = paint(st, shown, cell, '#7cc4e4'); o.dataset.role = 'reflection'; pop(st, o); }
      lineAt(st, mirror, line, '#8b9cbd', 9);
    };
    // Once it is right, the card is the button for a new picture.
    const offer = () => tap(card, 'New picture', () => { s = deal(); ctx.sfx.tick(); repaint(); say(hello); });
    const put = (line: MirrorLine) => {
      if (s.done) return;
      s.at = line;
      show();
      ctx.sfx.tick();
      if (line.axis !== s.axis || line.at !== s.k) return say('Look in the mirror. Is it the picture on the card?');
      s.done = true;
      offer();
      st.win(...centre, hoho);
      say('You made the picture! The mirror is on the line of symmetry. Tap the card for a new one.');
    };
    for (let at = 1; at < GRID; at++) for (const axis of ['vertical', 'horizontal'] as Axis[]) {
      const o = axis === 'vertical' ? st.g(GX + at * C, GY - 18, layer) : st.g(GX - 20, GY + at * C, layer);
      st.el('circle', { class: 'mi-ring', r: 17 }, o);
      st.el('circle', { r: 11, fill: '#c9d3da', stroke: INK, 'stroke-width': 2.5 }, st.paper(st.el('g', {}, o)));
      st.el('circle', { r: 21, fill: 'transparent' }, o);
      o.dataset.stick = lineName({ axis, at });
      tap(o, `Mirror on ${lineName({ axis, at })}`, () => put({ axis, at }));
    }
    show();
    if (s.done) offer();
  });
  say(hello);
}

const TOPICS: PlayTopic[] = [['Ink blot', blotTopic], ['Mirror stick', stickTopic]];

export const grade3Explore = (ctx: ToyContext, speak: (text: string) => void) => playExplore(TOPICS, ctx, speak);
