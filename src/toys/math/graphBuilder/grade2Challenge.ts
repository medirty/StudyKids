// Grade 2 Challenge in mode main. The pictures in the scene are the buttons, and every drawing is
// made again from what the child did, so turning the device keeps the answer.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { GraphQuestion, GraphView } from '../../../packs/math/graphBuilder';
import { h } from '../../../ui/dom';
import { fitted } from '../measureIt/grade1';
import { tap } from '../measureIt/rest';
import { createStage, type Piece, type Stage2D } from '../measureIt/stage';
import { guide, scene } from '../patterns/grade1';
import { chart, chartAt, house, houseAt, roomAt } from './grade2';
import { hop, paper, pic, shake, word } from './scenes';
import { BOXES, PETS, PET_NAMES, boxName } from './shared';

type Page = Parameters<Parameters<typeof fitted>[1]>[0];
type ViewOf<T extends GraphView['type']> = Extract<GraphView, { type: T }>;
const SKY = '#cdeafb', GREEN = '#e3f1da';

/** What the child did is kept outside the drawing. `on` holds the tapped stickers. */
interface Game { chosen: string | null; on: Set<number>; busy: boolean; won: boolean }
/** `spots` is where each friend stands. */
interface Round { st: Stage2D; p: Page; q: GraphQuestion; game: Game; ctx: ToyContext; spots: number[] }
/** Draws the picture and gives back what it does on Check. */
type Scene = (r: Round) => (ok: boolean) => void;

/** Pictures that are the answers: tap one, then Check. */
function picks(r: Round, made: [string, Piece, string?][]): ReturnType<Scene> {
  const { st, game, ctx } = r;
  made.forEach(([key, o, label]) => {
    o.dataset.role = 'game-pick';
    o.dataset.key = key;
    o.setAttribute('aria-pressed', String(game.chosen === key));
    tap(o, label ?? key, () => {
      if (game.busy) return;
      game.chosen = key;
      made.forEach(([k, e]) => e.setAttribute('aria-pressed', String(k === key)));
      ctx.sfx.tick();
    });
  });
  return ok => {
    const e = made.find(m => m[0] === game.chosen)?.[1];
    if (e) (ok ? hop : shake)(st, e);
  };
}

/** How many more: tap the extra stickers. */
const moreScene: Scene = ({ st, p, q, game, ctx }) => {
  const { counts, a, b } = q.view as ViewOf<'rows'>;
  const layer = scene(st, p, GREEN, 392, 208);
  const at = chartAt(p.tall, p.tall ? [80, 190, 300] : [48, 128, 208], 42);
  const rows = chart(st, counts, at, layer);
  rows[a].stickers.forEach((s, j) => {
    st.el('circle', { class: 'mi-ring', cy: -13, r: 19 }, s);
    st.el('rect', { x: -at.step / 2, y: -46, width: at.step, height: 64, fill: 'transparent' }, s);
    const lift = () => {
      s.setAttribute('aria-pressed', String(game.on.has(j)));
      s.style.translate = game.on.has(j) ? '0 -9px' : '';
    };
    tap(s, `${PET_NAMES[a]} sticker ${j + 1}`, () => {
      if (game.busy) return;
      if (game.on.has(j)) game.on.delete(j); else game.on.add(j);
      lift();
      ctx.sfx.tick();
    });
    lift();
    s.dataset.role = 'game-pick';
  });
  /** Each one gets a partner; the ones without are the answer. */
  const pairs = () => {
    for (let j = 0; j < counts[b]; j++) {
      const x = at.x0 + j * at.step;
      st.el('line', { x1: x, y1: at.ys[a], x2: x, y2: at.ys[b], stroke: '#047857', 'stroke-width': 3, 'stroke-dasharray': '5 4' }, layer).style.pointerEvents = 'none';
    }
  };
  if (game.won) pairs();
  return ok => { if (ok) pairs(); else shake(st, rows[a].o); };
};

/** Which row has the same number: the row is the answer. */
const sameScene: Scene = r => {
  const { st, p, q } = r;
  const { counts } = q.view as ViewOf<'rows'>;
  const layer = scene(st, p, GREEN, 392, 250);
  const at = chartAt(p.tall, p.tall ? [80, 190, 300] : [48, 128, 208], 42);
  const rows = chart(st, counts, at, layer);
  return picks(r, q.options.map(name => {
    const o = rows[PET_NAMES.indexOf(name)].o;
    st.el('rect', { x: at.x, y: at.ys[PET_NAMES.indexOf(name)] - at.h / 2, width: at.w, height: at.h, fill: 'transparent' }, o);
    return [name, o, `${name} row`];
  }));
};

/** How many altogether: tap a number sign. */
const totalScene: Scene = r => {
  const { st, p, q } = r;
  const { counts } = q.view as ViewOf<'rows'>;
  const layer = scene(st, p, GREEN, 312, 200);
  chart(st, counts, chartAt(p.tall, p.tall ? [44, 128, 212] : [36, 100, 164], 42), layer);
  const w = p.tall ? 86 : 96, ht = p.tall ? 92 : 64;
  return picks(r, q.options.map((v, i) => {
    const o = st.g((p.tall ? 194 : 300) + (i - (q.options.length - 1) / 2) * (p.tall ? 96 : 118), p.tall ? 360 : 236, layer);
    st.el('rect', { class: 'mi-ring', x: -w / 2 - 4, y: -ht / 2 - 4, width: w + 8, height: ht + 8, rx: 14 }, o);
    paper(st, -w / 2, -ht / 2, w, ht, '#fffdf7', o);
    word(st, 0, 13, v, 38, o);
    st.el('rect', { x: -w / 2, y: -ht / 2, width: w, height: ht, fill: 'transparent' }, o);
    return [v, o];
  }));
};

