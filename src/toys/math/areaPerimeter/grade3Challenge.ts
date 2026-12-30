// Area & Perimeter Challenge in mode main. The pictures in the scene are the buttons, and every drawing is
// made again from what the child did, so turning the device keeps the answer.
import type { ChallengeView, ToyContext } from '../../../core/types';
import type { AreaQuestion } from '../../../packs/math/areaPerimeter';
import { h } from '../../../ui/dom';
import { paper, shake, thing, word } from '../clock/scenes';
import { fitted } from '../measureIt/grade1';
import { createStage, type Stage2D } from '../measureIt/stage';
import { guide, type Page } from '../patterns/grade1';
import { GRASS, appear, fence, garden, grow, room, turtle, walk, type Edge, type Garden } from './grade3';

const WHITE = '#fffdf7', GREEN_SKY = '#e3f1da', BLUE = '#cdeafb', CREAM = '#fdeccd';

/** What the child did is kept outside the drawing. `shown`: the right answer has been acted out. */
interface Game { chosen: string | null; shown: boolean }
interface Round { st: Stage2D; p: Page; q: AreaQuestion; ctx: ToyContext; layer: Element; choice: Choice }
type Choice = (value: string, x: number, y: number, w: number, ht: number, draw: (o: Element) => void) => void;
/** Draws the picture and gives back how it acts the right answer out. */
type Scene = (r: Round) => () => Promise<unknown>;

/** The space for the picture: above the signs, or beside them. */
const spot = (p: Page) => (p.tall ? { x: 194, y: 180, w: 340, ht: 290 } : { x: 398, y: 150, w: 370, ht: 260 });
/** A paper sign for each option: a row under the picture, or a block beside it. */
function signs({ st, p, q, choice }: Round) {
  const two = q.options.length === 2;
  q.options.forEach((v, i) => {
    const [x, y, w] = p.tall
      ? two ? [100 + i * 188, 392, 160] : [50 + i * 96, 392, 82]
      : two ? [94, 50 + i * 88, 172] : [48 + (i % 2) * 92, 48 + Math.floor(i / 2) * 84, 82];
    choice(v, x, y, w + 6, 78, o => {
      const face = st.el('g', { class: 'mi-bob' }, o);
      paper(st, 0, 0, w, 70, WHITE, face);
      word(st, 0, 9, v, two || v.length < 4 ? 28 : 22, face);
    });
  });
}

const wordScene: Scene = r => {
  const { st, p, q, ctx, layer } = r, area = st.el('g', {}, layer), at = spot(p);
  const gd = garden(st, at.x, at.y, 4, 3, 72, area);
  // The picture shows what the words in the question talk about.
  if (q.target === 'Area') grow(st, gd, area, { num: false, step: 90 }); else void walk(st, ctx, gd, area, { count: false, ms: 220 });
  signs(r);
  return async () => {};
};
/** The garden of an area or perimeter question, as large as its space. */
function plot({ st, p, q }: Round, area: Element) {
  const g = q.grid!, at = spot(p);
  return garden(st, at.x, at.y, g.cols, g.rows, Math.min(70, at.w / g.cols, at.ht / g.rows), area, GRASS, g.cells);
}
const areaScene: Scene = r => {
  const { st, layer } = r, area = st.el('g', {}, layer), gd = plot(r, area);
  signs(r);
  return () => { grow(st, gd, area); return st.wait(gd.cells.length * 160 + 300); };
};
const perimScene: Scene = r => {
  const { st, ctx, layer } = r, area = st.el('g', {}, layer), gd = plot(r, area);
  const waiting = turtle(st, gd.ox, gd.oy, area);
  signs(r);
  return () => { waiting.remove(); return walk(st, ctx, gd, area, { ms: 220 }); };
};
/** A plot with its side lengths written on it. */
const sidesScene: Scene = r => {
  const { st, p, q, layer } = r, area = st.el('g', {}, layer), [l, w] = q.sides!;
  const [cx, cy] = p.tall ? [170, 192] : [378, 165];
  const u = Math.min(30, 240 / Math.max(l, w)), across = l * u, down = w * u, ox = cx - across / 2, oy = cy - down / 2;
  paper(st, cx, cy, across, down, GRASS, area, 6);
  const label = (x: number, y: number, n: number) => { paper(st, x, y - 2, 88, 40, WHITE, area); word(st, x, y + 6, `${n} cm`, 22, area); };
  label(cx, oy - 24, l);
  label(ox + across + 50, cy, w);
  signs(r);
  return () => {
    const list: Edge[] = [[0, 0, across, 0], [across, 0, across, down], [across, down, 0, down], [0, down, 0, 0]];
    list.forEach((e, i) => appear(st, fence(st, ox, oy, 1, e, area), i * 350));
    return st.wait(1700);
  };
};
/** Four gardens; the option "3 by 4" is 3 squares across and 4 down. */
const whichScene: Scene = ({ st, p, q, ctx, choice }) => {
  const plots = new Map<string, { o: Element; gd: Garden }>();
  q.options.forEach((v, i) => {
    const [w, ht] = v.split(' by ').map(Number), col = i % 2, row = Math.floor(i / 2);
    const [x, y, bw, bh] = p.tall ? [100 + col * 188, 100 + row * 200, 180, 190] : [224 + col * 244, 72 + row * 144, 236, 136];
    choice(v, x, y, bw, bh, o => { plots.set(v, { o, gd: garden(st, 0, 0, w, ht, Math.min(32, (bw - 16) / w, (bh - 16) / ht), o, GRASS) }); });
  });
  return () => {
    const { o, gd } = plots.get(q.target)!;
    if (q.kind !== 'whichArea') return walk(st, ctx, gd, o, { ms: 200, count: false });
    grow(st, gd, o, { step: 90 });
    return st.wait(gd.cells.length * 90 + 300);
  };
};

