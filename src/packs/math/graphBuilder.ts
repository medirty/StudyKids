import type { ContentPack, Question, Rng, Stage } from '../../core/types';
import { drawFresh, pick, randInt, shuffle } from '../../core/rng';

export interface Cat { label: string; emoji: string; n: number }
export type ChartStyle = 'blocks' | 'picto' | 'table' | 'tally' | 'bars';
export type GraphKind = 'read' | 'most' | 'least' | 'diff' | 'total' | 'same' | 'range' | 'count' | 'match' | 'sortBox' | 'sets';
export type SetsStyle = 'venn' | 'carroll';
export interface SetsData { a: string; b: string; onlyA: number; both: number; onlyB: number; neither: number }
/**
 * What the picture shows.
 * chart: a graph or table of `cats`, drawn in `style`. raw: loose pictures to count (one emoji each).
 * item: one thing to sort into a box. sets: two groups that overlap, as a Venn or Carroll diagram.
 */
export type GraphView =
  | { type: 'chart'; style: ChartStyle; title: string; cats: Cat[] }
  | { type: 'raw'; title: string; items: string[] }
  | { type: 'item'; emoji: string }
  | { type: 'sets'; style: SetsStyle; data: SetsData };
export type GraphQuestion = Question & { kind: GraphKind; target: string; options: string[]; tip: string; note: string; view: GraphView };

type Maker = (rng: Rng, stage: Stage) => Omit<GraphQuestion, 'id'>;

// ---------- data sets ----------

export interface Theme { title: string; cats: { label: string; emoji: string }[] }
export const THEMES: Theme[] = [
  { title: 'Favourite fruit', cats: [{ label: 'Apple', emoji: '🍎' }, { label: 'Banana', emoji: '🍌' }, { label: 'Grapes', emoji: '🍇' }, { label: 'Strawberry', emoji: '🍓' }] },
  { title: 'Pets at home', cats: [{ label: 'Dog', emoji: '🐶' }, { label: 'Cat', emoji: '🐱' }, { label: 'Rabbit', emoji: '🐰' }, { label: 'Fish', emoji: '🐟' }] },
  { title: 'How we come to school', cats: [{ label: 'Bus', emoji: '🚌' }, { label: 'Bike', emoji: '🚲' }, { label: 'Car', emoji: '🚗' }, { label: 'Walk', emoji: '🚶' }] },
  { title: 'Favourite sport', cats: [{ label: 'Football', emoji: '⚽' }, { label: 'Basketball', emoji: '🏀' }, { label: 'Swimming', emoji: '🏊' }, { label: 'Tennis', emoji: '🎾' }] },
  { title: 'Favourite colour', cats: [{ label: 'Red', emoji: '🟥' }, { label: 'Blue', emoji: '🟦' }, { label: 'Green', emoji: '🟩' }, { label: 'Yellow', emoji: '🟨' }] },
];

export const SETS_PAIRS = [
  { verb: 'like', a: 'pizza', b: 'pasta' },
  { verb: 'have', a: 'a dog', b: 'a cat' },
  { verb: 'play', a: 'football', b: 'tennis' },
];
export type SetsPair = (typeof SETS_PAIRS)[number];

export const SORT_ITEMS: { emoji: string; name: string; colour: string; fruit: boolean }[] = [
  { emoji: '🍎', name: 'apple', colour: 'Red', fruit: true }, { emoji: '🍓', name: 'strawberry', colour: 'Red', fruit: true }, { emoji: '🍒', name: 'cherries', colour: 'Red', fruit: true },
  { emoji: '🍌', name: 'banana', colour: 'Yellow', fruit: true }, { emoji: '🌻', name: 'sunflower', colour: 'Yellow', fruit: false }, { emoji: '🍋', name: 'lemon', colour: 'Yellow', fruit: true },
  { emoji: '🐸', name: 'frog', colour: 'Green', fruit: false }, { emoji: '🥦', name: 'broccoli', colour: 'Green', fruit: false }, { emoji: '🥬', name: 'lettuce', colour: 'Green', fruit: false },
  { emoji: '🐳', name: 'whale', colour: 'Blue', fruit: false }, { emoji: '🫐', name: 'blueberries', colour: 'Blue', fruit: true },
];
export const SORT_COLOURS = ['Red', 'Yellow', 'Green', 'Blue'];

/** Grade 2 sorts by two things at once (a Carroll diagram): colour, and fruit or not. */
export const twoWayBox = (colour: string, fruit: boolean): string => (fruit ? `${colour} fruit` : `${colour}, not a fruit`);
/** The four boxes for one item at grade 2. `colourOther` is any colour that differs from the item's. */
export const twoWayBoxes = (it: { colour: string; fruit: boolean }, colourOther: string): string[] =>
  [twoWayBox(it.colour, it.fruit), twoWayBox(it.colour, !it.fruit), twoWayBox(colourOther, it.fruit), twoWayBox(colourOther, !it.fruit)];

