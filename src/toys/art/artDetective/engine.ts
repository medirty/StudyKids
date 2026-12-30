import type { ToyContext, ToyEngine, View } from '../../../core/types';
import type { artDetectivePack, ArtAnswer, ArtQuestion, Spot } from '../../../packs/art/artDetective';
import { packOf } from '../../../core/contentPack';
import { createDragSort } from '../../../ui/kit/dragSort';
import { h } from '../../../ui/dom';
import { grade1Challenge, grade1Explore } from './grade1';
import { grade2Challenge, grade2Explore } from './grade2';
import { grade3Challenge, grade3Explore } from './grade3';

export type { ArtQuestion, ArtAnswer };

type Pack = typeof artDetectivePack;
// Voices read emoji names aloud, so the voice gets words only.
const spoken = (text: string) => text.replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, '').replace(/\s+/g, ' ').trim();
const say = (ctx: ToyContext, text: string) => { void ctx.speech.speak(spoken(text)).catch(() => {}); };
const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));
const WRAP = 'flex flex-col items-center gap-3 w-full min-w-0 max-w-[640px] mx-auto';
const CHIP = 'toy-btn font-display font-bold rounded-2xl min-h-14 w-full px-2 py-2 bg-white border-4 border-sand text-lg cursor-pointer';
const chip = (text: string, role: string) => h('button', { class: CHIP, role, text, attrs: { type: 'button', 'aria-pressed': 'false' } });
const press = (b: HTMLElement, on: boolean) => {
  b.setAttribute('aria-pressed', String(on));
  b.classList.toggle('border-mint', on);
  b.classList.toggle('border-sand', !on);
};

const HEX: Record<string, string> = { red: '#e5484d', blue: '#2f7de1', yellow: '#f5b700', green: '#2f9e57' };
const PATHS: Record<string, string> = {
  circle: '<circle cx="50" cy="50" r="38" fill="C"/>',
  square: '<rect x="14" y="14" width="72" height="72" fill="C"/>',
  triangle: '<path d="M50 10 92 86 8 86Z" fill="C"/>',
  'straight line': '<path d="M8 50H92" stroke="C" stroke-width="10" fill="none"/>',
  'wavy line': '<path d="M8 50q10.5-30 21 0t21 0t21 0t21 0" stroke="C" stroke-width="10" fill="none"/>',
  'zigzag line': '<path d="M8 66 25 32 42 66 59 32 76 66 92 32" stroke="C" stroke-width="10" fill="none"/>',
};

/** A shape or line as SVG, anything else as big emoji. */
function drawing(draw: string, colour?: string): HTMLElement {
  if (!PATHS[draw]) return h('span', { class: 'text-4xl leading-none whitespace-nowrap', text: draw, attrs: { 'aria-hidden': 'true' } });
  const box = h('span', { class: 'block w-16 h-16', attrs: { 'aria-hidden': 'true' } });
  box.innerHTML = `<svg viewBox="0 0 100 100" width="100%" height="100%">${PATHS[draw].replace('C', HEX[colour!])}</svg>`;
  return box;
}

const PLACES = [['4%', '8%'], ['54%', '4%'], ['10%', '54%'], ['58%', '52%']];

/** One framed picture with four things to tap, scattered like in a painting. */
function scene(box: HTMLElement, spots: Spot[], tick: () => void) {
  let chosen: string | null = null;
  let locked = false;
  const btns = spots.map((s, i) => {
    const b = h('button', {
      class: 'absolute flex items-center justify-center w-[38%] h-[40%] rounded-2xl border-4 border-transparent cursor-pointer',
      role: 'spot', style: { left: PLACES[i][0], top: PLACES[i][1] },
      attrs: { type: 'button', 'data-id': s.id, 'aria-label': s.name, 'aria-pressed': 'false' },
    }, drawing(s.draw, s.colour));
    b.addEventListener('click', () => {
      if (locked) return;
      tick();
      select(s.id);
    });
    return b;
  });
  const select = (id: string | null) => {
    chosen = id;
    btns.forEach((b, i) => {
      const on = spots[i].id === id;
      b.setAttribute('aria-pressed', String(on));
      b.classList.toggle('border-mint', on);
      b.classList.toggle('border-transparent', !on);
    });
  };
  box.append(h('div', { class: 'relative w-full h-64 rounded-3xl bg-white border-8 border-sand' }, ...btns));
  return { value: () => chosen, reset: () => select(null), fill: (id: string) => { select(id); locked = true; } };
}

