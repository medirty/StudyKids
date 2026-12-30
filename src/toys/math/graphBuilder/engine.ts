import type { ToyContext, ToyEngine, View } from '../../../core/types';
import type { GraphQuestion, graphBuilderPack } from '../../../packs/math/graphBuilder';
import { answerText } from './shared';
import { packOf } from '../../../core/contentPack';
import { grade1Challenge, grade1Explore, grade1Show } from './grade1';
import { GRADE2_TOPICS } from './grade2';
import { grade2Challenge, grade2Show } from './grade2Challenge';
import { GRADE3_TOPICS } from './grade3';
import { grade3Challenge, grade3Show } from './grade3Challenge';

export type { GraphQuestion };

const say = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };

function explore(el: HTMLElement, ctx: ToyContext): View {
  if (ctx.stage === 1) return grade1Explore(el, ctx);
  return grade1Explore(el, ctx, ctx.stage === 2 ? GRADE2_TOPICS : GRADE3_TOPICS);
}

export const graphBuilderEngine: ToyEngine<GraphQuestion, string | null> = {
  meta: {
    id: 'graphBuilder', subject: 'math', strand: 'statistics', stages: [1, 2, 3], title: 'Graph Builder', icon: '📊',
    objective: 'Sort and count things, show them in graphs, tables, tally charts and Venn diagrams, and answer questions about the data.',
  },
  explore,
  renderChallenge: (el, q, ctx) => (ctx.stage === 1 ? grade1Challenge : ctx.stage === 2 ? grade2Challenge : grade3Challenge)(el, q, ctx),
  describeAnswer: (q, answer) => (answer === null ? 'nothing yet' : answerText(q, answer)),
  async demonstrate(el, q, ctx) {
    const view = (ctx.stage === 1 ? grade1Show : ctx.stage === 2 ? grade2Show : grade3Show)(el, q, ctx);
    if (ctx.autoRead) say(ctx, q.note);
    return view;
  },
};
