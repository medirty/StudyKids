// Grade 1 in mode main: the meadow takes the shape of the screen. Every drawing is made again from
// what the child did, so turning the device keeps it.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { GraphQuestion, GraphView } from '../../../packs/math/graphBuilder';
import { button, h } from '../../../ui/dom';
import { fitted } from '../measureIt/grade1';
import { tap } from '../measureIt/rest';
import { createStage, type Piece, type Stage2D } from '../measureIt/stage';
import { guide, scene } from '../patterns/grade1';
import { BASKETS, THINGS, TINT, block, drop, friendButton, hop, paper, pic, shake, word } from './scenes';
import { PETS, PET_NAMES } from './shared';

type Page = Parameters<Parameters<typeof fitted>[1]>[0];
type Say = (text: string) => void;
type ViewOf<T extends GraphView['type']> = Extract<GraphView, { type: T }>;

const SKY = '#cdeafb', GREEN = '#e3f1da';
/** Where three towers stand, in the layer of `scene` (388 x 460 upright, 600 x 270 wide). */
const towers = (p: Page) => (p.tall
  ? { xs: [74, 194, 314], base: 372, ht: 44, friend: 448, size: 56 }
  : { xs: [160, 300, 440], base: 190, ht: 28, friend: 252, size: 44 });
const shelf = (st: Stage2D, xs: number[], y: number, layer: Element) => paper(st, xs[0] - 50, y + 4, xs[2] - xs[0] + 100, 14, '#d9b48a', layer);

// ---------- Explore ----------
export interface Play { st: Stage2D; p: Page; say: Say; ctx: ToyContext }
export interface Topic<S> { name: string; hello: string; start: () => S; draw: (play: Play, s: S) => void }

/** One friend, one block. */
const tower: Topic<{ n: number[] }> = {
  name: 'Block towers', hello: 'Tap a friend. One friend, one block.', start: () => ({ n: [0, 0, 0] }),
  draw({ st, p, say, ctx }, s) {
    const layer = scene(st, p, GREEN, 392, 208);
    const t = towers(p);
    shelf(st, t.xs, t.base, layer);
    const add = (i: number, j: number) => {
      const b = block(st, t.xs[i], j, TINT[i], layer, t.ht, t.base);
      word(st, 0, -t.ht / 2 + 7, j + 1, 19, b);
      return b;
    };
    s.n.forEach((n, i) => { for (let j = 0; j < n; j++) add(i, j); });
    PETS.slice(0, 3).forEach((pet, i) => {
      const friend = friendButton(st, t.xs[i], t.friend, pet, t.size, `Vote ${PET_NAMES[i]}`, () => {
        if (s.n[i] >= 6) return say('The tower is full. Try another friend.');
        hop(st, friend);
        void drop(st, add(i, s.n[i]++));
        ctx.sfx.tick();
        const hi = Math.max(...s.n), top = PET_NAMES.slice(0, 3).filter((_, j) => s.n[j] === hi);
        say(`${PET_NAMES[i]}: ${s.n[i]}.${top.length === 1 ? ` The ${top[0]} tower is the tallest.` : ''}`);
      }, layer);
    });
    guide(st, p);
  },
};

/** Sort by colour into baskets, then the things are easy to count. */
const baskets: Topic<{ ix: number; inside: number[] }> = {
  name: 'Colour baskets', hello: 'Tap the basket with the same colour.', start: () => ({ ix: 0, inside: [0, 0, 0] }),
  draw({ st, p, say, ctx }, s) {
    const layer = scene(st, p, SKY, 420, 230);
    const xs = p.tall ? [68, 194, 320] : [140, 300, 460];
    const y = p.tall ? 390 : 214, k = p.tall ? 1.25 : 1.3, mid = p.tall ? 194 : 300;
    let busy = false, cur: Piece | null = null;
    const next = () => { cur = s.ix < THINGS.length ? pic(st, mid, p.tall ? 190 : 100, THINGS[s.ix][0], 88, layer) : null; };
    BASKETS.forEach(([colour, fill], i) => {
      const o = st.g(0, 0, layer);
      st.place(o, xs[i], y, 0, k);
      st.el('ellipse', { class: 'mi-ring', rx: 52, ry: 14, cy: 4 }, o);
      st.el('path', { d: 'M-42 -44 H42 L32 0 H-32Z', fill, stroke: '#3a2a24', 'stroke-width': 2.5 }, st.paper(st.el('g', {}, o)));
      const count = word(st, 0, 36, s.inside[i] || '', 26, o);
      st.el('rect', { x: -48, y: -56, width: 96, height: 100, fill: 'transparent' }, o);
      tap(o, `${colour} basket`, async () => {
        if (busy || !cur) return;
        const [, c, name] = THINGS[s.ix];
        if (c !== colour) { shake(st, o); pip.mood('hmm'); ctx.sfx.tick(); return say(`The ${name} is ${c}. Which basket is ${c}?`); }
        busy = true;
        pip.mood('happy');
        ctx.sfx.tick();
        const n = ++s.inside[i];
        s.ix++;
        await st.go(cur, xs[i], y - 30, { s: 0.5 });
        if (!st.alive() || !o.isConnected) return; // the page was drawn again
        busy = false;
        count.textContent = String(n);
        say(`${name}: in the ${colour} basket.`);
        next();
        if (cur) return;
        st.win(p.W / 2, p.H * 0.35, pip);
        say('All sorted! Now they are easy to count.');
      });
    });
    next();
    const pip = guide(st, p);
  },
};

