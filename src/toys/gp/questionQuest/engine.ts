import type { ChallengeView, ToyContext, ToyEngine, View } from '../../../core/types';
import type { questionQuestPack, QuestAnswer, QuestQuestion } from '../../../packs/gp/questionQuest';
import { packOf } from '../../../core/contentPack';
import { createDragSort } from '../../../ui/kit/dragSort';
import { createTiles } from '../../../ui/kit/tiles';
import { h } from '../../../ui/dom';

export type { QuestQuestion, QuestAnswer };

type Pack = typeof questionQuestPack;
const say = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };
const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));
const LINE = 'toy-btn font-display font-bold rounded-2xl min-h-14 w-full px-4 py-2 bg-white border-4 border-sand text-lg text-left cursor-pointer';
const WRAP = 'flex flex-col items-center gap-3 w-full min-w-0 max-w-[640px] mx-auto';

function pop(el: HTMLElement) { el.classList.remove('kit-pop'); void el.offsetWidth; el.classList.add('kit-pop'); }

/** Grade 1: tap a line to finish it with ? or a full stop. */
function exploreMarks(set: Pack['explore'][1], ctx: ToyContext): HTMLElement {
  const out = h('p', { class: 'text-center text-lg font-bold min-h-14 w-full', role: 'verdict', attrs: { 'aria-live': 'polite' }, text: set.intro });
  const done = new Set<number>();
  const rows = set.items.map((it, i) => {
    const b = h('button', { class: LINE, role: 'line', text: it.text, attrs: { type: 'button' } });
    b.addEventListener('click', () => {
      b.textContent = it.text + it.mark;
      out.textContent = it.verdict;
      pop(b);
      b.classList.add(it.mark === '?' ? 'border-ocean' : 'border-mint');
      ctx.sfx.tick();
      if (ctx.autoRead) say(ctx, `${it.text}${it.mark} ${it.verdict.replace(/^\S+\s/, '')}`);
      done.add(i);
      if (done.size === set.items.length) { ctx.sfx.success(); ctx.celebrate(); }
    });
    return b;
  });
  return h('div', { class: WRAP }, h('div', { class: 'font-display text-2xl font-bold text-ocean', text: set.title }), ...rows, out);
}

/** Grade 2: tap a topic; the questions that fit it light up and the rest fade. */
function exploreTopics(set: Pack['explore'][2], ctx: ToyContext): HTMLElement {
  const out = h('p', { class: 'text-center text-lg font-bold min-h-14 w-full', role: 'verdict', attrs: { 'aria-live': 'polite' }, text: set.intro });
  const lines = set.items.map(it => h('div', { class: 'font-display font-bold rounded-2xl min-h-14 w-full px-4 py-3 bg-white border-4 border-sand text-lg transition-opacity', role: 'line', text: it.text }));
  const tried = new Set<string>();
  const chips = set.topics.map(t => {
    const b = h('button', { class: 'toy-btn font-display font-bold rounded-2xl min-h-14 flex-1 px-3 bg-sky-100 border-4 border-sky-200 text-lg cursor-pointer', role: 'topic', text: t.label, attrs: { type: 'button' } });
    b.addEventListener('click', () => {
      set.items.forEach((it, i) => {
        const fit = it.topic === t.id;
        lines[i].classList.toggle('border-mint', fit);
        lines[i].classList.toggle('bg-emerald-50', fit);
        lines[i].classList.toggle('border-sand', !fit);
        lines[i].classList.toggle('opacity-40', !fit);
        if (fit) pop(lines[i]);
      });
      out.textContent = `👍 These questions are about ${t.label.replace(/^\S+\s/, '').toLowerCase()}.`;
      ctx.sfx.tick();
      if (ctx.autoRead) say(ctx, out.textContent.replace(/^\S+\s/, ''));
      tried.add(t.id);
      if (tried.size === set.topics.length) { ctx.sfx.success(); ctx.celebrate(); }
    });
    return b;
  });
  return h('div', { class: WRAP }, h('div', { class: 'font-display text-2xl font-bold text-ocean', text: set.title }),
    h('div', { class: 'flex gap-2 w-full' }, ...chips), ...lines, out);
}

