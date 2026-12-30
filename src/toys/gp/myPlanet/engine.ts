import type { ToyContext, ToyEngine, View } from '../../../core/types';
import type { myPlanetPack, PlanetAnswer, PlanetQuestion } from '../../../packs/gp/myPlanet';
import { packOf } from '../../../core/contentPack';
import { createChoiceCards } from '../../../ui/kit/choiceCards';
import { tickCards } from '../sourceSleuth/engine';
import { h } from '../../../ui/dom';
import { grade1Challenge, grade1Explore } from './grade1';
import { grade2Challenge, grade2Explore } from './grade2';
import { sceneChallenge, sceneExplore } from './scenes';

export type { PlanetQuestion, PlanetAnswer };

type Pack = typeof myPlanetPack;
const say = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };
const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));
const WRAP = 'flex flex-col items-center gap-3 w-full min-w-0 max-w-[640px] mx-auto';
/** Grade 1 is in mode main (grade1.ts); grade 2 too (grade2.ts); grade 3 plays on pop-up pages (scenes.ts). */
function explore(el: HTMLElement, ctx: ToyContext): View {
  if (ctx.stage === 1) return grade1Explore(el, ctx);
  const set = packOf<Pack>(ctx).explore;
  return ctx.stage === 2 ? grade2Explore(el, ctx, set[2]) : sceneExplore(el, ctx, set);
}

function body(el: HTMLElement, q: PlanetQuestion): { root: HTMLElement; box: HTMLElement } {
  const box = h('div', { class: 'w-full min-w-0' });
  const lines = q.lines.map(l => h('p', { class: 'font-display text-lg font-bold bg-sand/40 rounded-2xl px-4 py-2 w-full text-center', text: l }));
  const root = h('div', { class: `${WRAP} gap-4` },
    h('div', { class: 'text-6xl', text: q.emoji, attrs: { 'aria-hidden': 'true' } }), ...lines, box);
  el.append(root);
  return { root, box };
}

export const myPlanetEngine: ToyEngine<PlanetQuestion, PlanetAnswer> = {
  meta: {
    id: 'myPlanet', subject: 'gp', stages: [1, 2, 3], title: 'My Planet', icon: '🌏',
    objective: {
      1: 'Say what I learned and how I felt, and what I would do differently.',
      2: 'Name what I learned from others and link it to my own life.',
      3: 'Say how my view changed and choose one action to care for my world.',
    },
  },
  explore, // pop-up scenes, approved mockup phase2-myplanet-popup.html
  renderChallenge: (el, q, ctx) => ([grade1Challenge, grade2Challenge, sceneChallenge][ctx.stage - 1] ?? sceneChallenge)(el, q, ctx),
  describeAnswer: (q, answer) => {
    if (answer === null) return 'nothing yet';
    if (typeof answer === 'string') return answer;
    if (Array.isArray(answer)) return answer.length ? answer.join(' and ') : 'nothing yet';
    const n = Object.keys(answer).length;
    return n ? `${n} of ${'items' in q ? q.items.length : 0} cards sorted` : 'nothing yet';
  },
  async demonstrate(el, q, ctx) {
    const { root, box } = body(el, q);
    const view: View = { destroy: () => root.remove() };
    await sleep(400);
    if (!root.isConnected) return view;
    if ('items' in q) {
      box.append(h('div', { class: 'grid grid-cols-2 gap-3 w-full' }, ...q.bins.map(b =>
        h('div', { class: 'flex flex-col gap-2 rounded-2xl border-4 border-mint bg-emerald-50 p-2', role: 'demo-bin' },
          h('div', { class: 'font-display font-bold text-center text-base', text: `${b.emoji} ${b.label}` }),
          ...q.items.filter(i => q.correct[i.id] === b.id).map(i => h('div', { class: 'bg-white rounded-xl p-2 text-center font-display font-bold text-base', text: i.label }))))));
      ctx.sfx.tick();
      if (ctx.autoRead) say(ctx, q.note);
    } else if ('targets' in q) {
      const ticks = tickCards(box, q.options, () => {});
      for (const b of ticks.btns) b.disabled = true;
      for (const t of q.targets) ticks.on.add(t);
      ticks.paint();
      ctx.sfx.tick();
      if (ctx.autoRead) say(ctx, `These two: ${q.targets.join(' and ')}`);
    } else {
      const cards = createChoiceCards(box, { options: q.options.map(o => ({ id: o, label: o })) });
      cards.setLocked(true);
      cards.highlight(q.target, 'correct');
      ctx.sfx.tick();
      if (ctx.autoRead) say(ctx, `This one: ${q.target}`);
    }
    await sleep(800);
    return view;
  },
};
