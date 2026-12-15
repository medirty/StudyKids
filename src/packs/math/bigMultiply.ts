import type { ContentPack, Question, Rng, Stage } from '../../core/types';
import { drawFresh, pick, randInt } from '../../core/rng';

/**
 * calc: plain `number × times`.
 * split: the tens part is given, the child finds the ones part (answer = ones × times).
 * story: the same multiplication told as bags of things.
 * Grade 3 (3Ni.08): multiply up to 100 by 2, 3, 4 or 5.
 */
export type BigMultiplyQuestion = Question & {
  kind: 'calc' | 'split' | 'story';
  number: number; times: number; answer: number; tip: string;
};

const THINGS = ['sweets', 'stickers', 'beads', 'shells', 'stamps', 'marbles'];
const HOLDERS = ['bags', 'boxes', 'jars', 'packs'];

type Maker = (rng: Rng) => Omit<BigMultiplyQuestion, 'id'>;

// A two-digit number that stays at 100 or less when multiplied. Never a round ten, so there are always ones to split.
function operands(rng: Rng): { number: number; times: number } {
  const times = pick(rng, [2, 3, 4, 5]);
  let number = randInt(rng, 11, Math.floor(100 / times));
  if (number % 10 === 0) number -= 1;
  return { number, times };
}

const calc: Maker = rng => {
  const { number, times } = operands(rng);
  return {
    kind: 'calc', number, times, answer: number * times,
    prompt: `${number} × ${times} = ?`, spoken: `${number} times ${times}`,
    tip: `Split ${number} into tens and ones. Multiply each part by ${times}, then add.`,
  };
};

const split: Maker = rng => {
  const { number, times } = operands(rng);
  const tens = number - (number % 10), ones = number % 10;
  return {
    kind: 'split', number, times, answer: ones * times,
    prompt: `${number} × ${times}: ${tens} × ${times} = ${tens * times}. What is ${ones} × ${times}?`,
    spoken: `${number} times ${times}. ${tens} times ${times} equals ${tens * times}. What is ${ones} times ${times}`,
    tip: `Multiply just the ones: ${ones} groups of ${times}.`,
  };
};

const story: Maker = rng => {
  const { number, times } = operands(rng);
  const thing = pick(rng, THINGS), holder = pick(rng, HOLDERS);
  return {
    kind: 'story', number, times, answer: number * times,
    prompt: `There are ${times} ${holder} with ${number} ${thing} in each. How many ${thing} are there in all?`,
    spoken: `There are ${times} ${holder} with ${number} ${thing} in each. How many ${thing} are there in all`,
    tip: `${times} groups of ${number}. Split ${number} into tens and ones, multiply each, then add.`,
  };
};

const MAKERS: Maker[] = [calc, calc, split, split, story, story];

function generateQuestions(_stage: Stage, count: number, rng: Rng): BigMultiplyQuestion[] {
  const seen: string[] = [];
  const out: BigMultiplyQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const q = drawFresh(seen, () => pick(rng, MAKERS)(rng), f => f.prompt);
    out.push({ id: `q${i + 1}`, ...q });
  }
  return out;
}

function how(q: BigMultiplyQuestion): string {
  const tens = q.number - (q.number % 10), ones = q.number % 10, total = q.number * q.times;
  if (q.kind === 'split') return `${ones} × ${q.times} = ${q.answer}. Then ${tens * q.times} + ${q.answer} = ${total}, so ${q.number} × ${q.times} = ${total}.`;
  return `${tens} × ${q.times} = ${tens * q.times} and ${ones} × ${q.times} = ${ones * q.times}. ${tens * q.times} + ${ones * q.times} = ${total}.`;
}

/** Fresh questions for the Explore "Show me" demo (not scored, not seeded). */
export const sampleBigMultiplyQuestions = (stage: Stage, count = 4): BigMultiplyQuestion[] => generateQuestions(stage, count, Math.random);

export const bigMultiplyPack: ContentPack<BigMultiplyQuestion, number | null> = {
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
