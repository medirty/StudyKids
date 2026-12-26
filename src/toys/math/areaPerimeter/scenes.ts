// Area & Perimeter grade 3 as pop-up book scenes: a garden (approved mockup phase2-area-popup.html).
import type { ChallengeView, ToyContext } from '../../../core/types';
import type { AreaQuestion } from '../../../packs/math/areaPerimeter';
import { button, h } from '../../../ui/dom';
import { friend } from '../measureIt/art';
import { createStage, type Piece, type Stage2D } from '../measureIt/stage';
import { page, paper, shake, thing, word } from '../clock/scenes';
import { sad, type Hoho } from '../mirrorMove/page';
import { rectCells } from './shared';

const INK = '#3a2a24', CREAM = '#fdeccd', WHITE = '#fffdf7', GREEN_SKY = '#e3f1da', BLUE = '#cdeafb';
const DIRT = '#d9a25f', GRASS = '#8fd16a', BARE = '#f0d9b0', WOOD = '#8a5a34', ACTION = '#047857';
const PLAIN = 'bg-white border-2 border-slate-300 text-slate-700 text-lg min-h-14 !px-2';
/** Shows a line under the picture and reads it. */
type Say = (text: string) => void;
/** One unit of the edge, as [x1, y1, x2, y2] in squares. */
type Edge = [number, number, number, number];
interface Garden { ox: number; oy: number; s: number; cells: string[] }

