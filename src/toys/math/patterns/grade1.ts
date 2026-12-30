// Grade 1 in mode main (approved mockup phase2-mode-main-patterns.html): the room takes the shape of the
// screen. Every drawing is made again from what the child did, so turning the device keeps it.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { PatternQuestion } from '../../../packs/math/patterns';
import { button, h } from '../../../ui/dom';
import { box, boxTap, cut, word } from '../count20/scenes';
import { friend, L } from '../measureIt/art';
import { fitted } from '../measureIt/grade1';
import { tap } from '../measureIt/rest';
import { createStage, type Piece, type Stage2D } from '../measureIt/stage';
import { fruit } from './scenes';

export const INK = '#3a2a24';
const PETS = ['Dog', 'Cat', 'Turtle', 'Panda', 'Elephant'];

export type Page = Parameters<Parameters<typeof fitted>[1]>[0];
type Say = (text: string) => void;

export const hop = (st: Stage2D, e: Element, y = 14) => st.play(e, [{ translate: '0 0' }, { translate: `0 -${y}px` }, { translate: '0 0' }], { duration: 340 });
const shake = (st: Stage2D, e: Element) => st.play(e, [{ translate: '0 0' }, { translate: '-7px 0' }, { translate: '7px 0' }, { translate: '0 0' }], { duration: 320 });
export const dot = (st: Stage2D, x: number, y: number, r: number, fill: string, parent: Element) => st.el('circle', { cx: x, cy: y, r, fill, stroke: INK, 'stroke-width': 2 }, parent);
/** A see-through area that makes a small piece finger sized. */
const hit = (st: Stage2D, o: Element, x: number, y: number, w: number, ht: number) => st.el('rect', { x, y, width: w, height: ht, fill: 'transparent' }, o);

export function pal(st: Stage2D, name: string, x: number, y: number, k: number, parent: Element) {
  const o = st.g(x, y, parent), b = st.el('g', { class: 'mi-bob' }, o);
  cut(st, b).innerHTML = friend(name, 'calm', k);
  return o;
}

/**
 * The room reaches the edges of the screen; one layer of lw x lh sits on it as large as it fits.
 * The left side (wide) or the bottom (upright) is kept free for Hoho.
 */
export function scene(st: Stage2D, p: Page, wall: string, floorTall: number, floorWide: number) {
  const { W, H, tall } = p;
  const [lw, lh] = tall ? [388, 460] : [600, 270];
  const y0 = tall ? 34 : 30, y1 = tall ? H - 62 : H - 6;
  // Centred on the screen; a bit above the middle of the page, as the header pushes the page down.
  const fit = (side: number) => {
    const s = Math.min((W - 2 * side) / lw, (y1 - y0) / lh);
    return { s, tx: (W - lw * s) / 2, ty: y0 + (y1 - y0 - lh * s) * 0.35 };
  };
  let { s, tx, ty } = fit(tall ? 6 : 14);
  // A wide layer that reaches down to Hoho leaves the same room on both sides.
  if (!tall && ty + lh * s > H - 92) ({ s, tx, ty } = fit(104));
  const top = ty + (tall ? floorTall : floorWide) * s;
  st.el('rect', { ...p.all, fill: wall });
  st.piece(`<path d="M-400 -900 H${W + 400} V14 ` + Array.from({ length: Math.ceil((W + 800) / 90) }, () => 'q-45 34 -90 0').join(' ') + `Z" fill="#f0a08a" ${L}/>`, 60);
  st.el('rect', { ...p.all, fill: '#fffaf0', opacity: 0.45 });
  box(st, -900, top, W + 1800, H + 900, '#e2b982', st.svg, 10);
  return st.el('g', { transform: `translate(${tx} ${ty}) scale(${s})` });
}
export const guide = (st: Stage2D, p: Page) => st.hohoAt(p.tall ? 50 : 54, p.H - 8, p.tall ? 0.6 : 0.75);

// ---------- Explore ----------
export interface Play { st: Stage2D; p: Page; say: Say; ctx: ToyContext }
export interface Topic<S> { name: string; hello: string; start: () => S; draw: (play: Play, s: S) => void }