export const MAX_COUNT: Record<number, number> = { 1: 6, 2: 8, 3: 10 };
const CATS: Record<number, number> = { 1: 3, 2: 4, 3: 4 };
const STYLES: Record<number, ChartStyle[]> = { 1: ['blocks', 'picto', 'table'], 2: ['blocks', 'picto', 'table'], 3: ['tally', 'bars', 'picto', 'table'] };
export const stylesFor = (stage: Stage): ChartStyle[] => STYLES[stage] ?? STYLES[2];

/** The sentence helpers the pictures and questions share. */
export const summary = (cats: Cat[]): string => cats.map(c => `${c.label} ${c.n}`).join(', ');

// ---------- helpers ----------

const numberOptions = (rng: Rng, target: number): string[] => {
  const near = shuffle(rng, [-3, -2, -1, 1, 2, 3].map(d => target + d).filter(v => v >= 0));
  return [target, ...near.slice(0, 3)].sort((a, b) => a - b).map(String);
};

/** `k` counts between 1 and `max`. With `distinct`, no two are the same. */
const counts = (rng: Rng, k: number, max: number, distinct: boolean): number[] =>
  distinct ? shuffle(rng, Array.from({ length: max }, (_, i) => i + 1)).slice(0, k) : Array.from({ length: k }, () => randInt(rng, 1, max));

const chartFor = (rng: Rng, stage: Stage, distinct: boolean, k = CATS[stage] ?? 4): Extract<GraphView, { type: 'chart' }> => {
  const theme = pick(rng, THEMES);
  const chosen = shuffle(rng, theme.cats).slice(0, k);
  const ns = counts(rng, k, MAX_COUNT[stage] ?? 8, distinct);
  return { type: 'chart', style: pick(rng, stylesFor(stage)), title: theme.title, cats: chosen.map((c, i) => ({ ...c, n: ns[i] })) };
};

const READ_TIP: Record<ChartStyle, string> = {
  blocks: 'Find it in the graph. Count the boxes in its column.',
  picto: 'Find it in the graph. Count the pictures in its row.',
  table: 'Find it in the table. Read the number next to it.',
  tally: 'Find it in the table. Count the tally marks. A line through four marks makes a group of five.',
  bars: 'Find its bar. Follow the end of the bar down to the numbers.',
};
const MOST_TIP = 'Look for the longest bar, tallest column or longest row. It has the most.';
const LEAST_TIP = 'Look for the shortest bar, column or row. It has the least.';

const sorted = (cats: Cat[]) => [...cats].sort((a, b) => b.n - a.n);

// ---------- questions ----------

// 1Ss.01, 2Ss.01, 3Ss.01: read a number from a graph.
const read: Maker = (rng, stage) => {
  const view = chartFor(rng, stage, false);
  const c = pick(rng, view.cats);
  return { kind: 'read', view, prompt: `How many chose ${c.label}?`, target: String(c.n), options: numberOptions(rng, c.n), tip: READ_TIP[view.style],
    note: `${c.label} has ${c.n}. Find ${c.label}, then count how far its column, row or bar goes.` };
};

// 1Ss.03: which is the most or least?
const most: Maker = (rng, stage) => {
  const view = chartFor(rng, stage, true);
  const top = sorted(view.cats)[0];
  return { kind: 'most', view, prompt: 'Which one is the most popular?', target: top.label, options: view.cats.map(c => c.label), tip: MOST_TIP,
    note: `${top.label} has ${top.n}. That is more than all the others, so it is the most popular.` };
};
const least: Maker = (rng, stage) => {
  const view = chartFor(rng, stage, true);
  const low = sorted(view.cats).at(-1)!;
  return { kind: 'least', view, prompt: 'Which one is the least popular?', target: low.label, options: view.cats.map(c => c.label), tip: LEAST_TIP,
    note: `${low.label} has ${low.n}. That is fewer than all the others, so it is the least popular.` };
};

