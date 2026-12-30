import type { ToyContext, ToyEngine, View } from '../../../core/types';
import type { lineTexturePack, LineAnswer, LineQuestion, Pic } from '../../../packs/art/lineTexture';
import { TEXTURES, lineSvg, textureSvg } from '../../../packs/art/lineDraw';
import { packOf } from '../../../core/contentPack';
import { createChoiceCards } from '../../../ui/kit/choiceCards';
import { h } from '../../../ui/dom';
import { grade1Challenge, grade1Explore, type Question as Grade1Question } from './grade1';
import { grade2Challenge, grade2Explore } from './grade2';

export type { LineQuestion, LineAnswer };

type Pack = typeof lineTexturePack;
const say = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };
const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));
const WRAP = 'flex flex-col items-center gap-3 w-full min-w-0 max-w-[640px] mx-auto';
/** Static drawing from our own SVG builders (no user text goes in). */
const drawing = (markup: string, cls: string, role?: string) => { const d = h('div', { class: cls, role }); d.innerHTML = markup; return d; };

function explore(el: HTMLElement, ctx: ToyContext): View {
  const set = packOf<Pack>(ctx).explore;
  return ctx.stage === 1 ? grade1Explore(el, ctx, set[1]) : grade2Explore(el, ctx, set[2]);
}

const picMarkup = (q: LineQuestion, p: Pic) => (q.kind === 'marks' || q.kind === 'feel' ? textureSvg(p.id, p.variant) : lineSvg(p.id, p.variant));

/** "Show me" picture cards: locked, with the answer ringed. */
function answerCards(box: HTMLElement, q: LineQuestion & { pics: Pic[] }) {
  const cards = q.pics.map((p, i) => {
    const b = h('button', { class: 'toy-btn rounded-2xl border-4 bg-white shadow-md w-full min-h-20 p-2', role: 'pic',
      attrs: { type: 'button', 'aria-label': `picture ${i + 1}`, 'data-id': p.id } });
    b.classList.add(p.id === q.target ? 'border-mint' : 'border-sand');
    b.disabled = true;
    b.innerHTML = picMarkup(q, p);
    return b;
  });
  box.append(h('div', { class: 'grid grid-cols-1 sm:grid-cols-3 gap-3 w-full' }, ...cards));
}

function frame(el: HTMLElement, q: LineQuestion): { root: HTMLElement; box: HTMLElement } {
  const box = h('div', { class: 'w-full min-w-0' });
  const top = 'show' in q
    ? drawing(picMarkup(q, q.show), q.kind === 'feel' ? 'w-44 h-28 rounded-2xl bg-white border-4 border-sand p-2' : 'w-48 h-16 rounded-2xl bg-white border-4 border-sand p-2', 'show')
    : h('div', { class: 'text-6xl', text: q.emoji, attrs: { 'aria-hidden': 'true' } });
  const root = h('div', { class: `${WRAP} gap-4` }, top, box);
  el.append(root);
  return { root, box };
}

export const lineTextureEngine: ToyEngine<LineQuestion, LineAnswer> = {
  meta: {
    id: 'lineTexture', subject: 'art', stages: [1, 2], title: 'Line Texture', icon: '🖍️',
    objective: {
      1: 'Know different kinds of lines: straight, curved, wavy, zigzag, dotted and dashed.',
      2: 'Use marks like dots, lines, points and humps to show a texture.',
    },
  },
  explore, // pop-up scenes, approved mockup phase2-linetexture-popup.html
  // find and name are the grade 1 kinds
  renderChallenge: (el, q, ctx) => (q.kind === 'find' || q.kind === 'name' ? grade1Challenge(el, q as Grade1Question, ctx) : grade2Challenge(el, q, ctx)),
  describeAnswer: (q, answer) => {
    if (answer === null) return 'nothing yet';
    if ('options' in q) return q.options.find(o => o.id === answer)?.label ?? answer;
    if (q.kind === 'marks') return `the ${TEXTURES.find(t => t.id === answer)?.name ?? answer} marks`;
    const i = q.pics.findIndex(p => p.id === answer);
    return `picture ${i + 1} of ${q.pics.length}`;
  },
  async demonstrate(el, q, ctx) {
    const { root, box } = frame(el, q);
    const view: View = { destroy: () => root.remove() };
    await sleep(400);
    if (!root.isConnected) return view;
    if ('options' in q) {
      const cards = createChoiceCards(box, { options: q.options });
      cards.setLocked(true);
      cards.highlight(q.target, 'correct');
    } else {
      answerCards(box, q);
    }
    if (ctx.autoRead) say(ctx, q.note);
    ctx.sfx.tick();
    await sleep(800);
    return view;
  },
};