const rnd = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
const at = (k: string) => k.split(',').map(Number);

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
/** A paper card with words across the top of the page. */
function note(st: Stage2D, text: string, size = 19, parent: Element = st.svg) {
  paper(st, 200, 64, 384, 40, WHITE, parent);
  return word(st, 200, 70, text, size, parent);
}
/** One square of the garden. */
function tile(st: Stage2D, x: number, y: number, s: number, fill: string, parent: Element) {
  const o = st.el('g', {}, parent);
  o.style.pointerEvents = 'none';
  st.el('rect', { x: x + 1, y: y + 1, width: s - 2, height: s - 2, rx: 5, fill, stroke: INK, 'stroke-width': 1.2 }, o);
  if (fill === GRASS) st.el('path', { d: `M${x + s * 0.3} ${y + s * 0.68}l${s * 0.06} ${-s * 0.22}l${s * 0.07} ${s * 0.22}M${x + s * 0.6} ${y + s * 0.5}l${s * 0.06} ${-s * 0.22}l${s * 0.07} ${s * 0.22}`, fill: 'none', stroke: '#3f7d38', 'stroke-width': 2 }, o);
  return o;
}
/** One unit of fence: a rail with a post at its start. */
function fence(st: Stage2D, ox: number, oy: number, s: number, [a, b, c, d]: Edge, parent: Element) {
  const o = st.el('g', {}, parent);
  o.style.pointerEvents = 'none';
  st.el('path', { d: `M${ox + a * s} ${oy + b * s}L${ox + c * s} ${oy + d * s}`, stroke: '#c98a4b', 'stroke-width': 8, 'stroke-linecap': 'round' }, o);
  st.el('circle', { cx: ox + a * s, cy: oy + b * s, r: 5, fill: WOOD, stroke: INK, 'stroke-width': 1.5 }, o);
  return o;
}
const appear = (st: Stage2D, e: Element, delay = 0) => st.play(e, [{ opacity: 0, translate: '0 -18px' }, { opacity: 1, translate: '0 0' }], { duration: 260, delay, fill: 'backwards' });
/** A garden centred on cx,cy. */
function garden(st: Stage2D, cx: number, cy: number, w: number, ht: number, s: number, parent: Element, fill = DIRT, cells = rectCells(w, ht)): Garden {
  const ox = cx - w * s / 2, oy = cy - ht * s / 2;
  for (const k of cells) { const [r, c] = at(k); tile(st, ox + c * s, oy + r * s, s, fill, parent); }
  return { ox, oy, s, cells };
}
function turtle(st: Stage2D, x: number, y: number, parent: Element) {
  const o = st.g(x, y, parent), body = st.el('g', { class: 'mi-bob' }, o);
  o.classList.add('mi-ghost');
  st.paper(st.el('g', {}, body)).innerHTML = friend('Turtle', 'calm', 0.24);
  return o;
}
/** The turtle goes round the edge, one unit of fence for every step. False when the picture was replaced. */
async function walk(st: Stage2D, ctx: ToyContext, gd: Garden, parent: Element, { count = true, ms = 300 } = {}): Promise<boolean> {
  const path = edges(gd.cells), { ox, oy, s } = gd;
  const t: Piece = turtle(st, ox + path[0][0] * s, oy + path[0][1] * s, parent), tag = st.el('g', {}, parent);
  tag.style.pointerEvents = 'none';
  const across = Math.max(...gd.cells.map(k => at(k)[1] + 1));
  for (let i = 0; i < path.length; i++) {
    const e = path[i];
    await st.go(t, ox + e[2] * s, oy + e[3] * s, { ms, ease: 'linear' });
    if (!st.alive() || !parent.parentNode) return false;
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
function grow(st: Stage2D, { ox, oy, s, cells }: Garden, parent: Element, { num = true, step = 160 } = {}) {
  cells.forEach((k, i) => {
    const [r, c] = at(k), x = ox + c * s + s / 2, y = oy + r * s + s / 2, o = st.el('g', {}, parent);
    o.style.pointerEvents = 'none';
    tile(st, ox + c * s, oy + r * s, s, GRASS, o);
    if (num) { paper(st, x, y, Math.min(26, s), Math.min(24, s), WHITE, o, 8); word(st, x, y + 6, i + 1, 15, o); }
    appear(st, o, i * step);
  });
}
/** A small paper button drawn in the scene. */
function chip(st: Stage2D, text: string, fn: () => void, parent: Element) {
  return thing(st, 300, 370, 150, 46, text, fn, o => { paper(st, 0, 0, 142, 40, WHITE, o); word(st, 0, 6, text, 18, o); }, parent);
}

// ---------- Explore ----------
type Topic = (st: Stage2D, ctx: ToyContext, say: Say) => void;

/** The fence: tap the garden, the turtle counts every step round the edge. */
function fenceTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  page(st, GREEN_SKY);
  let w = 4, ht = 3;
  const area = st.el('g');
  const draw = () => {
    area.replaceChildren();
    const layer = st.el('g', {}, area);
    let walking = false;
    const msg = st.el('g', {}, layer);
    note(st, 'Tap the garden to build the fence.', 19, msg);
    thing(st, 200, 222, w * 52 + 20, ht * 52 + 20, 'Build the fence', () => {
      if (walking) return;
      walking = true;
      const build = st.el('g', {}, layer);
      say('Count every step round the edge.');
      void walk(st, ctx, garden(st, 200, 222, w, ht, 52, build, GRASS), build).then(done => {
        if (!done) return;
        msg.replaceChildren();
        note(st, `${w} + ${ht} + ${w} + ${ht} = ${2 * (w + ht)}`, 24, msg);
        say(`The perimeter is ${2 * (w + ht)} units. Perimeter is the distance all the way round.`);
      });
    }, o => { garden(st, 0, 0, w, ht, 52, o, GRASS); }, layer);
    chip(st, 'New garden', () => {
      const old = `${w},${ht}`;
      do { w = rnd(2, 6); ht = rnd(2, 4); } while (`${w},${ht}` === old);
      ctx.sfx.tick(); draw(); say('A new garden.');
    }, area);
  };
  draw();
  say('The fence goes round the edge. Tap the garden.');
}
/** The grass: each tap plants one row. */
function grassTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  page(st, BLUE);
  let w = 4, ht = 3, rows = 0;
  const area = st.el('g');
  const draw = () => {
    area.replaceChildren();
    note(st, rows === 0 ? 'Tap the garden to plant a row.' : rows < ht ? `${rows} ${rows === 1 ? 'row' : 'rows'} of ${w} = ${rows * w}` : `${ht} rows of ${w} = ${w * ht} squares`, rows ? 24 : 19, area);
    thing(st, 200, 222, w * 52 + 20, ht * 52 + 20, 'Plant a row', () => {
      if (rows >= ht) return;
      rows++;
      ctx.sfx.tick(); draw();
      say(rows < ht ? `${rows * w} squares.` : `The area is ${w * ht} squares. Area is the space inside.`);
    }, o => {
      for (let r = 0; r < ht; r++) for (let c = 0; c < w; c++) {
        const x = -w * 26 + c * 52, y = -ht * 26 + r * 52;
        tile(st, x, y, 52, r < rows ? GRASS : DIRT, o);
        if (r >= rows) continue;
        const n = st.el('g', {}, o);
        st.el('circle', { cx: x + 39, cy: y + 15, r: 11, fill: WHITE }, n);
        word(st, x + 39, y + 20, r * w + c + 1, 14, n);
        if (r === rows - 1) appear(st, n, c * 120);
      }
    }, area);
    chip(st, 'New garden', () => {
      const old = `${w},${ht}`;
      do { w = rnd(2, 6); ht = rnd(2, 4); } while (`${w},${ht}` === old);
      rows = 0; ctx.sfx.tick(); draw(); say('A new garden.');
    }, area);
  };
  draw();
  say('The grass fills the inside. Tap the garden.');
}
/** Draw a shape: both numbers change together. */
function shapeTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  page(st, CREAM);
  const on = new Set<string>(), area = st.el('g');
  const draw = (last?: string) => {
    area.replaceChildren();
    const s = 56, ox = 200 - 3 * s, oy = 92, cells = [...on];
    note(st, cells.length ? `Area ${cells.length}  ·  Fence ${edges(cells).length}` : 'Tap squares to plant grass.', cells.length ? 24 : 19, area);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) {
      const k = `${r},${c}`;
      thing(st, ox + c * s + s / 2, oy + r * s + s / 2, s - 8, s - 8, `square ${r + 1},${c + 1}`, () => {
        if (on.has(k)) on.delete(k); else on.add(k);
        ctx.sfx.tick(); draw(k);
        const n = on.size;
        say(n ? `Area ${n} ${n === 1 ? 'square' : 'squares'}. Fence ${edges([...on]).length} units.` : 'Tap squares to plant grass.');
      }, o => {
        const t = tile(st, -s / 2, -s / 2, s, on.has(k) ? GRASS : BARE, o);
        if (k === last && on.has(k)) appear(st, t);
      }, area);
    }
    for (const e of edges(cells)) fence(st, ox, oy, s, e, area);
  };
  draw();
  say('Make any shape you like.');
}
/** Stretch the garden and watch both numbers. */
function stretchTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  page(st, GREEN_SKY);
  let w = 3, ht = 2;
  const area = st.el('g');
  const draw = () => {
    area.replaceChildren();
    const s = 44, ox = 54, oy = 120;
    note(st, `Area ${w * ht}  ·  Fence ${2 * (w + ht)}`, 24, area);
    const cells = rectCells(w, ht);
    for (const k of cells) { const [r, c] = at(k); tile(st, ox + c * s, oy + r * s, s, GRASS, area); }
    for (const e of edges(cells)) fence(st, ox, oy, s, e, area);
    const peg = (x: number, y: number, label: string, turn: number, fn: () => void) => thing(st, x, y, 48, 48, label, () => {
      fn(); ctx.sfx.tick(); draw();
      say(`${w} across, ${ht} down. Area ${w * ht}. Fence ${2 * (w + ht)}.`);
    }, o => {
      const b = st.paper(st.el('g', { class: 'mi-bob' }, o));
      st.el('circle', { r: 23, fill: ACTION, stroke: INK, 'stroke-width': 2.5 }, b);
      st.el('path', { d: 'M-10 -5H1V-12L14 0L1 12V5H-10Z', fill: WHITE, transform: `rotate(${turn})` }, b);
    }, area);
    peg(ox + w * s + 34, oy + ht * s / 2, w < 6 ? 'Wider' : 'Narrow again', w < 6 ? 0 : 180, () => { w = w < 6 ? w + 1 : 1; });
    peg(ox + w * s / 2, oy + ht * s + 34, ht < 4 ? 'Taller' : 'Short again', ht < 4 ? 90 : 270, () => { ht = ht < 4 ? ht + 1 : 1; });
    chip(st, 'Square', () => {
      const n = Math.min(4, w);
      w = ht = n; ctx.sfx.tick(); draw();
      say(`A square has four equal sides. ${n} + ${n} + ${n} + ${n} = ${4 * n}.`);
    }, area);
  };
  draw();
  say('Stretch the garden. Watch both numbers.');
}