/** Count the friends, then tap the table that shows them. */
const tableScene: Scene = r => {
  const { st, p, q, spots } = r;
  const { counts, tables = [] } = q.view as ViewOf<'party'>;
  const layer = scene(st, p, SKY, 420, 244);
  paper(st, p.tall ? 14 : 8, p.tall ? 4 : 10, p.tall ? 360 : 232, p.tall ? 184 : 250, '#fffdf7', layer);
  let s = 0;
  counts.forEach((n, i) => {
    for (let j = 0; j < n; j++) {
      const at = spots[s++];
      const [x, y] = p.tall ? [68 + (at % 4) * 84, 58 + Math.floor(at / 4) * 56] : [58 + (at % 3) * 66, 66 + Math.floor(at / 3) * 58];
      pic(st, x, y, PETS[i], 42, layer);
    }
  });
  const w = p.tall ? 116 : 104, ht = p.tall ? 220 : 236;
  return picks(r, tables.map((key, k) => {
    const o = st.g(p.tall ? 68 + k * 126 : 312 + k * 116, p.tall ? 312 : 135, layer), ns = key.split(' ');
    st.el('rect', { class: 'mi-ring', x: -w / 2 - 4, y: -ht / 2 - 4, width: w + 8, height: ht + 8, rx: 16 }, o);
    paper(st, -w / 2, -ht / 2, w, ht, '#fffdf7', o);
    ns.forEach((v, i) => { pic(st, -24, -48 + i * 68, PETS[i], 40, o); word(st, 26, -58 + i * 68, v, 36, o); });
    st.el('rect', { x: -w / 2, y: -ht / 2, width: w, height: ht, fill: 'transparent' }, o);
    return [key, o, `Table ${ns.join(', ')}`];
  }));
};

/** Where does it go: the room of the house is the answer. */
const sortScene: Scene = r => {
  const { st, p, q, game } = r;
  const { emoji } = q.view as ViewOf<'item'>;
  const layer = scene(st, p, SKY, 420, 230);
  const at = houseAt(p.tall);
  const rooms = new Map<string, Piece>();
  house(st, at, layer, (b, _, o) => {
    st.el('rect', { x: -at.w / 2, y: -at.h / 2, width: at.w, height: at.h, fill: 'transparent' }, o);
    rooms.set(boxName(b), o);
  });
  const item = pic(st, ...at.item, emoji, at.size, layer);
  item.style.pointerEvents = 'none';
  const inRoom = (): [number, number] => {
    const [x, y] = roomAt(at, BOXES.findIndex(b => boxName(b) === q.target));
    return [x, y + 30];
  };
  if (game.won) st.place(item, ...inRoom(), 0, 0.65);
  const act = picks(r, q.options.map(key => [key, rooms.get(key)!]));
  return ok => {
    if (!ok) return void shake(st, item);
    act(ok);
    void st.go(item, ...inRoom(), { s: 0.65 });
  };
};

const SCENES: Partial<Record<GraphQuestion['kind'], Scene>> = {
  more: moreScene, same: sameScene, total: totalScene, table: tableScene, sort: sortScene,
};

/** One question's picture. Used by Challenge and by "Show me". */
function room(el: HTMLElement, q: GraphQuestion, ctx: ToyContext, game: Game) {
  const st = createStage();
  const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root));
  el.append(root);
  // Shuffled once, so the friends stay where they are when the page is drawn again.
  const spots = Array.from({ length: 12 }, (_, i) => [Math.random(), i]).sort((a, b) => a[0] - b[0]).map(a => a[1]);
  let page!: Page, act!: (ok: boolean) => void, hoho!: ReturnType<typeof guide>;
  fitted(st, p => { page = p; act = SCENES[q.kind]!({ st, p, q, game, ctx, spots }); hoho = guide(st, p); });
  return {
    st, root,
    async react(ok: boolean) {
      game.busy = true;
      act(ok);
      if (ok) { game.won = true; return st.win(page.W / 2, page.H * 0.35, hoho); }
      hoho.mood('hmm');
      await st.wait(1200);
      game.busy = false;
    },
    destroy: () => { st.destroy(); root.remove(); },
  };
}

const fresh = (): Game => ({ chosen: null, on: new Set(), busy: false, won: false });
const answerOf = (q: GraphQuestion, game: Game): string | null =>
  q.kind !== 'more' ? game.chosen : game.on.size ? String(game.on.size) : null;

// The scene never gives the answer away: a wrong try only gets a gentle shake and a puzzled Hoho.
export function grade2Challenge(el: HTMLElement, q: GraphQuestion, ctx: ToyContext): ChallengeView<string | null> {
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

/** "Show me": the picture with the right answer picked. */
export function grade2Show(el: HTMLElement, q: GraphQuestion, ctx: ToyContext): View {
  const game = fresh();
  if (q.view.type === 'rows' && q.kind === 'more') {
    const n = q.view.counts[q.view.a];
    for (let j = n - Number(q.target); j < n; j++) game.on.add(j);
  } else game.chosen = q.target;
  const view = room(el, q, ctx, game);
  view.st.root.style.pointerEvents = 'none';
  void view.react(true);
  return { destroy: view.destroy };
}
