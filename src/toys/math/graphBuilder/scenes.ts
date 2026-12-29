// Graph Builder as pop-up book scenes (approved mockup phase2-graph-popup.html).
// Grade 1 builds block towers, grade 2 sticks votes and fills a two-way house, grade 3 tallies, builds bars and sorts children into hoops.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import { BOXES, ZONES, LIKES, PETS, PET_NAMES, TWO_WAY, boxName, type Zone } from './shared';
import type { GraphQuestion, GraphView } from '../../../packs/math/graphBuilder';
import { button, h } from '../../../ui/dom';
import { chooser, tap } from '../measureIt/rest';
import { createStage, type Piece, type Stage2D } from '../measureIt/stage';
import { BLUE_SKY, PALE_GREEN, guide, meadow, sad, type Hoho } from '../mirrorMove/page';

const INK = '#3a2a24';
export const TINT = ['#f0a04a', '#e8605a', '#62a653', '#7a6ad0'];
const PLAIN = 'bg-white border-2 border-slate-300 text-slate-700 text-lg min-h-14 !px-2';
type Say = (text: string) => void;
type ViewOf<T extends GraphView['type']> = Extract<GraphView, { type: T }>;

const sum = (ns: number[]) => ns.reduce((a, b) => a + b, 0);
const mix = <T>(a: T[]): T[] => { const o = [...a]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
const clear = (st: Stage2D) => st.svg.querySelectorAll(':scope > :not(defs)').forEach(e => e.remove());

// ---------- pieces of paper ----------
export function paper(st: Stage2D, x: number, y: number, w: number, ht: number, fill = '#fffdf7', parent: Element = st.svg) {
  const o = st.paper(st.el('g', {}, parent));
  st.el('rect', { x, y, width: w, height: ht, rx: 12, fill, stroke: INK, 'stroke-width': 2.5 }, o);
  return o;
}
export function word(st: Stage2D, x: number, y: number, t: string | number, size = 17, parent: Element = st.svg) {
  const e = st.el('text', { x, y, 'font-size': size, fill: INK }, parent, t);
  e.style.pointerEvents = 'none';
  return e;
}
function popUp(st: Stage2D, e: Element, delay = 0) {
  st.play(e, [{ scale: '1 0', rotate: '-4deg' }, { scale: '1 1', rotate: '0deg' }], { duration: 620, delay, easing: 'cubic-bezier(.3,1.7,.5,1)', fill: 'backwards' });
}
export function pic(st: Stage2D, x: number, y: number, ch: string, size: number, parent: Element = st.svg, delay = 0) {
  const o = st.g(x, y, parent), body = st.el('g', { class: 'mi-pop' }, o);
  st.thing(ch, size, body);
  popUp(st, body, delay);
  return o;
}
export const hop = (st: Stage2D, e: Element) => st.play(e, [{ translate: '0 0' }, { translate: '0 -14px' }, { translate: '0 0' }], { duration: 360 });
export const shake = (st: Stage2D, e: Element) => st.play(e, [{ translate: '0 0' }, { translate: '-7px 0' }, { translate: '7px 0' }, { translate: '0 0' }], { duration: 300, iterations: 2 });
/** A ring under it and a finger-sized area over it: the picture itself is the button. */
export function friendButton(st: Stage2D, x: number, y: number, ch: string, size: number, label: string, fn: () => void, parent: Element = st.svg) {
  const o = st.g(x, y, parent), w = Math.max(62, size + 10), ht = Math.max(62, size + 14);
  st.el('ellipse', { class: 'mi-ring', cy: 2, rx: w / 2, ry: 11 }, o);
  st.thing(ch, size, st.el('g', { class: 'mi-bob' }, o));
  st.el('rect', { x: -w / 2, y: 12 - ht, width: w, height: ht, fill: 'transparent' }, o);
  return tap(o, label, fn) as Piece;
}
/** A round yellow paper button inside the scene. */
function disc(st: Stage2D, x: number, y: number, mark: string, label: string, fn: () => void, parent: Element = st.svg) {
  const o = st.g(x, y, parent);
  st.el('circle', { class: 'mi-ring', r: 28 }, o);
  const b = st.paper(st.el('g', {}, o));
  st.el('circle', { r: 23, fill: '#ffd766', stroke: INK, 'stroke-width': 2.5 }, b);
  word(st, 0, 8, mark, 22, b);
  st.el('circle', { r: 29, fill: 'transparent' }, o);
  return tap(o, label, fn);
}

// ---------- towers ----------
/** One paper block of a tower that stands on y = 232. */
export function block(st: Stage2D, x: number, i: number, fill: string, parent: Element = st.svg, ht = 26, base = 232) {
  const o = st.g(x, base - i * ht, parent);
  st.el('rect', { x: -24, y: -ht + 2, width: 48, height: ht - 3, rx: 6, fill, stroke: INK, 'stroke-width': 2.5 }, st.paper(st.el('g', {}, o)));
  o.dataset.role = 'block';
  return o;
}
export function drop(st: Stage2D, e: Piece, delay = 0) {
  const [x, y] = e._p;
  st.place(e, x, y - 90);
  return st.go(e, x, y, { ms: 520, delay });
}
const colX = (i: number) => 105 + i * 110;
const shelf = (st: Stage2D) => paper(st, 62, 238, 306, 14, '#d9b48a');

// ---------- pictogram ----------
const rowY = (i: number) => 52 + i * 58;
function chart(st: Stage2D, counts: number[], parent: Element = st.svg) {
  return counts.map((n, i) => {
    const o = st.g(0, 0, parent);
    paper(st, 60, rowY(i) - 26, 326, 52, '#fffdf7', o);
    pic(st, 84, rowY(i) + 22, PETS[i], 30, o);
    const stickers = Array.from({ length: n }, (_, j) => pic(st, 128 + j * 31, rowY(i) + 17, PETS[i], 23, o, i * 100 + j * 50));
    return { o, stickers };
  });
}
/** Friends loose in the sky, to count. */
function party(st: Stage2D, counts: number[], y: number, ht: number, gap: number, size: number) {
  paper(st, 66, 6, 300, ht);
  const spots = mix(Array.from({ length: 12 }, (_, i) => i));
  let s = 0;
  counts.forEach((n, i) => { for (let j = 0; j < n; j++) { const p = spots[s++]; pic(st, 92 + (p % 6) * 50, y + Math.floor(p / 6) * gap, PETS[i], size, st.svg, s * 60); } });
}

// ---------- tally and bars ----------
function sticks(st: Stage2D, x: number, y: number, n: number, parent: Element) {
  for (let j = 0; j < n; j++) {
    const gx = x + Math.floor(j / 5) * 50, fifth = j % 5 === 4;
    const l = st.el('line', fifth ? { x1: gx - 6, y1: y + 8, x2: gx + 32, y2: y - 10 } : { x1: gx + (j % 5) * 9, y1: y - 15, x2: gx + (j % 5) * 9, y2: y + 13 }, parent);
    for (const [k, v] of Object.entries({ stroke: '#8a5a34', 'stroke-width': 5, 'stroke-linecap': 'round' })) l.setAttribute(k, String(v));
    l.dataset.role = 'stick';
    l.style.pointerEvents = 'none';
  }
}
const barY = (v: number) => 226 - v * 18;
/** Paper skyscrapers in front of a numbered wall. */
function skyline(st: Stage2D, counts: number[], parent: Element = st.svg) {
  for (let v = 0; v <= 10; v++) {
    st.el('line', { x1: 74, y1: barY(v), x2: 388, y2: barY(v), stroke: INK, 'stroke-width': 1, opacity: v % 5 ? 0.15 : 0.35 }, parent);
    if (v % 2 === 0) word(st, 64, barY(v) + 5, v, 13, parent);
  }
  counts.forEach((n, i) => {
    const x = 103 + i * 84, o = st.g(x, 226, parent);
    const b = st.paper(st.el('g', { class: 'mi-pop' }, o));
    st.el('rect', { x: -22, y: -n * 18, width: 44, height: n * 18, rx: 6, fill: TINT[i], stroke: INK, 'stroke-width': 2.5 }, b);
    for (let k = 1; k < n; k++) st.el('line', { x1: -22, x2: 22, y1: -k * 18, y2: -k * 18, stroke: '#fffdf7', 'stroke-width': 1.5 }, b);
    popUp(st, b, i * 120);
    pic(st, x, 256, PETS[i], 26, parent);
  });
}

// ---------- hoops and table ----------
const cellAt = (z: Zone): [number, number] => [z === 'onlyA' || z === 'both' ? 200 : 320, z === 'both' || z === 'onlyB' ? 108 : 200];
function hoops(st: Stage2D, table: boolean) {
  if (table) {
    (['both', 'onlyB', 'onlyA', 'neither'] as Zone[]).forEach((z, i) => {
      const [x, y] = cellAt(z);
      popUp(st, paper(st, x - 57, y - 42, 114, 84, z === 'both' ? '#d9f0c8' : z === 'onlyA' ? '#cdeafb' : z === 'onlyB' ? '#ffefc2' : '#fffdf7'), i * 90);
    });
    word(st, 200, 54, '🍕 pizza', 16); word(st, 320, 54, 'no 🍕', 16); word(st, 98, 114, '🍝 pasta', 16); word(st, 98, 206, 'no 🍝', 16);
    return;
  }
  ([[190, '#38bdf8', '🍕 pizza', 140], [280, '#fbbf24', '🍝 pasta', 330]] as const).forEach(([cx, c, t, tx], i) => {
    const o = st.el('circle', { class: 'mi-pop', cx, cy: 140, r: 92, fill: c, 'fill-opacity': 0.3, stroke: c, 'stroke-width': 6 });
    popUp(st, o, i * 120);
    word(st, tx, 40, t, 18);
  });
}
function kid(st: Stage2D, x: number, y: number, likes: string) {
  const o = st.g(x, y), body = st.el('g', {}, o);
  st.el('circle', { class: 'mi-ring', cy: -6, r: 25 }, o);
  o.append(body);
  const face = st.paper(st.el('g', {}, body));
  st.el('circle', { cy: -6, r: 19, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, face);
  word(st, 0, 0, likes, likes.length > 2 ? 15 : 21, face);
  return o;
}

// ---------- Explore ----------
function towerTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  meadow(st, PALE_GREEN);
  const n = [0, 0, 0];
  guide(st, 30, 298);
  shelf(st);
  PETS.slice(0, 3).forEach((p, i) => {
    const x = 105 + i * 110;
    const friend = friendButton(st, x, 296, p, 44, `Vote ${PET_NAMES[i]}`, () => {
      if (n[i] >= 6) return say('The tower is full. Try another friend.');
      hop(st, friend);
      const b = block(st, x, n[i]++, TINT[i]);
      word(st, 0, -7, n[i], 17, b);
      void drop(st, b);
      ctx.sfx.tick();
      const hi = Math.max(...n), top = PET_NAMES.slice(0, 3).filter((_, j) => n[j] === hi);
      say(`${PET_NAMES[i]}: ${n[i]}.${top.length === 1 ? ` The ${top[0]} tower is the tallest.` : ''}`);
    });
  });
  say('Tap a friend. One friend, one block.');
}

export const BASKETS = [['red', '#e8605a'], ['yellow', '#ffd23f'], ['green', '#7cc46a']];
export const THINGS = [['🍎', 'red', 'apple'], ['🍌', 'yellow', 'banana'], ['🍃', 'green', 'leaf'], ['🍓', 'red', 'strawberry'], ['🌻', 'yellow', 'sunflower'], ['🐸', 'green', 'frog']];
function basketTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  meadow(st, BLUE_SKY);
  const pip = guide(st, 30, 298), inside = [0, 0, 0];
  let ix = 0, busy = false, cur: Piece | null = null;
  const next = () => { cur = pic(st, 200, 100, THINGS[ix][0], 60); };
  BASKETS.forEach(([colour, fill], i) => {
    const x = 110 + i * 105, o = st.g(x, 250);
    st.el('ellipse', { class: 'mi-ring', rx: 52, ry: 14, cy: 4 }, o);
    st.el('path', { d: 'M-42 -44 H42 L32 0 H-32Z', fill, stroke: INK, 'stroke-width': 2.5 }, st.paper(st.el('g', {}, o)));
    st.el('rect', { x: -48, y: -56, width: 96, height: 100, fill: 'transparent' }, o);
    tap(o, `${colour} basket`, async () => {
      if (busy || !cur) return;
      const [, c, name] = THINGS[ix];
      if (c !== colour) { shake(st, o); sad(st, pip); ctx.sfx.tick(); return say(`The ${name} is ${c}. Which basket is ${c}?`); }
      busy = true;
      pip.mood('happy');
      ctx.sfx.tick();
      await st.go(cur, x, 222, { s: 0.5 });
      if (!st.alive()) return;
      inside[i]++; ix++; busy = false;
      word(st, x, 240, inside[i], 22);
      say(`${name}: in the ${colour} basket.`);
      if (ix < THINGS.length) next();
      else { cur = null; st.win(200, 120, pip); say('All sorted! Now they are easy to count.'); }
    });
  });
  next();
  say('Tap the basket with the same colour.');
}

function stickerTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  meadow(st, PALE_GREEN);
  guide(st, 30, 298);
  const n = [2, 3, 1];
  let table = false;
  const area = st.el('g');
  const draw = () => {
    area.replaceChildren();
    if (table) n.forEach((v, i) => {
      const o = st.g(0, 0, area);
      paper(st, 100, rowY(i) - 26, 200, 52, '#fffdf7', o);
      pic(st, 140, rowY(i) + 22, PETS[i], 34, o);
      word(st, 250, rowY(i) + 10, v, 30, o).dataset.role = 'table-count';
    });
    else chart(st, n, area);
    n.forEach((_, i) => friendButton(st, 105 + i * 85, 292, PETS[i], 38, `Sticker ${PET_NAMES[i]}`, () => {
      if (n[i] >= 8) return say('That row is full.');
      n[i]++; ctx.sfx.tick(); draw();
      say(`${PET_NAMES[i]}: ${n[i]}. Altogether ${sum(n)}.`);
    }, area));
    disc(st, 362, 268, table ? '🖼️' : '🔢', table ? 'Show pictures' : 'Show table', () => {
      table = !table; ctx.sfx.tick(); draw();
      say(table ? 'The table writes each count as a number.' : 'The pictogram shows one picture for each vote.');
    }, area);
  };
  draw();
  say('Tap a friend to stick a vote. Tap 🔢 to flip to a table.');
}

