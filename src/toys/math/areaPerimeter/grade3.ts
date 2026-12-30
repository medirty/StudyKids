// Area & Perimeter in mode main: a paper garden that takes the shape of the screen (approved mockup
// phase2-area-popup.html). Every drawing is made again from what the child did, so turning the device keeps it.
import { thing, paper, word } from '../clock/scenes';
import { friend, L } from '../measureIt/art';
import type { Topic } from '../graphBuilder/grade1';
import type { Piece, Stage2D } from '../measureIt/stage';
import { guide, type Page } from '../patterns/grade1';
import { rectCells } from './shared';
import type { ToyContext } from '../../../core/types';

const INK = '#3a2a24', WHITE = '#fffdf7', GREEN_SKY = '#e3f1da', BLUE = '#cdeafb', CREAM = '#fdeccd';
const DIRT = '#d9a25f', WOOD = '#8a5a34', ACTION = '#047857';
export const GRASS = '#8fd16a';
const BARE = '#f0d9b0';
/** One unit of the edge, as [x1, y1, x2, y2] in squares. */
export type Edge = [number, number, number, number];
export interface Garden { ox: number; oy: number; s: number; cells: string[] }

const rnd = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
const at = (k: string) => k.split(',').map(Number);

/**
 * The paper room reaches the edges of the screen; one layer (388 x 440 upright, 600 x 290 wide) sits on it as
 * large as it fits. Upright, the bottom is kept for Hoho; wide, the layouts leave the bottom left corner free.
 */
export function room(st: Stage2D, p: Page, wall: string) {
  const { W, H, tall } = p;
  const [lw, lh] = tall ? [388, 440] : [600, 290];
  const y0 = tall ? 34 : 30, y1 = tall ? H - 56 : H - 4;
  const s = Math.min((W - 8) / lw, (y1 - y0) / lh);
  const tx = (W - lw * s) / 2, ty = y0 + (y1 - y0 - lh * s) * 0.35;
  st.el('rect', { ...p.all, fill: wall });
  st.piece(`<path d="M-400 -900 H${W + 400} V14 ` + Array.from({ length: Math.ceil((W + 800) / 90) }, () => 'q-45 34 -90 0').join(' ') + `Z" fill="#f0a08a" ${L}/>`, 60);
  st.piece(`<path d="M-400 ${H - 30} H${W + 400} V${H + 900} H-400Z" fill="#c98a4b" ${L}/>`, 0);
  st.el('rect', { ...p.all, fill: '#fffaf0', opacity: 0.45 });
  return st.el('g', { transform: `translate(${tx} ${ty}) scale(${s})` });
}

/** Unit sides on the edge of a shape, going round a rectangle: top, right, bottom, left. */
function edges(cells: string[]): Edge[] {
  const set = new Set(cells), out: Edge[][] = [[], [], [], []];
  for (const k of cells) {
    const [r, c] = at(k);
    if (!set.has(`${r - 1},${c}`)) out[0].push([c, r, c + 1, r]);
    if (!set.has(`${r},${c + 1}`)) out[1].push([c + 1, r, c + 1, r + 1]);
    if (!set.has(`${r + 1},${c}`)) out[2].push([c + 1, r + 1, c, r + 1]);
    if (!set.has(`${r},${c - 1}`)) out[3].push([c, r + 1, c, r]);
  }
  out[0].sort((a, b) => a[0] - b[0]); out[1].sort((a, b) => a[1] - b[1]); out[2].sort((a, b) => b[0] - a[0]); out[3].sort((a, b) => b[1] - a[1]);
  return out.flat();
}

