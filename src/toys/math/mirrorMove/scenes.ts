// Mirror & Move as pop-up book scenes (approved mockup phase2-mirror-popup.html).
// Grade 1 turns a block into its hole, grades 2 and 3 fold paper and use a pond mirror, grade 2 also blows a pinwheel.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { MirrorQuestion } from '../../../packs/math/mirrorMove';
import { button, h } from '../../../ui/dom';
import { L } from '../measureIt/art';
import { chooser, sign, tap } from '../measureIt/rest';
import { createStage, type Piece, type Stage2D } from '../measureIt/stage';
import {
  GRID, SHAPE_NAMES, SOLIDS, cellName, hasSymmetry, inSentence, mirrorDistance, reflectCell, turnCells, type Axis, type Cell,
} from './shared';

const PLAIN = 'bg-white border-2 border-slate-300 text-slate-700 text-lg min-h-14 !px-2';
const INK = '#3a2a24';
const row = (...kids: HTMLElement[]) => h('div', { class: 'grid grid-flow-col auto-cols-fr gap-2' }, ...kids);
const column = (...kids: HTMLElement[]) => h('div', { class: 'flex flex-col gap-2 w-full min-w-0' }, ...kids);
const press = (b: HTMLButtonElement, on: boolean) => { b.setAttribute('aria-pressed', String(on)); return b; };
type Hoho = ReturnType<Stage2D['hohoAt']>;
type Say = (text: string) => void;

function meadow(st: Stage2D, sky: string) {
  st.el('rect', { width: 400, height: 300, fill: sky });
  st.piece(`<path d="M-10 262 V210 C60 170 130 220 200 196 C280 165 340 215 410 190 V262Z" fill="#b5e39a" ${L}/>`, 80);
  st.piece(`<path d="M-10 258 Q100 246 200 256 T410 254 V310 H-10Z" fill="#86c763" ${L}/>`, 0);
  st.el('rect', { width: 400, height: 300, fill: '#fffaf0', opacity: 0.45 });
}
const BLUE_SKY = '#c9ecf7', PALE_GREEN = '#dff3d8';
const guide = (st: Stage2D, x = 44, y = 296) => st.hohoAt(x, y, 0.62);
function sad(st: Stage2D, pip: Hoho) { if (st.alive()) pip.mood('hmm'); }

