import type { ToyContext, ToyEngine, View } from '../../../core/types';
import type { measureItPack, MeasureQuestion, ScaleView } from '../../../packs/math/measureIt';
import { packOf } from '../../../core/contentPack';
import { isRight } from './right';
import { h } from '../../../ui/dom';
import { speakUnits } from './words';
import { gameChallenge, gameShow, sceneExplore } from './scenes';

export type { MeasureQuestion };

const say = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };

function explore(el: HTMLElement, ctx: ToyContext): View {
  const stage = ctx.stage;
  const speak = (t: string) => { if (ctx.autoRead) say(ctx, speakUnits(t)); };
  const scene = sceneExplore(stage, ctx, speak);
  const root = h('div', { class: 'mi-root flex flex-col gap-4 w-full min-w-0 max-w-[640px] mx-auto' }, scene.el);
  el.append(root);
  return { destroy: () => { scene.destroy(); root.remove(); } };
}


export const measureItEngine: ToyEngine<MeasureQuestion, string | null> = {
  meta: {
    id: 'measureIt', subject: 'math', strand: 'geometry', stages: [1, 2, 3], title: 'Measure It', icon: '📏',
    objective: {
      1: 'Use the words for length, mass and capacity (longer, heavier, holds more) and pick the tool to measure each.',
      2: 'Measure and draw lines with a ruler, read a scale, and know that mass is how much stuff and capacity is the most a container holds.',
      3: 'Estimate and measure in cm, m, km, g, kg, ml and l, choose the best unit and tool, and read scales.',
    },
  },
  explore,
  renderChallenge: (el, q, ctx) => gameChallenge(el, q, ctx, a => isRight(q, a)),
  describeAnswer: (_q, answer) => (answer === null ? 'nothing yet' : answer),
  async demonstrate(el, q, ctx) {
    const view = gameShow(el, q, ctx);
    if (ctx.autoRead) say(ctx, speakUnits(q.note));
    return view;
  },
};
