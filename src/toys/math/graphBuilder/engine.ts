import type { ChallengeView, Stage, ToyContext, ToyEngine, View } from '../../../core/types';
import type { Cat, ChartStyle, GraphQuestion, SetsStyle, graphBuilderPack } from '../../../packs/math/graphBuilder';
import { packOf } from '../../../core/contentPack';
import { MAX_COUNT, SETS_PAIRS, SORT_COLOURS, SORT_ITEMS, THEMES, stylesFor, twoWayBox, twoWayBoxes } from './shared';
import { createChoiceCards } from '../../../ui/kit/choiceCards';
import { button, h } from '../../../ui/dom';
import { learnCard } from '../learnCard';
import { chartPicture, pictureFor, rawPicture, setsPicture, type SetRegion } from './draw';

export type { GraphQuestion };

const LEARN: Record<Stage, string[]> = {
  1: [
    'A graph shows how many of each kind. The longest column has the most.',
    'Example: 5 red boxes and 3 blue boxes. Red has the most. Blue has the least.',
    'Sort things by colour or kind. Then count each group once.',
  ],
  2: [
    'A graph, a pictogram and a table can show the same numbers.',
    'How many more? 7 and 4. Count on from 4 to 7. That is 3 more.',
    'Altogether: 7 + 4 + 2 = 13.',
    'Careful: read the numbers, not just how tall the columns look.',
  ],
  3: [
    'Tally: four lines and one across make 5.',
    'Example: one group of 5 and 3 lines. 5 + 3 = 8.',
    'Bar chart: follow the end of the bar down to the number.',
    'Venn or Carroll diagram: the middle is in both groups.',
    'The difference is the most take away the least. 12 − 4 = 8.',
  ],
} as Record<Stage, string[]>;

const STYLE_NAMES: Record<ChartStyle, string> = { blocks: 'Block graph', picto: 'Pictogram', table: 'Table', tally: 'Tally chart', bars: 'Bar chart' };

const say = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };
const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));

const CARD = 'bg-white rounded-3xl p-3 border-4 toy-card flex flex-col gap-2 min-w-0 items-center';
const TITLE = 'text-xs font-extrabold uppercase tracking-wider text-slate-400';
const CHIP = 'bg-white border-2 border-slate-300 text-slate-700 !px-3 !min-h-10 text-sm';
const CHIP_ON = 'bg-sky-100 border-2 border-sky-400 text-sky-900 !px-3 !min-h-10 text-sm';
const OUT = 'font-display text-base font-bold text-ocean text-center min-h-8';
const CAP = 10;