/** A paper disc or tag with words on it. */
function tag(st: Stage2D, x: number, y: number, text: string | number, size = 40) {
  const t = st.g(x, y);
  t.style.pointerEvents = 'none';
  st.el('rect', { x: -size / 2, y: -size / 2, width: size, height: size, rx: 8, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, t);
  st.el('text', { y: size / 5, 'font-size': size * 0.55, fill: INK }, t, text);
  return t;
}

// ---------- shapes made of paper blocks ----------
function cells(st: Stage2D, parent: Element, shape: Cell[], U: number, fill: string) {
  const ht = Math.max(...shape.map(c => c[0])) + 1, w = Math.max(...shape.map(c => c[1])) + 1;
  for (const [r, k] of shape) st.el('rect', { x: (k - w / 2) * U + 1, y: (r - ht / 2) * U + 1, width: U - 2, height: U - 2, rx: 6, fill, stroke: INK, 'stroke-width': 2.5 }, parent);
}
function block(st: Stage2D, x: number, y: number, shape: Cell[], U = 28) {
  const o = st.g(x, y), body = st.paper(st.el('g', {}, o));
  cells(st, body, shape, U, '#4fb3ea');
  return Object.assign(o, {
    async turnTo(next: Cell[], ms = 420) {
      body.replaceChildren();
      cells(st, body, next, U, '#4fb3ea');
      st.play(body, [{ rotate: '-90deg' }, { rotate: '0deg' }], { duration: ms, easing: 'cubic-bezier(.3,1.6,.5,1)' });
      await st.wait(ms);
    },
  });
}
/** A wooden board with a hole the shape of `shape`. */
function hole(st: Stage2D, x: number, y: number, shape: Cell[]) {
  const o = st.g(x, y);
  st.el('rect', { x: -70, y: -70, width: 140, height: 140, rx: 16, fill: '#d9a25f', stroke: INK, 'stroke-width': 2.5 }, st.paper(st.el('g', {}, o)));
  cells(st, o, shape, 28, '#6b4426');
}
const shake = async (st: Stage2D, o: Piece) => {
  const [x, y] = o._p;
  await st.go(o, x + 14, y, { ms: 90 });
  await st.go(o, x - 14, y, { ms: 90 });
  await st.go(o, x, y, { ms: 160 });
};
const sameShape = (a: Cell[], b: Cell[]) => JSON.stringify(turnCells(a, 0)) === JSON.stringify(turnCells(b, 0));

// ---------- a paper shape that folds ----------
const CX = 215, CY = 150;
const unit = (rows: string[]) => Math.min(38, Math.floor(160 / rows.length));
function paper(st: Stage2D, rows: string[]) {
  const U = unit(rows), w = rows[0].length * U, ht = rows.length * U;
  const o = st.g(CX, CY);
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
  return Object.assign(o, {
    open,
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
  });
}
function foldLine(st: Stage2D, axis: Axis, rows: string[]) {
  const U = unit(rows), w = rows[0].length * U / 2 + 14, ht = rows.length * U / 2 + 14, v = axis === 'vertical';
  return st.el('line', {
    x1: v ? CX : CX - w, y1: v ? CY - ht : CY, x2: v ? CX : CX + w, y2: v ? CY + ht : CY,
    stroke: '#d8423a', 'stroke-width': 4, 'stroke-dasharray': '8 7', 'stroke-linecap': 'round', 'pointer-events': 'none',
  });
}

// ---------- a pinwheel ----------
function wheel(st: Stage2D, n: number, mark: boolean) {
  const o = st.g(215, 128);
  st.el('rect', { x: -6, y: 0, width: 12, height: 150, fill: '#9a6038', stroke: INK, 'stroke-width': 2.5 }, o);
  const blades = st.paper(st.el('g', {}, o));
  for (let i = 0; i < n; i++) {
    st.el('path', { d: 'M0 0 C4 -40 24 -92 54 -76 C58 -46 30 -20 0 0Z', fill: mark && i === 0 ? '#ffcf3f' : '#4fb3ea', stroke: INK, 'stroke-width': 2.5, transform: `rotate(${i * 360 / n})`, 'data-role': 'blade' }, blades);
  }
  st.el('circle', { r: 12, fill: '#fffdf7', stroke: INK, 'stroke-width': 3 }, o);
  let k = 0;
  return {
    /** One step to the next match; returns how many steps so far. */
    async step(ms = 550) {
      k++;
      const to = `${k * 360 / n}deg`;
      blades.style.rotate = to;
      st.play(blades, [{ rotate: `${(k - 1) * 360 / n}deg` }, { rotate: to }], { duration: ms, easing: 'cubic-bezier(.3,1.5,.5,1)' });
      await st.wait(ms);
      if (st.alive()) tag(st, 30 + (k - 1) * 46, 28, k, 38);
      return k;
    },
  };
}

// ---------- the pond mirror ----------
const P0 = 104, Q0 = 26, C = 43;
const mid = ([r, c]: Cell): [number, number] => [P0 + c * C + C / 2, Q0 + r * C + C / 2];
const cellAt = (name: string): Cell => [Number(name.slice(1)) - 1, 'ABCDEF'.indexOf(name[0])];
function frog(st: Stage2D, cell: Cell, ghost = false) {
  const o = st.g(...mid(cell)), body = st.paper(st.el('g', {}, o));
  const eye = (x: number) => `<ellipse cx="${x}" cy="-10" rx="3.6" ry="4.8" fill="${INK}"/><circle cx="${x + 1.2}" cy="-11.8" r="1.5" fill="#fff"/>`;
  body.innerHTML = `<ellipse cy="4" rx="17" ry="13" fill="#62c24c" ${L}/><circle cx="-9" cy="-9" r="7" fill="#62c24c" ${L}/><circle cx="9" cy="-9" r="7" fill="#62c24c" ${L}/>${eye(-9)}${eye(9)}<path d="M-7 5 Q0 11 7 5" fill="none" ${L}/>`;
  o.dataset.role = ghost ? 'reflection' : 'frog';
  o.style.pointerEvents = 'none';
  if (ghost) o.style.opacity = '0.6';
  return o;
}
function pond(st: Stage2D, axis: Axis, onPick: (cell: Cell) => void) {
  st.el('rect', { width: 400, height: 300, fill: BLUE_SKY });
  for (let i = 0; i < GRID; i++) {
    st.el('text', { x: P0 + i * C + C / 2, y: 19, 'font-size': 16, fill: INK }, st.svg, 'ABCDEF'[i]);
    st.el('text', { x: P0 - 13, y: Q0 + i * C + C / 2 + 6, 'font-size': 16, fill: INK }, st.svg, i + 1);
  }
  for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) {
    const square = st.el('rect', { x: P0 + c * C + 1, y: Q0 + r * C + 1, width: C - 2, height: C - 2, rx: 9, fill: (r + c) % 2 ? '#8fd0ea' : '#7cc4e4', 'data-role': 'mirror-cell', 'data-cell': cellName([r, c]) });
    tap(square, `Square ${cellName([r, c])}`, () => onPick([r, c]));
  }
  const m = C * 3, v = axis === 'vertical';
  st.el('line', {
    x1: v ? P0 + m : P0 - 6, y1: v ? Q0 - 6 : Q0 + m, x2: v ? P0 + m : P0 + m * 2 + 6, y2: v ? Q0 + m * 2 + 6 : Q0 + m,
    stroke: '#f59e0b', 'stroke-width': 6, 'stroke-dasharray': '12 7', 'stroke-linecap': 'round', 'pointer-events': 'none',
  });
  return st.hohoAt(46, 292, 0.62);
}
/** Numbered stepping stones from a square to the mirror, or (`beyond`) from the mirror to the reflection. */
async function stones(st: Stage2D, cell: Cell, axis: Axis, beyond: boolean, ms: number) {
  const [r, c] = cell, i = axis === 'vertical' ? c : r, d = mirrorDistance(cell, axis);
  for (let k = 1; k <= d; k++) {
    const j = beyond ? (i < 3 ? 2 + k : 3 - k) : (i < 3 ? i + k - 1 : i - k + 1);
    const [x, y] = mid(axis === 'vertical' ? [r, j] : [j, c]);
    if (!st.alive()) return;
    tag(st, x + 13, y + 13, k, 20);
    await st.wait(ms);
  }
}