/** Odd and even: tap the friend at the door to dance, tap a dancer to send them home. */
const dance: Topic<{ n: number }> = {
  name: 'Pairs', hello: 'Tap a friend at the door.', start: () => ({ n: 0 }),
  draw({ st, p, say, ctx }, s) {
    const layer = scene(st, p, '#e3f1da', 260, 120);
    const spots = p.tall ? [[70, 118], [194, 118], [318, 118], [132, 236], [256, 236]] : [[52, 118], [160, 118], [268, 118], [106, 240], [214, 240]];
    const door = p.tall ? [194, 420] : [500, 236];
    const caption = word(st, p.tall ? 194 : 500, p.tall ? 20 : 34, '', 30, layer);
    box(st, door[0] - 58, door[1] - (p.tall ? 130 : 160), 116, p.tall ? 132 : 162, '#b98556', layer, 40);
    const floor = st.el('g', {}, layer);
    const paint = () => {
      floor.replaceChildren();
      spots.forEach(([x, y], i) => {
        const here = Math.max(0, Math.min(2, s.n - 2 * i));
        st.el('ellipse', { cx: x, cy: y, rx: 52, ry: 14, fill: here === 2 ? '#9fd57a' : here === 1 ? '#f6a0a0' : '#fffdf7', stroke: INK, 'stroke-width': 2 }, floor);
        for (let j = 0; j < here; j++) {
          const name = PETS[(2 * i + j) % 5], o = pal(st, name, x + (j ? 26 : -26), y, 0.34, floor);
          o.dataset.role = 'dancer';
          hit(st, o, -26, -72, 52, 76);
          tap(o, `Send ${name} home`, () => change(-1));
        }
      });
      caption.textContent = s.n ? `${s.n} is ${s.n % 2 ? 'odd' : 'even'}` : '';
    };
    const queue = st.el('g', {}, layer);
    const waiting = () => {
      queue.replaceChildren();
      if (s.n >= 10) return;
      const o = pal(st, PETS[s.n % 5], door[0], door[1], 0.5, queue);
      hit(st, o, -48, -104, 96, 108);
      tap(o, 'Invite a dancer', () => change(1));
    };
    const change = (d: number) => {
      const v = Math.max(0, Math.min(10, s.n + d));
      if (v === s.n) return;
      s.n = v;
      ctx.sfx.tick();
      paint();
      waiting();
      say(!v ? 'The floor is empty.' : v % 2 ? `${v} is odd. One has no partner.` : `${v} is even. Everyone has a partner.`);
    };
    paint();
    waiting();
  },
};

