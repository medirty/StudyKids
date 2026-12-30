// Grade 1 in mode main: the map takes the shape of the screen. Every drawing is made again from what
// the child did, so turning the device keeps it.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { MapItem, MapQuestion } from '../../../packs/math/treasureMap';
import { button, h } from '../../../ui/dom';
import { paper, shake, thing, word } from '../clock/scenes';
import { BLUE_SKY, PALE_GREEN } from '../mirrorMove/page';
import { friend } from '../measureIt/art';
import { fitted } from '../measureIt/grade1';
import { createStage, type Stage2D } from '../measureIt/stage';
import { guide, scene } from '../patterns/grade1';
import { arrow, art, cap, lit, place, relationOf, sheet, spot, stand, treasure, type Sheet } from './scenes';
import { waysFor } from './shared';

type Page = Parameters<Parameters<typeof fitted>[1]>[0];
type Say = (text: string) => void;
type Cell = { r: number; c: number };

const CREAM = '#fdeccd', WHITE = '#fffdf7';

/** The room of a scene; the layer is 388x460 upright and 600x270 wide. */
export const room = (st: Stage2D, p: Page, wall: string) => scene(st, p, wall, 400, 230);
/** The 3x3 map: in the middle, as large as the layer allows. */
const square = (st: Stage2D, p: Page, layer: Element) =>
  p.tall ? sheet(st, 3, 3, 116, 30, false, layer, 194) : sheet(st, 3, 3, 84, 9, false, layer, 300);
/** One row of five. */
const strip = (st: Stage2D, p: Page, layer: Element) =>
  p.tall ? sheet(st, 1, 5, 73, 150, false, layer, 194) : sheet(st, 1, 5, 108, 60, false, layer, 300);

function catAt(st: Stage2D, x: number, y: number, k: number, layer: Element) {
  const o = st.g(x, y, layer);
  o.classList.add('mi-ghost');
  st.el('g', { class: 'mi-bob' }, o).innerHTML = friend('Cat', 'calm', k);
  return o;
}

// ---------- Explore ----------
/** `mood` is Hoho's face; Hoho is drawn after the scene, so call it from a tap. */
export interface Play { st: Stage2D; p: Page; say: Say; ctx: ToyContext; mood(m: 'calm' | 'hmm'): void }
export interface Topic<S> { name: string; hello: string; start: () => S; draw: (play: Play, s: S) => void }

const SPOTS = [[0, 1, 'above the box'], [2, 1, 'below the box'], [1, 0, 'to the left of the box'], [1, 2, 'to the right of the box']] as const;
/** The cat jumps above, below and beside the box. */
const around: Topic<{ at: Cell; used: Set<string> }> = {
  name: 'Above, below', hello: 'Tap a paw print. Watch the cat jump.',
  start: () => ({ at: { r: 2, c: 0 }, used: new Set() }),
  draw({ st, p, say, ctx }, s) {
    const layer = room(st, p, PALE_GREEN), m = square(st, p, layer);
    const [bx, by] = m.xy(1, 1);
    art(st, 'chest', m.cell / 88, st.g(bx, by + m.cell * 0.37, layer));
    const paws = new Map<string, Element>();
    const low = m.cell * 0.39, [sx, sy] = m.xy(s.at.r, s.at.c);
    for (const [r, c, where] of SPOTS) {
      const [x, y] = m.xy(r, c), paw = st.el('g', { opacity: s.used.has(where) ? 0 : 0.55 }, layer);
      for (const [a, b] of [[-9, 6], [9, -6]]) st.el('ellipse', { cx: x + a, cy: y + b, rx: 6, ry: 8, fill: '#8a5a34' }, paw);
      paws.set(where, paw);
    }
    const cat = catAt(st, sx, sy + low, m.cell / 255, layer);
    for (const [r, c, where] of SPOTS) spot(st, m, r, c, where, () => {
      ctx.sfx.tick();
      s.at = { r, c };
      s.used.add(where);
      paws.get(where)!.setAttribute('opacity', '0');
      const [x, y] = m.xy(r, c);
      void st.go(cat, x, y + low, { ms: 600 });
      say(`The cat is ${where}.`);
    }, layer);
  },
};

