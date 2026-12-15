import type { ContentPack, Question, Rng, Stage } from '../../core/types';
import { drawFresh, pick, randInt } from '../../core/rng';

/**
 * share: total shared equally into `parts` groups, answer = how many in each.
 * group: total put into groups of `parts`, answer = how many groups.
 * family: multiplication fact used to find a division fact (or back).
 * calc: plain division with a bigger total (up to 100).
 */
export type ShareGroupQuestion = Question & {
  kind: 'share' | 'group' | 'family' | 'calc';
  total: number; parts: number; answer: number; tip: string;
};

const THINGS = ['stickers', 'apples', 'beads', 'coins', 'shells', 'cookies'];
const FRIENDS = ['friends', 'children', 'bags', 'boxes'];
const DIVISORS_2 = [2, 3, 4, 5, 10];
const DIVISORS_3 = [2, 3, 4, 5, 6, 7, 8, 9, 10];
const MAX_TOTAL_2 = 30;

type Maker = (rng: Rng) => Omit<ShareGroupQuestion, 'id'>;

// 2Ni.06 and 3Ni.05: division as sharing, and as grouping.
const share = (divisors: readonly number[], maxTotal: number): Maker => rng => {
  const parts = pick(rng, divisors), each = randInt(rng, 2, Math.floor(maxTotal / parts)), total = parts * each;
  const thing = pick(rng, THINGS), who = pick(rng, FRIENDS);
  return {
    kind: 'share', total, parts, answer: each,
    prompt: `${total} ${thing} are shared equally between ${parts} ${who}. How many does each one get?`,
    spoken: `${total} ${thing} are shared equally between ${parts} ${who}. How many does each one get`,
    tip: 'Deal them out one at a time, so every group gets the same.',
  };
};

const group = (divisors: readonly number[], maxTotal: number): Maker => rng => {
  const size = pick(rng, divisors), count = randInt(rng, 2, Math.floor(maxTotal / size)), total = size * count;
  const thing = pick(rng, THINGS);
  return {
    kind: 'group', total, parts: size, answer: count,
    prompt: `${total} ${thing} are put in groups of ${size}. How many groups are there?`,
    spoken: `${total} ${thing} are put in groups of ${size}. How many groups are there`,
    tip: 'Make groups of the same size and count them.',
  };
};

// 3Ni.05: multiplication and division undo each other.
const family: Maker = rng => {
  const a = randInt(rng, 2, 10), b = pick(rng, DIVISORS_3), total = a * b;
  if (rng() < 0.5) {
    return {
      kind: 'family', total, parts: b, answer: a,
      prompt: `${a} × ${b} = ${total}, so ${total} ÷ ${b} = ?`, spoken: `${a} times ${b} equals ${total}, so ${total} divided by ${b} equals what`,
      tip: 'Division undoes multiplication. Use the fact you know.',
    };
  }
  return {
    kind: 'family', total, parts: b, answer: total,
    prompt: `${total} ÷ ${b} = ${a}, so ${a} × ${b} = ?`, spoken: `${total} divided by ${b} equals ${a}, so ${a} times ${b} equals what`,
    tip: 'Multiplication undoes division. Go back the other way.',
  };
};

// 3Ni.09: divide up to 100 by 2, 3, 4 or 5.
const calc: Maker = rng => {
  const d = pick(rng, [2, 3, 4, 5]), q = randInt(rng, 5, Math.floor(100 / d)), total = d * q;
  return {
    kind: 'calc', total, parts: d, answer: q,
    prompt: `${total} ÷ ${d} = ?`, spoken: `${total} divided by ${d}`,
    tip: `Think: what times ${d} makes ${total}? Split the number into tens and ones.`,
  };
};

const MAKERS: Record<number, Maker[]> = {
  2: [share(DIVISORS_2, MAX_TOTAL_2), share(DIVISORS_2, MAX_TOTAL_2), group(DIVISORS_2, MAX_TOTAL_2), group(DIVISORS_2, MAX_TOTAL_2)],
  3: [share(DIVISORS_3, 40), group(DIVISORS_3, 40), family, family, calc, calc],
};

function generateQuestions(stage: Stage, count: number, rng: Rng): ShareGroupQuestion[] {
  const makers = MAKERS[stage] ?? MAKERS[3];
  const seen: string[] = [];
  const out: ShareGroupQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const q = drawFresh(seen, () => pick(rng, makers)(rng), f => f.prompt);
    out.push({ id: `q${i + 1}`, ...q });
  }
  return out;
}

function how(q: ShareGroupQuestion): string {
  const { total, parts, answer } = q;
  switch (q.kind) {
    case 'share': return `${total} shared into ${parts} equal groups is ${answer} each, because ${answer} × ${parts} = ${total}.`;
    case 'group': return `${total} in groups of ${parts} makes ${answer} groups, because ${answer} × ${parts} = ${total}.`;
    case 'family': return `${total / parts} × ${parts} = ${total} and ${total} ÷ ${parts} = ${total / parts}. They are a fact family.`;
    case 'calc': return `${parts} × ${answer} = ${total}, so ${total} ÷ ${parts} = ${answer}. Check by multiplying back.`;
  }
}

/** Fresh questions for the Explore "Show me" demo (not scored, not seeded). */
export const sampleShareGroupQuestions = (stage: Stage, count = 4): ShareGroupQuestion[] => generateQuestions(stage, count, Math.random);

export const shareGroupPack: ContentPack<ShareGroupQuestion, number | null> = {
  generateQuestions,
  check(q, answer) {
    if (answer === null) return { correct: false, hint: 'Type your answer with the number pad.' };
    if (answer === q.answer) return { correct: true };
    return { correct: false, hint: q.tip };
  },
  explain(q, answer) {
    return { why: answer === null ? 'This needs a number answer.' : `The answer is not ${answer}.`, how: how(q) };
  },
};
