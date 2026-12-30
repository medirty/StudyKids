// Grade 2 in mode main: fold paper, blow a pinwheel, put a frog by the pond mirror. The pictures
// are the buttons, and every drawing is made again from what the child did, so turning the device keeps it.
import type { ToyContext, View } from '../../../core/types';
import { button, h } from '../../../ui/dom';
import { L } from '../measureIt/art';
import { fitted } from '../measureIt/grade1';
import { tap } from '../measureIt/rest';
import { createStage, type Piece, type Stage2D } from '../measureIt/stage';
import { guide, scene, type Page } from '../patterns/grade1';
import { GRID, cellName, hasSymmetry, mirrorDistance, reflectCell, type Axis, type Cell } from './shared';

const INK = '#3a2a24';
type Say = (text: string) => void;

/** A paper disc or tag with words on it. */
function tag(st: Stage2D, x: number, y: number, text: string | number, size: number, parent: Element) {
  const t = st.g(x, y, parent);
  t.style.pointerEvents = 'none';
  st.el('rect', { x: -size / 2, y: -size / 2, width: size, height: size, rx: 8, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, t);
  st.el('text', { y: size / 5, 'font-size': size * 0.55, fill: INK }, t, text);
  return t;
}
/** A round paper button standing in the scene. */
export function disc(st: Stage2D, x: number, y: number, r: number, text: string, label: string, parent: Element, fn: () => void) {
  const o = st.g(x, y, parent);
  st.el('circle', { class: 'mi-ring', r: r + 6 }, o);
  const face = st.paper(st.el('g', { class: 'mi-bob' }, o));
  st.el('circle', { r, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, face);
  st.el('text', { y: r * 0.37, 'font-size': r * 1.1, fill: INK }, face, text);
  return tap(o, label, fn) as Piece;
}

// ---------- a paper shape that folds ----------
const unit = (rows: string[]) => Math.min(38, Math.floor(160 / rows.length));
/** The paper shape and its fold lines in the middle of (x, y), `k` times their own size. */
export function sheet(st: Stage2D, rows: string[], x: number, y: number, k: number, parent: Element) {
  const U = unit(rows), w = rows[0].length * U, ht = rows.length * U;
  const layer = st.el('g', { transform: `translate(${x} ${y}) scale(${k})` }, parent);
  const o = st.g(0, 0, layer);
  const half = (axis: Axis | null, far: boolean) => {
    const group = st.el('g', {}, o);
    rows.forEach((line, r) => [...line].forEach((ch, c) => {
      if (ch !== '#') return;
      let x = c * U - w / 2, y = r * U - ht / 2, cw = U, chh = U;
      if (axis === 'vertical') { const a = far ? Math.max(x, 0) : x, b = far ? x + cw : Math.min(x + cw, 0); if (b <= a) return; x = a; cw = b - a; }
      if (axis === 'horizontal') { const a = far ? Math.max(y, 0) : y, b = far ? y + chh : Math.min(y + chh, 0); if (b <= a) return; y = a; chh = b - a; }
      st.el('rect', { x, y, width: cw, height: chh, rx: 3, fill: '#ff8a3c', stroke: INK, 'stroke-width': 2 }, group);
    }));
    return group;
  };
  const open = () => { o.replaceChildren(); half(null, false); };
  open();
  return {
    open,
    /** The dashed line the paper folds along. */
    line(axis: Axis) {
      const v = axis === 'vertical', dx = w / 2 + 14, dy = ht / 2 + 14;
      return st.el('line', {
        x1: v ? 0 : -dx, y1: v ? -dy : 0, x2: v ? 0 : dx, y2: v ? dy : 0,
        stroke: '#d8423a', 'stroke-width': 4, 'stroke-dasharray': '8 7', 'stroke-linecap': 'round', 'pointer-events': 'none',
      }, layer);
    },
    async fold(axis: Axis, ms = 1100) {
      o.replaceChildren();
      half(axis, false);
      const flap = half(axis, true);
      flap.dataset.role = 'flap';
      flap.style.transformOrigin = '0px 0px';
      const end = axis === 'vertical' ? '-1 1' : '1 -1', mid = axis === 'vertical' ? '.05 1.12' : '1.12 .05';
      flap.querySelectorAll('rect').forEach(e => { e.setAttribute('fill', '#ffd766'); e.setAttribute('fill-opacity', '.8'); });
      flap.style.scale = end;
      st.play(flap, [{ scale: '1 1' }, { scale: mid }, { scale: end }], { duration: ms, easing: 'ease-in-out' });
      await st.wait(ms);
    },
  };
}

// ---------- a pinwheel ----------
/** A pinwheel of `n` blades that has already made `done` steps. `count` says where the counting tags go. */
export function wheel(st: Stage2D, n: number, mark: boolean, at: { x: number; y: number; k: number }, count: (i: number) => [number, number], parent: Element, done = 0) {
  const o = st.g(0, 0, st.el('g', { transform: `translate(${at.x} ${at.y}) scale(${at.k})` }, parent));
  st.el('circle', { class: 'mi-ring', r: 96 }, o);
  st.el('rect', { x: -6, y: 0, width: 12, height: 130, fill: '#9a6038', stroke: INK, 'stroke-width': 2.5 }, o);
  const blades = st.paper(st.el('g', {}, o));
  for (let i = 0; i < n; i++) {
    st.el('path', { d: 'M0 0 C4 -40 24 -92 54 -76 C58 -46 30 -20 0 0Z', fill: mark && i === 0 ? '#ffcf3f' : '#4fb3ea', stroke: INK, 'stroke-width': 2.5, transform: `rotate(${i * 360 / n})`, 'data-role': 'blade' }, blades);
  }
  st.el('circle', { r: 12, fill: '#fffdf7', stroke: INK, 'stroke-width': 3 }, o);
  st.el('circle', { r: 92, fill: 'transparent' }, o);
  let k = done;
  const counted = (i: number) => tag(st, ...count(i), i + 1, 38, parent);
  blades.style.rotate = `${k * 360 / n}deg`;
  for (let i = 0; i < k; i++) counted(i);
  return {
    o,
    /** One step to the next match; returns how many steps so far. */
    async step(ms = 550) {
      k++;
      const to = `${k * 360 / n}deg`;
      blades.style.rotate = to;
      st.play(blades, [{ rotate: `${(k - 1) * 360 / n}deg` }, { rotate: to }], { duration: ms, easing: 'cubic-bezier(.3,1.5,.5,1)' });
      await st.wait(ms);
      if (st.alive() && o.parentNode?.parentNode?.parentNode) counted(k - 1);
      return k;
    },
  };
}

// ---------- the pond mirror ----------
/** A 6 by 6 pond with its mirror line; the squares are the buttons. */
export function pond(st: Stage2D, p: Page, axis: Axis, parent: Element, onPick: (cell: Cell) => void) {
  const C = p.tall ? 58 : 41, x0 = p.tall ? 32 : 180, y0 = p.tall ? 40 : 22;
  const mid = ([r, c]: Cell): [number, number] => [x0 + c * C + C / 2, y0 + r * C + C / 2];
  for (let i = 0; i < GRID; i++) {
    st.el('text', { x: x0 + i * C + C / 2, y: y0 - 7, 'font-size': 18, fill: INK }, parent, 'ABCDEF'[i]);
    st.el('text', { x: x0 - 14, y: y0 + i * C + C / 2 + 6, 'font-size': 18, fill: INK }, parent, i + 1);
  }
  for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) {
    const square = st.el('rect', { x: x0 + c * C + 1, y: y0 + r * C + 1, width: C - 2, height: C - 2, rx: 9, fill: (r + c) % 2 ? '#8fd0ea' : '#7cc4e4', 'data-role': 'mirror-cell', 'data-cell': cellName([r, c]) }, parent);
    tap(square, `Square ${cellName([r, c])}`, () => onPick([r, c]));
  }
  const m = C * 3, v = axis === 'vertical';
  st.el('line', {
    x1: v ? x0 + m : x0 - 6, y1: v ? y0 - 6 : y0 + m, x2: v ? x0 + m : x0 + m * 2 + 6, y2: v ? y0 + m * 2 + 6 : y0 + m,
    stroke: '#f59e0b', 'stroke-width': 6, 'stroke-dasharray': '12 7', 'stroke-linecap': 'round', 'pointer-events': 'none',
  }, parent);
  const top = st.el('g', {}, parent); // frogs and stepping stones
  top.style.pointerEvents = 'none';
  return {
    mid,
    clear: () => top.replaceChildren(),
    frog(cell: Cell, ghost = false) {
      const o = st.g(...mid(cell), top), body = st.paper(st.el('g', { transform: `scale(${C / 43})` }, o));
      const eye = (x: number) => `<ellipse cx="${x}" cy="-10" rx="3.6" ry="4.8" fill="${INK}"/><circle cx="${x + 1.2}" cy="-11.8" r="1.5" fill="#fff"/>`;
      body.innerHTML = `<ellipse cy="4" rx="17" ry="13" fill="#62c24c" ${L}/><circle cx="-9" cy="-9" r="7" fill="#62c24c" ${L}/><circle cx="9" cy="-9" r="7" fill="#62c24c" ${L}/>${eye(-9)}${eye(9)}<path d="M-7 5 Q0 11 7 5" fill="none" ${L}/>`;
      o.dataset.role = ghost ? 'reflection' : 'frog';
      if (ghost) o.style.opacity = '0.6';
      return o;
    },
    /**
     * Numbered stepping stones from a square to the mirror, or (`beyond`) from the mirror to the
     * reflection. `ms` 0 puts them all down at once. Stops if the pond was cleared meanwhile.
     */
    async stones(cell: Cell, beyond: boolean, ms: number) {
      const [r, c] = cell, i = v ? c : r, d = mirrorDistance(cell, axis), first = top.firstChild;
      for (let k = 1; k <= d; k++) {
        const j = beyond ? (i < 3 ? 2 + k : 3 - k) : (i < 3 ? i + k - 1 : i - k + 1);
        const [x, y] = mid(v ? [r, j] : [j, c]);
        if (!st.alive() || top.firstChild !== first) return;
        tag(st, x + C * 0.3, y + C * 0.3, k, 20, top);
        if (ms) await st.wait(ms);
      }
    },
  };
}

// ---------- Explore ----------
/** `alive` is false once this drawing was replaced (another tab, or the device turned). */
interface Play { st: Stage2D; p: Page; layer: Element; say: Say; ctx: ToyContext; win(): void; mood(): void; alive(): boolean; redraw(): void }
interface Topic<S> { name: string; hello: string; sky: string; start: () => S; draw: (play: Play, s: S) => void }

const PAPERS: Record<string, string[]> = {
  butterfly: ['#...#', '##.##', '#####', '.###.'], tree: ['..#..', '.###.', '#####', '..#..'],
  plus: ['..#..', '..#..', '#####', '..#..', '..#..'], cup: ['#...#', '#...#', '.###.'],
};
const LIST = Object.keys(PAPERS);

/** Fold the paper with an arrow; the little pile under it brings the next shape. */
const folding: Topic<{ i: number; axis: Axis | null }> = {
  name: 'Fold it', hello: 'Tap an arrow to fold. Do the halves match?', sky: '#dff3d8', start: () => ({ i: 0, axis: null }),
  draw({ st, p, layer, say, ctx, win, mood, alive, redraw }, s) {
    const rows = PAPERS[LIST[s.i]];
    const paper = sheet(st, rows, p.tall ? 164 : 220, p.tall ? 150 : 135, p.tall ? 1.35 : 1.3, layer);
    let busy = false, line: Element | undefined;
    if (s.axis) void paper.fold(s.axis, 1);
    const fold = async (axis: Axis) => {
      if (busy) return;
      busy = true;
      s.axis = null;
      paper.open();
      line?.remove();
      line = paper.line(axis);
      ctx.sfx.tick();
      s.axis = axis;
      await paper.fold(axis);
      if (!alive()) return;
      busy = false;
      line.remove();
      if (hasSymmetry(rows, axis)) { win(); say('Both halves match. It is a line of symmetry!'); }
      else { mood(); say('The halves stick out. Not a line of symmetry.'); }
    };
    const spots = p.tall ? [[346, 150], [164, 334]] : [[405, 80], [405, 190]];
    (['vertical', 'horizontal'] as Axis[]).forEach((axis, i) => {
      const v = axis === 'vertical';
      disc(st, spots[i][0], spots[i][1], 32, v ? '↔' : '↕', v ? 'Fold sideways' : 'Fold up', layer, () => { void fold(axis); })
        .dataset.role = `sym-${axis}`;
    });
    // A pile of paper with the next shape on top.
    const pile = st.g(p.tall ? 318 : 520, p.tall ? 414 : 135, layer);
    pile.dataset.role = 'sym-next';
    st.el('rect', { class: 'mi-ring', x: -48, y: -46, width: 96, height: 92, rx: 14 }, pile);
    const face = st.paper(st.el('g', {}, pile));
    for (const d of [8, 4, 0]) st.el('rect', { x: -40 + d, y: -38 + d, width: 76, height: 72, rx: 8, fill: '#fffdf7', stroke: INK, 'stroke-width': 2 }, face);
    const next = PAPERS[LIST[(s.i + 1) % LIST.length]];
    next.forEach((row, r) => [...row].forEach((ch, c) => {
      if (ch === '#') st.el('rect', { x: (c - row.length / 2) * 11 - 2, y: (r - next.length / 2) * 11 - 2, width: 10, height: 10, rx: 2, fill: '#ff8a3c' }, face);
    }));
    st.el('rect', { x: -44, y: -42, width: 88, height: 84, fill: 'transparent' }, pile);
    tap(pile, 'Another shape', () => { s.i = (s.i + 1) % LIST.length; s.axis = null; ctx.sfx.tick(); redraw(); say('Tap an arrow to fold. Do the halves match?'); });
  },
};

/** Tap the pinwheel to blow it one match further; the number cards change the blades. */
const spinning: Topic<{ n: number; k: number }> = {
  name: 'Spin it', hello: 'Tap the pinwheel. Watch the yellow blade and count.', sky: '#c9ecf7', start: () => ({ n: 4, k: 0 }),
  draw({ st, p, layer, say, ctx, win, alive, redraw }, s) {
    const mill = wheel(st, s.n, true, p.tall ? { x: 194, y: 182, k: 1.3 } : { x: 230, y: 128, k: 1.15 },
      i => (p.tall ? [40 + i * 61, 26] : [40, 30 + i * 46]), layer, s.k);
    let busy = false;
    mill.o.dataset.role = 'petal-next';
    tap(mill.o, 'Blow the pinwheel', async () => {
      if (busy) return;
      if (s.k === s.n) { s.k = 0; return redraw(); }
      busy = true;
      ctx.sfx.tick();
      s.k++;
      await mill.step();
      if (!alive()) return;
      busy = false;
      if (s.k === s.n) { win(); say(`A whole turn! It looked the same ${s.n} times.`); }
      else say(`Same shape again. ${s.k}.`);
    });
    [2, 3, 4, 5, 6].forEach((n, i) => {
      const o = st.g(p.tall ? 44 + i * 75 : 460 + (i % 2) * 80, p.tall ? 420 : 50 + Math.floor(i / 2) * 82, layer);
      o.classList.add('fp-card');
      o.dataset.role = `petals-${n}`;
      st.el('rect', { class: 'mi-ring', x: -37, y: -37, width: 74, height: 74, rx: 16 }, o);
      const face = st.paper(st.el('g', {}, o));
      st.el('rect', { x: -32, y: -32, width: 64, height: 64, rx: 12, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, face);
      st.el('text', { y: 11, 'font-size': 32, fill: INK }, face, n);
      o.setAttribute('aria-pressed', String(n === s.n));
      tap(o, `${n} blades`, () => { s.n = n; s.k = 0; ctx.sfx.tick(); redraw(); say('Tap the pinwheel. Watch the yellow blade and count.'); });
    });
  },
};

/** Put the frog on the water and see it in the mirror, the same number of squares away. */
const pondPlay: Topic<{ cell: Cell | null }> = {
  name: 'Pond mirror', hello: 'Tap the water to put the frog down.', sky: '#c9ecf7', start: () => ({ cell: null }),
  draw({ st, p, layer, say, ctx, win, alive }, s) {
    let busy = false;
    const water = pond(st, p, 'vertical', layer, cell => { if (!busy) { ctx.sfx.tick(); s.cell = cell; void show(350); } });
    async function show(ms: number) {
      const cell = s.cell!;
      busy = true;
      water.clear();
      water.frog(cell);
      await water.stones(cell, false, ms);
      if (!alive()) return;
      await water.stones(cell, true, ms);
      if (!alive()) return;
      const image = reflectCell(cell, 'vertical'), d = mirrorDistance(cell, 'vertical'), squares = `${d} square${d === 1 ? '' : 's'}`;
      water.frog(image, true);
      busy = false;
      if (!ms) return;
      win();
      say(`${cellName(cell)} is ${squares} from the mirror. Its reflection is ${squares} on the other side: ${cellName(image)}.`);
    }
    if (s.cell) void show(0);
  },
};

const TOPICS = [folding, spinning, pondPlay] as unknown as Topic<object>[];

export function grade2Explore(el: HTMLElement, ctx: ToyContext): View {
  const out = h('p', { class: 'text-center font-display font-bold text-lg', role: 'scene-say' });
  out.setAttribute('aria-live', 'polite');
  const holder = h('div', { class: 'mi-page' });
  let topic = 0;
  let st: Stage2D | undefined;
  const say: Say = text => { out.textContent = text; if (ctx.autoRead) void ctx.speech.speak(text).catch(() => {}); };
  // Tapping the same tab again starts its scene over.
  const tabs = TOPICS.map((t, i) => button(t.name, () => { topic = i; ctx.sfx.tick(); show(); },
    'bg-white border-2 border-slate-300 text-slate-700 text-lg min-h-14 !px-2', 'scene-topic'));
  function show() {
    st?.destroy();
    const page = st = createStage();
    holder.replaceChildren(page.root);
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === topic)));
    const t = TOPICS[topic], state = t.start();
    out.textContent = t.hello;
    if (ctx.autoRead) void ctx.speech.speak(t.hello).catch(() => {});
    const redraw: () => void = fitted(page, p => {
      const layer = scene(page, p, t.sky, 500, 300);
      let hoho: ReturnType<typeof guide> | undefined;
      t.draw({
        st: page, p, layer, say, ctx, redraw: () => redraw(),
        alive: () => page.alive() && !!layer.parentNode,
        win: () => page.win(p.W / 2, p.H * 0.35, hoho),
        mood: () => hoho?.mood('hmm'),
      }, state);
      hoho = guide(page, p);
    });
  }
  const tabRow = h('div', { class: 'mi-tabs grid gap-2' }, ...tabs);
  tabRow.style.gridTemplateColumns = 'repeat(3, minmax(0, 1fr))';
  const explore = h('div', { class: 'mi-explore flex flex-col gap-2 w-full min-w-0' }, tabRow, holder, out, h('div', { class: 'mi-tools' }));
  const root = h('div', { class: 'mi-root w-full min-w-0 max-w-[640px] mx-auto' }, explore);
  el.append(root);
  show();
  return { destroy: () => { st?.destroy(); root.remove(); } };
}
