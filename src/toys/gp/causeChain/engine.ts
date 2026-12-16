import type { ChallengeView, ToyContext, ToyEngine, View } from '../../../core/types';
import type { causeChainPack, ChainAnswer, ChainQuestion } from '../../../packs/gp/causeChain';
import { packOf } from '../../../core/contentPack';
import { createChoiceCards } from '../../../ui/kit/choiceCards';
import { createTiles } from '../../../ui/kit/tiles';
import { tickCards } from '../sourceSleuth/engine';
import { h } from '../../../ui/dom';

export type { ChainQuestion, ChainAnswer };

type Pack = typeof causeChainPack;
const say = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };
const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));
const WRAP = 'flex flex-col items-center gap-3 w-full min-w-0 max-w-[640px] mx-auto';
const BOX = 'font-display text-xl font-bold text-center bg-sand/40 rounded-2xl px-4 py-3';
const strip = (t: string) => t.replace(/^\S+\s/, '');
function pop(el: HTMLElement) { el.classList.remove('kit-pop'); void el.offsetWidth; el.classList.add('kit-pop'); }
const title = (t: string) => h('div', { class: 'font-display text-2xl font-bold text-ocean', text: t });
const verdictBox = (text: string, tall = 'min-h-14') => h('p', { class: `text-center text-lg font-bold ${tall} w-full`, role: 'verdict', attrs: { 'aria-live': 'polite' }, text });
const nextBtn = () => h('button', { class: 'toy-btn font-display font-bold rounded-2xl min-h-14 px-6 bg-mint text-white text-lg cursor-pointer hidden', role: 'next', text: 'Next ➡️', attrs: { type: 'button' } });

/** Grade 1: six flip cards. Front is a choice, back is the reason. Flip them all to finish. */
function exploreFlip(set: Pack['explore'][1], ctx: ToyContext): HTMLElement {
  const out = verdictBox(set.intro);
  const flipped = new Set<number>();
  const cards = set.cards.map((c, i) => {
    const b = h('button', { class: 'toy-btn font-display font-bold rounded-2xl min-h-24 w-full px-3 py-2 bg-white border-4 border-sand text-lg cursor-pointer', role: 'line', text: c.front, attrs: { type: 'button' } });
    b.addEventListener('click', () => {
      if (flipped.has(i)) return;
      flipped.add(i);
      b.textContent = `💬 ${c.back}`;
      b.classList.replace('border-sand', 'border-mint');
      pop(b);
      ctx.sfx.tick();
      out.textContent = `${strip(c.front)} ${c.back}`;
      if (ctx.autoRead) say(ctx, `${strip(c.front)} ${c.back}`);
      if (flipped.size === set.cards.length) { ctx.sfx.success(); ctx.celebrate(); }
    });
    return b;
  });
  return h('div', { class: WRAP }, title(set.title), h('div', { class: 'grid grid-cols-2 gap-2 w-full' }, ...cards), out);
}

/** Grade 2: three event cards in a mixed order. Tap them in the order things happen. */
function exploreOrder(set: Pack['explore'][2], ctx: ToyContext): HTMLElement {
  let round = 0;
  const out = verdictBox(set.intro);
  const stage = h('div', { class: 'flex flex-col gap-3 w-full' });
  const next = nextBtn();
  const draw = () => {
    const r = set.rounds[round];
    let want = 0;
    next.classList.add('hidden');
    out.textContent = set.intro;
    const view = [r.steps[2], r.steps[0], r.steps[1]];
    stage.replaceChildren(
      h('div', { class: 'text-6xl text-center', text: r.emoji, attrs: { 'aria-hidden': 'true' } }),
      h('p', { class: BOX, role: 'scene', text: r.cause }),
      ...view.map(step => {
        const b = h('button', { class: 'toy-btn font-display font-bold rounded-2xl min-h-14 w-full px-4 py-2 bg-white border-4 border-sand text-lg text-left cursor-pointer', role: 'line', text: step, attrs: { type: 'button' } });
        b.addEventListener('click', () => {
          if (b.dataset.done) return;
          if (step === r.steps[want]) {
            want++;
            b.dataset.done = '1';
            b.textContent = `${want}. ${step}`;
            b.classList.replace('border-sand', 'border-mint');
            pop(b);
            ctx.sfx.tick();
            out.textContent = want === r.steps.length ? '⛓️ Each thing led to the next one!' : '👍 Yes! What happens next?';
            if (want === r.steps.length) {
              if (ctx.autoRead) say(ctx, 'Each thing led to the next one.');
              if (round === set.rounds.length - 1) { ctx.sfx.success(); ctx.celebrate(); } else next.classList.remove('hidden');
            }
          } else {
            pop(b);
            out.textContent = '🤔 Hmm, what comes before this? Try another card.';
          }
        });
        return b;
      }));
  };
  next.addEventListener('click', () => { round++; draw(); });
  draw();
  return h('div', { class: WRAP }, title(set.title), stage, out, next);
}

