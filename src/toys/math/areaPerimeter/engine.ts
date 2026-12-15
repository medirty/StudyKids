import type { ChallengeView, ToyContext, ToyEngine, View } from '../../../core/types';
import type { areaPerimeterPack, AreaQuestion, GridView } from '../../../packs/math/areaPerimeter';
import { packOf } from '../../../core/contentPack';
import { perimeterOf, rectCells } from './shared';
import { createChoiceCards } from '../../../ui/kit/choiceCards';
import { button, h } from '../../../ui/dom';
import { learnCard } from '../learnCard';

export type { AreaQuestion };

const LEARN = [
  'Perimeter is the distance around the edge. Area is the space inside.',
  'Area: count the squares inside. Perimeter: add all the sides.',
  'Example: a rectangle 4 long and 2 wide. 4 + 2 + 4 + 2 = 12. Perimeter 12. Area 8 squares.',
  '3 by 4 is 3 squares across and 4 rows down.',
  'Careful: perimeter is a length. Area is a number of squares.',
];

const say = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };
const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));

const CARD = 'bg-white rounded-3xl p-3 border-4 toy-card flex flex-col gap-2 min-w-0 items-center';
const TITLE = 'text-xs font-extrabold uppercase tracking-wider text-slate-400';
const CHIP = 'bg-white border-2 border-slate-300 text-slate-700 !px-3 !min-h-10 text-sm';
const OUT = 'font-display text-base font-bold text-ocean text-center min-h-8';
const STEP = 'bg-sky-100 text-sky-900 border-2 border-sky-200 text-lg !px-3 !min-h-10';

/** A grid of squares. Shaded ones are blue. With `onTap`, each square is a button. `numbered` writes 1, 2, 3 on the shaded ones. */
function gridEl(g: GridView, opts: { onTap?: (key: string) => void; numbered?: boolean; edge?: boolean } = {}): HTMLElement {
  const size = g.cols > 6 ? 2.25 : 2.75;
  const on = new Set(g.cells);
  const order = [...g.cells].sort((a, b) => { const [ar, ac] = a.split(',').map(Number), [br, bc] = b.split(',').map(Number); return ar - br || ac - bc; });
  const cells: HTMLElement[] = [];
  for (let r = 0; r < g.rows; r++) for (let c = 0; c < g.cols; c++) {
    const key = `${r},${c}`, shaded = on.has(key);
    const cls = `flex items-center justify-center text-xs font-extrabold border border-slate-300 ${shaded ? 'bg-sky-400 text-white' : 'bg-white'}`;
    const text = opts.numbered && shaded ? String(order.indexOf(key) + 1) : '';
    if (opts.onTap) {
      const b = h('button', { class: `${cls} cursor-pointer`, role: 'cell', text, attrs: { 'aria-label': `square ${r + 1},${c + 1}`, 'aria-pressed': String(shaded), type: 'button' } });
      b.addEventListener('click', () => opts.onTap!(key));
      cells.push(b);
    } else cells.push(h('div', { class: cls, role: 'cell', text }));
  }
  return h('div', {
    class: `grid ${opts.edge ? 'outline outline-4 outline-amber-400' : ''}`, role: 'grid',
    style: { gridTemplateColumns: `repeat(${g.cols}, ${size}rem)`, gridAutoRows: `${size}rem` },
  }, ...cells);
}

