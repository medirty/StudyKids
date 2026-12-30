import type { ToyContext, ToyEngine, View } from '../../../core/types';
import type { MapQuestion } from '../../../packs/math/treasureMap';
import { META } from '../../../content/toyMeta';
import { h } from '../../../ui/dom';
import { grade1Challenge, grade1Explore, grade1Show } from './grade1';
import { grade2Explore } from './grade2';
import { grade2Scene } from './grade2Challenge';
import { grade3Explore } from './grade3';
import { grade3Scene } from './grade3Challenge';

export type { MapQuestion };

const say = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };
const sceneFor = (stage: number) => (stage === 3 ? grade3Scene : stage === 2 ? grade2Scene : undefined);
const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));

function explore(el: HTMLElement, ctx: ToyContext): View {
  if (ctx.stage === 1) return grade1Explore(el, ctx);
  if (ctx.stage === 2) return grade2Explore(el, ctx);
  return grade3Explore(el, ctx);
}

export const treasureMapEngine: ToyEngine<MapQuestion, string | null> = {
  meta: META.treasureMap,
  explore,
  renderChallenge: (el, q, ctx) => grade1Challenge(el, q, ctx, sceneFor(ctx.stage)),
  describeAnswer: (_q, answer) => (answer === null ? 'nothing yet' : answer),
  async demonstrate(el, q, ctx) {
    const { box, view } = grade1Show(el, q, ctx, sceneFor(ctx.stage));
    box.append(h('p', { class: 'font-display text-xl font-bold text-center text-emerald-700', role: 'demo-answer', text: q.target }));
    await sleep(400);
    if (!box.isConnected) return view; // removed mid-way: stay silent
    ctx.sfx.tick();
    if (ctx.autoRead) say(ctx, `This one: ${q.target}.`);
    await sleep(800);
    return view;
  },
};
