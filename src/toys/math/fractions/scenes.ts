// Fraction Pizza as pop-up book scenes for grades 1-3 (approved mockup phase2-fractions-popup.html).
// Grade 1: halves. Grade 2: quarters. Grade 3: parts of wholes and of groups.
import type { ChallengeView, Stage, ToyContext, View } from '../../../core/types';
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
function pizza(st: Stage2D, x: number, y: number, r: number, cuts: number | number[], on: (number | boolean)[] = [], parent: Element = st.svg) {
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
function bar(st: Stage2D, x: number, y: number, w: number, n: number, ht = 46, parent: Element = st.svg) {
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
function parts(els: Part[], name: string, fn: (i: number) => void) {
  els.forEach((e, i) => {
    e.dataset.role = 'slice';
    e.classList.add('fp-slice');
    tap(e, `${name} ${i + 1}`, () => fn(i));
  });
}
function halfPizza(st: Stage2D, x: number, y: number, r: number, side: number) {
  const o = st.g(x, y), c = cut(st, o);
  st.el('path', { d: wedge(side ? 180 : 0, side ? 360 : 180, r), fill: CHEESE, stroke: '#e8b866', 'stroke-width': 6 }, c);
  return o;
}
function berry(st: Stage2D, x: number, y: number) {
  const o = st.g(x, y), c = cut(st, o);
  st.el('path', { d: 'M0 14 C-16 6 -16 -10 -6 -10 Q0 -12 6 -10 C16 -10 16 6 0 14Z', fill: '#e8413a', stroke: INK, 'stroke-width': 2 }, c);
  st.el('path', { d: 'M-8 -10 L0 -7 L8 -10 L3 -15 L-3 -15Z', fill: '#62c24c', stroke: INK, 'stroke-width': 1.5 }, c);
  return o;
}
function marble(st: Stage2D, x: number, y: number, fill: string, r = 11) {
  const o = st.g(x, y), b = cut(st, o);
  const ball = st.el('circle', { r, fill, stroke: INK, 'stroke-width': 2 }, b);
  st.el('circle', { cx: -r / 3, cy: -r / 3, r: r / 4, fill: '#fff' }, b);
  return Object.assign(o, { ball });
}
function plate(st: Stage2D, x: number, y: number, rx = 56) {
  const o = st.g(x, y);
  st.el('ellipse', { rx, ry: 22, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, cut(st, o));
}
export function pet(st: Stage2D, name: string, x: number, y: number, k = 0.3, parent: Element = st.svg) {
  const o = st.g(x, y, parent), b = st.el('g', { class: 'mi-bob' }, o);
  cut(st, b).innerHTML = friend(name, 'calm', k);
  return o;
}
/** Round minus and plus buttons on each side of x. */
export function stepper(st: Stage2D, x: number, y: number, label: string, fn: (d: number) => void, half = 46) {
  [['−', -half], ['+', half]].forEach(([t, dx]) => {
    const o = st.g(x + Number(dx), y), b = cut(st, o);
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
const cheer = (p: Page) => { p.pip.mood('happy'); p.pip.jump(); };

function cutTopic({ st, say, pip, ctx }: Page) {
  table(st);
  const pets = [pet(st, 'Dog', 62, 216), pet(st, 'Cat', 338, 216)];
  const area = st.el('g');
  const draw = (fair?: boolean) => {
    area.replaceChildren();
    if (fair === undefined) { pizza(st, 200, 128, 70, 1, [], area); return; }
    const p = pizza(st, 200, 128, 70, [fair ? 180 : 270, 360], [], area);
    p.els.forEach((e, i) => st.play(e, [{ translate: '0 0' }, { translate: `${i ? -9 : 9}px 0` }], { duration: 400, fill: 'forwards' }));
  };
  ([['middle', 132, true], ['side', 268, false]] as const).forEach(([name, x, fair]) => {
    const o = st.g(x, 262);
    o.classList.add('fp-card');
    st.el('rect', { class: 'mi-ring', x: -59, y: -33, width: 118, height: 66, rx: 18 }, o);
    const b = cut(st, o, 'mi-bob');
    st.el('rect', { x: -54, y: -28, width: 108, height: 56, rx: 14, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, b);
    word(st, 0, 7, `Cut ${name}`, 19, b);
    tap(o, `Cut ${name}`, () => {
      draw(fair);
      ctx.sfx.tick();
      if (fair) { pets.forEach(e => hop(st, e.firstElementChild!)); pip.mood('happy'); say('Two parts the same size. Each one is a half.'); }
      else { pets.forEach(e => shake(st, e.firstElementChild!)); pip.mood('hmm'); say('One part is bigger. These are not halves.'); }
    });
  });
  draw();
  say('Share the pizza. Where will you cut?');
}
function shareTopic(p: Page) {
  const { st, say, ctx } = p;
  table(st, '#e3f1da');
  const n = 2 * (2 + rnd(3));
  let k = 0, moving = false;
  pet(st, 'Dog', 56, 196); pet(st, 'Cat', 344, 196); plate(st, 112, 224); plate(st, 288, 224);
  const pile = Array.from({ length: n }, (_, i) => berry(st, 152 + (i % 4) * 32, 76 + Math.floor(i / 4) * 34));
  hitBox(st, 200, 93, 140, 72, 'Share one', async () => {
    if (moving || k >= n) return;
    moving = true;
    const i = k++, side = i % 2;
    ctx.sfx.tick();
    await st.go(pile[i], (side ? 258 : 82) + Math.floor(i / 2) * 20, 218, { ms: 450 });
    if (!st.alive()) return;
    moving = false;
    say(k < n ? (side ? 'One for the cat.' : 'One for the dog.') : `Half of ${n} is ${n / 2}. Both get the same.`);
    if (k === n) cheer(p);
  });
  say(`Tap the strawberries. Share ${n} fairly.`);
}
function joinTopic({ st, say, ctx }: Page) {
  table(st);
  let done = 0;
  const caption = word(st, 200, 268, '', 20);
  [110, 290].forEach((x, k) => {
    const a = halfPizza(st, x - 34, 130, 52, 1), b = halfPizza(st, x + 34, 130, 52, 0);
    let joined = false;
    hitBox(st, x, 130, 160, 120, `Put together ${k + 1}`, async () => {
      if (joined) return;
      joined = true;
      ctx.sfx.tick();
      await Promise.all([st.go(a, x, 130), st.go(b, x, 130)]);
      if (!st.alive()) return;
      done++;
      st.burst(x, 130);
      caption.textContent = done === 1 ? '2 halves = 1 whole' : '4 halves = 2 wholes';
      say(done === 1 ? 'Two halves make one whole.' : 'Four halves make two wholes.');
    });
  });
  say('Tap the pieces to put them together.');
}
function foldTopic({ st, say, ctx }: Page) {
  table(st, '#e3f1da');
  let n = 0;
  const area = st.el('g'), caption = word(st, 200, 268, '', 21);
  const paper = (w: number, ht: number) => box(st, 90, 56, w, ht, '#ffd766', area, 4);
  const draw = () => {
    area.replaceChildren();
    st.el('rect', { x: 90, y: 56, width: 220, height: 140, rx: 4, fill: 'none', stroke: INK, 'stroke-width': 2.5, 'stroke-dasharray': '7 7' }, area);
    const sheet = paper(n > 0 ? 110 : 220, n > 1 ? 70 : 140);
    if (n) st.play(sheet, [{ transform: n === 1 ? 'scaleX(2)' : 'scaleY(2)', transformOrigin: '90px 56px' }, { transform: 'scale(1)', transformOrigin: '90px 56px' }], { duration: 500 });
    caption.textContent = ['1 whole', '1/2', '1/4'][n];
    st.el('rect', { x: 90, y: 56, width: 220, height: 140, fill: 'transparent' }, area);
  };
  tap(area, 'Fold the paper', () => {
    n = (n + 1) % 3;
    ctx.sfx.tick();
    draw();
    if (n === 0) st.el('path', { d: 'M200 56 V196 M90 126 H310', stroke: INK, 'stroke-width': 3, 'stroke-dasharray': '8 7' }, area);
    say(['Open it. Four equal parts: four quarters make one whole.', 'Fold once. This is one half.', 'Fold again. This is one quarter. Two quarters make one half.'][n]);
  });
  draw();
  say('Tap the paper to fold it.');
}
function bowlsTopic({ st, say, ctx }: Page) {
  table(st);
  const n = 4 * (2 + rnd(2)), each = n / 4;
  const on = new Set<number>();
  let dealt = 0, moving = false;
  const bowls = [0, 1, 2, 3].map(i => {
    const x = 62 + i * 92, o = st.g(x, 190), c = cut(st, o);
    const shape = st.el('path', { d: 'M-40 0 H40 Q36 46 0 46 Q-36 46 -40 0Z', fill: '#cdeafb', stroke: INK, 'stroke-width': 2.5 }, c);
    return { o, shape, x };
  });
  const beads = Array.from({ length: n }, (_, i) => marble(st, 130 + (i % 6) * 28, 66 + Math.floor(i / 6) * 26, PURPLE));
  beads.forEach(b => b.classList.add('mi-ghost')); // a marble in a bowl must not block the tap
  const caption = word(st, 200, 272, '', 20);
  const deal = async () => {
    if (moving || dealt >= n) return;
    moving = true;
    while (dealt < n) {
      const i = dealt++, b = bowls[i % 4], nth = Math.floor(i / 4);
      ctx.sfx.tick();
      await st.go(beads[i], b.x - 14 + nth % 3 * 14, 184 - Math.floor(nth / 3) * 12, { ms: 170 });
      if (!st.alive()) return;
    }
    moving = false;
    say(`${n} shared into 4 bowls. Each bowl is one quarter. Tap the bowls.`);
  };
  bowls.forEach((b, i) => {
    st.el('rect', { x: -42, y: -44, width: 84, height: 92, fill: 'transparent' }, b.o);
    tap(b.o, `Bowl ${i + 1}`, () => {
      if (moving || dealt < n) return void deal();
      if (!on.delete(i)) on.add(i);
      b.shape.setAttribute('fill', on.has(i) ? '#f6b45e' : '#cdeafb');
      ctx.sfx.tick();
      const k = on.size;
      caption.textContent = k ? `${k}/4 of ${n} = ${k * each}` : '';
      if (k) say(`${fractionWords(k, 4)} of ${n} is ${k * each}.`);
    });
  });
  say(`Tap a bowl to share ${n} marbles.`);
}
function sameTopic(p: Page) {
  const { st, say, pip, ctx } = p;
  table(st, '#e3f1da');
  const top = bar(st, 60, 66, 280, 2), low = bar(st, 60, 158, 280, 4);
  const a = word(st, 370, 96, '0', 20), b = word(st, 370, 188, '0', 20);
  const update = () => {
    const x = count(top.els), y = count(low.els);
    a.textContent = `${x}/2`;
    b.textContent = `${y}/4`;
    if (!x && !y) return;
    const same = x / 2 === y / 4;
    say(same ? `Same amount! ${fractionWords(x, 2)} is the same as ${fractionWords(y, 4)}.` : x / 2 > y / 4 ? 'The top is more.' : 'The bottom is more.');
    if (same) cheer(p); else pip.mood('calm');
  };
  [top, low].forEach(({ els }) => parts(els, 'Square', i => {
    const n = count(els) === i + 1 ? i : i + 1;
    els.forEach((s, j) => s.paint(j < n));
    ctx.sfx.tick();
    update();
  }));
  say('Tap the two chocolate bars. Can they match?');
}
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

type Grade = 1 | 2 | 3;
const TOPICS: Record<Grade, Topic[]> = {
  1: [['Cut it', cutTopic], ['Share', shareTopic], ['Join', joinTopic]],
  2: [['Fold it', foldTopic], ['Bowls', bowlsTopic], ['Same', sameTopic]],
  3: [['Big, small', sizeTopic], ['Group', groupTopic], ['Add', addTopic], ['Share', friendsTopic]],
};

export function sceneExplore(el: HTMLElement, ctx: ToyContext): View {
  const topics = TOPICS[Math.min(ctx.stage, 3) as Extract<Stage, Grade>];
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

const CUTS: Record<string, number[]> = {
  'Two parts the same size': [180, 360],
  'Two parts, one bigger than the other': [250, 360],
  'Three parts the same size': [120, 240, 360],
  'Four parts the same size': [90, 180, 270, 360],
  'Four parts, some bigger than others': [60, 120, 240, 360],
};

function fairGame(p: Play): Game {
  const { st, q } = p;
  table(st);
  const spots = mix(q.options.length === 4 ? [[95, 120], [250, 108], [150, 220], [320, 200]] : [[90, 110], [205, 200], [315, 110]]);
  const ch = chooser(p.ctx);
  q.options.forEach((o, i) => picture(p, ch, o, spots[i][0], spots[i][1], 104, 104, g => { pizza(st, 0, 0, 40, CUTS[o], [], g); }));
  p.say('Tap a pizza.');
  return cardGame(st, ch, q.target);
}
function nameGame(p: Play, d: number): Game {
  const { st, q } = p;
  table(st, '#e3f1da');
  pizza(st, 200, 108, 66, d, [1]);
  const ch = chooser(p.ctx);
  q.options.forEach((t, i) => picture(p, ch, t, (i % 2) * 150 + 125, 214 + Math.floor(i / 2) * 56, 128, 52, o => wordCard(st, o, t)));
  return cardGame(st, ch, q.target);
}
/** Move things one by one into the box on the right. */
function moveGame({ st, ctx, q, say, locked }: Play, n: number): Game {
  const strawberries = q.prompt.startsWith('What is half');
  table(st, strawberries ? '#fdeccd' : '#e3f1da');
  if (strawberries) { pet(st, 'Dog', 352, 190); plate(st, 280, 214, 70); }
  else { pet(st, 'Panda', 348, 212); box(st, 214, 190, 116, 70, '#cdeafb'); }
  const on = new Set<number>();
  const things = Array.from({ length: n }, (_, i) => {
    const x = 50 + (i % 5) * 40, y = 72 + Math.floor(i / 5) * 38;
    const o = strawberries ? berry(st, x, y) : marble(st, x, y, PURPLE);
    st.el('rect', { x: -19, y: -19, width: 38, height: 38, fill: 'transparent' }, o);
    tap(o, `${strawberries ? 'Strawberry' : 'Marble'} ${i + 1}`, () => {
      if (locked()) return;
      const moved = !on.delete(i);
      if (moved) on.add(i);
      void st.go(o, moved ? 228 + (i % 5) * 22 : x, moved ? 200 + Math.floor(i / 5) * 17 : y, { ms: 380 });
      ctx.sfx.tick();
    });
    return o;
  });
  say(strawberries ? 'Tap the strawberries to give them to the dog.' : 'Tap the marbles to move them into the box.');
  return {
    answer: () => (on.size ? String(on.size) : null),
    solve: () => things.slice(0, Number(q.target)).forEach(o => o.dispatchEvent(new Event('click'))),
  };
}
/** Too many to move one by one: count the picture and pick a number. */
function pileGame(p: Play, n: number): Game {
  const { st, q } = p;
  table(st);
  const per = n > 40 ? 20 : 10, dx = per === 20 ? 17 : 30;
  Array.from({ length: n }, (_, i) => marble(st, 200 + (i % per - (Math.min(n, per) - 1) / 2) * dx, 56 + Math.floor(i / per) * (per === 20 ? 22 : 28), PURPLE, per === 20 ? 7 : 11));
  return cardGame(st, circles(p, 240), q.target);
}
/** How many wholes or halves or quarters, shown with pizzas. */
function howManyGame(p: Play, k: number, toWhole: boolean): Game {
  const { st, q } = p;
  table(st, '#e3f1da');
  if (toWhole) Array.from({ length: 2 * k }, (_, i) => halfPizza(st, 56 + (i % 5) * 72, 80 + Math.floor(i / 5) * 82, 30, i % 2));
  else {
    const gap = Math.min(110, 370 / k);
    Array.from({ length: k }, (_, i) => pizza(st, 200 + (i - (k - 1) / 2) * gap, 118, Math.min(40, gap / 2 - 8), 1));
  }
  return cardGame(st, circles(p, 262), q.target);
}
function quarterGame({ st, ctx, q, say, locked }: Play, half: boolean): Game {
  table(st);
  chalk(st, 56, 66, half ? '1 half' : '1 whole');
  let k = 0;
  const area = st.el('g');
  const draw = () => { area.replaceChildren(); pizza(st, 200, 130, 62, 4, [0, 1, 2, 3].map(i => i < k), area); };
  draw();
  stepper(st, 200, 262, 'Quarter', d => {
    if (locked()) return;
    k = Math.max(0, Math.min(4, k + d));
    ctx.sfx.tick();
    draw();
  });
  say('Add quarters with plus.');
  return {
    answer: () => (k ? String(k) : null),
    solve: () => { k = Number(q.target); draw(); },
  };
}
function stripGame(p: Play, d: number): Game {
  const { st, q } = p;
  table(st);
  bar(st, 40, 86, 320, d).els[rnd(d)].paint(true, RED);
  return cardGame(st, circles(p, 220, q.options, 30), q.target);
}
function rankGame(p: Play, grade: number): Game {
  const { st, q } = p;
  table(st, '#e3f1da');
  const game = cardGame(st, circles(p, 130, q.options, 42, 26), q.target);
  return {
    ...game,
    reveal: () => q.options.forEach((t, i) => {
      const x = 226 - (q.options.length - 1) * 55 + i * 110;
      if (grade === 2) return void pizza(st, x, 232, 26, 4, [0, 1, 2, 3].map(j => j < value(t) * 4));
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
function quizGame(p: Play, grade: number): Game {
  const { q } = p, text = q.prompt;
  let m: RegExpMatchArray | null;
  if (text.includes('Which cut did')) return fairGame(p);
  if ((m = text.match(/into (\d+) equal parts\. What do we call/))) return nameGame(p, Number(m[1]));
  if ((m = text.match(/^What is (half|a quarter|three quarters) of (\d+)\?/))) return Number(m[2]) <= 20 ? moveGame(p, Number(m[2])) : pileGame(p, Number(m[2]));
  if ((m = text.match(/^What is 1\/\d+ of (\d+)\?/))) return pileGame(p, Number(m[1]));
  if ((m = text.match(/^How many wholes do (\d+) halves make/))) return howManyGame(p, Number(m[1]) / 2, true);
  if ((m = text.match(/^How many quarters make 1 (whole|half)/))) return quarterGame(p, m[1] === 'half');
  if ((m = text.match(/^How many (?:halves|quarters) are in (\d+)/))) return howManyGame(p, Number(m[1]), false);
  if ((m = text.match(/into (\d+) equal parts\. What fraction/))) return stripGame(p, Number(m[1]));
  if (text.startsWith('Which is the')) return rankGame(p, grade);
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
  const game: Game = isQuiz(q) ? quizGame({ ...play, q }, ctx.stage) : paintGame(play, q);
  const pip = guide(st);
  const root = h('div', { class: 'flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, st.root, note ?? out);
  el.append(root);
  return { st, game, say, pip, lock, root, destroy: () => { st.destroy(); root.remove(); } };
}

export function gameChallenge(el: HTMLElement, q: FractionQuestion, ctx: ToyContext): ChallengeView<FractionResponse> {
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
  const page = buildGame(el, q, ctx, note);
  page.st.root.style.pointerEvents = 'none'; // pictures are buttons, so the page stops listening
  const view: View = { destroy: page.destroy };
  const nar = narrator(ctx, () => page.root.isConnected); // removed (self or any ancestor) mid-way: stop cleanly
  if (isQuiz(q)) {
    nar.speak(spokenize(q.tip));
    if (!await nar.beat()) return view;
    page.game.solve();
    page.game.reveal?.();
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
