import type { ContentPack, Question, Rng, Stage } from '../../core/types';
import { drawFresh, pick, randInt, shuffle } from '../../core/rng';
import {
  CHANCE_WORDS, COLOUR_HEX, RANDOM_ROWS, SPIN_COLOURS, chanceWord, isRegular, type SpinColour,
} from '../../toys/math/chanceSpinner/shared';

export { CHANCE_WORDS, COLOUR_HEX, SPIN_COLOURS, chanceWord, isRegular, type SpinColour };

export type ChanceKind = 'regular' | 'outcomes' | 'count' | 'most' | 'diff' | 'chance' | 'die' | 'make' | 'least' | 'total';
/**
 * What the scene shows.
 * spinner: a wheel with coloured parts. sequence: a row of balls. spins: the result of every spin, in order.
 * tally: how many times each colour came up. die: a die. make: a wheel the child repaints.
 */
export type ChanceView =
  | { type: 'spinner'; sectors: SpinColour[] }
  | { type: 'sequence'; items: SpinColour[] }
  | { type: 'spins'; results: SpinColour[] }
  | { type: 'tally'; counts: { colour: SpinColour; n: number }[] }
  | { type: 'die' }
  | { type: 'make'; colour: SpinColour; want: 'will' | 'will not' | 'might'; start: SpinColour[] };
export type ChanceQuestion = Question & { kind: ChanceKind; target: string; options: string[]; tip: string; note: string; view: ChanceView };

type Maker = (rng: Rng, stage: Stage) => Omit<ChanceQuestion, 'id'>;

const numberOptions = (rng: Rng, target: number): string[] => {
  const near = shuffle(rng, [-3, -2, -1, 1, 2, 3].map(d => target + d).filter(v => v >= 0));
  return [target, ...near.slice(0, 3)].sort((a, b) => a - b).map(String);
};

/** `n` results of spinning, split into `counts` (colour order kept as in `colours`), then mixed up. */
const spinsFrom = (rng: Rng, colours: SpinColour[], counts: number[]): SpinColour[] =>
  shuffle(rng, colours.flatMap((c, i) => Array<SpinColour>(counts[i]).fill(c)));

/** `k` counts that add up to `n`, each at least 1. With `distinct`, no two are the same. */
const split = (rng: Rng, k: number, n: number, distinct: boolean): number[] => {
  for (let tries = 0; tries < 500; tries++) {
    const cuts = shuffle(rng, Array.from({ length: n - 1 }, (_, i) => i + 1)).slice(0, k - 1).sort((a, b) => a - b);
    const parts = [...cuts, n].map((c, i) => c - (i ? cuts[i - 1] : 0));
    if (!distinct || new Set(parts).size === parts.length) return parts;
  }
  throw new Error('no split found'); // unreachable for the sizes used here
};

const spinsView = (rng: Rng, stage: Stage, distinct: boolean): { colours: SpinColour[]; counts: number[]; view: ChanceView } => {
  const k = stage === 2 ? 2 : 3;
  const colours = shuffle(rng, SPIN_COLOURS).slice(0, k);
  const n = stage === 2 ? randInt(rng, 7, 10) : randInt(rng, 12, 16);
  const counts = split(rng, k, n, distinct);
  return { colours, counts, view: { type: 'spins', results: spinsFrom(rng, colours, counts) } };
};

// ---------- questions ----------

// 2Sp.01: is this row regular (it repeats) or random (no rule)?
const regular: Maker = rng => {
  const isReg = rng() < 0.5;
  const [a, b, c] = shuffle(rng, SPIN_COLOURS);
  let items: SpinColour[];
  if (isReg) {
    const motif = pick(rng, [[a, b], [a, a, b], [a, b, b], [a, b, c]]);
    items = Array.from({ length: motif.length === 2 ? 8 : 9 }, (_, i) => motif[i % motif.length]);
  } else {
    items = [...pick(rng, RANDOM_ROWS)].map(k => (k === 'a' ? a : b));
  }
  return {
    kind: 'regular', view: { type: 'sequence', items }, prompt: 'Is this row regular or random?', target: isReg ? 'Regular' : 'Random', options: ['Regular', 'Random'],
    tip: 'Look along the row. Can you tell what comes next?',
    note: isReg ? 'It repeats the same way each time, so it is regular. You can tell what comes next.' : 'There is no rule that repeats, so it is random. You cannot tell what comes next.',
  };
};

