import type { ContentPack, Question, Rng, Stage } from '../../core/types';
import { drawFresh, pick, randInt, shuffle } from '../../core/rng';
import { BOXES, PETS, PET_NAMES, TWO_WAY, ZONES, boxName, type Zone } from '../../toys/math/graphBuilder/shared';

export { BOXES, PETS, PET_NAMES, TWO_WAY, ZONES, boxName, type Zone };
export type GraphKind = 'tallest' | 'build' | 'more' | 'same' | 'total' | 'table' | 'sort' | 'sky' | 'who' | 'tally';
/**
 * What the picture shows. `counts` follow the order of PETS.
 * towers: block towers. party: loose friends to count (with `tables` to choose from at grade 2).
 * rows: a pictogram, with the two rows to compare (`a`, `b`). sky: a bar chart.
 * item: one thing for the two-way house. who: children in two groups that overlap. votes: numbers to tally.
 */
export type GraphView =
  | { type: 'towers'; counts: number[] }
  | { type: 'party'; counts: number[]; tables?: string[] }
  | { type: 'rows'; counts: number[]; a: number; b: number }
  | { type: 'sky'; counts: number[] }
  | { type: 'item'; emoji: string }
  | { type: 'who'; counts: number[]; table: boolean }
  | { type: 'votes'; counts: number[] };
export type GraphQuestion = Question & { kind: GraphKind; target: string; options: string[]; tip: string; note: string; view: GraphView };

type Maker = (rng: Rng) => Omit<GraphQuestion, 'id'>;

const numberOptions = (rng: Rng, target: number): string[] => {
  const near = shuffle(rng, [-3, -2, -1, 1, 2, 3].map(d => target + d).filter(v => v >= 0));
  return [target, ...near.slice(0, 3)].sort((a, b) => a - b).map(String);
};
/** `k` different counts between 1 and `max`. */
const distinct = (rng: Rng, k: number, max: number): number[] => shuffle(rng, Array.from({ length: max }, (_, i) => i + 1)).slice(0, k);
const some = (rng: Rng, k: number, lo: number, hi: number): number[] => Array.from({ length: k }, () => randInt(rng, lo, hi));
const sum = (ns: number[]) => ns.reduce((a, b) => a + b, 0);
/** The right counts and two or three near misses, for the games that build a graph. */
const nearCounts = (rng: Rng, ns: number[]): string[] => {
  const off = ns.map((n, i) => ns.map((v, j) => (i === j ? n + (n > 1 ? -1 : 1) : v)).join(' '));
  return shuffle(rng, [ns.join(' '), ...off.slice(0, 2)]);
};
const two = (rng: Rng, ns: number[]) => shuffle(rng, ns.map((_, i) => i)).slice(0, 2).sort((x, y) => ns[y] - ns[x]);

// ---------- grade 1 ----------

// 1Ss.03: which tower shows the most or the fewest?
const tallest: Maker = rng => {
  const counts = distinct(rng, 3, 6), most = rng() < 0.5;
  const i = counts.indexOf(most ? Math.max(...counts) : Math.min(...counts));
  return { kind: 'tallest', view: { type: 'towers', counts }, prompt: `Which friend has the ${most ? 'MOST' : 'FEWEST'}? Tap the tower.`,
    target: PET_NAMES[i], options: PET_NAMES.slice(0, 3), tip: `Look for the ${most ? 'tallest' : 'shortest'} tower.`,
    note: `The ${PET_NAMES[i]} tower is the ${most ? 'tallest, so it has the most' : 'shortest, so it has the fewest'}.` };
};

// 1Ss.01, 1Ss.02: count the friends and build the block graph.
const build: Maker = rng => {
  const counts = some(rng, 3, 1, 4);
  return { kind: 'build', view: { type: 'party', counts }, prompt: 'Count the friends. Tap a friend to build its tower.',
    target: counts.join(' '), options: nearCounts(rng, counts), tip: 'Count one kind of friend at a time. A full tower starts again if you tap once more.',
    note: 'One friend is one block, so each tower is as tall as the number of friends.' };
};

// ---------- grade 2 ----------

// 2Ss.03: how many more?
const more: Maker = rng => {
  const counts = distinct(rng, 3, 7), [a, b] = two(rng, counts), d = counts[a] - counts[b];
  return { kind: 'more', view: { type: 'rows', counts, a, b }, prompt: `How many MORE ${PET_NAMES[a]}s than ${PET_NAMES[b]}s? Tap the extra ones.`,
    target: String(d), options: numberOptions(rng, d), tip: 'Give each one a partner in the other row. Who has no partner?',
    note: `${counts[a]} take away ${counts[b]} is ${d}.` };
};

// 2Ss.03: which row has the same number?
const same: Maker = rng => {
  const [x, y] = distinct(rng, 2, 6), counts = shuffle(rng, [x, x, y]);
  const a = counts.indexOf(x), b = counts.lastIndexOf(x), other = counts.indexOf(y);
  return { kind: 'same', view: { type: 'rows', counts, a, b: other }, prompt: `Which row has the SAME number as the ${PET_NAMES[a]} row? Tap it.`,
    target: PET_NAMES[b], options: [b, other].sort().map(i => PET_NAMES[i]), tip: 'Count both rows. Do they stop at the same place?',
    note: `The ${PET_NAMES[a]} row and the ${PET_NAMES[b]} row both have ${x}.` };
};

// 2Ss.01: how many altogether?
const total: Maker = rng => {
  const counts = distinct(rng, 3, 6), t = sum(counts);
  return { kind: 'total', view: { type: 'rows', counts, a: 0, b: 1 }, prompt: 'How many votes altogether?', target: String(t), options: numberOptions(rng, t),
    tip: 'Count every row, then add them up.', note: `${counts.join(' + ')} = ${t}.` };
};