/** The four rooms of the two-way house. */
function house(st: Stage2D, make: (box: (typeof BOXES)[number], i: number, o: Piece) => void) {
  word(st, 200, 96, '🍽️ fruit'); word(st, 320, 96, '🚫 not fruit'); word(st, 98, 152, '🔴 red'); word(st, 98, 236, '🟡 yellow');
  BOXES.forEach((b, i) => {
    const o = st.g(200 + (i % 2) * 120, 146 + Math.floor(i / 2) * 84);
    st.el('rect', { class: 'mi-ring', x: -58, y: -40, width: 116, height: 80, rx: 16 }, o);
    paper(st, -53, -36, 106, 72, b.colour === 'red' ? '#f8c4c0' : '#ffeaa0', o);
    st.el('rect', { x: -58, y: -40, width: 116, height: 80, fill: 'transparent' }, o);
    make(b, i, o);
  });
}
const roomAt = (i: number): [number, number] => [200 + (i % 2) * 120, 166 + Math.floor(i / 2) * 84];
function houseTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  meadow(st, BLUE_SKY);
  const pip = guide(st, 30, 298);
  let ix = 0, busy = false, cur: Piece | null = null;
  const next = () => { cur = pic(st, 110, 70, TWO_WAY[ix].emoji, 48); };
  house(st, (b, i, o) => tap(o, boxName(b), async () => {
    if (busy || !cur) return;
    const it = TWO_WAY[ix];
    ctx.sfx.tick();
    if (b.colour !== it.colour || b.fruit !== it.fruit) { shake(st, o); sad(st, pip); return say(`Ask two things. Is the ${it.name} ${b.colour}? Is it ${b.fruit ? 'a fruit' : 'not a fruit'}?`); }
    busy = true;
    pip.mood('happy');
    const [x, y] = roomAt(i);
    await st.go(cur, x + (ix % 2 ? 22 : -22), y, { s: 0.65 });
    if (!st.alive()) return;
    ix++; busy = false;
    if (ix < TWO_WAY.length) { next(); say('Yes! Here is the next one.'); }
    else { cur = null; st.win(200, 120, pip); say('Sorted by two things: colour, and fruit or not.'); }
  }));
  next();
  say('Where does it go? Check the colour AND the fruit.');
}

function tallyTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  meadow(st, PALE_GREEN);
  guide(st, 30, 298);
  const n = [0, 0, 0, 0];
  let bars = false;
  const area = st.el('g');
  const draw = () => {
    area.replaceChildren();
    if (bars) skyline(st, n, area);
    else n.forEach((v, i) => {
      paper(st, 60, rowY(i) - 30, 250, 46, '#fffdf7', area);
      pic(st, 84, rowY(i) + 12, PETS[i], 24, area);
      sticks(st, 120, rowY(i) - 7, v, area);
    });
    n.forEach((_, i) => friendButton(st, 105 + i * 66, 296, PETS[i], 30, `Count ${PET_NAMES[i]}`, () => {
      if (n[i] >= 10) return say('That is the most for this chart: 10.');
      n[i]++; ctx.sfx.tick(); draw();
      say(`${PET_NAMES[i]}: ${n[i]}.${n[i] % 5 === 0 ? ' Five sticks make a gate.' : ''}`);
    }, area));
    disc(st, 362, 70, bars ? '𝍸' : '📊', bars ? 'Show tally' : 'Show bar chart', () => {
      bars = !bars; ctx.sfx.tick(); draw();
      say(bars ? 'Bar chart. Read the top of each bar on the numbers.' : 'Tally chart. Count in fives.');
    }, area);
  };
  draw();
  say('Tap a friend to make a tally. Tap 📊 to build the city.');
}

