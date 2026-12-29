// Grade 1 in mode main: the room takes the shape of the screen. Every drawing is made again from
// what the child did, so turning the device keeps it.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { MirrorQuestion } from '../../../packs/math/mirrorMove';
import { h } from '../../../ui/dom';
import { fitted } from '../measureIt/grade1';
import { sign, tap } from '../measureIt/rest';
import { createStage, type Piece, type Stage2D } from '../measureIt/stage';
import { guide, scene } from '../patterns/grade1';
import { block, cells, hole, sameShape, shake } from './scenes';
import { SHAPE_NAMES, SOLIDS, inSentence, turnCells } from './shared';

type Page = Parameters<Parameters<typeof fitted>[1]>[0];
type Say = (text: string) => void;
type ViewOf<T extends MirrorQuestion['view']['type']> = Extract<MirrorQuestion['view'], { type: T }>;

const SKY = '#cdeafb', GREEN = '#e3f1da', INK = '#3a2a24';
/** A see-through square over a small block, so a finger finds it. */
const hitArea = (st: Stage2D, o: Element) => st.el('rect', { x: -65, y: -65, width: 130, height: 130, fill: 'transparent' }, o);

// ---------- Explore: turn a block until it drops into its hole ----------
interface Turned { name: string; turns: number; fitted: boolean; busy: boolean }

function turnScene(st: Stage2D, p: Page, s: Turned, say: Say, ctx: ToyContext, redraw: () => void) {
  const layer = scene(st, p, SKY, 340, 160);
  const spot = p.tall ? { start: [194, 232], hole: [194, 80] } : { start: [190, 84], hole: [420, 84] };
  hole(st, spot.hole[0], spot.hole[1], SOLIDS[s.name], layer);
  const [x, y] = s.fitted ? spot.hole : spot.start;
  const piece = block(st, x, y, turnCells(SOLIDS[s.name], s.turns), 28, layer);
  hitArea(st, piece);
  piece.dataset.role = 'turn-it';
  SHAPE_NAMES.forEach((name, i) => {
    const o = st.g(p.tall ? 52 + i * 95 : 165 + i * 100, p.tall ? 390 : 214, layer);
    o.classList.add('ms-card');
    o.dataset.role = `shape-${name}`;
    st.el('rect', { class: 'mi-ring', x: -44, y: -40, width: 88, height: 80, rx: 16 }, o);
    cells(st, st.el('g', { class: 'mi-bob' }, o), SOLIDS[name], 15, '#4fb3ea');
    st.el('rect', { x: -44, y: -40, width: 88, height: 80, fill: 'transparent' }, o);
    o.setAttribute('aria-pressed', String(name === s.name));
    tap(o, name, () => {
      Object.assign(s, { name, turns: 1, fitted: false, busy: false });
      ctx.sfx.tick();
      redraw();
      say('Turn the block. Can it fit in the hole?');
    });
  });
  const pip = guide(st, p);
  tap(piece, 'Turn the block', async () => {
    if (s.busy) return;
    s.busy = true;
    if (s.fitted) { s.fitted = false; st.place(piece, spot.start[0], spot.start[1]); }
    s.turns = (s.turns + 1) % 4;
    ctx.sfx.tick();
    const { name, turns } = s;
    await piece.turnTo(turnCells(SOLIDS[name], turns));
    // Drawn again while turning (another shape, or the device turned): that drawing is already right.
    if (!st.alive() || !piece.isConnected) { s.busy = false; return; }
    if (sameShape(turnCells(SOLIDS[name], turns), SOLIDS[name])) {
      s.fitted = true;
      await st.go(piece, spot.hole[0], spot.hole[1], { ms: 700 });
      s.busy = false;
      if (!st.alive() || !piece.isConnected) return;
      st.win(p.W / 2, p.H * 0.3, pip);
      say(`It fits! Turning did not change the ${inSentence(name)}.`);
    } else { s.busy = false; say(`Still the ${inSentence(name)}, only turned. Turn again.`); }
  });
}

export function grade1Explore(el: HTMLElement, ctx: ToyContext): View {
  const out = h('p', { class: 'text-center font-display font-bold text-lg', role: 'scene-say', text: 'Tap the block to turn it.' });
  out.setAttribute('aria-live', 'polite');
  const say: Say = text => { out.textContent = text; if (ctx.autoRead) void ctx.speech.speak(text).catch(() => {}); };
  const st = createStage();
  const state: Turned = { name: SHAPE_NAMES[0], turns: 1, fitted: false, busy: false };
  const explore = h('div', { class: 'mi-explore flex flex-col gap-2 w-full min-w-0' }, h('div', { class: 'mi-page' }, st.root), out, h('div', { class: 'mi-tools' }));
  const root = h('div', { class: 'mi-root w-full min-w-0 max-w-[640px] mx-auto' }, explore);
  el.append(root);
  const redraw: () => void = fitted(st, p => turnScene(st, p, state, say, ctx, () => redraw()));
  return { destroy: () => { st.destroy(); root.remove(); } };
}

// ---------- Challenge ----------
/** What the child did is kept outside the drawing, so turning the device keeps it. */
export interface Game { chosen: string | null; busy: boolean; solved: boolean }
export interface Round { st: Stage2D; p: Page; q: MirrorQuestion; game: Game; ctx: ToyContext }
/** Draws the picture and gives back what it does on Check. */
export type Scene = (r: Round) => (ok: boolean, pip: ReturnType<typeof guide>) => Promise<void>;

