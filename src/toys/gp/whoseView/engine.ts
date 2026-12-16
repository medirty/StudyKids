import type { ChallengeView, ToyContext, ToyEngine, View } from '../../../core/types';
import type { whoseViewPack, ViewQuestion } from '../../../packs/gp/whoseView';
import { packOf } from '../../../core/contentPack';
import { createChoiceCards } from '../../../ui/kit/choiceCards';
import { h } from '../../../ui/dom';

export type { ViewQuestion };

const say = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };
const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));

/** Read the line, pause, then read the verdict. A newer tap cancels the older reading. */
let reading = 0;
async function readTwoParts(ctx: ToyContext, first: string, second: string): Promise<void> {
  const me = ++reading;
  try {
    await ctx.speech.speak(first);
    await sleep(700);
    if (me === reading) await ctx.speech.speak(second);
  } catch { /* speech is optional */ }
}

/** Explore: tap each line and hear what it is. The lines are their own set, not the Challenge ones. */
function explore(el: HTMLElement, ctx: ToyContext): View {
  const set = packOf<typeof whoseViewPack>(ctx).explore[ctx.stage];
  const out = h('p', { class: 'text-center text-lg font-bold min-h-14 w-full', role: 'verdict', attrs: { 'aria-live': 'polite' }, text: set.intro });
  const tapped = new Set<number>();
  const rows = set.items.map((it, i) => {
    const b = h('button', { class: 'toy-btn font-display font-bold rounded-2xl min-h-14 w-full px-4 py-2 bg-white border-4 border-sand text-lg text-left cursor-pointer', role: 'line', text: it.text, attrs: { type: 'button' } });
    b.addEventListener('click', () => {
      out.textContent = it.verdict;
      b.classList.remove('kit-pop'); void b.offsetWidth; b.classList.add('kit-pop');
      b.classList.add(it.good === false ? 'border-amber-toy' : 'border-mint');
      ctx.sfx.tick();
      if (ctx.autoRead) void readTwoParts(ctx, it.text, it.verdict.replace(/^\S+\s/, ''));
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

function body(el: HTMLElement, q: ViewQuestion): { root: HTMLElement; box: HTMLElement } {
  const box = h('div', { class: 'w-full min-w-0' });
  const lines = q.lines.map(l => h('p', { class: 'font-display text-lg font-bold bg-sand/40 rounded-2xl px-4 py-2 w-full text-center', text: l }));
  const root = h('div', { class: 'flex flex-col items-center gap-4 w-full min-w-0 max-w-[640px] mx-auto' },
    h('div', { class: 'text-6xl', text: q.emoji, attrs: { 'aria-hidden': 'true' } }), ...lines, box);
  el.append(root);
  return { root, box };
}

function renderChallenge(el: HTMLElement, q: ViewQuestion, ctx: ToyContext): ChallengeView<string | null> {
  const { root, box } = body(el, q);
  const cards = createChoiceCards(box, { options: q.options.map(o => ({ id: o, label: o })), onSelect: () => ctx.sfx.tick() });
  return { getAnswer: () => cards.selected(), reset: () => cards.reset(), destroy: () => root.remove() };
}

export const whoseViewEngine: ToyEngine<ViewQuestion, string | null> = {
  meta: {
    id: 'whoseView', subject: 'gp', stages: [1, 2, 3], title: 'Whose View?', icon: '👀',
    objective: {
      1: 'Notice that people see things differently, match a view to a person and say what is fair.',
      2: 'Sort facts and opinions, and spot a view that is missing from a story.',
      3: 'Compare two places or ways of life: what is the same and what is different.',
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
