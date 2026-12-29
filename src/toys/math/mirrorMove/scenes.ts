// Mirror & Move as pop-up book scenes (approved mockup phase2-mirror-popup.html).
// Grade 1 plays in grade1.ts and grade 2 in grade2.ts (both mode main), grade 3 is in grid.ts.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { MirrorQuestion } from '../../../packs/math/mirrorMove';
import { button, h } from '../../../ui/dom';
import { L } from '../measureIt/art';
import { chooser, sign, tap } from '../measureIt/rest';
import { createStage, type Piece, type Stage2D } from '../measureIt/stage';
import { blotTopic, findGame, halfGame, stickTopic } from './grid';
import { BLUE_SKY, guide, meadow, sad, type Hoho } from './page';
import { SHAPE_NAMES, SOLIDS, inSentence, turnCells, type Cell } from './shared';

const PLAIN = 'bg-white border-2 border-slate-300 text-slate-700 text-lg min-h-14 !px-2';
const INK = '#3a2a24';
const row = (...kids: HTMLElement[]) => h('div', { class: 'grid grid-flow-col auto-cols-fr gap-2' }, ...kids);
const column = (...kids: HTMLElement[]) => h('div', { class: 'flex flex-col gap-2 w-full min-w-0' }, ...kids);
const press = (b: HTMLButtonElement, on: boolean) => { b.setAttribute('aria-pressed', String(on)); return b; };
type Say = (text: string) => void;

// ---------- shapes made of paper blocks ----------
export function cells(st: Stage2D, parent: Element, shape: Cell[], U: number, fill: string) {
  const ht = Math.max(...shape.map(c => c[0])) + 1, w = Math.max(...shape.map(c => c[1])) + 1;
  for (const [r, k] of shape) st.el('rect', { x: (k - w / 2) * U + 1, y: (r - ht / 2) * U + 1, width: U - 2, height: U - 2, rx: 6, fill, stroke: INK, 'stroke-width': 2.5 }, parent);
}
export function block(st: Stage2D, x: number, y: number, shape: Cell[], U = 28, parent: Element = st.svg) {
  const o = st.g(x, y, parent), body = st.paper(st.el('g', {}, o));
  cells(st, body, shape, U, '#4fb3ea');
  return Object.assign(o, {
    async turnTo(next: Cell[], ms = 420) {
      body.replaceChildren();
      cells(st, body, next, U, '#4fb3ea');
      st.play(body, [{ rotate: '-90deg' }, { rotate: '0deg' }], { duration: ms, easing: 'cubic-bezier(.3,1.6,.5,1)' });
      await st.wait(ms);
    },
  });
}
/** A wooden board with a hole the shape of `shape`. */
export function hole(st: Stage2D, x: number, y: number, shape: Cell[], parent: Element = st.svg) {
  const o = st.g(x, y, parent);
  st.el('rect', { x: -70, y: -70, width: 140, height: 140, rx: 16, fill: '#d9a25f', stroke: INK, 'stroke-width': 2.5 }, st.paper(st.el('g', {}, o)));
  cells(st, o, shape, 28, '#6b4426');
}
export const shake = async (st: Stage2D, o: Piece) => {
  const [x, y] = o._p;
  await st.go(o, x + 14, y, { ms: 90 });
  await st.go(o, x - 14, y, { ms: 90 });
  await st.go(o, x, y, { ms: 160 });
};
export const sameShape = (a: Cell[], b: Cell[]) => JSON.stringify(turnCells(a, 0)) === JSON.stringify(turnCells(b, 0));

