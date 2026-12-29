// Treasure Map grades 1-3 as pop-up book scenes (approved mockup phase2-treasuremap-popup.html).
import type { ChallengeView, ToyContext } from '../../../core/types';
import type { MapItem, MapQuestion, MapView } from '../../../packs/math/treasureMap';
import { button, h } from '../../../ui/dom';
import { ART, L, friend } from '../measureIt/art';
import { tap } from '../measureIt/rest';
import { createStage, type Piece, type Stage2D } from '../measureIt/stage';
import { page, paper, popUp, shake, thing, word } from '../clock/scenes';
import { BLUE_SKY, PALE_GREEN, sad, type Hoho } from '../mirrorMove/page';
import { THINGS, fmtMove, waysFor, type Way } from './shared';

const INK = '#3a2a24', CREAM = '#fdeccd', WHITE = '#fffdf7', CORAL = '#e8413a';
const PLAIN = 'bg-white border-2 border-slate-300 text-slate-700 text-lg min-h-14 !px-2';
/** Shows a line under the picture and reads it. */
type Say = (text: string) => void;
type Cell = { r: number; c: number };

export const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const spoken = (move: string) => move.replace(', ', ', then ');

// ---------- our own cut-paper things, feet at 0,0 ----------
const OWN: Record<string, string> = {
  tree: `<path d="M-5 0 V-22 H5 V0Z" fill="#8a5a34" ${L}/><path d="M-22 -22 C-36 -34 -22 -52 -12 -46 C-12 -64 14 -64 12 -48 C28 -54 34 -30 22 -22 C10 -16 -10 -16 -22 -22Z" fill="#62c24c" ${L}/>`,
  house: `<path d="M-22 0 V-30 H22 V0Z" fill="#ffd766" ${L}/><path d="M-30 -28 L0 -56 L30 -28Z" fill="#e8413a" ${L}/><path d="M-7 0 V-18 H7 V0Z" fill="#8a5a34" ${L}/>`,
  star: `<path d="M0 -56 L8 -38 L28 -36 L13 -22 L17 -2 L0 -13 L-17 -2 L-13 -22 L-28 -36 L-8 -38Z" fill="#ffcf3f" ${L}/>`,
  boat: `<path d="M-30 -16 H30 L20 0 H-20Z" fill="#8a5a34" ${L}/><path d="M0 -16 V-56" fill="none" ${L}/><path d="M3 -54 L26 -22 H3Z" fill="#e8413a" ${L}/><path d="M-3 -46 L-20 -22 H-3Z" fill="#fffdf7" ${L}/>`,
  flower: `<path d="M0 0 V-22" fill="none" stroke="#4f8f46" stroke-width="6" stroke-linecap="round"/>${[0, 72, 144, 216, 288].map(a => `<ellipse cy="-48" rx="10" ry="13" fill="#ff9ac1" ${L} transform="rotate(${a} 0 -34)"/>`).join('')}<circle cy="-34" r="8" fill="#ffcf3f" ${L}/>`,
  moon: `<path d="M8 -56 C-30 -54 -34 -4 8 -2 C18 -2 26 -6 30 -14 C0 -10 -6 -46 8 -56Z" fill="#ffd766" ${L}/>`,
  key: `<circle cx="-14" cy="-30" r="15" fill="#ffcf3f" ${L}/><circle cx="-14" cy="-30" r="6" fill="#fffdf7" ${L}/><path d="M1 -34 H30 V-18 H23 V-26 H17 V-20 H11 V-26 H1Z" fill="#ffcf3f" ${L}/>`,
  drum: `<path d="M-24 -34 V-8 Q0 6 24 -8 V-34Z" fill="#e8413a" ${L}/><path d="M-24 -30 L-12 -2 L0 -28 L12 -2 L24 -30" fill="none" stroke="#fffdf7" stroke-width="3"/><ellipse cy="-34" rx="24" ry="9" fill="#fff1d8" ${L}/>`,
  chest: `<path d="M-30 0 V-30 H30 V0Z" fill="#c98a4b" ${L}/><path d="M-30 -30 Q0 -52 30 -30Z" fill="#8a5a34" ${L}/><rect x="-6" y="-34" width="12" height="14" rx="3" fill="#ffcf3f" ${L}/>`,
};
export function art(st: Stage2D, name: string, k: number, parent: Element) {
  const o = st.paper(st.el('g', {}, st.el('g', {}, parent)));
  o.setAttribute('transform', `scale(${k})`);
  o.innerHTML = name === 'cat' || name === 'dog' ? friend(cap(name), 'calm', 0.34) : OWN[name] ?? ART[name === 'fish' ? '🐠' : '🍎'];
  return o;
}

