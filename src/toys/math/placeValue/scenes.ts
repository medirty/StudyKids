// Place Value Blocks as pop-up book scenes for grades 1-3 (approved mockup phase2-placevalue-popup.html).
// Grade 1: a duck farm (mode main, grade1.ts). Grade 2: Turtle's post office. Grade 3: a robot factory.
import type { ChallengeView, ToyContext } from '../../../core/types';
import type { BuildQuestion, PictureGame, PlaceValueQuestion, PlaceValueResponse, QuizQuestion } from '../../../packs/math/placeValue';
import type { PlaceValueAnswer } from './columns';
import { isQuiz } from './shared';
import { numberToWords } from './words';
import { button, h } from '../../../ui/dom';
import { grade1Explore, grade1Game, type PlayGame } from './grade1';
import { chooser } from '../measureIt/rest';
import { createStage, type Piece, type Stage2D } from '../measureIt/stage';
import { BLUE_SKY, PALE_GREEN, meadow, sad, type Hoho } from '../mirrorMove/page';
import { box, boxTap, counter, cut, word } from '../count20/scenes';

const INK = '#3a2a24';
const NIGHT = '#d9d3f2';
const PLAIN = 'bg-white border-2 border-slate-300 text-slate-700 text-lg min-h-14 !px-2';
type Say = (text: string) => void;

const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;
const guide = (st: Stage2D) => st.hohoAt(30, 298, 0.45);
const move = (st: Stage2D, o: Piece, x: number, y: number, ms = 450) => st.go(o, x, y, { ms });
const between = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
const mix = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);
const click = (e?: Element) => { e?.dispatchEvent(new Event('click')); };
const shake = (st: Stage2D, e: Element) => st.play(e, [{ translate: '0 0' }, { translate: '-7px 0' }, { translate: '7px 0' }, { translate: '0 0' }], { duration: 320 });
const drop = (st: Stage2D, e: Element) => st.play(e, [{ translate: '0 -40px' }, { translate: '0 0', offset: 0.75 }, { translate: '0 -6px' }, { translate: '0 0' }], { duration: 420, easing: 'ease-in' });
const grow = (st: Stage2D, e: Element, delay: number) => st.play(e, [{ scale: '0' }, { scale: '1' }], { duration: 260, delay, fill: 'backwards' });
const press = (all: Element[], e: Element) => all.forEach(x => x.setAttribute('aria-pressed', String(x === e)));

