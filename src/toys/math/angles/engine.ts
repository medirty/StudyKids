import type { ToyContext, ToyEngine, View } from '../../../core/types';
import type { AngleQuestion } from '../../../packs/math/angles';
import { h } from '../../../ui/dom';
import { grade2Explore } from './grade2';
import { gameChallenge, gameShow, sceneExplore } from './scenes';

export type { AngleQuestion };

const say = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };

function explore(el: HTMLElement, ctx: ToyContext): View {
  if (ctx.stage !== 3) return grade2Explore(el, ctx);
  const scene = sceneExplore(ctx, t => { if (ctx.autoRead) say(ctx, t); });
  const root = h('div', { class: 'flex flex-col gap-4 w-full min-w-0 max-w-[640px] mx-auto' }, scene.el);
  el.append(root);
  return { destroy: () => { scene.destroy(); root.remove(); } };
}

export const anglesEngine: ToyEngine<AngleQuestion, string | null> = {
  meta: {
    id: 'angles', subject: 'math', strand: 'geometry', stages: [2, 3], title: 'Angles & Turns', icon: '🔄',
    objective: 'Describe turns as whole, half and quarter, clockwise and anticlockwise, and compare an angle with a right angle.',
  },
  explore,
  renderChallenge: gameChallenge,
  describeAnswer: (_q, answer) => (answer === null ? 'nothing yet' : answer),
  async demonstrate(el, q, ctx) {
    const view = gameShow(el, q, ctx);
    if (ctx.autoRead) say(ctx, q.note);
    return view;
  },
};