// ---------- the map sheet ----------
export interface Sheet { rows: number; cols: number; cell: number; top: number; x0: number; xy(r: number, c: number): [number, number]; inside(r: number, c: number): boolean }
export function sheet(st: Stage2D, rows: number, cols: number, cell: number, top: number, sea = false, parent: Element = st.svg, cx = 200): Sheet {
  const x0 = cx - cols * cell / 2;
  const xy = (r: number, c: number): [number, number] => [x0 + c * cell + cell / 2, top + r * cell + cell / 2];
  paper(st, cx, top + rows * cell / 2, cols * cell + 14, rows * cell + 14, sea ? '#d9eefa' : '#f7e7bd', parent, 14);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++)
    st.el('rect', { x: x0 + c * cell + 2, y: top + r * cell + 2, width: cell - 4, height: cell - 4, rx: 9, fill: (r + c) % 2 ? (sea ? '#c7e4f5' : '#efdba6') : (sea ? '#d2eaf8' : '#f4e4b4') }, parent);
  return { rows, cols, cell, top, x0, xy, inside: (r, c) => r >= 0 && c >= 0 && r < rows && c < cols };
}
/** A thing standing in a square; a button when `fn` is given. */
export function stand(st: Stage2D, m: Sheet, t: MapItem, fn?: () => void, role = 'map-item', parent: Element = st.svg) {
  const [x, y] = m.xy(t.r, t.c), o = st.g(x, y + m.cell * 0.38, parent), b = st.el('g', {}, o);
  art(st, t.name, m.cell / 86, b);
  popUp(st, b);
  if (!fn) { o.classList.add('mi-ghost'); return o; }
  b.classList.add('mi-bob');
  o.classList.add('tm-pick');
  o.setAttribute('data-role', role);
  st.el('rect', { x: -m.cell / 2 + 3, y: -m.cell * 0.86, width: m.cell - 6, height: m.cell - 6, fill: 'transparent' }, o);
  return tap(o, t.name, fn);
}
/** A square you can tap. */
export function spot(st: Stage2D, m: Sheet, r: number, c: number, label: string, fn: () => void, parent: Element = st.svg) {
  const o = st.g(...m.xy(r, c), parent);
  o.setAttribute('data-role', 'map-square');
  st.el('rect', { x: -m.cell / 2 + 3, y: -m.cell / 2 + 3, width: m.cell - 6, height: m.cell - 6, fill: 'transparent' }, o);
  return tap(o, label, fn);
}
/** A paper dog (or boat) that goes square by square and leaves a trail. */
function explorer(st: Stage2D, ctx: ToyContext, m: Sheet, from: Cell, boat = false) {
  const trail = st.el('g'), [x, y] = m.xy(from.r, from.c), low = m.cell * 0.4;
  const o = st.g(x, y + low), body = st.el('g', { class: 'mi-bob' }, o);
  o.classList.add('mi-ghost');
  if (boat) art(st, 'boat', m.cell / 80, body);
  else body.innerHTML = friend('Dog', 'calm', m.cell / 230);
  let at = { ...from };
  async function step(dr: number, dc: number) {
    const [px, py] = m.xy(at.r, at.c);
    const mark = st.el('g', {}, trail);
    if (boat) st.el('path', { d: `M${px - 10} ${py} q5 -6 10 0 t10 0`, stroke: WHITE, 'stroke-width': 3, fill: 'none' }, mark);
    else for (const [a, b] of [[-7, 4], [7, -6]]) st.el('ellipse', { cx: px + a, cy: py + b + 8, rx: 4, ry: 5.5, fill: '#8a5a34' }, mark);
    at = { r: at.r + dr, c: at.c + dc };
    const [nx, ny] = m.xy(at.r, at.c);
    ctx.sfx.tick();
    st.play(body, [{ translate: '0 0' }, { translate: '0 -14px' }, { translate: '0 0' }], { duration: 360 });
    await st.go(o, nx, ny + low, { ms: 420 });
    await st.wait(60);
  }
  return {
    o, step,
    at: () => ({ ...at }),
    async walk(dx: number, dy: number) {
      for (let i = 0; i < Math.abs(dx); i++) { if (!st.alive()) return; await step(0, Math.sign(dx)); }
      for (let i = 0; i < Math.abs(dy); i++) { if (!st.alive()) return; await step(Math.sign(dy), 0); }
    },
    home() { at = { ...from }; trail.replaceChildren(); void st.go(o, x, y + low, { ms: 300 }); },
  };
}
/** A dotted arrow from one square to another. */
export function arrow(st: Stage2D, m: Sheet, a: Cell, b: Cell, parent: Element) {
  const [x1, y1] = m.xy(a.r, a.c), [x2, y2] = m.xy(b.r, b.c), o = st.el('g', {}, parent);
  o.classList.add('mi-ghost');
  const ang = Math.atan2(y2 - y1, x2 - x1), ex = x2 - Math.cos(ang) * 26, ey = y2 - Math.sin(ang) * 26;
  st.el('path', { d: `M${x1} ${y1}L${ex} ${ey}`, stroke: CORAL, 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-dasharray': '2 12', fill: 'none' }, o);
  st.el('path', { d: 'M14 0L-4 -10L-4 10Z', fill: CORAL, transform: `translate(${ex} ${ey}) rotate(${ang * 180 / Math.PI})` }, o);
  st.play(o, [{ opacity: 0 }, { opacity: 1 }], { duration: 400 });
}
/** The four compass signs; buttons when `fn` is given. `hidden` leaves the letters off. */
function compass(st: Stage2D, m: Sheet, fn?: (way: string) => void, hidden = false) {
  const mx = 200, my = m.top + m.rows * m.cell / 2;
  const list: [string, number, number][] = [['north', mx, m.top - 19], ['south', mx, m.top + m.rows * m.cell + 19], ['west', m.x0 - 24, my], ['east', m.x0 + m.cols * m.cell + 24, my]];
  return new Map(list.map(([way, x, y]) => {
    const o = st.g(x, y), b = st.paper(st.el('g', {}, o));
    st.el('circle', { r: fn ? 18 : 13, fill: way === 'north' ? CORAL : WHITE, stroke: INK, 'stroke-width': 2 }, b);
    const text = word(st, 0, 6, hidden ? '?' : way[0].toUpperCase(), fn ? 18 : 14, b, way === 'north' ? WHITE : INK);
    if (fn) {
      b.classList.add('mi-bob');
      o.classList.add('tm-pick');
      o.setAttribute('data-role', `walk-${way}`);
      st.el('circle', { r: 22, fill: 'transparent' }, o);
      tap(o, way, () => fn(way));
    } else o.classList.add('mi-ghost');
    return [way, { o, show: () => { text.textContent = way[0].toUpperCase(); } }] as const;
  }));
}
export const lit = (all: Iterable<Element>, one: Element | null) => { for (const e of all) e.setAttribute('aria-pressed', String(e === one)); };
export function treasure(st: Stage2D, m: Sheet, at: Cell, parent: Element = st.svg) {
  const [x, y] = m.xy(at.r, at.c), o = st.g(x, y + m.cell * 0.4, parent), b = st.el('g', {}, o);
  o.classList.add('mi-ghost');
  art(st, 'chest', m.cell / 90, b);
  popUp(st, b);
  if (parent === st.svg) st.burst(x, y - 10, ['#ffcf3f', '#ffd766', '#f59e0b'], 14);
}
/** A round green key with a sign on it. */
function key(st: Stage2D, x: number, y: number, turn: number, label: string, role: string, fn: () => void) {
  const o = st.g(x, y), b = st.paper(st.el('g', {}, o));
  o.setAttribute('data-role', role);
  st.el('circle', { r: 21, fill: '#047857', stroke: INK, 'stroke-width': 2.5 }, b);
  st.el('path', { d: 'M11 0L-5.5 -10V10Z', fill: WHITE, transform: `rotate(${turn})` }, b);
  st.el('circle', { r: 23, fill: 'transparent' }, o);
  return tap(o, label, fn);
}
/** Arrows that build a move. */
function movePad(st: Stage2D, ctx: ToyContext, ways: Way[], y: number) {
  let dx = 0, dy = 0;
  const card = st.el('g');
  const paint = () => {
    card.replaceChildren();
    paper(st, 200, y - 2, 154, 44, WHITE, card);
    const text = fmtMove(ways, dx, dy) || 'No move yet';
    word(st, 200, y + 4, text.replace(', ', ' · '), text.length > 12 ? 14 : 17, card);
  };
  const add = (x: number, ky: number, turn: number, way: Way) => key(st, x, ky, turn, `one ${way.go}`, `move-${way.go}`, () => {
    dx = Math.max(-4, Math.min(4, dx + way.dc));
    dy = Math.max(-3, Math.min(3, dy + way.dr));
    ctx.sfx.tick();
    paint();
  });
  add(74, y, 180, ways[2]); add(326, y, 0, ways[3]); add(98, y + 46, -90, ways[0]); add(302, y + 46, 90, ways[1]);
  paint();
  return { get: (): [number, number] => [dx, dy], set(a: number, b: number) { dx = a; dy = b; paint(); } };
}

// ---------- Explore ----------
type Topic = [string, (st: Stage2D, ctx: ToyContext, say: Say) => void];
export const place = (list: readonly (readonly [string, number, number])[]): MapItem[] => list.map(([name, r, c]) => ({ ...THINGS.find(t => t.name === name)!, r, c }));
export function relationOf(ways: Way[], a: Cell, b: Cell) { return ways.find(k => Math.sign(a.r - b.r) === k.dr && Math.sign(a.c - b.c) === k.dc)!; }

/** Grade 1: the cat jumps above, below and beside the box. */
function aboveTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  page(st, PALE_GREEN);
  const m = sheet(st, 3, 3, 92, 60);
  const [bx, by] = m.xy(1, 1), crate = st.g(bx, by + 34);
  art(st, 'chest', 1.05, crate);
  const [sx, sy] = m.xy(2, 0), cat = st.g(sx, sy + 36);
  cat.classList.add('mi-ghost');
  st.el('g', { class: 'mi-bob' }, cat).innerHTML = friend('Cat', 'calm', 0.36);
  ([[0, 1, 'above the box'], [2, 1, 'below the box'], [1, 0, 'to the left of the box'], [1, 2, 'to the right of the box']] as const).forEach(([r, c, where]) => {
    const [x, y] = m.xy(r, c), paw = st.el('g', { opacity: 0.55 });
    for (const [a, b] of [[-9, 6], [9, -6]]) st.el('ellipse', { cx: x + a, cy: y + b, rx: 6, ry: 8, fill: '#8a5a34' }, paw);
    spot(st, m, r, c, where, () => {
      ctx.sfx.tick();
      paw.setAttribute('opacity', '0');
      void st.go(cat, x, y + 36, { ms: 600 });
      say(`The cat is ${where}.`);
    });
  });
  st.svg.append(cat);
  say('Tap a paw print. Watch the cat jump.');
}
/** Grade 1: between, or at one side. */
function betweenTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  page(st, BLUE_SKY);
  const m = sheet(st, 1, 5, 70, 170);
  place([['tree', 0, 1], ['house', 0, 3]]).forEach(t => stand(st, m, t));
  const cat = st.g(200, 310);
  cat.classList.add('mi-ghost');
  st.el('g', { class: 'mi-bob' }, cat).innerHTML = friend('Cat', 'calm', 0.34);
  ([[0, 'to the left of the tree'], [2, 'between the tree and the house'], [4, 'to the right of the house']] as const).forEach(([c, where]) => {
    const [x, y] = m.xy(0, c);
    st.el('ellipse', { cx: x, cy: y + 20, rx: 24, ry: 9, fill: WHITE, stroke: '#8a5a34', 'stroke-dasharray': '5 5', 'stroke-width': 2.5 });
    spot(st, m, 0, c, where, () => {
      ctx.sfx.tick();
      void st.go(cat, x, y + 27, { ms: 600 });
      if (c === 2) st.burst(x, y - 30, undefined, 10);
      say(`The cat is ${where}.`);
    });
  });
  st.svg.append(cat);
  say('Tap a circle. Where is the cat now?');
}
/** Grade 1: tap one thing, then another. */
function mapTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  page(st, CREAM);
  const m = sheet(st, 3, 3, 92, 60);
  const items = place([['tree', 0, 0], ['cat', 0, 1], ['house', 0, 2], ['fish', 1, 0], ['star', 1, 2], ['boat', 2, 0], ['flower', 2, 1]]);
  const lines = st.el('g');
  let first: MapItem | null = null;
  const picks: Element[] = [];
  items.forEach((t, i) => picks.push(stand(st, m, t, () => {
    ctx.sfx.tick();
    if (!first) { first = t; lines.replaceChildren(); lit(picks, picks[i]); say(`You tapped the ${t.name}. Now tap another thing.`); return; }
    const a: MapItem = first;
    first = null;
    lit(picks, null);
    if (a === t) return say(`That is the ${a.name}. Now tap a different thing.`);
    if (a.r !== t.r && a.c !== t.c) return say(`The ${a.name} and the ${t.name} are not in a line. Try the same row or column.`);
    const mid = items.find(k => a.r === t.r ? k.r === a.r && k.c === (a.c + t.c) / 2 : k.c === a.c && k.r === (a.r + t.r) / 2);
    arrow(st, m, t, a, lines);
    say(`The ${a.name} is ${relationOf(waysFor(1), a, t).rel} the ${t.name}.${mid && a.r === t.r ? ` The ${mid.name} is between them.` : ''}`);
  }, 'pick-item')));
  st.svg.append(lines);
  say('Tap one thing, then another.');
}
/** Grade 2: walk one square at a time and count the steps. */
function walkTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  const { pip } = page(st, PALE_GREEN);
  const m = sheet(st, 3, 4, 84, 70), ways = waysFor(2), start = { r: 1, c: 0 };
  const items = place([['tree', 0, 1], ['house', 0, 3], ['apple', 1, 2], ['fish', 2, 0], ['key', 2, 3]]);
  items.forEach(t => stand(st, m, t));
  const dog = explorer(st, ctx, m, start);
  const hops: string[] = [], card = st.el('g');
  const paint = () => {
    card.replaceChildren();
    paper(st, 200, 356, 256, 40, WHITE, card);
    word(st, 200, 362, hops.slice(-3).join(', ') || 'Your moves', 17, card).setAttribute('data-role', 'path');
  };
  paint();
  let moving = false;
  for (let r = 0; r < m.rows; r++) for (let c = 0; c < m.cols; c++) spot(st, m, r, c, `square ${r + 1}, ${c + 1}`, () => {
    const me = dog.at(), dr = r - me.r, dc = c - me.c;
    if (moving) return;
    if (Math.abs(dr) + Math.abs(dc) !== 1) { sad(st, pip); ctx.sfx.tryAgain(); return say('Tap a square next to the dog.'); }
    moving = true;
    pip.mood('calm');
    const go = ways.find(k => k.dr === dr && k.dc === dc)!.go, last = hops[hops.length - 1];
    if (last?.endsWith(` ${go}`)) hops[hops.length - 1] = `${parseInt(last, 10) + 1} ${go}`;
    else hops.push(`1 ${go}`);
    paint();
    void dog.step(dr, dc).then(() => { moving = false; });
    const on = items.find(t => t.r === r && t.c === c);
    if (on) st.burst(...m.xy(r, c), undefined, 10);
    say(`You moved 1 ${go}.${on ? ` You found the ${on.name}!` : ''}`);
  });
  st.svg.append(dog.o);
  say('Tap the square next to the dog.');
}
/** Grade 2: build a move with arrows, then press Go. */
function cardTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  const { pip } = page(st, BLUE_SKY);
  const m = sheet(st, 3, 4, 74, 58), ways = waysFor(2);
  const items = place([['star', 0, 0], ['moon', 0, 3], ['drum', 1, 2], ['flower', 2, 1], ['boat', 2, 3]]);
  items.forEach(t => stand(st, m, t));
  const dog = explorer(st, ctx, m, { r: 1, c: 0 });
  const pad = movePad(st, ctx, ways, 316);
  let moving = false;
  const go = st.g(200, 372), face = st.paper(st.el('g', { class: 'mi-bob' }, go));
  go.setAttribute('data-role', 'plan-go');
  st.el('rect', { x: -42, y: -19, width: 84, height: 38, rx: 18, fill: CORAL, stroke: INK, 'stroke-width': 2.5 }, face);
  word(st, 0, 7, 'Go!', 20, face, WHITE);
  tap(go, 'Go', () => {
    const [dx, dy] = pad.get(), me = dog.at();
    if (moving) return;
    if (!dx && !dy) { sad(st, pip); return say('Make a move first.'); }
    if (!m.inside(me.r + dy, me.c + dx)) { sad(st, pip); ctx.sfx.tryAgain(); return say('That goes off the map. Try a smaller move.'); }
    moving = true;
    pip.mood('calm');
    void dog.walk(dx, dy).then(() => {
      moving = false;
      const at = dog.at(), on = items.find(t => t.r === at.r && t.c === at.c);
      if (on) st.burst(...m.xy(at.r, at.c), undefined, 10);
      say(`You followed ${spoken(fmtMove(ways, dx, dy))}.${on ? ` You landed on the ${on.name}.` : ''}`);
    });
  });
  say('Make a move with the arrows. Then tap Go.');
}
/** Grade 3: sail with the compass and see the path grow. */
function compassTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  const { pip } = page(st, BLUE_SKY);
  const m = sheet(st, 5, 5, 50, 72, true), ways = waysFor(3);
  const boat = explorer(st, ctx, m, { r: 2, c: 2 }, true);
  const hops: string[] = [], card = st.el('g');
  const paint = () => {
    card.replaceChildren();
    paper(st, 200, 376, 256, 36, WHITE, card);
    word(st, 200, 382, hops.slice(-3).join(', ') || 'Your path', 16, card).setAttribute('data-role', 'path');
  };
  paint();
  let moving = false;
  compass(st, m, name => {
    const k = ways.find(x => x.go === name)!, me = boat.at();
    if (moving) return;
    if (!m.inside(me.r + k.dr, me.c + k.dc)) { sad(st, pip); ctx.sfx.tryAgain(); return say('That is the edge of the sea. Try another way.'); }
    moving = true;
    pip.mood('calm');
    const last = hops[hops.length - 1];
    if (last?.endsWith(` ${name}`)) hops[hops.length - 1] = `${parseInt(last, 10) + 1} ${name}`;
    else hops.push(`1 ${name}`);
    paint();
    void boat.step(k.dr, k.dc).then(() => { moving = false; });
    say(`The boat sails 1 ${name}.`);
  });
  st.svg.append(boat.o);
  say('Tap N, S, E or W. Watch the boat sail.');
}
/** Grade 3: the way from the boat to each thing. */
function findTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  page(st, BLUE_SKY);
  const m = sheet(st, 4, 5, 58, 82, true), ways = waysFor(3), me = { r: 2, c: 0 };
  compass(st, m);
  const boat = explorer(st, ctx, m, me, true);
  const lines = st.el('g'), picks: Element[] = [];
  place([['tree', 0, 2], ['fish', 1, 0], ['moon', 1, 4], ['star', 2, 2], ['house', 3, 1], ['key', 3, 4]]).forEach((t, i) => picks.push(stand(st, m, t, () => {
    ctx.sfx.tick();
    lit(picks, picks[i]);
    lines.replaceChildren();
    const dx = t.c - me.c, dy = t.r - me.r, corner = { r: me.r, c: t.c };
    if (dx) arrow(st, m, me, corner, lines);
    if (dy) arrow(st, m, corner, t, lines);
    say(`The ${t.name} is ${spoken(fmtMove(ways, dx, dy))} from the boat.`);
  }, 'find-item')));
  st.svg.append(lines, boat.o);
  say('Tap a thing. See the way from the boat.');
}

