// Grade 1 in mode main: the kitchen takes the shape of the screen. Every drawing is made again from
// what the child did, so turning the device keeps it.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { FractionQuestion, FractionResponse, QuizQuestion } from '../../../packs/math/fractions';
import { button, h } from '../../../ui/dom';
import { box, boxTap, word } from '../count20/scenes';
import { fitted } from '../measureIt/grade1';
import { tap } from '../measureIt/rest';
import { createStage, type Piece, type Stage2D } from '../measureIt/stage';
import { guide, scene } from '../patterns/grade1';
import { berry, CUTS, halfPizza, pet, pizza, plate } from './scenes';
import { isQuiz, spokenize } from './shared';

type Page = Parameters<Parameters<typeof fitted>[1]>[0];
type Say = (text: string) => void;
type Hoho = ReturnType<typeof guide>;

export const hop = (st: Stage2D, e: Element, y = 14) => st.play(e, [{ translate: '0 0' }, { translate: `0 -${y}px` }, { translate: '0 0' }], { duration: 340 });
export const shake = (st: Stage2D, e: Element) => st.play(e, [{ translate: '0 0' }, { translate: '-7px 0' }, { translate: '7px 0' }, { translate: '0 0' }], { duration: 320 });
export const wall = (st: Stage2D, p: Page, colour: string) => scene(st, p, colour, 250, 150);
/** A see-through button over pieces that are drawn already. */
export function area(st: Stage2D, layer: Element, x: number, y: number, w: number, ht: number, label: string, fn: () => void) {
  return boxTap(st, st.g(x, y, layer), w, ht, label, fn);
}

// ---------- Explore ----------
interface Play { st: Stage2D; p: Page; say: Say; ctx: ToyContext; pip: () => Hoho }
export interface Topic<S> { name: string; start: () => S; hello: (s: S) => string; draw: (play: Play, s: S) => void }

/** Two ways to cut the pizza: only the cut through the middle is fair. */
const cutIt: Topic<{ fair?: boolean }> = {
  name: 'Cut it', start: () => ({}), hello: () => 'Share the pizza. Where will you cut?',
  draw({ st, p, say, ctx }, s) {
    const layer = wall(st, p, '#fdeccd');
    const pets = [pet(st, 'Dog', p.tall ? 58 : 76, p.tall ? 318 : 210, 0.45, layer), pet(st, 'Cat', p.tall ? 330 : 524, p.tall ? 318 : 210, 0.45, layer)];
    const food = st.el('g', {}, layer);
    const draw = (move: boolean) => {
      food.replaceChildren();
      const at = p.tall ? [194, 142] : [300, 100], r = p.tall ? 108 : 86;
      const { els } = pizza(st, at[0], at[1], r, s.fair === undefined ? 1 : [s.fair ? 180 : 270, 360], [], food);
      if (s.fair === undefined) return;
      els.forEach((e, i) => {
        const away = `${i ? -9 : 9}px 0`;
        if (move) st.play(e, [{ translate: '0 0' }, { translate: away }], { duration: 400, fill: 'forwards' });
        else (e as SVGElement).style.translate = away;
      });
    };
    ([['middle', true], ['side', false]] as const).forEach(([name, fair], i) => {
      const o = st.g(p.tall ? [99, 289][i] : [204, 396][i], p.tall ? 400 : 234, layer);
      const w = p.tall ? 180 : 176, ht = p.tall ? 90 : 68;
      box(st, -w / 2, -ht / 2, w, ht, '#fffdf7', o);
      pizza(st, -w / 2 + 40, 0, ht / 2 - 12, [fair ? 180 : 270, 360], [], o);
      word(st, 32, 7, `Cut ${name}`, 18, o);
      boxTap(st, o, w, ht, `Cut ${name}`, () => {
        s.fair = fair;
        draw(true);
        ctx.sfx.tick();
        pets.forEach(e => (fair ? hop : shake)(st, e.firstElementChild!));
        say(fair ? 'Two parts the same size. Each one is a half.' : 'One part is bigger. These are not halves.');
      });
    });
    draw(false);
  },
};