function explore(el: HTMLElement, ctx: ToyContext): View {
  const speak = (t: string) => { if (ctx.autoRead) say(ctx, t); };
  const outEl = (role: string, text = '') => { const o = h('div', { class: OUT, role, text }); o.setAttribute('aria-live', 'polite'); return o; };

  // Card 1: build a rectangle, see its area and its perimeter.
  let w = 4, ht = 3, mode: 'perimeter' | 'area' = 'perimeter';
  const box = h('div', { class: 'flex justify-center max-w-full overflow-x-auto p-1' });
  const out = outEl('build-verdict');
  const sizeText = h('div', { class: 'font-display text-base font-bold text-slate-700 text-center', role: 'build-size' });
  const paint = (announce: boolean) => {
    box.replaceChildren(gridEl({ rows: ht, cols: w, cells: rectCells(w, ht) }, { numbered: mode === 'area', edge: mode === 'perimeter' }));
    sizeText.textContent = `${w} across, ${ht} down`;
    out.textContent = mode === 'area'
      ? `Area: count the squares inside. ${w} × ${ht} = ${w * ht} squares.`
      : `Perimeter: add the sides around the edge. ${w} + ${ht} + ${w} + ${ht} = ${2 * (w + ht)} units.`;
    if (announce) speak(out.textContent);
  };
  const modes = ['Perimeter', 'Area'].map((l, i) => button(l, () => { mode = i === 0 ? 'perimeter' : 'area'; select(); paint(true); ctx.sfx.tick(); }, CHIP, 'build-mode'));
  const select = () => modes.forEach((b, i) => {
    const sel = (i === 0) === (mode === 'perimeter');
    b.classList.toggle('border-ocean', sel); b.classList.toggle('bg-sky-50', sel); b.setAttribute('aria-pressed', String(sel));
  });
  const adj = (label: string, role: string, down: () => void, up: () => void) => h('div', { class: 'flex items-center gap-2' },
    h('span', { class: 'text-sm font-extrabold text-slate-500 w-14 text-right', text: label }),
    button('−', down, STEP, `${role}-down`), button('+', up, STEP, `${role}-up`));
  const setW = (d: number) => { w = Math.min(8, Math.max(1, w + d)); paint(true); ctx.sfx.tick(); };
  const setH = (d: number) => { ht = Math.min(6, Math.max(1, ht + d)); paint(true); ctx.sfx.tick(); };
  select(); paint(false);
  const buildCard = h('div', { class: `${CARD} border-sky-100` }, h('div', { class: TITLE, text: 'Perimeter and area' }),
    h('div', { class: 'flex gap-2' }, ...modes), box, sizeText,
    adj('Across', 'build-w', () => setW(-1), () => setW(1)), adj('Down', 'build-h', () => setH(-1), () => setH(1)),
    button('Make it a square', () => { ht = w; paint(true); ctx.sfx.tick(); }, CHIP, 'build-square'), out);

  // Card 2: colour squares on a grid. The area is the squares you coloured.
  const cells = new Set<string>();
  const drawBox = h('div', { class: 'flex justify-center max-w-full overflow-x-auto p-1' });
  const drawOut = outEl('draw-verdict', 'Tap squares to colour them.');
  const paintDraw = () => {
    drawBox.replaceChildren(gridEl({ rows: 5, cols: 8, cells: [...cells] }, { onTap: toggle }));
  };
  const toggle = (key: string) => {
    if (cells.has(key)) cells.delete(key); else cells.add(key);
    paintDraw();
    drawOut.textContent = cells.size === 0 ? 'Tap squares to colour them.'
      : `You coloured ${cells.size} ${cells.size === 1 ? 'square' : 'squares'}. The area is ${cells.size}. The edge around your shape is ${perimeterOf([...cells])} units long.`;
    ctx.sfx.tick();
    speak(drawOut.textContent);
  };
  paintDraw();
  const drawCard = h('div', { class: `${CARD} border-emerald-100` }, h('div', { class: TITLE, text: 'Draw on the grid' }),
    h('p', { class: 'text-sm font-bold text-slate-600 text-center', text: 'Colour squares to draw a rectangle or any shape. Then see its area.' }), drawBox, drawOut,
    button('Clear', () => { cells.clear(); paintDraw(); drawOut.textContent = 'Tap squares to colour them.'; ctx.sfx.tick(); }, CHIP, 'draw-clear'));

  const root = h('div', { class: 'flex flex-col gap-4 w-full min-w-0 max-w-[640px] mx-auto' }, buildCard, drawCard, learnCard(LEARN, showMeCard(ctx)));
  el.append(root);
  return { destroy: () => root.remove() };
}