// ---------- Explore ----------
function turnTopic(st: Stage2D, ctx: ToyContext, say: Say): HTMLElement {
  let name = SHAPE_NAMES[0], turns = 1, busy = false;
  let piece: ReturnType<typeof block>, pip: Hoho;
  const chips = h('div', { class: 'grid grid-cols-4 gap-2' });
  const draw = () => {
    st.svg.querySelectorAll(':scope > :not(defs)').forEach(e => e.remove());
    meadow(st, BLUE_SKY);
    pip = guide(st);
    hole(st, 292, 150, SOLIDS[name]);
    piece = block(st, 130, 140, turnCells(SOLIDS[name], turns));
    st.el('rect', { x: -65, y: -65, width: 130, height: 130, fill: 'transparent' }, piece);
    tap(piece, 'Turn the block', () => { void turn(); });
    chips.replaceChildren(...SHAPE_NAMES.map(n => shapeButton(n, n === name, () => { name = n; turns = 1; busy = false; draw(); ctx.sfx.tick(); })));
    say('Turn the block. Can it fit in the hole?');
  };
  const turn = async () => {
    if (busy) return;
    busy = true;
    const target = piece;
    turns = (turns + 1) % 4;
    ctx.sfx.tick();
    await target.turnTo(turnCells(SOLIDS[name], turns));
    if (!st.alive() || target !== piece) return;
    if (sameShape(turnCells(SOLIDS[name], turns), SOLIDS[name])) {
      await st.go(target, 292, 150, { ms: 700 });
      if (target !== piece) return;
      st.win(292, 130, pip);
      say(`It fits! Turning did not change the ${inSentence(name)}.`);
    } else say(`Still the ${inSentence(name)}, only turned. Turn again.`);
    busy = false;
  };
  draw();
  return column(row(button('🔄 Turn it', () => { void turn(); }, PLAIN, 'turn-it')), chips);
}
function shapeButton(name: string, on: boolean, onTap: () => void) {
  const shape = SOLIDS[name], ht = Math.max(...shape.map(c => c[0])) + 1, w = Math.max(...shape.map(c => c[1])) + 1;
  const b = button('', onTap, PLAIN, `shape-${name}`);
  b.innerHTML = `<svg viewBox="-32 -32 64 64" class="w-full h-11" aria-hidden="true">${shape.map(([r, k]) => `<rect x="${(k - w / 2) * 15}" y="${(r - ht / 2) * 15}" width="14" height="14" rx="3" fill="#4fb3ea" stroke="${INK}" stroke-width="1.5"/>`).join('')}</svg>`;
  b.setAttribute('aria-label', name);
  b.classList.add('mm-chip');
  return press(b, on);
}

