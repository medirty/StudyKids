import type { ChallengeView, ToyContext, ToyEngine, View } from '../../../core/types';
import type { lineTexturePack, LineAnswer, LineQuestion, Pic } from '../../../packs/art/lineTexture';
import { LINES, TEXTURES, lineSvg, textureSvg } from '../../../packs/art/lineDraw';
import { packOf } from '../../../core/contentPack';
import { createChoiceCards } from '../../../ui/kit/choiceCards';
import { h } from '../../../ui/dom';

export type { LineQuestion, LineAnswer };

type Pack = typeof lineTexturePack;
const say = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };
const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));
const WRAP = 'flex flex-col items-center gap-3 w-full min-w-0 max-w-[640px] mx-auto';
const CHIP = 'toy-btn font-display font-bold rounded-2xl min-h-14 w-full px-2 py-2 bg-white border-4 border-sand text-base cursor-pointer flex flex-col items-center justify-center';
const SVG_NS = 'http://www.w3.org/2000/svg';
function pop(el: HTMLElement) { el.classList.remove('kit-pop'); void el.offsetWidth; el.classList.add('kit-pop'); }
const title = (t: string) => h('div', { class: 'font-display text-2xl font-bold text-ocean', text: t });
const verdictBox = (text: string) => h('p', { class: 'text-center text-lg font-bold min-h-14 w-full', role: 'verdict', attrs: { 'aria-live': 'polite' }, text });
/** Static drawing from our own SVG builders (no user text goes in). */
const drawing = (markup: string, cls: string, role?: string) => { const d = h('div', { class: cls, role }); d.innerHTML = markup; return d; };

/** Grade 1: tap a line kind, it is drawn on the paper. Finish when every kind has been drawn. */
function exploreLines(set: Pack['explore'][1], ctx: ToyContext): HTMLElement {
  const out = verdictBox(set.intro);
  const paper = h('div', { class: 'flex flex-col justify-center gap-1 w-full min-h-40 rounded-3xl bg-white border-4 border-sand p-3', role: 'paper' });
  const drawn = new Set<string>();
  let last: string | null = null;
  const btns = LINES.map(l => {
    const b = h('button', { class: CHIP, role: 'line', attrs: { type: 'button', 'aria-label': `${l.name} line`, 'data-id': l.id } },
      drawing(lineSvg(l.id), 'w-full h-8'), h('span', { text: l.name[0].toUpperCase() + l.name.slice(1) }));
    b.addEventListener('click', () => {
      ctx.sfx.tick(); pop(b);
      if (last === l.id) { out.textContent = set.again; return; }
      last = l.id;
      paper.append(drawing(lineSvg(l.id, drawn.size % 2), 'w-full h-8 kit-pop', 'drawn'));
      while (paper.children.length > 4) paper.firstElementChild?.remove();
      drawn.add(l.id);
      out.textContent = `A ${l.name} line!`;
      if (ctx.autoRead) say(ctx, `A ${l.name} line`);
      if (drawn.size === LINES.length) { out.textContent += ` ${set.done}`; ctx.sfx.success(); ctx.celebrate(); }
    });
    return b;
  });
  return h('div', { class: WRAP }, title(set.title), h('div', { class: 'grid grid-cols-3 gap-2 w-full' }, ...btns), paper, out);
}

/** Small mark shapes for grade 2, centred on (0,0). */
function stampOf(markId: string): SVGElement {
  const g = document.createElementNS(SVG_NS, 'g');
  g.setAttribute('class', 'kit-pop');
  const el = (tag: string, attrs: Record<string, string>) => { const e = document.createElementNS(SVG_NS, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); g.append(e); };
  const ink = { stroke: '#92400E', fill: 'none', 'stroke-width': '2.4', 'stroke-linecap': 'round', 'stroke-linejoin': 'miter' };
  if (markId === 'dot') el('circle', { r: '1.8', fill: '#92400E' });
  else if (markId === 'dash') el('path', { ...ink, d: 'M-14 0 H14' });
  else if (markId === 'point') el('path', { ...ink, d: 'M-6 4 L0 -5 L6 4' });
  else el('path', { ...ink, d: 'M-6 3 a6 6 0 0 1 12 0' });
  return g;
}