const TOPICS: [string, Topic][] = [['Fence', fenceTopic], ['Grass', grassTopic], ['Shape', shapeTopic], ['Stretch', stretchTopic]];

export function sceneExplore(ctx: ToyContext, speak: (text: string) => void): { el: HTMLElement; destroy(): void } {
  const out = h('p', { class: 'text-center font-display font-bold text-lg min-h-14', role: 'scene-say' });
  out.setAttribute('aria-live', 'polite');
  const holder = h('div');
  let st: Stage2D | undefined;
  const tabs = TOPICS.map(([name], i) => button(name, () => show(i), PLAIN, 'scene-topic'));
  function show(topic: number) {
    st?.destroy();
    const made = st = createStage();
    let ready = false; // the first line is shown, not spoken
    const say: Say = text => { if (!made.alive()) return; out.textContent = text; if (ready) speak(text); };
    holder.replaceChildren(made.root);
    TOPICS[topic][1](made, ctx, say);
    ready = true;
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === topic)));
  }
  show(0);
  const el = h('div', { class: 'flex flex-col gap-2 w-full min-w-0' }, h('div', { class: 'grid grid-flow-col auto-cols-fr gap-2' }, ...tabs), holder, out);
  return { el, destroy: () => st?.destroy() };
}

// ---------- Challenge ----------
// The question sits above the picture. Nothing moves to the answer before Check.
interface Game {
  answer(): string | null;
  reset(): void;
  /** Acts the right answer out in the picture; resolves when it has finished. */
  show(): Promise<unknown>;
}
interface Built { st: Stage2D; ctx: ToyContext; q: AreaQuestion }