/** Share the strawberries one by one between two plates. */
const shareIt: Topic<{ n: number; k: number }> = {
  name: 'Share', start: () => ({ n: 2 * (2 + Math.floor(Math.random() * 3)), k: 0 }),
  hello: s => `Tap the strawberries. Share ${s.n} fairly.`,
  draw({ st, p, say, ctx }, s) {
    const layer = wall(st, p, '#e3f1da');
    const size = p.tall ? 1.8 : 1.5;
    const plates = p.tall ? [[100, 392], [288, 392]] : [[126, 232], [474, 232]];
    (['Dog', 'Cat'] as const).forEach((name, i) => {
      pet(st, name, plates[i][0], plates[i][1] - 22, p.tall ? 0.5 : 0.48, layer);
      const dish = plate(st, plates[i][0], plates[i][1], p.tall ? 88 : 100);
      layer.append(dish);
    });
    const start = (i: number): [number, number] => [(p.tall ? 89 : 195) + (i % 4) * 70, (p.tall ? 70 : 46) + Math.floor(i / 4) * (p.tall ? 76 : 60)];
    const share = (i: number): [number, number] => [plates[i % 2][0] + (Math.floor(i / 2) - (s.n / 2 - 1) / 2) * (p.tall ? 40 : 45), plates[i % 2][1]];
    const pile = Array.from({ length: s.n }, (_, i) => {
      const o = berry(st, 0, 0);
      st.place(o, ...(i < s.k ? share(i) : start(i)), 0, size);
      layer.append(o);
      return o;
    });
    area(st, layer, p.tall ? 194 : 300, p.tall ? 108 : 76, 290, p.tall ? 150 : 120, 'Share one', () => {
      if (s.k >= s.n) return;
      const i = s.k++;
      ctx.sfx.tick();
      void st.go(pile[i], ...share(i), { ms: 450, s: size });
      say(s.k < s.n ? (i % 2 ? 'One for the cat.' : 'One for the dog.') : `Half of ${s.n} is ${s.n / 2}. Both get the same.`);
    });
  },
};

/** Two halves come together into one whole. */
const joinIt: Topic<{ joined: boolean[] }> = {
  name: 'Join', start: () => ({ joined: [false, false] }), hello: () => 'Tap the pieces to put them together.',
  draw({ st, p, say, ctx }, s) {
    const layer = wall(st, p, '#fdeccd');
    const spots = p.tall ? [[194, 106], [194, 298]] : [[150, 126], [450, 126]];
    const r = p.tall ? 86 : 92, gap = 40;
    const caption = word(st, p.tall ? 194 : 300, p.tall ? 434 : 256, '', 28, layer);
    const count = () => s.joined.filter(Boolean).length;
    const name = () => { caption.textContent = ['', '2 halves = 1 whole', '4 halves = 2 wholes'][count()]; };
    spots.forEach(([x, y], k) => {
      const halves = [1, 0].map((side, j) => {
        const o = halfPizza(st, x + (s.joined[k] ? 0 : (j ? gap : -gap)), y, r, side);
        layer.append(o);
        return o;
      });
      area(st, layer, x, y, 2 * (r + gap), 2 * r, `Put together ${k + 1}`, async () => {
        if (s.joined[k]) return;
        s.joined[k] = true;
        ctx.sfx.tick();
        await Promise.all(halves.map(o => st.go(o, x, y)));
        if (!st.alive()) return;
        st.burst(x, y);
        name();
        say(count() === 1 ? 'Two halves make one whole.' : 'Four halves make two wholes.');
      });
    });
    name();
  },
};

const TOPICS = [cutIt, shareIt, joinIt] as unknown as Topic<object>[];

export const grade1Explore = (el: HTMLElement, ctx: ToyContext): View => playExplore(el, ctx, TOPICS);