/** Every other number: the frog jumps over one stone each time. */
const frog: Topic<{ from: number; at: number }> = {
  name: 'Every other', hello: 'Tap stone 1 or stone 2. Then tap the frog.', start: () => ({ from: 0, at: 0 }),
  draw({ st, p, say, ctx }, s) {
    const layer = scene(st, p, '#bfe3f7', 500, 300);
    const caption = word(st, p.tall ? 194 : 300, p.tall ? 14 : 34, '', 28, layer);
    const pos = (i: number) => p.tall ? [52 + (i % 4) * 95, 66 + Math.floor(i / 4) * 68] : [39 + (i % 10) * 58, 102 + Math.floor(i / 10) * 76];
    const rest = p.tall ? [194, 438] : [300, 266];
    const stones = Array.from({ length: 20 }, (_, i) => {
      const [x, y] = pos(i), o = st.g(x, y, layer), c = cut(st, o);
      const e = st.el('ellipse', { rx: p.tall ? 36 : 27, ry: p.tall ? 24 : 21, fill: '#d9d2c4', stroke: INK, 'stroke-width': 2 }, c);
      e.dataset.role = 'stone';
      word(st, 0, 7, i + 1, 21, o);
      return { o, c, e };
    });
    const lit = () => stones.forEach((x, i) => {
      const n = i + 1, on = s.from > 0 && n >= s.from && n <= s.at && (n - s.from) % 2 === 0;
      x.e.dataset.lit = String(on);
      x.e.setAttribute('fill', on ? '#ffd766' : '#d9d2c4');
    });
    const where = (): [number, number] => {
      if (!s.at) return [rest[0], rest[1]];
      const [x, y] = pos(s.at - 1);
      return [x, y - 8];
    };
    const k = p.tall ? 1.6 : 1.35;
    const eye = (x: number) => `<circle cx="${x}" cy="-25" r="7" fill="#62c24c" ${L}/><circle cx="${x}" cy="-25" r="3" fill="${INK}"/>`;
    const f = st.g(...where(), layer);
    cut(st, f).innerHTML = `<ellipse cy="-12" rx="17" ry="13" fill="#62c24c" ${L}/>${eye(-9)}${eye(9)}<path d="M-7 -9 Q0 -3 7 -9" fill="none" ${L}/>`;
    hit(st, f, -32, -44, 64, 56);
    st.place(f, ...where(), 0, k);
    const name = () => { caption.textContent = !s.from ? 'Pick a first stone' : s.from % 2 ? 'Odd numbers' : 'Even numbers'; };
    const land = (n: number) => {
      s.at = n;
      lit();
      void st.go(f, ...where(), { ms: 450, s: k });
      ctx.sfx.tick();
    };
    [1, 2].forEach(n => {
      hit(st, stones[n - 1].o, -28, -30, 56, 60);
      stones[n - 1].c.classList.add('mi-bob');
      tap(stones[n - 1].o, `Start on ${n}`, () => { s.from = n; land(n); name(); say(`Start on ${n}. Now tap the frog.`); });
    });
    tap(f, 'Jump two', () => {
      if (!s.from) return say('Tap stone 1 or stone 2 first.');
      if (s.at + 2 > 20) return say('Every other number. The frog is done.');
      land(s.at + 2);
      say(String(s.at));
    });
    lit();
    name();
  },
};

/** Repeating pictures: pick a basket, then grow the string. */
const UNITS = [['🍎', '🍌'], ['🍎', '🍎', '🍌'], ['🍎', '🍌', '🍇']];
const beads: Topic<{ u: number; n: number }> = {
  name: 'Repeat', hello: 'Pick a basket. Then tap the string.', start: () => ({ u: 0, n: 0 }),
  draw({ st, p, say, ctx }, s) {
    const layer = scene(st, p, '#fdeccd', 200, 160);
    const x = (i: number) => p.tall ? 30 + i * 41 : 36 + i * 66;
    const y = (i: number) => 100 + Math.sin((i + 0.5) / 9 * Math.PI) * 30;
    st.el('path', { d: p.tall ? 'M4 96 Q194 172 384 96' : 'M6 96 Q300 172 594 96', fill: 'none', stroke: '#8a5a34', 'stroke-width': 4 }, layer);
    const caption = word(st, p.tall ? 194 : 300, p.tall ? 36 : 30, '', 24, layer);
    // The whole string can be tapped.
    const line = st.g(p.tall ? 194 : 300, 116, layer);
    hit(st, line, p.tall ? -194 : -300, -50, p.tall ? 388 : 600, 100);
    const string = st.el('g', {}, layer);
    string.style.pointerEvents = 'none';
    const paint = () => {
      string.replaceChildren();
      const unit = UNITS[s.u];
      for (let i = 0; i < s.n; i++) fruit(st, x(i), y(i), unit[i % unit.length], string, p.tall ? 1 : 1.35).dataset.role = 'bead';
      if (s.n < 9) {
        const o = st.g(x(s.n), y(s.n), string);
        st.el('circle', { class: 'mi-bob', r: p.tall ? 19 : 24, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5, 'stroke-dasharray': '6 5' }, o);
        word(st, 0, 10, '+', 30, o);
      }
      caption.textContent = s.n >= unit.length ? `This part repeats: ${unit.join(' ')}` : '';
    };
    tap(line, 'Add the next one', () => {
      if (s.n >= 9) return say('Look. This part repeats.');
      s.n++;
      paint();
      ctx.sfx.tick();
      say(s.n >= UNITS[s.u].length ? 'Look. This part repeats.' : 'One more.');
    });
    const w = p.tall ? 180 : 164;
    const baskets: Piece[] = UNITS.map((u, i) => {
      const o = st.g(p.tall ? 194 : 110 + i * 190, p.tall ? 254 + i * 76 : 222, layer);
      box(st, -w / 2, -31, w, 62, '#fffdf7', o);
      u.forEach((k, j) => fruit(st, (j - (u.length - 1) / 2) * 42, 0, k, o));
      o.setAttribute('aria-pressed', String(i === s.u));
      return boxTap(st, o, w, 62, `Pattern ${u.join('')}`, () => {
        s.u = i;
        s.n = 0;
        baskets.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
        ctx.sfx.tick();
        paint();
        say('Tap the string to add the next one.');
      });
    });
    paint();
  },
};