/** The picture is the answer: ring the tapped one. */
export function picker({ game, ctx }: Round) {
  const all: SVGElement[] = [];
  return (e: SVGElement, key: string, label: string) => {
    all.push(e);
    e.dataset.role = 'game-pick';
    e.setAttribute('aria-pressed', String(game.chosen === key));
    tap(e, label, () => {
      if (game.busy) return;
      game.chosen = key;
      all.forEach(x => x.setAttribute('aria-pressed', String(x === e)));
      ctx.sfx.tick();
    });
  };
}

/** Does the block fit the hole when it is turned? */
const fitScene: Scene = r => {
  const { st, p, q, game } = r;
  const view = q.view as ViewOf<'pair'>;
  const layer = scene(st, p, SKY, 340, 160);
  const spot = p.tall ? { start: [194, 250], hole: [194, 86] } : { start: [190, 84], hole: [420, 84] };
  hole(st, spot.hole[0], spot.hole[1], view.a, layer);
  const turns = [0, 1, 2, 3].find(t => sameShape(turnCells(view.b, t), view.a));
  const home = game.solved && turns !== undefined;
  const [x, y] = home ? spot.hole : spot.start;
  const piece = block(st, x, y, home ? turnCells(view.b, turns) : view.b, 28, layer);
  const pick = picker(r);
  q.options.forEach((key, i) => {
    const o = sign(st, (p.tall ? 118 : 230) + i * (p.tall ? 152 : 150), p.tall ? 396 : 214, key, () => {}, 116) as Piece;
    layer.append(o);
    pick(o, key, key);
  });
  return async ok => {
    if (!ok) return void (await shake(st, piece));
    if (turns === undefined) return void (await shake(st, piece));
    for (let t = 1; t <= turns && st.alive(); t++) await piece.turnTo(turnCells(view.b, t), 160);
    await st.go(piece, spot.hole[0], spot.hole[1], { ms: 350 });
  };
};

/** Where does this block belong? The box is the answer. */
const boxScene: Scene = r => {
  const { st, p, q, game } = r;
  const view = q.view as ViewOf<'single'>;
  const layer = scene(st, p, SKY, 420, 160);
  const spots = q.options.map((_, i) => (p.tall ? [118 + (i % 2) * 152, 232 + Math.floor(i / 2) * 122] : [135 + i * 110, 204]));
  const top = p.tall ? [194, 80] : [300, 66];
  const pick = picker(r);
  q.options.forEach((name, i) => {
    const o = st.g(spots[i][0], spots[i][1], layer);
    st.el('rect', { class: 'mi-ring', x: -48, y: -52, width: 96, height: 108, rx: 16 }, o);
    st.el('rect', { x: -42, y: -46, width: 84, height: 96, rx: 12, fill: '#e0bd7a', stroke: INK, 'stroke-width': 2.5 }, st.paper(st.el('g', {}, o)));
    cells(st, st.el('g', {}, o), SOLIDS[name], 18, '#6b4426');
    pick(o, name, `${name} box`);
  });
  const at = q.options.indexOf(q.target);
  const turns = [0, 1, 2, 3].find(t => sameShape(turnCells(view.cells, t), SOLIDS[q.target])) ?? 0;
  const piece = game.solved
    ? block(st, spots[at][0], spots[at][1], turnCells(view.cells, turns), 17, layer)
    : block(st, top[0], top[1], view.cells, 26, layer);
  return async ok => {
    if (!ok) return void (await shake(st, piece));
    const [x, y] = spots[at];
    await st.go(piece, x, y - 95, { ms: 300 });
    for (let t = 1; t <= turns && st.alive(); t++) await piece.turnTo(turnCells(view.cells, t), 140);
    await st.go(piece, x, y, { ms: 300, s: 0.7 });
  };
};

/** One question's picture. Used by Challenge and by "Show me". */
function room(el: HTMLElement, q: MirrorQuestion, ctx: ToyContext, game: Game, scenes?: Scene) {
  const st = createStage();
  const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root));
  el.append(root);
  const draw = scenes ?? (q.kind === 'sameTurned' ? fitScene : boxScene);
  let page!: Page, act!: ReturnType<Scene>, hoho!: ReturnType<typeof guide>;
  fitted(st, p => { page = p; act = draw({ st, p, q, game, ctx }); hoho = guide(st, p); });
  return {
    st, root,
    async react(ok: boolean) {
      game.busy = true;
      game.solved = ok;
      if (!ok) hoho.mood('hmm');
      await act(ok, hoho);
      if (!st.alive()) return;
      if (ok) return st.win(page.W / 2, page.H * 0.35, hoho);
      await st.wait(600);
      game.busy = false;
    },
    destroy: () => { st.destroy(); root.remove(); },
  };
}

const fresh = (): Game => ({ chosen: null, busy: false, solved: false });

// The scene never gives the answer away: a wrong try only gets a gentle shake and a puzzled Hoho.
export function grade1Challenge(el: HTMLElement, q: MirrorQuestion, ctx: ToyContext, scenes?: Scene): ChallengeView<string | null> {
  let game = fresh();
  let view = room(el, q, ctx, game, scenes);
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
    reset: () => { view.destroy(); acting = undefined; game = fresh(); view = room(el, q, ctx, game, scenes); },
    destroy: () => view.destroy(),
  };
}

/** "Show me": the right answer ringed, and the block where it belongs. */
export function grade1Show(el: HTMLElement, q: MirrorQuestion, ctx: ToyContext, scenes?: Scene): View {
  const game = fresh();
  game.chosen = q.target;
  const view = room(el, q, ctx, game, scenes);
  view.st.root.querySelectorAll<HTMLElement>('[data-role="scene"]').forEach(e => { e.style.pointerEvents = 'none'; });
  view.st.root.style.pointerEvents = 'none';
  void view.react(true);
  return { destroy: view.destroy };
}