// 2Sp.02: what can the spinner land on? The child taps every colour (two outcomes).
const colourList = (colours: SpinColour[]) => SPIN_COLOURS.filter(c => colours.includes(c)).join(' or ');
const outcomes: Maker = rng => {
  const [a, b, c, d] = shuffle(rng, SPIN_COLOURS);
  const sectors = pick(rng, [[a, b], [a, b, a, b], [a, a, b, b], [b, a, a, b]]);
  const target = colourList([a, b]);
  return {
    kind: 'outcomes', view: { type: 'spinner', sectors }, prompt: 'Tap every colour this wheel can land on.', target,
    options: shuffle(rng, [target, colourList([a, c]), colourList([b, d]), colourList([c, d])]),
    tip: 'Look at the wheel. Which colours are on it?',
    note: `The wheel has ${a} and ${b}. Those are the two things that can happen.`,
  };
};

// 2Sp.02, 3Sp.02: read the results of some spins.
const most: Maker = (rng, stage) => {
  const { colours, counts, view } = spinsView(rng, stage, true);
  const top = colours[counts.indexOf(Math.max(...counts))];
  return {
    kind: 'most', view, prompt: 'Which colour came up the most?', target: top, options: colours,
    tip: 'Count each colour. The one you count the most times wins.',
    note: `${colours.map((c, i) => `${c} ${counts[i]}`).join(', ')}. ${top} came up the most.`,
  };
};
const least: Maker = (rng, stage) => {
  const { colours, counts, view } = spinsView(rng, stage, true);
  const low = colours[counts.indexOf(Math.min(...counts))];
  return {
    kind: 'least', view, prompt: 'Which colour came up the least?', target: low, options: colours,
    tip: 'Count each colour. The one you count the fewest times is the least.',
    note: `${colours.map((c, i) => `${c} ${counts[i]}`).join(', ')}. ${low} came up the least.`,
  };
};
const count: Maker = (rng, stage) => {
  const { colours, counts, view } = spinsView(rng, stage, false);
  const i = randInt(rng, 0, colours.length - 1);
  return {
    kind: 'count', view, prompt: `Tap every ${colours[i]} ball.`, target: String(counts[i]), options: numberOptions(rng, counts[i]),
    tip: `Look for every ${colours[i]} ball, and only ${colours[i]}.`,
    note: `${colours[i]} came up ${counts[i]} times. Counting one colour at a time keeps you from missing any.`,
  };
};
const diff: Maker = (rng, stage) => {
  const { colours, counts, view } = spinsView(rng, stage, true);
  const [i, j] = shuffle(rng, colours.map((_, x) => x)).slice(0, 2).sort((x, y) => counts[y] - counts[x]);
  const d = counts[i] - counts[j];
  return {
    kind: 'diff', view, prompt: `How many more times did ${colours[i]} come up than ${colours[j]}?`, target: String(d), options: numberOptions(rng, d),
    tip: 'Count both colours. How much bigger is the first count?',
    note: `${colours[i]} came up ${counts[i]} times and ${colours[j]} came up ${counts[j]} times. ${counts[i]} take away ${counts[j]} is ${d}.`,
  };
};
const total: Maker = rng => {
  const colours = shuffle(rng, SPIN_COLOURS).slice(0, 3);
  const counts = Array.from({ length: 3 }, () => randInt(rng, 2, 7));
  const t = counts.reduce((s, n) => s + n, 0);
  return {
    kind: 'total', view: { type: 'tally', counts: colours.map((c, i) => ({ colour: c, n: counts[i] })) }, prompt: 'How many spins were there altogether?', target: String(t), options: numberOptions(rng, t),
    tip: 'Each spin gave one colour. Add up every colour.',
    note: `${counts.join(' + ')} = ${t}. Each spin gave one result, so the results add up to the number of spins.`,
  };
};

// 3Sp.01: will, will not, might.
const chance: Maker = rng => {
  const c = pick(rng, SPIN_COLOURS);
  const others = shuffle(rng, SPIN_COLOURS.filter(x => x !== c));
  const kind = pick(rng, ['will', 'will not', 'might'] as const);
  const sectors: SpinColour[] = kind === 'will' ? Array<SpinColour>(4).fill(c)
    : kind === 'will not' ? shuffle(rng, pick(rng, [[others[0], others[0], others[1], others[1]], [others[0], others[1], others[0], others[1]], [others[0], others[0], others[0], others[0]]]))
    : shuffle(rng, pick(rng, [[c, others[0], c, others[0]], [c, others[0], others[0], others[0]], [c, c, c, others[0]], [c, others[0], others[1], others[0]]]));
  const note = kind === 'will' ? `Every part is ${c}, so it will land on ${c}. It is sure.`
    : kind === 'will not' ? `There is no ${c} on the wheel, so it will not land on ${c}. It cannot happen.`
    : `There is some ${c} and some other colours, so it might land on ${c}. It could happen, but it is not sure.`;
  return {
    kind: 'chance', view: { type: 'spinner', sectors }, prompt: `Spin it! It ____ land on ${c}.`, target: kind, options: [...CHANCE_WORDS],
    tip: 'Look at the whole wheel. Is that colour everywhere, nowhere, or only in some parts?', note,
  };
};