const SCENES: Record<AreaQuestion['kind'], [string, Scene]> = {
  word: [CREAM, wordScene],
  areaGrid: [BLUE, areaScene],
  perimGrid: [GREEN_SKY, perimScene],
  perimSides: [CREAM, sidesScene],
  whichArea: [BLUE, whichScene],
  whichPerim: [GREEN_SKY, whichScene],
};

/** One question's picture. Used by Challenge and by "Show me". */
function view(el: HTMLElement, q: AreaQuestion, ctx: ToyContext, game: Game) {
  const st = createStage();
  const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root));
  el.append(root);
  const picks = new Map<string, Element>();
  const light = (v: string | null) => picks.forEach((e, key) => e.setAttribute('aria-pressed', String(key === v)));
  let page!: Page, act!: () => Promise<unknown>, hoho!: ReturnType<typeof guide>, layer!: Element;
  fitted(st, p => {
    page = p;
    picks.clear();
    const [sky, make] = SCENES[q.kind];
    layer = room(st, p, sky);
    const choice: Choice = (value, x, y, w, ht, draw) => {
      const o = thing(st, x, y, w, ht, value, () => { game.chosen = value; light(value); ctx.sfx.tick(); }, draw, layer);
      o.classList.replace('sh-pick', 'tm-pick');
      o.setAttribute('data-role', 'choice');
      picks.set(value, o);
    };
    act = make({ st, p, q, ctx, layer, choice });
    hoho = guide(st, p);
    light(game.shown ? q.target : game.chosen);
    if (game.shown) void act(); // the page was drawn again: show the answer again
  });
  return {
    st, root,
    light,
    /** Acts the right answer out in the picture, then Hoho is happy. */
    show() {
      game.shown = true;
      light(q.target);
      return act().then(() => { if (st.alive()) st.win(page.W / 2, page.H * 0.35, hoho); });
    },
    wrong() { hoho.mood('hmm'); shake(st, layer); },
    destroy: () => { st.destroy(); root.remove(); },
  };
}

// The scene never gives the answer away: nothing moves to the answer before Check.
export function grade3Challenge(el: HTMLElement, q: AreaQuestion, ctx: ToyContext): ChallengeView<string | null> {
  const game: Game = { chosen: null, shown: false };
  const v = view(el, q, ctx, game);
  let done: Promise<void> | undefined;
  return {
    // Check calls this: the page acts a right answer out, then Hoho reacts.
    getAnswer: () => {
      const a = game.chosen;
      if (a === q.target) done = v.show();
      else if (a !== null) { done = undefined; v.wrong(); }
      return a;
    },
    settle: () => done,
    hasAnswer: () => game.chosen !== null,
    reset: () => { game.chosen = null; v.light(null); },
    destroy: v.destroy,
  };
}

/** "Show me": the page fills in the right answer. */
export function grade3Show(el: HTMLElement, q: AreaQuestion, ctx: ToyContext) {
  const v = view(el, q, ctx, { chosen: q.target, shown: false });
  v.st.root.style.pointerEvents = 'none';
  void v.show();
  return { box: v.root, view: { destroy: v.destroy } };
}
