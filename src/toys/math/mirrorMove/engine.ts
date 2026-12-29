import type { ToyContext, ToyEngine, View } from '../../../core/types';
import type { MirrorQuestion, mirrorMovePack } from '../../../packs/math/mirrorMove';
import { packOf } from '../../../core/contentPack';
import { h } from '../../../ui/dom';
import { grade1Challenge, grade1Explore, grade1Show } from './grade1';
import { grade2Explore } from './grade2';
import { grade2Challenge, grade2Show } from './grade2Challenge';
import { gameChallenge, gameShow, sceneExplore } from './scenes';

export type { MirrorQuestion };

/** Questions that play on the grade 2 pictures. */
const isGrade2 = (q: MirrorQuestion) => ['symLine', 'symWhich', 'turnRepeat', 'reflectPoint'].includes(q.kind);

const say = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };

function explore(el: HTMLElement, ctx: ToyContext): View {
  if (ctx.stage === 1) return grade1Explore(el, ctx);
  if (ctx.stage === 2) return grade2Explore(el, ctx);
  const scene = sceneExplore(ctx.stage, ctx, t => { if (ctx.autoRead) say(ctx, t); });
  const root = h('div', { class: 'flex flex-col gap-4 w-full min-w-0 max-w-[640px] mx-auto' }, scene.el);
  el.append(root);
  return { destroy: () => { scene.destroy(); root.remove(); } };
}

export const mirrorMoveEngine: ToyEngine<MirrorQuestion, string | null> = {
  meta: {
    id: 'mirrorMove', subject: 'math', strand: 'geometry', stages: [1, 2, 3], title: 'Mirror & Move', icon: '🪞',
    objective: 'Spot turned shapes, find lines of symmetry, count repeats in a turn and reflect a point in a mirror line.',
  },
  explore,
  renderChallenge: (el, q, ctx) => (ctx.stage === 1 ? grade1Challenge : isGrade2(q) ? grade2Challenge : gameChallenge)(el, q, ctx),
  describeAnswer: (q, answer) => (answer === null ? 'nothing yet' : q.kind === 'paintHalf' ? `${answer.split(' ').length} painted squares` : answer),
  async demonstrate(el, q, ctx) {
    const view = (ctx.stage === 1 ? grade1Show : isGrade2(q) ? grade2Show : gameShow)(el, q, ctx);
    if (ctx.autoRead) say(ctx, q.note);
    return view;
  },
};