const PAPERS: Record<string, string[]> = {
  butterfly: ['#...#', '##.##', '#####', '.###.'], tree: ['..#..', '.###.', '#####', '..#..'],
  plus: ['..#..', '..#..', '#####', '..#..', '..#..'], cup: ['#...#', '#...#', '.###.'],
  H: ['#.#', '###', '#.#'], flag: ['###.', '###.', '#...', '#...'], stairs: ['#..', '##.', '###'], ring: ['###', '#.#', '###'],
};
function foldTopic(st: Stage2D, stage: number, ctx: ToyContext, say: Say): HTMLElement {
  const list = stage === 2 ? ['butterfly', 'tree', 'plus', 'cup'] : ['butterfly', 'H', 'flag', 'stairs', 'plus', 'ring'];
  let i = 0, busy = false, page = 0;
  let sheet: ReturnType<typeof paper>, pip: Hoho;
  const draw = () => {
    page++;
    busy = false;
    st.svg.querySelectorAll(':scope > :not(defs)').forEach(e => e.remove());
    meadow(st, PALE_GREEN);
    pip = guide(st);
    sheet = paper(st, PAPERS[list[i]]);
    say('Fold the paper. Do the two halves match?');
  };
  const fold = (axis: Axis) => async () => {
    if (busy) return;
    busy = true;
    const mine = page, rows = PAPERS[list[i]];
    sheet.open();
    const line = foldLine(st, axis, rows);
    ctx.sfx.tick();
    await sheet.fold(axis);
    if (!st.alive() || mine !== page) return;
    if (hasSymmetry(rows, axis)) { st.win(CX, CY, pip); say('Both halves match. It is a line of symmetry!'); }
    else { sad(st, pip); say('The halves stick out. Not a line of symmetry.'); }
    line.remove();
    busy = false;
  };
  draw();
  return column(
    row(button('↔ Fold sideways', () => { void fold('vertical')(); }, PLAIN, 'sym-vertical'), button('↕ Fold up', () => { void fold('horizontal')(); }, PLAIN, 'sym-horizontal')),
    row(button('Another shape', () => { i = (i + 1) % list.length; draw(); ctx.sfx.tick(); }, PLAIN, 'sym-next')));
}

function spinTopic(st: Stage2D, ctx: ToyContext, say: Say): HTMLElement {
  let n = 4, k = 0, busy = false, page = 0;
  let mill: ReturnType<typeof wheel>, pip: Hoho;
  const chips = h('div', { class: 'grid grid-cols-5 gap-2' });
  const draw = () => {
    page++;
    k = 0;
    busy = false;
    st.svg.querySelectorAll(':scope > :not(defs)').forEach(e => e.remove());
    meadow(st, BLUE_SKY);
    pip = guide(st);
    mill = wheel(st, n, true);
    chips.replaceChildren(...[2, 3, 4, 5, 6].map(x => press(button(String(x), () => { n = x; draw(); ctx.sfx.tick(); }, `${PLAIN} mm-chip`, `petals-${x}`), x === n)));
    say('Blow the pinwheel. Watch the yellow blade and count.');
  };
  const blow = async () => {
    if (busy) return;
    if (k === n) return draw();
    busy = true;
    const mine = page;
    ctx.sfx.tick();
    const done = await mill.step();
    if (!st.alive() || mine !== page) return;
    k = done;
    if (k === n) { st.win(215, 128, pip); say(`A whole turn! It looked the same ${n} times.`); }
    else say(`Same shape again. ${k}.`);
    busy = false;
  };
  draw();
  return column(row(button('💨 Blow', () => { void blow(); }, PLAIN, 'petal-next')), chips);
}