/** The picture answers: signs or gardens with a glow round the chosen one. */
function chooser({ st, ctx }: Built) {
  const picks = new Map<string, Element>();
  let chosen: string | null = null;
  const lit = (v: string | null) => picks.forEach((e, key) => e.setAttribute('aria-pressed', String(key === v)));
  return {
    add(value: string, x: number, y: number, w: number, ht: number, draw: (o: Element) => void) {
      const o = thing(st, x, y, w, ht, value, () => { chosen = value; lit(value); ctx.sfx.tick(); }, draw);
      o.classList.replace('sh-pick', 'tm-pick');
      o.setAttribute('data-role', 'choice');
      o.setAttribute('aria-pressed', 'false');
      picks.set(value, o);
    },
    answer: () => chosen,
    reset() { chosen = null; lit(null); },
    light: lit,
  };
}
/** A row of paper signs, one for each option. */
function signs(b: Built, ch: ReturnType<typeof chooser>, y = 352) {
  const { st, q } = b, two = q.options.length === 2, w = two ? 132 : 68;
  q.options.forEach((v, i) => ch.add(v, two ? 130 + i * 160 : 110 + i * 80, y, w + 6, 56, o => {
    const face = st.el('g', { class: 'mi-bob' }, o);
    paper(st, 0, 0, w, 52, WHITE, face);
    word(st, 0, 8, v, two || v.length < 4 ? 24 : 18, face);
  }));
}
const gameOf = (ch: ReturnType<typeof chooser>, q: AreaQuestion, act: () => Promise<unknown>): Game => ({
  answer: ch.answer,
  reset: ch.reset,
  show() { ch.light(q.target); return act(); },
});