const DIE_FACTS: { prompt: string; word: 'will' | 'will not' | 'might'; note: string }[] = [
  { prompt: 'Roll the die! You ____ roll a number from 1 to 6.', word: 'will', note: 'A die has the numbers 1 to 6 and nothing else, so you will roll one of them. It is sure.' },
  { prompt: 'Roll the die! You ____ roll a 7.', word: 'will not', note: 'A die has no 7 on it, so you will not roll a 7. It cannot happen.' },
  { prompt: 'Roll the die! You ____ roll a 10.', word: 'will not', note: 'A die only goes up to 6, so you will not roll a 10. It cannot happen.' },
  { prompt: 'Roll the die! You ____ roll a 4.', word: 'might', note: 'There is a 4 on the die, but there are other numbers too. You might roll a 4.' },
  { prompt: 'Roll the die! You ____ roll a 1.', word: 'might', note: 'There is a 1 on the die, but there are other numbers too. You might roll a 1.' },
  { prompt: 'Roll the die! You ____ roll an even number.', word: 'might', note: 'Some numbers on a die are even and some are odd. You might roll an even number.' },
];
const die: Maker = rng => {
  const f = pick(rng, DIE_FACTS);
  return { kind: 'die', view: { type: 'die' }, prompt: f.prompt, target: f.word, options: [...CHANCE_WORDS],
    tip: 'Think about all the numbers on a die. Is it sure, impossible, or could it be?', note: f.note };
};

// 3Sp.01: the child paints a wheel that will, will not or might land on a colour. Many wheels are right.
const make: Maker = rng => {
  const colour = pick(rng, SPIN_COLOURS);
  const base = pick(rng, SPIN_COLOURS.filter(x => x !== colour));
  const want = pick(rng, ['will', 'will not', 'might'] as const);
  const start: SpinColour[] = want === 'will not' ? [colour, base, colour, base] : want === 'will' ? [colour, base, base, colour] : [base, base, base, base];
  const example: SpinColour[] = want === 'will' ? [colour, colour, colour, colour] : want === 'will not' ? [base, base, base, base] : [colour, base, colour, base];
  const tip = want === 'will' ? `It must be sure. Is every part ${colour}?`
    : want === 'will not' ? `It must be impossible. Is there any ${colour} left?`
    : `It could happen, but not for sure. You need some ${colour} and some other colour.`;
  const note = want === 'will' ? `Every part is ${colour}, so it will land on ${colour}.`
    : want === 'will not' ? `No part is ${colour}, so it will not land on ${colour}.`
    : `Some parts are ${colour} and some are not, so it might land on ${colour}.`;
  return {
    kind: 'make', view: { type: 'make', colour, want, start }, prompt: `Make a wheel that ${want.toUpperCase()} land on ${colour}. Pick a paint, then tap the parts.`,
    target: example.join(' '), options: [example.join(' '), start.join(' ')], tip, note,
  };
};

const MAKERS: Record<number, Maker[]> = {
  2: [regular, regular, regular, outcomes, outcomes, outcomes, count, count, count, most, most, diff],
  3: [chance, chance, chance, die, die, make, make, make, least, total],
};

const keyOf = (q: Omit<ChanceQuestion, 'id'>) => `${q.prompt}|${JSON.stringify(q.view)}|${q.target}`;

function generateQuestions(stage: Stage, countN: number, rng: Rng): ChanceQuestion[] {
  const makers = MAKERS[stage] ?? MAKERS[2];
  const seen: string[] = [];
  const out: ChanceQuestion[] = [];
  for (let i = 0; i < countN; i++) {
    const q = drawFresh(seen, () => pick(rng, makers)(rng, stage), keyOf);
    out.push({ id: `q${i + 1}`, ...q });
  }
  return out;
}


export const chanceSpinnerPack: ContentPack<ChanceQuestion, string | null> = {
  generateQuestions,
  check(q, answer) {
    if (answer === null) return { correct: false, hint: 'Tap an answer first!' };
    const right = q.view.type === 'make' ? chanceWord(answer.split(' ') as SpinColour[], q.view.colour) === q.view.want : answer === q.target;
    return right ? { correct: true } : { correct: false, hint: q.tip };
  },
  explain(q, answer) {
    return { why: answer === null ? 'No answer was picked yet.' : `You picked ${answer}.`, how: q.note };
  },
};