/** Explore "Show me": plays the Challenge reveal on a fresh sample, then says how to work it out. */
function showMeCard(ctx: ToyContext): HTMLElement {
  const stageBox = h('div', { class: 'w-full min-w-0 flex flex-col items-center gap-2', role: 'showme-stage' });
  let view: View | null = null;
  let run = 0;
  let turn = 0;
  let samples = packOf<typeof areaPerimeterPack>(ctx).generateQuestions(ctx.stage, 4, Math.random);
  const play = () => {
    ctx.sfx.tick();
    const mine = ++run;
    view?.destroy(); view = null;
    stageBox.replaceChildren();
    if (turn > 0 && turn % samples.length === 0) samples = packOf<typeof areaPerimeterPack>(ctx).generateQuestions(ctx.stage, 4, Math.random);
    const q = samples[turn++ % samples.length];
    stageBox.append(h('p', { class: 'font-display text-lg font-bold text-slate-700 text-center', text: q.prompt }));
    void areaPerimeterEngine.demonstrate!(stageBox, q, ctx).then(v => {
      if (mine !== run) { v.destroy(); return; }
      view = v;
      const how = packOf<typeof areaPerimeterPack>(ctx).explain(q, q.target).how;
      stageBox.append(h('p', { class: 'text-center font-display text-base font-bold text-emerald-700', role: 'demo-result', text: how }));
      if (ctx.autoRead) say(ctx, how.replace(/×/g, 'times'));
    });
  };
  return h('div', { class: 'bg-white rounded-3xl p-3 border-4 border-emerald-100 toy-card flex flex-col items-center gap-2 w-full', role: 'showme-card' },
    h('span', { class: 'text-xs font-extrabold uppercase tracking-wider text-slate-400', text: 'Watch how it works' }),
    button('▶️ Show me', play, 'bg-emerald-100 text-emerald-900 border-2 border-emerald-200 text-base', 'showme'),
    stageBox);
}

function renderBody(el: HTMLElement, q: AreaQuestion): { root: HTMLElement; box: HTMLElement } {
  const box = h('div', { class: 'w-full min-w-0' });
  const root = h('div', { class: 'flex flex-col items-center gap-4 w-full min-w-0 max-w-[640px] mx-auto' }, q.grid ? gridEl(q.grid) : null, box);
  el.append(root);
  return { root, box };
}

function renderChallenge(el: HTMLElement, q: AreaQuestion, ctx: ToyContext): ChallengeView<string | null> {
  const { root, box } = renderBody(el, q);
  const cards = createChoiceCards(box, { options: q.options.map(o => ({ id: o, label: o })), onSelect: () => ctx.sfx.tick() });
  return { getAnswer: () => cards.selected(), reset: () => cards.reset(), destroy: () => root.remove() };
}

export const areaPerimeterEngine: ToyEngine<AreaQuestion, string | null> = {
  meta: {
    id: 'areaPerimeter', subject: 'math', strand: 'geometry', stages: [3], title: 'Area & Perimeter', icon: '📐',
    objective: 'Know that perimeter is the distance around a shape and area is the space inside it, and find both for rectangles and squares on a grid.',
  },
  explore,
  renderChallenge,
  describeAnswer: (_q, answer) => (answer === null ? 'nothing yet' : answer),
  async demonstrate(el, q, ctx) {
    const { root, box } = renderBody(el, q);
    const cards = createChoiceCards(box, { options: q.options.map(o => ({ id: o, label: o })) });
    cards.setLocked(true);
    const view: View = { destroy: () => root.remove() };
    await sleep(400);
    if (!root.isConnected) return view;
    cards.highlight(q.target, 'correct');
    ctx.sfx.tick();
    if (ctx.autoRead) say(ctx, `This one: ${q.target}.`);
    await sleep(800);
    return view;
  },
};
