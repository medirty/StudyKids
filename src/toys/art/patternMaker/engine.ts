import type { ToyContext, ToyEngine, View } from '../../../core/types';
import type { patternMakerPack, PatternMakerAnswer, PatternMakerQuestion } from '../../../packs/art/patternMaker';
import { pictureSvg, placeOf, placeSvg } from '../../../packs/art/patternDraw';
import { packOf } from '../../../core/contentPack';
import { createDragSort } from '../../../ui/kit/dragSort';
import { createTiles } from '../../../ui/kit/tiles';
import { h } from '../../../ui/dom';
import { grade2Challenge, grade2Explore } from './grade2';
import { grade3Challenge, grade3Explore } from './grade3';

export type { PatternMakerQuestion, PatternMakerAnswer };

type Pack = typeof patternMakerPack;
const say = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };
const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));
const WRAP = 'flex flex-col items-center gap-3 w-full min-w-0 max-w-[640px] mx-auto';
const ROW = 'flex flex-wrap justify-center items-center gap-2 w-full min-h-20 rounded-3xl bg-white border-4 border-sand p-3';
/** Static drawing from our own SVG builders (no user text goes in). */
const drawing = (markup: string, cls: string, role?: string) => { const d = h('div', { class: cls, role }); d.innerHTML = markup; return d; };

function explore(el: HTMLElement, ctx: ToyContext): View {
  const set = packOf<Pack>(ctx).explore;
  return ctx.stage === 2 ? grade2Explore(el, ctx, set[2]) : grade3Explore(el, ctx, set[3]);
}

function frame(el: HTMLElement, q: PatternMakerQuestion): { root: HTMLElement; box: HTMLElement } {
  const box = h('div', { class: 'w-full min-w-0' });
  const top = q.kind === 'repeat'
    ? h('div', { class: ROW, role: 'show' }, ...q.row.map(s => h('span', { class: 'text-4xl', text: s })), h('span', { class: 'text-4xl font-bold text-ocean', text: '…' }))
    : q.kind === 'build'
      ? drawing(pictureSvg(q.parts), 'w-32 h-44 rounded-2xl bg-white border-4 border-sand p-2', 'show')
      : h('div', { class: 'text-6xl', text: q.emoji, attrs: { 'aria-hidden': 'true' } });
  const root = h('div', { class: `${WRAP} gap-4` }, top, box);
  el.append(root);
  return { root, box };
}

/** "Show me" cloth cards with the answer ringed. */
function clothCards(box: HTMLElement, q: PatternMakerQuestion & { kind: 'which' }) {
  box.append(h('div', { class: 'grid grid-cols-3 gap-3 w-full' }, ...q.options.map(id =>
    drawing(placeSvg(id, q.variant), `aspect-square rounded-2xl border-4 bg-white p-2 ${id === q.place ? 'border-mint' : 'border-sand'}`, 'cloth'))));
}

/** Drag cards are pictures: the kit's text is swapped for our drawing. Nothing on a card names its place. */
function sorter(box: HTMLElement, q: PatternMakerQuestion & { kind: 'sort' }, tick: () => void) {
  const sort = createDragSort(box, {
    items: q.cards.map((c, i) => ({ id: c.id, label: `pattern ${i + 1}` })),
    bins: q.places.map(id => ({ id, label: placeOf(id).name, emoji: placeOf(id).emoji })),
    onDrop: () => {},
    tick,
  });
  q.cards.forEach((c, i) => {
    const item = box.querySelector<HTMLElement>(`[data-role="sort-item"][data-id="${c.id}"]`)!;
    item.setAttribute('aria-label', `pattern ${i + 1}`);
    item.innerHTML = `<span class="block w-20 h-20">${placeSvg(c.place, c.variant)}</span>`;
  });
  return sort;
}

export const patternMakerEngine: ToyEngine<PatternMakerQuestion, PatternMakerAnswer> = {
  meta: {
    id: 'patternMaker', subject: 'art', stages: [2, 3], title: 'Pattern Maker', icon: '🔷',
    objective: {
      2: 'Link a pattern to the place and culture it comes from.',
      3: 'Build a picture from shapes, and print a block again and again to make a pattern.',
    },
  },
  explore, // pop-up scenes, approved mockup phase2-patternmaker-popup.html
  renderChallenge: (el, q, ctx) => (q.kind === 'sort' || q.kind === 'which' ? grade2Challenge(el, q, ctx) : grade3Challenge(el, q, ctx)),
  describeAnswer: (q, answer) => {
    if (answer === null) return 'nothing yet';
    if (typeof answer === 'string') return q.kind === 'which' ? `cloth ${q.options.indexOf(answer) + 1}` : answer;
    if (Array.isArray(answer)) return answer.length ? answer.join(', ') : 'nothing yet';
    if (q.kind !== 'sort') return 'nothing yet';
    const placed = q.cards.flatMap((c, i) => (answer[c.id] ? [`pattern ${i + 1} in ${placeOf(answer[c.id]).name}`] : []));
    return placed.length ? placed.join(', ') : 'nothing yet';
  },
  async demonstrate(el, q, ctx) {
    const { root, box } = frame(el, q);
    const view: View = { destroy: () => root.remove() };
    await sleep(400);
    if (!root.isConnected) return view;
    if (q.kind === 'sort') {
      const sort = sorter(box, q, () => {});
      for (const c of q.cards) {
        box.querySelector<HTMLElement>(`[data-role="sort-item"][data-id="${c.id}"]`)!.click();
        box.querySelector<HTMLElement>(`[data-role="sort-bin"][data-id="${c.place}"]`)!.click();
      }
      sort.setLocked(true);
    } else if (q.kind === 'which') {
      clothCards(box, q);
    } else {
      const tiles = createTiles(box, { tiles: q.tiles, slots: q.order.length });
      tiles.fill(q.order);
      tiles.setLocked(true);
    }
    if (ctx.autoRead) say(ctx, q.note);
    ctx.sfx.tick();
    await sleep(800);
    return view;
  },
};