/** Two ticks at most; a third tick swaps out the oldest one. */
function ticker(box: HTMLElement, options: string[], tick: () => void) {
  const chosen: string[] = [];
  let locked = false;
  const btns = options.map(o => {
    const [emoji, ...words] = o.split(' ');
    const b = h('button', { class: `${CHIP} flex flex-col items-center`, role: 'tick', attrs: { type: 'button', 'aria-pressed': 'false' } },
      h('span', { class: 'text-4xl', text: emoji, attrs: { 'aria-hidden': 'true' } }), h('span', { text: words.join(' ') }));
    b.addEventListener('click', () => {
      if (locked) return;
      const at = chosen.indexOf(o);
      if (at >= 0) chosen.splice(at, 1);
      else { chosen.push(o); if (chosen.length > 2) chosen.shift(); }
      tick();
      paint();
    });
    return b;
  });
  const paint = () => btns.forEach((b, i) => press(b, chosen.includes(options[i])));
  box.append(h('div', { class: 'grid grid-cols-2 gap-2 w-full auto-rows-fr' }, ...btns));
  return {
    value: () => [...chosen],
    reset: () => { chosen.length = 0; paint(); },
    fill: (values: string[]) => { chosen.splice(0, chosen.length, ...values); paint(); locked = true; },
  };
}

function explore(el: HTMLElement, ctx: ToyContext): View {
  const set = packOf<Pack>(ctx).explore;
  if (ctx.stage === 1) return grade1Explore(el, ctx, set[1]);
  return ctx.stage === 2 ? grade2Explore(el, ctx, set[2]) : grade3Explore(el, ctx, set[3]);
}

function frame(el: HTMLElement, q: ArtQuestion): { root: HTMLElement; box: HTMLElement } {
  const box = h('div', { class: 'w-full min-w-0' });
  const root = h('div', { class: `${WRAP} gap-4` },
    q.art ? h('div', { class: 'text-5xl text-center', text: q.art, attrs: { 'aria-hidden': 'true' } }) : null, box);
  el.append(root);
  return { root, box };
}

function sorter(box: HTMLElement, q: Extract<ArtQuestion, { bins: unknown }>, tick: () => void) {
  return createDragSort(box, { items: q.cards.map(c => ({ id: c.id, label: c.text })), bins: q.bins, onDrop: () => {}, tick });
}

export const artDetectiveEngine: ToyEngine<ArtQuestion, ArtAnswer> = {
  meta: {
    id: 'artDetective', subject: 'art', stages: [1, 2, 3], title: 'Art Detective', icon: '🕵️',
    objective: {
      1: 'Say what I like in art, know why people make art, and spot art around me.',
      2: 'Name colours, lines and shapes, say what I would change, and know kinds of art.',
      3: 'Compare artworks, give kind feedback, and see the time and story in art.',
    },
  },
  explore, // pop-up scenes, approved mockup phase2-artdetective-popup.html
  // Only grade 1 questions have options.
  renderChallenge: (el, q, ctx) => {
    if ('options' in q) return grade1Challenge(el, q, ctx);
    return 'spots' in q ? grade2Challenge(el, q, ctx) : grade3Challenge(el, q, ctx);
  },
  describeAnswer: (q, answer) => {
    if (answer === null) return 'nothing yet';
    if (Array.isArray(answer)) return answer.length ? answer.join(', ') : 'nothing yet';
    if (typeof answer === 'string') return 'spots' in q ? q.spots.find(s => s.id === answer)?.name ?? 'nothing yet' : 'nothing yet';
    if (!('cards' in q)) return 'nothing yet';
    const placed = q.cards.flatMap(c => (answer[c.id] ? [`${c.text} in ${q.bins.find(b => b.id === answer[c.id])!.label}`] : []));
    return placed.length ? placed.join(', ') : 'nothing yet';
  },
  async demonstrate(el, q, ctx) {
    const { root, box } = frame(el, q);
    const view: View = { destroy: () => root.remove() };
    await sleep(400);
    if (!root.isConnected) return view;
    if ('options' in q) ticker(box, q.options, () => {}).fill(q.right);
    else if ('spots' in q) scene(box, q.spots, () => {}).fill(q.target);
    else {
      const sort = sorter(box, q, () => {});
      for (const c of q.cards) {
        box.querySelector<HTMLElement>(`[data-role="sort-item"][data-id="${c.id}"]`)!.click();
        box.querySelector<HTMLElement>(`[data-role="sort-bin"][data-id="${c.bin}"]`)!.click();
      }
      sort.setLocked(true);
    }
    if (ctx.autoRead) say(ctx, q.note);
    ctx.sfx.tick();
    await sleep(800);
    return view;
  },
};