// 2Ss.03, 3Ss.03: how many more, and how far apart is the most from the least?
const diff: Maker = (rng, stage) => {
  const view = chartFor(rng, stage, true);
  const [a, b] = shuffle(rng, view.cats).slice(0, 2).sort((x, y) => y.n - x.n);
  const d = a.n - b.n;
  return { kind: 'diff', view, prompt: `How many more chose ${a.label} than ${b.label}?`, target: String(d), options: numberOptions(rng, d),
    tip: 'Find both numbers. How much bigger is the first one? Count on or take away.',
    note: `${a.label} has ${a.n} and ${b.label} has ${b.n}. ${a.n} take away ${b.n} is ${d}, so ${d} more.` };
};
const range: Maker = (rng, stage) => {
  const view = chartFor(rng, stage, true);
  const s = sorted(view.cats), d = s[0].n - s.at(-1)!.n;
  return { kind: 'range', view, prompt: 'How many more chose the most popular than the least popular?', target: String(d), options: numberOptions(rng, d),
    tip: 'Find the biggest and the smallest. How much bigger is the biggest one?',
    note: `The most is ${s[0].label} with ${s[0].n}. The least is ${s.at(-1)!.label} with ${s.at(-1)!.n}. ${s[0].n} take away ${s.at(-1)!.n} is ${d}.` };
};

// 2Ss.01, 3Ss.01: how many altogether?
const total: Maker = (rng, stage) => {
  const view = chartFor(rng, stage, false);
  const t = view.cats.reduce((s, c) => s + c.n, 0);
  return { kind: 'total', view, prompt: 'How many chose altogether?', target: String(t), options: numberOptions(rng, t),
    tip: 'Read every number, then add them all up.', note: `${view.cats.map(c => c.n).join(' + ')} = ${t}. That is how many chose altogether.` };
};

// 2Ss.03: which two are the same?
const same: Maker = (rng, stage) => {
  const theme = pick(rng, THEMES);
  const chosen = shuffle(rng, theme.cats).slice(0, CATS[stage] ?? 4);
  const ns = counts(rng, chosen.length - 1, MAX_COUNT[stage] ?? 8, true);
  ns.splice(randInt(rng, 1, ns.length), 0, ns[0]); // the first number turns up twice
  const order = shuffle(rng, chosen.map((c, i) => ({ ...c, n: ns[i] })));
  const first = order.find(c => c.n === ns[0])!;
  const twin = order.find(c => c.n === ns[0] && c !== first)!;
  const view: GraphView = { type: 'chart', style: pick(rng, stylesFor(stage)), title: theme.title, cats: order };
  return { kind: 'same', view, prompt: `Which one has the same number as ${first.label}?`, target: twin.label, options: order.filter(c => c !== first).map(c => c.label),
    tip: 'Find the first one and see how far it goes. Which other one goes just as far?',
    note: `${first.label} and ${twin.label} both have ${first.n}. They are the same.` };
};

// 1Ss.02, 2Ss.02: sort loose pictures and count them.
const count: Maker = (rng, stage) => {
  const theme = pick(rng, THEMES);
  const k = stage === 1 ? 2 : 3;
  const chosen = shuffle(rng, theme.cats).slice(0, k);
  const ns = counts(rng, k, stage === 1 ? 6 : 5, false);
  const items = shuffle(rng, chosen.flatMap((c, i) => Array<string>(ns[i]).fill(c.emoji)));
  const i = randInt(rng, 0, k - 1);
  return { kind: 'count', view: { type: 'raw', title: theme.title, items }, prompt: `How many ${chosen[i].label} pictures are there?`, target: String(ns[i]), options: numberOptions(rng, ns[i]),
    tip: 'Look for just that picture. Touch each one with your eyes and count.',
    note: `There are ${ns[i]} ${chosen[i].emoji}. Sorting the pictures into kinds makes them easier to count.` };
};

// 2Ss.02, 3Ss.02: which table matches the pictures?
const match: Maker = (rng, stage) => {
  const theme = pick(rng, THEMES);
  const chosen = shuffle(rng, theme.cats).slice(0, 3);
  const ns = counts(rng, 3, stage === 2 ? 5 : 6, false);
  const cats = chosen.map((c, i) => ({ ...c, n: ns[i] }));
  const items = shuffle(rng, cats.flatMap(c => Array<string>(c.n).fill(c.emoji)));
  const target = summary(cats);
  const tweaks: Cat[][] = [];
  cats.forEach((_, i) => { for (const d of [-1, 1]) if (cats[i].n + d >= 1) tweaks.push(cats.map((c, j) => (j === i ? { ...c, n: c.n + d } : c))); });
  for (const [i, j] of [[0, 1], [1, 2], [0, 2]]) if (cats[i].n !== cats[j].n) tweaks.push(cats.map((c, k) => (k === i ? { ...c, n: cats[j].n } : k === j ? { ...c, n: cats[i].n } : c)));
  const wrong = [...new Set(tweaks.map(summary))].filter(s => s !== target);
  return { kind: 'match', view: { type: 'raw', title: theme.title, items }, prompt: 'Which table shows the pictures?', target, options: shuffle(rng, [target, ...shuffle(rng, wrong).slice(0, 3)]),
    tip: 'Count each kind of picture. Then find the table that has all the same numbers.',
    note: `Count each kind: ${target}. A table keeps the counts in one tidy place.` };
};