/** The Explore page of mode main: one tab for each topic. */
export function playExplore(el: HTMLElement, ctx: ToyContext, topics: Topic<object>[]): View {
  const out = h('p', { class: 'text-center font-display font-bold text-lg', role: 'scene-say' });
  out.setAttribute('aria-live', 'polite');
  const holder = h('div', { class: 'mi-page' });
  let topic = 0;
  let st: Stage2D | undefined;
  const say: Say = text => { out.textContent = text; if (ctx.autoRead) void ctx.speech.speak(spokenize(text)).catch(() => {}); };
  const tabs = topics.map((t, i) => button(t.name, () => { topic = i; ctx.sfx.tick(); show(); },
    'bg-white border-2 border-slate-300 text-slate-700 text-lg min-h-14 !px-2', 'scene-topic'));
  function show() {
    st?.destroy();
    const page = st = createStage();
    holder.replaceChildren(page.root);
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === topic)));
    const t = topics[topic], state = t.start();
    out.textContent = t.hello(state);
    if (ctx.autoRead) void ctx.speech.speak(spokenize(t.hello(state))).catch(() => {});
    let hoho: Hoho;
    fitted(page, p => { t.draw({ st: page, p, say, ctx, pip: () => hoho }, state); hoho = guide(page, p); });
  }
  const tabRow = h('div', { class: 'mi-tabs grid gap-2' }, ...tabs);
  tabRow.style.gridTemplateColumns = `repeat(${topics.length > 3 ? 2 : 3}, minmax(0, 1fr))`;
  const explore = h('div', { class: 'mi-explore flex flex-col gap-2 w-full min-w-0' }, tabRow, holder, out, h('div', { class: 'mi-tools' }));
  const root = h('div', { class: 'mi-root w-full min-w-0 max-w-[640px] mx-auto' }, explore);
  el.append(root);
  show();
  return { destroy: () => { st?.destroy(); root.remove(); } };
}

// ---------- Challenge ----------
/** What the child did is kept outside the drawing, so turning the device keeps it. */
export interface State { chosen: string | null; on: Set<number>; busy: boolean }
export interface Round { st: Stage2D; p: Page; state: State; ctx: ToyContext }
export interface Drawn {
  solve: () => void;
  paint?: (i: number) => void;
  /** Only when the answer is not the chosen card or the number of coloured parts. */
  answer?: () => FractionResponse;
  /** Extra picture once the answer is right. */
  reveal?: () => void;
}

/** The pictures that are the answers. The ring follows the shape: round for pizzas and numbers. */
export function choices(r: Round, q: QuizQuestion, layer: Element, spots: number[][], w: number, ht: number, draw: (o: Piece, option: string) => void): Drawn {
  const all: Piece[] = q.options.map((option, i) => {
    const [x, y, ow = w, oh = ht] = spots[i];
    const o = r.st.g(x, y, layer);
    o.classList.add('fp-card');
    o.dataset.role = 'choice';
    r.st.el('rect', { class: 'mi-ring', x: -ow / 2 - 5, y: -oh / 2 - 5, width: ow + 10, height: oh + 10, rx: ow === oh ? ow : 18 }, o);
    draw(o, option);
    r.st.el('rect', { x: -ow / 2, y: -oh / 2, width: ow, height: oh, fill: 'transparent' }, o);
    o.setAttribute('aria-pressed', String(option === r.state.chosen));
    return tap(o, option, () => {
      if (r.state.busy) return;
      r.state.chosen = option;
      all.forEach((x, j) => x.setAttribute('aria-pressed', String(i === j)));
      r.ctx.sfx.tick();
    }) as Piece;
  });
  return { solve: () => { all[q.options.indexOf(q.target)].dispatchEvent(new Event('click')); } };
}
export const sign = (st: Stage2D, layer: Element, x: number, y: number, t: string, w: number, size: number) => {
  const o = st.g(x, y, layer);
  box(st, -w / 2, -size * 0.8, w, size * 1.6, '#fffdf7', o);
  word(st, 0, size * 0.35, t, size, o);
};

