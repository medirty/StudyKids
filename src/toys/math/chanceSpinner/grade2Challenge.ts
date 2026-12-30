// Grade 2 Challenge in mode main. The pictures in the scene are the buttons, and every drawing is
// made again from what the child did, so turning the device keeps the answer.
// The scene never gives the answer away: a wrong try only gets a gentle shake and a puzzled Hoho.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { ChanceKind, ChanceQuestion, ChanceView } from '../../../packs/math/chanceSpinner';
import { h } from '../../../ui/dom';
import { fitted, type Page } from '../measureIt/grade1';
import { tap } from '../measureIt/rest';
import { createStage, type Piece, type Stage2D } from '../measureIt/stage';
import { BLUE_SKY, PALE_GREEN, sad } from '../mirrorMove/page';
import { field, guide, sheet } from './grade2';
import { INK, ball, cut, hop, jar, mark, shake, wheel, word } from './scenes';
import { COLOUR_HEX, SPIN_COLOURS, type SpinColour } from './shared';

type ViewOf<T extends ChanceView['type']> = Extract<ChanceView, { type: T }>;
/** What the child chose is kept outside the drawing, so turning the device keeps it. */
export interface State {
  chosen: string | null; on: Set<number>; busy: boolean;
  /** Grade 3: the painted wheel, the paint in hand and the face the die shows. */
  parts?: SpinColour[]; brush?: SpinColour; face?: number;
}
export interface Round { st: Stage2D; p: Page; q: ChanceQuestion; state: State; ctx: ToyContext }
export interface Scene {
  answer(): string | null;
  /** Puts the right answer into the picture, for "Show me". */
  solve(): void;
  /** The pictures the child chose, to move on Check. */
  picked(): Element[];
  onRight?(): void;
}

const click = (e: Element) => e.dispatchEvent(new Event('click'));

/** Pictures where exactly one is the answer. */
export function one({ state, ctx, q }: Round, make: (option: string, i: number) => Piece): Scene {
  const all: Piece[] = q.options.map((option, i) => {
    const o = make(option, i);
    o.dataset.role = 'game-pick';
    o.setAttribute('aria-pressed', String(option === state.chosen));
    return tap(o, o.dataset.label ?? option, () => {
      if (state.busy) return;
      state.chosen = option;
      all.forEach((x, j) => x.setAttribute('aria-pressed', String(i === j)));
      ctx.sfx.tick();
    }) as Piece;
  });
  return {
    answer: () => state.chosen,
    solve: () => click(all[q.options.indexOf(q.target)]),
    picked: () => (state.chosen === null ? [] : [all[q.options.indexOf(state.chosen)]]),
  };
}
/** A thing that switches on and off. */
function toggle({ state, ctx }: Round, o: Piece, label: string, i: number) {
  o.setAttribute('aria-pressed', String(state.on.has(i)));
  o.dataset.role = 'game-pick';
  tap(o, label, () => {
    if (state.busy) return;
    const was = state.on.has(i);
    if (was) state.on.delete(i); else state.on.add(i);
    o.setAttribute('aria-pressed', String(!was));
    ctx.sfx.tick();
  });
}

function regularScene(r: Round): Scene {
  const { st, p, q } = r;
  const { items } = q.view as ViewOf<'sequence'>;
  const layer = field(st, p, BLUE_SKY);
  if (p.tall) sheet(st, layer, 4, 40, 380, 100);
  else sheet(st, layer, 20, 12, 480, 80);
  const step = p.tall ? 41 : 51, mid = p.tall ? 194 : 260;
  const row = items.map((c, i) => ball(st, mid + (i - (items.length - 1) / 2) * step, p.tall ? 90 : 52, c, p.tall ? 18 : 22, layer, i * 80));
  const k = p.tall ? 1.4 : 1.3;
  const scene = one(r, (key, i) => {
    const o = st.g(p.tall ? 99 + i * 190 : 150 + i * 220, p.tall ? 280 : 184, layer);
    st.el('rect', { class: 'mi-ring', x: -66 * k, y: -56 * k, width: 132 * k, height: 120 * k, rx: 18 }, o);
    const t = cut(st, st.el('g', { transform: `scale(${k})` }, o));
    st.el('rect', { x: -62, y: -52, width: 124, height: 112, rx: 14, fill: key === 'Regular' ? '#cdeafb' : '#ffefc2', stroke: INK, 'stroke-width': 2.5 }, t);
    // Regular: beads in a straight alternating line. Random: beads all over.
    const beads = key === 'Regular'
      ? [0, 1, 2, 3, 4].map(n => [-44 + n * 22, -14, n % 2])
      : [[-40, -24, 1], [-18, -2, 1], [4, -30, 0], [26, -8, 1], [42, -26, 0]];
    for (const [cx, cy, dark] of beads) st.el('circle', { cx, cy, r: 9, fill: dark ? INK : '#fffdf7', stroke: INK, 'stroke-width': 2 }, t);
    word(st, 0, 40, key, 22, t);
    st.el('rect', { x: -66 * k, y: -56 * k, width: 132 * k, height: 120 * k, fill: 'transparent' }, o);
    return o;
  });
  return { ...scene, onRight: () => row.forEach((o, i) => setTimeout(() => { if (st.alive()) hop(st, o); }, i * 90)) };
}