// ---------- Explore ----------
function turnTopic(st: Stage2D, ctx: ToyContext, say: Say): HTMLElement {
  let name = SHAPE_NAMES[0], turns = 1, busy = false;
  let piece: ReturnType<typeof block>, pip: Hoho;
  const chips = h('div', { class: 'grid grid-cols-4 gap-2' });
  const draw = () => {
    st.svg.querySelectorAll(':scope > :not(defs)').forEach(e => e.remove());
    meadow(st, BLUE_SKY);
    pip = guide(st);
    hole(st, 292, 150, SOLIDS[name]);
    piece = block(st, 130, 140, turnCells(SOLIDS[name], turns));
    st.el('rect', { x: -65, y: -65, width: 130, height: 130, fill: 'transparent' }, piece);
    tap(piece, 'Turn the block', () => { void turn(); });
    chips.replaceChildren(...SHAPE_NAMES.map(n => shapeButton(n, n === name, () => { name = n; turns = 1; busy = false; draw(); ctx.sfx.tick(); })));
    say('Turn the block. Can it fit in the hole?');
  };
  const turn = async () => {
    if (busy) return;
    busy = true;
    const target = piece;
    turns = (turns + 1) % 4;
    ctx.sfx.tick();
    await target.turnTo(turnCells(SOLIDS[name], turns));
    if (!st.alive() || target !== piece) return;
    if (sameShape(turnCells(SOLIDS[name], turns), SOLIDS[name])) {
      await st.go(target, 292, 150, { ms: 700 });
      if (target !== piece) return;
      st.win(292, 130, pip);
      say(`It fits! Turning did not change the ${inSentence(name)}.`);
    } else say(`Still the ${inSentence(name)}, only turned. Turn again.`);
    busy = false;
  };
  draw();
  return column(row(button('🔄 Turn it', () => { void turn(); }, PLAIN, 'turn-it')), chips);
}
function shapeButton(name: string, on: boolean, onTap: () => void) {
  const shape = SOLIDS[name], ht = Math.max(...shape.map(c => c[0])) + 1, w = Math.max(...shape.map(c => c[1])) + 1;
  const b = button('', onTap, PLAIN, `shape-${name}`);
  b.innerHTML = `<svg viewBox="-32 -32 64 64" class="w-full h-11" aria-hidden="true">${shape.map(([r, k]) => `<rect x="${(k - w / 2) * 15}" y="${(r - ht / 2) * 15}" width="14" height="14" rx="3" fill="#4fb3ea" stroke="${INK}" stroke-width="1.5"/>`).join('')}</svg>`;
  b.setAttribute('aria-label', name);
  b.classList.add('mm-chip');
  return press(b, on);
}

export function sceneExplore(stage: number, ctx: ToyContext, speak: Say): { el: HTMLElement; destroy(): void } {
  type Topic = [string, (st: Stage2D, say: Say) => HTMLElement];
  const topics: Topic[] = stage === 1 ? [['Turn it', (st, say) => turnTopic(st, ctx, say)]]
    // Grade 3 plays on the picture itself, so there is nothing below the scene.
    : [['Ink blot', (st, say) => { blotTopic(st, ctx, say); return column(); }], ['Mirror stick', (st, say) => { stickTopic(st, ctx, say); return column(); }]];
  const out = h('p', { class: 'text-center font-display font-bold text-lg min-h-14', role: 'scene-say' });
  out.setAttribute('aria-live', 'polite');
  const holder = h('div'), tools = h('div');
  let st: Stage2D | undefined;
  const tabs = topics.length > 1 ? topics.map(([n], i) => button(n, () => show(i), PLAIN, 'scene-topic')) : [];
  function show(topic: number) {
    st?.destroy();
    const page = st = createStage();
    let ready = false; // the first line is shown, not spoken
    const say = (text: string) => { if (!page.alive()) return; out.textContent = text; if (ready) speak(text); };
    holder.replaceChildren(page.root);
    tools.replaceChildren(topics[topic][1](page, say));
    ready = true;
    tabs.forEach((b, i) => press(b, i === topic));
  }
  show(0);
  const el = column(...(tabs.length ? [row(...tabs)] : []), holder, out, tools);
  return { el, destroy: () => st?.destroy() };
}

// ---------- Challenge ----------
// The scene never gives the answer away: a wrong try only gets a gentle shake or a puzzled Hoho.
interface Game {
  tools: HTMLElement;
  answer(): string | null;
  /** Sets the answer, for "Show me". */
  choose(answer: string): void;
  /** What happens in the scene on Check. Short, so it is seen before the next question. */
  react(ok: boolean): Promise<void>;
}
type Maker = (st: Stage2D, q: MirrorQuestion, ctx: ToyContext) => Game;
const none = () => column();
const clickOn = (e: Element) => e.dispatchEvent(new Event('click'));

/** Two hanging signs or four boxes: the picture is the answer button. */
function picks(st: Stage2D, ctx: ToyContext, keys: string[], make: (key: string, i: number, pick: () => void) => SVGElement) {
  const ch = chooser(ctx);
  const made = new Map(keys.map((key, i) => {
    const e = ch.add(key, pick => make(key, i, pick));
    (e as SVGElement).dataset.role = 'game-pick';
    return [key, e] as const;
  }));
  return { get: ch.get, choose: (key: string) => { const e = made.get(key); if (e) clickOn(e); } };
}

