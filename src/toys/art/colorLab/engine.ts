import type { ChallengeView, ToyContext, ToyEngine, View } from '../../../core/types';
import type { colorLabPack, ColorAnswer, ColorQuestion, Swatch } from '../../../packs/art/colorLab';
import { packOf } from '../../../core/contentPack';
import { createChoiceCards } from '../../../ui/kit/choiceCards';
import { h } from '../../../ui/dom';

export type { ColorQuestion, ColorAnswer };

type Pack = typeof colorLabPack;
const say = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };
const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));
const WRAP = 'flex flex-col items-center gap-3 w-full min-w-0 max-w-[640px] mx-auto';
const CHIP = 'toy-btn font-display font-bold rounded-2xl min-h-14 w-full px-4 py-2 bg-white border-4 border-sand text-lg cursor-pointer flex flex-col items-center justify-center';
function pop(el: HTMLElement) { el.classList.remove('kit-pop'); void el.offsetWidth; el.classList.add('kit-pop'); }
const title = (t: string) => h('div', { class: 'font-display text-2xl font-bold text-ocean', text: t });
const verdictBox = (text: string) => h('p', { class: 'text-center text-lg font-bold min-h-14 w-full', role: 'verdict', attrs: { 'aria-live': 'polite' }, text });
const blob = (hex: string, size = 'w-24 h-24') => h('div', { class: `${size} rounded-full border-4 border-white shadow-md`, role: 'blob', style: { backgroundColor: hex }, attrs: { 'data-hex': hex } });

/** Grade 1: tap two paint pots, the bowl shows the new colour. Finish when all three new colours are found. */
function exploreMix(set: Pack['explore'][1], ctx: ToyContext): HTMLElement {
  const out = verdictBox(set.intro);
  const bowl = h('div', { class: 'flex items-center justify-center gap-3 w-full min-h-28 rounded-3xl bg-sand/40 p-3', role: 'bowl' });
  const found = new Set<string>();
  let first: string | null = null;
  const showBowl = (parts: Node[]) => { bowl.replaceChildren(...parts); pop(bowl); };
  const pots = set.pots.map(p => {
    const b = h('button', { class: CHIP, role: 'line', attrs: { type: 'button', 'aria-label': `${p.name} paint` } },
      h('span', { class: 'text-4xl', text: p.emoji, attrs: { 'aria-hidden': 'true' } }), h('span', { text: p.name }));
    b.addEventListener('click', () => {
      ctx.sfx.tick(); pop(b);
      if (first === null) {
        first = p.id;
        showBowl([blob(p.hex, 'w-16 h-16'), h('span', { class: 'text-3xl font-bold', text: '+' }), h('span', { class: 'text-3xl', text: '❓' })]);
        out.textContent = `${p.name} and...? Pick another pot.`;
        return;
      }
      if (first === p.id) { out.textContent = set.again; return; }
      const a = first; first = null;
      const key = [a, p.id].sort().join('+');
      const res = set.mixes[key];
      const pa = set.pots.find(x => x.id === a)!;
      showBowl([blob(pa.hex, 'w-14 h-14'), h('span', { class: 'text-2xl font-bold', text: '+' }), blob(p.hex, 'w-14 h-14'), h('span', { class: 'text-2xl font-bold', text: '=' }), blob(res.hex)]);
      out.textContent = `${pa.name} + ${p.name} = ${res.emoji} ${res.name}!`;
      if (ctx.autoRead) say(ctx, `${pa.name} and ${p.name} make ${res.name}`);
      found.add(key);
      if (found.size === Object.keys(set.mixes).length) { out.textContent += ` ${set.done}`; ctx.sfx.success(); ctx.celebrate(); }
    });
    return b;
  });
  showBowl([h('span', { class: 'text-4xl', text: '🥣', attrs: { 'aria-hidden': 'true' } })]);
  return h('div', { class: WRAP }, title(set.title), h('div', { class: 'grid grid-cols-3 gap-2 w-full' }, ...pots), bowl, out);
}