// 2Ss.02: which table shows the friends?
const table: Maker = rng => {
  const counts = some(rng, 3, 1, 4);
  const tables = [counts.join(' ')];
  while (tables.length < 3) {
    const o = [...counts], i = randInt(rng, 0, 2);
    o[i] += o[i] > 1 && rng() < 0.5 ? -1 : 1;
    if (!tables.includes(o.join(' '))) tables.push(o.join(' '));
  }
  const options = shuffle(rng, tables);
  return { kind: 'table', view: { type: 'party', counts, tables: options }, prompt: 'Which table shows the friends?', target: counts.join(' '), options,
    tip: 'Count each kind, then check every number.', note: 'A table writes the count of each kind as a number.' };
};

// 2Ss.02: sort by two things at once.
const sort: Maker = rng => {
  const it = pick(rng, TWO_WAY), target = boxName(it);
  return { kind: 'sort', view: { type: 'item', emoji: it.emoji }, prompt: `Where does the ${it.name} go? Tap its box.`, target, options: BOXES.map(boxName),
    tip: 'Ask two things: what colour, and is it a fruit?',
    note: `The ${it.name} is ${it.colour} and ${it.fruit ? 'it is a fruit' : 'it is not a fruit'}.` };
};

// ---------- grade 3 ----------

// 3Ss.01, 3Ss.03: read a bar chart.
const sky: Maker = rng => {
  const counts = distinct(rng, 4, 10), [a, b] = two(rng, counts), ask = randInt(rng, 0, 2);
  const [prompt, n, note] = ask === 0
    ? [`How many more ${PET_NAMES[a]}s than ${PET_NAMES[b]}s?`, counts[a] - counts[b], `${counts[a]} take away ${counts[b]} is ${counts[a] - counts[b]}.`]
    : ask === 1
      ? ['Most take away fewest: what is the range?', Math.max(...counts) - Math.min(...counts), `${Math.max(...counts)} take away ${Math.min(...counts)} is ${Math.max(...counts) - Math.min(...counts)}.`]
      : ['How many friends voted altogether?', sum(counts), `${counts.join(' + ')} = ${sum(counts)}.`];
  return { kind: 'sky', view: { type: 'sky', counts }, prompt, target: String(n), options: numberOptions(rng, n),
    tip: 'Read the top of each bar on the numbers, then work it out.', note };
};

// 3Ss.02: read two groups that overlap. The answer counts the children tapped in each part.
const ASKS: { prompt: string; want: Zone[] }[] = [
  { prompt: 'How many like BOTH? Tap them all.', want: ['both'] },
  { prompt: 'How many like ONLY pizza? Tap them.', want: ['onlyA'] },
  { prompt: 'Who likes pizza? Tap everyone who does.', want: ['onlyA', 'both'] },
  { prompt: 'Who likes neither? Tap them.', want: ['neither'] },
];
const who: Maker = rng => {
  const counts = [...some(rng, 3, 1, 3), randInt(rng, 1, 2)];
  const ask = pick(rng, ASKS);
  const answerFor = (want: Zone[]) => ZONES.map((z, i) => (want.includes(z) ? counts[i] : 0)).join(' ');
  return { kind: 'who', view: { type: 'who', counts, table: rng() < 0.5 }, prompt: ask.prompt, target: answerFor(ask.want), options: ASKS.map(a => answerFor(a.want)),
    tip: 'Which part is the question asking about?',
    note: `That is ${sum(ZONES.map((z, i) => (ask.want.includes(z) ? counts[i] : 0)))}. Every child stands in just one part.` };
};

// 3Ss.02: record numbers as a tally chart.
const tally: Maker = rng => {
  const counts = distinct(rng, 3, 9);
  return { kind: 'tally', view: { type: 'votes', counts }, prompt: 'Make the tally chart. Tap a row for each vote.', target: counts.join(' '), options: nearCounts(rng, counts),
    tip: 'Count the sticks: fives first, then ones. Past ten starts again.', note: 'Four sticks and one across make a group of five.' };
};

const MAKERS: Record<number, Maker[]> = {
  1: [tallest, build],
  2: [more, same, total, table, sort],
  3: [sky, who, tally],
};

const keyOf = (q: Omit<GraphQuestion, 'id'>) => `${q.prompt}|${JSON.stringify(q.view)}|${q.target}`;

function generateQuestions(stage: Stage, count: number, rng: Rng): GraphQuestion[] {
  const makers = MAKERS[stage] ?? MAKERS[2];
  const seen: string[] = [];
  const out: GraphQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const q = drawFresh(seen, () => pick(rng, makers)(rng), keyOf);
    out.push({ id: `q${i + 1}`, ...q });
  }
  return out;
}

/** The answer in words, for the games where it is a list of counts. */
export function answerText(q: GraphQuestion, answer: string): string {
  if (q.kind === 'who') return `${sum(answer.split(' ').map(Number))} children`;
  if (q.kind === 'build' || q.kind === 'table' || q.kind === 'tally') return answer.split(' ').map((n, i) => `${PET_NAMES[i]} ${n}`).join(', ');
  return answer;
}

export const graphBuilderPack: ContentPack<GraphQuestion, string | null> = {
  generateQuestions,
  check(q, answer) {
    if (answer === null) return { correct: false, hint: 'Tap an answer first!' };
    return answer === q.target ? { correct: true } : { correct: false, hint: q.tip };
  },
  explain(q, answer) {
    return { why: answer === null ? 'No answer was picked yet.' : `You picked ${answerText(q, answer)}.`, how: q.note };
  },
};