// ---------- the garden ----------
/** One square of the garden. */
function tile(st: Stage2D, x: number, y: number, s: number, fill: string, parent: Element) {
  const o = st.el('g', {}, parent);
  o.style.pointerEvents = 'none';
  st.el('rect', { x: x + 1, y: y + 1, width: s - 2, height: s - 2, rx: 5, fill, stroke: INK, 'stroke-width': 1.2 }, o);
  if (fill === GRASS) st.el('path', { d: `M${x + s * 0.3} ${y + s * 0.68}l${s * 0.06} ${-s * 0.22}l${s * 0.07} ${s * 0.22}M${x + s * 0.6} ${y + s * 0.5}l${s * 0.06} ${-s * 0.22}l${s * 0.07} ${s * 0.22}`, fill: 'none', stroke: '#3f7d38', 'stroke-width': 2 }, o);
  return o;
}
/** One unit of fence: a rail with a post at its start. */
export function fence(st: Stage2D, ox: number, oy: number, s: number, [a, b, c, d]: Edge, parent: Element) {
  const o = st.el('g', {}, parent);
  o.style.pointerEvents = 'none';
  st.el('path', { d: `M${ox + a * s} ${oy + b * s}L${ox + c * s} ${oy + d * s}`, stroke: '#c98a4b', 'stroke-width': 8, 'stroke-linecap': 'round' }, o);
  st.el('circle', { cx: ox + a * s, cy: oy + b * s, r: 5, fill: WOOD, stroke: INK, 'stroke-width': 1.5 }, o);
  return o;
}
export const appear = (st: Stage2D, e: Element, delay = 0) => st.play(e, [{ opacity: 0, translate: '0 -18px' }, { opacity: 1, translate: '0 0' }], { duration: 260, delay, fill: 'backwards' });
/** A garden centred on cx,cy. */
export function garden(st: Stage2D, cx: number, cy: number, w: number, ht: number, s: number, parent: Element, fill = DIRT, cells = rectCells(w, ht)): Garden {
  const ox = cx - w * s / 2, oy = cy - ht * s / 2;
  for (const k of cells) { const [r, c] = at(k); tile(st, ox + c * s, oy + r * s, s, fill, parent); }
  return { ox, oy, s, cells };
}
export function turtle(st: Stage2D, x: number, y: number, parent: Element) {
  const o = st.g(x, y, parent), body = st.el('g', { class: 'mi-bob' }, o);
  o.classList.add('mi-ghost');
  st.paper(st.el('g', {}, body)).innerHTML = friend('Turtle', 'calm', 0.24);
  return o;
}
/** The turtle goes round the edge, one unit of fence for every step. False when the picture was replaced. */
export async function walk(st: Stage2D, ctx: ToyContext, gd: Garden, parent: Element, { count = true, ms = 300 } = {}): Promise<boolean> {
  const path = edges(gd.cells), { ox, oy, s } = gd;
  const t: Piece = turtle(st, ox + path[0][0] * s, oy + path[0][1] * s, parent), tag = st.el('g', {}, parent);
  tag.style.pointerEvents = 'none';
  const across = Math.max(...gd.cells.map(k => at(k)[1] + 1));
  for (let i = 0; i < path.length; i++) {
    const e = path[i];
    await st.go(t, ox + e[2] * s, oy + e[3] * s, { ms, ease: 'linear' });
    if (!st.alive() || !st.svg.contains(parent)) return false;
    appear(st, fence(st, ox, oy, s, e, parent));
    parent.append(t);
    ctx.sfx.tick();
    if (count) {
      const x = ox + across * s / 2, y = oy - 20;
      tag.replaceChildren();
      paper(st, x, y, 56, 32, '#ffd766', tag);
      word(st, x, y + 8, i + 1, 22, tag);
      parent.append(tag);
    }
  }
  return true;
}
/** Grass grows square by square, each with its number. */
export function grow(st: Stage2D, { ox, oy, s, cells }: Garden, parent: Element, { num = true, step = 160 } = {}) {
  cells.forEach((k, i) => {
    const [r, c] = at(k), x = ox + c * s + s / 2, y = oy + r * s + s / 2, o = st.el('g', {}, parent);
    o.style.pointerEvents = 'none';
    tile(st, ox + c * s, oy + r * s, s, GRASS, o);
    if (num) { paper(st, x, y, Math.min(26, s), Math.min(24, s), WHITE, o, 8); word(st, x, y + 6, i + 1, 15, o); }
    appear(st, o, i * step);
  });
}

// ---------- Explore ----------
/** Where the words, the picture and the paper button go: the button sits under the picture, or beside it. */
const spots = (p: Page) => (p.tall
  ? { note: [194, 30, 30], mid: [194, 222], chip: [194, 398] }
  : { note: [94, 50, 17], mid: [398, 160], chip: [94, 156] }) as { note: [number, number, number]; mid: [number, number]; chip: [number, number] };
/** A paper card with words, broken into lines of at most `chars` letters. */
function note(st: Stage2D, p: Page, text: string, parent: Element) {
  const [x, y, chars] = spots(p).note;
  const lines: string[] = [];
  for (const w of text.split(' ')) {
    const last = lines.length - 1;
    if (last >= 0 && lines[last].length + w.length < chars) lines[last] += ` ${w}`; else lines.push(w);
  }
  paper(st, x, y, p.tall ? 376 : 184, lines.length * 26 + 18, WHITE, parent);
  lines.forEach((l, i) => word(st, x, y + 7 + (i - (lines.length - 1) / 2) * 26, l, 21, parent));
}
/** A paper button drawn in the scene. */
function chip(st: Stage2D, p: Page, text: string, fn: () => void, parent: Element) {
  const [x, y] = spots(p).chip;
  return thing(st, x, y, 170, 72, text, fn, o => { paper(st, 0, 0, 162, 58, WHITE, o); word(st, 0, 7, text, 21, o); }, parent);
}
const cellSize = (w: number, ht: number) => Math.min(60, 360 / w, 220 / ht);
interface Size { w: number; ht: number }
function newGarden(s: Size) {
  const old = `${s.w},${s.ht}`;
  do { s.w = rnd(2, 6); s.ht = rnd(2, 4); } while (`${s.w},${s.ht}` === old);
}

