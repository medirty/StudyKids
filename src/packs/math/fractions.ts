import type { ContentPack, Question, Rng, Stage } from '../../core/types';
import { drawFresh, pick, randInt } from '../../core/rng';
import { DENOMINATORS, fractionWords } from '../../toys/math/fractions/words';

export type FractionQuestion = Question & { num: number; den: number; target: number };

function generateQuestions(_stage: Stage, count: number, rng: Rng): FractionQuestion[] {
  const out: FractionQuestion[] = [];
  const seen: string[] = [];
  for (let i = 0; i < count; i++) {
    const { num, den } = drawFresh(seen, () => {
      const den = pick(rng, DENOMINATORS);
      return { num: randInt(rng, 1, den - 1), den };
    }, f => `${f.num}/${f.den}`);
    out.push({ id: `q${i + 1}`, prompt: `Colour ${num}/${den} of the pizza`, spoken: `Colour ${fractionWords(num, den)} of the pizza`, num, den, target: num });
  }
  return out;
}

export const fractionsPack: ContentPack<FractionQuestion, number> = {
  generateQuestions,
  check(q, answer) {
    if (answer === q.num) return { correct: true };
    return { correct: false, hint: `The pizza has ${q.den} equal parts. Colour ${q.num} of them.` };
  },
  explain: (q, answer) => ({
    why: `You coloured ${answer} out of ${q.den}.`,
    how: `${q.num}/${q.den} means ${q.num} of ${q.den} equal parts.`,
  }),
};
