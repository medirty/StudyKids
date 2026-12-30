import type { ToyContext, ToyEngine, View } from '../../../core/types';
import type { colorLabPack, ColorAnswer, ColorQuestion } from '../../../packs/art/colorLab';
import { packOf } from '../../../core/contentPack';
import { createChoiceCards } from '../../../ui/kit/choiceCards';
import { h } from '../../../ui/dom';
import { grade1Challenge, grade1Explore } from './grade1';
import { grade2Challenge, grade2Explore } from './grade2';

export type { ColorQuestion, ColorAnswer };

type Pack = typeof colorLabPack;
const say = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };
const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));
const WRAP = 'flex flex-col items-center gap-3 w-full min-w-0 max-w-[640px] mx-auto';
const blob = (hex: string, size: string) => h('div', { class: `${size} rounded-full border-4 border-white shadow-md`, role: 'blob', style: { backgroundColor: hex }, attrs: { 'data-hex': hex } });

function explore(el: HTMLElement, ctx: ToyContext): View {
  const set = packOf<Pack>(ctx).explore;
  return ctx.stage === 1 ? grade1Explore(el, ctx, set[1]) : grade2Explore(el, ctx, set[2]);
}

/** "Show me" swatches. The answer is ringed; a line-up is laid out in the right order. */
function answerSwatches(q: Extract<ColorQuestion, { swatches: unknown }>): HTMLElement {
  const order = q.target.split(',');
  const list = order.length > 1 ? order.map(id => q.swatches.find(s => s.id === id)!) : q.swatches;
  return h('div', { class: 'flex justify-center gap-2 w-full' }, ...list.map(s =>
    h('div', { class: `flex-1 max-w-28 aspect-square rounded-2xl border-4 shadow-md ${order.includes(s.id) ? 'border-mint' : 'border-white'}`,
      role: 'swatch', style: { backgroundColor: s.hex }, attrs: { 'aria-label': s.label } })));
}

function frame(el: HTMLElement, q: ColorQuestion): { root: HTMLElement; box: HTMLElement } {
  const box = h('div', { class: 'w-full min-w-0' });
  const top = 'sum' in q
    ? h('div', { class: 'font-display text-4xl font-bold text-center', text: q.sum })
    : h('div', { class: 'flex items-center justify-center gap-3' },
      q.base ? blob(q.base.hex, 'w-16 h-16') : null,
      q.base ? h('span', { class: 'text-3xl font-bold', text: `+ ${q.emoji}` }) : h('span', { class: 'text-5xl', text: q.emoji, attrs: { 'aria-hidden': 'true' } }));
  const root = h('div', { class: `${WRAP} gap-4` }, top, box);
  el.append(root);
  return { root, box };
}

const cap = (id: string) => id[0].toUpperCase() + id.slice(1);

export const colorLabEngine: ToyEngine<ColorQuestion, ColorAnswer> = {
  meta: {
    id: 'colorLab', subject: 'art', stages: [1, 2], title: 'Color Lab', icon: '🎨',
    objective: {
      1: 'Mix two colours to make a new colour.',
      2: 'Tell light tones from dark tones, and make a colour lighter or darker.',
    },
  },
  explore, // pop-up scenes, approved mockup phase2-colorlab-popup.html
  // 'options' is a grade 1 paint question, 'swatches' a grade 2 tone question.
  renderChallenge: (el, q, ctx) => ('options' in q ? grade1Challenge(el, q, ctx) : grade2Challenge(el, q, ctx)),
  describeAnswer: (q, answer) => {
    if (answer === null) return 'nothing yet';
    if ('options' in q) return answer === 'none' ? 'a muddy colour' : cap(answer);
    const tones = answer.split(',').map(t => Number(t) + 1);
    return tones.length > 1 ? `tones ${tones.join(', ')} (1 is the lightest)` : `swatch ${tones[0]} of 5 tones`;
  },
  async demonstrate(el, q, ctx) {
    const { root, box } = frame(el, q);
    const view: View = { destroy: () => root.remove() };
    await sleep(400);
    if (!root.isConnected) return view;
    if ('options' in q) {
      const cards = createChoiceCards(box, { options: q.options });
      cards.setLocked(true);
      cards.highlight(q.kind === 'recipe' ? q.result : q.target, 'correct');
    } else {
      box.append(answerSwatches(q));
    }
    if (ctx.autoRead) say(ctx, q.note);
    ctx.sfx.tick();
    await sleep(800);
    return view;
  },
};
