import type { ChallengeView, ToyContext, ToyEngine, View } from '../../../core/types';
import type { artDetectivePack, ArtAnswer, ArtQuestion, Spot } from '../../../packs/art/artDetective';
import { packOf } from '../../../core/contentPack';
import { createDragSort } from '../../../ui/kit/dragSort';
import { h } from '../../../ui/dom';

export type { ArtQuestion, ArtAnswer };

type Pack = typeof artDetectivePack;
// Voices read emoji names aloud, so the voice gets words only.
const spoken = (text: string) => text.replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, '').replace(/\s+/g, ' ').trim();
const say = (ctx: ToyContext, text: string) => { void ctx.speech.speak(spoken(text)).catch(() => {}); };
const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));
const WRAP = 'flex flex-col items-center gap-3 w-full min-w-0 max-w-[640px] mx-auto';
const CHIP = 'toy-btn font-display font-bold rounded-2xl min-h-14 w-full px-2 py-2 bg-white border-4 border-sand text-lg cursor-pointer';
const title = (t: string) => h('div', { class: 'font-display text-2xl font-bold text-ocean', text: t });
const verdictBox = (text: string) => h('p', { class: 'text-center text-lg font-bold min-h-14 w-full', role: 'verdict', attrs: { 'aria-live': 'polite' }, text });
const chip = (text: string, role: string) => h('button', { class: CHIP, role, text, attrs: { type: 'button', 'aria-pressed': 'false' } });
const press = (b: HTMLElement, on: boolean) => {
  b.setAttribute('aria-pressed', String(on));
  b.classList.toggle('border-mint', on);
  b.classList.toggle('border-sand', !on);
};

/** Says the fact, and finishes once. */
function teller(out: HTMLElement, done: string, ctx: ToyContext) {
  let finished = false;
  return (fact: string, complete: boolean) => {
    out.textContent = fact;
    if (ctx.autoRead) say(ctx, fact);
    if (complete && !finished) { finished = true; out.textContent += ` ${done}`; ctx.sfx.success(); ctx.celebrate(); }
  };
}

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

/** Grade 1: turn over gallery cards. */
function exploreWalk(set: Pack['explore'][1], ctx: ToyContext): HTMLElement {
  const out = verdictBox(set.intro);
  const tell = teller(out, set.done, ctx);
  const seen = new Set<number>();
  const cards = set.cards.map((c, i) => {
    const b = h('button', { class: `${CHIP} min-h-28 text-5xl`, role: 'card', text: '❓', attrs: { type: 'button' } });
    b.addEventListener('click', () => {
      ctx.sfx.tick();
      seen.add(i);
      b.textContent = c.face;
      b.classList.add('kit-pop');
      tell(c.fact, seen.size === set.cards.length);
    });
    return b;
  });
  return h('div', { class: WRAP }, title(set.title), h('div', { class: 'grid grid-cols-2 gap-2 w-full' }, ...cards), out);
}

const ARTWORK = (lens: number, night: boolean) => {
  const c = (hex: string) => (lens === 0 || lens < 0 ? hex : '#c9c4b8');
  const mark = (i: number) => (lens === i ? 'stroke="#1f2a44" stroke-width="5"' : '');
  return `<svg viewBox="0 0 200 120" width="100%" height="100%">
<rect width="200" height="120" fill="${night ? '#27345c' : c('#bfe3ff')}"/>
<circle cx="160" cy="28" r="16" fill="${night ? '#f4f1de' : c('#f5b700')}" ${mark(2)}/>
<path d="M0 82Q50 40 110 82Z" fill="${c('#2f9e57')}"/>
<path d="M120 76 140 40 160 76Z" fill="${c('#e5484d')}" ${mark(2)}/>
<path d="M0 90q12.5-14 25 0t25 0t25 0t25 0t25 0t25 0t25 0t25 0" fill="none" stroke="${lens === 1 ? '#1f2a44' : c('#2f7de1')}" stroke-width="${lens === 1 ? 7 : 4}"/>
</svg>`;
};