const TOPICS = [tower, baskets] as unknown as Topic<object>[];

/** The explore page of mode main; grade 2 uses it with its own topics. */
export function grade1Explore(el: HTMLElement, ctx: ToyContext, topics: Topic<object>[] = TOPICS): View {
  const out = h('p', { class: 'text-center font-display font-bold text-lg', role: 'scene-say' });
  out.setAttribute('aria-live', 'polite');
  const holder = h('div', { class: 'mi-page' });
  let st: Stage2D | undefined;
  const say: Say = text => { out.textContent = text; if (ctx.autoRead) void ctx.speech.speak(text).catch(() => {}); };
  const tabs = topics.map((t, i) => button(t.name, () => { ctx.sfx.tick(); show(i); },
    'bg-white border-2 border-slate-300 text-slate-700 text-lg min-h-14 !px-2', 'scene-topic'));
  function show(i: number) {
    st?.destroy();
    const page = st = createStage();
    holder.replaceChildren(page.root);
    tabs.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
    const t = topics[i], state = t.start();
    out.textContent = t.hello;
    if (ctx.autoRead) void ctx.speech.speak(t.hello).catch(() => {});
    fitted(page, p => t.draw({ st: page, p, say, ctx }, state));
  }
  const tabRow = h('div', { class: 'mi-tabs grid gap-2' }, ...tabs);
  tabRow.style.gridTemplateColumns = 'repeat(2, minmax(0, 1fr))';
  const explore = h('div', { class: 'mi-explore flex flex-col gap-2 w-full min-w-0' }, tabRow, holder, out, h('div', { class: 'mi-tools' }));
  const root = h('div', { class: 'mi-root w-full min-w-0 max-w-[640px] mx-auto' }, explore);
  el.append(root);
  show(0);
  return { destroy: () => { st?.destroy(); root.remove(); } };
}

// ---------- Challenge ----------
/** What the child did is kept outside the drawing, so turning the device keeps it. */
interface Game { chosen: string | null; mine: number[]; busy: boolean }
interface Round { st: Stage2D; p: Page; q: GraphQuestion; game: Game; ctx: ToyContext }
/** Draws the picture and gives back what it does on Check. */
type Scene = (r: Round) => (ok: boolean) => void;

/** Which tower has the most or the fewest: the tower is the answer. */
const tallestScene: Scene = ({ st, p, q, game, ctx }) => {
  const { counts } = q.view as ViewOf<'towers'>;
  const layer = scene(st, p, GREEN, 392, 208);
  const t = towers(p);
  shelf(st, t.xs, t.base, layer);
  const all: Piece[] = q.options.map((name, i) => {
    const x = t.xs[i], o = st.g(0, 0, layer), top = t.base - 6 * t.ht;
    st.el('ellipse', { class: 'mi-ring', cx: x, cy: t.friend + 6, rx: 46, ry: 13 }, o);
    for (let j = 0; j < counts[i]; j++) block(st, x, j, TINT[i], o, t.ht, t.base);
    st.el('rect', { x: x - 48, y: top, width: 96, height: t.friend + 14 - top, fill: 'transparent' }, o);
    pic(st, x, t.friend, PETS[i], t.size, o);
    o.dataset.role = 'game-pick';
    o.dataset.key = name;
    o.setAttribute('aria-pressed', String(game.chosen === name));
    tap(o, `${name} tower`, () => {
      if (game.busy) return;
      game.chosen = name;
      all.forEach((a, j) => a.setAttribute('aria-pressed', String(i === j)));
      ctx.sfx.tick();
    });
    return o;
  });
  return ok => {
    const e = all[q.options.indexOf(game.chosen!)];
    if (e) (ok ? hop : shake)(st, e);
  };
};