function pondTopic(st: Stage2D, stage: number, ctx: ToyContext, say: Say): HTMLElement {
  let axis: Axis = 'vertical', busy = false, page = 0;
  const axes = h('div', { class: 'grid grid-flow-col auto-cols-fr gap-2' });
  const draw = (cell: Cell | null) => {
    const mine = ++page;
    st.svg.querySelectorAll(':scope > :not(defs)').forEach(e => e.remove());
    const pip = pond(st, axis, c => { if (!busy) { ctx.sfx.tick(); draw(c); } });
    if (stage === 3) {
      axes.replaceChildren(
        press(button('↕ Mirror line', () => { axis = 'vertical'; busy = false; draw(null); }, `${PLAIN} mm-chip`, 'mirror-vertical'), axis === 'vertical'),
        press(button('↔ Mirror line', () => { axis = 'horizontal'; busy = false; draw(null); }, `${PLAIN} mm-chip`, 'mirror-horizontal'), axis === 'horizontal'));
    }
    if (!cell) return say('Tap the water to put the frog down.');
    busy = true;
    const line = axis, image = reflectCell(cell, line), d = mirrorDistance(cell, line), squares = `${d} square${d === 1 ? '' : 's'}`;
    frog(st, cell);
    void (async () => {
      await stones(st, cell, line, false, 350);
      if (mine !== page) return;
      await stones(st, cell, line, true, 350);
      if (!st.alive() || mine !== page) return;
      frog(st, image, true);
      st.win(...mid(image), pip);
      say(`${cellName(cell)} is ${squares} from the mirror. Its reflection is ${squares} on the other side: ${cellName(image)}.`);
      busy = false;
    })();
  };
  draw(null);
  return column(axes);
}

export function sceneExplore(stage: number, ctx: ToyContext, speak: Say): { el: HTMLElement; destroy(): void } {
  type Topic = [string, (st: Stage2D, say: Say) => HTMLElement];
  const fold: Topic = ['Fold it', (st, say) => foldTopic(st, stage, ctx, say)];
  const water: Topic = ['Pond mirror', (st, say) => pondTopic(st, stage, ctx, say)];
  const topics: Topic[] = stage === 1 ? [['Turn it', (st, say) => turnTopic(st, ctx, say)]]
    : stage === 2 ? [fold, ['Spin it', (st, say) => spinTopic(st, ctx, say)], water]
    : [fold, water];
  const out = h('p', { class: 'text-center font-display font-bold text-lg min-h-14', role: 'scene-say' });
  out.setAttribute('aria-live', 'polite');
  const holder = h('div'), tools = h('div');
  let st: Stage2D | undefined;
  const tabs = topics.length > 1 ? topics.map(([n], i) => button(n, () => show(i), PLAIN, 'scene-topic')) : [];
  function show(topic: number) {
    st?.destroy();
    const page = st = createStage();
    let ready = false; // the first line is shown, not spoken
    const say = (text: string) => { if (!page.alive()) return; out.textContent = text; if (ready) speak(text); };
    holder.replaceChildren(page.root);
    tools.replaceChildren(topics[topic][1](page, say));
    ready = true;
    tabs.forEach((b, i) => press(b, i === topic));
  }
  show(0);
  const el = column(...(tabs.length ? [row(...tabs)] : []), holder, out, tools);
  return { el, destroy: () => st?.destroy() };
}

// ---------- Challenge ----------
// The scene never gives the answer away: a wrong try only gets a gentle shake or a puzzled Hoho.
interface Game {
  tools: HTMLElement;
  answer(): string | null;
  /** Sets the answer, for "Show me". */
  choose(answer: string): void;
  /** What happens in the scene on Check. Short, so it is seen before the next question. */
  react(ok: boolean): Promise<void>;
}
type Maker = (st: Stage2D, q: MirrorQuestion, ctx: ToyContext) => Game;
const none = () => column();
const clickOn = (e: Element) => e.dispatchEvent(new Event('click'));

/** Two hanging signs or four boxes: the picture is the answer button. */
function picks(st: Stage2D, ctx: ToyContext, keys: string[], make: (key: string, i: number, pick: () => void) => SVGElement) {
  const ch = chooser(ctx);
  const made = new Map(keys.map((key, i) => {
    const e = ch.add(key, pick => make(key, i, pick));
    (e as SVGElement).dataset.role = 'game-pick';
    return [key, e] as const;
  }));
  return { get: ch.get, choose: (key: string) => { const e = made.get(key); if (e) clickOn(e); } };
}

