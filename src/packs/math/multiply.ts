import type { ContentPack, Question, Rng, Stage } from '../../core/types';
import { drawFresh, pick, randInt } from '../../core/rng';
import { skipCount } from '../../toys/math/multiply/skipCount';
import { isArray } from '../../toys/math/multiply/kinds';

type Common = { answer: number; target: number; tip?: string; note?: string };
/** `a` rows of `b` dots: the dot array can be shown. */
export type ArrayQuestion = Question & Common & { kind?: 'table' | 'repeat' | 'array'; a: number; b: number };
/** Questions with no single array to draw (swap, split, chain, multiples). `tip` and `note` are required here. */
export type PlainQuestion = Question & Common & { kind: 'swap' | 'split' | 'chain' | 'multiples'; tip: string; note: string };
export type MultiplyQuestion = ArrayQuestion | PlainQuestion;

const TABLES_2 = [1, 2, 5, 10] as const;
const TABLES_3 = [1, 2, 3, 4, 5, 6, 8, 9, 10] as const;
const TABLES_4 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;
const THINGS = ['apples', 'stickers', 'beads', 'coins', 'shells', 'buttons'];

type Maker = (rng: Rng) => Omit<MultiplyQuestion, 'id'>;

const table = (tables: readonly number[]): Maker => rng => {
  const a = randInt(rng, 1, 10), b = pick(rng, tables);
  return { prompt: `${a} × ${b} = ?`, spoken: `${a} times ${b}`, a, b, answer: a * b, target: a * b };
};

// 2Ni.05: repeated addition.
const repeat: Maker = rng => {
  const a = randInt(rng, 2, 5), b = pick(rng, [2, 5, 10]);
  const sum = Array(a).fill(b).join(' + ');
  return {
    kind: 'repeat', prompt: `${sum} = ?`, spoken: sum.replace(/ \+ /g, ' plus '), a, b, answer: a * b, target: a * b,
    tip: 'Add the same number each time. Count the groups.',
  };
};

// 2Ni.05: arrays.
const array: Maker = rng => {
  const a = randInt(rng, 2, 5), b = pick(rng, [2, 5, 10]), thing = pick(rng, THINGS);
  return { kind: 'array', prompt: `${a} rows of ${b} ${thing}. How many ${thing}?`, a, b, answer: a * b, target: a * b };
};

// 3Ni.06: commutative.
const swap: Maker = rng => {
  const a = randInt(rng, 2, 10);
  let b = randInt(rng, 2, 10);
  if (b === a) b = a === 10 ? 9 : a + 1;
  return {
    kind: 'swap', prompt: `${a} × ${b} = ${b} × ?`, spoken: `${a} times ${b} equals ${b} times what`, answer: a, target: a,
    tip: 'Swap the numbers. The answer stays the same.',
    note: `${a} × ${b} = ${b} × ${a}. Turn an array on its side and it has the same dots.`,
  };
};

// 3Ni.06 and 4Ni: distributive (split one number into two parts).
const split: Maker = rng => {
  const a = pick(rng, [2, 3, 4, 5, 10]), b = randInt(rng, 5, 10), p = randInt(rng, 2, b - 2), r = b - p;
  return {
    kind: 'split', prompt: `${a} × ${b} = ${a} × ${p} + ${a} × ?`, spoken: `${a} times ${b} equals ${a} times ${p} plus ${a} times what`, answer: r, target: r,
    tip: `Split ${b} into ${p} and the rest.`,
    note: `${b} = ${p} + ${r}, so ${a} × ${b} = ${a * p} + ${a * r}.`,
  };
};

// 3Ni.10: multiples of 2, 5 and 10 up to 1000.
const multiples: Maker = rng => {
  const s = pick(rng, [2, 5, 10]);
  const start = s * randInt(rng, 1, Math.floor(996 / s) - 3);
  const [x, y, z, next] = [0, 1, 2, 3].map(i => start + i * s);
  return {
    kind: 'multiples', prompt: `Count on in ${s}s: ${x}, ${y}, ${z}, ?`, spoken: `Count on in ${s}s: ${x}, ${y}, ${z}, what comes next`, answer: next, target: next,
    tip: `Add ${s} to the last number.`,
    note: `Each number is ${s} more than the one before: ${z} + ${s} = ${next}.`,
  };
};

// 4Ni.03: associative (multiply three numbers in any order).
const chain: Maker = rng => {
  const [a, b, c] = [0, 1, 2].map(() => pick(rng, [2, 3, 4, 5, 6, 10]));
  const ab = a * b;
  return {
    kind: 'chain', prompt: `${a} × ${b} × ${c} = ?`, spoken: `${a} times ${b} times ${c}`, answer: ab * c, target: ab * c,
    tip: 'Multiply two numbers first. Then multiply by the last one.',
    note: `${a} × ${b} = ${ab}, then ${ab} × ${c} = ${ab * c}. Any order gives the same answer.`,
  };
};

const MAKERS: Record<number, Maker[]> = {
  2: [table(TABLES_2), table(TABLES_2), table(TABLES_2), repeat, repeat, array, array],
  3: [table(TABLES_3), table(TABLES_3), table(TABLES_3), swap, split, multiples],
  4: [table(TABLES_4), table(TABLES_4), table(TABLES_4), swap, split, chain, chain],
};

function generateQuestions(stage: Stage, count: number, rng: Rng): MultiplyQuestion[] {
  const makers = MAKERS[stage] ?? [table(TABLES_4)];
  const seen: string[] = [];
  const out: MultiplyQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const q = drawFresh(seen, () => pick(rng, makers)(rng), f => f.prompt);
    out.push({ id: `q${i + 1}`, ...q } as MultiplyQuestion);
  }
  return out;
}

/** Fresh questions for the Explore "Show me" demo (not scored, not seeded). */
export const sampleMultiplyQuestions = (stage: Stage, count = 4): MultiplyQuestion[] => generateQuestions(stage, count, Math.random);

export const multiplyPack: ContentPack<MultiplyQuestion, number | null> = {
  generateQuestions,
  check(q, answer) {
    if (answer === null) return { correct: false, hint: 'Type your answer with the number pad.' };
    if (answer === q.answer) return { correct: true };
    return { correct: false, hint: q.tip ?? (isArray(q) ? `Count in ${q.b}s, ${q.a} times.` : 'Take your time and try again.') };
  },
  explain(q, answer) {
    const why = answer === null ? 'This needs a number answer.'
      : q.kind === 'table' || q.kind === undefined ? `${(q as ArrayQuestion).a} × ${(q as ArrayQuestion).b} is not ${answer}.` : `The answer is not ${answer}.`;
    if (q.note) return { why, how: q.note };
    const { a, b } = q as ArrayQuestion;
    return { why, how: `${a} groups of ${b}: ${skipCount(a, b).join(', ')}. So the answer is ${q.answer}.` };
  },
};
