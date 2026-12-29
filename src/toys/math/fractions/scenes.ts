// Fraction Pizza as pop-up book scenes for grades 1-3 (approved mockup phase2-fractions-popup.html).
// Grades 1 and 2 play in mode main (grade1.ts, grade2.ts). Grade 3: parts of wholes and of groups.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { FractionQuestion, FractionResponse, PizzaQuestion, QuizQuestion } from '../../../packs/math/fractions';
import { button, h } from '../../../ui/dom';
import { highlight } from '../../../ui/motion';
import { friend, L } from '../measureIt/art';
import { chooser, tap } from '../measureIt/rest';
import { createStage, type Piece, type Stage2D } from '../measureIt/stage';
import { sad, type Hoho } from '../mirrorMove/page';
import { box, cut, word } from '../count20/scenes';
import { narrator } from '../numberLine/scenes';
import { isQuiz, spokenize } from './shared';
import { grade1Challenge, grade1Explore, grade1Scene } from './grade1';
import { grade2Explore } from './grade2';
import { grade2Challenge, grade2Scene } from './grade2Challenge';
import { fractionWords } from './words';

const INK = '#3a2a24';
const RED = '#f0635a', CHEESE = '#ffe9a8', CHOC = '#ecd49a', DARK = '#8a3d2a', ORANGE = '#f6a24e', PURPLE = '#6D5BD0';
const PLAIN = 'bg-white border-2 border-slate-300 text-slate-700 text-lg min-h-14 !px-2';
const PETS = ['Dog', 'Cat', 'Turtle', 'Panda', 'Elephant'];
const COLOURS: Record<string, string> = { red: RED, blue: '#5aaef0', green: '#62c24c', yellow: '#ffcf3f' };
type Say = (text: string) => void;