/** Grade 2: pick a mark, tap the paper to stamp it. Each mark names the texture it makes. */
function exploreStamp(set: Pack['explore'][2], ctx: ToyContext): HTMLElement {
  const out = verdictBox(set.intro);
  const canvas = document.createElementNS(SVG_NS, 'svg');
  canvas.setAttribute('viewBox', '0 0 120 72');
  canvas.setAttribute('class', 'w-full h-full');
  const paper = h('div', { class: 'w-full aspect-[5/3] rounded-3xl bg-white border-4 border-sand cursor-pointer touch-manipulation', role: 'paper' });
  paper.append(canvas);
  const counts = new Map<string, number>();
  let current = set.marks[0];
  const btns = new Map<string, HTMLButtonElement>();
  const paintSel = () => { for (const [id, b] of btns) { const on = id === current.id; b.setAttribute('aria-pressed', String(on)); b.classList.toggle('border-ocean', on); b.classList.toggle('border-sand', !on); } };
  for (const m of set.marks) {
    const b = h('button', { class: CHIP, role: 'tick', attrs: { type: 'button', 'aria-pressed': 'false', 'data-id': m.id } },
      h('span', { class: 'text-3xl', text: m.emoji, attrs: { 'aria-hidden': 'true' } }), h('span', { text: m.name }));
    b.addEventListener('click', () => { current = m; ctx.sfx.tick(); paintSel(); });
    btns.set(m.id, b);
  }
  let finished = false;
  paper.addEventListener('click', ev => {
    const r = paper.getBoundingClientRect();
    const x = r.width ? ((ev.clientX - r.left) / r.width) * 120 : 60;
    const y = r.height ? ((ev.clientY - r.top) / r.height) * 72 : 36;
    const s = stampOf(current.id);
    s.setAttribute('transform', `translate(${Math.min(112, Math.max(8, x)).toFixed(1)} ${Math.min(64, Math.max(8, y)).toFixed(1)})`);
    canvas.append(s);
    while (canvas.childNodes.length > 80) canvas.firstChild?.remove();
    ctx.sfx.tick();
    const n = (counts.get(current.id) ?? 0) + 1;
    counts.set(current.id, n);
    const tx = `${TEXTURES.find(x => x.id === current.texture)!.feel} ${TEXTURES.find(x => x.id === current.texture)!.emoji}`;
    out.textContent = tx;
    if (n === 1 && ctx.autoRead) say(ctx, tx);
    if (!finished && set.marks.every(m => (counts.get(m.id) ?? 0) >= set.need)) {
      finished = true; out.textContent += ` ${set.done}`; ctx.sfx.success(); ctx.celebrate();
    }
  });
  paintSel();
  return h('div', { class: WRAP }, title(set.title), h('div', { class: 'grid grid-cols-4 gap-2 w-full' }, ...btns.values()), paper, out);
}
function explore(el: HTMLElement, ctx: ToyContext): View {
  const ex = packOf<Pack>(ctx).explore;
  const root = ctx.stage === 1 ? exploreLines(ex[1], ctx) : exploreStamp(ex[2], ctx);
  el.append(root);
  return { destroy: () => root.remove() };
}

const picMarkup = (q: LineQuestion, p: Pic) => (q.kind === 'marks' || q.kind === 'feel' ? textureSvg(p.id, p.variant) : lineSvg(p.id, p.variant));

/** Picture cards. The only attribute on a card is its picture id, so nothing marks the answer. */
function picPicker(box: HTMLElement, q: LineQuestion & { pics: Pic[] }, onPick: () => void) {
  let current: string | null = null;
  const btns = new Map<string, HTMLButtonElement>();
  const paint = () => { for (const [id, b] of btns) { const on = id === current; b.setAttribute('aria-pressed', String(on)); b.classList.toggle('border-ocean', on); b.classList.toggle('border-sand', !on); } };
  for (const p of q.pics) {
    const b = h('button', { class: 'toy-btn rounded-2xl border-4 border-sand bg-white shadow-md cursor-pointer w-full min-h-20 p-2', role: 'pic',
      attrs: { type: 'button', 'aria-label': `picture ${btns.size + 1}`, 'aria-pressed': 'false', 'data-id': p.id } });
    b.innerHTML = picMarkup(q, p);
    b.addEventListener('click', () => { current = p.id; paint(); pop(b); onPick(); });
    btns.set(p.id, b);
  }
  paint();
  box.append(h('div', { class: 'grid grid-cols-1 sm:grid-cols-3 gap-3 w-full' }, ...btns.values()));
  return {
    selected: () => current,
    reset: () => { current = null; paint(); },
    mark: (id: string) => btns.get(id)?.classList.replace('border-sand', 'border-mint'),
    lock: () => btns.forEach(b => { b.disabled = true; }),
  };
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

function renderChallenge(el: HTMLElement, q: LineQuestion, ctx: ToyContext): ChallengeView<LineAnswer> {
  const { root, box } = frame(el, q);
  if ('options' in q) {
    const cards = createChoiceCards(box, { options: q.options, onSelect: () => ctx.sfx.tick() });
    return { getAnswer: () => cards.selected(), reset: () => cards.reset(), destroy: () => root.remove() };
  }
  const pk = picPicker(box, q, () => ctx.sfx.tick());
  return { getAnswer: () => pk.selected(), hasAnswer: () => pk.selected() !== null, reset: () => pk.reset(), destroy: () => root.remove() };
}

export const lineTextureEngine: ToyEngine<LineQuestion, LineAnswer> = {
  meta: {
    id: 'lineTexture', subject: 'art', stages: [1, 2], title: 'Line Texture', icon: '✏️',
    objective: {
      1: 'Know different kinds of lines: straight, curved, wavy, zigzag, dotted and dashed.',
      2: 'Use marks like dots, lines, points and humps to show a texture.',
    },
  },
  explore,
  renderChallenge,
  describeAnswer: (q, answer) => {
    if (answer === null) return 'nothing yet';
    if ('options' in q) return q.options.find(o => o.id === answer)?.label ?? answer;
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
      const pk = picPicker(box, q, () => {});
      pk.lock();
      pk.mark(q.target);
    }
    if (ctx.autoRead) say(ctx, q.note);
    ctx.sfx.tick();
    await sleep(800);
    return view;
  },
};
