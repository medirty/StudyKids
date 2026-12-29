// Chance Spinner as pop-up book scenes (approved mockup phase2-chance-popup.html).
// Grade 2 plays in mode main (grade2.ts, grade2Challenge.ts); the pages here are grade 3:
// will or might, roll a die, spin and count.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { ChanceQuestion, ChanceView } from '../../../packs/math/chanceSpinner';
import { CHANCE_WORDS, COLOUR_HEX, SPIN_COLOURS, chanceWord, type SpinColour } from './shared';
import { button, h } from '../../../ui/dom';
import { chooser, tap } from '../measureIt/rest';
import { createStage, type Piece, type Stage2D } from '../measureIt/stage';
import { grade2Challenge, grade2Show } from './grade2Challenge';
import { BLUE_SKY, PALE_GREEN, meadow, sad, type Hoho } from '../mirrorMove/page';

export const INK = '#3a2a24';
const PLAIN = 'bg-white border-2 border-slate-300 text-slate-700 text-lg min-h-14 !px-2';
/** Every colour also carries its own shape, so colour is never the only clue. */
const MARK: Record<SpinColour, string> = {
  Red: 'M0 7 C-12 -2 -8 -11 0 -4 C8 -11 12 -2 0 7Z',
  Blue: 'M0 -9 C7 0 9 7 0 8 C-9 7 -7 0 0 -9Z',
  Green: 'M-9 7 C-10 -6 2 -10 9 -8 C8 3 -1 9 -9 7Z',
  Yellow: 'M0 -10 L3 -3 L10 -3 L4 2 L6 9 L0 5 L-6 9 L-4 2 L-10 -3 L-3 -3Z',
};
type Say = (text: string) => void;
type ViewOf<T extends ChanceView['type']> = Extract<ChanceView, { type: T }>;

const rnd = (n: number) => Math.floor(Math.random() * n);
const guide = (st: Stage2D) => st.hohoAt(30, 298, 0.45);
export const hop = (st: Stage2D, e: Element) => st.play(e, [{ translate: '0 0' }, { translate: '0 -14px' }, { translate: '0 0' }], { duration: 360 });
export const shake = (st: Stage2D, e: Element) => st.play(e, [{ translate: '0 0' }, { translate: '-7px 0' }, { translate: '7px 0' }, { translate: '0 0' }], { duration: 300, iterations: 2 });
function popUp(st: Stage2D, e: Element, delay = 0) {
  st.play(e, [{ scale: '1 0', rotate: '-4deg' }, { scale: '1 1', rotate: '0deg' }], { duration: 620, delay, easing: 'cubic-bezier(.3,1.7,.5,1)', fill: 'backwards' });
}

