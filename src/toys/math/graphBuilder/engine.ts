import type { ToyContext, ToyEngine, View } from '../../../core/types';
import { answerText, type GraphQuestion, type graphBuilderPack } from '../../../packs/math/graphBuilder';
import { packOf } from '../../../core/contentPack';
import { h } from '../../../ui/dom';
import { grade1Challenge, grade1Explore, grade1Show } from './grade1';
import { GRADE2_TOPICS } from './grade2';
import { grade2Challenge, grade2Show } from './grade2Challenge';
import { gameChallenge, gameShow, sceneExplore } from './scenes';

export type { GraphQuestion };

const say = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };

function explore(el: HTMLElement, ctx: ToyContext): View {
  if (ctx.stage === 1) return grade1Explore(el, ctx);
  if (ctx.stage === 2) return grade1Explore(el, ctx, GRADE2_TOPICS);
  const scene = sceneExplore(ctx, t => { if (ctx.autoRead) say(ctx, t); });
  const root = h('div', { class: 'flex flex-col gap-4 w-full min-w-0 max-w-[640px] mx-auto' }, scene.el);
  el.append(root);
  return { destroy: () => { scene.destroy(); root.remove(); } };
}

export const graphBuilderEngine: ToyEngine<GraphQuestion, string | null> = {
  meta: {
    id: 'graphBuilder', subject: 'math', strand: 'statistics', stages: [1, 2, 3], title: 'Graph Builder', icon: '📊',
    objective: 'Sort and count things, show them in graphs, tables, tally charts and Venn diagrams, and answer questions about the data.',
  },
  explore,
  renderChallenge: (el, q, ctx) => (ctx.stage === 1 ? grade1Challenge : ctx.stage === 2 ? grade2Challenge : gameChallenge)(el, q, ctx),
  describeAnswer: (q, answer) => (answer === null ? 'nothing yet' : answerText(q, answer)),
  async demonstrate(el, q, ctx) {
    const view = (ctx.stage === 1 ? grade1Show : ctx.stage === 2 ? grade2Show : gameShow)(el, q, ctx);
    if (ctx.autoRead) say(ctx, q.note);
    return view;
  },
};