/** Grade 3: tap a starter word; see its question and how long the answer is. */
function exploreStarters(set: Pack['explore'][3], ctx: ToyContext): HTMLElement {
  const out = h('p', { class: 'text-center text-lg font-bold min-h-24 w-full', role: 'verdict', attrs: { 'aria-live': 'polite' }, text: set.intro });
  const tried = new Set<string>();
  const btns = set.starters.map(s => {
    const b = h('button', { class: 'toy-btn font-display font-bold rounded-2xl min-h-14 px-3 bg-white border-4 border-sand text-xl cursor-pointer', role: 'starter', text: s.word, attrs: { type: 'button' } });
    b.addEventListener('click', () => {
      const kind = s.open ? '🌟 Open: it needs a longer answer.' : '✅ Yes or no: one word is enough.';
      out.textContent = `${s.example} → "${s.reply}" ${kind}`;
      pop(b);
      b.classList.add(s.open ? 'border-mint' : 'border-ocean');
      ctx.sfx.tick();
      if (ctx.autoRead) say(ctx, `${s.example} ${s.reply} ${kind.replace(/^\S+\s/, '')}`);
      tried.add(s.word);
      if (tried.size === set.starters.length) { ctx.sfx.success(); ctx.celebrate(); }
    });
    return b;
  });
  return h('div', { class: WRAP }, h('div', { class: 'font-display text-2xl font-bold text-ocean', text: set.title }),
    h('div', { class: 'grid grid-cols-3 gap-2 w-full' }, ...btns), out);
}

function explore(el: HTMLElement, ctx: ToyContext): View {
  const ex = packOf<Pack>(ctx).explore;
  const root = ctx.stage === 1 ? exploreMarks(ex[1], ctx) : ctx.stage === 2 ? exploreTopics(ex[2], ctx) : exploreStarters(ex[3], ctx);
  el.append(root);
  return { destroy: () => root.remove() };
}

function frame(el: HTMLElement, q: QuestQuestion): { root: HTMLElement; box: HTMLElement } {
  const box = h('div', { class: 'w-full min-w-0' });
  const root = h('div', { class: `${WRAP} gap-4` }, h('div', { class: 'text-6xl', text: q.emoji, attrs: { 'aria-hidden': 'true' } }), box);
  el.append(root);
  return { root, box };
}

function renderChallenge(el: HTMLElement, q: QuestQuestion, ctx: ToyContext): ChallengeView<QuestAnswer> {
  const { root, box } = frame(el, q);
  if (q.kind === 'open') {
    const tiles = createTiles(box, { tiles: q.words, slots: q.words.length, onTileTap: () => ctx.sfx.tick() });
    return { getAnswer: () => tiles.value(), hasAnswer: () => tiles.value().length === q.words.length, reset: () => tiles.reset(), destroy: () => root.remove() };
  }
  const sorter = createDragSort(box, { items: q.items, bins: q.bins, onDrop: () => ctx.sfx.tick(), tick: () => ctx.sfx.tick() });
  return { getAnswer: () => sorter.placed(), hasAnswer: () => Object.keys(sorter.placed()).length === q.items.length, reset: () => sorter.reset(), destroy: () => root.remove() };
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
  explore,
  renderChallenge,
  describeAnswer: (q, answer) => {
    if (answer === null) return 'nothing yet';
    if (Array.isArray(answer)) return answer.length ? `${answer.join(' ')}?` : 'nothing yet';
    const n = Object.keys(answer).length;
    return n ? `${n} of ${q.kind === 'open' ? 0 : q.items.length} cards sorted` : 'nothing yet';
  },
  async demonstrate(el, q, ctx) {
    const { root, box } = frame(el, q);
    const view: View = { destroy: () => root.remove() };
    await sleep(400);
    if (!root.isConnected) return view;
    if (q.kind === 'open') {
      box.append(h('p', { class: 'text-center font-display font-bold text-2xl bg-emerald-50 border-4 border-mint rounded-2xl p-4', role: 'demo-answer', text: q.target }));
      if (ctx.autoRead) say(ctx, q.target);
    } else {
      box.append(h('div', { class: 'grid grid-cols-2 gap-3 w-full' }, ...q.bins.map(b =>
        h('div', { class: 'flex flex-col gap-2 rounded-2xl border-4 border-mint bg-emerald-50 p-2', role: 'demo-bin' },
          h('div', { class: 'font-display font-bold text-center text-base', text: `${b.emoji} ${b.label}` }),
          ...q.items.filter(i => q.correct[i.id] === b.id).map(i => h('div', { class: 'bg-white rounded-xl p-2 text-center font-display font-bold text-base', text: i.label }))))));
      ctx.sfx.tick();
      if (ctx.autoRead) say(ctx, q.note);
    }
    await sleep(800);
    return view;
  },
};
