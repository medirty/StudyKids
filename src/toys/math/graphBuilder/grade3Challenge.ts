// Grade 3 Challenge in mode main. The pictures in the scene are the buttons, and every drawing is
// made again from what the child did, so turning the device keeps the answer.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { GraphQuestion, GraphView } from '../../../packs/math/graphBuilder';
import { h } from '../../../ui/dom';
import { fitted } from '../measureIt/grade1';
import { tap } from '../measureIt/rest';
import { createStage, type Piece, type Stage2D } from '../measureIt/stage';
import { guide, scene } from '../patterns/grade1';
import { cellAt, hoops, kid, likesAt, skyline, sticks } from './grade3';
import { hop, paper, pic, shake, word } from './scenes';
import { LIKES, PETS, PET_NAMES, ZONES, type Zone } from './shared';

type Page = Parameters<Parameters<typeof fitted>[1]>[0];
type ViewOf<T extends GraphView['type']> = Extract<GraphView, { type: T }>;
const SKY = '#cdeafb', GREEN = '#e3f1da';

/** What the child did is kept outside the drawing. `on` holds the tapped children, `mine` the sticks. */
interface Game { chosen: string | null; on: Set<number>; mine: number[]; busy: boolean }
interface Round { st: Stage2D; p: Page; q: GraphQuestion; game: Game; ctx: ToyContext }
/** Draws the picture and gives back what it does on Check. */
type Scene = (r: Round) => (ok: boolean) => void;

/** Read the bar chart, then tap a number sign. */
const skyScene: Scene = ({ st, p, q, game, ctx }) => {
  const { counts } = q.view as ViewOf<'sky'>;
  const layer = scene(st, p, GREEN, 372, 252);
  skyline(st, counts, p.tall ? { x0: 80, step: 86, base: 310, unit: 27 } : { x0: 90, step: 100, base: 214, unit: 20 }, layer);
  const n = q.options.length, r = p.tall ? 34 : 28;
  const signs: Piece[] = q.options.map((v, i) => {
    const o = st.g(p.tall ? 194 + (i - (n - 1) / 2) * 92 : 540, p.tall ? 418 : 135 + (i - (n - 1) / 2) * 68, layer);
    st.el('circle', { class: 'mi-ring', r: r + 6 }, o);
    const b = st.paper(st.el('g', {}, o));
    st.el('circle', { r, fill: '#fffdf7', stroke: '#3a2a24', 'stroke-width': 2.5 }, b);
    word(st, 0, 10, v, 30, b);
    st.el('circle', { r: r + 4, fill: 'transparent' }, o);
    o.dataset.role = 'game-pick';
    o.dataset.key = v;
    o.setAttribute('aria-pressed', String(game.chosen === v));
    tap(o, v, () => {
      if (game.busy) return;
      game.chosen = v;
      signs.forEach((e, j) => e.setAttribute('aria-pressed', String(i === j)));
      ctx.sfx.tick();
    });
    return o;
  });
  return ok => {
    const e = signs[q.options.indexOf(game.chosen!)];
    if (e) (ok ? hop : shake)(st, e);
  };
};

/** Tap the children the question asks about. */
const whoScene: Scene = ({ st, p, q, game, ctx }) => {
  const { counts, table } = q.view as ViewOf<'who'>;
  const layer = scene(st, p, SKY, 390, 232);
  const at = likesAt(p.tall);
  hoops(st, at, table, layer);
  const spot = (z: Zone, i: number): [number, number] => {
    if (table) { const [x, y] = cellAt(at, z); return [x + at.cell[i][0], y + at.cell[i][1]]; }
    if (z === 'neither') return [at.out[i][0], at.out[i][1]];
    return [at.xs[z === 'onlyA' ? 0 : z === 'both' ? 1 : 2], at.ys[i]];
  };
  const kids: Piece[] = [];
  ZONES.forEach((z, k) => {
    for (let i = 0; i < counts[k]; i++) {
      const n = kids.length, o = kid(st, ...spot(z, i), at.kid, LIKES[z], layer);
      kids.push(o);
      tap(o, `Child ${n + 1} likes ${LIKES[z]}`, () => {
        if (game.busy) return;
        if (game.on.has(n)) game.on.delete(n); else game.on.add(n);
        o.setAttribute('aria-pressed', String(game.on.has(n)));
        ctx.sfx.tick();
      });
      o.setAttribute('aria-pressed', String(game.on.has(n)));
      o.dataset.role = 'game-pick';
      o.dataset.zone = z;
    }
  });
  return ok => { if (ok) kids.filter((_, n) => game.on.has(n)).forEach(o => hop(st, o)); };
};

