import type { ToyContext, ToyEngine, View } from '../../../core/types';
import type { whoseViewPack, ViewAnswer, ViewQuestion } from '../../../packs/gp/whoseView';
import { packOf } from '../../../core/contentPack';
import { createChoiceCards } from '../../../ui/kit/choiceCards';
import { tickCards } from '../sourceSleuth/engine';
import { h } from '../../../ui/dom';
import { grade1Challenge, grade1Explore } from './grade1';
import { grade2Challenge, grade2Explore } from './grade2';
import { grade3Challenge, grade3Explore } from './grade3';

export type { ViewQuestion, ViewAnswer };

type Pack = typeof whoseViewPack;
const say = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };
const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));
const WRAP = 'flex flex-col items-center gap-3 w-full min-w-0 max-w-[640px] mx-auto';

function explore(el: HTMLElement, ctx: ToyContext): View {
  const set = packOf<Pack>(ctx).explore;
  if (ctx.stage === 1) return grade1Explore(el, ctx, set);
  return ctx.stage === 2 ? grade2Explore(el, ctx, set[2]) : grade3Explore(el, ctx, set[3]);
}

function body(el: HTMLElement, q: ViewQuestion): { root: HTMLElement; box: HTMLElement } {
  const box = h('div', { class: 'w-full min-w-0' });
  const lines = q.lines.map(l => h('p', { class: 'font-display text-lg font-bold bg-sand/40 rounded-2xl px-4 py-2 w-full text-center', text: l }));
  const root = h('div', { class: `${WRAP} gap-4` },
    h('div', { class: 'text-6xl', text: q.emoji, attrs: { 'aria-hidden': 'true' } }), ...lines, box);
  el.append(root);
  return { root, box };
}

export const whoseViewEngine: ToyEngine<ViewQuestion, ViewAnswer> = {
  meta: {
    id: 'whoseView', subject: 'gp', stages: [1, 2, 3], title: 'Whose View?', icon: '👀',
    objective: {
      1: 'Notice that people see things differently, match a view to a person and say what is fair.',
      2: 'Sort facts and opinions, and spot a view that is missing from a story.',
      3: 'Compare two places or ways of life: what is the same and what is different.',
    },
  },
  explore, // pop-up scenes, approved mockup phase2-whoseview-popup.html
  renderChallenge: (el, q, ctx) => ([grade1Challenge, grade2Challenge, grade3Challenge][ctx.stage - 1] ?? grade3Challenge)(el, q, ctx),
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
