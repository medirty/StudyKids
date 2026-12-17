import type { ChallengeView, ToyContext, ToyEngine, View } from '../../../core/types';
import type { teamUpPack, TeamAnswer, TeamQuestion } from '../../../packs/gp/teamUp';
import { packOf } from '../../../core/contentPack';
import { createChoiceCards } from '../../../ui/kit/choiceCards';
import { createDragSort } from '../../../ui/kit/dragSort';
import { tickCards } from '../sourceSleuth/engine';
import { h } from '../../../ui/dom';

export type { TeamQuestion, TeamAnswer };

type Pack = typeof teamUpPack;
const say = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };
const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));
const WRAP = 'flex flex-col items-center gap-3 w-full min-w-0 max-w-[640px] mx-auto';
const BOX = 'font-display text-xl font-bold text-center bg-sand/40 rounded-2xl px-4 py-3';
const CHIP = 'toy-btn font-display font-bold rounded-2xl min-h-14 w-full px-4 py-2 bg-white border-4 border-sand text-lg cursor-pointer';
function pop(el: HTMLElement) { el.classList.remove('kit-pop'); void el.offsetWidth; el.classList.add('kit-pop'); }
const title = (t: string) => h('div', { class: 'font-display text-2xl font-bold text-ocean', text: t });
const verdictBox = (text: string, tall = 'min-h-14') => h('p', { class: `text-center text-lg font-bold ${tall} w-full`, role: 'verdict', attrs: { 'aria-live': 'polite' }, text });

/** Grade 1: three friends take turns. The star shows whose turn it is; tap that friend to hear their job. */
function exploreStar(set: Pack['explore'][1], ctx: ToyContext): HTMLElement {
  const out = verdictBox(set.intro, 'min-h-16');
  let turn = 0;
  const btns = set.friends.map((f, i) => {
    const b = h('button', { class: `${CHIP} flex flex-col items-center`, role: 'line', attrs: { type: 'button' } });
    b.addEventListener('click', () => {
      if (turn >= set.friends.length) return;
      if (i !== turn) { out.textContent = set.wait; return; }
      pop(b);
      ctx.sfx.tick();
      out.textContent = `💬 ${f}: "${set.says[i]}"`;
      if (ctx.autoRead) say(ctx, set.says[i]);
      b.classList.replace('border-sand', 'border-mint');
      turn++;
      if (turn === set.friends.length) { out.textContent += ` ${set.done}`; ctx.sfx.success(); ctx.celebrate(); }
      paint();
    });
    return b;
  });
  const paint = () => btns.forEach((b, i) => {
    const doneNow = i < turn;
    b.replaceChildren(
      h('span', { class: 'text-3xl', text: i === turn ? '⭐' : doneNow ? '✅' : '👂', attrs: { 'aria-hidden': 'true' } }),
      h('span', { text: set.friends[i] }));
  });
  paint();
  return h('div', { class: WRAP }, title(set.title), h('div', { class: 'grid grid-cols-3 gap-2 w-full' }, ...btns), out);
}

/** Grade 2: pick who is listening, then tap the words that fit that listener. */
function exploreListener(set: Pack['explore'][2], ctx: ToyContext): HTMLElement {
  const out = verdictBox(set.intro, 'min-h-16');
  const stage = h('div', { class: 'flex flex-col gap-2 w-full min-h-28', role: 'cards' });
  const done = new Set<number>();
  const show = (i: number) => {
    const r = set.rounds[i];
    const chips = (i % 2 === 0 ? [r.right, r.other] : [r.other, r.right]).map(text => {
      const b = h('button', { class: CHIP, role: 'tick', text, attrs: { type: 'button' } });
      b.addEventListener('click', () => {
        if (done.has(i)) return;
        pop(b);
        if (text === r.right) {
          done.add(i);
          b.classList.replace('border-sand', 'border-mint');
          ctx.sfx.tick();
          out.textContent = `🌟 ${r.why}`;
          if (ctx.autoRead) say(ctx, r.why);
          if (done.size === set.rounds.length) { ctx.sfx.success(); ctx.celebrate(); }
        } else {
          out.textContent = '🤔 Hmm, think about who is listening. Try the other one.';
        }
      });
      return b;
    });
    stage.replaceChildren(...chips);
    pop(stage);
  };
  // Each button is one listener: it shows the next unfinished message for that listener.
  const listeners = set.listeners.map(l => {
    const b = h('button', { class: CHIP, role: 'line', text: l.label, attrs: { type: 'button' } });
    b.addEventListener('click', () => {
      const i = set.rounds.findIndex((r, idx) => r.listener === l.id && !done.has(idx));
      ctx.sfx.tick();
      if (i < 0) { out.textContent = '✅ You found all the words for this listener. Try the other one!'; return; }
      out.textContent = `Who is listening? ${l.label}. Which words fit?`;
      show(i);
    });
    return b;
  });
  return h('div', { class: WRAP }, title(set.title), h('div', { class: 'grid grid-cols-2 gap-2 w-full' }, ...listeners), stage, out);
}