// ---------- paper counting things ----------
function cube(st: Stage2D, x: number, y: number, parent: Element) {
  const o = st.g(x, y, parent);
  o.dataset.role = 'cube';
  st.el('rect', { x: -8, y: -8, width: 16, height: 16, rx: 3, fill: '#ffcf3f', stroke: INK, 'stroke-width': 1.5 }, o);
  return o;
}
function rod(st: Stage2D, x: number, y: number, parent: Element) {
  const o = st.g(x, y, parent);
  o.dataset.role = 'rod';
  st.el('rect', { x: -8, y: -52, width: 16, height: 104, rx: 4, fill: '#62c24c', stroke: INK, 'stroke-width': 1.8 }, o);
  for (let i = 1; i < 10; i++) st.el('path', { d: `M-8 ${-52 + i * 10.4} H8`, stroke: '#fffdf7', 'stroke-width': 1.2 }, o);
  return o;
}
// ---------- grade 2 pieces ----------
/** Ten rods on the left, loose cubes on the right. Breaking and tying never changes the number. */
function bench(st: Stage2D, ctx: ToyContext, t: number, o: number, changed: (tens: number, ones: number, how: 'break' | 'tie') => void) {
  const layer = st.el('g');
  let tens = t, ones = o;
  const draw = (fresh = false) => {
    layer.replaceChildren();
    for (let i = 0; i < tens; i++) {
      boxTap(st, rod(st, 62 + i * 26, 128, layer), 24, 110, 'Break a ten into ones', () => {
        if (ones + 10 > 29) return;
        tens--; ones += 10; draw(true); ctx.sfx.tick(); changed(tens, ones, 'break');
      });
    }
    for (let k = 0; k < ones; k++) {
      const c = cube(st, 312 + (k % 5) * 19, 178 - Math.floor(k / 5) * 19, layer);
      if (fresh && k >= ones - 10) st.play(c.firstElementChild!, [{ translate: '-150px -40px', scale: '1 3' }, { translate: '0 0', scale: '1 1' }], { duration: 420, delay: (k - ones + 10) * 35, fill: 'backwards' });
    }
  };
  const tie = st.g(348, 226);
  box(st, -46, -20, 92, 40, '#fffdf7', tie);
  word(st, 0, 6, 'tie 10', 17, tie);
  boxTap(st, tie, 92, 40, 'Tie ten ones into a ten', () => {
    if (ones < 10 || tens >= 9) return;
    ones -= 10; tens++; draw(); ctx.sfx.tick(); changed(tens, ones, 'tie');
  });
  draw();
  return {
    layer,
    get: () => ({ t: tens, o: ones }),
    set(a: number, b: number) { tens = a; ones = b; draw(); },
  };
}
function house(st: Stage2D, x: number, y: number, n: number) {
  const o = st.g(x, y), b = cut(st, o);
  st.el('rect', { x: -32, y: -30, width: 64, height: 52, rx: 5, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, b);
  st.el('path', { d: 'M-40 -28 L0 -60 L40 -28Z', fill: '#d8423a', stroke: INK, 'stroke-width': 2.5 }, b);
  word(st, 0, 4, n, 22, b);
  return o;
}

// ---------- grade 3 pieces ----------
function plate(st: Stage2D, x: number, y: number, v: number, w = 62) {
  const o = st.g(x, y);
  const face = box(st, -w / 2, -34, w, 68, '#fffdf7', o);
  const t = word(st, 0, 15, v, 42, o, '#d8423a');
  return { o, t, face };
}
/** A ball sits between two hundreds and rolls down to the nearer side. */
function hill(st: Stage2D, lo: number) {
  st.paper(st.el('path', { d: 'M60 236 Q205 20 350 236Z', fill: '#b9c7e0', stroke: INK, 'stroke-width': 2.5 }));
  for (const [x, v] of [[60, lo], [350, lo + 100]]) {
    st.el('path', { d: `M${x} 236 v-52`, stroke: INK, 'stroke-width': 3 });
    box(st, x - 30, 154, 60, 32);
    word(st, x, 177, v, 19);
  }
}
const onHill = (p: number): [number, number] => {
  const u = 1 - p;
  return [u * u * 60 + 2 * u * p * 205 + p * p * 350, u * u * 236 + 2 * u * p * 20 + p * p * 236 - 20];
};
function ball(st: Stage2D, n: number, parent: Element = st.svg) {
  const o = st.g(...onHill((n % 100) / 100), parent), b = cut(st, o);
  st.el('circle', { r: 22, fill: '#ffd23f', stroke: INK, 'stroke-width': 2.5 }, b);
  word(st, 0, 6, n, 17, b);
  o.style.pointerEvents = 'none';
  return o;
}

// ---------- Explore ----------
type Topic = [string, (st: Stage2D, ctx: ToyContext, say: Say) => void];

/** Grade 2: break a ten, the number stays. */
function swapTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  meadow(st, BLUE_SKY);
  guide(st);
  const t = between(3, 6), o = between(1, 9), num = counter(st, 200, 30);
  num.set(t * 10 + o);
  bench(st, ctx, t, o, (a, b, how) => {
    num.set(a * 10 + b);
    say(`${how === 'break' ? 'One ten became ten ones.' : 'Ten ones became one ten.'} ${plural(a, 'ten')} and ${b} ones. Still ${a * 10 + b}.`);
  });
  say('Tap a green ten to break it. The number stays!');
}

/** Grade 2: what each digit is worth. */
function digitTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  meadow(st, PALE_GREEN);
  guide(st);
  const t = between(2, 9), o = between(1, 9), out = st.el('g');
  [t, o].forEach((v, i) => {
    const x = 150 + i * 100, c = st.g(x, 62);
    box(st, -36, -38, 72, 76, '#fffdf7', c);
    word(st, 0, 17, v, 48, c, i ? '#c9780a' : '#2f7d32');
    boxTap(st, c, 72, 76, `Digit ${v}`, () => {
      out.replaceChildren();
      for (let k = 0; k < v; k++) drop(st, (i ? cube(st, 120 + k * 24, 188, out) : rod(st, 96 + k * 28, 178, out)).firstElementChild!);
      box(st, 132, 240, 160, 40, '#fffdf7', out);
      word(st, 212, 267, `${v} is worth ${i ? v : v * 10}`, 19, out);
      ctx.sfx.tick();
      say(`The ${v} is worth ${numberToWords(i ? v : v * 10)}.`);
    });
  });
  say(`This is ${t * 10 + o}. Tap each digit.`);
}

