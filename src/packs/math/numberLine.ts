import type { ContentPack, Question, Rng, Stage } from '../../core/types';
import { drawFresh, randInt } from '../../core/rng';

export type NumberLineQuestion = Question & { a: number; op: '+' | '−'; b: number; answer: number; target: number };

const MAX = 20;
const dirWord = (op: '+' | '−') => (op === '+' ? 'forward' : 'back');

function generateQuestions(_stage: Stage, count: number, rng: Rng): NumberLineQuestion[] {
  const out: NumberLineQuestion[] = [];
  const seen: string[] = [];
  for (let i = 0; i < count; i++) {
    const { op, a, b, answer } = drawFresh(seen, () => {
      const op: '+' | '−' = rng() < 0.5 ? '+' : '−';
      if (op === '+') {
        const a = randInt(rng, 0, MAX - 1);
        const b = randInt(rng, 1, MAX - a);
        return { op, a, b, answer: a + b };
      }
      const a = randInt(rng, 1, MAX);
      const b = randInt(rng, 1, a);
      return { op, a, b, answer: a - b };
    }, q => `${q.a}${q.op}${q.b}`);
    out.push({ id: `q${i + 1}`, prompt: `${a} ${op} ${b} = ?`, spoken: `${a} ${op === '+' ? 'plus' : 'take away'} ${b}`, a, op, b, answer, target: answer });
  }
  return out;
}

/** Every number the frog visits after leaving `a`, in order. */
function path(q: NumberLineQuestion): number[] {
  const step = q.op === '+' ? 1 : -1;
  return Array.from({ length: q.b }, (_, i) => q.a + step * (i + 1));
}

export const numberLinePack: ContentPack<NumberLineQuestion, number> = {
  generateQuestions,
  check(q, answer) {
    if (answer === q.answer) return { correct: true };
    return { correct: false, hint: `Start at ${q.a} and hop ${q.b} ${dirWord(q.op)}.` };
  },
  explain(q, answer) {
    return {
      why: `You landed on ${answer}.`,
      how: `Start at ${q.a}, hop ${q.b} ${dirWord(q.op)}: ${path(q).join(', ')}… you land on ${q.answer}.`,
    };
  },
};
