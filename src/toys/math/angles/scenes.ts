// Angles & Turns as pop-up book scenes (approved mockup phase2-angles-popup.html).
// Grade 2: a paper turtle turns in a pond. Grade 3: a paper crocodile's mouth is the angle.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import { PLACES, isRight, type AngleQuestion, type AngleView } from '../../../packs/math/angles';
import { MOUTH_WORDS, THINGS, mouthOf } from './shared';
import { button, h } from '../../../ui/dom';
import { chooser, tap } from '../measureIt/rest';
import { createStage, type Piece, type Stage2D } from '../measureIt/stage';
import { BLUE_SKY, PALE_GREEN, meadow, sad, type Hoho } from '../mirrorMove/page';

const INK = '#3a2a24';
const L = { stroke: INK, 'stroke-width': 2.5, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' };
const PLAIN = 'bg-white border-2 border-slate-300 text-slate-700 text-lg min-h-14 !px-2';
type Say = (text: string) => void;
type ViewOf<T extends AngleView['type']> = Extract<AngleView, { type: T }>;

/** No movement: the child asked for less, or the browser cannot animate. */
const still = () => !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches || typeof Element.prototype.animate !== 'function';
const guide = (st: Stage2D) => st.hohoAt(30, 298, 0.45);
const hop = (st: Stage2D, e: Element) => st.play(e, [{ translate: '0 0' }, { translate: '0 -14px' }, { translate: '0 0' }], { duration: 360 });
const shake = (st: Stage2D, e: Element) => st.play(e, [{ translate: '0 0' }, { translate: '-7px 0' }, { translate: '7px 0' }, { translate: '0 0' }], { duration: 300, iterations: 2 });
const clickOn = (e: Element) => e.dispatchEvent(new Event('click'));

// ---------- pieces of paper ----------
const cut = (st: Stage2D, parent: Element = st.svg, cls = '') => st.paper(st.el('g', cls ? { class: cls } : {}, parent));
function paper(st: Stage2D, x: number, y: number, w: number, ht: number, fill = '#fffdf7', parent: Element = st.svg) {
  const o = cut(st, parent);
  st.el('rect', { x, y, width: w, height: ht, rx: 12, fill, stroke: INK, 'stroke-width': 2.5 }, o);
  return o;
}
function word(st: Stage2D, x: number, y: number, t: string | number, size = 17, parent: Element = st.svg, fill = INK) {
  const e = st.el('text', { x, y, 'font-size': size, fill }, parent, t);
  e.style.pointerEvents = 'none';
  return e;
}
/** A ring and a finger-sized area around anything square. */
function boxTap(st: Stage2D, o: Piece, w: number, ht: number, label: string, fn: () => void) {
  o.prepend(st.el('rect', { class: 'mi-ring', x: -w / 2 - 4, y: -ht / 2 - 4, width: w + 8, height: ht + 8, rx: 16 }, o));
  st.el('rect', { x: -w / 2, y: -ht / 2, width: w, height: ht, fill: 'transparent' }, o);
  return tap(o, label, fn) as Piece;
}
function roundTap(st: Stage2D, o: Piece, r: number, label: string, fn: () => void) {
  o.prepend(st.el('circle', { class: 'mi-ring', r: r + 7 }, o));
  st.el('circle', { r: r + 6, fill: 'transparent' }, o);
  return tap(o, label, fn) as Piece;
}

// ---------- turning: degrees count clockwise from "up" ----------
const pol = (a: number, r: number): [number, number] => [r * Math.sin(a * Math.PI / 180), -r * Math.cos(a * Math.PI / 180)];
function wedge(from: number, d: number, r: number): string {
  if (!d) return '';
  if (Math.abs(d) >= 360) d = 359.9 * Math.sign(d);
  const [a, b] = pol(from, r), [c, e] = pol(from + d, r);
  return `M0 0 L${a} ${b} A${r} ${r} 0 ${Math.abs(d) > 180 ? 1 : 0} ${d > 0 ? 1 : 0} ${c} ${e}Z`;
}
/** A paper turtle seen from above, nose up. */
const TURTLE = (() => {
  const l = `stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"`;
  return `<g fill="#9fd57a" ${l}><ellipse cx="-27" cy="-18" rx="13" ry="9" transform="rotate(35 -27 -18)"/><ellipse cx="27" cy="-18" rx="13" ry="9" transform="rotate(-35 27 -18)"/><ellipse cx="-27" cy="22" rx="12" ry="9" transform="rotate(-35 -27 22)"/><ellipse cx="27" cy="22" rx="12" ry="9" transform="rotate(35 27 22)"/><path d="M-6 30 L0 46 L6 30Z"/><circle cy="-42" r="16"/></g><circle cx="-6" cy="-47" r="3.5" fill="${INK}"/><circle cx="6" cy="-47" r="3.5" fill="${INK}"/><ellipse cy="2" rx="28" ry="33" fill="#4f8f46" ${l}/><path d="M-12 -14 H12 L20 4 L10 22 H-10 L-20 4Z" fill="#62a653" ${l}/>`;
})();
function turtle(st: Stage2D, x: number, y: number, a = 0) {
  const o = st.g(x, y), r = st.el<SVGGElement>('g', {}, o), p = cut(st, r);
  p.innerHTML = TURTLE;
  const t = { o, a, job: 0, face(v: number) { t.a = v; r.style.transform = `rotate(${v}deg)`; } };
  t.face(a);
  return t;
}
type Turtle = ReturnType<typeof turtle>;
/** Turns the turtle and paints the slice it sweeps. A newer turn stops an older one. */
function turnBy(st: Stage2D, ctx: ToyContext, t: Turtle, d: number, trail: Element | null, ms = 900): Promise<boolean> {
  const from = t.a, job = ++t.job;
  const paint = (part: number) => { t.face(from + part); trail?.setAttribute('d', wedge(from, part, 70)); };
  if (still()) { paint(d); return Promise.resolve(true); }
  const quarters = Math.abs(d) / 90;
  for (let i = 0; i < quarters; i++) setTimeout(() => { if (st.alive()) ctx.sfx.tick(); }, i * ms / quarters);
  return new Promise(done => {
    const t0 = performance.now();
    const step = (now: number) => {
      if (!st.alive() || job !== t.job) return done(false);
      const k = Math.min(1, (now - t0) / ms), e = k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k);
      paint(d * e);
      if (k < 1) requestAnimationFrame(step); else done(true);
    };
    requestAnimationFrame(step);
  });
}
function pond(st: Stage2D, x: number, y: number, r = 78) {
  const o = st.g(x, y), b = cut(st, o);
  st.el('circle', { r, fill: '#a9ddf5', stroke: INK, 'stroke-width': 2.5 }, b);
  for (const a of [0, 90, 180, 270]) { const [cx, cy] = pol(a, r - 8); st.el('circle', { cx, cy, r: 4, fill: '#fffdf7' }, b); }
  return o;
}
const trailIn = (st: Stage2D, o: Element, fill = '#ffd766') =>
  st.el('path', { fill, 'fill-opacity': 0.75, stroke: INK, 'stroke-width': 1.5 }, o);