const TOPICS = [dance, frog, beads] as unknown as Topic<object>[];

/** The Explore page for grades that play in mode main. */
export function grade1Explore(el: HTMLElement, ctx: ToyContext, topics: Topic<object>[] = TOPICS): View {
  const out = h('p', { class: 'text-center font-display font-bold text-lg', role: 'scene-say' });
  out.setAttribute('aria-live', 'polite');
  const holder = h('div', { class: 'mi-page' });
  let topic = 0;
  let st: Stage2D | undefined;
  const say: Say = text => { out.textContent = text; if (ctx.autoRead) void ctx.speech.speak(text).catch(() => {}); };
  const tabs = topics.map((t, i) => button(t.name, () => { topic = i; ctx.sfx.tick(); show(); },
    'bg-white border-2 border-slate-300 text-slate-700 text-lg min-h-14 !px-2', 'scene-topic'));
  function show() {
    st?.destroy();
    const page = st = createStage();
    holder.replaceChildren(page.root);
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === topic)));
    const t = topics[topic], state = t.start();
    out.textContent = t.hello;
    if (ctx.autoRead) void ctx.speech.speak(t.hello).catch(() => {});
    fitted(page, p => { t.draw({ st: page, p, say, ctx }, state); guide(page, p); });
  }
  const tabRow = h('div', { class: 'mi-tabs grid gap-2' }, ...tabs);
  tabRow.style.gridTemplateColumns = 'repeat(3, minmax(0, 1fr))';
  const explore = h('div', { class: 'mi-explore flex flex-col gap-2 w-full min-w-0' }, tabRow, holder, out, h('div', { class: 'mi-tools' }));
  const root = h('div', { class: 'mi-root w-full min-w-0 max-w-[640px] mx-auto' }, explore);
  el.append(root);
  show();
  return { destroy: () => { st?.destroy(); root.remove(); } };
}

// ---------- Challenge ----------
/** What the child chose is kept outside the drawing, so turning the device keeps it. */
interface Game { chosen: string | null; busy: boolean }
export interface Round { st: Stage2D; p: Page; q: PatternQuestion; game: Game; ctx: ToyContext }

/** The pictures that are the answers. `onPick` shows the choice in the picture. */
export function answers(r: Round, spots: number[][], w: number, ht: number, layer: Element, draw: (g: Piece, option: string, i: number) => void, onPick?: (option: string) => void) {
  const { st, q, game, ctx } = r;
  const all: Piece[] = q.options.map((option, i) => {
    const o = st.g(spots[i][0], spots[i][1], layer);
    o.classList.add('fp-card');
    o.dataset.role = 'choice';
    draw(o, option, i);
    o.setAttribute('aria-pressed', String(option === game.chosen));
    return boxTap(st, o, w, ht, option, () => {
      if (game.busy) return;
      game.chosen = option;
      all.forEach((x, j) => x.setAttribute('aria-pressed', String(i === j)));
      ctx.sfx.tick();
      onPick?.(option);
    });
  });
  return all;
}
export const card = (st: Stage2D, o: Element, w: number, ht: number, text?: string, size = 40) => {
  box(st, -w / 2, -ht / 2, w, ht, '#fffdf7', o);
  if (text !== undefined) word(st, 0, size * 0.35, text, size, o);
};
export const grid = (xs: number[], ys: number[]) => [0, 1, 2, 3].map(i => [xs[i % 2], ys[Math.floor(i / 2)]]);
export const row = (q: PatternQuestion, centre: number, gap: number, y: number) => q.options.map((_, i) => [centre + (i - (q.options.length - 1) / 2) * gap, y]);

