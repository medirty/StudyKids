import type { ChallengeView, Stage, ToyContext, ToyEngine, View } from '../../../core/types';
import type { treasureMapPack, MapItem, MapQuestion, MapView } from '../../../packs/math/treasureMap';
import { packOf } from '../../../core/contentPack';
import { THINGS, fmtMove, waysFor } from './shared';
import { createChoiceCards } from '../../../ui/kit/choiceCards';
import { button, h } from '../../../ui/dom';
import { learnCard } from '../learnCard';

export type { MapQuestion };

const LEARN: Partial<Record<Stage, string[]>> = {
  1: [
    'Above is higher up. Below is lower down.',
    'Left and right are the two sides. Between is in the middle of two things.',
    'Example: the cat is between the dog and the bird. The dog is left of the cat. The bird is right.',
  ],
  2: [
    'A move says which way and how many squares. 2 right is 2 squares to the right.',
    'Count the squares across first. Then up or down.',
    'Example: 3 right and 1 up. Move 3 squares across. Then 1 up. That is where you land.',
  ],
  3: [
    'North is the top of the map. South is the bottom. East is right. West is left.',
    'Opposites: 2 east then 2 west brings you back.',
    'Example: 3 east and 2 south. Go 3 squares right. Then 2 squares down.',
  ],
};

const say = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };
const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));

const CARD = 'bg-white rounded-3xl p-3 border-4 toy-card flex flex-col gap-2 min-w-0 items-center';
const TITLE = 'text-xs font-extrabold uppercase tracking-wider text-slate-400';
const CHIP = 'bg-white border-2 border-slate-300 text-slate-700 !px-3 !min-h-10 text-sm';
const OUT = 'font-display text-base font-bold text-ocean text-center min-h-8';
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

interface MapOpts { walker?: { r: number; c: number }; pin?: { r: number; c: number }; onTapItem?: (it: MapItem) => void; itemRole?: string }

/** The map: a grid of squares with things in them. With a compass, N, E, S, W sit around it. */
function mapEl(m: MapView, opts: MapOpts = {}): HTMLElement {
  const cells: HTMLElement[] = [];
  for (let r = 0; r < m.rows; r++) for (let c = 0; c < m.cols; c++) {
    const it = m.items.find(i => i.r === r && i.c === c);
    const here = opts.walker && opts.walker.r === r && opts.walker.c === c;
    const pinned = opts.pin && opts.pin.r === r && opts.pin.c === c;
    const cls = `relative flex flex-col items-center justify-center border border-slate-300 bg-white ${here || pinned ? 'outline outline-4 outline-amber-400 z-10' : ''}`;
    const inner = [
      here ? h('span', { class: 'absolute top-0 left-0.5 text-sm', text: '🚶', attrs: { 'aria-label': 'you' } }) : null,
      it ? h('span', { class: 'text-2xl leading-none', text: it.emoji, attrs: { 'aria-hidden': 'true' } }) : null,
      it ? h('span', { class: 'text-[10px] font-extrabold text-slate-600', text: it.name }) : null,
    ];
    if (it && opts.onTapItem) {
      const b = h('button', { class: `${cls} cursor-pointer`, role: opts.itemRole ?? 'map-item', attrs: { type: 'button', 'aria-label': it.name } }, ...inner);
      b.addEventListener('click', () => opts.onTapItem!(it));
      cells.push(b);
    } else cells.push(h('div', { class: cls, role: 'cell', attrs: it ? { 'aria-label': it.name } : {} }, ...inner));
  }
  // Cells that are buttons still count as map squares for the grid; keep one role on plain squares.
  const grid = h('div', { class: 'grid', role: 'grid', style: { gridTemplateColumns: `repeat(${m.cols}, 3.6rem)`, gridAutoRows: '3.6rem' } }, ...cells);
  if (!m.compass) return h('div', { class: 'flex justify-center max-w-full overflow-x-auto p-1' }, grid);
  const lab = (t: string) => h('div', { class: 'text-sm font-extrabold text-ocean text-center px-1', text: t });
  return h('div', { class: 'flex justify-center max-w-full overflow-x-auto p-1' },
    h('div', { class: 'grid items-center justify-items-center', role: 'compass', style: { gridTemplateColumns: 'auto auto auto' } },
      h('div'), lab('N'), h('div'), lab('W'), grid, lab('E'), h('div'), lab('S'), h('div')));
}

