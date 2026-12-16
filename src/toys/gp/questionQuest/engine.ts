import type { ChallengeView, ToyContext, ToyEngine, View } from '../../../core/types';
import type { questionQuestPack, QuestAnswer, QuestQuestion } from '../../../packs/gp/questionQuest';
import { packOf } from '../../../core/contentPack';
import { createChoiceCards } from '../../../ui/kit/choiceCards';
import { tickCards } from '../sourceSleuth/engine';
import { createTiles } from '../../../ui/kit/tiles';
import { h } from '../../../ui/dom';

export type { QuestQuestion, QuestAnswer };

type Pack = typeof questionQuestPack;
const say = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };
const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));
const LINE = 'toy-btn font-display font-bold rounded-2xl min-h-14 w-full px-4 py-2 bg-white border-4 border-sand text-lg text-left cursor-pointer';
const WRAP = 'flex flex-col items-center gap-3 w-full min-w-0 max-w-[640px] mx-auto';

function pop(el: HTMLElement) { el.classList.remove('kit-pop'); void el.offsetWidth; el.classList.add('kit-pop'); }

const GUESS = 'toy-btn font-display font-bold rounded-2xl min-h-14 flex-1 px-3 bg-white border-4 border-sand text-lg cursor-pointer';
const SOFT = '🤔 Not quite. Have another go!';
const wobble = (el: HTMLElement) => { el.classList.add('border-amber-toy'); setTimeout(() => el.classList.remove('border-amber-toy'), 700); pop(el); };

/** Grade 1: one line at a time. Guess question or statement, then the line gets its mark. */
function exploreMarks(set: Pack['explore'][1], ctx: ToyContext): HTMLElement {
  let i = 0;
  const out = h('p', { class: 'text-center text-lg font-bold min-h-14 w-full', role: 'verdict', attrs: { 'aria-live': 'polite' }, text: set.intro });
  const card = h('div', { class: 'font-display text-2xl font-bold text-center bg-white border-4 border-sand rounded-2xl px-4 py-6 w-full', role: 'line' });
  const log = h('div', { class: 'flex flex-col gap-1 w-full text-center text-base opacity-70', role: 'done' });
  const next = h('button', { class: 'toy-btn font-display font-bold rounded-2xl min-h-14 px-6 bg-mint text-white text-lg cursor-pointer hidden', role: 'next', text: 'Next ➡️', attrs: { type: 'button' } });
  const guesses = ([['?', '❓ Question'], ['.', '💬 Statement']] as const).map(([mark, label]) => {
    const b = h('button', { class: GUESS, role: 'guess', text: label, attrs: { type: 'button' } });
    b.addEventListener('click', () => {
      const it = set.items[i];
      if (mark !== it.mark) { out.textContent = `${SOFT} Does it ask for an answer?`; wobble(card); ctx.sfx.tick(); return; }
      card.textContent = it.text + it.mark;
      card.classList.replace('border-sand', 'border-mint');
      out.textContent = it.verdict;
      pop(card);
      ctx.sfx.tick();
      if (ctx.autoRead) say(ctx, `${it.text}${it.mark} ${it.verdict.replace(/^\S+\s/, '')}`);
      for (const g of guesses) g.disabled = true;
      log.append(h('p', { text: `${it.mark === '?' ? '❓' : '💬'} ${it.text}${it.mark}` }));
      if (i === set.items.length - 1) { ctx.sfx.success(); ctx.celebrate(); } else next.classList.remove('hidden');
    });
    return b;
  });
  const draw = () => {
    card.textContent = set.items[i].text;
    card.classList.replace('border-mint', 'border-sand');
    for (const g of guesses) g.disabled = false;
    next.classList.add('hidden');
  };
  next.addEventListener('click', () => { i++; out.textContent = set.intro; draw(); });
  draw();
  return h('div', { class: WRAP }, h('div', { class: 'font-display text-2xl font-bold text-ocean', text: set.title }),
    card, h('div', { class: 'flex gap-2 w-full' }, ...guesses), out, next, log);
}

