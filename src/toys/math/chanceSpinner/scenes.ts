// Chance Spinner as pop-up book scenes (approved mockup phase2-chance-popup.html).
// Grade 2: paint a wheel, drum or lucky bag. Grade 3: will or might, roll a die, spin and count.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { ChanceQuestion, ChanceView } from '../../../packs/math/chanceSpinner';
import { CHANCE_WORDS, COLOUR_HEX, SPIN_COLOURS, chanceWord, type SpinColour } from './shared';
import { button, h } from '../../../ui/dom';
import { chooser, tap } from '../measureIt/rest';
import { createStage, type Piece, type Stage2D } from '../measureIt/stage';
import { BLUE_SKY, PALE_GREEN, meadow, sad, type Hoho } from '../mirrorMove/page';

const INK = '#3a2a24';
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
const hop = (st: Stage2D, e: Element) => st.play(e, [{ translate: '0 0' }, { translate: '0 -14px' }, { translate: '0 0' }], { duration: 360 });
const shake = (st: Stage2D, e: Element) => st.play(e, [{ translate: '0 0' }, { translate: '-7px 0' }, { translate: '7px 0' }, { translate: '0 0' }], { duration: 300, iterations: 2 });
function popUp(st: Stage2D, e: Element, delay = 0) {
  st.play(e, [{ scale: '1 0', rotate: '-4deg' }, { scale: '1 1', rotate: '0deg' }], { duration: 620, delay, easing: 'cubic-bezier(.3,1.7,.5,1)', fill: 'backwards' });
}