// Fixed maps for Explore. Grades 2-3: 5 across, 4 down. Grade 1: a small 3 by 3 map with things in lines.
const place = (list: readonly (readonly [string, number, number])[]): MapItem[] => list.map(([name, r, c]) => ({ ...THINGS.find(t => t.name === name)!, r, c }));
const EXPLORE_MAP: MapView = {
  rows: 4, cols: 5,
  items: place([['tree', 0, 1], ['house', 0, 4], ['cat', 1, 3], ['fish', 2, 0], ['star', 2, 2], ['boat', 3, 4], ['flower', 3, 1]]),
};
const EXPLORE_MAP_1: MapView = {
  rows: 3, cols: 3,
  items: place([['tree', 0, 0], ['cat', 0, 1], ['house', 0, 2], ['fish', 1, 0], ['star', 1, 2], ['boat', 2, 0], ['flower', 2, 1]]),
};

/** Grade 1: tap one thing, then another. Hear where the first is compared with the second. */
function explorePick(el: HTMLElement, ctx: ToyContext): View {
  const ways = waysFor(1);
  const map = EXPLORE_MAP_1;
  let first: MapItem | null = null;
  const speak = (t: string) => { if (ctx.autoRead) say(ctx, t); };
  const out = h('div', { class: OUT, role: 'pick-verdict', text: 'Tap a thing, then tap another thing.' });
  out.setAttribute('aria-live', 'polite');
  const box = h('div', { class: 'w-full' });
  const tell = (a: MapItem, b: MapItem): string => {
    if (a === b) return `That is the ${a.name}. Now tap a different thing.`;
    if (a.r !== b.r && a.c !== b.c) return `The ${a.name} and the ${b.name} are not in a line. Try two things in the same row or the same column.`;
    const w = ways.find(k => Math.sign(a.r - b.r) === k.dr && Math.sign(a.c - b.c) === k.dc)!;
    const mid = map.items.find(k => a.r === b.r ? k.r === a.r && k.c === (a.c + b.c) / 2 : k.c === a.c && k.r === (a.r + b.r) / 2);
    const line = `The ${a.name} is ${w.rel} the ${b.name}.`;
    return mid && a.r === b.r ? `${line} The ${mid.name} is between them.` : line;
  };
  const paint = () => box.replaceChildren(mapEl(map, { pin: first ?? undefined, itemRole: 'pick-item', onTapItem: it => {
    if (!first) { first = it; out.textContent = `You tapped the ${it.name}. Now tap another thing.`; }
    else { out.textContent = tell(first, it); first = null; }
    ctx.sfx.tick(); speak(out.textContent); paint();
  } }));
  paint();
  const card = h('div', { class: `${CARD} border-sky-100` }, h('div', { class: TITLE, text: 'Where is it?' }),
    h('p', { class: 'text-sm font-bold text-slate-600 text-center', text: 'Tap one thing, then another. Hear where the first one is.' }), box, out);
  const root = h('div', { class: 'flex flex-col gap-4 w-full min-w-0 max-w-[640px] mx-auto' }, card, learnCard(LEARN[1]!, showMeCard(ctx)));
  el.append(root);
  return { destroy: () => root.remove() };
}