const rnd = (n: number) => Math.floor(Math.random() * n);
const pickOne = <T,>(a: T[]) => a[rnd(a.length)];
const mix = <T,>(a: T[]) => {
  const out = [...a];
  for (let i = out.length - 1; i > 0; i--) { const j = rnd(i + 1); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
};
const value = (t: string) => { const [n, d] = t.split('/').map(Number); return n / (d || 1); };

// ---------- paper pieces ----------
const hop = (st: Stage2D, e: Element, height = 14) => st.play(e, [{ translate: '0 0' }, { translate: `0 -${height}px` }, { translate: '0 0' }], { duration: 360 });
const shake = (st: Stage2D, e: Element) => st.play(e, [{ translate: '0 0' }, { translate: '-7px 0' }, { translate: '7px 0' }, { translate: '0 0' }], { duration: 320 });
const guide = (st: Stage2D) => st.hohoAt(30, 298, 0.36);
/** The kitchen table: still and pale, so the food stands out. */
export function table(st: Stage2D, sky = '#fdeccd') {
  st.el('rect', { width: 400, height: 300, fill: sky });
  st.piece(`<path d="M-10 70 Q40 34 90 70 T190 70 T290 70 T410 70 V-10 H-10Z" fill="#f0a08a" ${L}/>`, 80);
  st.piece(`<path d="M-10 236 H410 V310 H-10Z" fill="#c98a4b" ${L}/><path d="M-10 250 H410" stroke="#8a5a34" stroke-width="3"/>`, 0);
  st.el('rect', { width: 400, height: 300, fill: '#fffaf0', opacity: 0.45 });
}
export function chalk(st: Stage2D, x: number, y: number, t: string) {
  box(st, x - 44, y - 22, 88, 40);
  return word(st, x, y + 6, t, 22);
}
/** A see-through area as the button, over something that is drawn already. */
export function hitBox(st: Stage2D, x: number, y: number, w: number, ht: number, label: string, fn: () => void) {
  const o = st.g(x, y);
  st.el('rect', { x: -w / 2, y: -ht / 2, width: w, height: ht, fill: 'transparent' }, o);
  return tap(o, label, fn);
}

// ----- paper food -----
const point = (a: number, r: number) => `${r * Math.sin(a * Math.PI / 180)} ${-r * Math.cos(a * Math.PI / 180)}`;
const wedge = (a: number, b: number, r: number) => `M0 0 L${point(a, r)} A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${point(b, r)}Z`;

type Part = SVGElement & { paint(on: boolean | number, colour?: string): void };
function part(e: SVGElement, off: string, on: string): Part {
  return Object.assign(e, {
    paint(v: boolean | number, colour = on) { e.dataset.on = String(!!v); e.setAttribute('fill', v ? colour : off); },
  });
}
const count = (els: Part[]) => els.filter(e => e.dataset.on === 'true').length;
/** `cuts` = where each slice ends, in degrees; a number means that many equal parts. */
export function pizza(st: Stage2D, x: number, y: number, r: number, cuts: number | number[], on: (number | boolean)[] = [], parent: Element = st.svg) {
  const o = st.g(x, y, parent), b = st.el('g', { class: 'mi-pop' }, o), c = cut(st, b);
  st.play(b, [{ scale: '1 0' }, { scale: '1 1' }], { duration: 620, easing: 'cubic-bezier(.3,1.7,.5,1)', fill: 'backwards' });
  const ends = typeof cuts === 'number' ? Array.from({ length: cuts }, (_, i) => (i + 1) * 360 / cuts) : cuts;
  st.el('circle', { r: r + 6, fill: '#e8b866', stroke: INK, 'stroke-width': 2.5 }, c);
  const els = ends.map((end, i) => {
    const e = part(ends.length === 1 ? st.el('circle', { r }, c) : st.el('path', { d: wedge(i ? ends[i - 1] : 0, end, r) }, c), CHEESE, RED);
    e.setAttribute('stroke', '#fffdf7');
    e.setAttribute('stroke-width', '3');
    e.paint(!!on[i]);
    return e;
  });
  return { o, els };
}
/** A bar of `n` equal squares. */
export function bar(st: Stage2D, x: number, y: number, w: number, n: number, ht = 46, parent: Element = st.svg) {
  const o = st.g(x, y, parent), c = cut(st, o);
  st.el('rect', { x: -4, y: -4, width: w + 8, height: ht + 8, rx: 8, fill: '#8a5a34', stroke: INK, 'stroke-width': 2.5 }, c);
  const els = Array.from({ length: n }, (_, i) => {
    const e = part(st.el('rect', { x: i * w / n, y: 0, width: w / n, height: ht, rx: 4, stroke: '#fffdf7', 'stroke-width': 3 }, c), CHOC, DARK);
    e.paint(false);
    return e;
  });
  return { o, els };
}
/** Makes every slice or square a button. */
export function parts(els: Part[], name: string, fn: (i: number) => void) {
  els.forEach((e, i) => {
    e.dataset.role = 'slice';
    e.classList.add('fp-slice');
    tap(e, `${name} ${i + 1}`, () => fn(i));
  });
}
export function halfPizza(st: Stage2D, x: number, y: number, r: number, side: number) {
  const o = st.g(x, y), c = cut(st, o);
  st.el('path', { d: wedge(side ? 180 : 0, side ? 360 : 180, r), fill: CHEESE, stroke: '#e8b866', 'stroke-width': 6 }, c);
  return o;
}
export function berry(st: Stage2D, x: number, y: number) {
  const o = st.g(x, y), c = cut(st, o);
  st.el('path', { d: 'M0 14 C-16 6 -16 -10 -6 -10 Q0 -12 6 -10 C16 -10 16 6 0 14Z', fill: '#e8413a', stroke: INK, 'stroke-width': 2 }, c);
  st.el('path', { d: 'M-8 -10 L0 -7 L8 -10 L3 -15 L-3 -15Z', fill: '#62c24c', stroke: INK, 'stroke-width': 1.5 }, c);
  return o;
}
export function marble(st: Stage2D, x: number, y: number, fill: string, r = 11) {
  const o = st.g(x, y), b = cut(st, o);
  const ball = st.el('circle', { r, fill, stroke: INK, 'stroke-width': 2 }, b);
  st.el('circle', { cx: -r / 3, cy: -r / 3, r: r / 4, fill: '#fff' }, b);
  return Object.assign(o, { ball });
}
export function plate(st: Stage2D, x: number, y: number, rx = 56) {
  const o = st.g(x, y);
  st.el('ellipse', { rx, ry: 22, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, cut(st, o));
  return o;
}
export function pet(st: Stage2D, name: string, x: number, y: number, k = 0.3, parent: Element = st.svg) {
  const o = st.g(x, y, parent), b = st.el('g', { class: 'mi-bob' }, o);
  cut(st, b).innerHTML = friend(name, 'calm', k);
  return o;
}
/** Round minus and plus buttons on each side of x. */
export function stepper(st: Stage2D, x: number, y: number, label: string, fn: (d: number) => void, half = 46, parent: Element = st.svg) {
  [['−', -half], ['+', half]].forEach(([t, dx]) => {
    const o = st.g(x + Number(dx), y, parent), b = cut(st, o);
    st.el('circle', { class: 'mi-ring', r: 30 }, o);
    o.append(b);
    st.el('circle', { r: 23, fill: '#047857', stroke: INK, 'stroke-width': 2.5 }, b);
    word(st, 0, 9, t, 27, b, '#fffdf7');
    st.el('circle', { r: 28, fill: 'transparent' }, o);
    tap(o, `${label} ${t}`, () => fn(t === '+' ? 1 : -1));
  });
}

// ---------- Explore ----------
interface Page { st: Stage2D; ctx: ToyContext; say: Say; pip: Hoho }
type Topic = [string, (p: Page) => void];

function sizeTopic({ st, say, ctx }: Page) {
  table(st, '#e3f1da');
  pizza(st, 125, 130, 78, 2, [1]);
  const small = pizza(st, 300, 148, 46, 2, [1]);
  let on = false;
  word(st, 125, 240, 'big 1/2', 18);
  word(st, 300, 240, 'small 1/2', 18);
  hitBox(st, 300, 148, 112, 112, 'Move the small half', async () => {
    on = !on;
    ctx.sfx.tick();
    await st.go(small.o, on ? 125 : 300, on ? 130 : 148, { ms: 800 });
    if (!st.alive()) return;
    say(on ? 'Both are one half. But half of the big pizza is more.' : 'A half of a small pizza is smaller.');
  });
  say('Tap the small pizza. Put it on the big one.');
}
function groupTopic({ st, say, ctx }: Page) {
  table(st);
  const d = pickOne([4, 5]), caption = word(st, 200, 250, `0/${d}`, 34), on = new Set<number>();
  Array.from({ length: d }, (_, i) => {
    const o = marble(st, 200 + (i - (d - 1) / 2) * 68, 135, '#c9d3da', 26);
    st.el('circle', { r: 32, fill: 'transparent' }, o);
    tap(o, `Marble ${i + 1}`, () => {
      if (!on.delete(i)) on.add(i);
      o.ball.setAttribute('fill', on.has(i) ? RED : '#c9d3da');
      hop(st, o.firstElementChild!);
      ctx.sfx.tick();
      caption.textContent = `${on.size}/${d}`;
      say(on.size ? `${on.size} of the ${d} marbles are red: ${fractionWords(on.size, d)}.` : 'No red marbles.');
    });
  });
  say('Tap marbles to paint them red.');
}
function addTopic({ st, say, ctx }: Page) {
  table(st, '#e3f1da');
  const d = pickOne([5, 8]), bb = bar(st, 48, 100, 304, d, 70), caption = word(st, 200, 240, '', 24);
  const colour: number[] = Array(d).fill(0);
  parts(bb.els, 'Square', i => {
    colour[i] = (colour[i] + 1) % 3;
    bb.els[i].paint(colour[i], colour[i] === 2 ? ORANGE : DARK);
    ctx.sfx.tick();
    const a = colour.filter(v => v === 1).length, b = colour.filter(v => v === 2).length;
    caption.textContent = a || b ? `${a}/${d} + ${b}/${d} = ${a + b}/${d}` : '';
    say(a || b ? `${a} plus ${b} is ${fractionWords(a + b, d)}. The bottom number stays ${d}.` : 'Tap the squares.');
  });
  say('Tap once for dark, twice for orange. Watch the sum.');
}
function friendsTopic({ st, say, ctx }: Page) {
  table(st);
  let d = 2;
  const area = st.el('g'), caption = word(st, 200, 272, '', 20);
  const draw = () => {
    area.replaceChildren();
    pizza(st, 200, 108, 66, d, [1], area);
    Array.from({ length: d }, (_, i) => pet(st, PETS[i], 200 + (i - (d - 1) / 2) * (d > 3 ? 62 : 80), 252, 0.22, area));
    caption.textContent = `1 ÷ ${d} = 1/${d}`;
  };
  stepper(st, 200, 108, 'Friends', x => {
    d = Math.max(2, Math.min(5, d + x));
    ctx.sfx.tick();
    draw();
    say(`One pizza shared by ${d}. Each friend gets ${fractionWords(1, d)}.`);
  }, 120);
  draw();
  say('Add friends with plus. Watch each part.');
}

const TOPICS: Topic[] = [['Big, small', sizeTopic], ['Group', groupTopic], ['Add', addTopic], ['Share', friendsTopic]];

export function sceneExplore(el: HTMLElement, ctx: ToyContext): View {
  if (ctx.stage === 1) return grade1Explore(el, ctx);
  if (ctx.stage === 2) return grade2Explore(el, ctx);
  const topics = TOPICS;
  let topic = 0;
  const out = h('p', { class: 'flex-1 text-center font-display font-bold text-lg min-h-14', role: 'say' });
  out.setAttribute('aria-live', 'polite');
  const hear = button('🔊', () => { void ctx.speech.speak(spokenize(out.textContent ?? '')).catch(() => {}); }, 'bg-white border-2 border-slate-300 text-xl rounded-full', 'speak');
  hear.setAttribute('aria-label', 'Hear it again');
  const holder = h('div');
  let st: Stage2D | undefined;
  const tabs = topics.map(([name], i) => button(name, () => { topic = i; show(); }, PLAIN, 'scene-topic'));
  function show() {
    st?.destroy();
    const page = st = createStage();
    let ready = false; // the first line is shown, not spoken
    const say: Say = text => {
      if (!page.alive()) return;
      out.textContent = text;
      if (ready && ctx.autoRead) void ctx.speech.speak(spokenize(text)).catch(() => {});
    };
    holder.replaceChildren(page.root);
    const pip = guide(page);
    topics[topic][1]({ st: page, ctx, say, pip });
    page.svg.append(pip); // Hoho stands in front of the scenery the topic drew
    ready = true;
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === topic)));
  }
  show();
  const root = h('div', { class: 'flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' },
    h('div', { class: 'grid grid-flow-col auto-cols-fr gap-2' }, ...tabs),
    holder, h('div', { class: 'flex items-center gap-2' }, out, hear));
  el.append(root);
  return { destroy: () => { st?.destroy(); root.remove(); } };
}

