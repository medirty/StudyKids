import type { ChallengeView, ToyContext, ToyEngine, View } from '../../../core/types';
import type { patternMakerPack, PatternMakerAnswer, PatternMakerQuestion } from '../../../packs/art/patternMaker';
import { PICTURES, PLACES, SHAPE_LABEL, pictureSvg, placeOf, placeSvg } from '../../../packs/art/patternDraw';
import { packOf } from '../../../core/contentPack';
import { createDragSort } from '../../../ui/kit/dragSort';
import { createTiles } from '../../../ui/kit/tiles';
import { h } from '../../../ui/dom';

export type { PatternMakerQuestion, PatternMakerAnswer };

type Pack = typeof patternMakerPack;
const say = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };
const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));
const WRAP = 'flex flex-col items-center gap-3 w-full min-w-0 max-w-[640px] mx-auto';
const CHIP = 'toy-btn font-display font-bold rounded-2xl min-h-14 w-full px-2 py-2 bg-white border-4 border-sand text-lg cursor-pointer';
const ROW = 'flex flex-wrap justify-center items-center gap-2 w-full min-h-20 rounded-3xl bg-white border-4 border-sand p-3';
function pop(el: HTMLElement) { el.classList.remove('kit-pop'); void el.offsetWidth; el.classList.add('kit-pop'); }
const title = (t: string) => h('div', { class: 'font-display text-2xl font-bold text-ocean', text: t });
const verdictBox = (text: string) => h('p', { class: 'text-center text-lg font-bold min-h-14 w-full', role: 'verdict', attrs: { 'aria-live': 'polite' }, text });
/** Static drawing from our own SVG builders (no user text goes in). */
const drawing = (markup: string, cls: string, role?: string) => { const d = h('div', { class: cls, role }); d.innerHTML = markup; return d; };

/** Grade 2: tap a place, its pattern and one clue appear. Finish after all four. */
function exploreTrip(set: Pack['explore'][2], ctx: ToyContext): HTMLElement {
  const out = verdictBox(set.intro);
  const show = h('div', { class: 'flex justify-center w-full min-h-48', role: 'cloth' });
  const seen = new Set<string>();
  const btns = PLACES.map(p => {
    const b = h('button', { class: CHIP, role: 'line', text: `${p.emoji} ${p.name}`, attrs: { type: 'button' } });
    b.addEventListener('click', () => {
      ctx.sfx.tick();
      show.replaceChildren(drawing(placeSvg(p.id), 'w-48 h-48 kit-pop'));
      b.classList.replace('border-sand', 'border-mint');
      out.textContent = p.fact;
      if (ctx.autoRead) say(ctx, p.fact);
      const before = seen.size;
      seen.add(p.id);
      if (seen.size === PLACES.length && before < seen.size) { out.textContent += ` ${set.done}`; ctx.sfx.success(); ctx.celebrate(); }
    });
    return b;
  });
  return h('div', { class: WRAP }, title(set.title), h('div', { class: 'grid grid-cols-2 gap-2 w-full' }, ...btns), show, out);
}