/** Grades 2-3: one map. Walk with the buttons, tap a thing to hear where it is from you. */
function explore(el: HTMLElement, ctx: ToyContext): View {
  if (ctx.stage === 1) return explorePick(el, ctx);
  const ways = waysFor(ctx.stage);
  const compass = ctx.stage === 3;
  const map: MapView = { ...EXPLORE_MAP, compass: compass || undefined };
  const start = { r: 1, c: 1 };
  let me = { ...start };
  const speak = (t: string) => { if (ctx.autoRead) say(ctx, t); };
  const out = h('div', { class: OUT, role: 'walk-verdict', text: 'Use the buttons to walk. Tap a thing to hear where it is.' });
  out.setAttribute('aria-live', 'polite');
  const box = h('div', { class: 'w-full' });
  const paint = () => box.replaceChildren(mapEl(map, { walker: me, itemRole: 'find-item', onTapItem: it => {
    const dx = it.c - me.c, dy = it.r - me.r;
    if (dx === 0 && dy === 0) out.textContent = `You are standing on the ${it.name}!`;
    else {
      const line = dx === 0 || dy === 0 ? ways.find(k => k.dr === Math.sign(dy) && k.dc === Math.sign(dx))! : null;
      out.textContent = `The ${it.name} is ${fmtMove(ways, dx, dy)} from you.${line ? ` So it is ${line.side} you.` : ''}`;
    }
    ctx.sfx.tick(); speak(out.textContent);
  } }));
  const arrow = ['⬆️', '⬇️', '⬅️', '➡️'];
  // Grade 3: the path so far, with steps in the same direction joined: "2 east, 1 south".
  const steps: string[] = [];
  const pathEl = h('div', { class: 'text-sm font-bold text-slate-600 text-center min-h-6', role: 'path' });
  const paintPath = () => {
    const parts: string[] = [];
    for (const g of steps) {
      const last = parts[parts.length - 1];
      if (last && last.endsWith(` ${g}`)) parts[parts.length - 1] = `${parseInt(last, 10) + 1} ${g}`;
      else parts.push(`1 ${g}`);
    }
    pathEl.textContent = parts.length ? `Your path: ${parts.join(', ')}` : 'Your path will show here.';
  };
  paintPath();
  const walk = (i: number) => {
    const w = ways[i];
    const r = me.r + w.dr, c = me.c + w.dc;
    if (r < 0 || c < 0 || r >= map.rows || c >= map.cols) { out.textContent = 'That is the edge of the map. Try another way.'; ctx.sfx.tryAgain(); speak(out.textContent); return; }
    me = { r, c }; paint();
    steps.push(w.go); paintPath();
    const on = map.items.find(k => k.r === r && k.c === c);
    const net = me.r === start.r && me.c === start.c ? 'You are back at the start.' : `From the start: ${fmtMove(ways, me.c - start.c, me.r - start.r)}.`;
    out.textContent = `You moved 1 ${w.go}. ${on ? `You are on the ${on.name}.` : 'You are on an empty square.'} ${net}`;
    ctx.sfx.tick(); speak(out.textContent);
  };
  const pad = h('div', { class: 'flex flex-wrap justify-center gap-2' },
    ...ways.map((w, i) => button(`${arrow[i]} ${cap(w.go)}`, () => walk(i), CHIP, `walk-${w.go}`)),
    button('Back to start', () => { me = { ...start }; steps.length = 0; paintPath(); paint(); out.textContent = 'You are back at the start.'; ctx.sfx.tick(); }, CHIP, 'walk-reset'));
  // Grade 2: write a move (squares across, squares down), then press Go to follow it.
  let across = 2, down = 1;
  const planEl = h('div', { class: 'font-display text-lg font-bold text-coral text-center', role: 'plan' });
  const planPaint = () => { planEl.textContent = `Move: ${fmtMove(ways, across, down)}`; };
  const nudge = (which: 'across' | 'down', d: number) => {
    if (which === 'across') across = Math.min(4, Math.max(-4, across + d)); else down = Math.min(3, Math.max(-3, down + d));
    ctx.sfx.tick(); planPaint();
  };
  const goPlan = () => {
    const r = me.r + down, c = me.c + across;
    if (r < 0 || c < 0 || r >= map.rows || c >= map.cols) { out.textContent = 'That move goes off the map. Try a smaller move.'; ctx.sfx.tryAgain(); speak(out.textContent); return; }
    me = { r, c }; paint();
    const on = map.items.find(k => k.r === r && k.c === c);
    out.textContent = `You followed ${fmtMove(ways, across, down)}. ${on ? `You landed on the ${on.name}.` : 'You landed on an empty square.'}`;
    ctx.sfx.tick(); speak(out.textContent);
  };
  const planner = ctx.stage === 2 ? h('div', { class: `${CARD} border-violet-100` },
    h('div', { class: TITLE, text: 'Write a move' }),
    h('div', { class: 'flex flex-wrap justify-center gap-2' },
      button('◀ Across', () => nudge('across', -1), CHIP, 'across-less'), button('Across ▶', () => nudge('across', 1), CHIP, 'across-more'),
      button('▲ Down', () => nudge('down', -1), CHIP, 'down-less'), button('Down ▼', () => nudge('down', 1), CHIP, 'down-more')),
    planEl, button('Go!', goPlan, 'bg-coral text-white', 'plan-go')) : null;
  planPaint();
  paint();
  const card = h('div', { class: `${CARD} border-sky-100` }, h('div', { class: TITLE, text: 'Walk the map' }),
    h('p', { class: 'text-sm font-bold text-slate-600 text-center', text: 'Tap a button to move 1 square. The 🚶 shows where you are. Tap a thing to hear where it is from you.' }), box, pad, ...(compass ? [pathEl] : []), out);
  const root = h('div', { class: 'flex flex-col gap-4 w-full min-w-0 max-w-[640px] mx-auto' }, card, planner, learnCard(LEARN[ctx.stage] ?? LEARN[3]!, showMeCard(ctx)));
  el.append(root);
  return { destroy: () => root.remove() };
}