const PLACES = [[0, 'to the left of the tree'], [2, 'between the tree and the house'], [4, 'to the right of the house']] as const;
/** Between, or at one side. */
const between: Topic<{ at: number | null }> = {
  name: 'Between', hello: 'Tap a circle. Where is the cat now?',
  start: () => ({ at: null }),
  draw({ st, p, say, ctx }, s) {
    const layer = room(st, p, BLUE_SKY), m = strip(st, p, layer), low = m.cell * 0.37;
    for (const t of place([['tree', 0, 1], ['house', 0, 3]])) stand(st, m, t, undefined, undefined, layer);
    for (const [c] of PLACES) {
      const [x, y] = m.xy(0, c);
      st.el('ellipse', { cx: x, cy: y + m.cell * 0.28, rx: m.cell * 0.33, ry: m.cell * 0.13, fill: WHITE, stroke: '#8a5a34', 'stroke-dasharray': '5 5', 'stroke-width': 2.5 }, layer);
    }
    const [mx, my] = m.xy(0, 2);
    const [sx, sy] = s.at === null ? [mx, my + 108] : [m.xy(0, s.at)[0], my + low];
    const cat = catAt(st, sx, sy, m.cell / 212, layer);
    for (const [c, where] of PLACES) spot(st, m, 0, c, where, () => {
      ctx.sfx.tick();
      s.at = c;
      void st.go(cat, m.xy(0, c)[0], my + low, { ms: 600 });
      say(`The cat is ${where}.`);
    }, layer);
  },
};

const MAP = place([['tree', 0, 0], ['cat', 0, 1], ['house', 0, 2], ['fish', 1, 0], ['star', 1, 2], ['boat', 2, 0], ['flower', 2, 1]]);
/** Tap one thing, then another. */
const theMap: Topic<{ first: MapItem | null; line: [MapItem, MapItem] | null }> = {
  name: 'The map', hello: 'Tap one thing, then another.',
  start: () => ({ first: null, line: null }),
  draw({ st, p, say, ctx }, s) {
    const layer = room(st, p, CREAM), m = square(st, p, layer);
    const picks: Element[] = [], lines = st.el('g');
    MAP.forEach((t, i) => picks.push(stand(st, m, t, () => {
      ctx.sfx.tick();
      if (!s.first) { s.first = t; s.line = null; lines.replaceChildren(); lit(picks, picks[i]); say(`You tapped the ${t.name}. Now tap another thing.`); return; }
      const a: MapItem = s.first;
      s.first = null;
      lit(picks, null);
      if (a === t) return say(`That is the ${a.name}. Now tap a different thing.`);
      if (a.r !== t.r && a.c !== t.c) return say(`The ${a.name} and the ${t.name} are not in a line. Try the same row or column.`);
      const mid = MAP.find(k => a.r === t.r ? k.r === a.r && k.c === (a.c + t.c) / 2 : k.c === a.c && k.r === (a.r + t.r) / 2);
      s.line = [t, a];
      arrow(st, m, t, a, lines);
      say(`The ${a.name} is ${relationOf(waysFor(1), a, t).rel} the ${t.name}.${mid && a.r === t.r ? ` The ${mid.name} is between them.` : ''}`);
    }, 'pick-item', layer)));
    if (s.first) lit(picks, picks[MAP.indexOf(s.first)]);
    layer.append(lines);
    if (s.line) arrow(st, m, s.line[0], s.line[1], lines);
  },
};

const TOPICS = [around, between, theMap] as unknown as Topic<object>[];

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
    let hoho: ReturnType<typeof guide> | undefined;
    fitted(page, p => { t.draw({ st: page, p, say, ctx, mood: m => hoho?.mood(m) }, state); hoho = guide(page, p); });
  }
  const tabRow = h('div', { class: 'mi-tabs grid gap-2' }, ...tabs);
  tabRow.style.gridTemplateColumns = `repeat(${topics.length}, minmax(0, 1fr))`;
  const explore = h('div', { class: 'mi-explore flex flex-col gap-2 w-full min-w-0' }, tabRow, holder, out, h('div', { class: 'mi-tools' }));
  const root = h('div', { class: 'mi-root w-full min-w-0 max-w-[640px] mx-auto' }, explore);
  el.append(root);
  show();
  return { destroy: () => { st?.destroy(); root.remove(); } };
}

