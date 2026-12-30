import type { ToyContext, ToyEngine, View } from '../../../core/types';
import type { ChanceQuestion, chanceSpinnerPack } from '../../../packs/math/chanceSpinner';
import { packOf } from '../../../core/contentPack';
import { h } from '../../../ui/dom';
import { grade2Explore } from './grade2';
import { grade2Challenge, grade2Show } from './grade2Challenge';
import { grade3Explore } from './grade3';
import { grade3Challenge, grade3Show } from './grade3Challenge';

export type { ChanceQuestion };

const say = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };

const explore = (el: HTMLElement, ctx: ToyContext): View => (ctx.stage === 2 ? grade2Explore : grade3Explore)(el, ctx);

export const chanceSpinnerEngine: ToyEngine<ChanceQuestion, string | null> = {
  meta: {
    id: 'chanceSpinner', subject: 'math', strand: 'statistics', stages: [2, 3], title: 'Chance Spinner', icon: '🎡',
    objective: 'Spin, count and talk about chance: regular and random patterns, what can happen, and the words will, will not and might.',
  },
  explore,
  renderChallenge: (el, q, ctx) => (ctx.stage === 2 ? grade2Challenge : grade3Challenge)(el, q, ctx),
  describeAnswer: (_q, answer) => (answer === null ? 'nothing yet' : answer),
  async demonstrate(el, q, ctx) {
    const view = (ctx.stage === 2 ? grade2Show : grade3Show)(el, q, ctx);
    if (ctx.autoRead) say(ctx, q.note);
    return view;
  },
};