/** Explore "Show me": plays the Challenge reveal on a fresh sample, then says how to work it out. */
function showMeCard(ctx: ToyContext): HTMLElement {
  const stageBox = h('div', { class: 'w-full min-w-0 flex flex-col items-center gap-2', role: 'showme-stage' });
  let view: View | null = null;
  let run = 0;
  let turn = 0;
  let samples = packOf<typeof treasureMapPack>(ctx).generateQuestions(ctx.stage, 4, Math.random);
  const play = () => {
    ctx.sfx.tick();
    const mine = ++run;
    view?.destroy(); view = null;
    stageBox.replaceChildren();
    if (turn > 0 && turn % samples.length === 0) samples = packOf<typeof treasureMapPack>(ctx).generateQuestions(ctx.stage, 4, Math.random);
    const q = samples[turn++ % samples.length];
    stageBox.append(h('p', { class: 'font-display text-lg font-bold text-slate-700 text-center', text: q.prompt }));
    void treasureMapEngine.demonstrate!(stageBox, q, ctx).then(v => {
      if (mine !== run) { v.destroy(); return; }
      view = v;
      const how = packOf<typeof treasureMapPack>(ctx).explain(q, q.target).how;
      stageBox.append(h('p', { class: 'text-center font-display text-base font-bold text-emerald-700', role: 'demo-result', text: how }));
      if (ctx.autoRead) say(ctx, how);
    });
  };
  return h('div', { class: 'bg-white rounded-3xl p-3 border-4 border-emerald-100 toy-card flex flex-col items-center gap-2 w-full', role: 'showme-card' },
    h('span', { class: TITLE, text: 'Watch how it works' }),
    button('▶️ Show me', play, 'bg-emerald-100 text-emerald-900 border-2 border-emerald-200 text-base', 'showme'),
    stageBox);
}

function renderBody(el: HTMLElement, q: MapQuestion): { root: HTMLElement; box: HTMLElement } {
  const box = h('div', { class: 'w-full min-w-0' });
  const root = h('div', { class: 'flex flex-col items-center gap-4 w-full min-w-0 max-w-[640px] mx-auto' }, mapEl(q.map), box);
  el.append(root);
  return { root, box };
}

function renderChallenge(el: HTMLElement, q: MapQuestion, ctx: ToyContext): ChallengeView<string | null> {
  const { root, box } = renderBody(el, q);
  const cards = createChoiceCards(box, { options: q.options.map(o => ({ id: o, label: o })), onSelect: () => ctx.sfx.tick() });
  return { getAnswer: () => cards.selected(), reset: () => cards.reset(), destroy: () => root.remove() };
}

export const treasureMapEngine: ToyEngine<MapQuestion, string | null> = {
  meta: {
    id: 'treasureMap', subject: 'math', strand: 'geometry', stages: [1, 2, 3], title: 'Treasure Map', icon: '🗺️',
    objective: {
      1: 'Use words like above, below, left, right and between to say where things are on a map.',
      2: 'Describe a move on a map with how many squares and which way, and follow it to see where you land.',
      3: 'Use the compass points north, south, east and west to say where things are and to follow a path.',
    },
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