function outcomesScene(r: Round): Scene {
  const { st, p, q, state } = r;
  const { sectors } = q.view as ViewOf<'spinner'>;
  const layer = field(st, p, BLUE_SKY);
  if (p.tall) wheel(st, 194, 118, 100, sectors, layer);
  else wheel(st, 130, 122, 104, sectors, layer);
  const balloons = SPIN_COLOURS.map((c, i) => {
    const o = st.g(p.tall ? 50 + i * 96 : 320 + (i % 2) * 124, p.tall ? 326 : 66 + Math.floor(i / 2) * 128, layer);
    const k = p.tall ? 1.12 : 1.15;
    st.el('ellipse', { class: 'mi-ring', rx: 40, ry: 47 }, o);
    const b = cut(st, st.el('g', { transform: `scale(${k})` }, o), 'mi-bob');
    st.el('path', { d: 'M0 36 q-10 16 2 34', fill: 'none', stroke: INK, 'stroke-width': 2 }, b);
    st.el('ellipse', { rx: 32, ry: 39, fill: COLOUR_HEX[c], stroke: INK, 'stroke-width': 2.5 }, b);
    st.el('path', { d: 'M-6 45 L0 36 L6 45Z', fill: COLOUR_HEX[c], stroke: INK, 'stroke-width': 2 }, b);
    mark(st, c, b, 1.6);
    st.el('rect', { x: -42, y: -48, width: 84, height: 104, fill: 'transparent' }, o);
    toggle(r, o, `${c} balloon`, i);
    return o;
  });
  const names = () => SPIN_COLOURS.filter((_, i) => state.on.has(i)).join(' or ');
  return {
    answer: () => (state.on.size ? names() : null),
    solve: () => q.target.split(' or ').forEach(c => { const i = SPIN_COLOURS.indexOf(c as SpinColour); if (!state.on.has(i)) click(balloons[i]); }),
    picked: () => [...state.on].map(i => balloons[i]),
  };
}

/** Where the i-th spin lands in a grid of `size` places: spread out, and the same every time. */
const spot = (i: number, size: number) => (i * 7) % size;

function countScene(r: Round): Scene {
  const { st, p, q, state } = r;
  const list = (q.view as ViewOf<'spins'>).results;
  const want = SPIN_COLOURS.find(c => q.prompt.includes(c))!;
  const layer = field(st, p, PALE_GREEN);
  if (p.tall) sheet(st, layer, 4, 6, 380, 408);
  else sheet(st, layer, 6, 8, 508, 254);
  const cols = p.tall ? 4 : 6;
  const balls = list.map((c, i) => {
    const n = spot(i, p.tall ? 20 : 18), col = n % cols, line = Math.floor(n / cols);
    const o = p.tall
      ? ball(st, 48 + col * 93 + (line % 2) * 14, 48 + line * 80, c, 27, layer, i * 60)
      : ball(st, 50 + col * 81 + (line % 2) * 14, 56 + line * 80, c, 27, layer, i * 60);
    o.prepend(st.el('circle', { class: 'mi-ring', r: 34 }, o));
    st.el('circle', { r: 36, fill: 'transparent' }, o);
    toggle(r, o, `${c} ball ${i + 1}`, i);
    return o;
  });
  return {
    // Only the wanted colour counts; any other ball makes the whole answer "mixed".
    answer: () => (!state.on.size ? null : [...state.on].every(i => list[i] === want) ? String(state.on.size) : 'mixed'),
    solve: () => balls.forEach((o, i) => { if (list[i] === want && !state.on.has(i)) click(o); }),
    picked: () => [...state.on].map(i => balls[i]),
  };
}