// ---------- pieces of paper ----------
const cut = (st: Stage2D, parent: Element = st.svg, cls = '') => st.paper(st.el('g', cls ? { class: cls } : {}, parent));
function paper(st: Stage2D, x: number, y: number, w: number, ht: number, parent: Element = st.svg) {
  const o = cut(st, parent);
  st.el('rect', { x, y, width: w, height: ht, rx: 12, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, o);
  return o;
}
function word(st: Stage2D, x: number, y: number, t: string | number, size = 17, parent: Element = st.svg, fill = INK) {
  const e = st.el('text', { x, y, 'font-size': size, fill }, parent, t);
  e.style.pointerEvents = 'none';
  return e;
}
function mark(st: Stage2D, c: SpinColour, parent: Element, k = 1, x = 0, y = 0) {
  const p = st.el('path', { d: MARK[c], fill: '#fffdf7', transform: `translate(${x} ${y}) scale(${k})` }, parent);
  p.style.pointerEvents = 'none';
  return p;
}
/** A paper ball of one colour. */
function ball(st: Stage2D, x: number, y: number, c: SpinColour, r = 15, parent: Element = st.svg, delay?: number) {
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
function wheel(st: Stage2D, cx: number, cy: number, r: number, start: SpinColour[]) {
  const parts = [...start], n = parts.length, o = st.g(cx, cy);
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
  let turn = 0;
  return {
    parts, els,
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
function knob(st: Stage2D, x: number, y: number, fn: () => void) {
  const o = st.g(x, y), b = cut(st, o, 'mi-bob');
  st.el('circle', { r: 30, fill: '#047857', stroke: INK, 'stroke-width': 2.5 }, b);
  st.el('path', { d: 'M-13 4 A13 13 0 1 1 6 12', fill: 'none', stroke: '#fffdf7', 'stroke-width': 5, 'stroke-linecap': 'round' }, b);
  st.el('path', { d: 'M11 4 L5 14 L16 17Z', fill: '#fffdf7' }, b);
  return roundTap(st, o, 30, 'Spin', fn);
}

const jarX = (i: number) => 110 + i * 84;
function jar(st: Stage2D, i: number, c: SpinColour, n: number, parent: Element = st.svg) {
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

function paintTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  meadow(st, BLUE_SKY);
  const pip = guide(st), w = wheel(st, 150, 128, 92, ['Red', 'Blue', 'Red', 'Blue']);
  let busy = false;
  const list = st.el('g');
  const show = () => {
    list.replaceChildren();
    paper(st, 284, 30, 104, 210, list);
    word(st, 336, 56, 'can land', 15, list);
    SPIN_COLOURS.forEach((c, i) => {
      const on = w.parts.includes(c), y = 88 + i * 40;
      const b = ball(st, 316, y, c, 14, list);
      if (!on) b.style.opacity = '.2';
      word(st, 358, y + 7, on ? '✔' : '✖', 20, list, on ? '#047857' : '#94a3b8');
    });
  };
  w.els.forEach((e, i) => tap(e.p, `Paint part ${i + 1}`, () => {
    if (busy) return;
    w.paint(i, SPIN_COLOURS[(SPIN_COLOURS.indexOf(w.parts[i]) + 1) % 4]);
    ctx.sfx.tick();
    show();
    const on = SPIN_COLOURS.filter(c => w.parts.includes(c)), off = SPIN_COLOURS.filter(c => !w.parts.includes(c));
    say(`It can land on ${on.join(' or ')}.${off.length ? ` It cannot land on ${off.join(' or ')}.` : ''}`);
  }));
  knob(st, 236, 262, async () => {
    if (busy) return;
    busy = true;
    ctx.sfx.tick();
    const c = await w.spin();
    if (!st.alive()) return;
    hop(st, pip);
    say(`${c}! ${c} is on the wheel, so it can happen.`);
    busy = false;
  });
  show();
  say('Tap a part to paint it. Tap the green button to spin.');
}

function machineTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  meadow(st, PALE_GREEN);
  guide(st);
  paper(st, 12, 18, 376, 62);
  let kind = '', row: SpinColour[] = [], busy = false;
  const area = st.el('g');
  const draw = () => {
    area.replaceChildren();
    row.forEach((c, i) => { ball(st, 36 + i * 40, 49, c, 16, area).dataset.role = 'row-ball'; });
    if (kind === 'bag' && row.length < 8) word(st, 36 + row.length * 40, 57, '?', 26, area);
  };
  const add = async (k: 'drum' | 'bag', x: number) => {
    if (busy) return;
    busy = true;
    if (kind !== k) { kind = k; row = []; }
    if (row.length >= 8) row = [];
    const c: SpinColour = k === 'drum' ? (row.length % 2 ? 'Blue' : 'Red') : (rnd(2) ? 'Blue' : 'Red');
    draw();
    await fly(st, c, [x, 170], [36 + row.length * 40, 49]);
    if (!st.alive()) return;
    row.push(c);
    draw();
    ctx.sfx.tick();
    busy = false;
    if (row.length >= 4) say(k === 'drum' ? 'It repeats, so it is regular. You know what comes next.' : 'No rule repeats. It is random: you cannot know what comes next.');
  };
  const drum = st.g(125, 200), db = cut(st, drum);
  st.el('path', { d: 'M-46 -34 V30 Q0 52 46 30 V-34Z', fill: '#6D5BD0', stroke: INK, 'stroke-width': 2.5 }, db);
  st.el('ellipse', { cy: -34, rx: 46, ry: 15, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, db);
  (['Red', 'Blue', 'Red', 'Blue'] as const).forEach((c, i) => st.el('circle', { cx: -30 + i * 20, cy: 8, r: 9, fill: COLOUR_HEX[c], stroke: '#fffdf7', 'stroke-width': 2 }, db));
  st.el('rect', { x: -52, y: -56, width: 104, height: 110, fill: 'transparent' }, drum);
  tap(drum, 'Pattern drum', () => { hop(st, db); void add('drum', 125); });
  const bag = st.g(290, 200), bb = cut(st, bag, 'mi-bob');
  st.el('path', { d: 'M-22 -34 Q-60 20 -38 38 Q0 52 38 38 Q60 20 22 -34Z', fill: '#f6a24e', stroke: INK, 'stroke-width': 2.5 }, bb);
  st.el('path', { d: 'M-24 -48 L-18 -32 H18 L24 -48 L8 -40 L0 -52 L-8 -40Z', fill: '#f6a24e', stroke: INK, 'stroke-width': 2.5 }, bb);
  word(st, 0, 22, '?', 40, bb, '#fffdf7');
  st.el('rect', { x: -52, y: -56, width: 104, height: 110, fill: 'transparent' }, bag);
  tap(bag, 'Lucky bag', () => { shake(st, bb); void add('bag', 290); });
  word(st, 125, 272, 'Drum');
  word(st, 290, 272, 'Lucky bag');
  say('Tap the drum, then the bag. Watch the balls.');
}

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
  2: [['Paint the wheel', paintTopic], ['Drum or bag', machineTopic]],
  3: [['Will or might', ladderTopic], ['Roll the die', dieTopic], ['Spin and count', jarsTopic]],
};

export function sceneExplore(ctx: ToyContext, speak: Say): { el: HTMLElement; destroy(): void } {
  const topics = TOPICS[ctx.stage] ?? TOPICS[2];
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
/** A thing that switches on and off; the answer is made from the ones that are on. */
function toggle(ctx: ToyContext, e: SVGElement, label: string, on: Set<number>, i: number) {
  e.setAttribute('aria-pressed', 'false');
  e.dataset.role = 'game-pick';
  tap(e, label, () => {
    const was = on.has(i);
    if (was) on.delete(i); else on.add(i);
    e.setAttribute('aria-pressed', String(!was));
    ctx.sfx.tick();
  });
}

const rowGame: Maker = (st, q, ctx) => {
  const { items } = q.view as ViewOf<'sequence'>;
  meadow(st, BLUE_SKY);
  const pip = guide(st);
  paper(st, 8, 40, 384, 54);
  const row = items.map((c, i) => ball(st, 200 + (i - (items.length - 1) / 2) * 41, 67, c, 17, st.svg, i * 80));
  return picks(st, ctx, pip, q.options, (key, i, pick) => {
    const o = st.g(122 + i * 170, 188);
    st.el('rect', { class: 'mi-ring', x: -70, y: -60, width: 140, height: 128, rx: 18 }, o);
    const t = cut(st, o);
    st.el('rect', { x: -62, y: -52, width: 124, height: 112, rx: 14, fill: key === 'Regular' ? '#cdeafb' : '#ffefc2', stroke: INK, 'stroke-width': 2.5 }, t);
    // Regular: beads in a straight alternating line. Random: beads all over.
    const beads = key === 'Regular'
      ? [0, 1, 2, 3, 4].map(k => [-44 + k * 22, -14, k % 2])
      : [[-40, -24, 1], [-18, -2, 1], [4, -30, 0], [26, -8, 1], [42, -26, 0]];
    for (const [cx, cy, dark] of beads) st.el('circle', { cx, cy, r: 9, fill: dark ? INK : '#fffdf7', stroke: INK, 'stroke-width': 2 }, t);
    word(st, 0, 40, key, 20, t);
    st.el('rect', { x: -70, y: -60, width: 140, height: 128, fill: 'transparent' }, o);
    return tap(o, key, pick);
  }, () => row.forEach((o, i) => setTimeout(() => { if (st.alive()) hop(st, o); }, i * 90)));
};

const balloonGame: Maker = (st, q, ctx) => {
  const { sectors } = q.view as ViewOf<'spinner'>;
  meadow(st, BLUE_SKY);
  const pip = guide(st);
  wheel(st, 112, 120, 78, sectors);
  const on = new Set<number>();
  const balloons = SPIN_COLOURS.map((c, i) => {
    const o = st.g(252 + (i % 2) * 92, 82 + Math.floor(i / 2) * 120);
    st.el('ellipse', { class: 'mi-ring', rx: 40, ry: 47 }, o);
    const b = cut(st, o, 'mi-bob');
    st.el('path', { d: 'M0 36 q-10 16 2 34', fill: 'none', stroke: INK, 'stroke-width': 2 }, b);
    st.el('ellipse', { rx: 32, ry: 39, fill: COLOUR_HEX[c], stroke: INK, 'stroke-width': 2.5 }, b);
    st.el('path', { d: 'M-6 45 L0 36 L6 45Z', fill: COLOUR_HEX[c], stroke: INK, 'stroke-width': 2 }, b);
    mark(st, c, b, 1.6);
    st.el('rect', { x: -42, y: -48, width: 84, height: 100, fill: 'transparent' }, o);
    toggle(ctx, o, `${c} balloon`, on, i);
    return o;
  });
  return {
    answer: () => (on.size ? SPIN_COLOURS.filter((_, i) => on.has(i)).join(' or ') : null),
    choose: a => a.split(' or ').forEach(c => clickOn(balloons[SPIN_COLOURS.indexOf(c as SpinColour)])),
    react(ok) {
      if (!ok) return sad(st, pip);
      on.forEach(i => hop(st, balloons[i]));
      st.win(200, 120, pip);
    },
  };
};

/** Where the i-th spin lands: spread out, and the same every time. */
const spot = (i: number) => (i * 7) % 18;

const tapBallsGame: Maker = (st, q, ctx) => {
  const list = (q.view as ViewOf<'spins'>).results;
  const want = SPIN_COLOURS.find(c => q.prompt.includes(c))!;
  meadow(st, PALE_GREEN);
  const pip = guide(st);
  paper(st, 36, 22, 344, 206);
  const on = new Set<number>();
  const balls = list.map((c, i) => {
    const p = spot(i);
    const o = ball(st, 78 + (p % 6) * 58 + (Math.floor(p / 6) % 2) * 14, 62 + Math.floor(p / 6) * 64, c, 19, st.svg, i * 60);
    o.prepend(st.el('circle', { class: 'mi-ring', r: 26 }, o));
    st.el('circle', { r: 25, fill: 'transparent' }, o);
    toggle(ctx, o, `${c} ball ${i + 1}`, on, i);
    return o;
  });
  return {
    // Only the wanted colour counts; any other ball makes the whole answer "mixed".
    answer: () => (!on.size ? null : [...on].every(i => list[i] === want) ? String(on.size) : 'mixed'),
    choose: () => balls.forEach((o, i) => { if (list[i] === want) clickOn(o); }),
    react(ok) {
      if (!ok) return sad(st, pip);
      on.forEach(i => hop(st, balls[i]));
      st.win(200, 120, pip);
    },
  };
};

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

const diffGame: Maker = (st, q, ctx) => {
  meadow(st, PALE_GREEN);
  const pip = guide(st);
  results(st, (q.view as ViewOf<'spins'>).results);
  return numbers(st, ctx, pip, q.options);
};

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

const GAMES: Record<ChanceQuestion['kind'], Maker> = {
  regular: rowGame, outcomes: balloonGame, count: tapBallsGame, most: jarGame, diff: diffGame,
  chance: rungGame, die: rungGame, make: makeGame, least: jarGame, total: totalGame,
};

function build(el: HTMLElement, q: ChanceQuestion, ctx: ToyContext) {
  const st = createStage(), game = GAMES[q.kind](st, q, ctx);
  const root = h('div', { class: 'w-full min-w-0 max-w-[640px] mx-auto' }, st.root);
  el.append(root);
  return { game, destroy: () => { st.destroy(); root.remove(); } };
}

/** Same rule as the pack's check: a painted wheel is right when it behaves as asked. */
const isRight = (q: ChanceQuestion, a: string) =>
  (q.view.type === 'make' ? chanceWord(a.split(' ') as SpinColour[], q.view.colour) === q.view.want : a === q.target);

export function gameChallenge(el: HTMLElement, q: ChanceQuestion, ctx: ToyContext): ChallengeView<string | null> {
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
  const page = build(el, q, ctx);
  page.game.choose(q.target);
  page.game.react(true);
  // Pictures in the scene are buttons, so the whole page stops listening.
  el.querySelectorAll<HTMLElement>('[data-role="scene"]').forEach(e => { e.style.pointerEvents = 'none'; });
  return { destroy: page.destroy };
}
