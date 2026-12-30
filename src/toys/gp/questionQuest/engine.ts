import type { ChallengeView, ToyContext, ToyEngine, View } from '../../../core/types';
import type { questionQuestPack, QuestAnswer, QuestQuestion } from '../../../packs/gp/questionQuest';
import { packOf } from '../../../core/contentPack';
import { createChoiceCards } from '../../../ui/kit/choiceCards';
import { h } from '../../../ui/dom';
import { grade1Challenge, grade1Explore, grade1Show } from './grade1';
import { grade2Challenge, grade2Explore } from './grade2';
import { grade3Challenge, grade3Explore } from './grade3';

export type { QuestQuestion, QuestAnswer };

type Pack = typeof questionQuestPack;
const say = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };
const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));
const WRAP = 'flex flex-col items-center gap-3 w-full min-w-0 max-w-[640px] mx-auto';

function explore(el: HTMLElement, ctx: ToyContext): View {
  const set = packOf<Pack>(ctx).explore;
  if (ctx.stage === 1) return grade1Explore(el, ctx, set[1]);
  return ctx.stage === 2 ? grade2Explore(el, ctx, set[2]) : grade3Explore(el, ctx, set[3]);
}

function frame(el: HTMLElement, q: QuestQuestion): { root: HTMLElement; box: HTMLElement } {
  const box = h('div', { class: 'w-full min-w-0' });
  const root = h('div', { class: `${WRAP} gap-4` }, h('div', { class: 'text-6xl', text: q.emoji, attrs: { 'aria-hidden': 'true' } }), box);
  el.append(root);
  return { root, box };
}

export const questionQuestEngine: ToyEngine<QuestQuestion, QuestAnswer> = {
  meta: {
    id: 'questionQuest', subject: 'gp', stages: [1, 2, 3], title: 'Question Quest', icon: '❓',
    objective: {
      1: 'Ask simple questions about a topic and tell a question from a statement.',
      2: 'Pick the question that fits a topic.',
      3: 'Ask open questions that need more than yes or no.',
    },
  },
  explore, // pop-up scenes, approved mockup phase2-questionquest-popup.html
  renderChallenge: (el, q, ctx) => {
    if (q.kind === 'question') return grade1Challenge(el, q, ctx);
    return q.kind === 'fits' ? grade2Challenge(el, q, ctx) : grade3Challenge(el, q, ctx);
  },
  describeAnswer: (q, answer) => {
    if (answer === null) return 'nothing yet';
    if (typeof answer === 'string') return answer;
    if (!answer.length) return 'nothing yet';
    return q.kind === 'open' ? `${answer.join(' ')}?` : answer.join(' and ');
  },
  async demonstrate(el, q, ctx) {
    if (q.kind === 'question') {
      const { box, view } = grade1Show(el, q, ctx);
      await sleep(400);
      if (!box.isConnected) return view;
      ctx.sfx.tick();
      if (ctx.autoRead) say(ctx, q.note);
      await sleep(800);
      return view;
    }
    const { root, box } = frame(el, q);
    const view: View = { destroy: () => root.remove() };
    await sleep(400);
    if (!root.isConnected) return view;
    if (q.kind === 'open') {
      box.append(h('p', { class: 'text-center font-display font-bold text-2xl bg-emerald-50 border-4 border-mint rounded-2xl p-4', role: 'demo-answer', text: q.target }));
      if (ctx.autoRead) say(ctx, q.target);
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
