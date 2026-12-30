// Place Value Blocks as pop-up book scenes for grades 1-3 (approved mockup phase2-placevalue-popup.html),
// all in mode main. Grade 1: a duck farm (grade1.ts). Grade 2: Turtle's post office (grade2.ts and
// grade2Challenge.ts). Grade 3: a robot factory (grade3.ts and grade3Challenge.ts).
import type { ChallengeView, ToyContext } from '../../../core/types';
import type { PlaceValueQuestion, PlaceValueResponse } from '../../../packs/math/placeValue';
import { h } from '../../../ui/dom';
import { grade1Explore, grade1Game } from './grade1';
import { grade2Explore } from './grade2';
import { grade2Game } from './grade2Challenge';
import { grade3Explore } from './grade3';
import { grade3Game } from './grade3Challenge';
import { createStage } from '../measureIt/stage';

type Say = (text: string) => void;

export function sceneExplore(ctx: ToyContext, speak: Say): { el: HTMLElement; destroy(): void } {
  const explore = ctx.stage === 1 ? grade1Explore : ctx.stage === 2 ? grade2Explore : grade3Explore;
  return explore(ctx, speak);
}

// ---------- Challenge ----------
// The scene never gives the answer away: a wrong try only gets a puzzled Hoho and a shake.
export function buildGame(el: HTMLElement, q: PlaceValueQuestion, ctx: ToyContext) {
  const st = createStage();
  // Mode main: the scene takes the shape of the free space, and redraws Hoho with everything else.
  const make = ctx.stage === 1 ? grade1Game : ctx.stage === 2 ? grade2Game : grade3Game;
  const game = make(st, q, ctx);
  const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root));
  el.append(root);
  game.start();
  return { game, st, root, destroy: () => { st.destroy(); root.remove(); } };
}

export function gameChallenge(el: HTMLElement, q: PlaceValueQuestion, ctx: ToyContext, correct: (a: PlaceValueResponse) => boolean): ChallengeView<PlaceValueResponse> {
  let page = buildGame(el, q, ctx);
  let acting: Promise<void> | undefined;
  return {
    // Check calls this: the scene then shows how Hoho feels about it.
    getAnswer: () => {
      const a = page.game.answer();
      if (a === null) return a;
      page.game.react(correct(a));
      acting = page.st.wait(700);
      return a;
    },
    // Mode main: the verdict waits until Hoho has reacted.
    settle: () => acting,
    hasAnswer: () => page.game.answer() !== null,
    reset: () => { page.destroy(); page = buildGame(el, q, ctx); },
    destroy: () => page.destroy(),
  };
}
