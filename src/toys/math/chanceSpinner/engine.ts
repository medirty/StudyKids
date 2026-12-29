import type { ToyContext, ToyEngine, View } from '../../../core/types';
import type { ChanceQuestion, chanceSpinnerPack } from '../../../packs/math/chanceSpinner';
import { packOf } from '../../../core/contentPack';
import { h } from '../../../ui/dom';
import { grade2Explore } from './grade2';
import { gameChallenge, gameShow, sceneExplore } from './scenes';

export type { ChanceQuestion };

const say = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };

function explore(el: HTMLElement, ctx: ToyContext): View {
  if (ctx.stage === 2) return grade2Explore(el, ctx);
  const scene = sceneExplore(ctx, t => { if (ctx.autoRead) say(ctx, t); });
  const root = h('div', { class: 'flex flex-col gap-4 w-full min-w-0 max-w-[640px] mx-auto' }, scene.el);
  el.append(root);
  return { destroy: () => { scene.destroy(); root.remove(); } };
}

export const chanceSpinnerEngine: ToyEngine<ChanceQuestion, string | null> = {
  meta: {
    id: 'chanceSpinner', subject: 'math', strand: 'statistics', stages: [2, 3], title: 'Chance Spinner', icon: '🎡',
    objective: 'Spin, count and talk about chance: regular and random patterns, what can happen, and the words will, will not and might.',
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