// 1Ss.02, 2Ss.02: sort an object into the right box (a Carroll diagram with one question).
const sortBox: Maker = (rng, stage) => {
  const item = pick(rng, SORT_ITEMS);
  const other = pick(rng, SORT_COLOURS.filter(c => c !== item.colour));
  if (stage === 2) {
    const boxes = twoWayBoxes(item, other);
    return { kind: 'sortBox', view: { type: 'item', emoji: item.emoji }, prompt: `Which box does the ${item.name} go in?`, target: boxes[0], options: shuffle(rng, boxes),
      tip: 'Ask two questions. What colour is it? Is it a fruit? Pick the box that says both.',
      note: `The ${item.name} is ${item.colour.toLowerCase()} and ${item.fruit ? 'it is a fruit' : 'it is not a fruit'}, so it goes in the "${boxes[0]}" box.` };
  }
  const target = `${item.colour} things`;
  return { kind: 'sortBox', view: { type: 'item', emoji: item.emoji }, prompt: `Which box does the ${item.name} go in?`, target,
    options: shuffle(rng, [target, `${other} things`]),
    tip: 'Look at the colour of the picture. Which box has that colour?', note: `The ${item.name} is ${item.colour.toLowerCase()}, so it goes in the ${item.colour.toLowerCase()} box.` };
};

// 3Ss.02: read a Venn or Carroll diagram.
const sets: Maker = rng => {
  const pair = pick(rng, SETS_PAIRS);
  const data: SetsData = { a: pair.a, b: pair.b, onlyA: randInt(rng, 1, 6), both: randInt(rng, 1, 5), onlyB: randInt(rng, 1, 6), neither: randInt(rng, 1, 5) };
  const style: SetsStyle = pick(rng, ['venn', 'carroll'] as SetsStyle[]);
  const { verb, a, b } = pair;
  const asks = [
    { prompt: `How many children ${verb} both ${a} and ${b}?`, n: data.both, tip: 'Look where the two groups meet. That is the middle of the Venn diagram, or the box that is in both.', note: `${data.both} children ${verb} both. They are in both groups at once.` },
    { prompt: `How many children ${verb} only ${a}?`, n: data.onlyA, tip: 'Find the ones in the first group that are not in the second group.', note: `${data.onlyA} children ${verb} only ${a}. They are in that group but not in the other.` },
    { prompt: `How many children ${verb} neither ${a} nor ${b}?`, n: data.neither, tip: 'Look for the ones outside both groups.', note: `${data.neither} children are in neither group.` },
    { prompt: `How many children ${verb} ${a}? Count everyone who does.`, n: data.onlyA + data.both, tip: 'Count the whole group. It includes the ones who are in both groups.', note: `${data.onlyA} + ${data.both} = ${data.onlyA + data.both}. Add the ones in both, because they ${verb} ${a} too.` },
  ];
  const ask = pick(rng, asks);
  return { kind: 'sets', view: { type: 'sets', style, data }, prompt: ask.prompt, target: String(ask.n), options: numberOptions(rng, ask.n), tip: ask.tip, note: ask.note };
};

const MAKERS: Record<number, Maker[]> = {
  1: [read, read, most, least, count, count, sortBox],
  2: [read, most, least, diff, diff, total, total, same, same, count, match, sortBox],
  3: [read, most, least, diff, range, total, same, match, match, sets, sets, sets],
};

const keyOf = (q: Omit<GraphQuestion, 'id'>) => `${q.prompt}|${JSON.stringify(q.view)}|${q.target}`;

function generateQuestions(stage: Stage, count: number, rng: Rng): GraphQuestion[] {
  const makers = MAKERS[stage] ?? MAKERS[2];
  const seen: string[] = [];
  const out: GraphQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const q = drawFresh(seen, () => pick(rng, makers)(rng, stage), keyOf);
    out.push({ id: `q${i + 1}`, ...q });
  }
  return out;
}

/** Fresh questions for the Explore "Show me" demo (not scored, not seeded). */
export const sampleGraphQuestions = (stage: Stage, count = 4): GraphQuestion[] => generateQuestions(stage, count, Math.random);

export const graphBuilderPack: ContentPack<GraphQuestion, string | null> = {
  generateQuestions,
  check(q, answer) {
    if (answer === null) return { correct: false, hint: 'Tap an answer first!' };
    return answer === q.target ? { correct: true } : { correct: false, hint: q.tip };
  },
  explain(q, answer) {
    return { why: answer === null ? 'No answer was picked yet.' : `You picked ${answer}.`, how: q.note };
  },
};