const fitGame: Maker = (st, q, ctx) => {
  const view = q.view as Extract<MirrorQuestion['view'], { type: 'pair' }>;
  meadow(st, BLUE_SKY);
  const pip = guide(st);
  hole(st, 292, 150, view.a);
  const piece = block(st, 130, 140, view.b);
  const signs = picks(st, ctx, q.options, (key, i, pick) => sign(st, 150 + i * 140, 252, key, pick, 100));
  return {
    tools: none(), answer: signs.get, choose: signs.choose,
    async react(ok) {
      if (!ok) { sad(st, pip); await shake(st, piece); return; }
      const turns = [0, 1, 2, 3].find(t => sameShape(turnCells(view.b, t), view.a));
      if (turns === undefined) await shake(st, piece);
      else {
        for (let t = 1; t <= turns && st.alive(); t++) await piece.turnTo(turnCells(view.b, t), 160);
        await st.go(piece, 292, 150, { ms: 350 });
      }
      if (st.alive()) st.win(292, 130, pip);
    },
  };
};

const boxGame: Maker = (st, q, ctx) => {
  const view = q.view as Extract<MirrorQuestion['view'], { type: 'single' }>;
  meadow(st, BLUE_SKY);
  const pip = guide(st, 34, 200);
  const piece = block(st, 200, 78, view.cells, 24);
  const boxes = picks(st, ctx, q.options, (name, i, pick) => {
    const o = st.g(60 + i * 94, 238);
    st.el('rect', { class: 'mi-ring', x: -46, y: -48, width: 92, height: 100, rx: 16 }, o);
    st.el('rect', { x: -40, y: -42, width: 80, height: 88, rx: 12, fill: '#e0bd7a', stroke: INK, 'stroke-width': 2.5 }, st.paper(st.el('g', {}, o)));
    cells(st, st.el('g', {}, o), SOLIDS[name], 17, '#6b4426');
    return tap(o, `${name} box`, pick);
  });
  return {
    tools: none(), answer: boxes.get, choose: boxes.choose,
    async react(ok) {
      if (!ok) { sad(st, pip); await shake(st, piece); return; }
      const x = 60 + q.options.indexOf(q.target) * 94;
      const turns = [0, 1, 2, 3].find(t => sameShape(turnCells(view.cells, t), SOLIDS[q.target])) ?? 0;
      await st.go(piece, x, 140, { ms: 300 });
      for (let t = 1; t <= turns && st.alive(); t++) await piece.turnTo(turnCells(view.cells, t), 140);
      await st.go(piece, x, 238, { ms: 300, s: 0.7 });
      if (st.alive()) st.win(x, 200, pip);
    },
  };
};

const lineGame: Maker = (st, q, ctx) => {
  const view = q.view as Extract<MirrorQuestion['view'], { type: 'sym' }>, axis = view.line!;
  meadow(st, PALE_GREEN);
  const pip = guide(st);
  const sheet = paper(st, view.rows);
  foldLine(st, axis, view.rows);
  const signs = picks(st, ctx, q.options, (key, i, pick) => sign(st, 140 + i * 150, 265, key, pick, 90));
  return {
    tools: none(), answer: signs.get, choose: signs.choose,
    async react(ok) {
      if (!ok) { sad(st, pip); return; }
      await sheet.fold(axis, 700);
      if (st.alive()) st.win(CX, CY, pip);
    },
  };
};