const WHERE: Record<'hoops' | 'table', Record<Zone, string>> = {
  hoops: { both: 'Pizza AND pasta: the middle, where the hoops cross.', onlyA: 'Only pizza: the pizza hoop.', onlyB: 'Only pasta: the pasta hoop.', neither: 'Neither one: outside both hoops.' },
  table: { both: 'Pizza AND pasta: the pizza and pasta box.', onlyA: 'Only pizza: the pizza, no pasta box.', onlyB: 'Only pasta: the pasta, no pizza box.', neither: 'Neither one: the no pizza, no pasta box.' },
};
const STAND: Record<Zone, [number, number]> = { both: [235, 150], onlyA: [150, 150], onlyB: [320, 150], neither: [372, 262] };
function likesTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  let table = false;
  const draw = () => {
    clear(st);
    meadow(st, BLUE_SKY);
    guide(st, 30, 298);
    hoops(st, table);
    disc(st, 40, 60, table ? '⭕' : '▦', table ? 'Show the hoops' : 'Show the table', () => { table = !table; ctx.sfx.tick(); draw(); });
    const used: Partial<Record<Zone, number>> = {};
    mix<Zone>([...ZONES, 'onlyA', 'onlyB', 'both']).forEach((z, i) => {
      const o = kid(st, 70 + i * 49, 284, LIKES[z]);
      let moved = false;
      tap(o, `Child who likes ${LIKES[z]}`, () => {
        if (moved) return;
        moved = true;
        const m = used[z] = (used[z] ?? 0) + 1;
        const [zx, zy] = STAND[z], [cx, cy] = cellAt(z);
        const x = table ? cx - 22 + (m - 1) * 44 : z === 'neither' ? zx - (m - 1) * 30 : zx + (m % 2 ? 0 : 6);
        const y = table ? cy + 6 : z === 'neither' ? zy : zy + (m - 1) * 40 - 30;
        void st.go(o, x, y, { ms: 800 });
        ctx.sfx.tick();
        say(WHERE[table ? 'table' : 'hoops'][z]);
      });
    });
    say('Tap a child. Watch where they stand.');
  };
  draw();
}

type Topic = [string, (st: Stage2D, ctx: ToyContext, say: Say) => void];
const TOPICS: Record<number, Topic[]> = {
  1: [['Block towers', towerTopic], ['Colour baskets', basketTopic]],
  2: [['Sticker chart', stickerTopic], ['Two-way house', houseTopic]],
  3: [['Tally and city', tallyTopic], ['Who likes what', likesTopic]],
};

export function sceneExplore(ctx: ToyContext, speak: Say): { el: HTMLElement; destroy(): void } {
  const topics = TOPICS[ctx.stage] ?? TOPICS[2];
  const out = h('p', { class: 'text-center font-display font-bold text-lg min-h-14', role: 'scene-say' });
  out.setAttribute('aria-live', 'polite');
  const holder = h('div');
  let st: Stage2D | undefined;
  const tabs = topics.map(([name], i) => button(name, () => show(i), PLAIN, 'scene-topic'));
  function show(topic: number) {
    st?.destroy();
    const page = st = createStage();
    let ready = false; // the first line is shown, not spoken
    const say: Say = text => { if (!page.alive()) return; out.textContent = text; if (ready) speak(text); };
    holder.replaceChildren(page.root);
    topics[topic][1](page, ctx, say);
    ready = true;
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === topic)));
  }
  show(0);
  const el = h('div', { class: 'flex flex-col gap-2 w-full min-w-0' }, h('div', { class: 'grid grid-flow-col auto-cols-fr gap-2' }, ...tabs), holder, out);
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
type Maker = (st: Stage2D, q: GraphQuestion, ctx: ToyContext) => Game;
const clickOn = (e: Element) => e.dispatchEvent(new Event('click'));