/** Count the friends, then build one tower for each kind. `spots` is where each friend stands. */
function buildScene(spots: number[]): Scene {
  return ({ st, p, q, game, ctx }) => {
    const { counts } = q.view as ViewOf<'party'>;
    const layer = scene(st, p, SKY, 390, 214);
    const t = p.tall
      ? { xs: [74, 194, 314], base: 372, ht: 34, friend: 448, size: 56 }
      : { xs: [290, 400, 510], base: 196, ht: 30, friend: 254, size: 44 };
    // The friends to count: four in a row upright, three in a row beside the towers.
    paper(st, p.tall ? 24 : 10, 6, p.tall ? 340 : 210, p.tall ? 174 : 214, '#fffdf7', layer);
    let s = 0;
    counts.forEach((n, i) => {
      for (let j = 0; j < n; j++) {
        const at = spots[s++];
        const [x, y] = p.tall ? [68 + (at % 4) * 84, 60 + Math.floor(at / 4) * 54] : [48 + (at % 3) * 66, 52 + Math.floor(at / 3) * 52];
        pic(st, x, y, PETS[i], 40, layer);
      }
    });
    shelf(st, t.xs, t.base, layer);
    const cols: Piece[][] = [[], [], []];
    PETS.slice(0, 3).forEach((pet, i) => {
      const x = t.xs[i], o = st.g(0, 0, layer), top = t.base - 5 * t.ht;
      st.el('ellipse', { class: 'mi-ring', cx: x, cy: t.friend - 4, rx: 44, ry: 12 }, o);
      st.el('rect', { x: x - 48, y: top, width: 96, height: t.friend + 14 - top, fill: 'transparent' }, o);
      pic(st, x, t.friend, pet, t.size, o);
      const stack = st.el('g', {}, o);
      const add = (j: number) => { const b = block(st, x, j, TINT[i], stack, t.ht, t.base); cols[i].push(b); return b; };
      for (let j = 0; j < game.mine[i]; j++) add(j);
      o.dataset.role = 'game-add';
      tap(o, `Add block ${PET_NAMES[i]}`, () => {
        if (game.busy) return;
        ctx.sfx.tick();
        if (game.mine[i] >= 5) { cols[i].splice(0).forEach(b => b.remove()); game.mine[i] = 0; return; }
        void drop(st, add(game.mine[i]++));
      });
    });
    return ok => { if (!ok) cols[counts.findIndex((v, i) => v !== game.mine[i])]?.forEach(b => shake(st, b)); };
  };
}

/** One question's picture. Used by Challenge and by "Show me". */
function room(el: HTMLElement, q: GraphQuestion, ctx: ToyContext, game: Game) {
  const st = createStage();
  const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root));
  el.append(root);
  // Shuffled once, so the friends stay where they are when the page is drawn again.
  const spots = Array.from({ length: 12 }, (_, i) => [Math.random(), i]).sort((a, b) => a[0] - b[0]).map(a => a[1]);
  const draw = q.kind === 'build' ? buildScene(spots) : tallestScene;
  let page!: Page, act!: (ok: boolean) => void, hoho!: ReturnType<typeof guide>;
  fitted(st, p => { page = p; act = draw({ st, p, q, game, ctx }); hoho = guide(st, p); });
  return {
    st, root,
    async react(ok: boolean) {
      game.busy = true;
      act(ok);
      if (ok) return st.win(page.W / 2, page.H * 0.35, hoho);
      hoho.mood('hmm');
      await st.wait(1200);
      game.busy = false;
    },
    destroy: () => { st.destroy(); root.remove(); },
  };
}

const fresh = (): Game => ({ chosen: null, mine: [0, 0, 0], busy: false });
const answerOf = (q: GraphQuestion, game: Game): string | null =>
  q.kind !== 'build' ? game.chosen : game.mine.some(Boolean) ? game.mine.join(' ') : null;

// The scene never gives the answer away: a wrong try only gets a gentle shake and a puzzled Hoho.
export function grade1Challenge(el: HTMLElement, q: GraphQuestion, ctx: ToyContext): ChallengeView<string | null> {
  let game = fresh();
  let view = room(el, q, ctx, game);
  let acting: Promise<void> | undefined;
  return {
    // Check calls this: the scene then shows what the child's answer does.
    getAnswer: () => {
      const a = answerOf(q, game);
      if (a !== null) acting = view.react(a === q.target);
      return a;
    },
    hasAnswer: () => answerOf(q, game) !== null,
    // Mode main: the verdict waits until the scene has reacted.
    settle: () => acting,
    reset: () => { view.destroy(); acting = undefined; game = fresh(); view = room(el, q, ctx, game); },
    destroy: () => view.destroy(),
  };
}

/** "Show me": the picture with the right tower picked or built. */
export function grade1Show(el: HTMLElement, q: GraphQuestion, ctx: ToyContext): View {
  const game = fresh();
  if (q.kind === 'build') game.mine = q.target.split(' ').map(Number);
  else game.chosen = q.target;
  const view = room(el, q, ctx, game);
  view.st.root.style.pointerEvents = 'none';
  void view.react(true);
  return { destroy: view.destroy };
}