/** Grade 2: look at one artwork through lenses, meet kinds of art, change one thing. */
function exploreLens(set: Pack['explore'][2], ctx: ToyContext): HTMLElement {
  const out = verdictBox(set.intro);
  const tell = teller(out, set.done, ctx);
  const art = h('div', { class: 'w-full rounded-3xl overflow-hidden border-8 border-sand' });
  let lens = -1;
  let night = false;
  const lensSeen = new Set<number>();
  const kindSeen = new Set<number>();
  let changed = false;
  const complete = () => changed && lensSeen.size === set.lenses.length && kindSeen.size === set.kinds.length;
  const draw = () => { art.innerHTML = ARTWORK(lens, night); };
  const lenses = set.lenses.map((l, i) => {
    const b = chip(l.name, 'lens');
    b.addEventListener('click', () => {
      ctx.sfx.tick(); lens = i; lensSeen.add(i); lenses.forEach((x, k) => press(x, k === i)); draw(); tell(l.fact, complete());
    });
    return b;
  });
  const change = chip(set.change.name, 'change');
  change.addEventListener('click', () => {
    ctx.sfx.tick(); night = !night; changed = true; press(change, night); draw(); tell(set.change.fact, complete());
  });
  const kinds = set.kinds.map((k, i) => {
    const b = chip(`${k.emoji} ${k.name}`, 'kind');
    b.addEventListener('click', () => { ctx.sfx.tick(); kindSeen.add(i); press(b, true); tell(k.fact, complete()); });
    return b;
  });
  draw();
  return h('div', { class: WRAP }, title(set.title), art, h('div', { class: 'grid grid-cols-3 gap-2 w-full' }, ...lenses),
    change, h('div', { class: 'grid grid-cols-2 gap-2 w-full' }, ...kinds), out);
}

/** Grade 3: slide through art in time, then join a good point and an idea. */
function exploreTime(set: Pack['explore'][3], ctx: ToyContext): HTMLElement {
  const out = verdictBox(set.intro);
  const tell = teller(out, set.done, ctx);
  const art = h('div', { class: 'text-6xl text-center w-full rounded-3xl bg-white border-8 border-sand py-6' });
  const when = h('div', { class: 'font-display font-bold text-lg' });
  const slider = h('input', { class: 'w-full min-h-12', role: 'slider', attrs: { type: 'range', min: '0', max: String(set.stops.length - 1), step: '1', value: '0', 'aria-label': 'Time' } });
  const seen = new Set<number>([0]);
  const said: (string | null)[] = [null, null];
  const complete = () => seen.size === set.stops.length && said.every(Boolean);
  const show = (i: number) => { art.textContent = set.stops[i].art; when.textContent = set.stops[i].when; };
  slider.addEventListener('input', () => {
    const i = Number(slider.value);
    ctx.sfx.tick(); seen.add(i); show(i); tell(set.stops[i].fact, complete());
  });
  const comment = h('p', { class: 'w-full min-h-20 rounded-3xl bg-white border-4 border-sand p-3 text-center font-bold', role: 'comment' });
  const group = (items: string[], slot: number, role: string) => {
    const btns: HTMLElement[] = items.map((text, i) => {
      const b = chip(text, role);
      b.addEventListener('click', () => {
        ctx.sfx.tick(); said[slot] = text; btns.forEach((x, k) => press(x, k === i));
        comment.textContent = said.filter(Boolean).join(' ');
        tell(said.every(Boolean) ? 'Kind: one good point and one idea.' : 'Now pick the other part.', complete());
      });
      return b;
    });
    return h('div', { class: 'grid grid-cols-2 gap-2 w-full' }, ...btns);
  };
  show(0);
  return h('div', { class: WRAP }, title(set.title), art, when, slider, group(set.stars, 0, 'star'), group(set.wishes, 1, 'wish'), comment, out);
}

function explore(el: HTMLElement, ctx: ToyContext): View {
  const ex = packOf<Pack>(ctx).explore;
  const root = ctx.stage === 1 ? exploreWalk(ex[1], ctx) : ctx.stage === 2 ? exploreLens(ex[2], ctx) : exploreTime(ex[3], ctx);
  el.append(root);
  return { destroy: () => root.remove() };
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

function renderChallenge(el: HTMLElement, q: ArtQuestion, ctx: ToyContext): ChallengeView<ArtAnswer> {
  const { root, box } = frame(el, q);
  const tick = () => ctx.sfx.tick();
  const destroy = () => root.remove();
  if ('options' in q) {
    const t = ticker(box, q.options, tick);
    return { getAnswer: () => t.value(), hasAnswer: () => t.value().length === q.right.length, reset: () => t.reset(), destroy };
  }
  if ('spots' in q) {
    const s = scene(box, q.spots, tick);
    return { getAnswer: () => s.value(), hasAnswer: () => s.value() !== null, reset: () => s.reset(), destroy };
  }
  const sort = sorter(box, q, tick);
  return { getAnswer: () => sort.placed(), hasAnswer: () => Object.keys(sort.placed()).length === q.cards.length, reset: () => sort.reset(), destroy: () => { sort.destroy(); root.remove(); } };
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
  explore,
  renderChallenge,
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