/** The fence: tap the garden, the turtle counts every step round the edge. */
const fenceTopic: Topic<Size & { built: boolean }> = {
  name: 'Fence', hello: 'The fence goes round the edge. Tap the garden.', start: () => ({ w: 4, ht: 3, built: false }),
  draw({ st, p, say, ctx }, s) {
    const layer = room(st, p, GREEN_SKY);
    const area = st.el('g', {}, layer);
    const paint = (walked: boolean) => {
      area.replaceChildren();
      const { w, ht } = s, size = cellSize(w, ht), [x, y] = spots(p).mid;
      const msg = st.el('g', {}, area);
      const total = () => { msg.replaceChildren(); note(st, p, `${w} + ${ht} + ${w} + ${ht} = ${2 * (w + ht)}`, msg); };
      if (walked) total(); else note(st, p, 'Tap the garden to build the fence.', msg);
      thing(st, x, y, w * size + 20, ht * size + 20, 'Build the fence', () => {
        if (s.built) return;
        s.built = true;
        const build = st.el('g', {}, area);
        say('Count every step round the edge.');
        void walk(st, ctx, garden(st, x, y, w, ht, size, build, GRASS), build).then(done => {
          if (!done) return;
          total();
          say(`The perimeter is ${2 * (w + ht)} units. Perimeter is the distance all the way round.`);
        });
      }, o => { garden(st, 0, 0, w, ht, size, o, GRASS); }, area);
      if (walked) {
        const ox = x - w * size / 2, oy = y - ht * size / 2;
        for (const e of edges(rectCells(w, ht))) fence(st, ox, oy, size, e, area);
        turtle(st, ox, oy, area);
      }
      chip(st, p, 'New garden', () => { newGarden(s); s.built = false; ctx.sfx.tick(); paint(false); say('A new garden.'); }, area);
    };
    paint(s.built);
    guide(st, p);
  },
};

/** The grass: each tap plants one row. */
const grassTopic: Topic<Size & { rows: number }> = {
  name: 'Grass', hello: 'The grass fills the inside. Tap the garden.', start: () => ({ w: 4, ht: 3, rows: 0 }),
  draw({ st, p, say, ctx }, s) {
    const layer = room(st, p, BLUE);
    const area = st.el('g', {}, layer);
    const paint = () => {
      area.replaceChildren();
      const { w, ht, rows } = s, size = cellSize(w, ht), [x, y] = spots(p).mid;
      note(st, p, rows === 0 ? 'Tap the garden to plant a row.' : rows < ht ? `${rows} ${rows === 1 ? 'row' : 'rows'} of ${w} = ${rows * w}` : `${ht} rows of ${w} = ${w * ht} squares`, area);
      thing(st, x, y, w * size + 20, ht * size + 20, 'Plant a row', () => {
        if (s.rows >= ht) return;
        const n = ++s.rows;
        ctx.sfx.tick(); paint();
        say(n < ht ? `${n * w} squares.` : `The area is ${w * ht} squares. Area is the space inside.`);
      }, o => {
        for (let r = 0; r < ht; r++) for (let c = 0; c < w; c++) {
          const tx = -w * size / 2 + c * size, ty = -ht * size / 2 + r * size;
          tile(st, tx, ty, size, r < rows ? GRASS : DIRT, o);
          if (r >= rows) continue;
          const n = st.el('g', {}, o);
          st.el('circle', { cx: tx + size * 0.72, cy: ty + size * 0.3, r: 13, fill: WHITE }, n);
          word(st, tx + size * 0.72, ty + size * 0.3 + 6, r * w + c + 1, 17, n);
          if (r === rows - 1) appear(st, n, c * 120);
        }
      }, area);
      chip(st, p, 'New garden', () => { newGarden(s); s.rows = 0; ctx.sfx.tick(); paint(); say('A new garden.'); }, area);
    };
    paint();
    guide(st, p);
  },
};

