import type { ChallengeView, ToyContext, ToyEngine, View } from '../../../core/types';
import type { whoseViewPack, ViewAnswer, ViewQuestion } from '../../../packs/gp/whoseView';
import { packOf } from '../../../core/contentPack';
import { createChoiceCards } from '../../../ui/kit/choiceCards';
import { createDragSort } from '../../../ui/kit/dragSort';
import { tickCards } from '../sourceSleuth/engine';
import { h } from '../../../ui/dom';

export type { ViewQuestion, ViewAnswer };

type Pack = typeof whoseViewPack;
const say = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };
const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));
const WRAP = 'flex flex-col items-center gap-3 w-full min-w-0 max-w-[640px] mx-auto';
const BTN = 'toy-btn font-display font-bold rounded-2xl min-h-14 w-full px-4 py-2 bg-white border-4 border-sand text-lg text-left cursor-pointer';
const strip = (t: string) => t.replace(/^\S+\s/, '');
function pop(el: HTMLElement) { el.classList.remove('kit-pop'); void el.offsetWidth; el.classList.add('kit-pop'); }
const title = (t: string) => h('div', { class: 'font-display text-2xl font-bold text-ocean', text: t });
const verdictBox = (text: string, tall = 'min-h-14') => h('p', { class: `text-center text-lg font-bold ${tall} w-full`, role: 'verdict', attrs: { 'aria-live': 'polite' }, text });
const nextBtn = () => h('button', { class: 'toy-btn font-display font-bold rounded-2xl min-h-14 px-6 bg-mint text-white text-lg cursor-pointer hidden', role: 'next', text: 'Next ➡️', attrs: { type: 'button' } });

/** Run a list of rounds one by one. `draw` fills the stage; call `done()` when the round is finished. */
function rounder(count: number, ctx: ToyContext, draw: (i: number, stage: HTMLElement, out: HTMLElement, done: () => void) => void, intro: string) {
  let round = 0;
  const out = verdictBox(intro);
  const stage = h('div', { class: 'flex flex-col gap-3 w-full' });
  const next = nextBtn();
  const show = () => { next.classList.add('hidden'); out.textContent = intro; stage.replaceChildren(); draw(round, stage, out, () => {
    if (round === count - 1) { ctx.sfx.success(); ctx.celebrate(); } else next.classList.remove('hidden');
  }); };
  next.addEventListener('click', () => { round++; show(); });
  show();
  return { stage, out, next };
}

/** Grade 1: a scene with three people or choices. Tap all three to see each view, then go on. */
function exploreScenes(set: Pack['explore'][1], ctx: ToyContext): HTMLElement {
  const r = rounder(set.rounds.length, ctx, (i, stage, out, done) => {
    const round = set.rounds[i];
    const tapped = new Set<number>();
    stage.append(
      h('div', { class: 'text-6xl text-center', text: round.emoji, attrs: { 'aria-hidden': 'true' } }),
      h('p', { class: 'font-display text-xl font-bold text-center bg-sand/40 rounded-2xl px-4 py-3', role: 'scene', text: round.scene }),
      ...round.items.map((it, k) => {
        const b = h('button', { class: BTN, role: 'line', text: it.label, attrs: { type: 'button' } });
        b.addEventListener('click', () => {
          out.textContent = it.verdict;
          pop(b);
          b.classList.add(/Not fair/.test(it.verdict) ? 'border-amber-toy' : 'border-mint');
          ctx.sfx.tick();
          if (ctx.autoRead) say(ctx, strip(it.verdict));
          tapped.add(k);
          if (tapped.size === round.items.length) done();
        });
        return b;
      }));
  }, set.intro);
  return h('div', { class: WRAP }, title(set.title), r.stage, r.out, r.next);
}

/** Grade 2: judge a sentence (fact or opinion), then find who is missing from a story. */
function exploreJudge(set: Pack['explore'][2], ctx: ToyContext): HTMLElement {
  const r = rounder(set.rounds.length, ctx, (i, stage, out, done) => {
    const round = set.rounds[i];
    if (round.type === 'judge') {
      const btn = (label: string, isFact: boolean) => {
        const b = h('button', { class: 'toy-btn font-display font-bold rounded-2xl min-h-16 flex-1 px-4 py-2 bg-white border-4 border-sand text-xl cursor-pointer', role: 'judge', text: label, attrs: { type: 'button' } });
        b.addEventListener('click', () => {
          pop(b);
          ctx.sfx.tick();
          if (isFact === round.fact) {
            b.classList.add('border-mint');
            out.textContent = `✅ Yes! ${round.why}`;
            if (ctx.autoRead) say(ctx, round.why);
            done();
          } else {
            b.classList.add('border-amber-toy');
            out.textContent = '🤔 Hmm. Can we check it? Try the other one.';
          }
        });
        return b;
      };
      stage.append(
        h('div', { class: 'text-6xl text-center', text: '🔍', attrs: { 'aria-hidden': 'true' } }),
        h('p', { class: 'font-display text-xl font-bold text-center bg-sand/40 rounded-2xl px-4 py-3', role: 'statement', text: round.text }),
        h('div', { class: 'flex gap-3 w-full' }, btn('✅ Fact', true), btn('💭 Opinion', false)));
      return;
    }
    const who = h('button', { class: 'toy-btn font-display font-bold rounded-2xl min-h-14 w-full px-4 py-2 bg-white border-4 border-dashed border-ocean text-lg cursor-pointer', role: 'who', text: '❓ Who else should we ask?', attrs: { type: 'button' } });
    who.addEventListener('click', () => {
      who.textContent = `👂 ${round.missing}`;
      who.classList.remove('border-dashed'); who.classList.add('border-mint');
      out.textContent = `🤔 ${round.why}`;
      pop(who);
      ctx.sfx.tick();
      if (ctx.autoRead) say(ctx, round.why);
      done();
    });
    stage.append(
      h('div', { class: 'text-6xl text-center', text: round.emoji, attrs: { 'aria-hidden': 'true' } }),
      h('p', { class: 'font-display text-xl font-bold text-center bg-sand/40 rounded-2xl px-4 py-3', role: 'statement', text: round.setting }),
      ...round.heard.map(l => h('p', { class: 'font-display text-lg font-bold bg-sand/40 rounded-2xl px-4 py-2 text-center', text: l })), who);
  }, set.intro);
  return h('div', { class: WRAP }, title(set.title), r.stage, r.out, r.next);
}

