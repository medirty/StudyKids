import type { ToyContext, ToyEngine, View } from '../../../core/types';
import type { causeChainPack, ChainAnswer, ChainQuestion } from '../../../packs/gp/causeChain';
import { packOf } from '../../../core/contentPack';
import { createChoiceCards } from '../../../ui/kit/choiceCards';
import { createTiles } from '../../../ui/kit/tiles';
import { h } from '../../../ui/dom';
import { grade1Challenge, grade1Explore, grade1Show } from './grade1';
import { grade2Challenge, grade2Explore } from './grade2';
import { sceneChallenge, sceneExplore } from './scenes';

export type { ChainQuestion, ChainAnswer };

type Pack = typeof causeChainPack;
const say = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };
const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));
const WRAP = 'flex flex-col items-center gap-3 w-full min-w-0 max-w-[640px] mx-auto';
const strip = (t: string) => t.replace(/^\S+\s/, '');
function explore(el: HTMLElement, ctx: ToyContext): View {
  const set = packOf<Pack>(ctx).explore;
  if (ctx.stage === 1) return grade1Explore(el, ctx, set[1]);
  return ctx.stage === 2 ? grade2Explore(el, ctx, set[2]) : sceneExplore(el, ctx, set);
}

function body(el: HTMLElement, q: ChainQuestion): { root: HTMLElement; box: HTMLElement } {
  const box = h('div', { class: 'w-full min-w-0' });
  const lines = q.lines.map(l => h('p', { class: 'font-display text-lg font-bold bg-sand/40 rounded-2xl px-4 py-2 w-full text-center', text: l }));
  const root = h('div', { class: `${WRAP} gap-4` },
    h('div', { class: 'text-6xl', text: q.emoji, attrs: { 'aria-hidden': 'true' } }), ...lines, box);
  el.append(root);
  return { root, box };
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
  explore, // pop-up scenes, approved mockup phase2-causechain-popup.html
  renderChallenge: (el, q, ctx) => {
    if (q.kind === 'reason') return grade1Challenge(el, q, ctx);
    return q.kind === 'effect' || q.kind === 'weigh' ? grade2Challenge(el, q, ctx) : sceneChallenge(el, q, ctx);
  },
  describeAnswer: (q, answer) => {
    if (answer === null) return 'nothing yet';
    if (typeof answer === 'string') return answer;
    return answer.length ? answer.map(strip).join(', ') : 'nothing yet';
  },
  async demonstrate(el, q, ctx) {
    if (q.kind === 'reason') {
      const { box, view } = grade1Show(el, q, ctx);
      box.append(h('p', { class: 'font-display text-xl font-bold text-center text-emerald-700', role: 'demo-answer', text: q.targets.join(' ') }));
      await sleep(400);
      if (!box.isConnected) return view; // removed mid-way: stay silent
      ctx.sfx.tick();
      if (ctx.autoRead) say(ctx, `These two: ${q.targets.join(' and ')}`);
      await sleep(800);
      return view;
    }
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