/** Grade 2: pick a topic, then tap every question that fits it. Wrong taps wobble softly. */
function exploreTopics(set: Pack['explore'][2], ctx: ToyContext): HTMLElement {
  let active: string | null = null;
  const found = new Set<number>();
  const finished = new Set<string>();
  const out = h('p', { class: 'text-center text-lg font-bold min-h-14 w-full', role: 'verdict', attrs: { 'aria-live': 'polite' }, text: set.intro });
  const name = (id: string) => set.topics.find(t => t.id === id)!.label.replace(/^\S+\s/, '').toLowerCase();
  const chips = set.topics.map(t => {
    const b = h('button', { class: 'toy-btn font-display font-bold rounded-2xl min-h-14 flex-1 px-3 bg-sky-100 border-4 border-sky-200 text-lg cursor-pointer', role: 'topic', text: t.label, attrs: { type: 'button' } });
    b.addEventListener('click', () => {
      active = t.id;
      chips.forEach(c => c.classList.toggle('border-ocean', c === b));
      out.textContent = `👆 Tap every question about ${name(t.id)}.`;
      ctx.sfx.tick();
    });
    return b;
  });
  const lines = set.items.map((it, i) => {
    const b = h('button', { class: LINE, role: 'line', text: it.text, attrs: { type: 'button' } });
    b.addEventListener('click', () => {
      if (!active) { out.textContent = '👆 Pick a topic first.'; wobble(b); return; }
      if (found.has(i)) return;
      if (it.topic !== active) { out.textContent = `${SOFT} That one is about ${name(it.topic)}.`; wobble(b); ctx.sfx.tick(); return; }
      found.add(i);
      b.classList.replace('border-sand', 'border-mint');
      b.classList.add('bg-emerald-50');
      pop(b);
      ctx.sfx.tick();
      out.textContent = `✅ Yes! This one is about ${name(active)}.`;
      if (ctx.autoRead) say(ctx, out.textContent.replace(/^\S+\s/, ''));
      if (!set.items.every((x, k) => x.topic !== active || found.has(k))) return;
      finished.add(active);
      chips.find(c => c.classList.contains('border-ocean'))!.textContent += ' ✅';
      if (finished.size === set.topics.length) { ctx.sfx.success(); ctx.celebrate(); }
    });
    return b;
  });
  return h('div', { class: WRAP }, h('div', { class: 'font-display text-2xl font-bold text-ocean', text: set.title }),
    h('div', { class: 'flex gap-2 w-full' }, ...chips), ...lines, out);
}

/** Grade 3: tap a starter word, guess if the answer is one word or longer, then hear the reply. */
function exploreStarters(set: Pack['explore'][3], ctx: ToyContext): HTMLElement {
  let cur: (typeof set.starters)[number] | null = null;
  let curBtn: HTMLElement | null = null;
  const tried = new Set<string>();
  const out = h('p', { class: 'text-center text-lg font-bold min-h-16 w-full', role: 'verdict', attrs: { 'aria-live': 'polite' }, text: set.intro });
  const example = h('div', { class: 'font-display text-xl font-bold text-center bg-white border-4 border-sand rounded-2xl px-4 py-4 w-full min-h-16', role: 'example', text: '❔' });
  const reply = h('div', { class: 'font-display text-xl font-bold text-center bg-emerald-50 border-4 border-mint rounded-2xl px-4 py-3 w-full hidden', role: 'reply' });
  const guesses = ([[false, '☝️ One word'], [true, '🌟 Longer answer']] as const).map(([open, label]) => {
    const b = h('button', { class: GUESS, role: 'guess', text: label, attrs: { type: 'button' } });
    b.addEventListener('click', () => {
      if (!cur) { out.textContent = '👆 Tap a starter word first.'; return; }
      if (cur.open !== open) { out.textContent = `${SOFT} Think about what the answer needs.`; wobble(example); ctx.sfx.tick(); return; }
      const kind = cur.open ? '🌟 Open: it needs a longer answer.' : '✅ Yes or no: one word is enough.';
      reply.textContent = `"${cur.reply}"`;
      reply.classList.remove('hidden');
      pop(reply);
      out.textContent = kind;
      curBtn?.classList.add(cur.open ? 'border-mint' : 'border-ocean');
      ctx.sfx.tick();
      if (ctx.autoRead) say(ctx, `${cur.reply} ${kind.replace(/^\S+\s/, '')}`);
      tried.add(cur.word);
      if (tried.size === set.starters.length) { ctx.sfx.success(); ctx.celebrate(); }
    });
    return b;
  });
  const btns = set.starters.map(s => {
    const b = h('button', { class: 'toy-btn font-display font-bold rounded-2xl min-h-14 px-3 bg-white border-4 border-sand text-xl cursor-pointer', role: 'starter', text: s.word, attrs: { type: 'button' } });
    b.addEventListener('click', () => {
      cur = s; curBtn = b;
      example.textContent = s.example;
      pop(example);
      reply.classList.add('hidden');
      out.textContent = 'Will the answer be one word or longer? Guess!';
      ctx.sfx.tick();
      if (ctx.autoRead) say(ctx, s.example);
    });
    return b;
  });
  return h('div', { class: WRAP }, h('div', { class: 'font-display text-2xl font-bold text-ocean', text: set.title }),
    h('div', { class: 'grid grid-cols-3 gap-2 w-full' }, ...btns), example,
    h('div', { class: 'flex gap-2 w-full' }, ...guesses), reply, out);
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
  if (q.kind === 'question') {
    const ticks = tickCards(box, q.options, () => ctx.sfx.tick());
    return { getAnswer: () => ticks.value(), hasAnswer: () => ticks.value().length > 0, reset: () => ticks.reset(), destroy: () => root.remove() };
  }
  const cards = createChoiceCards(box, { options: q.options.map(o => ({ id: o, label: o })), onSelect: () => ctx.sfx.tick() });
  return { getAnswer: () => cards.selected(), reset: () => cards.reset(), destroy: () => root.remove() };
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
