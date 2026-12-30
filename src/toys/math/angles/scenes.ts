// Angles & Turns as pop-up book scenes (approved mockup phase2-angles-popup.html), all in mode main.
// Grade 2 (a paper turtle turns in a pond): grade2.ts and grade2Challenge.ts.
// Grade 3 (a paper crocodile's mouth is the angle): grade3.ts and grade3Challenge.ts.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { AngleQuestion } from '../../../packs/math/angles';
import { grade2Challenge, grade2Show, isGrade2 } from './grade2Challenge';
import { buildGrade3, grade3Challenge } from './grade3Challenge';

export function gameChallenge(el: HTMLElement, q: AngleQuestion, ctx: ToyContext): ChallengeView<string | null> {
  return isGrade2(q) ? grade2Challenge(el, q, ctx) : grade3Challenge(el, q, ctx);
}

export function gameShow(el: HTMLElement, q: AngleQuestion, ctx: ToyContext): View {
  const page = isGrade2(q) ? null : buildGrade3(el, q, ctx);
  const view = page ?? grade2Show(el, q, ctx);
  page?.solve();
  page?.react(true);
  // Pictures in the scene are buttons, so the whole page stops listening.
  el.querySelectorAll<HTMLElement>('[data-role="scene"]').forEach(e => { e.style.pointerEvents = 'none'; });
  return { destroy: view.destroy };
}