/** Grade 3: pick a topic, then tap Next to reveal each effect. Local effects come first, global ones later. */
function exploreRipples(set: Pack['explore'][3], ctx: ToyContext): HTMLElement {
  const out = verdictBox(set.intro, 'min-h-16');
  const chainBox = h('div', { class: 'flex flex-col gap-2 w-full min-h-28', role: 'cards' });
  const more = h('button', { class: 'toy-btn font-display font-bold rounded-2xl min-h-14 w-full px-4 bg-mint text-white text-lg cursor-pointer hidden', role: 'next', text: 'Next effect ➡️', attrs: { type: 'button' } });
  const seen = new Set<number>();
  let cur = -1;
  let shown = 0;
  const start = (i: number) => {
    cur = i; shown = 0;
    const c = set.chains[i];
    chainBox.replaceChildren(h('p', { class: BOX, text: c.start }));
    more.classList.remove('hidden');
    out.textContent = 'What happens next?';
    pop(chainBox);
  };
  more.addEventListener('click', () => {
    const c = set.chains[cur];
    const l = c.links[shown++];
    const local = l.scope === 'local';
    chainBox.append(h('p', { class: `font-display font-bold rounded-2xl border-4 px-4 py-2 text-center ${local ? 'border-mint bg-emerald-50' : 'border-ocean bg-sky-50'}`, role: 'link', text: `${local ? '📍' : '🌍'} ${l.text}` }));
    out.textContent = local ? '📍 Local: it happens close to home.' : '🌍 Global: it reaches far away.';
    ctx.sfx.tick();
    if (ctx.autoRead) say(ctx, strip(l.text));
    if (shown === c.links.length) {
      more.classList.add('hidden');
      seen.add(cur);
      if (seen.size === set.chains.length) { ctx.sfx.success(); ctx.celebrate(); }
    }
  });
  const chips = set.chains.map((c, i) => {
    const b = h('button', { class: 'toy-btn font-display font-bold rounded-2xl min-h-14 w-full px-3 py-2 bg-white border-4 border-sand text-lg cursor-pointer', role: 'line', text: c.topic, attrs: { type: 'button' } });
    b.addEventListener('click', () => start(i));
    return b;
  });
  return h('div', { class: WRAP }, title(set.title), h('div', { class: 'grid grid-cols-3 gap-2 w-full' }, ...chips), chainBox, more, out);
}

function explore(el: HTMLElement, ctx: ToyContext): View {
  const ex = packOf<Pack>(ctx).explore;
  const root = ctx.stage === 1 ? exploreFlip(ex[1], ctx) : ctx.stage === 2 ? exploreOrder(ex[2], ctx) : exploreRipples(ex[3], ctx);
  el.append(root);
  return { destroy: () => root.remove() };
}

function body(el: HTMLElement, q: ChainQuestion): { root: HTMLElement; box: HTMLElement } {
  const box = h('div', { class: 'w-full min-w-0' });
  const lines = q.lines.map(l => h('p', { class: 'font-display text-lg font-bold bg-sand/40 rounded-2xl px-4 py-2 w-full text-center', text: l }));
  const root = h('div', { class: `${WRAP} gap-4` },
    h('div', { class: 'text-6xl', text: q.emoji, attrs: { 'aria-hidden': 'true' } }), ...lines, box);
  el.append(root);
  return { root, box };
}

function renderChallenge(el: HTMLElement, q: ChainQuestion, ctx: ToyContext): ChallengeView<ChainAnswer> {
  const { root, box } = body(el, q);
  if ('tiles' in q) {
    const tiles = createTiles(box, { tiles: q.tiles, slots: q.tiles.length, onTileTap: () => ctx.sfx.tick() });
    return { getAnswer: () => tiles.value(), hasAnswer: () => tiles.value().length === q.tiles.length, reset: () => tiles.reset(), destroy: () => root.remove() };
  }
  if ('targets' in q) {
    const ticks = tickCards(box, q.options, () => ctx.sfx.tick());
    return { getAnswer: () => ticks.value(), hasAnswer: () => ticks.value().length > 0, reset: () => ticks.reset(), destroy: () => root.remove() };
  }
  const cards = createChoiceCards(box, { options: q.options.map(o => ({ id: o, label: o })), onSelect: () => ctx.sfx.tick() });
  return { getAnswer: () => cards.selected(), reset: () => cards.reset(), destroy: () => root.remove() };
}

export const causeChainEngine: ToyEngine<ChainQuestion, ChainAnswer> = {
  meta: {
    id: 'causeChain', subject: 'gp', stages: [1, 2, 3], title: 'Cause Chain', icon: '⛓️',
    objective: {
      1: 'Choose a good reason for a choice.',
      2: 'Link a cause to its effect and weigh two choices with a reason.',
      3: 'Follow a chain of local and global effects and say which choice helps more people.',
    },
  },
  explore,
  renderChallenge,
  describeAnswer: (q, answer) => {
    if (answer === null) return 'nothing yet';
    if (typeof answer === 'string') return answer;
    return answer.length ? answer.map(strip).join(', ') : 'nothing yet';
  },
  async demonstrate(el, q, ctx) {
    const { root, box } = body(el, q);
    const view: View = { destroy: () => root.remove() };
    await sleep(400);
    if (!root.isConnected) return view;
    if ('tiles' in q) {
      const tiles = createTiles(box, { tiles: q.tiles, slots: q.tiles.length });
      tiles.fill(q.order);
      tiles.setLocked(true);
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