/** Wagons with a repeating part; the last one is empty. */
function pictureScene(r: Round) {
  const { st, p, q, game } = r;
  const layer = scene(st, p, '#cdeafb', 226, 134);
  const strip = q.strip!, n = strip.length;
  let slot: SVGElement | undefined;
  strip.forEach((sym, i) => {
    const line = p.tall ? Math.floor(i / 5) : 0;
    const inLine = p.tall ? Math.min(5, n - line * 5) : n;
    const step = p.tall ? 76 : Math.min(74, 596 / n);
    const x = (p.tall ? 194 : 300) + ((p.tall ? i % 5 : i) - (inLine - 1) / 2) * step;
    const o = st.g(x, p.tall ? 80 + line * 96 : 80, layer), w = step - 6, last = i === n - 1;
    o.dataset.role = 'strip-item';
    box(st, -w / 2, -30, w, 60, last ? '#fffdf7' : '#f6b45e', o);
    dot(st, -w / 4, 36, 7, INK, o);
    dot(st, w / 4, 36, 7, INK, o);
    if (last) { slot = st.g(0, 0, o); word(st, 0, 10, '?', 30, slot); }
    else fruit(st, 0, 0, sym, o, Math.min(1.3, w / 46));
  });
  const fill = (k: string) => { slot!.replaceChildren(); fruit(st, 0, 0, k, slot!, 1.2); };
  const w = p.tall ? 160 : 118, ht = p.tall ? 84 : 86;
  const all = answers(r, p.tall ? grid([100, 288], [308, 408]) : row(q, 300, 140, 216), w, ht, layer,
    (g, o) => { card(st, g, w, ht); fruit(st, 0, 0, o, g, 1.8); }, fill);
  if (game.chosen) fill(game.chosen);
  return all;
}
/** Does every ball get a partner? Picking a box lines the balls up in pairs. */
function parityScene(r: Round) {
  const { st, p, q, game } = r;
  const layer = scene(st, p, '#fdeccd', 316, 144);
  card(st, st.g(p.tall ? 194 : 300, p.tall ? 30 : 22, layer), 96, 48, String(q.num), 30);
  const loose = (i: number): [number, number] => p.tall ? [54 + (i % 5) * 70, 92 + Math.floor(i / 5) * 56] : [61 + (i % 10) * 53, 74 + Math.floor(i / 10) * 42];
  const paired = (i: number): [number, number] => {
    const pair = Math.floor(i / 2);
    return p.tall ? [54 + (pair % 5) * 70, 92 + Math.floor(pair / 5) * 116 + (i % 2) * 40] : [61 + pair * 53, 74 + (i % 2) * 42];
  };
  const balls = Array.from({ length: q.num! }, (_, i) => {
    const o = st.g(...(game.chosen ? paired(i) : loose(i)), layer);
    dot(st, 0, 0, 17, '#5aaef0', cut(st, o));
    return o;
  });
  const w = p.tall ? 172 : 210;
  return answers(r, q.options.map((_, i) => [(p.tall ? [100, 288] : [180, 420])[i], p.tall ? 394 : 212]), w, 104, layer, (g, o) => {
    card(st, g, w, 104);
    dot(st, o === 'even' ? -16 : 0, -16, 13, '#5aaef0', g);
    if (o === 'even') dot(st, 16, -16, 13, '#5aaef0', g);
    word(st, 0, 32, o === 'even' ? 'Even: all pairs' : 'Odd: one left', 18, g);
  }, () => balls.forEach((b, i) => void st.go(b, ...paired(i), { ms: 500 })));
}
/** Stones in a pond, counting every other number. */
function stoneScene(r: Round) {
  const { st, p, q, game } = r;
  const layer = scene(st, p, '#cdeafb', 196, 146);
  let empty: SVGElement | undefined;
  q.seq!.forEach((v, i) => {
    const hole = i === q.hole, o = st.g(p.tall ? 50 + i * 96 : 90 + i * 140, p.tall ? 100 : 80, layer);
    st.el('ellipse', { rx: p.tall ? 44 : 60, ry: p.tall ? 34 : 42, fill: hole ? '#fffdf7' : '#ffd766', stroke: INK, 'stroke-width': 2.5 }, cut(st, o));
    const t = word(st, 0, 12, hole ? '?' : v, 34, o);
    if (hole) empty = t;
  });
  const fill = (k: string) => { empty!.textContent = k; };
  const w = p.tall ? 160 : 122, ht = p.tall ? 94 : 86;
  const all = answers(r, p.tall ? grid([100, 288], [282, 396]) : row(q, 300, 140, 214), w, ht, layer, (g, o) => card(st, g, w, ht, o), fill);
  if (game.chosen) fill(game.chosen);
  return all;
}
/** Balloons. */
function balloonScene(r: Round) {
  const { st, p, q } = r;
  const layer = scene(st, p, '#e3f1da', 440, 250);
  const spots = p.tall ? [[100, 112], [288, 142], [100, 316], [288, 346]] : q.options.map((_, i) => [90 + i * 140, 100 + (i % 2) * 44]);
  const k = p.tall ? 1.9 : 1.5;
  return answers(r, spots, 62 * k, 82 * k, layer, (g, o, i) => {
    const b = st.el('g', { class: 'mi-bob' }, g), c = cut(st, b);
    st.el('path', { d: `M0 ${34 * k} q${8 * k} ${12 * k} ${-2 * k} ${24 * k}`, fill: 'none', stroke: INK, 'stroke-width': 2 }, c);
    st.el('ellipse', { rx: 30 * k, ry: 36 * k, fill: ['#f0a08a', '#ffd766', '#cdeafb', '#c9b8f4'][i % 4], stroke: INK, 'stroke-width': 2.5 }, c);
    word(st, 0, 13, o, 38, b);
  });
}
export type Scenes = Partial<Record<PatternQuestion['kind'], (r: Round) => Piece[]>>;
const SCENES: Scenes = {
  picture: pictureScene, parity: parityScene, everyOther: stoneScene, whichParity: balloonScene,
};