/** Grade 3: tap a topic and two place cards open side by side, tagged Same or Different. */
function exploreCompare(set: Pack['explore'][3], ctx: ToyContext): HTMLElement {
  const out = verdictBox(set.intro, 'min-h-16');
  const cards = h('div', { class: 'flex gap-3 w-full min-h-28', role: 'cards' });
  const seen = new Set<number>();
  const chips = set.topics.map((t, i) => {
    const b = h('button', { class: 'toy-btn font-display font-bold rounded-2xl min-h-14 w-full px-3 py-2 bg-white border-4 border-sand text-lg cursor-pointer', role: 'line', text: t.topic, attrs: { type: 'button' } });
    b.addEventListener('click', () => {
      const card = (name: string, text: string) => h('div', { class: `flex-1 min-w-0 rounded-2xl border-4 p-3 text-center font-display ${t.same ? 'border-mint bg-emerald-50' : 'border-amber-toy bg-amber-50'}` },
        h('div', { class: 'font-bold', text: name }), h('div', { text }));
      cards.replaceChildren(card(set.a, t.a), card(set.b, t.b));
      pop(cards);
      out.textContent = `${t.same ? '✅' : '↔️'} ${t.verdict}`;
      b.classList.add(t.same ? 'border-mint' : 'border-amber-toy');
      ctx.sfx.tick();
      if (ctx.autoRead) say(ctx, t.verdict);
      seen.add(i);
      if (seen.size === set.topics.length) { ctx.sfx.success(); ctx.celebrate(); }
    });
    return b;
  });
  return h('div', { class: WRAP }, title(set.title), h('div', { class: 'grid grid-cols-2 gap-2 w-full' }, ...chips), cards, out);
}

function explore(el: HTMLElement, ctx: ToyContext): View {
  const ex = packOf<Pack>(ctx).explore;
  const root = ctx.stage === 1 ? exploreScenes(ex[1], ctx) : ctx.stage === 2 ? exploreJudge(ex[2], ctx) : exploreCompare(ex[3], ctx);
  el.append(root);
  return { destroy: () => root.remove() };
}

function body(el: HTMLElement, q: ViewQuestion): { root: HTMLElement; box: HTMLElement } {
  const box = h('div', { class: 'w-full min-w-0' });
  const lines = q.lines.map(l => h('p', { class: 'font-display text-lg font-bold bg-sand/40 rounded-2xl px-4 py-2 w-full text-center', text: l }));
  const root = h('div', { class: `${WRAP} gap-4` },
    h('div', { class: 'text-6xl', text: q.emoji, attrs: { 'aria-hidden': 'true' } }), ...lines, box);
  el.append(root);
  return { root, box };
}

function renderChallenge(el: HTMLElement, q: ViewQuestion, ctx: ToyContext): ChallengeView<ViewAnswer> {
  const { root, box } = body(el, q);
  if ('items' in q) {
    const sorter = createDragSort(box, { items: q.items, bins: q.bins, onDrop: () => ctx.sfx.tick(), tick: () => ctx.sfx.tick() });
    return { getAnswer: () => sorter.placed(), hasAnswer: () => Object.keys(sorter.placed()).length === q.items.length, reset: () => sorter.reset(), destroy: () => root.remove() };
  }
  if ('targets' in q) {
    const ticks = tickCards(box, q.options, () => ctx.sfx.tick());
    return { getAnswer: () => ticks.value(), hasAnswer: () => ticks.value().length > 0, reset: () => ticks.reset(), destroy: () => root.remove() };
  }
  const cards = createChoiceCards(box, { options: q.options.map(o => ({ id: o, label: o })), onSelect: () => ctx.sfx.tick() });
  return { getAnswer: () => cards.selected(), reset: () => cards.reset(), destroy: () => root.remove() };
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
  explore,
  renderChallenge,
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
