import type { ToyContext, ToyEngine, View } from '../../../core/types';
import type { teamUpPack, TeamAnswer, TeamQuestion } from '../../../packs/gp/teamUp';
import { packOf } from '../../../core/contentPack';
import { tickCards } from '../sourceSleuth/engine';
import { h } from '../../../ui/dom';
import { grade1Challenge, grade1Explore, grade1Show } from './grade1';
import { grade2Challenge, grade2Explore } from './grade2';
import { grade3Challenge, grade3Explore } from './grade3';

export type { TeamQuestion, TeamAnswer };

type Pack = typeof teamUpPack;
const say = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };
const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));
const WRAP = 'flex flex-col items-center gap-3 w-full min-w-0 max-w-[640px] mx-auto';

function explore(el: HTMLElement, ctx: ToyContext): View {
  const set = packOf<Pack>(ctx).explore;
  if (ctx.stage === 1) return grade1Explore(el, ctx, set[1]);
  return ctx.stage === 2 ? grade2Explore(el, ctx, set[2]) : grade3Explore(el, ctx, set[3]);
}

function body(el: HTMLElement, q: TeamQuestion): { root: HTMLElement; box: HTMLElement } {
  const box = h('div', { class: 'w-full min-w-0' });
  const lines = q.lines.map(l => h('p', { class: 'font-display text-lg font-bold bg-sand/40 rounded-2xl px-4 py-2 w-full text-center', text: l }));
  const root = h('div', { class: `${WRAP} gap-4` },
    h('div', { class: 'text-6xl', text: q.emoji, attrs: { 'aria-hidden': 'true' } }), ...lines, box);
  el.append(root);
  return { root, box };
}

export const teamUpEngine: ToyEngine<TeamQuestion, TeamAnswer> = {
  meta: {
    id: 'teamUp', subject: 'gp', stages: [1, 2, 3], title: 'Team Up', icon: '🤝',
    objective: {
      1: 'Take turns, share jobs, and tell friends in a few words.',
      2: 'Say why listening helps, fix problems kindly, and match my words to the listener.',
      3: 'Agree on a plan, share ideas politely, and use facts in a short summary.',
    },
  },
  explore, // pop-up scenes, approved mockup phase2-teamup-popup.html
  // Grade 1 questions have one `target` card, grade 2 questions sort `items`.
  renderChallenge: (el, q, ctx) => ('target' in q ? grade1Challenge(el, q, ctx)
    : 'items' in q ? grade2Challenge(el, q, ctx) : grade3Challenge(el, q, ctx)),
  describeAnswer: (q, answer) => {
    if (answer === null) return 'nothing yet';
    if (typeof answer === 'string') return answer;
    if (Array.isArray(answer)) return answer.length ? answer.join(' and ') : 'nothing yet';
    const n = Object.keys(answer).length;
    return n ? `${n} of ${'items' in q ? q.items.length : 0} cards sorted` : 'nothing yet';
  },
  async demonstrate(el, q, ctx) {
    if ('target' in q) {
      const { box, view } = grade1Show(el, q, ctx);
      box.append(h('p', { class: 'font-display text-xl font-bold text-center text-emerald-700', role: 'demo-answer', text: q.target }));
      await sleep(400);
      if (!box.isConnected) return view; // removed mid-way: stay silent
      ctx.sfx.tick();
      if (ctx.autoRead) say(ctx, `This one: ${q.target}`);
      await sleep(800);
      return view;
    }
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
    } else {
      const ticks = tickCards(box, q.options, () => {});
      for (const b of ticks.btns) b.disabled = true;
      for (const t of q.targets) ticks.on.add(t);
      ticks.paint();
      ctx.sfx.tick();
      if (ctx.autoRead) say(ctx, `These two: ${q.targets.join(' and ')}`);
    }
    await sleep(800);
    return view;
  },
};