/** Grade 2: Turtle walks a letter to the nearest ten. */
function streetTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  meadow(st, BLUE_SKY);
  guide(st);
  const lo = between(1, 8) * 10, X = (v: number) => 80 + (v - lo) * 27;
  house(st, X(lo), 128, lo);
  house(st, X(lo + 10), 128, lo + 10);
  st.el('path', { d: 'M70 206 H362', stroke: '#9a6038', 'stroke-width': 6, 'stroke-linecap': 'round' });
  const turtle = st.g(X(lo + 5), 196);
  st.thing('🐢', 44, turtle);
  turtle.style.pointerEvents = 'none';
  let busy = false;
  for (const k of [1, 3, 5, 7, 9]) {
    const s = st.g(X(lo + k), 240);
    box(st, -24, -20, 48, 40, '#fffdf7', s, 8);
    word(st, 0, 7, lo + k, 18, s);
    boxTap(st, s, 48, 44, `Post to ${lo + k}`, async () => {
      if (busy) return;
      busy = true;
      const to = k >= 5 ? lo + 10 : lo;
      await move(st, turtle, X(lo + k), 196, 350);
      if (!st.alive()) return;
      say(k === 5 ? `${lo + k} is halfway. Halfway goes up.` : `${lo + k} is closer to ${to}.`);
      await st.wait(600);
      if (!st.alive()) return;
      await move(st, turtle, X(to), 196, 600);
      busy = false;
      ctx.sfx.tick();
    });
  }
  say('Tap a letter. Turtle walks to the nearest ten.');
}

/** Grade 3: change a digit, the robot says the new name. */
function nameTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  meadow(st, NIGHT);
  guide(st);
  const d = [between(1, 9), between(0, 9), between(0, 9)], places = ['hundreds', 'tens', 'ones'];
  const robot = cut(st);
  box(st, 110, 40, 180, 128, '#b9c7e0', robot, 22);
  for (const x of [160, 240]) {
    st.el('circle', { class: 'lids', cx: x, cy: 76, r: 15, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, robot);
    st.el('circle', { cx: x, cy: 78, r: 7, fill: INK }, robot);
  }
  st.el('path', { d: 'M200 40 V18', stroke: INK, 'stroke-width': 4 }, robot);
  st.el('circle', { cx: 200, cy: 16, r: 8, fill: '#ff8a3c', stroke: INK, 'stroke-width': 2.5 }, robot);
  const name = st.el('g'), value = () => d[0] * 100 + d[1] * 10 + d[2];
  const show = () => {
    name.replaceChildren();
    numberToWords(value()).split(' and ').forEach((p, i) => word(st, 200, 122 + i * 22, (i ? 'and ' : '') + p, 17, name));
  };
  d.forEach((v, i) => {
    const p = plate(st, 120 + i * 80, 228, v);
    word(st, 0, 54, places[i], 14, p.o);
    boxTap(st, p.o, 62, 68, `Change the ${places[i]}`, () => {
      d[i] = (d[i] + 1) % 10 || (i ? 0 : 1);
      p.t.textContent = String(d[i]);
      st.play(p.face, [{ scale: '1 0' }, { scale: '1 1' }], { duration: 220 });
      show();
      ctx.sfx.tick();
      say(numberToWords(value()));
    });
  });
  show();
  say('Tap a number plate. Hear the new name.');
}