/** Grade 3: tap a teammate's idea, hear a polite reply, and it joins the plan board. */
function explorePlan(set: Pack['explore'][3], ctx: ToyContext): HTMLElement {
  const out = verdictBox(set.intro, 'min-h-16');
  const board = h('div', { class: 'flex flex-col gap-2 w-full min-h-20 rounded-2xl border-4 border-dashed border-sand p-2', role: 'cards' },
    h('div', { class: 'font-display font-bold text-center', text: `📋 ${set.project}` }));
  const added = new Set<number>();
  const ideas = set.ideas.map((it, i) => {
    const b = h('button', { class: CHIP, role: 'line', text: `${it.who}: ${it.idea}`, attrs: { type: 'button' } });
    b.addEventListener('click', () => {
      if (added.has(i)) return;
      added.add(i);
      pop(b);
      b.classList.replace('border-sand', 'border-mint');
      b.disabled = true;
      ctx.sfx.tick();
      out.textContent = `💬 ${it.reply}`;
      if (ctx.autoRead) say(ctx, it.reply);
      board.append(h('div', { class: 'bg-emerald-50 border-4 border-mint rounded-xl p-2 text-center font-display font-bold', role: 'link', text: `✔️ ${it.idea}` }));
      pop(board);
      if (added.size === set.ideas.length) { out.textContent += ` ${set.plan}`; ctx.sfx.success(); ctx.celebrate(); }
    });
    return b;
  });
  return h('div', { class: WRAP }, title(set.title), h('div', { class: 'flex flex-col gap-2 w-full' }, ...ideas), board, out);
}

function explore(el: HTMLElement, ctx: ToyContext): View {
  const ex = packOf<Pack>(ctx).explore;
  const root = ctx.stage === 1 ? exploreStar(ex[1], ctx) : ctx.stage === 2 ? exploreListener(ex[2], ctx) : explorePlan(ex[3], ctx);
  el.append(root);
  return { destroy: () => root.remove() };
}

function body(el: HTMLElement, q: TeamQuestion): { root: HTMLElement; box: HTMLElement } {
  const box = h('div', { class: 'w-full min-w-0' });
  const lines = q.lines.map(l => h('p', { class: 'font-display text-lg font-bold bg-sand/40 rounded-2xl px-4 py-2 w-full text-center', text: l }));
  const root = h('div', { class: `${WRAP} gap-4` },
    h('div', { class: 'text-6xl', text: q.emoji, attrs: { 'aria-hidden': 'true' } }), ...lines, box);
  el.append(root);
  return { root, box };
}

function renderChallenge(el: HTMLElement, q: TeamQuestion, ctx: ToyContext): ChallengeView<TeamAnswer> {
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

export const teamUpEngine: ToyEngine<TeamQuestion, TeamAnswer> = {
  meta: {
    id: 'teamUp', subject: 'gp', stages: [1, 2, 3], title: 'Team Up', icon: '🤝',
    objective: {
      1: 'Take turns, share jobs, and tell friends in a few words.',
      2: 'Say why listening helps, fix problems kindly, and match my words to the listener.',
      3: 'Agree on a plan, share ideas politely, and use facts in a short summary.',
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