/** Pictures that are the answer buttons: tap one, then Check. */
function picks(st: Stage2D, ctx: ToyContext, pip: Hoho, keys: string[], make: (key: string, i: number, pick: () => void) => SVGElement, x = 200, y = 120): Game {
  const ch = chooser(ctx);
  const made = new Map(keys.map((key, i) => {
    const e = ch.add(key, pick => make(key, i, pick));
    (e as SVGElement).dataset.role = 'game-pick';
    (e as SVGElement).dataset.key = key;
    return [key, e as SVGElement] as const;
  }));
  return {
    answer: ch.get,
    choose: key => { const e = made.get(key); if (e) clickOn(e); },
    react(ok) {
      const e = made.get(ch.get() ?? '');
      if (ok) { if (e) hop(st, e); st.win(x, y, pip); }
      else { sad(st, pip); if (e) shake(st, e); }
    },
  };
}
/** Number signs in a row along the bottom. */
function numbers(st: Stage2D, ctx: ToyContext, pip: Hoho, vals: string[], y: number): Game {
  return picks(st, ctx, pip, vals, (v, i, pick) => {
    const o = st.g(105 + i * (270 / Math.max(1, vals.length - 1)), y);
    st.el('circle', { class: 'mi-ring', r: 27 }, o);
    const b = st.paper(st.el('g', {}, o));
    st.el('circle', { r: 21, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, b);
    word(st, 0, 7, v, 21, b);
    st.el('circle', { r: 28, fill: 'transparent' }, o);
    return tap(o, v, pick);
  });
}

const tallestGame: Maker = (st, q, ctx) => {
  const { counts } = q.view as ViewOf<'towers'>;
  meadow(st, PALE_GREEN);
  const pip = guide(st, 30, 298);
  shelf(st);
  return picks(st, ctx, pip, q.options, (_, i, pick) => {
    const x = colX(i), o = st.g(0, 0);
    st.el('ellipse', { class: 'mi-ring', cx: x, cy: 238, rx: 44, ry: 12 }, o);
    for (let j = 0; j < counts[i]; j++) void drop(st, block(st, x, j, TINT[i], o), i * 120 + j * 70);
    st.el('rect', { x: x - 44, y: 60, width: 88, height: 236, fill: 'transparent' }, o);
    pic(st, x, 296, PETS[i], 40, o);
    return tap(o, `${PET_NAMES[i]} tower`, pick);
  });
};

const buildGame: Maker = (st, q, ctx) => {
  const { counts } = q.view as ViewOf<'party'>;
  meadow(st, BLUE_SKY);
  const pip = guide(st, 30, 298), mine = [0, 0, 0], cols: Piece[][] = [[], [], []];
  party(st, counts, 48, 92, 44, 26);
  shelf(st);
  const add = PETS.slice(0, 3).map((p, i) => {
    const x = colX(i), o = st.g(0, 0);
    st.el('ellipse', { class: 'mi-ring', cx: x, cy: 282, rx: 40, ry: 12 }, o);
    st.el('rect', { x: x - 44, y: 104, width: 88, height: 192, fill: 'transparent' }, o);
    pic(st, x, 292, p, 38, o);
    const tower = st.el('g', {}, o);
    tap(o, `Add block ${PET_NAMES[i]}`, () => {
      ctx.sfx.tick();
      if (mine[i] >= 5) { cols[i].splice(0).forEach(b => b.remove()); mine[i] = 0; return; }
      const b = block(st, x, mine[i]++, TINT[i], tower, 24);
      cols[i].push(b);
      void drop(st, b);
    });
    o.dataset.role = 'game-add';
    return o;
  });
  return {
    answer: () => (mine.some(Boolean) ? mine.join(' ') : null),
    choose: a => a.split(' ').forEach((n, i) => { for (let j = 0; j < Number(n); j++) clickOn(add[i]); }),
    react(ok) {
      if (ok) return st.win(200, 120, pip);
      sad(st, pip);
      const bad = counts.findIndex((v, i) => v !== mine[i]);
      cols[bad]?.forEach(b => shake(st, b));
    },
  };
};

const moreGame: Maker = (st, q, ctx) => {
  const { counts, a, b } = q.view as ViewOf<'rows'>;
  meadow(st, PALE_GREEN);
  const pip = guide(st, 30, 298), rows = chart(st, counts), on = new Set<number>();
  const stickers = rows[a].stickers.map((s, j) => {
    st.el('circle', { class: 'mi-ring', cy: -13, r: 15 }, s);
    st.el('rect', { x: -15, y: -32, width: 31, height: 42, fill: 'transparent' }, s);
    tap(s, `${PET_NAMES[a]} sticker ${j + 1}`, () => {
      const was = on.has(j);
      if (was) on.delete(j); else on.add(j);
      s.setAttribute('aria-pressed', String(!was));
      s.style.translate = was ? '' : '0 -9px';
      ctx.sfx.tick();
    });
    s.setAttribute('aria-pressed', 'false');
    s.dataset.role = 'game-pick';
    return s;
  });
  return {
    answer: () => (on.size ? String(on.size) : null),
    choose: d => stickers.slice(-Number(d)).forEach(clickOn),
    react(ok) {
      if (!ok) { sad(st, pip); shake(st, rows[a].o); return; }
      for (let j = 0; j < counts[b]; j++) {
        const x = 128 + j * 31;
        st.el('line', { x1: x, y1: rowY(a), x2: x, y2: rowY(b), stroke: '#047857', 'stroke-width': 3, 'stroke-dasharray': '5 4' }).style.pointerEvents = 'none';
      }
      st.win(200, 120, pip);
    },
  };
};

const sameGame: Maker = (st, q, ctx) => {
  const { counts } = q.view as ViewOf<'rows'>;
  meadow(st, PALE_GREEN);
  const pip = guide(st, 30, 298);
  chart(st, counts);
  return picks(st, ctx, pip, q.options, (name, _, pick) => {
    const i = PET_NAMES.indexOf(name), o = st.g(223, rowY(i));
    st.el('rect', { class: 'mi-ring', x: -168, y: -29, width: 336, height: 58, rx: 14 }, o);
    st.el('rect', { x: -163, y: -26, width: 326, height: 52, fill: 'transparent' }, o);
    return tap(o, `${name} row`, pick);
  });
};

const totalGame: Maker = (st, q, ctx) => {
  const { counts } = q.view as ViewOf<'rows'>;
  meadow(st, PALE_GREEN);
  const pip = guide(st, 30, 298);
  chart(st, counts);
  return numbers(st, ctx, pip, q.options, 262);
};

const tableGame: Maker = (st, q, ctx) => {
  const { counts, tables = [] } = q.view as ViewOf<'party'>;
  meadow(st, BLUE_SKY);
  const pip = guide(st, 30, 298);
  party(st, counts, 52, 104, 48, 28);
  return picks(st, ctx, pip, tables, (key, k, pick) => {
    const o = st.g(120 + k * 105, 200), ns = key.split(' ');
    st.el('rect', { class: 'mi-ring', x: -52, y: -80, width: 104, height: 160, rx: 16 }, o);
    paper(st, -46, -74, 92, 148, '#fffdf7', o);
    ns.forEach((v, i) => { pic(st, -18, -34 + i * 46, PETS[i], 26, o); word(st, 22, -44 + i * 46, v, 26, o); });
    st.el('rect', { x: -50, y: -80, width: 100, height: 160, fill: 'transparent' }, o);
    return tap(o, `Table ${ns.join(', ')}`, pick);
  });
};

const sortGame: Maker = (st, q, ctx) => {
  const { emoji } = q.view as ViewOf<'item'>;
  meadow(st, BLUE_SKY);
  const pip = guide(st, 30, 298), item = pic(st, 110, 70, emoji, 52);
  const rooms = new Map<string, Piece>();
  house(st, (b, _, o) => rooms.set(boxName(b), o));
  const game = picks(st, ctx, pip, q.options, (key, _, pick) => tap(rooms.get(key)!, key, pick));
  return {
    ...game,
    react(ok) {
      if (!ok) { sad(st, pip); shake(st, item); return; }
      const [x, y] = roomAt(BOXES.findIndex(b => boxName(b) === q.target));
      void st.go(item, x, y, { s: 0.65 });
      st.win(200, 120, pip);
    },
  };
};

const skyGame: Maker = (st, q, ctx) => {
  const { counts } = q.view as ViewOf<'sky'>;
  meadow(st, PALE_GREEN);
  skyline(st, counts);
  return numbers(st, ctx, guide(st, 30, 298), q.options, 281);
};

const SPOTS: Record<Zone, [number, number][]> = {
  onlyA: [[135, 105], [135, 155], [135, 205]], both: [[235, 100], [235, 148], [235, 196]],
  onlyB: [[335, 105], [335, 155], [335, 205]], neither: [[372, 264], [325, 264]],
};
const whoGame: Maker = (st, q, ctx) => {
  const { counts, table } = q.view as ViewOf<'who'>;
  meadow(st, BLUE_SKY);
  const pip = guide(st, 30, 298);
  hoops(st, table);
  const kids: { o: Piece; z: Zone; on: boolean }[] = [];
  ZONES.forEach((z, k) => {
    for (let i = 0; i < counts[k]; i++) {
      const [cx, cy] = cellAt(z);
      const [x, y] = table ? [cx - 36 + i * 36, cy + 6] : SPOTS[z][i];
      const o = kid(st, x, y, LIKES[z]), child = { o, z, on: false };
      kids.push(child);
      tap(o, `Child ${kids.length} likes ${LIKES[z]}`, () => { child.on = !child.on; o.setAttribute('aria-pressed', String(child.on)); ctx.sfx.tick(); });
      o.setAttribute('aria-pressed', 'false');
      o.dataset.role = 'game-pick';
      o.dataset.zone = z;
    }
  });
  return {
    answer: () => (kids.some(k => k.on) ? ZONES.map(z => kids.filter(k => k.on && k.z === z).length).join(' ') : null),
    choose: a => a.split(' ').forEach((n, i) => kids.filter(k => k.z === ZONES[i]).slice(0, Number(n)).forEach(k => clickOn(k.o))),
    react(ok) {
      if (!ok) return sad(st, pip);
      kids.filter(k => k.on).forEach(k => hop(st, k.o));
      st.win(200, 120, pip);
    },
  };
};

const tallyGame: Maker = (st, q, ctx) => {
  const { counts } = q.view as ViewOf<'votes'>;
  meadow(st, BLUE_SKY);
  const pip = guide(st, 30, 298), mine = [0, 0, 0], groups: SVGElement[] = [];
  paper(st, 8, 8, 122, 150);
  word(st, 69, 32, 'Votes', 15);
  counts.forEach((v, i) => { pic(st, 40, 70 + i * 36, PETS[i], 24); word(st, 92, 64 + i * 36, v, 24); });
  const rows = [0, 1, 2].map(i => {
    const o = st.g(0, 0), y = 50 + i * 70;
    st.el('rect', { class: 'mi-ring', x: 140, y: y - 32, width: 252, height: 64, rx: 14 }, o);
    paper(st, 144, y - 28, 244, 56, '#fffdf7', o);
    pic(st, 170, y + 18, PETS[i], 30, o);
    const marks = groups[i] = st.el('g', {}, o);
    st.el('rect', { x: 144, y: y - 30, width: 244, height: 60, fill: 'transparent' }, o);
    tap(o, `Add stick for ${PET_NAMES[i]}`, () => {
      mine[i] = mine[i] >= 10 ? 0 : mine[i] + 1;
      marks.replaceChildren();
      sticks(st, 212, y - 1, mine[i], marks);
      ctx.sfx.tick();
    });
    o.dataset.role = 'game-add';
    return o;
  });
  return {
    answer: () => (mine.some(Boolean) ? mine.join(' ') : null),
    choose: a => a.split(' ').forEach((n, i) => { for (let j = 0; j < Number(n); j++) clickOn(rows[i]); }),
    react(ok) {
      if (ok) return st.win(200, 120, pip);
      sad(st, pip);
      const bad = counts.findIndex((v, i) => v !== mine[i]);
      if (groups[bad]) shake(st, groups[bad]);
    },
  };
};

const GAMES: Record<GraphQuestion['kind'], Maker> = {
  tallest: tallestGame, build: buildGame, more: moreGame, same: sameGame, total: totalGame,
  table: tableGame, sort: sortGame, sky: skyGame, who: whoGame, tally: tallyGame,
};

function build(el: HTMLElement, q: GraphQuestion, ctx: ToyContext) {
  const st = createStage(), game = GAMES[q.kind](st, q, ctx);
  const root = h('div', { class: 'w-full min-w-0 max-w-[640px] mx-auto' }, st.root);
  el.append(root);
  return { game, destroy: () => { st.destroy(); root.remove(); } };
}

export function gameChallenge(el: HTMLElement, q: GraphQuestion, ctx: ToyContext): ChallengeView<string | null> {
  let page = build(el, q, ctx);
  return {
    // Check calls this: the scene then shows what the child's answer does.
    getAnswer: () => {
      const a = page.game.answer();
      if (a !== null) page.game.react(a === q.target);
      return a;
    },
    hasAnswer: () => page.game.answer() !== null,
    reset: () => { page.destroy(); page = build(el, q, ctx); },
    destroy: () => page.destroy(),
  };
}

export function gameShow(el: HTMLElement, q: GraphQuestion, ctx: ToyContext): View {
  const page = build(el, q, ctx);
  page.game.choose(q.target);
  page.game.react(true);
  // Pictures in the scene are buttons, so the whole page stops listening.
  el.querySelectorAll<HTMLElement>('[data-role="scene"]').forEach(e => { e.style.pointerEvents = 'none'; });
  return { destroy: page.destroy };
}