/** The spins lying on a sheet, to count: above the answers (upright) or left of them (wide). */
function results({ st, p, q }: Round) {
  const layer = field(st, p, BLUE_SKY);
  if (p.tall) sheet(st, layer, 8, 6, 372, 232);
  else sheet(st, layer, 6, 10, 326, 250);
  (q.view as ViewOf<'spins'>).results.forEach((c, i) => {
    const n = spot(i, 12), col = n % 4, line = Math.floor(n / 4);
    ball(st, p.tall ? 59 + col * 90 : 49 + col * 80, p.tall ? 48 + line * 74 : 58 + line * 77, c, 25, layer, i * 60);
  });
  return layer;
}

function mostScene(r: Round): Scene {
  const { st, p, q } = r;
  const layer = results(r);
  const n = q.options.length;
  return one(r, (key, i) => {
    const o = jar(st, key as SpinColour, 0, layer);
    o.dataset.label = `${key} jar`;
    const off = i - (n - 1) / 2;
    st.place(o, p.tall ? 194 + off * 150 : 424 + off * 92, p.tall ? 374 : 178, 0, p.tall ? 1.5 : 1.2);
    o.prepend(st.el('rect', { class: 'mi-ring', x: -40, y: -82, width: 80, height: 106, rx: 16 }, o));
    st.el('rect', { x: -38, y: -80, width: 76, height: 104, fill: 'transparent' }, o);
    return o;
  });
}

function diffScene(r: Round): Scene {
  const { st, p, q } = r;
  const layer = results(r);
  const n = q.options.length;
  return one(r, (v, i) => {
    const x = p.tall ? 194 + (i - (n - 1) / 2) * 94 : 382 + (i % 2) * 90;
    const o = st.g(x, p.tall ? 326 : 88 + Math.floor(i / 2) * 98, layer);
    st.el('circle', { class: 'mi-ring', r: 41 }, o);
    const b = cut(st, o);
    st.el('circle', { r: 38, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, b);
    word(st, 0, 12, v, 34, b);
    st.el('circle', { r: 42, fill: 'transparent' }, o);
    return o;
  });
}

export type Scenes = Partial<Record<ChanceKind, (r: Round) => Scene>>;
const SCENES: Scenes = {
  regular: regularScene, outcomes: outcomesScene, count: countScene, most: mostScene, diff: diffScene,
};

/** One question's picture. Used by Challenge and by "Show me". */
function build(el: HTMLElement, q: ChanceQuestion, ctx: ToyContext, scenes: Scenes) {
  const st = createStage();
  const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root));
  el.append(root);
  const state: State = { chosen: null, on: new Set(), busy: false };
  let page!: Page, scene!: Scene, pip!: ReturnType<typeof guide>;
  fitted(st, p => { page = p; scene = scenes[q.kind]!({ st, p, q, state, ctx }); pip = guide(st, p); });
  return {
    answer: () => scene.answer(),
    solve: () => scene.solve(),
    async react(ok: boolean) {
      state.busy = true;
      if (ok) {
        scene.picked().forEach(e => hop(st, e));
        scene.onRight?.();
        return st.win(page.W / 2, page.H * 0.35, pip);
      }
      scene.picked().forEach(e => shake(st, e));
      sad(st, pip);
      await st.wait(1200);
      state.busy = false;
    },
    destroy: () => { st.destroy(); root.remove(); },
  };
}

export function grade2Challenge(el: HTMLElement, q: ChanceQuestion, ctx: ToyContext, scenes = SCENES, isRight = (a: string) => a === q.target): ChallengeView<string | null> {
  let view = build(el, q, ctx, scenes);
  let acting: Promise<void> | undefined;
  return {
    // Check calls this: the scene then shows what the child's answer does.
    getAnswer: () => {
      const a = view.answer();
      if (a !== null) acting = view.react(isRight(a));
      return a;
    },
    hasAnswer: () => view.answer() !== null,
    // Mode main: the verdict waits until the scene has reacted.
    settle: () => acting,
    reset: () => { view.destroy(); acting = undefined; view = build(el, q, ctx, scenes); },
    destroy: () => view.destroy(),
  };
}

export function grade2Show(el: HTMLElement, q: ChanceQuestion, ctx: ToyContext, scenes = SCENES): View {
  const view = build(el, q, ctx, scenes);
  view.solve();
  void view.react(true);
  // Pictures in the scene are buttons, so the whole page stops listening.
  el.querySelectorAll<HTMLElement>('[data-role="scene"]').forEach(e => { e.style.pointerEvents = 'none'; });
  return { destroy: view.destroy };
}