function wordGame(b: Built): Game {
  const { st, ctx, q } = b, ch = chooser(b), area = st.el('g');
  const gd = garden(st, 200, 196, 4, 3, 48, area);
  // The picture shows what the words in the question talk about.
  if (q.target === 'Area') grow(st, gd, area, { num: false, step: 90 }); else void walk(st, ctx, gd, area, { count: false, ms: 220 });
  signs(b, ch);
  return gameOf(ch, q, async () => {});
}
function areaGame(b: Built): Game {
  const { st, q } = b, ch = chooser(b), area = st.el('g'), g = q.grid!;
  const gd = garden(st, 200, 198, g.cols, g.rows, Math.min(48, 300 / g.cols), area, GRASS, g.cells);
  signs(b, ch);
  return gameOf(ch, q, () => { grow(st, gd, area); return st.wait(gd.cells.length * 160 + 300); });
}
function perimGame(b: Built): Game {
  const { st, ctx, q } = b, ch = chooser(b), area = st.el('g'), g = q.grid!;
  const gd = garden(st, 200, 208, g.cols, g.rows, Math.min(48, 300 / g.cols), area, GRASS, g.cells);
  const waiting = turtle(st, gd.ox, gd.oy, area);
  signs(b, ch);
  return gameOf(ch, q, () => { waiting.remove(); return walk(st, ctx, gd, area, { ms: 220 }); });
}
/** A plot with its side lengths written on it. */
function sidesGame(b: Built): Game {
  const { st, q } = b, ch = chooser(b), area = st.el('g'), [l, w] = q.sides!;
  const u = Math.min(26, 198 / Math.max(l, w)), across = l * u, down = w * u, ox = 200 - across / 2, oy = 208 - down / 2;
  paper(st, 200, 208, across, down, GRASS, area, 6);
  const label = (x: number, y: number, n: number) => { paper(st, x, y - 2, 88, 40, WHITE, area); word(st, x, y + 6, `${n} cm`, 22, area); };
  label(200, oy - 28, l);
  label(ox + across + (ox + across > 310 ? -50 : 50), 208, w);
  signs(b, ch);
  return gameOf(ch, q, () => {
    const list: Edge[] = [[0, 0, across, 0], [across, 0, across, down], [across, down, 0, down], [0, down, 0, 0]];
    list.forEach((e, i) => appear(st, fence(st, ox, oy, 1, e, area), i * 350));
    return st.wait(1700);
  });
}
/** Four gardens; the option "3 by 4" is 3 squares across and 4 down. */
function whichGame(b: Built): Game {
  const { st, ctx, q } = b, ch = chooser(b), plots = new Map<string, { o: Element; gd: Garden }>();
  q.options.forEach((v, i) => {
    const [w, ht] = v.split(' by ').map(Number), x = 108 + (i % 2) * 184, y = 158 + Math.floor(i / 2) * 138;
    ch.add(v, x, y, 170, 124, o => { plots.set(v, { o, gd: garden(st, 0, 0, w, ht, Math.min(26, 156 / w, 112 / ht), o, GRASS) }); });
  });
  return gameOf(ch, q, () => {
    const { o, gd } = plots.get(q.target)!;
    if (q.kind !== 'whichArea') return walk(st, ctx, gd, o, { ms: 200, count: false });
    grow(st, gd, o, { step: 90 });
    return st.wait(gd.cells.length * 90 + 300);
  });
}

const GAMES: Record<AreaQuestion['kind'], [string, (b: Built) => Game]> = {
  word: [CREAM, wordGame],
  areaGrid: [BLUE, areaGame],
  perimGrid: [GREEN_SKY, perimGame],
  perimSides: [CREAM, sidesGame],
  whichArea: [BLUE, whichGame],
  whichPerim: [GREEN_SKY, whichGame],
};

function build(el: HTMLElement, q: AreaQuestion, ctx: ToyContext) {
  const st = createStage();
  const [sky, make] = GAMES[q.kind];
  const { pip } = page(st, sky);
  const game = make({ st, ctx, q });
  // The empty top of the page is cut off to keep Check in reach.
  st.svg.setAttribute('viewBox', '0 36 400 364');
  const root = h('div', { class: 'w-full min-w-0 max-w-[640px] mx-auto' }, st.root);
  el.append(root);
  return { st, pip: pip as Hoho, game, root, destroy: () => { st.destroy(); root.remove(); } };
}

export function gameChallenge(el: HTMLElement, q: AreaQuestion, ctx: ToyContext): ChallengeView<string | null> {
  const { st, pip, game, destroy } = build(el, q, ctx);
  let done: Promise<void> | undefined;
  return {
    // Check calls this: the page acts a right answer out, then Hoho reacts.
    getAnswer: () => {
      const v = game.answer();
      if (v === q.target) done = game.show().then(() => { if (st.alive()) st.win(200, 200, pip); });
      else if (v !== null) { done = undefined; sad(st, pip); shake(st, st.svg); }
      return v;
    },
    settle: () => done,
    hasAnswer: () => game.answer() !== null,
    reset: () => game.reset(),
    destroy,
  };
}

/** "Show me": the page fills in the right answer. */
export function gameShow(el: HTMLElement, q: AreaQuestion, ctx: ToyContext) {
  const made = build(el, q, ctx);
  made.st.root.style.pointerEvents = 'none';
  void made.game.show();
  return { box: made.root, view: { destroy: made.destroy } };
}
