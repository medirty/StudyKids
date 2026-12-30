// Patterns & Sequences as pop-up book scenes for grades 1-3 (approved mockup phase2-patterns-popup.html).
// Every grade plays in mode main: grade1.ts, grade2.ts, grade2Challenge.ts, grade3.ts, grade3Challenge.ts.
// Explore makes up its own examples. Challenge draws the question from the content pack.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { PatternQuestion } from '../../../packs/math/patterns';
import { h } from '../../../ui/dom';
import { highlight } from '../../../ui/motion';
import { cut } from '../count20/scenes';
import type { Stage2D } from '../measureIt/stage';
import { narrator } from '../numberLine/scenes';
import { grade1Challenge, grade1Explore, grade1Scene } from './grade1';
import { GRADE2_TOPICS } from './grade2';
import { GRADE2_SCENES } from './grade2Challenge';
import { grade3Explore } from './grade3';
import { grade3Challenge, grade3Scene } from './grade3Challenge';

const INK = '#3a2a24';
const spoken = (t: string) => t.replace(/−/g, ' minus ').replace(/\+/g, ' plus ').replace(/=/g, ' equals ');

/** Cut-paper picture for every symbol the question pack uses: [path, colour]. */
const SHAPES: Record<string, [string, string]> = {
  '🍎': ['M0 -11 C6 -18 18 -12 16 2 C14 15 4 17 0 13 C-4 17 -14 15 -16 2 C-18 -12 -6 -18 0 -11Z M0 -11 L4 -19', '#e8413a'],
  '🍌': ['M-16 -12 C-12 10 6 18 18 6 C14 20 -14 24 -20 -8Z', '#ffd93b'],
  '🍇': ['M-8 -9a7 7 0 1 0 .1 0Z M8 -9a7 7 0 1 0 .1 0Z M0 3a7 7 0 1 0 .1 0Z M-9 0a6 6 0 1 0 .1 0Z M9 0a6 6 0 1 0 .1 0Z', '#8a63c9'],
  '🍓': ['M0 18 C-22 6 -20 -12 -8 -12 L-10 -18 L0 -13 L10 -18 L8 -12 C20 -12 22 6 0 18Z', '#f0635a'],
  '⭐': ['M0 -18 L5 -6 L18 -5 L8 4 L11 17 L0 10 L-11 17 L-8 4 L-18 -5 L-5 -6Z', '#ffcf3f'],
  '🌙': ['M6 -18 C-22 -16 -22 18 6 18 C12 18 16 16 18 12 C-4 14 -8 -10 12 -16 C10 -18 8 -18 6 -18Z', '#f9a23c'],
  '🔺': ['M0 -17 L18 15 H-18Z', '#d8423a'],
  '🔵': ['M0 -16a16 16 0 1 0 .1 0Z', '#5aaef0'],
  '🐟': ['M-19 0 C-10 -16 8 -14 12 0 C8 14 -10 16 -19 0Z M12 0 L20 -11 V11Z', '#ff8a3c'],
  '🌸': ['M0 -5 C-8 -22 8 -22 0 -5 C16 -16 22 1 5 0 C22 9 8 22 2 5 C0 24 -16 16 -3 3 C-22 8 -20 -10 -5 -2 C-18 -14 -4 -20 0 -5Z', '#ff9ac1'],
  '■': ['M-14 -14 H14 V14 H-14Z', '#047857'],
};
export function fruit(st: Stage2D, x: number, y: number, k: string, parent: Element = st.svg, size = 1) {
  const o = st.g(x, y, parent), c = cut(st, o);
  const [d, fill] = SHAPES[k] ?? SHAPES['■'];
  st.el('path', { d, fill, stroke: INK, 'stroke-width': 2, 'stroke-linejoin': 'round', transform: `scale(${size})` }, c);
  return o;
}
export function sceneExplore(el: HTMLElement, ctx: ToyContext): View {
  if (ctx.stage === 1) return grade1Explore(el, ctx);
  if (ctx.stage === 2) return grade1Explore(el, ctx, GRADE2_TOPICS);
  return grade3Explore(el, ctx);
}

export function gameChallenge(el: HTMLElement, q: PatternQuestion, ctx: ToyContext): ChallengeView<string | null> {
  if (ctx.stage === 1) return grade1Challenge(el, q, ctx);
  if (ctx.stage === 2) return grade1Challenge(el, q, ctx, GRADE2_SCENES);
  return grade3Challenge(el, q, ctx);
}

// ---------- "Show me" ----------
export async function gameDemonstrate(el: HTMLElement, q: PatternQuestion, ctx: ToyContext): Promise<View> {
  const note = h('p', { class: 'text-center font-display text-lg font-bold text-emerald-700 w-full', role: 'demo-result', text: q.note });
  note.style.visibility = 'hidden';
  const page = ctx.stage <= 2 ? grade1Scene(el, q, ctx, note, ctx.stage === 2 ? GRADE2_SCENES : undefined) : grade3Scene(el, q, ctx, note);
  page.st.root.style.pointerEvents = 'none'; // pictures are buttons, so the page stops listening
  const view: View = { destroy: page.destroy };
  const nar = narrator(ctx, () => page.root.isConnected); // removed (self or any ancestor) mid-way: stop cleanly
  nar.speak(spoken(q.tip));
  if (!await nar.beat()) return view;
  page.game.solve();
  ctx.sfx.tick();
  nar.speak(spoken(`The answer is ${q.target}.`));
  if (!await nar.beat()) return view;
  note.style.visibility = 'visible';
  highlight(note);
  nar.speak(spoken(q.note));
  await nar.beat();
  return view;
}