const TOPICS: Record<number, Topic[]> = {
  1: [['Above, below', aboveTopic], ['Between', betweenTopic], ['The map', mapTopic]],
  2: [['Walk', walkTopic], ['Move card', cardTopic]],
  3: [['Compass', compassTopic], ['Where is it?', findTopic]],
};

export function sceneExplore(ctx: ToyContext, speak: (text: string) => void): { el: HTMLElement; destroy(): void } {
  const topics = TOPICS[ctx.stage] ?? TOPICS[1];
  const out = h('p', { class: 'text-center font-display font-bold text-lg min-h-14', role: 'scene-say' });
  out.setAttribute('aria-live', 'polite');
  const holder = h('div');
  let st: Stage2D | undefined;
  const tabs = topics.map(([name], i) => button(name, () => show(i), PLAIN, 'scene-topic'));
  function show(topic: number) {
    st?.destroy();
    const made = st = createStage();
    let ready = false; // the first line is shown, not spoken
    const say: Say = text => { if (!made.alive()) return; out.textContent = text; if (ready) speak(text); };
    holder.replaceChildren(made.root);
    topics[topic][1](made, ctx, say);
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
  /** null while the answer is not complete. */
  answer(): string | null;
  reset(): void;
  /** Check: act the answer out. */
  play?(): Promise<void>;
  /** Puts the right answer on the page ("Show me"). */
  show(): void;
}
interface Built { st: Stage2D; ctx: ToyContext; q: MapQuestion; pip: Hoho }

/** The map of a question: its size decides how big the squares are. */
function board({ st, q }: Built): Sheet {
  const m: MapView = q.map, sea = !!m.compass;
  if (m.rows === 1) return sheet(st, 1, m.cols, 72, 170, sea);
  return sheet(st, m.rows, m.cols, m.cols === 3 ? 88 : m.cols === 4 ? 78 : 54, m.compass ? 112 : 92, sea);
}
const itemNamed = (q: MapQuestion, name: string) => q.map.items.find(i => i.name === name)!;

/** Tap a thing on the map (beside, between, and landing from a move in grades 1-2). */
function thingGame(b: Built): Game {
  const { st, ctx, q } = b, m = board(b);
  if (m.top === 112) compass(st, m);
  const picks = new Map<string, Element>();
  let chosen: string | null = null;
  for (const t of q.map.items) {
    if (t.name === q.from && q.moves) continue; // the dog stands there
    picks.set(cap(t.name), stand(st, m, t, () => {
      chosen = cap(t.name);
      lit(picks.values(), picks.get(chosen)!);
      ctx.sfx.tick();
    }, 'choice'));
  }
  const dog = q.moves ? explorer(st, ctx, m, itemNamed(q, q.from!)) : undefined;
  const target = q.map.items.find(i => cap(i.name) === q.target)!;
  return {
    answer: () => chosen,
    reset() { chosen = null; lit(picks.values(), null); dog?.home(); },
    async play() {
      if (dog) { dog.home(); await st.wait(200); await dog.walk(...q.moves!); }
      if (chosen === q.target) treasure(st, m, target);
    },
    show() { if (dog) void dog.walk(...q.moves!); lit(picks.values(), picks.get(q.target)!); },
  };
}
/** Put the cat on the right side of a thing. */
function putGame(b: Built): Game {
  const { st, ctx, q } = b, m = board(b), ways = waysFor(1), t = itemNamed(q, q.from!);
  q.map.items.forEach(i => stand(st, m, i));
  const cat = st.g(44, 330), body = st.el('g', { class: 'mi-bob' }, cat);
  cat.classList.add('mi-ghost');
  body.innerHTML = friend('Cat', 'calm', 0.34);
  let sel: Cell | null = null;
  const moveTo = (c: Cell) => { sel = c; const [x, y] = m.xy(c.r, c.c); void st.go(cat, x, y + 34, { ms: 500 }); };
  for (let r = 0; r < m.rows; r++) for (let c = 0; c < m.cols; c++) {
    if (!q.map.items.some(i => i.r === r && i.c === c)) spot(st, m, r, c, `square ${r + 1}, ${c + 1}`, () => { ctx.sfx.tick(); moveTo({ r, c }); });
  }
  st.svg.append(cat);
  const answer = () => {
    if (!sel) return null;
    const w = ways.find(k => t.r + k.dr === sel!.r && t.c + k.dc === sel!.c);
    return w ? cap(w.rel) : 'Somewhere else';
  };
  return {
    answer,
    reset() { sel = null; void st.go(cat, 44, 330, { ms: 300 }); },
    async play() { if (answer() === q.target) st.burst(...m.xy(sel!.r, sel!.c)); },
    show() { const w = ways.find(k => cap(k.rel) === q.target)!; moveTo({ r: t.r + w.dr, c: t.c + w.dc }); },
  };
}
/** Finish the sentence: word signs, or compass signs on the sea. */
function relationGame(b: Built): Game {
  const { st, ctx, q, pip } = b, sea = !!q.map.compass, m = sea ? board(b) : sheet(st, q.map.rows, q.map.cols, q.map.cols === 3 ? 74 : 70, 84);
  q.map.items.forEach(i => stand(st, m, i));
  const from = itemNamed(q, q.from!), to = itemNamed(q, q.to!);
  for (const t of [from, to]) {
    const [cx, cy] = m.xy(t.r, t.c);
    st.loop(st.el('circle', { cx, cy, r: m.cell * 0.46, fill: 'none', stroke: WHITE, 'stroke-width': 4, 'stroke-dasharray': '6 7' }), [{ opacity: 1 }, { opacity: 0.3 }], 700);
  }
  const picks = new Map<string, Element>();
  let chosen: string | null = null;
  const choose = (v: string) => { chosen = v; lit(picks.values(), picks.get(v)!); ctx.sfx.tick(); };
  if (sea) {
    for (const [way, sign] of compass(st, m, way => choose(cap(`${way} of`)))) {
      sign.o.setAttribute('data-role', 'choice');
      picks.set(cap(`${way} of`), sign.o);
    }
  } else {
    st.place(pip, 372, 96, 0, 0.18);
    ([['Above', 'above'], ['Below', 'below'], ['To the left of', 'left of'], ['To the right of', 'right of']] as const).forEach(([value, label], i) => {
      picks.set(value, thing(st, 53 + i * 98, 352, 84, 50, value, () => choose(value), o => { paper(st, 0, 0, 84, 50, WHITE, o, 14); word(st, 0, 6, label, 17, o); }));
      picks.get(value)!.setAttribute('data-role', 'choice');
    });
  }
  return {
    answer: () => chosen,
    reset() { chosen = null; lit(picks.values(), null); },
    async play() { if (chosen === q.target) arrow(st, m, to, from, st.svg); },
    show() { lit(picks.values(), picks.get(q.target)!); arrow(st, m, to, from, st.svg); },
  };
}
/** Build the move with arrows; the dog or the boat tries it on Check. */
function routeGame(b: Built): Game {
  const { st, ctx, q, pip } = b, sea = !!q.map.compass, ways = waysFor(ctx.stage);
  const m = sheet(st, q.map.rows, q.map.cols, sea ? 44 : 66, sea ? 98 : 90, sea);
  if (sea) compass(st, m);
  const from = itemNamed(q, q.from!);
  q.map.items.filter(i => i !== from).forEach(i => stand(st, m, i));
  const rider = explorer(st, ctx, m, from, sea);
  const pad = movePad(st, ctx, ways, sea ? 332 : 320);
  st.place(pip, 26, sea ? 296 : 302, 0, 0.32);
  const answer = () => { const [dx, dy] = pad.get(); return dx || dy ? fmtMove(ways, dx, dy) : null; };
  return {
    answer,
    reset() { pad.set(0, 0); rider.home(); },
    async play() {
      const [dx, dy] = pad.get();
      if (!m.inside(from.r + dy, from.c + dx)) return;
      rider.home();
      await st.wait(200);
      await rider.walk(dx, dy);
      if (answer() === q.target) treasure(st, m, rider.at());
      else rider.home();
    },
    show() { pad.set(...q.moves!); void rider.walk(...q.moves!); },
  };
}
/** Grade 3: follow the compass moves by drawing the path, square by square. */
function sailGame(b: Built): Game {
  const { st, ctx, q, pip } = b, m = board(b), from = itemNamed(q, q.from!), target = q.map.items.find(i => cap(i.name) === q.target)!;
  compass(st, m);
  q.map.items.forEach(i => stand(st, m, i));
  const trail = st.el('g');
  const boat = st.g(m.xy(from.r, from.c)[0], m.xy(from.r, from.c)[1] + m.cell * 0.4);
  boat.classList.add('mi-ghost');
  art(st, 'boat', m.cell / 90, boat);
  let path: Cell[] = [from];
  const sail = (c: Cell) => {
    const last = path[path.length - 1], [x, y] = m.xy(c.r, c.c), [px, py] = m.xy(last.r, last.c);
    path.push(c);
    st.el('path', { d: `M${px} ${py}L${x} ${y}`, stroke: CORAL, 'stroke-width': 5, 'stroke-dasharray': '2 11', 'stroke-linecap': 'round' }, trail).classList.add('mi-ghost');
    void st.go(boat, x, y + m.cell * 0.4, { ms: 350 });
  };
  for (let r = 0; r < m.rows; r++) for (let c = 0; c < m.cols; c++) spot(st, m, r, c, `square ${r + 1}, ${c + 1}`, () => {
    const last = path[path.length - 1];
    if (Math.abs(r - last.r) + Math.abs(c - last.c) !== 1) { sad(st, pip); return; }
    pip.mood('calm');
    ctx.sfx.tick();
    sail({ r, c });
  });
  st.svg.append(boat);
  const reset = () => { path = [from]; trail.replaceChildren(); void st.go(boat, m.xy(from.r, from.c)[0], m.xy(from.r, from.c)[1] + m.cell * 0.4, { ms: 300 }); };
  return {
    answer() {
      if (path.length < 2) return null;
      const end = path[path.length - 1], on = q.map.items.find(i => i.r === end.r && i.c === end.c);
      return on ? cap(on.name) : 'an empty square';
    },
    reset,
    async play() { const end = path[path.length - 1]; if (end.r === target.r && end.c === target.c) treasure(st, m, target); },
    show() {
      reset();
      const [dx, dy] = q.moves!;
      for (let i = 1; i <= Math.abs(dx); i++) sail({ r: from.r, c: from.c + i * Math.sign(dx) });
      for (let i = 1; i <= Math.abs(dy); i++) sail({ r: from.r + i * Math.sign(dy), c: from.c + dx });
    },
  };
}
/** Grade 3: tap a compass sign that has no letter yet. */
function compassGame(b: Built): Game {
  const { st, ctx, q } = b, m = board(b);
  q.map.items.forEach(i => stand(st, m, i));
  let chosen: string | null = null;
  const signs = compass(st, m, way => { chosen = cap(way); lit(picks.values(), picks.get(chosen)!); ctx.sfx.tick(); }, true);
  const picks = new Map([...signs].map(([way, s]) => { s.o.setAttribute('data-role', 'choice'); return [cap(way), s.o as Element]; }));
  const reveal = () => signs.forEach(s => s.show());
  return {
    answer: () => chosen,
    reset() { chosen = null; lit(picks.values(), null); },
    async play() { if (chosen === q.target) reveal(); },
    show() { reveal(); lit(picks.values(), picks.get(q.target)!); },
  };
}

function choose(q: MapQuestion): [string, (b: Built) => Game] {
  const sea = !!q.map.compass;
  switch (q.kind) {
    case 'put': return [CREAM, putGame];
    case 'relation': return [sea ? BLUE_SKY : PALE_GREEN, relationGame];
    case 'route': return [sea ? BLUE_SKY : CREAM, routeGame];
    case 'compassWord': return [BLUE_SKY, compassGame];
    case 'move': return sea ? [BLUE_SKY, sailGame] : [PALE_GREEN, thingGame];
    default: return [sea || q.kind === 'between' ? BLUE_SKY : PALE_GREEN, thingGame];
  }
}

function build(el: HTMLElement, q: MapQuestion, ctx: ToyContext) {
  const st = createStage();
  const [sky, make] = choose(q);
  const { pip } = page(st, sky);
  const game = make({ st, ctx, q, pip });
  // The empty top of the page is cut off to keep Check in reach.
  st.svg.setAttribute('viewBox', '0 60 400 340');
  thing(st, 56, 76, 96, 30, 'Start again', () => { ctx.sfx.tick(); game.reset(); }, o => {
    paper(st, 0, 0, 92, 28, WHITE, o, 10);
    word(st, 0, 5, '↻ Start again', 13, o);
  });
  const root = h('div', { class: 'w-full min-w-0 max-w-[640px] mx-auto' }, st.root);
  el.append(root);
  return { st, pip: pip as Hoho & Piece, game, root, destroy: () => { st.destroy(); root.remove(); } };
}

export function gameChallenge(el: HTMLElement, q: MapQuestion, ctx: ToyContext): ChallengeView<string | null> {
  const { st, pip, game, destroy } = build(el, q, ctx);
  let done: Promise<void> | undefined;
  return {
    // Check calls this: the page acts the answer out, then Hoho reacts.
    getAnswer: () => {
      const v = game.answer();
      if (v !== null) done = (game.play?.() ?? Promise.resolve()).then(() => {
        if (!st.alive()) return;
        if (v === q.target) st.win(200, 200, pip);
        else { sad(st, pip); shake(st, st.svg); }
      });
      return v;
    },
    settle: () => done,
    hasAnswer: () => game.answer() !== null,
    reset: () => game.reset(),
    destroy,
  };
}

/** "Show me": the page fills in the right answer. */
export function gameShow(el: HTMLElement, q: MapQuestion, ctx: ToyContext) {
  const made = build(el, q, ctx);
  made.st.root.style.pointerEvents = 'none';
  made.game.show();
  return { box: made.root, view: { destroy: made.destroy } };
}