/** Two signs with a curved arrow each: the way a clock goes, and the other way. */
function waySigns(st: Stage2D, y: number, make: (way: string, dir: number, o: Piece) => void) {
  for (const [way, dir, x] of [['clockwise', 1, 128], ['anticlockwise', -1, 296]] as const) {
    const o = st.g(x, y), b = cut(st, o, 'mi-bob');
    st.el('rect', { x: -70, y: -36, width: 140, height: 76, rx: 14, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, b);
    const arrow = st.el('g', { transform: `scale(${dir} 1)` }, st.g(0, -7, b));
    const [a, c] = pol(-120, 19), [d, e] = pol(120, 19);
    st.el('path', { d: `M${a} ${c} A19 19 0 1 1 ${d} ${e}`, fill: 'none', stroke: '#047857', 'stroke-width': 7, 'stroke-linecap': 'round' }, arrow);
    st.el('path', { d: 'M-11 0 L8 -10 V10Z', fill: '#047857', stroke: '#047857', 'stroke-width': 3, 'stroke-linejoin': 'round', transform: `translate(${d} ${e}) rotate(-25)` }, arrow);
    word(st, 0, 34, way, 16, b);
    make(way, dir, o);
  }
}
/** The four things around the pond, in the same order as PLACES. */
const SPOTS = [['🍎', 200, 60], ['🚗', 336, 178], ['🐠', 200, 294], ['🍃', 64, 178]] as const;

// ---------- the crocodile: its mouth is the angle ----------
function croc(st: Stage2D, hx: number, hy: number, rot: number, deg: number, len = 125) {
  const o = st.g(hx, hy), lo = st.el<SVGGElement>('g', {}, o), up = st.el<SVGGElement>('g', {}, o);
  for (const [parent, top] of [[lo, false], [up, true]] as const) {
    const b = cut(st, parent), s = top ? -1 : 1;
    st.el('path', { d: `M0 0 H${len} Q${len + 14} ${s * 11} ${len} ${s * 22} H8 Q-10 ${s * 18} 0 0Z`, fill: '#62a653', stroke: INK, 'stroke-width': 2.5 }, b);
    for (let x = 40; x < len - 6; x += 18) st.el('path', { d: `M${x} 0 l6 ${-s * 9} l6 ${s * 9}Z`, fill: '#fffdf7', stroke: INK, 'stroke-width': 1.5 }, b);
    if (!top) continue;
    st.el('circle', { cx: 22, cy: -25, r: 11, fill: '#a8dc82', stroke: INK, 'stroke-width': 2.5 }, b);
    st.el('circle', { cx: 25, cy: -27, r: 4.5, fill: INK }, b);
    st.el('circle', { cx: len - 6, cy: -16, r: 3, fill: INK }, b);
  }
  const c = {
    o, deg,
    set(v: number) { c.deg = v; lo.style.transform = `rotate(${-rot}deg)`; up.style.transform = `rotate(${-rot - v}deg)`; },
  };
  c.set(deg);
  return c;
}
type Croc = ReturnType<typeof croc>;
/** Drag anywhere (or use the arrow keys) to open and close, in steps of 15 degrees. */
function drag(st: Stage2D, ctx: ToyContext, c: Croc, hx: number, hy: number, changed: (deg: number) => void) {
  let on = false;
  const to = (v: number) => {
    v = Math.max(15, Math.min(150, Math.round(v / 15) * 15));
    if (v === c.deg) return;
    c.set(v);
    ctx.sfx.tick();
    changed(v);
  };
  const move = (ev: PointerEvent) => {
    const m = st.svg.getScreenCTM?.();
    if (!on || !m) return;
    const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse());
    to(Math.atan2(hy - p.y, p.x - hx) * 180 / Math.PI);
  };
  st.svg.style.touchAction = 'none'; // a drag must not scroll the page
  st.svg.onpointerdown = ev => { on = true; move(ev); };
  st.svg.onpointermove = move;
  st.svg.onpointerup = st.svg.onpointerleave = () => { on = false; };
  c.o.classList.add('mi-tap');
  c.o.dataset.role = 'croc';
  c.o.setAttribute('tabindex', '0');
  c.o.setAttribute('role', 'slider');
  c.o.setAttribute('aria-label', 'Crocodile mouth. Arrow keys open and close it.');
  c.o.addEventListener('keydown', ev => {
    const d = ({ ArrowUp: 15, ArrowLeft: 15, ArrowDown: -15, ArrowRight: -15 } as Record<string, number>)[ev.key];
    if (d) { ev.preventDefault(); to(c.deg + d); }
  });
}
/** The yellow square corner to compare with. */
function corner(st: Stage2D, parent: Element, s = 52) {
  const b = cut(st, parent);
  st.el('path', { d: `M0 0 H${s} V${-s} H0Z`, fill: '#ffd766', 'fill-opacity': 0.7, stroke: INK, 'stroke-width': 2.5 }, b);
  st.el('path', { d: 'M14 0 V-14 H0', fill: 'none', stroke: INK, 'stroke-width': 2.5 }, b);
}