const joinNames = (names: string[]) => (names.length <= 2 ? names.join(' and ') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`);

/** The sentences Explore says about a graph. They match what the Challenge questions ask. */
function describeGraph(cats: Cat[], stage: Stage): string {
  const all = cats.reduce((s, c) => s + c.n, 0);
  if (all === 0) return 'Tap a picture to add a vote. The graph grows.';
  const hi = Math.max(...cats.map(c => c.n)), lo = Math.min(...cats.map(c => c.n));
  const top = cats.filter(c => c.n === hi).map(c => c.label), low = cats.filter(c => c.n === lo).map(c => c.label);
  const parts: string[] = [];
  parts.push(hi === lo ? 'They all have the same number.' : `The most is ${joinNames(top)} with ${hi}. The least is ${joinNames(low)} with ${lo}.`);
  if (stage >= 2) {
    if (hi !== lo) parts.push(`${joinNames(top)} has ${hi - lo} more than ${joinNames(low)}.`);
    parts.push(`Altogether there are ${all}.`);
  }
  if (stage === 3 && hi !== lo) parts.push(`The range is ${hi - lo}: the most take away the least.`);
  if (stage >= 2) {
    const twins = cats.filter(c => cats.filter(d => d.n === c.n).length > 1 && c.n > 0);
    if (twins.length >= 2 && hi !== lo) parts.push(`${joinNames(twins.map(c => c.label))} are the same.`);
    else if (hi !== lo) parts.push('Tap to make two kinds have the same number.');
  }
  return parts.join(' ');
}

function explore(el: HTMLElement, ctx: ToyContext): View {
  const speak = (t: string) => { if (ctx.autoRead) say(ctx, t); };
  const outEl = (role: string, text = '') => { const o = h('div', { class: OUT, role, text }); o.setAttribute('aria-live', 'polite'); return o; };
  const cards: HTMLElement[] = [];
  const max = MAX_COUNT[ctx.stage] ?? 8;

  // Card 1: collect votes, then see them as a graph.
  let themeIx = 0, style: ChartStyle = stylesFor(ctx.stage)[0];
  const START: Record<Stage, number[]> = { 1: [3, 1, 4], 2: [3, 1, 4, 2], 3: [7, 3, 9, 5] } as Record<Stage, number[]>;
  const start = (): number[] => START[ctx.stage] ?? START[2];
  let votes: number[] = [];
  const reset = (to: number[]) => { votes = to.flatMap((n, i) => Array<number>(n).fill(i)); };
  reset(start());
  const catsNow = (): Cat[] => { const t = THEMES[themeIx].cats.slice(0, ctx.stage === 1 ? 3 : 4); return t.map((c, i) => ({ ...c, n: votes.filter(v => v === i).length })); };

  const pile = h('div', { class: 'w-full', attrs: { 'aria-label': 'The votes so far' } });
  const chart = h('div', { class: 'w-full' });
  const themeChips = h('div', { class: 'flex flex-wrap justify-center gap-2' });
  const styleChips = h('div', { class: 'flex flex-wrap justify-center gap-2' });
  const voteBtns = h('div', { class: 'flex flex-wrap justify-center gap-2' });
  const out = outEl('graph-verdict');
  const paint = (announce: boolean) => {
    const cats = catsNow();
    pile.replaceChildren(votes.length ? rawPicture(votes.map(v => cats[v].emoji)) : h('div', { class: 'text-sm font-bold text-slate-400 text-center', text: 'No votes yet.' }));
    chart.replaceChildren(chartPicture(style, cats, max));
    themeChips.replaceChildren(...THEMES.map((t, i) => button(t.title, () => { themeIx = i; reset(start()); paint(true); ctx.sfx.tick(); }, i === themeIx ? CHIP_ON : CHIP, `theme-${i}`)));
    styleChips.replaceChildren(...stylesFor(ctx.stage).map(s => button(STYLE_NAMES[s], () => { style = s; paint(false); ctx.sfx.tick(); }, s === style ? CHIP_ON : CHIP, `style-${s}`)));
    voteBtns.replaceChildren(...cats.map((c, i) => button(`${c.emoji} ${c.label}`, () => {
      if (c.n >= max) { out.textContent = `That is the most the graph can hold: ${max}. Try another one.`; return; }
      votes.push(i); paint(true); ctx.sfx.tick();
    }, CHIP, `vote-${i}`)));
    out.textContent = describeGraph(cats, ctx.stage);
    if (announce) speak(out.textContent);
  };
  paint(false);
  cards.push(h('div', { class: `${CARD} border-sky-100` }, h('div', { class: TITLE, text: 'Make a graph' }), themeChips,
    h('div', { class: 'text-sm font-bold text-slate-500', text: 'Tap to add a vote' }), voteBtns, pile, styleChips, chart,
    button('Start again', () => { votes = []; paint(true); ctx.sfx.tick(); }, CHIP, 'graph-clear'), out));

  // Card 1b: count loose pictures of each kind. Grades 2 and 3 then write the counts in a table.
  {
    const SETS: Record<Stage, number[][]> = {
      1: [[3, 2], [1, 4], [5, 2]], 2: [[3, 1, 4], [2, 4, 1], [1, 3, 5]], 3: [[5, 2, 6], [4, 6, 3], [2, 5, 1]],
    } as Record<Stage, number[][]>;
    const sets = SETS[ctx.stage] ?? SETS[2];
    const kinds = sets[0].length;
    const first = ctx.stage === 1 ? 'Tap a kind to count it. Look at each picture once.' : 'Tap a kind to count it. Then its number goes in the table.';
    let setIx = 0;
    let counted = new Set<number>();
    const pics = h('div', { class: 'w-full', role: 'count-pictures' });
    const rows = h('div', { class: 'w-full flex flex-col gap-2' });
    const cOut = outEl('count-verdict');
    const paintCount = (msg: string) => {
      const ns = sets[setIx], cs = THEMES[setIx % THEMES.length].cats.slice(0, kinds);
      // Mix the kinds so the pictures are loose, not already in groups.
      const items: string[] = [];
      for (let r = 0; r < Math.max(...ns); r++) cs.forEach((c, i) => { if (r < ns[i]) items.push(c.emoji); });
      pics.replaceChildren(rawPicture(items));
      rows.replaceChildren(...cs.map((c, i) => h('div', { class: 'grid items-center gap-2', style: { gridTemplateColumns: 'minmax(0, 1fr) 56px' } },
        button(`Count ${c.emoji} ${c.label}`, () => {
          counted.add(i);
          cOut.textContent = counted.size === cs.length
            ? `Yes! ${cs.map((k, j) => `${k.label} ${ns[j]}`).join(', ')}. ${ctx.stage === 1 ? 'You counted every kind.' : 'This table matches the pictures.'}`
            : `Count the ${c.emoji}: ${ns[i]}.${ctx.stage === 1 ? '' : ` Write ${ns[i]} in the table.`}`;
          speak(cOut.textContent); paintCount(cOut.textContent); ctx.sfx.tick();
        }, counted.has(i) ? CHIP_ON : CHIP, `count-row-${i}`),
        h('div', { class: 'h-10 flex items-center justify-center rounded-lg border-2 border-slate-300 font-display text-lg font-bold text-ocean', role: `count-cell-${i}`, text: counted.has(i) ? String(ns[i]) : '?' }))));
      for (const r of rows.children) r.setAttribute('data-role', 'count-row');
      cOut.textContent = msg;
    };
    paintCount(first);
    cards.push(h('div', { class: `${CARD} border-amber-100` }, h('div', { class: TITLE, text: ctx.stage === 1 ? 'Count the pictures' : 'Count, then write a table' }), pics, rows,
      button('Next pictures', () => { setIx = (setIx + 1) % sets.length; counted = new Set(); paintCount(first); ctx.sfx.tick(); }, CHIP, 'count-next'), cOut));
  }

  // Card 2 (grades 1 and 2): sort things into boxes.
  if (ctx.stage <= 2) {
    let ix = 0;
    const item = h('div', { class: 'text-6xl leading-none text-center' });
    const boxes = h('div', { class: 'flex flex-wrap justify-center gap-2' });
    const sOut = outEl('sort-verdict');
    let options: string[] = [];
    const paintSort = (msg: string) => {
      const it = SORT_ITEMS[ix];
      item.textContent = it.emoji;
      const other = SORT_COLOURS.filter(c => c !== it.colour)[ix % 3];
      const two = ctx.stage === 2;
      const answer = two ? twoWayBox(it.colour, it.fruit) : `${it.colour} things`;
      const base = two ? twoWayBoxes(it, other) : [`${it.colour} things`, `${other} things`];
      options = ix % 2 ? [...base].reverse() : base;
      boxes.replaceChildren(...options.map(o => button(o, () => {
        const right = o === answer;
        sOut.textContent = right
          ? (two ? `Yes! The ${it.name} is ${it.colour.toLowerCase()} and ${it.fruit ? 'a fruit' : 'not a fruit'}, so it goes in the "${answer}" box.` : `Yes! The ${it.name} is ${it.colour.toLowerCase()}, so it goes in the ${it.colour.toLowerCase()} box.`)
          : (two ? `Ask two questions about the ${it.name}. What colour is it? Is it a fruit?` : `Look at the colour of the ${it.name}. Which box has that colour?`);
        speak(sOut.textContent); ctx.sfx.tick();
      }, CHIP, `box-${o}`)));
      sOut.textContent = msg;
    };
    paintSort('Which box does it go in? Sorting makes things easy to count.');
    cards.push(h('div', { class: `${CARD} border-emerald-100` }, h('div', { class: TITLE, text: 'Sort it' }), item, boxes,
      button('Next one', () => { ix = (ix + 1) % SORT_ITEMS.length; paintSort('Which box does it go in? Sorting makes things easy to count.'); ctx.sfx.tick(); }, CHIP, 'sort-next'), sOut));
  }

  // Card 3 (grade 3): two groups that overlap.
  if (ctx.stage === 3) {
    let pairIx = 0, setsStyle: SetsStyle = 'venn', region: SetRegion | null = null;
    const DATA = [{ onlyA: 4, both: 3, onlyB: 5, neither: 2 }, { onlyA: 2, both: 4, onlyB: 3, neither: 5 }, { onlyA: 6, both: 2, onlyB: 1, neither: 4 }];
    const dia = h('div', { class: 'w-full flex justify-center' });
    const kinds = h('div', { class: 'flex flex-wrap justify-center gap-2' });
    const vOut = outEl('sets-verdict', 'Tap a number. It tells you how many children are in that part.');
    const say3 = (r: SetRegion) => {
      const p = SETS_PAIRS[pairIx], d = DATA[pairIx];
      return r === 'both' ? `${d.both} children ${p.verb} both ${p.a} and ${p.b}. They are in the middle, in both groups.`
        : r === 'onlyA' ? `${d.onlyA} children ${p.verb} only ${p.a}. With the ${d.both} in both, ${d.onlyA + d.both} ${p.verb} ${p.a}.`
        : r === 'onlyB' ? `${d.onlyB} children ${p.verb} only ${p.b}. With the ${d.both} in both, ${d.onlyB + d.both} ${p.verb} ${p.b}.`
        : `${d.neither} children are in neither group.`;
    };
    const paintSets = () => {
      dia.replaceChildren(setsPicture(setsStyle, { a: SETS_PAIRS[pairIx].a, b: SETS_PAIRS[pairIx].b, ...DATA[pairIx] }, r => { region = r; paintSets(); vOut.textContent = say3(r); speak(vOut.textContent); ctx.sfx.tick(); }, region));
      kinds.replaceChildren(
        button('Venn diagram', () => { setsStyle = 'venn'; paintSets(); ctx.sfx.tick(); }, setsStyle === 'venn' ? CHIP_ON : CHIP, 'sets-venn-btn'),
        button('Carroll diagram', () => { setsStyle = 'carroll'; paintSets(); ctx.sfx.tick(); }, setsStyle === 'carroll' ? CHIP_ON : CHIP, 'sets-carroll-btn'),
        button('Next groups', () => { pairIx = (pairIx + 1) % SETS_PAIRS.length; region = null; paintSets(); vOut.textContent = 'Tap a number. It tells you how many children are in that part.'; ctx.sfx.tick(); }, CHIP, 'sets-next'));
    };
    paintSets();
    cards.push(h('div', { class: `${CARD} border-rose-100` }, h('div', { class: TITLE, text: 'Two groups' }), kinds, dia, vOut));
  }

  const root = h('div', { class: 'flex flex-col gap-4 w-full min-w-0 max-w-[640px] mx-auto' }, ...cards, learnCard(LEARN[ctx.stage] ?? LEARN[2], showMeCard(ctx)));
  el.append(root);
  return { destroy: () => root.remove() };
}

/** Explore "Show me": plays the Challenge reveal on a fresh sample, then says how to work it out. */
function showMeCard(ctx: ToyContext): HTMLElement {
  const stageBox = h('div', { class: 'w-full min-w-0 flex flex-col items-center gap-2', role: 'showme-stage' });
  let view: View | null = null;
  let run = 0;
  let turn = 0;
  let samples = packOf<typeof graphBuilderPack>(ctx).generateQuestions(ctx.stage, 4, Math.random);
  const play = () => {
    ctx.sfx.tick();
    const mine = ++run;
    view?.destroy(); view = null;
    stageBox.replaceChildren();
    if (turn > 0 && turn % samples.length === 0) samples = packOf<typeof graphBuilderPack>(ctx).generateQuestions(ctx.stage, 4, Math.random);
    const q = samples[turn++ % samples.length];
    stageBox.append(h('p', { class: 'font-display text-lg font-bold text-slate-700 text-center', text: q.prompt }));
    void graphBuilderEngine.demonstrate!(stageBox, q, ctx).then(v => {
      if (mine !== run) { v.destroy(); return; }
      view = v;
      const how = packOf<typeof graphBuilderPack>(ctx).explain(q, q.target).how;
      stageBox.append(h('p', { class: 'text-center font-display text-base font-bold text-emerald-700', role: 'demo-result', text: how }));
      if (ctx.autoRead) say(ctx, how);
    });
  };
  return h('div', { class: 'bg-white rounded-3xl p-3 border-4 border-emerald-100 toy-card flex flex-col items-center gap-2 w-full', role: 'showme-card' },
    h('span', { class: TITLE, text: 'Watch how it works' }),
    button('▶️ Show me', play, 'bg-emerald-100 text-emerald-900 border-2 border-emerald-200 text-base', 'showme'),
    stageBox);
}

function renderBody(el: HTMLElement, q: GraphQuestion, stage: Stage): { root: HTMLElement; box: HTMLElement } {
  const box = h('div', { class: 'w-full min-w-0' });
  const pic = h('div', { class: 'w-full flex justify-center', role: 'graph-picture' }, pictureFor(q.view, MAX_COUNT[stage] ?? 8));
  const root = h('div', { class: 'flex flex-col items-center gap-4 w-full min-w-0 max-w-[640px] mx-auto' }, pic, box);
  el.append(root);
  return { root, box };
}

function renderChallenge(el: HTMLElement, q: GraphQuestion, ctx: ToyContext): ChallengeView<string | null> {
  const { root, box } = renderBody(el, q, ctx.stage);
  const cards = createChoiceCards(box, { options: q.options.map(o => ({ id: o, label: o })), onSelect: () => ctx.sfx.tick() });
  return { getAnswer: () => cards.selected(), reset: () => cards.reset(), destroy: () => root.remove() };
}

export const graphBuilderEngine: ToyEngine<GraphQuestion, string | null> = {
  meta: {
    id: 'graphBuilder', subject: 'math', strand: 'statistics', stages: [1, 2, 3], title: 'Graph Builder', icon: '📊',
    objective: 'Sort and count things, show them in graphs, tables, tally charts and Venn diagrams, and answer questions about the data.',
  },
  explore,
  renderChallenge,
  describeAnswer: (_q, answer) => (answer === null ? 'nothing yet' : answer),
  async demonstrate(el, q, ctx) {
    const { root, box } = renderBody(el, q, ctx.stage);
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