/** Make the tally chart from the votes: tap a row for each vote. */
const tallyScene: Scene = ({ st, p, q, game, ctx }) => {
  const { counts } = q.view as ViewOf<'votes'>;
  const layer = scene(st, p, SKY, 420, 262);
  if (p.tall) {
    paper(st, 6, 4, 376, 104, '#fffdf7', layer);
    word(st, 194, 30, 'Votes', 20, layer);
    counts.forEach((v, i) => { pic(st, 52 + i * 124, 88, PETS[i], 40, layer); word(st, 104 + i * 124, 86, v, 38, layer); });
  } else {
    paper(st, 4, 8, 136, 254, '#fffdf7', layer);
    word(st, 72, 36, 'Votes', 20, layer);
    counts.forEach((v, i) => { pic(st, 42, 96 + i * 68, PETS[i], 40, layer); word(st, 102, 94 + i * 68, v, 38, layer); });
  }
  const x = p.tall ? 6 : 150, w = p.tall ? 376 : 446, ht = p.tall ? 90 : 80;
  const groups: Piece[] = [];
  [0, 1, 2].forEach(i => {
    const o = st.g(0, 0, layer), y = p.tall ? 164 + i * 100 : 48 + i * 87;
    st.el('rect', { class: 'mi-ring', x: x - 4, y: y - ht / 2 - 4, width: w + 8, height: ht + 8, rx: 14 }, o);
    paper(st, x, y - ht / 2, w, ht, '#fffdf7', o);
    pic(st, x + 42, y + 18, PETS[i], 46, o);
    const marks = st.el('g', {}, o);
    const draw = () => { marks.replaceChildren(); groups[i] = sticks(st, x + 110, y, game.mine[i], 2, marks); };
    draw();
    st.el('rect', { x, y: y - ht / 2, width: w, height: ht, fill: 'transparent' }, o);
    tap(o, `Add stick for ${PET_NAMES[i]}`, () => {
      if (game.busy) return;
      game.mine[i] = game.mine[i] >= 10 ? 0 : game.mine[i] + 1;
      draw();
      ctx.sfx.tick();
    });
    o.dataset.role = 'game-add';
  });
  return ok => {
    const bad = groups[counts.findIndex((v, i) => v !== game.mine[i])];
    if (!ok && bad) shake(st, bad);
  };
};

const SCENES: Partial<Record<GraphQuestion['kind'], Scene>> = { sky: skyScene, who: whoScene, tally: tallyScene };

/** One question's picture. Used by Challenge and by "Show me". */
function room(el: HTMLElement, q: GraphQuestion, ctx: ToyContext, game: Game) {
  const st = createStage();
  const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root));
  el.append(root);
  let page!: Page, act!: (ok: boolean) => void, hoho!: ReturnType<typeof guide>;
  fitted(st, p => { page = p; act = SCENES[q.kind]!({ st, p, q, game, ctx }); hoho = guide(st, p); });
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

const fresh = (): Game => ({ chosen: null, on: new Set(), mine: [0, 0, 0], busy: false });
/** For "who": how many tapped children stand in each part. */
function answerOf(q: GraphQuestion, game: Game): string | null {
  if (q.view.type === 'who') {
    if (!game.on.size) return null;
    const zoneOf = q.view.counts.flatMap((n, k) => Array<number>(n).fill(k));
    return ZONES.map((_, k) => [...game.on].filter(i => zoneOf[i] === k).length).join(' ');
  }
  if (q.kind === 'tally') return game.mine.some(Boolean) ? game.mine.join(' ') : null;
  return game.chosen;
}

// The scene never gives the answer away: a wrong try only gets a gentle shake and a puzzled Hoho.
export function grade3Challenge(el: HTMLElement, q: GraphQuestion, ctx: ToyContext): ChallengeView<string | null> {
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

/** "Show me": the picture with the right answer given. */
export function grade3Show(el: HTMLElement, q: GraphQuestion, ctx: ToyContext): View {
  const game = fresh();
  if (q.view.type === 'who') {
    const want = q.target.split(' ').map(Number);
    let first = 0;
    q.view.counts.forEach((n, k) => {
      for (let i = 0; i < want[k]; i++) game.on.add(first + i);
      first += n;
    });
  } else if (q.kind === 'tally') game.mine = q.target.split(' ').map(Number);
  else game.chosen = q.target;
  const view = room(el, q, ctx, game);
  view.st.root.style.pointerEvents = 'none';
  void view.react(true);
  return { destroy: view.destroy };
}
