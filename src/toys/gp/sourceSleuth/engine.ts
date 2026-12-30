import type { ToyContext, ToyEngine, View } from '../../../core/types';
import type { sourceSleuthPack, SleuthAnswer, SleuthQuestion } from '../../../packs/gp/sourceSleuth';
import { packOf } from '../../../core/contentPack';
import { createChoiceCards } from '../../../ui/kit/choiceCards';
import { h } from '../../../ui/dom';
import { grade1Challenge, grade1Explore } from './grade1';
import { grade2Challenge, grade2Explore } from './grade2';
import { grade3Challenge, grade3Explore } from './grade3';

export type { SleuthQuestion, SleuthAnswer };

type Pack = typeof sourceSleuthPack;
const say = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };
const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));
const WRAP = 'flex flex-col items-center gap-3 w-full min-w-0 max-w-[640px] mx-auto';

function explore(el: HTMLElement, ctx: ToyContext): View {
  const set = packOf<Pack>(ctx).explore;
  if (ctx.stage === 1) return grade1Explore(el, ctx, set[1]);
  return ctx.stage === 2 ? grade2Explore(el, ctx, set[2]) : grade3Explore(el, ctx, set[3]);
}

function frame(el: HTMLElement, q: SleuthQuestion): { root: HTMLElement; box: HTMLElement } {
  const box = h('div', { class: 'w-full min-w-0' });
  const lines = q.kind === 'twoSources' || q.kind === 'proof'
    ? q.lines.map(l => h('p', { class: 'font-display text-lg font-bold bg-sand/40 rounded-2xl px-4 py-2 w-full text-center', text: l })) : [];
  const root = h('div', { class: `${WRAP} gap-4` }, h('div', { class: 'text-6xl', text: q.emoji, attrs: { 'aria-hidden': 'true' } }), ...lines, box);
  el.append(root);
  return { root, box };
}

/** Grade 2: tick every source you trust. Each tap toggles; nothing shows which are right. */
export function tickCards(box: HTMLElement, options: string[], onTick: () => void) {
  const on = new Set<string>();
  const btns = options.map(o => {
    const b = h('button', { class: 'toy-btn font-display font-bold rounded-2xl min-h-14 w-full px-4 py-2 bg-white border-4 border-sand text-lg text-left cursor-pointer', role: 'tick', text: o, attrs: { type: 'button', 'aria-pressed': 'false' } });
    b.addEventListener('click', () => {
      if (on.has(o)) on.delete(o); else on.add(o);
      paint(); onTick();
    });
    return b;
  });
  const paint = () => btns.forEach((b, i) => {
    const sel = on.has(options[i]);
    b.setAttribute('aria-pressed', String(sel));
    b.textContent = `${sel ? '☑️' : '⬜'} ${options[i]}`;
    b.classList.toggle('border-ocean', sel);
    b.classList.toggle('border-sand', !sel);
  });
  paint();
  box.append(h('div', { class: 'flex flex-col gap-3 w-full' }, ...btns));
  return { value: () => options.filter(o => on.has(o)), reset: () => { on.clear(); paint(); }, btns, paint, on };
}

export const sourceSleuthEngine: ToyEngine<SleuthQuestion, SleuthAnswer> = {
  meta: {
    id: 'sourceSleuth', subject: 'gp', stages: [1, 2, 3], title: 'Source Sleuth', icon: '🔎',
    objective: {
      1: 'Say where to find an answer: a book, a person or the internet.',
      2: 'Tell a trusted source from a doubtful one.',
      3: 'Collect facts from two sources and judge which gives better proof.',
    },
  },
  explore, // pop-up scenes, approved mockup phase2-sourcesleuth-popup.html
  renderChallenge: (el, q, ctx) => {
    if (ctx.stage === 1 && q.kind === 'where') return grade1Challenge(el, q, ctx);
    if (q.kind === 'trust') return grade2Challenge(el, q, ctx);
    return grade3Challenge(el, q as SleuthQuestion & { kind: 'twoSources' | 'proof' }, ctx);
  },
  describeAnswer: (q, answer) => {
    if (answer === null) return 'nothing yet';
    if (typeof answer === 'string') return answer;
    if (Array.isArray(answer)) return answer.length ? answer.join(' and ') : 'nothing yet';
    const n = Object.keys(answer).length;
    return n ? `${n} of ${q.kind === 'where' ? q.items.length : 0} cards sorted` : 'nothing yet';
  },
  async demonstrate(el, q, ctx) {
    const { root, box } = frame(el, q);
    const view: View = { destroy: () => root.remove() };
    await sleep(400);
    if (!root.isConnected) return view;
    if (q.kind === 'where') {
      box.append(h('div', { class: 'grid grid-cols-2 gap-3 w-full' }, ...q.bins.map(b =>
        h('div', { class: 'flex flex-col gap-2 rounded-2xl border-4 border-mint bg-emerald-50 p-2', role: 'demo-bin' },
          h('div', { class: 'font-display font-bold text-center text-base', text: `${b.emoji} ${b.label}` }),
          ...q.items.filter(i => q.correct[i.id] === b.id).map(i => h('div', { class: 'bg-white rounded-xl p-2 text-center font-display font-bold text-base', text: i.label }))))));
      ctx.sfx.tick();
      if (ctx.autoRead) say(ctx, q.note);
    } else if (q.kind === 'trust') {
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