/** Colour the slices of one big pizza. */
export function paintScene(r: Round, num: number, den: number): Drawn {
  const { st, p, state, ctx } = r;
  const layer = wall(st, p, '#fdeccd');
  const { els } = pizza(st, p.tall ? 194 : 240, p.tall ? 264 : 135, p.tall ? 160 : 122, den, Array.from({ length: den }, (_, i) => state.on.has(i)), layer);
  sign(st, layer, p.tall ? 194 : 484, p.tall ? 40 : 135, `${num}/${den}`, 124, 42);
  els.forEach((e, i) => {
    e.dataset.role = 'slice';
    e.classList.add('fp-slice');
    tap(e, `Slice ${i + 1}`, () => {
      if (state.busy) return;
      const on = !state.on.delete(i);
      if (on) state.on.add(i);
      e.paint(on);
      ctx.sfx.tick();
    });
  });
  const paint = (i: number) => { state.on.add(i); els[i].paint(true); };
  return { paint, solve: () => els.forEach((_, i) => i < num && paint(i)) };
}
/** Which pizza is cut in halves. */
export function cutScene(r: Round, q: QuizQuestion): Drawn {
  const { st, p } = r;
  const layer = wall(st, p, '#fdeccd');
  const spots = q.options.map((_, i) => p.tall ? [[99, 130], [289, 130], [99, 320], [289, 320]][i] : [75 + i * 150, 130]);
  const d = p.tall ? 160 : 128;
  return choices(r, q, layer, spots, d, d, (o, option) => { pizza(st, 0, 0, d / 2 - 12, CUTS[option], [], o); });
}
/** What is one part called. */
export function nameScene(r: Round, q: QuizQuestion, parts: number): Drawn {
  const { st, p } = r;
  const layer = wall(st, p, '#e3f1da');
  pizza(st, p.tall ? 194 : 142, p.tall ? 134 : 135, p.tall ? 118 : 108, parts, [true], layer);
  const spots = q.options.map((_, i) => p.tall ? [[99, 326], [289, 326], [99, 412], [289, 412]][i] : [[366, 88], [522, 88], [366, 188], [522, 188]][i]);
  const w = p.tall ? 172 : 138;
  return choices(r, q, layer, spots, w, 68, (o, option) => {
    box(st, -w / 2, -34, w, 68, '#fffdf7', o);
    word(st, 0, 8, option, 24, o);
  });
}
export interface Food { make: (st: Stage2D) => Piece; holder: (st: Stage2D, x: number, y: number, rx: number) => Element; pet: string; name: string; text: string }
const STRAWBERRIES: Food = { make: st => berry(st, 0, 0), holder: plate, pet: 'Dog', name: 'Strawberry', text: 'Feed the dog' };

/** A part of a number: move things one by one to the friend. */
export function feedScene(r: Round, n: number, want: number, food = STRAWBERRIES): Drawn {
  const { st, p, state, ctx } = r;
  const layer = wall(st, p, '#fdeccd');
  const size = p.tall ? 1.7 : 1.5;
  const dish = food.holder(st, p.tall ? 164 : 450, p.tall ? 374 : 226, p.tall ? 150 : 140);
  layer.append(dish);
  pet(st, food.pet, p.tall ? 338 : 516, p.tall ? 332 : 170, p.tall ? 0.45 : 0.55, layer);
  sign(st, layer, p.tall ? 140 : 384, p.tall ? 444 : 40, food.text, 176, 22);
  const start = (i: number): [number, number] => p.tall ? [54 + (i % 5) * 70, 36 + Math.floor(i / 5) * 62] : [34 + (i % 5) * 56, 42 + Math.floor(i / 5) * 60];
  const fed = (i: number): [number, number] => [(p.tall ? 76 : 362) + (i % 5) * 44, (p.tall ? 354 : 210) + Math.floor(i / 5) * 12];
  const things = Array.from({ length: n }, (_, i) => {
    const o = food.make(st);
    st.place(o, ...(state.on.has(i) ? fed(i) : start(i)), 0, size);
    st.el('rect', { x: -17, y: -17, width: 34, height: 34, fill: 'transparent' }, o);
    layer.append(o);
    return tap(o, `${food.name} ${i + 1}`, () => {
      if (state.busy) return;
      const moved = !state.on.delete(i);
      if (moved) state.on.add(i);
      void st.go(o, ...(moved ? fed(i) : start(i)), { ms: 380, s: size });
      ctx.sfx.tick();
    });
  });
  return {
    answer: () => (state.on.size ? String(state.on.size) : null),
    solve: () => things.slice(0, want).forEach(o => o.dispatchEvent(new Event('click'))),
  };
}
/** How many wholes or halves: count the pizzas, tap a number. */
export function howManyScene(r: Round, q: QuizQuestion, k: number, toWhole: boolean): Drawn {
  const { st, p } = r;
  const layer = wall(st, p, '#e3f1da');
  if (toWhole) {
    const per = p.tall ? 4 : 5;
    Array.from({ length: 2 * k }, (_, i) => {
      // The half sits in the middle of its spot: the right half starts left of it.
      const side = i % 2, x = (p.tall ? 56 : 100) + (i % per) * (p.tall ? 92 : 100) + (side ? 1 : -1) * (p.tall ? 20 : 22);
      layer.append(halfPizza(st, x, (p.tall ? 64 : 54) + Math.floor(i / per) * (p.tall ? 104 : 94), p.tall ? 40 : 42, side));
    });
  } else {
    const per = p.tall ? 3 : 6, gap = p.tall ? 128 : Math.min(112, 580 / k);
    Array.from({ length: k }, (_, i) => {
      const line = Math.floor(i / per), inLine = Math.min(per, k - line * per);
      pizza(st, (p.tall ? 194 : 300) + ((i % per) - (inLine - 1) / 2) * gap, p.tall ? 90 + line * 140 : 92, p.tall ? 52 : Math.min(46, gap / 2 - 8), 1, [], layer);
    });
  }
  const spots = q.options.map((_, i) => [p.tall ? 50 + i * 96 : 150 + i * 100, p.tall ? 386 : 230]);
  const d = p.tall ? 80 : 72;
  return choices(r, q, layer, spots, d, d, (o, option) => {
    st.el('circle', { r: d / 2, fill: '#fffdf7', stroke: '#3a2a24', 'stroke-width': 2.5 }, o);
    word(st, 0, 12, option, 34, o);
  });
}