/** Grade 3: open a hundred into ten tens. */
function unpackTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  meadow(st, BLUE_SKY);
  guide(st);
  const hundreds = between(2, 4), t = between(1, 4), num = counter(st, 200, 30), layer = st.el('g');
  let open = 0;
  num.set(hundreds * 100 + t * 10);
  const draw = () => {
    layer.replaceChildren();
    for (let i = 0; i < hundreds - open; i++) {
      const f = st.g(66 + i * 66, 102, layer);
      f.dataset.role = 'flat';
      st.el('rect', { x: -30, y: -30, width: 60, height: 60, rx: 4, fill: '#4fb3ea', stroke: INK, 'stroke-width': 1.8 }, f);
      for (let k = 1; k < 10; k++) st.el('path', { d: `M${-30 + k * 6} -30 V30 M-30 ${-30 + k * 6} H30`, stroke: '#fffdf7', 'stroke-width': 0.8 }, f);
      boxTap(st, f, 62, 62, 'Unpack a hundred', () => {
        open++;
        draw();
        ctx.sfx.tick();
        say(`One hundred is ten tens. Now ${plural(hundreds - open, 'hundred')} and ${open * 10 + t} tens. Still ${hundreds * 100 + t * 10}.`);
      });
    }
    const tens = open * 10 + t;
    for (let k = 0; k < tens; k++) {
      const r = st.g(70 + (k % 22) * 13, 188 + Math.floor(k / 22) * 60, layer);
      r.dataset.role = 'rod';
      const e = st.el('rect', { x: -5, y: -26, width: 10, height: 52, rx: 3, fill: '#62c24c', stroke: INK, 'stroke-width': 1.3 }, r);
      if (open && k >= tens - 10) grow(st, e, (k - tens + 10) * 50);
    }
  };
  draw();
  say('Tap a blue hundred. Count the tens inside.');
}

/** Grade 3: which way does the ball roll? */
function hillTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  meadow(st, BLUE_SKY);
  guide(st);
  const lo = between(1, 8) * 100, holder = st.el('g');
  hill(st, lo);
  st.svg.append(holder);
  let busy = false;
  [12, 37, 50, 68, 91].forEach((k, i) => {
    const s = st.g(100 + i * 66, 272);
    box(st, -28, -19, 56, 38, '#fffdf7', s, 8);
    word(st, 0, 7, lo + k, 18, s);
    boxTap(st, s, 58, 44, `Roll ${lo + k}`, async () => {
      if (busy) return;
      busy = true;
      holder.replaceChildren();
      const b = ball(st, lo + k, holder);
      await st.wait(500);
      const to = k >= 50 ? 1 : 0;
      for (let step = 1; step <= 8 && st.alive(); step++) {
        const p = k / 100 + (to - k / 100) * step / 8;
        await st.go(b, ...onHill(p), { ms: 70, ease: 'linear' });
      }
      if (!st.alive()) return;
      busy = false;
      ctx.sfx.tick();
      say(k === 50 ? `${lo + k} is halfway. Halfway goes up to ${lo + 100}.` : `${lo + k} rolls to ${lo + to * 100}.`);
    });
  });
  say('Tap a number. Which way does the ball roll?');
}

const TOPICS: Record<number, Topic[]> = {
  2: [['Break a ten', swapTopic], ['Digit worth', digitTopic], ['Nearest ten', streetTopic]],
  3: [['Number names', nameTopic], ['Unpack', unpackTopic], ['The hill', hillTopic]],
};