// ---------- Challenge ----------
/** What the child did is kept outside the drawing, so turning the device keeps it. */
export interface Game { chosen: string | null; cell: Cell | null; move: [number, number]; path: Cell[]; busy: boolean; solved: boolean }
export interface Round { st: Stage2D; p: Page; q: MapQuestion; game: Game; ctx: ToyContext }
/** Draws the picture and gives back what it does on Check: act the answer out, or shake. */
export type Scene = (r: Round) => (ok: boolean) => Promise<void>;

const itemNamed = (q: MapQuestion, name: string) => q.map.items.find(i => i.name === name)!;

/** Tap a thing on the map (beside, between). */
const thingScene: Scene = ({ st, p, q, game, ctx }) => {
  const layer = room(st, p, q.kind === 'between' ? BLUE_SKY : PALE_GREEN);
  const m = q.map.rows === 1 ? strip(st, p, layer) : square(st, p, layer);
  const picks = new Map<string, Element>();
  for (const t of q.map.items) {
    const name = cap(t.name);
    picks.set(name, stand(st, m, t, () => {
      if (game.busy) return;
      game.chosen = name;
      lit(picks.values(), picks.get(name)!);
      ctx.sfx.tick();
    }, 'choice', layer));
  }
  if (game.chosen) lit(picks.values(), picks.get(game.chosen)!);
  const target = q.map.items.find(i => cap(i.name) === q.target)!;
  if (game.solved) treasure(st, m, target, layer);
  return async ok => {
    if (ok) treasure(st, m, target, layer);
    else shake(st, picks.get(game.chosen!)!.firstElementChild!);
  };
};

/** Put the cat on the right side of a thing: tap a square. */
const putScene: Scene = ({ st, p, q, game, ctx }) => {
  const layer = room(st, p, CREAM), m: Sheet = square(st, p, layer);
  for (const i of q.map.items) stand(st, m, i, undefined, undefined, layer);
  const low = m.cell * 0.39, wait: [number, number] = p.tall ? [194, 450] : [90, 180];
  const at = game.cell && m.xy(game.cell.r, game.cell.c);
  const cat = catAt(st, at ? at[0] : wait[0], at ? at[1] + low : wait[1], m.cell / 260, layer);
  for (let r = 0; r < m.rows; r++) for (let c = 0; c < m.cols; c++) {
    if (!q.map.items.some(i => i.r === r && i.c === c)) spot(st, m, r, c, `square ${r + 1}, ${c + 1}`, () => {
      if (game.busy) return;
      game.cell = { r, c };
      const t = itemNamed(q, q.from!);
      const way = waysFor(1).find(k => t.r + k.dr === r && t.c + k.dc === c);
      game.chosen = way ? cap(way.rel) : 'Somewhere else';
      ctx.sfx.tick();
      const [x, y] = m.xy(r, c);
      void st.go(cat, x, y + low, { ms: 500 });
    }, layer);
  }
  layer.append(cat);
  return async ok => {
    if (ok) st.play(cat.firstElementChild!, [{ translate: '0 0' }, { translate: '0 -18px' }, { translate: '0 0' }], { duration: 420 });
    else shake(st, cat.firstElementChild!);
  };
};

const SIGNS = [['Above', 'above'], ['Below', 'below'], ['To the left of', 'left of'], ['To the right of', 'right of']] as const;
/** Finish the sentence: tap a word sign. */
const relationScene: Scene = ({ st, p, q, game, ctx }) => {
  const layer = room(st, p, PALE_GREEN);
  const m = p.tall ? sheet(st, 3, 3, 104, 16, false, layer, 194) : sheet(st, 3, 3, 84, 9, false, layer, 160);
  for (const i of q.map.items) stand(st, m, i, undefined, undefined, layer);
  const from = itemNamed(q, q.from!), to = itemNamed(q, q.to!);
  for (const t of [from, to]) {
    const [cx, cy] = m.xy(t.r, t.c);
    st.loop(st.el('circle', { cx, cy, r: m.cell * 0.46, fill: 'none', stroke: WHITE, 'stroke-width': 4, 'stroke-dasharray': '6 7' }, layer), [{ opacity: 1 }, { opacity: 0.3 }], 700);
  }
  const picks = new Map<string, Element>();
  SIGNS.forEach(([value, label], i) => {
    const x = p.tall ? 106 + (i % 2) * 176 : 392 + (i % 2) * 134;
    const y = (p.tall ? 376 : 100) + Math.floor(i / 2) * (p.tall ? 64 : 72);
    const o = thing(st, x, y, p.tall ? 164 : 122, 52, value, () => {
      if (game.busy) return;
      game.chosen = value;
      lit(picks.values(), picks.get(value)!);
      ctx.sfx.tick();
    }, g => { paper(st, 0, 0, p.tall ? 164 : 122, 52, WHITE, g, 14); word(st, 0, 7, label, 20, g); }, layer);
    o.setAttribute('data-role', 'choice');
    picks.set(value, o);
  });
  if (game.chosen) lit(picks.values(), picks.get(game.chosen)!);
  if (game.solved) arrow(st, m, to, from, layer);
  return async ok => {
    if (ok) arrow(st, m, to, from, layer);
    else shake(st, picks.get(game.chosen!)!);
  };
};

