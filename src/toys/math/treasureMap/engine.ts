import type { ChallengeView, Stage, ToyContext, ToyEngine, View } from '../../../core/types';
import { THINGS, fmtMove, waysFor, type MapItem, type MapQuestion, type MapView } from '../../../packs/math/treasureMap';
import { createChoiceCards } from '../../../ui/kit/choiceCards';
import { button, h } from '../../../ui/dom';
import { learnCard } from '../learnCard';

export type { MapQuestion };

const LEARN: Partial<Record<Stage, string[]>> = {
  1: [
    'Above means higher up. Below means lower down.',
    'Left and right are the sides. To the left of means on the left side. To the right of means on the right side.',
    'Between means in the middle of two things.',
    'To describe where something is, say which thing it is above, below, or beside.',
  ],
  2: [
    'A move tells you which way to go and how many squares. 2 right means go 2 squares to the right.',
    'To go from one place to another, count the squares across first. Then count the squares up or down.',
    'Move one square at a time and count each step. The square you stop on is where you land.',
    'Above, below, left and right still help you say where things are.',
  ],
  3: [
    'A compass has four points. North is at the top of the map. South is at the bottom.',
    'East is on the right of the map. West is on the left.',
    'North and south are opposite. East and west are opposite.',
    'Moves can use compass words. 2 east means go 2 squares to the right. 1 south means go 1 square down.',
  ],
};

const say = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };
const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));

const CARD = 'bg-white rounded-3xl p-3 border-4 toy-card flex flex-col gap-2 min-w-0 items-center';
const TITLE = 'text-xs font-extrabold uppercase tracking-wider text-slate-400';
const CHIP = 'bg-white border-2 border-slate-300 text-slate-700 !px-3 !min-h-10 text-sm';
const OUT = 'font-display text-base font-bold text-ocean text-center min-h-8';
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

interface MapOpts { walker?: { r: number; c: number }; onTapItem?: (it: MapItem) => void; itemRole?: string }

/** The map: a grid of squares with things in them. With a compass, N, E, S, W sit around it. */
function mapEl(m: MapView, opts: MapOpts = {}): HTMLElement {
  const cells: HTMLElement[] = [];
  for (let r = 0; r < m.rows; r++) for (let c = 0; c < m.cols; c++) {
    const it = m.items.find(i => i.r === r && i.c === c);
    const here = opts.walker && opts.walker.r === r && opts.walker.c === c;
    const cls = `relative flex flex-col items-center justify-center border border-slate-300 bg-white ${here ? 'outline outline-4 outline-amber-400 z-10' : ''}`;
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

// A fixed map for Explore: 5 across, 4 down.
const EXPLORE_MAP: MapView = {
  rows: 4, cols: 5,
  items: ([['tree', 0, 1], ['house', 0, 4], ['cat', 1, 3], ['fish', 2, 0], ['star', 2, 2], ['boat', 3, 4], ['flower', 3, 1]] as const)
    .map(([name, r, c]) => ({ ...THINGS.find(t => t.name === name)!, r, c })),
};

function explore(el: HTMLElement, ctx: ToyContext): View {
  const ways = waysFor(ctx.stage);
  const compass = ctx.stage === 3;
  const map: MapView = { ...EXPLORE_MAP, compass: compass || undefined };
  const start = { r: 1, c: 1 };
  let me = { ...start };
  const speak = (t: string) => { if (ctx.autoRead) say(ctx, t); };
  const outEl = (role: string, text = '') => { const o = h('div', { class: OUT, role, text }); o.setAttribute('aria-live', 'polite'); return o; };

  // Card 1: walk around the map. The words show where you went.
  const walkBox = h('div', { class: 'w-full' });
  const walkOut = outEl('walk-verdict', 'Use the buttons to walk around the map.');
  const paintWalk = () => walkBox.replaceChildren(mapEl(map, { walker: me }));
  const arrow = ['⬆️', '⬇️', '⬅️', '➡️'];
  const walk = (i: number) => {
    const w = ways[i];
    const r = me.r + w.dr, c = me.c + w.dc;
    if (r < 0 || c < 0 || r >= map.rows || c >= map.cols) { walkOut.textContent = 'That is the edge of the map. Try another way.'; ctx.sfx.tryAgain(); speak(walkOut.textContent); return; }
    me = { r, c }; paintWalk(); paintFind();
    const on = map.items.find(k => k.r === r && k.c === c);
    const net = me.r === start.r && me.c === start.c ? 'You are back at the start.' : `From the start: ${fmtMove(ways, me.c - start.c, me.r - start.r)}.`;
    walkOut.textContent = `You moved 1 ${w.go}. ${on ? `You are on the ${on.name}.` : 'You are on an empty square.'} ${net}`;
    ctx.sfx.tick(); speak(walkOut.textContent);
  };
  const pad = h('div', { class: 'flex flex-wrap justify-center gap-2' },
    ...ways.map((w, i) => button(`${arrow[i]} ${cap(w.go)}`, () => walk(i), CHIP, `walk-${w.go}`)),
    button('Back to start', () => { me = { ...start }; paintWalk(); paintFind(); walkOut.textContent = 'You are back at the start.'; ctx.sfx.tick(); }, CHIP, 'walk-reset'));
  paintWalk();
  const walkCard = h('div', { class: `${CARD} border-sky-100` }, h('div', { class: TITLE, text: 'Walk the map' }),
    h('p', { class: 'text-sm font-bold text-slate-600 text-center', text: 'Tap a button to move 1 square. The 🚶 shows where you are.' }), walkBox, pad, walkOut);

  // Card 2: tap a thing to hear where it is from you.
  const findBox = h('div', { class: 'w-full' });
  const findOut = outEl('find-verdict', 'Tap a thing to see where it is.');
  const paintFind = () => findBox.replaceChildren(mapEl(map, { walker: me, itemRole: 'find-item', onTapItem: it => {
    const dx = it.c - me.c, dy = it.r - me.r;
    if (dx === 0 && dy === 0) findOut.textContent = `You are standing on the ${it.name}!`;
    else {
      const line = dx === 0 || dy === 0 ? ways.find(k => k.dr === Math.sign(dy) && k.dc === Math.sign(dx))! : null;
      findOut.textContent = `The ${it.name} is ${fmtMove(ways, dx, dy)} from you.${line ? ` So it is ${line.side} you.` : ''}`;
    }
    ctx.sfx.tick(); speak(findOut.textContent);
  } }));
  paintFind();
  const findCard = h('div', { class: `${CARD} border-emerald-100` }, h('div', { class: TITLE, text: 'Where is it?' }),
    h('p', { class: 'text-sm font-bold text-slate-600 text-center', text: 'Tap a thing. Walk first to see it from a new place.' }), findBox, findOut);

  const root = h('div', { class: 'flex flex-col gap-4 w-full min-w-0 max-w-[640px] mx-auto' }, walkCard, findCard, learnCard(LEARN[ctx.stage] ?? LEARN[3]!));
  el.append(root);
  return { destroy: () => root.remove() };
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
