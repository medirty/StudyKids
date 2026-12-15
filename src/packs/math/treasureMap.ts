import type { ContentPack, Question, Rng, Stage } from '../../core/types';
import { drawFresh, pick, randInt, shuffle } from '../../core/rng';

export type MapKind = 'beside' | 'between' | 'relation' | 'move' | 'route' | 'compassWord';
export interface MapItem { name: string; emoji: string; r: number; c: number }
/** A map picture: things on a grid. `compass` draws N, E, S, W around it. */
export interface MapView { rows: number; cols: number; items: MapItem[]; compass?: boolean }
/** Every question is a short list of choices. `tip` is a soft nudge (no numbers), `note` the explanation. */
export type MapQuestion = Question & { kind: MapKind; target: string; options: string[]; tip: string; note: string; map: MapView };

type Maker = (rng: Rng, stage: Stage) => Omit<MapQuestion, 'id'>;

export const THINGS = [
  { name: 'cat', emoji: '🐱' }, { name: 'dog', emoji: '🐶' }, { name: 'tree', emoji: '🌳' }, { name: 'house', emoji: '🏠' },
  { name: 'fish', emoji: '🐟' }, { name: 'star', emoji: '⭐' }, { name: 'boat', emoji: '⛵' }, { name: 'flower', emoji: '🌸' },
  { name: 'apple', emoji: '🍎' }, { name: 'moon', emoji: '🌙' }, { name: 'key', emoji: '🔑' }, { name: 'drum', emoji: '🥁' },
];

/** Words for the four ways to go. `side` fills "What is ___ the cat?", `rel` fills "The cat is ___ the tree." */
export interface Way { dr: number; dc: number; go: string; side: string; rel: string }
export const PLAIN: Way[] = [
  { dr: -1, dc: 0, go: 'up', side: 'above', rel: 'above' },
  { dr: 1, dc: 0, go: 'down', side: 'below', rel: 'below' },
  { dr: 0, dc: -1, go: 'left', side: 'to the left of', rel: 'to the left of' },
  { dr: 0, dc: 1, go: 'right', side: 'to the right of', rel: 'to the right of' },
];
export const COMPASS: Way[] = [
  { dr: -1, dc: 0, go: 'north', side: 'north of', rel: 'north of' },
  { dr: 1, dc: 0, go: 'south', side: 'south of', rel: 'south of' },
  { dr: 0, dc: -1, go: 'west', side: 'west of', rel: 'west of' },
  { dr: 0, dc: 1, go: 'east', side: 'east of', rel: 'east of' },
];
export const waysFor = (stage: Stage): Way[] => (stage === 3 ? COMPASS : PLAIN);
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/** "2 right, 1 down": across first, then up or down. dx is columns (+ right), dy is rows (+ down). */
export function fmtMove(ways: Way[], dx: number, dy: number): string {
  const word = (dr: number, dc: number) => ways.find(w => w.dr === dr && w.dc === dc)!.go;
  const parts: string[] = [];
  if (dx !== 0) parts.push(`${Math.abs(dx)} ${word(0, Math.sign(dx))}`);
  if (dy !== 0) parts.push(`${Math.abs(dy)} ${word(Math.sign(dy), 0)}`);
  return parts.join(', ');
}

const SIZE: Record<Stage, { rows: number; cols: number; n: number }> = {
  1: { rows: 3, cols: 3, n: 5 }, 2: { rows: 3, cols: 4, n: 6 }, 3: { rows: 4, cols: 5, n: 7 },
} as Record<Stage, { rows: number; cols: number; n: number }>;