// ---------- Challenge ----------
interface Game {
  answer(): FractionResponse;
  /** Puts the right answer into the picture, for "Show me". */
  solve(): void;
  /** Extra picture once the answer is right. */
  reveal?(): void;
}
interface Play { st: Stage2D; ctx: ToyContext; q: QuizQuestion; say: Say; locked: () => boolean }

/** Round cards in one row, one for each option. */
function circles({ st, ctx, q, locked }: Play, y: number, values = q.options, r = 26, size = 22) {
  const ch = chooser(ctx);
  const gap = r > 30 ? 110 : 76;
  values.forEach((v, i) => ch.add(v, pick => {
    const o = st.g(226 - (values.length - 1) * gap / 2 + i * gap, y);
    o.classList.add('fp-card');
    o.dataset.role = 'choice';
    st.el('circle', { class: 'mi-ring', r: r + 7 }, o);
    const b = cut(st, o);
    st.el('circle', { r, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, b);
    word(st, 0, size / 3, v, size, b);
    st.el('circle', { r: r + 6, fill: 'transparent' }, o);
    return tap(o, v, () => { if (!locked()) pick(); });
  }));
  return ch;
}
/** A picture that is the answer. */
function picture({ st, locked }: Play, ch: ReturnType<typeof chooser>, key: string, x: number, y: number, w: number, ht: number, draw: (o: Piece) => void) {
  return ch.add(key, pick => {
    const o = st.g(x, y);
    o.classList.add('fp-card');
    o.dataset.role = 'choice';
    st.el('rect', { class: 'mi-ring', x: -w / 2, y: -ht / 2, width: w, height: ht, rx: ht / 2 }, o);
    draw(o);
    st.el('rect', { x: -w / 2, y: -ht / 2, width: w, height: ht, fill: 'transparent' }, o);
    return tap(o, key, () => { if (!locked()) pick(); });
  });
}
function wordCard(st: Stage2D, o: Element, t: string, w = 116) {
  const b = cut(st, o);
  st.el('rect', { x: -w / 2, y: -22, width: w, height: 44, rx: 12, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, b);
  word(st, 0, 7, t, t.length > 10 ? 16 : 19, b);
}
/** A game answered by tapping cards; "Show me" taps the right one. */
function cardGame(st: Stage2D, ch: ReturnType<typeof chooser>, target: string): Game {
  return {
    answer: () => ch.get(),
    solve: () => st.svg.querySelector(`[aria-label="${target}"]`)?.dispatchEvent(new Event('click')),
  };
}

export const CUTS: Record<string, number[]> = {
  'Two parts the same size': [180, 360],
  'Two parts, one bigger than the other': [250, 360],
  'Three parts the same size': [120, 240, 360],
  'Four parts the same size': [90, 180, 270, 360],
  'Four parts, some bigger than others': [60, 120, 240, 360],
};

/** Too many to move one by one: count the picture and pick a number. */
function pileGame(p: Play, n: number): Game {
  const { st, q } = p;
  table(st);
  const per = n > 40 ? 20 : 10, dx = per === 20 ? 17 : 30;
  Array.from({ length: n }, (_, i) => marble(st, 200 + (i % per - (Math.min(n, per) - 1) / 2) * dx, 56 + Math.floor(i / per) * (per === 20 ? 22 : 28), PURPLE, per === 20 ? 7 : 11));
  return cardGame(st, circles(p, 240), q.target);
}
function rankGame(p: Play): Game {
  const { st, q } = p;
  table(st, '#e3f1da');
  const game = cardGame(st, circles(p, 130, q.options, 42, 26), q.target);
  return {
    ...game,
    reveal: () => q.options.forEach((t, i) => {
      const x = 226 - (q.options.length - 1) * 55 + i * 110;
      bar(st, x - 42, 212, 84, Math.round(value(t) * 120), 22).els.forEach(e => { e.paint(true); e.setAttribute('stroke-width', '0'); });
    }),
  };
}
/** Paint the bottom bar (or a single bar) until it shows the answer. */
function paintBar({ st, ctx, q, locked }: Play, x: number, y: number, w: number, d: number, ht: number, lx: number, ly: number): Game {
  const bb = bar(st, x, y, w, d, ht);
  const label = word(st, lx, ly, `0/${d}`, 24);
  const update = () => { label.textContent = `${count(bb.els)}/${d}`; };
  parts(bb.els, 'Square', i => {
    if (locked()) return;
    bb.els[i].paint(bb.els[i].dataset.on !== 'true');
    ctx.sfx.tick();
    update();
  });
  return {
    answer: () => { const n = count(bb.els); return !n ? null : d === 1 ? String(n) : `${n}/${d}`; },
    solve: () => { bb.els.forEach((e, i) => e.paint(i < value(q.target) * d)); update(); },
  };
}
function equalGame(p: Play, shown: string): Game {
  const { st, q } = p;
  table(st, '#e3f1da');
  const [a, b] = shown.split('/').map(Number);
  bar(st, 40, 64, 260, b).els.forEach((e, i) => e.paint(i < a));
  chalk(st, 352, 87, shown);
  p.say('Paint the same amount on the bottom bar.');
  return paintBar(p, 40, 160, 260, Number(q.target.split('/')[1] ?? 1), 46, 352, 190);
}
function sumGame(p: Play, a: string, op: string, b: string): Game {
  const { st } = p;
  table(st, '#e3f1da');
  chalk(st, 130, 62, a);
  word(st, 200, 70, op, 32);
  chalk(st, 270, 62, b);
  p.say('Paint the answer.');
  return paintBar(p, 48, 120, 304, Number(a.split('/')[1]), 66, 200, 226);
}
function bigGame(p: Play, names: string[]): Game {
  const { st, q } = p;
  table(st, '#e3f1da');
  const ch = chooser(p.ctx);
  const [big, small] = names; // the question always gives the big one to the first name
  const sides = mix([[big, 72], [small, 44]] as [string, number][]);
  sides.forEach(([name, r], i) => picture(p, ch, name, 112 + i * 178, 126, 156, 196, o => {
    pizza(st, 0, -22, r, 2, [1], o);
    word(st, 0, 88, name, 22, o);
  }));
  const same = q.options.find(o => o !== big && o !== small)!;
  picture(p, ch, same, 200, 266, 170, 52, o => wordCard(st, o, same, 160));
  p.say('Each one eats the red half.');
  return cardGame(st, ch, q.target);
}
function setGame({ st, ctx, q, say, locked }: Play, d: number, n: number, colour: string): Game {
  table(st);
  const spots = mix([...Array(d).keys()]);
  spots.forEach((spot, i) => marble(st, 200 + (spot - (d - 1) / 2) * Math.min(62, 340 / d), 76, i < n ? COLOURS[colour] : '#c9d3da', d > 6 ? 16 : 23));
  let a = 0, b = 2;
  const top = word(st, 200, 155, '0', 28), bottom = word(st, 200, 229, '2', 28);
  box(st, 150, 171, 100, 6, INK, st.svg, 3);
  const show = () => { top.textContent = String(a); bottom.textContent = String(b); };
  stepper(st, 200, 147, 'Top number', x => { if (locked()) return; a = Math.max(0, Math.min(10, a + x)); ctx.sfx.tick(); show(); });
  stepper(st, 200, 222, 'Bottom number', x => { if (locked()) return; b = Math.max(2, Math.min(10, b + x)); ctx.sfx.tick(); show(); });
  say('Make the fraction with minus and plus.');
  return {
    answer: () => (a ? `${a}/${b}` : null),
    solve: () => { [a, b] = q.target.split('/').map(Number); show(); },
  };
}
function cutShareGame({ st, ctx, say, locked }: Play, d: number): Game {
  table(st, '#e3f1da');
  let cuts = 2, p: ReturnType<typeof pizza>;
  const area = st.el('g');
  Array.from({ length: d }, (_, i) => pet(st, PETS[i % PETS.length], 200 + (i - (d - 1) / 2) * Math.min(62, 340 / d), 58, 0.2));
  const draw = () => {
    area.replaceChildren();
    p = pizza(st, 200, 148, 70, cuts, [], area);
    parts(p.els, 'Slice', i => {
      if (locked()) return;
      p.els[i].paint(p.els[i].dataset.on !== 'true');
      ctx.sfx.tick();
    });
  };
  draw();
  stepper(st, 200, 262, 'Parts', x => {
    if (locked()) return;
    cuts = Math.max(2, Math.min(10, cuts + x));
    ctx.sfx.tick();
    draw();
  });
  say('Cut the pizza with plus, then colour one share.');
  return {
    answer: () => (count(p.els) ? `${count(p.els)}/${cuts}` : null),
    solve: () => { cuts = d; draw(); p.els[0].paint(true); },
  };
}

/** Picks the picture that fits the words of the question. */
function quizGame(p: Play): Game {
  const { q } = p, text = q.prompt;
  let m: RegExpMatchArray | null;
  if ((m = text.match(/^What is 1\/\d+ of (\d+)\?/))) return pileGame(p, Number(m[1]));
  if (text.startsWith('Which is the')) return rankGame(p);
  if ((m = text.match(/same as (\S+)\?/))) return equalGame(p, m[1]);
  if ((m = text.match(/^What is (\S+) ([+−]) (\S+)\?/))) return sumGame(p, m[1], m[2], m[3]);
  if ((m = text.match(/^(\w+) eats half of a big .*?\. (\w+) eats/))) return bigGame(p, [m[1], m[2]]);
  if ((m = text.match(/^A bag has (\d+) \w+\. (\d+) of them (?:is|are) (\w+)/))) return setGame(p, Number(m[1]), Number(m[2]), m[3]);
  if ((m = text.match(/between (\d+) friends/))) return cutShareGame(p, Number(m[1]));
  table(p.st);
  return cardGame(p.st, circles(p, 180), q.target);
}
function paintGame({ st, ctx, locked }: Omit<Play, 'q'>, q: PizzaQuestion) {
  table(st);
  const p = pizza(st, 200, 140, 88, q.den);
  chalk(st, 340, 140, `${q.num}/${q.den}`);
  parts(p.els, 'Slice', i => {
    if (locked()) return;
    p.els[i].paint(p.els[i].dataset.on !== 'true');
    ctx.sfx.tick();
  });
  return {
    answer: (): FractionResponse => count(p.els),
    solve: () => p.els.forEach((e, i) => e.paint(i < q.num)),
    paint: (i: number) => p.els[i].paint(true),
  };
}

function buildGame(el: HTMLElement, q: FractionQuestion, ctx: ToyContext, note?: HTMLElement) {
  const st = createStage();
  const out = h('p', { class: 'text-center font-display font-bold text-lg min-h-14', role: 'say' });
  out.setAttribute('aria-live', 'polite');
  const say: Say = text => { out.textContent = text; }; // Challenge never speaks on its own
  const lock = { on: false };
  const play = { st, ctx, say, locked: () => lock.on };
  const game: Game = isQuiz(q) ? quizGame({ ...play, q }) : paintGame(play, q);
  const pip = guide(st);
  const root = h('div', { class: 'flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, st.root, note ?? out);
  el.append(root);
  return { st, game, say, pip, lock, root, destroy: () => { st.destroy(); root.remove(); } };
}

export function gameChallenge(el: HTMLElement, q: FractionQuestion, ctx: ToyContext): ChallengeView<FractionResponse> {
  if (ctx.stage === 1) return grade1Challenge(el, q, ctx);
  if (ctx.stage === 2) return grade2Challenge(el, q, ctx);
  let page = buildGame(el, q, ctx);
  const nothing = () => { const a = page.game.answer(); return a === null || a === 0; };
  return {
    // Check calls this: the scene then acts out what the child chose.
    getAnswer: () => {
      const a = page.game.answer();
      if (nothing()) return a;
      const { st, pip, say, lock } = page;
      lock.on = true;
      if (a === q.target) {
        page.game.reveal?.();
        st.win(200, 110, pip);
        say('Yes! Well done.');
      } else {
        shake(st, st.root);
        sad(st, pip);
        say('Look again and try once more.');
        void st.wait(1800).then(() => { if (st.alive()) lock.on = false; });
      }
      return a;
    },
    hasAnswer: () => !nothing(),
    reset: () => { page.destroy(); page = buildGame(el, q, ctx); },
    destroy: () => page.destroy(),
  };
}

// ---------- "Show me" ----------
export async function gameDemonstrate(el: HTMLElement, q: FractionQuestion, ctx: ToyContext): Promise<View> {
  const note = h('p', { class: 'text-center font-display text-lg font-bold text-emerald-700 w-full', role: 'demo-result', text: isQuiz(q) ? q.note : `${q.num}/${q.den} means ${q.num} of ${q.den} equal parts.` });
  note.style.visibility = 'hidden';
  const page = ctx.stage === 1 ? grade1Scene(el, q, ctx, note) : ctx.stage === 2 ? grade2Scene(el, q, ctx, note) : buildGame(el, q, ctx, note);
  page.st.root.style.pointerEvents = 'none'; // pictures are buttons, so the page stops listening
  const view: View = { destroy: page.destroy };
  const nar = narrator(ctx, () => page.root.isConnected); // removed (self or any ancestor) mid-way: stop cleanly
  if (isQuiz(q)) {
    nar.speak(spokenize(q.tip));
    if (!await nar.beat()) return view;
    page.game.solve();
    (page.game as Game).reveal?.(); // only some games have an extra picture
    ctx.sfx.tick();
    nar.speak(spokenize(`The answer is ${q.target}.`));
  } else {
    const game = page.game as ReturnType<typeof paintGame>;
    nar.speak(`The pizza has ${q.den} equal parts.`);
    for (let i = 0; i < q.num; i++) {
      if (!await nar.beat()) return view;
      game.paint(i);
      ctx.sfx.tick();
      nar.speak(fractionWords(i + 1, q.den)); // "one quarter", "two quarters", ...
    }
  }
  if (!await nar.beat()) return view;
  note.style.visibility = 'visible';
  highlight(note);
  nar.speak(spokenize(note.textContent!));
  await nar.beat();
  return view;
}
