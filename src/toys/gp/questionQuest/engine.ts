import type { ChallengeView, ToyContext, ToyEngine, View } from '../../../core/types';
import type { questionQuestPack, QuestAnswer, QuestQuestion } from '../../../packs/gp/questionQuest';
import { packOf } from '../../../core/contentPack';
import { createChoiceCards } from '../../../ui/kit/choiceCards';
import { tickCards } from '../sourceSleuth/engine';
import { h } from '../../../ui/dom';
import { sceneChallenge, sceneExplore } from './scenes';

export type { QuestQuestion, QuestAnswer };

type Pack = typeof questionQuestPack;
const say = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };
const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));
const WRAP = 'flex flex-col items-center gap-3 w-full min-w-0 max-w-[640px] mx-auto';

function explore(el: HTMLElement, ctx: ToyContext): View {
  return sceneExplore(el, ctx, packOf<Pack>(ctx).explore);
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
  renderChallenge: sceneChallenge,
  describeAnswer: (q, answer) => {
    if (answer === null) return 'nothing yet';
    if (typeof answer === 'string') return answer;
    if (!answer.length) return 'nothing yet';
    return q.kind === 'open' ? `${answer.join(' ')}?` : answer.join(' and ');
  },
  async demonstrate(el, q, ctx) {
    const { root, box } = frame(el, q);
    const view: View = { destroy: () => root.remove() };
    await sleep(400);
    if (!root.isConnected) return view;
    if (q.kind === 'open') {
      box.append(h('p', { class: 'text-center font-display font-bold text-2xl bg-emerald-50 border-4 border-mint rounded-2xl p-4', role: 'demo-answer', text: q.target }));
      if (ctx.autoRead) say(ctx, q.target);
    } else if (q.kind === 'question') {
      const ticks = tickCards(box, q.options, () => {});
      for (const b of ticks.btns) b.disabled = true;
      for (const t of q.targets) ticks.on.add(t);
      ticks.paint();
      ctx.sfx.tick();
      if (ctx.autoRead) say(ctx, q.note);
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