function layout(rng: Rng, stage: Stage): MapView {
  const { rows, cols, n } = SIZE[stage];
  const cells: [number, number][] = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) cells.push([r, c]);
  const spots = shuffle(rng, cells), things = shuffle(rng, THINGS);
  return { rows, cols, items: Array.from({ length: n }, (_, i) => ({ ...things[i], r: spots[i][0], c: spots[i][1] })), compass: stage === 3 || undefined };
}
const at = (m: MapView, r: number, c: number) => m.items.find(i => i.r === r && i.c === c);
/** The right answer plus up to three other things from the map (never `skip`). */
const thingOptions = (rng: Rng, m: MapView, target: string, skip: string[]): string[] =>
  shuffle(rng, [target, ...shuffle(rng, m.items.map(i => i.name).filter(n => n !== target && !skip.includes(n))).slice(0, 3)]).map(cap);

// 1Gp.01, 3Gp.01: what is right next to a thing, in one direction.
const beside: Maker = (rng, stage) => {
  const ways = waysFor(stage);
  for (;;) {
    const m = layout(rng, stage);
    const cands = m.items.flatMap(x => ways.map(w => ({ x, w, y: at(m, x.r + w.dr, x.c + w.dc) })).filter(k => k.y));
    if (!cands.length) continue;
    const { x, w, y } = pick(rng, cands);
    return { kind: 'beside', map: m, prompt: `What is ${w.side} the ${x.name}?`, target: cap(y!.name), options: thingOptions(rng, m, y!.name, [x.name]),
      tip: `Find the ${x.name} first. Then look at the square right next to it, on that side.`, note: `The ${y!.name} is ${w.side} the ${x.name}.` };
  }
};

// 1Gp.01: the thing in the middle of two others.
const between: Maker = (rng, stage) => {
  const names = shuffle(rng, THINGS).slice(0, 5);
  const m: MapView = { rows: 1, cols: 5, items: names.map((t, i) => ({ ...t, r: 0, c: i })), compass: stage === 3 || undefined };
  const i = randInt(rng, 1, 3), left = names[i - 1].name, right = names[i + 1].name, mid = names[i].name;
  return { kind: 'between', map: m, prompt: `What is between the ${left} and the ${right}?`, target: cap(mid),
    options: thingOptions(rng, m, mid, [left, right]),
    tip: 'Between means in the middle. Look for the one with a neighbour on each side.', note: `The ${mid} is in the middle, with the ${left} on one side and the ${right} on the other.` };
};

// 1Gp.01, 3Gp.01: where is one thing compared with another (same row or same column).
const relation: Maker = (rng, stage) => {
  const ways = waysFor(stage);
  for (;;) {
    const m = layout(rng, stage);
    const pairs = m.items.flatMap(a => m.items.filter(b => b !== a && (a.r === b.r || a.c === b.c)).map(b => ({ a, b })));
    if (!pairs.length) continue;
    const { a, b } = pick(rng, pairs);
    const w = ways.find(k => Math.sign(a.r - b.r) === k.dr && Math.sign(a.c - b.c) === k.dc)!;
    return { kind: 'relation', map: m, prompt: `Finish the sentence. The ${a.name} is ... the ${b.name}.`, target: cap(w.rel), options: shuffle(rng, ways.map(k => cap(k.rel))),
      tip: `Look at where the ${a.name} is. Is it higher, lower, or at the side of the ${b.name}?`, note: `The ${a.name} is ${w.rel} the ${b.name}.` };
  }
};

// 2Gp.01, 3Gp.01: follow a move and say where you land.
const move: Maker = (rng, stage) => {
  const ways = waysFor(stage);
  const m = layout(rng, stage);
  const pairs = m.items.flatMap(x => m.items.filter(y => y !== x).map(y => ({ x, y })));
  const { x, y } = pick(rng, pairs);
  const dx = y.c - x.c, dy = y.r - x.r, steps = fmtMove(ways, dx, dy);
  return { kind: 'move', map: m, prompt: `Start at the ${x.name}. Go ${steps.replace(', ', ', then ')}. Where do you land?`, target: cap(y.name), options: thingOptions(rng, m, y.name, [x.name]),
    tip: `Start on the ${x.name}. Move one square at a time and count each step.`, note: `From the ${x.name}, go ${steps.replace(', ', ', then ')}. You land on the ${y.name}.` };
};