export function sceneExplore(ctx: ToyContext, speak: Say): { el: HTMLElement; destroy(): void } {
  if (ctx.stage === 1) return grade1Explore(ctx, speak);
  const topics = TOPICS[ctx.stage];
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
// The scene never gives the answer away: a wrong try only gets a puzzled Hoho and a shake.
interface Game {
  /** null while the child has not finished choosing. */
  answer(): PlaceValueResponse;
  /** Puts an answer on the page at once, for "Show me". */
  choose(answer: PlaceValueResponse): void;
  wrong?(): void;
}
type Maker = (st: Stage2D, q: PlaceValueQuestion, ctx: ToyContext) => Game;
const num = (q: PlaceValueQuestion) => (q as QuizQuestion).nums ?? [];

/** Grade 2: same number, fewer tens. */
const breakGame: Maker = (st, q, ctx) => {
  const { target, tens = 0 } = q as BuildQuestion;
  meadow(st, BLUE_SKY);
  box(st, 56, 6, 288, 42);
  word(st, 200, 34, `${target} with only ${plural(tens, 'ten')}`, 20);
  const b = bench(st, ctx, Math.floor(target / 10), target % 10, () => {});
  return {
    answer: () => b.get(),
    choose: a => { const x = a as PlaceValueAnswer; b.set(x.t ?? 0, x.o ?? 0); },
    wrong: () => shake(st, b.layer),
  };
};

/** Grade 2 and 3: which sign goes between the two kites? */
const kiteGame: Maker = (st, q, ctx) => {
  meadow(st, NIGHT);
  num(q).forEach((n, i) => {
    const o = st.g(100 + i * 200, 96), k = cut(st, o, 'mi-bob');
    st.el('path', { d: 'M0 -62 L52 0 L0 62 L-52 0Z', fill: i ? '#ff8a3c' : '#4fb3ea', stroke: INK, 'stroke-width': 2.5 }, k);
    box(st, -30, -22, 60, 44, '#fffdf7', k);
    word(st, 0, 10, n, 28, k);
  });
  const slot = st.g(200, 96);
  box(st, -24, -28, 48, 56, '#fffdf7', slot);
  const mark = word(st, 0, 11, '?', 32, slot, '#d8423a');
  const ch = chooser(ctx, s => { mark.textContent = s; }), signs = new Map<string, SVGElement>();
  ['<', '=', '>'].forEach((s, i) => signs.set(s, ch.add(s, pick => {
    const o = st.g(116 + i * 84, 232);
    st.el('ellipse', { rx: 34, ry: 27, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, o);
    word(st, 0, 11, s, 32, o);
    return boxTap(st, o, 70, 58, s === '<' ? 'is smaller than' : s === '>' ? 'is bigger than' : 'is equal to', pick);
  })));
  return {
    answer: ch.get,
    choose: a => click(signs.get(String(a))),
    wrong: () => shake(st, slot.firstElementChild!),
  };
};

/** Grade 2: post the letter to the nearest ten. */
const postGame: Maker = (st, q, ctx) => {
  const [n, ...values] = num(q);
  meadow(st, BLUE_SKY);
  let pick: number | null = null;
  const houses: Piece[] = values.map((v, i) => boxTap(st, house(st, 100 + i * 110, 128, v), 86, 110, `House ${v}`, () => {
    pick = v;
    press(houses, houses[i]);
    void move(st, letter, 100 + i * 110, 196);
    ctx.sfx.tick();
  }) as Piece);
  const letter = st.g(210, 252), l = cut(st, letter, 'mi-bob');
  box(st, -34, -22, 68, 44, '#fffdf7', l, 6);
  st.el('path', { d: 'M-34 -20 L0 4 L34 -20', fill: 'none', stroke: INK, 'stroke-width': 1.5 }, l);
  word(st, 0, 17, n, 19, l);
  letter.style.pointerEvents = 'none';
  return {
    answer: () => (pick === null ? null : String(pick)),
    choose: a => click(houses[values.indexOf(Number(a))]),
    wrong: () => shake(st, l),
  };
};

/** Grade 3: build the number on the board from plates. */
const plateGame: Maker = (st, q, ctx) => {
  const { target } = q as BuildQuestion;
  meadow(st, NIGHT);
  const digits = String(target).split('').map(Number);
  const spare = mix([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter(v => !digits.includes(v))).slice(0, 2);
  const line: number[] = [];
  box(st, 52, 10, 296, 66);
  const parts = numberToWords(target).split(' and ');
  parts.forEach((p, i) => word(st, 200, (parts.length > 1 ? 36 : 48) + i * 26, (i ? 'and ' : '') + p, 19));
  for (const i of [0, 1, 2]) box(st, 108 + i * 64, 100, 56, 74, '#e8c17e');
  const values = mix([...digits, ...spare]), home = (i: number): [number, number] => [78 + i * 62, 236];
  const settle = () => line.forEach((p, j) => void move(st, plates[p], 136 + j * 64, 137));
  const plates: Piece[] = values.map((v, i) => boxTap(st, plate(st, ...home(i), v, 50).o, 54, 68, `Plate ${v}`, () => {
    const k = line.indexOf(i);
    if (k >= 0) { line.splice(k, 1); void move(st, plates[i], ...home(i)); } else if (line.length < 3) line.push(i);
    settle();
    ctx.sfx.tick();
  }) as Piece);
  return {
    answer: () => {
      if (line.length < 3) return null;
      const [hundreds, t, o] = line.map(i => values[i]);
      return { h: hundreds, t, o };
    },
    choose: a => {
      for (const i of [...line]) click(plates[i]);
      const x = a as PlaceValueAnswer;
      for (const v of [x.h, x.t, x.o]) click(plates[values.findIndex((d, i) => d === v && !line.includes(i))]);
    },
    wrong: () => line.forEach(i => shake(st, plates[i])),
  };
};

/** Grade 3: pop the digit worth that much. */
const worthGame: Maker = (st, q, ctx) => {
  const d = num(q);
  meadow(st, BLUE_SKY);
  const value = Number((q as QuizQuestion).target) * [100, 10, 1][d.indexOf(Number((q as QuizQuestion).target))];
  box(st, 90, 8, 220, 44);
  word(st, 200, 38, `worth ${value}`, 22);
  let pick: number | null = null;
  const balloons: Piece[] = d.map((v, i) => {
    const o = st.g(100 + i * 100, 138), k = cut(st, o, 'mi-bob');
    st.el('path', { d: 'M0 46 q-8 26 6 52', fill: 'none', stroke: INK, 'stroke-width': 2 }, k);
    st.el('ellipse', { rx: 40, ry: 48, fill: ['#ff9a9a', '#a8dc82', '#c2cde2'][i], stroke: INK, 'stroke-width': 2.5 }, k);
    word(st, 0, 16, v, 46, k);
    return boxTap(st, o, 82, 100, `Digit ${v}`, () => { pick = v; press(balloons, o); ctx.sfx.tick(); }) as Piece;
  });
  return {
    answer: () => (pick === null ? null : String(pick)),
    choose: a => click(balloons[d.indexOf(Number(a))]),
    wrong: () => { if (pick !== null) shake(st, balloons[d.indexOf(pick)]); },
  };
};

/** Grade 3: send the ball to the nearer flag. */
const rollGame: Maker = (st, q, ctx) => {
  const [n] = num(q), lo = Math.floor(n / 100) * 100;
  meadow(st, NIGHT);
  hill(st, lo);
  const b = ball(st, n);
  let pick: number | null = null;
  const flags: Piece[] = [0, 1].map(i => boxTap(st, st.g(i ? 350 : 60, 208), 70, 116, `Roll to ${lo + i * 100}`, () => {
    pick = lo + i * 100;
    press(flags, flags[i]);
    void move(st, b, ...onHill(i ? 0.72 : 0.28), 250);
    ctx.sfx.tick();
  }) as Piece);
  st.svg.append(b);
  return {
    answer: () => (pick === null ? null : String(pick)),
    choose: a => click(flags[(Number(a) - lo) / 100]),
    wrong: () => shake(st, b.firstElementChild!),
  };
};

const GAMES: Record<Exclude<PictureGame, 'ducks' | 'queue'>, Maker> = { kite: kiteGame, post: postGame, worth: worthGame, roll: rollGame };

function makerFor(q: PlaceValueQuestion): Maker {
  if (isQuiz(q)) return GAMES[q.game as keyof typeof GAMES];
  return q.tens !== undefined ? breakGame : plateGame;
}

export function buildGame(el: HTMLElement, q: PlaceValueQuestion, ctx: ToyContext) {
  const st = createStage();
  let game: Game | PlayGame, pip: Hoho | undefined, root: HTMLElement;
  if (ctx.stage === 1) {
    // Mode main: the scene takes the shape of the free space, and redraws Hoho with everything else.
    const play = grade1Game(st, q, ctx);
    root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root));
    el.append(root);
    play.start();
    game = play;
  } else {
    pip = guide(st);
    game = makerFor(q)(st, q, ctx);
    st.svg.append(pip); // Hoho stands in front of the scenery
    root = h('div', { class: 'w-full min-w-0 max-w-[640px] mx-auto' }, st.root);
    el.append(root);
  }
  return { game, st, pip, root, destroy: () => { st.destroy(); root.remove(); } };
}

export function gameChallenge(el: HTMLElement, q: PlaceValueQuestion, ctx: ToyContext, correct: (a: PlaceValueResponse) => boolean): ChallengeView<PlaceValueResponse> {
  let page = buildGame(el, q, ctx);
  let acting: Promise<void> | undefined;
  return {
    // Check calls this: the scene then shows how Hoho feels about it.
    getAnswer: () => {
      const a = page.game.answer();
      if (a === null) return a;
      if (!page.pip) {
        (page.game as PlayGame).react(correct(a));
        acting = page.st.wait(700);
      } else if (correct(a)) page.st.win(200, 120, page.pip);
      else { sad(page.st, page.pip); (page.game as Game).wrong?.(); }
      return a;
    },
    // Mode main: the verdict waits until Hoho has reacted.
    settle: () => acting,
    hasAnswer: () => page.game.answer() !== null,
    reset: () => { page.destroy(); page = buildGame(el, q, ctx); },
    destroy: () => page.destroy(),
  };
}