/** Grade 2: pick a hue, then add white (lighter) or black (darker) one step at a time. */
function exploreTone(set: Pack['explore'][2], ctx: ToyContext): HTMLElement {
  const out = verdictBox(set.intro);
  let hue = set.hues[0];
  let tone = 2;
  const seen = new Set<number>();
  let finished = false;
  const big = blob(hue.tones[tone], 'w-28 h-28');
  const strip = h('div', { class: 'grid grid-cols-5 gap-1 w-full', role: 'strip' });
  const paint = () => {
    big.style.backgroundColor = hue.tones[tone];
    big.setAttribute('data-hex', hue.tones[tone]);
    strip.replaceChildren(...hue.tones.map((hex, i) => h('div', {
      class: `h-10 rounded-xl border-4 ${i === tone ? 'border-ocean' : 'border-white'}`, style: { backgroundColor: hex } })));
    pop(big);
  };
  const step = (d: number) => {
    const next = Math.min(4, Math.max(0, tone + d));
    ctx.sfx.tick();
    if (next === tone) { out.textContent = d < 0 ? 'This is as light as it gets.' : 'This is as dark as it gets.'; return; }
    tone = next; seen.add(tone); paint();
    out.textContent = d < 0 ? `⚪ ${set.lighter}` : `⚫ ${set.darker}`;
    if (ctx.autoRead) say(ctx, out.textContent ?? '');
    if (!finished && seen.has(0) && seen.has(4)) { finished = true; out.textContent += ` ${set.done}`; ctx.sfx.success(); ctx.celebrate(); }
  };
  const white = h('button', { class: CHIP, role: 'line', attrs: { type: 'button' } }, h('span', { class: 'text-3xl', text: '⚪', attrs: { 'aria-hidden': 'true' } }), h('span', { text: 'Add white' }));
  const black = h('button', { class: CHIP, role: 'line', attrs: { type: 'button' } }, h('span', { class: 'text-3xl', text: '⚫', attrs: { 'aria-hidden': 'true' } }), h('span', { text: 'Add black' }));
  white.addEventListener('click', () => step(-1));
  black.addEventListener('click', () => step(1));
  const hues = set.hues.map(hu => {
    const b = h('button', { class: CHIP, role: 'tick', text: hu.name[0].toUpperCase() + hu.name.slice(1), attrs: { type: 'button' } });
    b.addEventListener('click', () => { hue = hu; tone = 2; ctx.sfx.tick(); paint(); out.textContent = set.middle; });
    return b;
  });
  paint();
  return h('div', { class: WRAP }, title(set.title), h('div', { class: 'grid grid-cols-3 gap-2 w-full' }, ...hues), big, strip,
    h('div', { class: 'grid grid-cols-2 gap-2 w-full' }, white, black), out);
}

function explore(el: HTMLElement, ctx: ToyContext): View {
  const ex = packOf<Pack>(ctx).explore;
  const root = ctx.stage === 1 ? exploreMix(ex[1], ctx) : exploreTone(ex[2], ctx);
  el.append(root);
  return { destroy: () => root.remove() };
}

/** Swatch buttons for grade 2. The tone id is the only attribute on a swatch, so nothing marks the answer. */
function swatchPicker(box: HTMLElement, swatches: Swatch[], onPick: () => void) {
  let current: string | null = null;
  const btns = new Map<string, HTMLButtonElement>();
  const paint = () => { for (const [id, b] of btns) { const on = id === current; b.setAttribute('aria-pressed', String(on)); b.classList.toggle('border-ocean', on); b.classList.toggle('border-white', !on); } };
  for (const s of swatches) {
    const b = h('button', { class: 'toy-btn rounded-2xl border-4 border-white shadow-md cursor-pointer w-24 h-24 sm:w-28 sm:h-28', role: 'swatch',
      style: { backgroundColor: s.hex }, attrs: { type: 'button', 'aria-label': s.label, 'aria-pressed': 'false', 'data-id': s.id } });
    b.addEventListener('click', () => { current = s.id; paint(); pop(b); onPick(); });
    btns.set(s.id, b);
  }
  paint();
  box.append(h('div', { class: 'flex justify-center gap-3 w-full' }, ...btns.values()));
  return {
    selected: () => current,
    reset: () => { current = null; paint(); },
    mark: (id: string) => btns.get(id)?.classList.replace('border-white', 'border-mint'),
    lock: () => btns.forEach(b => { b.disabled = true; }),
  };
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

function renderChallenge(el: HTMLElement, q: ColorQuestion, ctx: ToyContext): ChallengeView<ColorAnswer> {
  const { root, box } = frame(el, q);
  if ('options' in q) {
    const cards = createChoiceCards(box, { options: q.options, onSelect: () => ctx.sfx.tick() });
    return { getAnswer: () => cards.selected(), reset: () => cards.reset(), destroy: () => root.remove() };
  }
  const sw = swatchPicker(box, q.swatches, () => ctx.sfx.tick());
  return { getAnswer: () => sw.selected(), hasAnswer: () => sw.selected() !== null, reset: () => sw.reset(), destroy: () => root.remove() };
}

export const colorLabEngine: ToyEngine<ColorQuestion, ColorAnswer> = {
  meta: {
    id: 'colorLab', subject: 'art', stages: [1, 2], title: 'Color Lab', icon: '🎨',
    objective: {
      1: 'Mix two colours to make a new colour.',
      2: 'Tell light tones from dark tones, and make a colour lighter or darker.',
    },
  },
  explore,
  renderChallenge,
  describeAnswer: (q, answer) => {
    if (answer === null) return 'nothing yet';
    if ('options' in q) return q.options.find(o => o.id === answer)?.label ?? answer;
    return `swatch ${Number(answer) + 1} of 5 tones`;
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
      if (ctx.autoRead) say(ctx, q.note);
    } else {
      const sw = swatchPicker(box, q.swatches, () => {});
      sw.lock();
      sw.mark(q.target);
      if (ctx.autoRead) say(ctx, q.note);
    }
    ctx.sfx.tick();
    await sleep(800);
    return view;
  },
};