/** Draw a shape: both numbers change together. The 4 x 6 patch is turned on its side on an upright screen. */
const shapeTopic: Topic<{ on: Set<string> }> = {
  name: 'Shape', hello: 'Make any shape you like.', start: () => ({ on: new Set() }),
  draw({ st, p, say, ctx }, s) {
    const layer = room(st, p, CREAM);
    const area = st.el('g', {}, layer);
    const [rows, cols, size, ox, oy] = p.tall ? [6, 4, 62, 70, 64] : [4, 6, 68, 190, 9];
    /** The same square on the screen, from the square the child's choice is kept under. */
    const shown = (k: string) => (p.tall ? k.split(',').reverse().join(',') : k);
    const paint = (last?: string) => {
      area.replaceChildren();
      const cells = [...s.on].map(shown);
      note(st, p, cells.length ? `Area ${cells.length}  ·  Fence ${edges(cells).length}` : 'Tap squares to plant grass.', area);
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const k = shown(`${r},${c}`), [kr, kc] = at(k);
        thing(st, ox + c * size + size / 2, oy + r * size + size / 2, size - 8, size - 8, `square ${kr + 1},${kc + 1}`, () => {
          if (s.on.has(k)) s.on.delete(k); else s.on.add(k);
          ctx.sfx.tick(); paint(k);
          const n = s.on.size;
          say(n ? `Area ${n} ${n === 1 ? 'square' : 'squares'}. Fence ${edges([...s.on]).length} units.` : 'Tap squares to plant grass.');
        }, o => {
          const t = tile(st, -size / 2, -size / 2, size, s.on.has(k) ? GRASS : BARE, o);
          if (k === last && s.on.has(k)) appear(st, t);
        }, area);
      }
      for (const e of edges(cells)) fence(st, ox, oy, size, e, area);
    };
    paint();
    guide(st, p);
  },
};

/** Stretch the garden and watch both numbers. */
const stretchTopic: Topic<Size> = {
  name: 'Stretch', hello: 'Stretch the garden. Watch both numbers.', start: () => ({ w: 3, ht: 2 }),
  draw({ st, p, say, ctx }, s) {
    const layer = room(st, p, GREEN_SKY);
    const area = st.el('g', {}, layer);
    const [size, ox, oy] = p.tall ? [50, 14, 84] : [52, 200, 8];
    const paint = () => {
      area.replaceChildren();
      const { w, ht } = s;
      note(st, p, `Area ${w * ht}  ·  Fence ${2 * (w + ht)}`, area);
      const cells = rectCells(w, ht);
      for (const k of cells) { const [r, c] = at(k); tile(st, ox + c * size, oy + r * size, size, GRASS, area); }
      for (const e of edges(cells)) fence(st, ox, oy, size, e, area);
      const peg = (x: number, y: number, label: string, turn: number, fn: () => void) => thing(st, x, y, 72, 72, label, () => {
        fn(); ctx.sfx.tick(); paint();
        say(`${s.w} across, ${s.ht} down. Area ${s.w * s.ht}. Fence ${2 * (s.w + s.ht)}.`);
      }, o => {
        const b = st.paper(st.el('g', { class: 'mi-bob' }, o));
        st.el('circle', { r: 31, fill: ACTION, stroke: INK, 'stroke-width': 2.5 }, b);
        st.el('path', { d: 'M-13 -6H1V-15L17 0L1 15V6H-13Z', fill: WHITE, transform: `rotate(${turn})` }, b);
      }, area);
      peg(ox + w * size + 42, oy + ht * size / 2, w < 6 ? 'Wider' : 'Narrow again', w < 6 ? 0 : 180, () => { s.w = w < 6 ? w + 1 : 1; });
      peg(ox + w * size / 2, oy + ht * size + 42, ht < 4 ? 'Taller' : 'Short again', ht < 4 ? 90 : 270, () => { s.ht = ht < 4 ? ht + 1 : 1; });
      chip(st, p, 'Square', () => {
        const n = Math.min(4, w);
        s.w = s.ht = n; ctx.sfx.tick(); paint();
        say(`A square has four equal sides. ${n} + ${n} + ${n} + ${n} = ${4 * n}.`);
      }, area);
    };
    paint();
    guide(st, p);
  },
};

export const GRADE3_TOPICS = [fenceTopic, grassTopic, shapeTopic, stretchTopic] as unknown as Topic<object>[];

/** Four short tab names fit one row, which leaves more height for the garden. */
export function fourTabs(root: HTMLElement) {
  const row = root.querySelector<HTMLElement>('.mi-tabs');
  if (row) row.style.gridTemplateColumns = 'repeat(4, minmax(0, 1fr))';
}
