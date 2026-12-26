import type { ToyContext, ToyEngine, View } from '../../../core/types';
import type { AreaQuestion } from '../../../packs/math/areaPerimeter';
import { h } from '../../../ui/dom';
import { gameChallenge, gameShow, sceneExplore } from './scenes';

export type { AreaQuestion };

const say = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };
const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));

/** Grade 3 plays in a paper garden (scenes.ts). */
function explore(el: HTMLElement, ctx: ToyContext): View {
  const scene = sceneExplore(ctx, t => { if (ctx.autoRead) say(ctx, t); });
  const root = h('div', { class: 'flex flex-col gap-4 w-full min-w-0 max-w-[640px] mx-auto' }, scene.el);
  el.append(root);
  return { destroy: () => { scene.destroy(); root.remove(); } };
}

export const areaPerimeterEngine: ToyEngine<AreaQuestion, string | null> = {
  meta: {
    id: 'areaPerimeter', subject: 'math', strand: 'geometry', stages: [3], title: 'Area & Perimeter', icon: '📐',
    objective: 'Know that perimeter is the distance around a shape and area is the space inside it, and find both for rectangles and squares on a grid.',
  },
  explore,
  renderChallenge: gameChallenge,
  describeAnswer: (_q, answer) => (answer === null ? 'nothing yet' : answer),
  async demonstrate(el, q, ctx) {
    const { box, view } = gameShow(el, q, ctx);
    box.append(h('p', { class: 'font-display text-xl font-bold text-center text-emerald-700', role: 'demo-answer', text: q.target }));
    await sleep(400);
    if (!box.isConnected) return view; // removed mid-way: stay silent
    ctx.sfx.tick();
    if (ctx.autoRead) say(ctx, `This one: ${q.target}.`);
    await sleep(800);
    return view;
  },
};