// ---------- things with and without square corners ----------
type Part = [string, Record<string, string | number>];
const shape = (d: string, fill: string): Part => ['path', { d, fill, ...L }];
const dot = (cx: number, cy: number, r: number, fill: string): Part => ['circle', { cx, cy, r, fill }];
/** One drawing per entry in THINGS. */
const ART: Part[][] = [
  [shape('M-26 -32 H26 V32 H-26Z', '#5aaef0'), shape('M-18 -32 V32', 'none')],
  [shape('M-30 -30 H30 V30 H-30Z', '#c9ecf7'), shape('M0 -30 V30 M-30 0 H30', 'none')],
  [shape('M-22 -34 H22 V34 H-22Z', '#c98a4b'), dot(12, 2, 4, '#ffd766')],
  [shape('M0 -34 L9 -11 L33 -10 L14 5 L21 29 L0 15 L-21 29 L-14 5 L-33 -10 L-9 -11Z', '#ffd23f')],
  [shape('M0 -34 L24 30 H-24Z', '#f58b84'), dot(0, -34, 6, '#6D5BD0')],
  [shape('M0 32 L-24 -26 Q0 -40 24 -26Z', '#ffcf3f'), dot(-5, -14, 6, '#d8423a'), dot(7, 0, 5, '#d8423a')],
];
/** Where the square corner lands on each thing: [x, y, turn]. */
const FIT = [[-26, 32, 0], [-30, 30, 0], [-22, 34, 0], [0, -34, 135], [0, -34, 135], [0, 32, -135]] as const;
const spotOf = (k: number): [number, number] => [92 + (k % 3) * 108, 66 + Math.floor(k / 3) * 108];
function thing(st: Stage2D, k: number, i: number, fn: (o: Piece) => void) {
  const [x, y] = spotOf(k), o = st.g(x, y), b = cut(st, o), a = st.el('g', {}, b);
  for (const [tag, attrs] of ART[i]) st.el(tag, attrs, a);
  return boxTap(st, o, 84, 80, THINGS[i].name, () => fn(o));
}

