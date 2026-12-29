import type { ToyContext, ToyEngine, View } from '../../../core/types';
import type { MapQuestion } from '../../../packs/math/treasureMap';
import { h } from '../../../ui/dom';
import { grade1Challenge, grade1Explore, grade1Show } from './grade1';
import { grade2Explore } from './grade2';
import { grade2Scene } from './grade2Challenge';
import { gameChallenge, gameShow, sceneExplore } from './scenes';

export type { MapQuestion };

const say = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };
const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));

/** Grades 1-2 play in mode main; grade 3 on pop-up pages (scenes.ts). */
function explore(el: HTMLElement, ctx: ToyContext): View {
  if (ctx.stage === 1) return grade1Explore(el, ctx);
  if (ctx.stage === 2) return grade2Explore(el, ctx);
  const scene = sceneExplore(ctx, t => { if (ctx.autoRead) say(ctx, t); });
  const root = h('div', { class: 'flex flex-col gap-4 w-full min-w-0 max-w-[640px] mx-auto' }, scene.el);
  el.append(root);
  return { destroy: () => { scene.destroy(); root.remove(); } };
}

export const treasureMapEngine: ToyEngine<MapQuestion, string | null> = {
  meta: {
    id: 'treasureMap', subject: 'math', strand: 'geometry', stages: [1, 2, 3], title: 'Treasure Map', icon: '🗺️',
    objective: {
      1: 'Use words like above, below, left, right and between to say where things are on a map.',
      2: 'Describe a move on a map with how many squares and which way, and follow it to see where you land.',
      3: 'Use the compass points north, south, east and west to say where things are and to follow a path.',
    },
  },
  explore,
  renderChallenge: (el, q, ctx) => ctx.stage === 3 ? gameChallenge(el, q, ctx) : grade1Challenge(el, q, ctx, ctx.stage === 2 ? grade2Scene : undefined),
  describeAnswer: (_q, answer) => (answer === null ? 'nothing yet' : answer),
  async demonstrate(el, q, ctx) {
    const { box, view } = ctx.stage === 3 ? gameShow(el, q, ctx) : grade1Show(el, q, ctx, ctx.stage === 2 ? grade2Scene : undefined);
    box.append(h('p', { class: 'font-display text-xl font-bold text-center text-emerald-700', role: 'demo-answer', text: q.target }));
    await sleep(400);
    if (!box.isConnected) return view; // removed mid-way: stay silent
    ctx.sfx.tick();
    if (ctx.autoRead) say(ctx, `This one: ${q.target}.`);
    await sleep(800);
    return view;
  },
};
