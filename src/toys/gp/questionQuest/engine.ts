import type { ChallengeView, ToyContext, ToyEngine, View } from '../../../core/types';
import type { questionQuestPack, QuestQuestion } from '../../../packs/gp/questionQuest';
import { packOf } from '../../../core/contentPack';
import { createChoiceCards } from '../../../ui/kit/choiceCards';
import { h } from '../../../ui/dom';

export type { QuestQuestion };

const say = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };
const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));

/** Explore: tap each line and hear what it is. The sentences are their own set, not the Challenge ones. */
function explore(el: HTMLElement, ctx: ToyContext): View {
  const set = packOf<typeof questionQuestPack>(ctx).explore[ctx.stage];
  const out = h('p', { class: 'text-center text-lg font-bold min-h-14 w-full', role: 'verdict', attrs: { 'aria-live': 'polite' }, text: set.intro });
  const tapped = new Set<number>();
  const rows = set.items.map((it, i) => {
    const b = h('button', { class: 'toy-btn font-display font-bold rounded-2xl min-h-14 w-full px-4 py-2 bg-white border-4 border-sand text-lg text-left cursor-pointer', role: 'line', text: it.text, attrs: { type: 'button' } });
    b.addEventListener('click', () => {
      out.textContent = it.verdict;
      b.classList.remove('kit-pop'); void b.offsetWidth; b.classList.add('kit-pop');
      b.classList.add(it.good === false ? 'border-amber-toy' : 'border-mint');
      ctx.sfx.tick();
      if (ctx.autoRead) say(ctx, `${it.text} ${it.verdict.replace(/^\S+\s/, '')}`);
      tapped.add(i);
      if (tapped.size === set.items.length) { ctx.sfx.success(); ctx.celebrate(); }
    });
    return b;
  });
  const root = h('div', { class: 'flex flex-col items-center gap-3 w-full min-w-0 max-w-[640px] mx-auto' },
    h('div', { class: 'font-display text-2xl font-bold text-ocean', text: set.title }), ...rows, out);
  el.append(root);
  return { destroy: () => root.remove() };
}

function body(el: HTMLElement, q: QuestQuestion): { root: HTMLElement; box: HTMLElement } {
  const box = h('div', { class: 'w-full min-w-0' });
  const root = h('div', { class: 'flex flex-col items-center gap-4 w-full min-w-0 max-w-[640px] mx-auto' },
    h('div', { class: 'text-6xl', text: q.emoji, attrs: { 'aria-hidden': 'true' } }), box);
  el.append(root);
  return { root, box };
}

function renderChallenge(el: HTMLElement, q: QuestQuestion, ctx: ToyContext): ChallengeView<string | null> {
  const { root, box } = body(el, q);
  const cards = createChoiceCards(box, { options: q.options.map(o => ({ id: o, label: o })), onSelect: () => ctx.sfx.tick() });
  return { getAnswer: () => cards.selected(), reset: () => cards.reset(), destroy: () => root.remove() };
}

export const questionQuestEngine: ToyEngine<QuestQuestion, string | null> = {
  meta: {
    id: 'questionQuest', subject: 'gp', stages: [1, 2, 3], title: 'Question Quest', icon: '❓',
    objective: {
      1: 'Ask simple questions about a topic and tell a question from a statement.',
      2: 'Pick the question that fits a topic.',
      3: 'Ask open questions that need more than yes or no.',
    },
  },
  explore,
  renderChallenge,
  describeAnswer: (_q, answer) => (answer === null ? 'nothing yet' : answer),
  async demonstrate(el, q, ctx) {
    const { root, box } = body(el, q);
    const cards = createChoiceCards(box, { options: q.options.map(o => ({ id: o, label: o })) });
    cards.setLocked(true);
    const view: View = { destroy: () => root.remove() };
    await sleep(400);
    if (!root.isConnected) return view;
    cards.highlight(q.target, 'correct');
    ctx.sfx.tick();
    if (ctx.autoRead) say(ctx, `This one: ${q.target}`);
    await sleep(800);
    return view;
  },
};