// ---------- Explore ----------
type Topic = [string, (st: Stage2D, ctx: ToyContext, say: Say) => void];

function turnTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  meadow(st, BLUE_SKY);
  const pip = guide(st), c = pond(st, 200, 150, 86), trails = st.el('g', {}, c);
  for (const [ch, x, y] of SPOTS) st.thing(ch, 40, st.g(x, y));
  const t = turtle(st, 200, 150);
  let n = 0, busy = false;
  roundTap(st, t.o, 56, 'Turn the turtle', async () => {
    if (busy) return;
    busy = true;
    if (n === 4) { n = 0; trails.replaceChildren(); }
    const trail = trailIn(st, trails, ['#ffd766', '#f6a24e', '#f58b84', '#c9a7ff'][n]);
    if (!(await turnBy(st, ctx, t, 90, trail, 700))) return;
    const [x, y] = pol(n * 90 + 45, 54);
    word(st, x, y + 8, ++n, 24, c);
    busy = false;
    say(['1 quarter turn.', '2 quarter turns. That is a half turn.', '3 quarter turns.', '4 quarter turns. A whole turn. Back to the start!'][n - 1]);
    if (n === 4) { st.burst(200, 150); hop(st, pip); }
  });
  say('Tap the turtle. Count the turns.');
}

function wayTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  meadow(st, PALE_GREEN);
  guide(st);
  const clock = st.g(100, 110), face = cut(st, clock);
  st.el('circle', { r: 70, fill: '#fffdf7', stroke: INK, 'stroke-width': 4 }, face);
  for (const v of [12, 3, 6, 9]) { const [x, y] = pol(v * 30, 52); word(st, x, y + 6, v, 17, face); }
  const hand = st.el<SVGGElement>('g', {}, clock);
  st.el('path', { d: 'M0 6 L0 -40', stroke: '#e8413a', 'stroke-width': 7, 'stroke-linecap': 'round' }, hand);
  st.el('circle', { r: 6, fill: INK }, clock);
  pond(st, 294, 110, 74);
  const t = turtle(st, 294, 110);
  let at = 0, busy = false;
  waySigns(st, 240, (way, dir, o) => boxTap(st, o, 140, 76, way, async () => {
    if (busy) return;
    busy = true;
    const from = at;
    at += dir * 360;
    hand.style.transform = `rotate(${at}deg)`;
    st.play(hand, [{ transform: `rotate(${from}deg)` }, { transform: `rotate(${at}deg)` }], { duration: 1400, easing: 'ease-in-out' });
    say(dir > 0 ? 'Clockwise: the same way as clock hands.' : 'Anticlockwise: the other way.');
    if (!(await turnBy(st, ctx, t, dir * 360, null, 1400))) return;
    busy = false;
  }));
  say('Tap an arrow. Watch the clock and the turtle.');
}

function mouthTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  meadow(st, BLUE_SKY);
  guide(st);
  corner(st, st.g(170, 220));
  const c = croc(st, 170, 220, 0, 45), tag = st.el('g');
  const show = (v: number) => {
    tag.replaceChildren();
    paper(st, 70, 14, 260, 44, v === 90 ? '#bbf7d0' : '#fffdf7', tag);
    word(st, 200, 43, MOUTH_WORDS[mouthOf(v)], 18, tag);
  };
  drag(st, ctx, c, 170, 220, v => {
    show(v);
    if (v !== 90) return;
    st.burst(196, 194);
    ctx.sfx.success();
    say('Snap! A right angle. It fits the square corner.');
  });
  show(45);
  say('Drag to open the mouth. Find the right angle.');
}

function cornerTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  meadow(st, PALE_GREEN);
  guide(st);
  paper(st, 34, 8, 336, 224);
  const tool = st.g(370, 276);
  corner(st, tool, 28);
  const order = THINGS.map((_, i) => i).sort(() => Math.random() - 0.5);
  let busy = false;
  order.forEach((i, k) => thing(st, k, i, async o => {
    if (busy) return;
    busy = true;
    st.svg.append(tool);
    const [x, y] = spotOf(k), [dx, dy, r] = FIT[i];
    await st.go(tool, x + dx, y + dy, { r, ms: 600 });
    if (!st.alive()) return;
    busy = false;
    ctx.sfx.tick();
    const { name, square } = THINGS[i];
    if (square) hop(st, o); else shake(st, o);
    say(square ? `The ${name} fits. It has a square corner: a right angle.` : `The ${name} does not fit. No right angle there.`);
  }));
  say('Tap a thing. Does the square corner fit?');
}