const scene1 = (q: MapQuestion): Scene => q.kind === 'put' ? putScene : q.kind === 'relation' ? relationScene : thingScene;

/** One question's picture. Used by Challenge and by "Show me". */
function board(el: HTMLElement, q: MapQuestion, ctx: ToyContext, game: Game, sceneFor: (q: MapQuestion) => Scene) {
  const st = createStage();
  const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root));
  el.append(root);
  const draw = sceneFor(q);
  let page!: Page, act!: ReturnType<Scene>, hoho!: ReturnType<typeof guide>;
  fitted(st, p => { page = p; act = draw({ st, p, q, game, ctx }); hoho = guide(st, p); });
  return {
    st, root,
    async react(ok: boolean) {
      game.busy = true;
      game.solved = ok;
      if (!ok) hoho.mood('hmm');
      await act(ok);
      await st.wait(500);
      if (!st.alive()) return;
      if (ok) return st.win(page.W / 2, page.H * 0.35, hoho);
      game.busy = false;
    },
    destroy: () => { st.destroy(); root.remove(); },
  };
}

const fresh = (): Game => ({ chosen: null, cell: null, move: [0, 0], path: [], busy: false, solved: false });

// The scene never gives the answer away: a wrong try only gets a gentle shake and a puzzled Hoho.
export function grade1Challenge(el: HTMLElement, q: MapQuestion, ctx: ToyContext, sceneFor = scene1): ChallengeView<string | null> {
  let game = fresh();
  let view = board(el, q, ctx, game, sceneFor);
  let acting: Promise<void> | undefined;
  return {
    // Check calls this: the scene then shows what the child's answer does.
    getAnswer: () => {
      if (game.chosen !== null) acting = view.react(game.chosen === q.target);
      return game.chosen;
    },
    hasAnswer: () => game.chosen !== null,
    // Mode main: the verdict waits until the scene has reacted.
    settle: () => acting,
    reset: () => { view.destroy(); acting = undefined; game = fresh(); view = board(el, q, ctx, game, sceneFor); },
    destroy: () => view.destroy(),
  };
}

/** "Show me": the right answer chosen, and the map acts it out. */
export function grade1Show(el: HTMLElement, q: MapQuestion, ctx: ToyContext, sceneFor = scene1): { box: HTMLElement; view: View } {
  const game = fresh();
  game.chosen = q.target;
  if (q.kind === 'route') game.move = [...q.moves!];
  if (q.kind === 'move' && q.map.compass) { // grade 3 draws the path: across first, then up or down
    const { r, c } = itemNamed(q, q.from!), [dx, dy] = q.moves!;
    for (let i = 1; i <= Math.abs(dx); i++) game.path.push({ r, c: c + i * Math.sign(dx) });
    for (let i = 1; i <= Math.abs(dy); i++) game.path.push({ r: r + i * Math.sign(dy), c: c + dx });
  }
  if (q.kind === 'put') {
    const t = itemNamed(q, q.from!), way = waysFor(1).find(k => cap(k.rel) === q.target)!;
    game.cell = { r: t.r + way.dr, c: t.c + way.dc };
  }
  const view = board(el, q, ctx, game, sceneFor);
  view.st.root.style.pointerEvents = 'none';
  void view.react(true);
  return { box: view.root, view: { destroy: view.destroy } };
}