const fitGame: Maker = (st, q, ctx) => {
  const view = q.view as Extract<MirrorQuestion['view'], { type: 'pair' }>;
  meadow(st, BLUE_SKY);
  const pip = guide(st);
  hole(st, 292, 150, view.a);
  const piece = block(st, 130, 140, view.b);
  const signs = picks(st, ctx, q.options, (key, i, pick) => sign(st, 150 + i * 140, 252, key, pick, 100));
  return {
    tools: none(), answer: signs.get, choose: signs.choose,
    async react(ok) {
      if (!ok) { sad(st, pip); await shake(st, piece); return; }
      const turns = [0, 1, 2, 3].find(t => sameShape(turnCells(view.b, t), view.a));
      if (turns === undefined) await shake(st, piece);
      else {
        for (let t = 1; t <= turns && st.alive(); t++) await piece.turnTo(turnCells(view.b, t), 160);
        await st.go(piece, 292, 150, { ms: 350 });
      }
      if (st.alive()) st.win(292, 130, pip);
    },
  };
};

const boxGame: Maker = (st, q, ctx) => {
  const view = q.view as Extract<MirrorQuestion['view'], { type: 'single' }>;
  meadow(st, BLUE_SKY);
  const pip = guide(st, 34, 200);
  const piece = block(st, 200, 78, view.cells, 24);
  const boxes = picks(st, ctx, q.options, (name, i, pick) => {
    const o = st.g(60 + i * 94, 238);
    st.el('rect', { class: 'mi-ring', x: -46, y: -48, width: 92, height: 100, rx: 16 }, o);
    st.el('rect', { x: -40, y: -42, width: 80, height: 88, rx: 12, fill: '#e0bd7a', stroke: INK, 'stroke-width': 2.5 }, st.paper(st.el('g', {}, o)));
    cells(st, st.el('g', {}, o), SOLIDS[name], 17, '#6b4426');
    return tap(o, `${name} box`, pick);
  });
  return {
    tools: none(), answer: boxes.get, choose: boxes.choose,
    async react(ok) {
      if (!ok) { sad(st, pip); await shake(st, piece); return; }
      const x = 60 + q.options.indexOf(q.target) * 94;
      const turns = [0, 1, 2, 3].find(t => sameShape(turnCells(view.cells, t), SOLIDS[q.target])) ?? 0;
      await st.go(piece, x, 140, { ms: 300 });
      for (let t = 1; t <= turns && st.alive(); t++) await piece.turnTo(turnCells(view.cells, t), 140);
      await st.go(piece, x, 238, { ms: 300, s: 0.7 });
      if (st.alive()) st.win(x, 200, pip);
    },
  };
};

// The grade 2 kinds play in grade2Challenge.ts.
const GAMES: Partial<Record<MirrorQuestion['kind'], Maker>> = {
  sameTurned: fitGame, nameTurned: boxGame,
  paintHalf: (st, q, ctx) => ({ tools: none(), ...halfGame(st, q, ctx) }), findLine: (st, q, ctx) => ({ tools: none(), ...findGame(st, q, ctx) }),
};

function build(el: HTMLElement, q: MirrorQuestion, ctx: ToyContext) {
  const st = createStage(), game = GAMES[q.kind]!(st, q, ctx);
  const root = column(st.root, game.tools);
  root.classList.add('max-w-[640px]', 'mx-auto');
  el.append(root);
  return { game, destroy: () => { st.destroy(); root.remove(); } };
}

export function gameChallenge(el: HTMLElement, q: MirrorQuestion, ctx: ToyContext): ChallengeView<string | null> {
  let page = build(el, q, ctx);
  return {
    // Check calls this: the scene then shows what the child's answer does.
    getAnswer: () => {
      const a = page.game.answer();
      if (a !== null) void page.game.react(a === q.target);
      return a;
    },
    hasAnswer: () => page.game.answer() !== null,
    reset: () => { page.destroy(); page = build(el, q, ctx); },
    destroy: () => page.destroy(),
  };
}

export function gameShow(el: HTMLElement, q: MirrorQuestion, ctx: ToyContext): View {
  const page = build(el, q, ctx);
  page.game.choose(q.target);
  void page.game.react(true);
  // Pictures in the scene are buttons too, so the whole page stops listening.
  el.querySelectorAll<HTMLElement>('[data-role="scene"]').forEach(e => { e.style.pointerEvents = 'none'; });
  el.querySelectorAll<HTMLButtonElement>('button').forEach(b => { b.disabled = true; });
  return { destroy: page.destroy };
}