/** Which lines of symmetry: two switches on the picture, one per line. */
const whichGame: Maker = (st, q, ctx) => {
  const view = q.view as Extract<MirrorQuestion['view'], { type: 'sym' }>;
  const [VERTICAL, HORIZONTAL, BOTH, NONE] = q.options;
  meadow(st, PALE_GREEN);
  const pip = guide(st);
  const sheet = paper(st, view.rows);
  const on: Record<Axis, boolean> = { vertical: false, horizontal: false };
  const switches = (['vertical', 'horizontal'] as Axis[]).map(axis => {
    const v = axis === 'vertical';
    const line = foldLine(st, axis, view.rows);
    line.setAttribute('opacity', '.25');
    const o = st.g(v ? CX : 350, v ? 38 : CY);
    st.el('circle', { class: 'mi-ring', r: 31 }, o);
    const face = st.paper(st.el('g', {}, o));
    st.el('circle', { r: 24, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, face);
    st.el('text', { y: 9, 'font-size': 26, fill: INK }, face, v ? '↕' : '↔');
    tap(o, v ? 'Line up and down' : 'Line across', () => {
      on[axis] = !on[axis];
      o.setAttribute('aria-pressed', String(on[axis]));
      line.setAttribute('opacity', on[axis] ? '1' : '.25');
      ctx.sfx.tick();
    });
    o.setAttribute('aria-pressed', 'false');
    o.dataset.role = `switch-${axis}`;
    return { axis, o };
  });
  return {
    tools: none(),
    answer: () => (on.vertical && on.horizontal ? BOTH : on.vertical ? VERTICAL : on.horizontal ? HORIZONTAL : NONE),
    choose(answer) {
      for (const { axis, o } of switches) {
        const want = answer === BOTH || answer === (axis === 'vertical' ? VERTICAL : HORIZONTAL);
        if (want !== on[axis]) clickOn(o);
      }
    },
    async react(ok) {
      if (!ok) { sad(st, pip); return; }
      for (const { axis } of switches) if (on[axis] && st.alive()) { sheet.open(); await sheet.fold(axis, 500); }
      if (st.alive()) st.win(CX, CY, pip);
    },
  };
};

const spinGame: Maker = (st, q, ctx) => {
  const view = q.view as Extract<MirrorQuestion['view'], { type: 'petals' }>;
  meadow(st, BLUE_SKY);
  const pip = guide(st);
  const mill = wheel(st, view.n, false);
  let a: number | null = null;
  const shown = h('p', { class: 'font-display font-bold text-3xl text-center self-center', role: 'spin-count', text: '?' });
  const set = (value: number) => { a = Math.min(6, Math.max(1, value)); shown.textContent = String(a); ctx.sfx.tick(); };
  return {
    tools: row(button('−', () => set((a ?? 2) - 1), PLAIN, 'spin-less'), shown, button('+', () => set((a ?? 0) + 1), PLAIN, 'spin-more')),
    answer: () => (a === null ? null : String(a)),
    choose: answer => set(Number(answer)),
    async react(ok) {
      if (!ok) { sad(st, pip); return; }
      for (let i = 0; i < view.n && st.alive(); i++) await mill.step(160);
      if (st.alive()) st.win(215, 128, pip);
    },
  };
};

const pondGame: Maker = (st, q, ctx) => {
  const view = q.view as Extract<MirrorQuestion['view'], { type: 'mirror' }>;
  let picked: Cell | null = null, mark: Piece | undefined;
  const put = (cell: Cell) => { picked = cell; mark?.remove(); mark = frog(st, cell, true); ctx.sfx.tick(); };
  const pip = pond(st, view.axis, put);
  frog(st, view.dot);
  return {
    tools: none(),
    answer: () => (picked ? cellName(picked) : null),
    choose: answer => put(cellAt(answer)),
    async react(ok) {
      await stones(st, view.dot, view.axis, false, 110);
      if (!ok) { sad(st, pip); return; }
      await stones(st, view.dot, view.axis, true, 110);
      if (!st.alive()) return;
      if (mark) mark.style.opacity = '1';
      st.win(...mid(picked!), pip);
    },
  };
};

const GAMES: Record<MirrorQuestion['kind'], Maker> = {
  sameTurned: fitGame, nameTurned: boxGame, symLine: lineGame, symWhich: whichGame, turnRepeat: spinGame, reflectPoint: pondGame,
};

function build(el: HTMLElement, q: MirrorQuestion, ctx: ToyContext) {
  const st = createStage(), game = GAMES[q.kind](st, q, ctx);
  const root = column(st.root, game.tools);
  root.classList.add('max-w-[640px]', 'mx-auto');
  el.append(root);
  return { game, destroy: () => { st.destroy(); root.remove(); } };
}

export function gameChallenge(el: HTMLElement, q: MirrorQuestion, ctx: ToyContext): ChallengeView<string | null> {
  let page = build(el, q, ctx);
  return {
    // Check calls this: the scene then shows what the child's answer does.
    getAnswer: () => {
      const a = page.game.answer();
      if (a !== null) void page.game.react(a === q.target);
      return a;
    },
    hasAnswer: () => page.game.answer() !== null,
    reset: () => { page.destroy(); page = build(el, q, ctx); },
    destroy: () => page.destroy(),
  };
}

export function gameShow(el: HTMLElement, q: MirrorQuestion, ctx: ToyContext): View {
  const page = build(el, q, ctx);
  page.game.choose(q.target);
  void page.game.react(true);
  // Pictures in the scene are buttons too, so the whole page stops listening.
  el.querySelectorAll<HTMLElement>('[data-role="scene"]').forEach(e => { e.style.pointerEvents = 'none'; });
  el.querySelectorAll<HTMLButtonElement>('button').forEach(b => { b.disabled = true; });
  return { destroy: page.destroy };
}
