import type { ContentPack, Question, Rng, Stage } from '../../core/types';
import { pick, randInt } from '../../core/rng';
import { skipCount } from '../../toys/math/multiply/skipCount';

export type MultiplyQuestion = Question & { a: number; b: number; answer: number; target: number };

const TABLES = [2, 3, 4, 5, 8, 10] as const;

function generateQuestions(_stage: Stage, count: number, rng: Rng): MultiplyQuestion[] {
  const out: MultiplyQuestion[] = [];
  let prev = '';
  for (let i = 0; i < count; i++) {
    let a: number, b: number;
    do {
      a = randInt(rng, 1, 10);
      b = pick(rng, TABLES);
    } while (`${a}x${b}` === prev);
    prev = `${a}x${b}`;
    out.push({ id: `q${i + 1}`, prompt: `${a} × ${b} = ?`, spoken: `${a} times ${b}`, a, b, answer: a * b, target: a * b });
  }
  return out;
}

export const multiplyPack: ContentPack<MultiplyQuestion, number | null> = {
  generateQuestions,
  check(q, answer) {
    if (answer === null) return { correct: false, hint: 'Type your answer with the number pad.' };
    if (answer === q.answer) return { correct: true };
    return { correct: false, hint: `Count in ${q.b}s, ${q.a} times.` };
  },
  explain(q, answer) {
    return {
      why: answer === null ? `${q.a} × ${q.b} needs a number answer.` : `${q.a} × ${q.b} is not ${answer}.`,
      how: `${q.a} groups of ${q.b}: ${skipCount(q.a, q.b).join(', ')} → ${q.answer}.`,
    };
  },
};