/** Grade 3: make a block and print it three times, then pull shape pictures apart. */
function explorePrint(set: Pack['explore'][3], ctx: ToyContext): HTMLElement {
  const out = verdictBox(set.intro);
  const block: string[] = [];
  const printed = new Set<string>();
  const opened = new Set<string>();
  let finished = false;
  const check = () => {
    if (finished || printed.size < set.need || opened.size < set.pictures.length) return;
    finished = true; out.textContent += ` ${set.done}`; ctx.sfx.success(); ctx.celebrate();
  };

  const blockBox = h('div', { class: ROW, role: 'block' });
  const paper = h('div', { class: ROW, role: 'paper' });
  const drawBlock = () => { blockBox.replaceChildren(...block.map(s => h('span', { class: 'text-4xl kit-pop', text: s }))); };
  const stamps = set.stamps.map(s => {
    const b = h('button', { class: `${CHIP} text-3xl`, role: 'tick', text: s, attrs: { type: 'button' } });
    b.addEventListener('click', () => {
      if (block.length === 3) block.length = 0;
      block.push(s); drawBlock(); ctx.sfx.tick();
    });
    return b;
  });
  const print = h('button', { class: 'toy-btn font-display font-bold rounded-2xl min-h-14 w-full px-4 bg-mint text-white text-lg cursor-pointer', role: 'next', text: '🖨️ Print', attrs: { type: 'button' } });
  print.addEventListener('click', () => {
    if (block.length < 2) { out.textContent = 'Pick at least 2 stamps.'; return; }
    paper.replaceChildren(...[0, 1, 2].map(() => h('span', { class: 'text-3xl kit-pop rounded-2xl bg-sand/40 px-2', text: block.join('') })));
    ctx.sfx.tick();
    printed.add(block.join(''));
    out.textContent = printed.size < set.need ? 'One block, printed again and again. Try a new block!' : 'A block that repeats makes a pattern.';
    if (ctx.autoRead) say(ctx, out.textContent);
    check();
  });

  const apart = h('div', { class: 'flex justify-center w-full min-h-44', role: 'cards' });
  const names = verdictBox(set.pictureIntro);
  const pics = set.pictures.map(id => {
    const p = PICTURES.find(x => x.id === id)!;
    const b = h('button', { class: CHIP, role: 'line', text: `${p.emoji} ${p.name}`, attrs: { type: 'button' } });
    b.addEventListener('click', () => {
      ctx.sfx.tick(); pop(b);
      apart.replaceChildren(drawing(pictureSvg(p.parts, 6), 'w-32 h-44 kit-pop'));
      names.textContent = `Top to bottom: ${p.parts.map(s => SHAPE_LABEL[s]).join(', ')}`;
      opened.add(id);
      check();
    });
    return b;
  });

  return h('div', { class: WRAP }, title(set.title), h('div', { class: 'grid grid-cols-4 gap-2 w-full' }, ...stamps), blockBox, print, paper, out,
    h('div', { class: 'grid grid-cols-3 gap-2 w-full' }, ...pics), apart, names);
}

function explore(el: HTMLElement, ctx: ToyContext): View {
  const ex = packOf<Pack>(ctx).explore;
  const root = ctx.stage === 2 ? exploreTrip(ex[2], ctx) : explorePrint(ex[3], ctx);
  el.append(root);
  return { destroy: () => root.remove() };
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

function renderChallenge(el: HTMLElement, q: PatternMakerQuestion, ctx: ToyContext): ChallengeView<PatternMakerAnswer> {
  const { root, box } = frame(el, q);
  if (q.kind === 'sort') {
    const sort = sorter(box, q, () => ctx.sfx.tick());
    return { getAnswer: () => sort.placed(), hasAnswer: () => Object.keys(sort.placed()).length === q.cards.length, reset: () => sort.reset(), destroy: () => { sort.destroy(); root.remove(); } };
  }
  const tiles = createTiles(box, { tiles: q.tiles, slots: q.order.length, onTileTap: () => ctx.sfx.tick() });
  return { getAnswer: () => tiles.value(), hasAnswer: () => tiles.value().length === q.order.length, reset: () => tiles.reset(), destroy: () => root.remove() };
}

export const patternMakerEngine: ToyEngine<PatternMakerQuestion, PatternMakerAnswer> = {
  meta: {
    id: 'patternMaker', subject: 'art', stages: [2, 3], title: 'Pattern Maker', icon: '🔷',
    objective: {
      2: 'Link a pattern to the place and culture it comes from.',
      3: 'Build a picture from shapes, and print a block again and again to make a pattern.',
    },
  },
  explore,
  renderChallenge,
  describeAnswer: (q, answer) => {
    if (answer === null) return 'nothing yet';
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
