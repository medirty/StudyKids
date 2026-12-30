import type { ToyContext, ToyEngine, View } from '../../../core/types';
import type { AngleQuestion } from '../../../packs/math/angles';
import { grade2Explore } from './grade2';
import { grade3Explore } from './grade3';
import { gameChallenge, gameShow } from './scenes';

export type { AngleQuestion };

const say = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };

function explore(el: HTMLElement, ctx: ToyContext): View {
  return ctx.stage === 3 ? grade3Explore(el, ctx) : grade2Explore(el, ctx);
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