// 2Gp.01, 3Gp.01: choose the moves that take you from one thing to another.
const route: Maker = (rng, stage) => {
  const ways = waysFor(stage);
  const m = layout(rng, stage);
  const pairs = m.items.flatMap(x => m.items.filter(y => y !== x).map(y => ({ x, y })));
  const { x, y } = pick(rng, pairs);
  const dx = y.c - x.c, dy = y.r - x.r, right = fmtMove(ways, dx, dy);
  const wrong = [...new Set([[dy, dx], [-dx, dy], [dx, -dy], [-dx, -dy], [dx + 1, dy], [dx, dy + 1], [dx - 1, dy], [dx, dy - 1]]
    .filter(([a, b]) => (a !== 0 || b !== 0) && (a !== dx || b !== dy)).map(([a, b]) => fmtMove(ways, a, b)))].filter(s => s !== right);
  return { kind: 'route', map: m, prompt: `Which moves take the ${x.name} to the ${y.name}?`, target: right,
    options: shuffle(rng, [right, ...shuffle(rng, wrong).slice(0, 3)]),
    tip: 'Count the squares across first. Then count the squares up or down. Try each choice.', note: `To get from the ${x.name} to the ${y.name}, go ${right.replace(', ', ', then ')}.` };
};

// 3Gp.01: the four compass points.
const compassWord: Maker = (rng, stage) => {
  const q = pick(rng, [
    { p: 'Which direction is the opposite of north?', t: 'South', n: 'South is the opposite of north.' },
    { p: 'Which direction is the opposite of south?', t: 'North', n: 'North is the opposite of south.' },
    { p: 'Which direction is the opposite of east?', t: 'West', n: 'West is the opposite of east.' },
    { p: 'Which direction is the opposite of west?', t: 'East', n: 'East is the opposite of west.' },
    { p: 'North is at the top of the map. Which direction is at the bottom?', t: 'South', n: 'South is at the bottom of the map, opposite north.' },
    { p: 'North is at the top of the map. Which direction is on the right?', t: 'East', n: 'East is on the right of the map.' },
    { p: 'North is at the top of the map. Which direction is on the left?', t: 'West', n: 'West is on the left of the map.' },
  ]);
  return { kind: 'compassWord', map: layout(rng, stage), prompt: q.p, target: q.t, options: shuffle(rng, ['North', 'East', 'South', 'West']),
    tip: 'Picture the compass: north at the top, south at the bottom, east on the right, west on the left.', note: q.n };
};

const MAKERS: Record<Stage, Maker[]> = {
  1: [beside, beside, between, relation, relation],
  2: [beside, relation, move, move, route, route],
  3: [beside, relation, move, move, route, compassWord],
} as Record<Stage, Maker[]>;

const keyOf = (q: Omit<MapQuestion, 'id'>) => `${q.prompt}|${q.map.items.map(i => `${i.name}${i.r}${i.c}`).join('')}|${q.target}`;

function generateQuestions(stage: Stage, count: number, rng: Rng): MapQuestion[] {
  const makers = MAKERS[stage] ?? MAKERS[3];
  const seen: string[] = [];
  const out: MapQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const q = drawFresh(seen, () => pick(rng, makers)(rng, stage), keyOf);
    out.push({ id: `q${i + 1}`, ...q });
  }
  return out;
}

/** Fresh questions for the Explore "Show me" demo (not scored, not seeded). */
export const sampleMapQuestions = (stage: Stage, count = 4): MapQuestion[] => generateQuestions(stage, count, Math.random);

export const treasureMapPack: ContentPack<MapQuestion, string | null> = {
  generateQuestions,
  check(q, answer) {
    if (answer === null) return { correct: false, hint: 'Tap an answer first!' };
    return answer === q.target ? { correct: true } : { correct: false, hint: q.tip };
  },
  explain(q, answer) {
    return { why: answer === null ? 'No answer was picked yet.' : `You picked ${answer}.`, how: q.note };
  },
};