// ---------- pieces of paper ----------
export const cut = (st: Stage2D, parent: Element = st.svg, cls = '') => st.paper(st.el('g', cls ? { class: cls } : {}, parent));
function paper(st: Stage2D, x: number, y: number, w: number, ht: number, parent: Element = st.svg) {
  const o = cut(st, parent);
  st.el('rect', { x, y, width: w, height: ht, rx: 12, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, o);
  return o;
}
export function word(st: Stage2D, x: number, y: number, t: string | number, size = 17, parent: Element = st.svg, fill = INK) {
  const e = st.el('text', { x, y, 'font-size': size, fill }, parent, t);
  e.style.pointerEvents = 'none';
  return e;
}
export function mark(st: Stage2D, c: SpinColour, parent: Element, k = 1, x = 0, y = 0) {
  const p = st.el('path', { d: MARK[c], fill: '#fffdf7', transform: `translate(${x} ${y}) scale(${k})` }, parent);
  p.style.pointerEvents = 'none';
  return p;
}
/** A paper ball of one colour. */
export function ball(st: Stage2D, x: number, y: number, c: SpinColour, r = 15, parent: Element = st.svg, delay?: number) {
  const o = st.g(x, y, parent), b = st.el('g', { class: 'mi-pop' }, o), p = cut(st, b);
  st.el('circle', { r, fill: COLOUR_HEX[c], stroke: INK, 'stroke-width': 2.5 }, p);
  mark(st, c, p, r / 15);
  o.dataset.colour = c;
  if (delay !== undefined) popUp(st, b, delay);
  return o;
}
/** A ring and a finger-sized area, for round things. */
function roundTap(st: Stage2D, o: Piece, r: number, label: string, fn: () => void) {
  o.prepend(st.el('circle', { class: 'mi-ring', r: r + 7 }, o));
  st.el('circle', { r: r + 6, fill: 'transparent' }, o);
  return tap(o, label, fn) as Piece;
}

// ---------- the spinner: a paper wheel on a stick ----------
export function wheel(st: Stage2D, cx: number, cy: number, r: number, start: SpinColour[], parent: Element = st.svg, from = 0) {
  const parts = [...start], n = parts.length, o = st.g(cx, cy, parent);
  st.el('path', { d: `M-14 ${r + 26} L-5 0 H5 L14 ${r + 26}Z`, fill: '#8a5a34', stroke: INK, 'stroke-width': 2.5 }, cut(st, o));
  st.el('circle', { r: r + 7, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, cut(st, o));
  const disc = st.g(0, 0, o);
  const at = (deg: number, d: number) => [d * Math.sin(deg * Math.PI / 180), -d * Math.cos(deg * Math.PI / 180)];
  const els = parts.map((c, i) => {
    const a = i * 360 / n, b = (i + 1) * 360 / n, [x1, y1] = at(a, r), [x2, y2] = at(b, r), [mx, my] = at(a + 180 / n, r * 0.66);
    const p = st.el('g', {}, disc);
    const slice = st.el('path', { d: `M0 0 L${x1.toFixed(2)} ${y1.toFixed(2)} A${r} ${r} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)}Z`, fill: COLOUR_HEX[c], stroke: '#fffdf7', 'stroke-width': 4 }, p);
    slice.dataset.colour = c;
    const m = mark(st, c, p, r / 55, mx, my);
    return { p, slice, m };
  });
  st.el('path', { d: `M0 ${-r + 14} L-13 ${-r - 14} H13Z`, fill: INK, stroke: '#fffdf7', 'stroke-width': 2 }, cut(st, o));
  let turn = from;
  st.place(disc, 0, 0, turn);
  return {
    parts, els,
    turn: () => turn,
    /** The colour under the pointer once the wheel stops. */
    landed: () => parts[Math.floor(((360 - turn % 360) % 360) / (360 / n))],
    paint(i: number, c: SpinColour) {
      parts[i] = c;
      els[i].slice.setAttribute('fill', COLOUR_HEX[c]);
      els[i].slice.dataset.colour = c;
      els[i].m.setAttribute('d', MARK[c]);
    },
    /** Turns the wheel so the pointer ends on a random part, and gives that colour. */
    spin(): Promise<SpinColour> {
      const i = rnd(n);
      turn = (Math.floor(turn / 360) + 4) * 360 - (i + 0.5) * 360 / n;
      return st.go(disc, 0, 0, { r: turn, ms: 1500, ease: 'cubic-bezier(.15,.7,.2,1)' }).then(() => parts[i]);
    },
  };
}
/** The big round knob that spins. */
export function knob(st: Stage2D, x: number, y: number, fn: () => void, parent: Element = st.svg) {
  const o = st.g(x, y, parent), b = cut(st, o, 'mi-bob');
  st.el('circle', { r: 30, fill: '#047857', stroke: INK, 'stroke-width': 2.5 }, b);
  st.el('path', { d: 'M-13 4 A13 13 0 1 1 6 12', fill: 'none', stroke: '#fffdf7', 'stroke-width': 5, 'stroke-linecap': 'round' }, b);
  st.el('path', { d: 'M11 4 L5 14 L16 17Z', fill: '#fffdf7' }, b);
  return roundTap(st, o, 30, 'Spin', fn);
}

const jarX = (i: number) => 110 + i * 84;
export function jar(st: Stage2D, i: number, c: SpinColour, n: number, parent: Element = st.svg) {
  const o = st.g(jarX(i), 268, parent), b = cut(st, o);
  st.el('path', { d: 'M-30 -64 H30 L26 14 Q0 22 -26 14Z', fill: '#eefaff', 'fill-opacity': 0.85, stroke: INK, 'stroke-width': 2.5 }, b);
  st.el('rect', { x: -34, y: -74, width: 68, height: 12, rx: 5, fill: COLOUR_HEX[c], stroke: INK, 'stroke-width': 2.5 }, b);
  st.el('circle', { cy: -38, r: 13, fill: COLOUR_HEX[c], stroke: INK, 'stroke-width': 2 }, b);
  mark(st, c, b, 0.9, 0, -38);
  for (let k = 0; k < n; k++) st.el('circle', { cx: -15 + (k % 3) * 15, cy: 8 - Math.floor(k / 3) * 13, r: 6.5, fill: COLOUR_HEX[c], stroke: INK, 'stroke-width': 1.5 }, b);
  return o;
}
async function fly(st: Stage2D, c: SpinColour, from: [number, number], to: [number, number]) {
  const b = ball(st, from[0], from[1], c, 12);
  await st.go(b, to[0], to[1], { ms: 600, ease: 'cubic-bezier(.4,-.4,.6,1)' });
  b.remove();
}

const LADDER: Record<string, number> = { will: 62, might: 132, 'will not': 202 };
function ladder(st: Stage2D, x: number) {
  const o = st.g(x, 0), b = cut(st, o);
  for (const dx of [-42, 42]) st.el('rect', { x: dx - 4, y: 34, width: 8, height: 220, rx: 4, fill: '#c98a4b', stroke: INK, 'stroke-width': 2 }, b);
  for (const [k, y] of Object.entries(LADDER)) {
    st.el('rect', { x: -52, y: y - 17, width: 104, height: 34, rx: 12, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, b);
    word(st, 0, y + 6, k, 17, b);
  }
}

const PIPS: Record<number, number[][]> = {
  1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
};
function die(st: Stage2D, x: number, y: number, n: number, k = 1) {
  const o = st.g(x, y), body = st.el('g', {}, o), b = cut(st, body);
  st.el('rect', { x: -40 * k, y: -40 * k, width: 80 * k, height: 80 * k, rx: 16 * k, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, b);
  const dots = st.el('g', {}, b);
  const face = (v: number) => {
    dots.replaceChildren();
    for (const [px, py] of PIPS[v]) st.el('circle', { cx: px * 20 * k, cy: py * 20 * k, r: 7.5 * k, fill: INK }, dots);
  };
  face(n);
  return { o, body, face };
}

// ---------- Explore ----------
type Topic = [string, (st: Stage2D, ctx: ToyContext, say: Say, tools: HTMLElement) => void];

function ladderTopic(st: Stage2D, ctx: ToyContext, say: Say, tools: HTMLElement) {
  meadow(st, BLUE_SKY);
  guide(st);
  const w = wheel(st, 125, 128, 88, ['Red', 'Red', 'Yellow', 'Yellow']);
  ladder(st, 318);
  const flag = ball(st, 250, LADDER.might, 'Red');
  let busy = false;
  const input = h('input', { class: 'w-full h-14 accent-emerald-700', attrs: { type: 'range', min: '0', max: '4', value: '2', 'aria-label': 'How many red parts' } }) as HTMLInputElement;
  input.addEventListener('input', () => {
    const k = Number(input.value);
    const parts = [0, 1, 2, 3].map((i): SpinColour => (i < k ? 'Red' : 'Yellow'));
    parts.forEach((c, i) => w.paint(i, c));
    const v = chanceWord(parts, 'Red');
    void st.go(flag, 250, LADDER[v]);
    ctx.sfx.tick();
    say(v === 'will' ? 'All red. It will land on red. It is sure.' : v === 'will not' ? 'No red at all. It will not land on red.' : `${k} of 4 parts are red. It might land on red.`);
  });
  tools.append(input);
  knob(st, 214, 262, async () => {
    if (busy) return;
    busy = true;
    input.disabled = true;
    ctx.sfx.tick();
    const c = await w.spin();
    if (!st.alive()) return;
    say(`It landed on ${c}.`);
    input.disabled = false;
    busy = false;
  });
  say('Slide to paint the wheel red. Watch the red ball climb.');
}

function dieTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  meadow(st, PALE_GREEN);
  guide(st);
  const seen = new Set<number>(), d = die(st, 200, 100, 3, 1.3), marks = st.el('g');
  let busy = false;
  const draw = (last?: number) => {
    marks.replaceChildren();
    for (let v = 1; v <= 7; v++) {
      const x = 33 + v * 47, y = 230;
      st.el('rect', { x: x - 20, y: y - 24, width: 40, height: 48, rx: 9, fill: v === 7 ? '#e2e8f0' : v === last ? '#ffd766' : seen.has(v) ? '#d9f0c8' : '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, marks);
      word(st, x, y + 8, v, 22, marks, v === 7 ? '#94a3b8' : INK);
    }
  };
  roundTap(st, d.o, 56, 'Roll the die', async () => {
    if (busy) return;
    busy = true;
    st.play(d.body, [{ rotate: '0deg', translate: '0 0' }, { rotate: '360deg', translate: '0 -34px' }, { rotate: '720deg', translate: '0 0' }], { duration: 800 });
    let v = 1;
    for (let k = 0; k < 7; k++) {
      v = 1 + rnd(6);
      d.face(v);
      ctx.sfx.tick();
      await st.wait(110);
      if (!st.alive()) return;
    }
    seen.add(v);
    draw(v);
    busy = false;
    say(`${v}! You might roll ${v}. You will not roll 7: no face has 7.`);
  });
  draw();
  say('Tap the die to roll it. Which numbers can come up?');
}

function jarsTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  meadow(st, BLUE_SKY);
  guide(st);
  const cols: SpinColour[] = ['Red', 'Blue', 'Green'], n = [0, 0, 0];
  const w = wheel(st, 116, 106, 72, ['Red', 'Blue', 'Red', 'Green']), area = st.el('g');
  let busy = false;
  const draw = () => {
    area.replaceChildren();
    cols.forEach((c, i) => jar(st, i + 1, c, n[i], area));
    const t = n[0] + n[1] + n[2];
    paper(st, 228, 26, 160, 74, area);
    word(st, 308, 54, 'spins', 15, area);
    word(st, 308, 87, t ? `${n.join(' + ')} = ${t}` : '0', 22, area);
  };
  knob(st, 300, 150, async () => {
    if (busy) return;
    if (n.some(v => v >= 15)) { n.fill(0); draw(); }
    busy = true;
    ctx.sfx.tick();
    const c = await w.spin();
    if (!st.alive()) return;
    const i = cols.indexOf(c);
    await fly(st, c, [116, 60], [jarX(i + 1), 230]);
    if (!st.alive()) return;
    n[i]++;
    draw();
    busy = false;
    say(`${c}! ${cols.map((x, j) => `${x} ${n[j]}`).join(', ')}.`);
  });
  draw();
  say('Spin again and again. Watch the jars fill up.');
}

const TOPICS: Record<number, Topic[]> = {
  3: [['Will or might', ladderTopic], ['Roll the die', dieTopic], ['Spin and count', jarsTopic]],
};

export function sceneExplore(ctx: ToyContext, speak: Say): { el: HTMLElement; destroy(): void } {
  const topics = TOPICS[ctx.stage] ?? TOPICS[3];
  const out = h('p', { class: 'text-center font-display font-bold text-lg min-h-14', role: 'scene-say' });
  out.setAttribute('aria-live', 'polite');
  const holder = h('div'), tools = h('div');
  let st: Stage2D | undefined;
  const tabs = topics.map(([name], i) => button(name, () => show(i), PLAIN, 'scene-topic'));
  function show(topic: number) {
    st?.destroy();
    const page = st = createStage();
    let ready = false; // the first line is shown, not spoken
    const say: Say = text => { if (!page.alive()) return; out.textContent = text; if (ready) speak(text); };
    holder.replaceChildren(page.root);
    tools.replaceChildren();
    topics[topic][1](page, ctx, say, tools);
    ready = true;
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === topic)));
  }
  show(0);
  const el = h('div', { class: 'flex flex-col gap-2 w-full min-w-0' }, h('div', { class: 'grid grid-flow-col auto-cols-fr gap-2' }, ...tabs), holder, out, tools);
  return { el, destroy: () => st?.destroy() };
}

// ---------- Challenge ----------
// The scene never gives the answer away: a wrong try only gets a gentle shake and a puzzled Hoho.
interface Game {
  answer(): string | null;
  /** Sets the answer, for "Show me". */
  choose(answer: string): void;
  /** What happens in the scene on Check. */
  react(ok: boolean): void;
}
type Maker = (st: Stage2D, q: ChanceQuestion, ctx: ToyContext) => Game;
const clickOn = (e: Element) => e.dispatchEvent(new Event('click'));

/** Pictures that are the answer buttons: tap one, then Check. */
function picks(st: Stage2D, ctx: ToyContext, pip: Hoho, keys: string[], make: (key: string, i: number, pick: () => void) => SVGElement, onRight?: () => void): Game {
  const ch = chooser(ctx);
  const made = new Map(keys.map((key, i) => {
    const e = ch.add(key, pick => make(key, i, pick)) as SVGElement;
    e.dataset.role = 'game-pick';
    return [key, e] as const;
  }));
  return {
    answer: ch.get,
    choose: key => { const e = made.get(key); if (e) clickOn(e); },
    react(ok) {
      const e = made.get(ch.get() ?? '');
      if (!ok) { sad(st, pip); if (e) shake(st, e); return; }
      if (e) hop(st, e);
      st.win(200, 120, pip);
      onRight?.();
    },
  };
}
/** Where the i-th spin lands: spread out, and the same every time. */
const spot = (i: number) => (i * 7) % 18;

/** The spins lying on a sheet, to count. */
function results(st: Stage2D, list: SpinColour[]) {
  paper(st, 36, 12, 352, 156);
  list.forEach((c, i) => {
    const p = spot(i);
    ball(st, 70 + (p % 6) * 56, 42 + Math.floor(p / 6) * 48, c, 16, st.svg, i * 60);
  });
}

const jarGame: Maker = (st, q, ctx) => {
  meadow(st, BLUE_SKY);
  const pip = guide(st);
  results(st, (q.view as ViewOf<'spins'>).results);
  const offset = q.options.length === 2 ? 0.5 : 0;
  return picks(st, ctx, pip, q.options, (key, i, pick) => {
    const o = jar(st, i + offset, key as SpinColour, 0);
    o.prepend(st.el('rect', { class: 'mi-ring', x: -40, y: -82, width: 80, height: 106, rx: 16 }, o));
    st.el('rect', { x: -40, y: -80, width: 80, height: 104, fill: 'transparent' }, o);
    return tap(o, `${key} jar`, pick);
  });
};

/** Number buttons in a row along the bottom. */
function numbers(st: Stage2D, ctx: ToyContext, pip: Hoho, vals: string[]): Game {
  return picks(st, ctx, pip, vals, (v, i, pick) => {
    const o = st.g(112 + i * 76, 264), b = cut(st, o);
    st.el('circle', { r: 26, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, b);
    word(st, 0, 8, v, 23, b);
    return roundTap(st, o, 26, v, pick);
  });
}

const totalGame: Maker = (st, q, ctx) => {
  const { counts } = q.view as ViewOf<'tally'>;
  meadow(st, PALE_GREEN);
  const pip = guide(st);
  counts.forEach(({ colour, n }, i) => {
    const x = 110 + i * 105;
    paper(st, x - 44, 26, 88, 166);
    ball(st, x, 56, colour, 19, st.svg, i * 100);
    word(st, x, 135, n, 46);
    word(st, x, 170, 'times', 15);
  });
  return numbers(st, ctx, pip, q.options);
};

const rungGame: Maker = (st, q, ctx) => {
  meadow(st, BLUE_SKY);
  const pip = guide(st);
  let spin: (() => void) | undefined;
  if (q.view.type === 'spinner') {
    const w = wheel(st, 120, 120, 86, q.view.sectors);
    spin = () => void w.spin();
  } else die(st, 120, 130, 1 + rnd(6), 1.3);
  ladder(st, 318);
  return picks(st, ctx, pip, CHANCE_WORDS, (key, _, pick) => {
    const o = st.g(318, LADDER[key]);
    st.el('rect', { class: 'mi-ring', x: -60, y: -24, width: 120, height: 48, rx: 16 }, o);
    st.el('rect', { x: -60, y: -30, width: 120, height: 60, fill: 'transparent' }, o);
    return tap(o, key, pick);
  }, spin);
};

const makeGame: Maker = (st, q, ctx) => {
  const { colour, start } = q.view as ViewOf<'make'>;
  meadow(st, PALE_GREEN);
  const pip = guide(st), w = wheel(st, 200, 142, 100, start);
  let brush = colour, painted = false;
  const pots: Piece[] = SPIN_COLOURS.map((c, i) => {
    const o = st.g(i < 2 ? 52 : 348, i % 2 ? 164 : 84);
    st.el('circle', { class: 'mi-ring', r: 36, cy: 2 }, o);
    const b = cut(st, o);
    st.el('path', { d: 'M-22 -16 H22 L18 24 H-18Z', fill: '#c9d3da', stroke: INK, 'stroke-width': 2.5 }, b);
    st.el('ellipse', { cy: -16, rx: 22, ry: 8, fill: COLOUR_HEX[c], stroke: INK, 'stroke-width': 2.5 }, b);
    mark(st, c, b, 1, 0, 6);
    st.el('circle', { r: 36, fill: 'transparent' }, o);
    tap(o, `${c} paint`, () => { brush = c; pots.forEach(p => p.setAttribute('aria-pressed', String(p === o))); ctx.sfx.tick(); });
    o.setAttribute('aria-pressed', String(c === brush));
    return o;
  });
  w.els.forEach((e, i) => {
    tap(e.p, `Paint part ${i + 1}`, () => { w.paint(i, brush); painted = true; ctx.sfx.tick(); });
    e.p.setAttribute('data-role', 'game-add');
  });
  return {
    answer: () => (painted ? w.parts.join(' ') : null),
    choose: a => a.split(' ').forEach((c, i) => { clickOn(pots[SPIN_COLOURS.indexOf(c as SpinColour)]); clickOn(w.els[i].p); }),
    react(ok) {
      if (!ok) return sad(st, pip);
      void w.spin();
      st.win(200, 120, pip);
    },
  };
};

const GAMES: Partial<Record<ChanceQuestion['kind'], Maker>> = {
  chance: rungGame, die: rungGame, make: makeGame, least: jarGame, total: totalGame,
};

function build(el: HTMLElement, q: ChanceQuestion, ctx: ToyContext) {
  const st = createStage(), game = GAMES[q.kind]!(st, q, ctx);
  const root = h('div', { class: 'w-full min-w-0 max-w-[640px] mx-auto' }, st.root);
  el.append(root);
  return { game, destroy: () => { st.destroy(); root.remove(); } };
}

/** Same rule as the pack's check: a painted wheel is right when it behaves as asked. */
const isRight = (q: ChanceQuestion, a: string) =>
  (q.view.type === 'make' ? chanceWord(a.split(' ') as SpinColour[], q.view.colour) === q.view.want : a === q.target);

export function gameChallenge(el: HTMLElement, q: ChanceQuestion, ctx: ToyContext): ChallengeView<string | null> {
  if (ctx.stage === 2) return grade2Challenge(el, q, ctx);
  let page = build(el, q, ctx);
  return {
    // Check calls this: the scene then shows what the child's answer does.
    getAnswer: () => {
      const a = page.game.answer();
      if (a !== null) page.game.react(isRight(q, a));
      return a;
    },
    hasAnswer: () => page.game.answer() !== null,
    reset: () => { page.destroy(); page = build(el, q, ctx); },
    destroy: () => page.destroy(),
  };
}

export function gameShow(el: HTMLElement, q: ChanceQuestion, ctx: ToyContext): View {
  if (ctx.stage === 2) return grade2Show(el, q, ctx);
  const page = build(el, q, ctx);
  page.game.choose(q.target);
  page.game.react(true);
  // Pictures in the scene are buttons, so the whole page stops listening.
  el.querySelectorAll<HTMLElement>('[data-role="scene"]').forEach(e => { e.style.pointerEvents = 'none'; });
  return { destroy: page.destroy };
}