const TOPICS: Record<number, Topic[]> = {
  2: [['Turn it', turnTopic], ['Which way', wayTopic]],
  3: [['Open and close', mouthTopic], ['Square corners', cornerTopic]],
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
// The scene never gives the answer away: a wrong try only gets a puzzled Hoho.
interface Game {
  answer(): string | null;
  /** Sets the answer, for "Show me". */
  choose(answer: string): void;
  /** What happens in the scene on Check. */
  react(ok: boolean): void;
}
type Maker = (st: Stage2D, q: AngleQuestion, ctx: ToyContext) => Game;

/** Pictures that are the answer buttons: tap one, then Check. */
function picks(st: Stage2D, ctx: ToyContext, pip: Hoho, add: (ch: (key: string, make: (pick: () => void) => SVGElement) => void) => void, onRight?: () => void): Game {
  const ch = chooser(ctx);
  const made = new Map<string, SVGElement>();
  add((key, make) => {
    const e = ch.add(key, make) as SVGElement;
    e.dataset.role = 'game-pick';
    made.set(key, e);
  });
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

/** A turtle that shows its turn, and shows it again when tapped. */
function replay(st: Stage2D, ctx: ToyContext, start: number, delta: number) {
  const c = pond(st, 200, 100), ghost = turtle(st, 200, 100, start), trail = trailIn(st, c);
  ghost.o.style.opacity = '.3';
  const t = turtle(st, 200, 100, start);
  const play = async () => {
    t.job++;
    t.face(start);
    trail.setAttribute('d', '');
    const job = t.job;
    await st.wait(350);
    if (st.alive() && job === t.job) await turnBy(st, ctx, t, delta, trail, 1300);
  };
  roundTap(st, t.o, 56, 'Watch the turn again', () => void play());
  void play();
  return play;
}

const sizeGame: Maker = (st, q, ctx) => {
  const { start, delta } = q.view as ViewOf<'turn'>;
  meadow(st, BLUE_SKY);
  const pip = guide(st), again = replay(st, ctx, start, delta);
  return picks(st, ctx, pip, add => {
    ([[90, 'quarter'], [180, 'half'], [360, 'whole']] as const).forEach(([v, name], i) => add(`${name} turn`, pick => {
      const o = st.g(118 + i * 104, 244), b = cut(st, o);
      st.el('rect', { x: -46, y: -48, width: 92, height: 96, rx: 14, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, b);
      const p = st.g(0, -10, b);
      st.el('circle', { r: 28, fill: v === 360 ? '#ffd766' : '#e2e8f0', stroke: INK, 'stroke-width': 2 }, p);
      if (v !== 360) st.el('path', { d: wedge(0, v, 28), fill: '#ffd766', stroke: INK, 'stroke-width': 2 }, p);
      word(st, 0, 39, name, 17, b);
      return boxTap(st, o, 92, 96, `${name} turn`, pick);
    }));
  }, () => void again());
};

const wayGame: Maker = (st, q, ctx) => {
  const { start, delta } = q.view as ViewOf<'turn'>;
  meadow(st, PALE_GREEN);
  const pip = guide(st), again = replay(st, ctx, start, delta);
  return picks(st, ctx, pip, add => {
    waySigns(st, 244, (way, _, o) => add(way, pick => boxTap(st, o, 140, 76, way, pick)));
  }, () => void again());
};

const pointGame: Maker = (st, q, ctx) => {
  const { start, delta } = q.view as ViewOf<'point'>;
  meadow(st, BLUE_SKY);
  const pip = guide(st), c = pond(st, 200, 152, 72), trail = trailIn(st, c), t = turtle(st, 200, 152, start);
  return picks(st, ctx, pip, add => {
    SPOTS.forEach(([ch, x, y], i) => add(PLACES[i], pick => {
      const o = st.g(x, y);
      st.el('circle', { class: 'mi-ring', r: 34, cy: -16 }, o);
      st.thing(ch, 44, st.el('g', { class: 'mi-bob' }, o));
      st.el('rect', { x: -32, y: -52, width: 64, height: 66, fill: 'transparent' }, o);
      return tap(o, PLACES[i], pick);
    }));
  }, () => void turnBy(st, ctx, t, delta, trail, 1200));
};

const makeGame: Maker = (st, q, ctx) => {
  meadow(st, PALE_GREEN);
  const pip = guide(st);
  pond(st, 200, 150, 86);
  const t = turtle(st, 200, 150);
  let n = 0, busy = false;
  roundTap(st, t.o, 58, 'Make a quarter turn', async () => {
    if (busy) return;
    busy = true;
    n++;
    if (!(await turnBy(st, ctx, t, 90, null, 500))) return;
    busy = false;
  });
  t.o.dataset.role = 'game-add';
  return {
    answer: () => (n ? String(n) : null),
    choose: a => { n = Number(a); t.face(n * 90); },
    react(ok) {
      if (!ok) return sad(st, pip);
      st.win(200, 120, pip);
    },
  };
};

const compareGame: Maker = (st, q, ctx) => {
  const { deg, rot } = q.view as ViewOf<'mouth'>;
  meadow(st, BLUE_SKY);
  const pip = guide(st), tool = st.g(356, 44);
  corner(st, tool, 34);
  croc(st, 178, 170, rot, deg, 112);
  st.svg.append(tool); // the square corner lies over the mouth
  const fit = () => void st.go(tool, 178, 170, { r: -rot, s: 1.4 });
  let out = false;
  roundTap(st, tool, 34, 'Try the square corner', () => {
    out = !out;
    if (out) fit(); else void st.go(tool, 356, 44);
  });
  return picks(st, ctx, pip, add => {
    ([['smaller', 'smaller', 45], ['right', 'right angle', 90], ['bigger', 'bigger', 135]] as const).forEach(([key, name, a], i) => add(key, pick => {
      const o = st.g(118 + i * 104, 250), b = cut(st, o);
      st.el('rect', { x: -48, y: -44, width: 96, height: 88, rx: 14, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, b);
      const e = a * Math.PI / 180, cx = a > 90 ? 6 : -16;
      st.el('path', { d: `M${cx + 34} 10 H${cx} L${cx + 34 * Math.cos(e)} ${10 - 34 * Math.sin(e)}`, fill: 'none', stroke: '#047857', 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, b);
      word(st, 0, 35, name, 16, b);
      return boxTap(st, o, 96, 88, name, pick);
    }));
  }, fit);
};

const openGame: Maker = (st, q, ctx) => {
  const { want, start } = q.view as ViewOf<'open'>;
  meadow(st, PALE_GREEN);
  const pip = guide(st), c = croc(st, 200, 230, 0, start);
  paper(st, 20, 12, 360, 46);
  word(st, 200, 42, want === 'right' ? 'exactly a right angle' : MOUTH_WORDS[want], 18);
  let moved = false;
  drag(st, ctx, c, 200, 230, () => { moved = true; });
  return {
    answer: () => (moved ? String(c.deg) : null),
    choose: a => { c.set(Number(a)); moved = true; },
    react(ok) {
      if (!ok) return sad(st, pip);
      st.win(200, 120, pip);
    },
  };
};

const cornersGame: Maker = (st, q, ctx) => {
  const { order } = q.view as ViewOf<'corners'>;
  meadow(st, BLUE_SKY);
  const pip = guide(st);
  paper(st, 34, 8, 336, 224);
  const on = new Set<number>(), els: Piece[] = [];
  order.forEach((i, k) => {
    const o = thing(st, k, i, () => {
      const was = on.has(i);
      if (was) on.delete(i); else on.add(i);
      o.setAttribute('aria-pressed', String(!was));
      ctx.sfx.tick();
    });
    o.setAttribute('aria-pressed', 'false');
    o.dataset.role = 'game-pick';
    els[i] = o;
  });
  return {
    answer: () => (on.size ? THINGS.filter((_, i) => on.has(i)).map(t => t.name).join(', ') : null),
    choose: a => a.split(', ').forEach(name => clickOn(els[THINGS.findIndex(t => t.name === name)])),
    react(ok) {
      if (!ok) return sad(st, pip);
      on.forEach(i => hop(st, els[i]));
      st.win(200, 120, pip);
    },
  };
};

const GAMES: Record<AngleQuestion['kind'], Maker> = {
  turnSize: sizeGame, turnWay: wayGame, turnPoint: pointGame, makeTurn: makeGame,
  compare: compareGame, openMouth: openGame, corners: cornersGame,
};

function build(el: HTMLElement, q: AngleQuestion, ctx: ToyContext) {
  const st = createStage(), game = GAMES[q.kind](st, q, ctx);
  const root = h('div', { class: 'w-full min-w-0 max-w-[640px] mx-auto' }, st.root);
  el.append(root);
  return { game, destroy: () => { st.destroy(); root.remove(); } };
}

export function gameChallenge(el: HTMLElement, q: AngleQuestion, ctx: ToyContext): ChallengeView<string | null> {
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

export function gameShow(el: HTMLElement, q: AngleQuestion, ctx: ToyContext): View {
  const page = build(el, q, ctx);
  page.game.choose(q.target);
  page.game.react(true);
  // Pictures in the scene are buttons, so the whole page stops listening.
  el.querySelectorAll<HTMLElement>('[data-role="scene"]').forEach(e => { e.style.pointerEvents = 'none'; });
  return { destroy: page.destroy };
}