function draw(r: Round, q: FractionQuestion): Drawn {
  if (!isQuiz(q)) return paintScene(r, q.num, q.den);
  const text = q.prompt;
  let m: RegExpMatchArray | null;
  if (text.includes('Which cut did')) return cutScene(r, q);
  if ((m = text.match(/into (\d+) equal parts\. What do we call/))) return nameScene(r, q, Number(m[1]));
  if ((m = text.match(/^What is half of (\d+)\?/))) return feedScene(r, Number(m[1]), Number(q.target));
  if ((m = text.match(/^How many wholes do (\d+) halves make/))) return howManyScene(r, q, Number(m[1]) / 2, true);
  if ((m = text.match(/^How many halves are in (\d+)/))) return howManyScene(r, q, Number(m[1]), false);
  throw new Error(`not a grade 1 question: ${text}`);
}

/** One question's picture. Used by Challenge and by "Show me", which puts its note under it. */
export function grade1Scene(el: HTMLElement, q: FractionQuestion, ctx: ToyContext, note?: HTMLElement, make: (r: Round, q: FractionQuestion) => Drawn = draw) {
  const st = createStage();
  const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root), note ?? null);
  el.append(root);
  const state: State = { chosen: null, on: new Set(), busy: false };
  let page!: Page, drawn!: Drawn, hoho!: ReturnType<typeof guide>;
  fitted(st, p => { page = p; drawn = make({ st, p, state, ctx }, q); hoho = guide(st, p); });
  const answer = (): FractionResponse => (drawn.answer ? drawn.answer() : isQuiz(q) ? state.chosen : state.on.size);
  return {
    st, root, answer,
    game: { solve: () => drawn.solve(), paint: (i: number) => drawn.paint?.(i), reveal: () => drawn.reveal?.() },
    async react(ok: boolean) {
      state.busy = true;
      if (ok) { drawn.reveal?.(); hop(st, st.root, 8); return st.win(page.W / 2, page.H * 0.35, hoho); }
      shake(st, st.root);
      hoho.mood('hmm');
      await st.wait(1200);
      state.busy = false;
    },
    destroy: () => { st.destroy(); root.remove(); },
  };
}

// The scene never says which one is right: the question stands above it.
export function grade1Challenge(el: HTMLElement, q: FractionQuestion, ctx: ToyContext, scene = grade1Scene): ChallengeView<FractionResponse> {
  let view = scene(el, q, ctx);
  let acting: Promise<void> | undefined;
  const has = () => { const a = view.answer(); return a !== null && a !== 0; };
  return {
    // Check calls this: the scene then acts out what the child chose.
    getAnswer: () => {
      const a = view.answer();
      if (has()) acting = view.react(a === q.target);
      return a;
    },
    hasAnswer: has,
    // Mode main: the verdict waits until the scene has reacted.
    settle: () => acting,
    reset: () => { view.destroy(); acting = undefined; view = scene(el, q, ctx); },
    destroy: () => view.destroy(),
  };
}