/** One question's picture. Used by Challenge and by "Show me", which puts its note under it. */
export function grade1Scene(el: HTMLElement, q: PatternQuestion, ctx: ToyContext, note?: HTMLElement, scenes: Scenes = SCENES) {
  const st = createStage();
  const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root), note ?? null);
  el.append(root);
  const state: Game = { chosen: null, busy: false };
  let page!: Page, all: Piece[] = [], hoho!: ReturnType<typeof guide>;
  fitted(st, p => { page = p; all = scenes[q.kind]!({ st, p, q, game: state, ctx }); hoho = guide(st, p); });
  return {
    st, root, state,
    game: { solve: () => { all[q.options.indexOf(q.target)].dispatchEvent(new Event('click')); } },
    async react(ok: boolean) {
      state.busy = true;
      const picked = all[q.options.indexOf(state.chosen!)];
      if (ok) { hop(st, picked, 18); return st.win(page.W / 2, page.H * 0.35, hoho); }
      shake(st, picked);
      hoho.mood('hmm');
      await st.wait(1200);
      state.busy = false;
    },
    destroy: () => { st.destroy(); root.remove(); },
  };
}

// The scene never says which one is right: the question stands above it.
export function grade1Challenge(el: HTMLElement, q: PatternQuestion, ctx: ToyContext, scenes?: Scenes): ChallengeView<string | null> {
  const draw = () => grade1Scene(el, q, ctx, undefined, scenes);
  let view = draw();
  let acting: Promise<void> | undefined;
  return {
    // Check calls this: the scene then acts out what the child chose.
    getAnswer: () => {
      const a = view.state.chosen;
      if (a !== null) acting = view.react(a === q.target);
      return a;
    },
    hasAnswer: () => view.state.chosen !== null,
    // Mode main: the verdict waits until the scene has reacted.
    settle: () => acting,
    reset: () => { view.destroy(); acting = undefined; view = draw(); },
    destroy: () => view.destroy(),
  };
}
