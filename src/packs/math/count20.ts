import type { ContentPack, Question, Rng, Stage } from '../../core/types';
import { randInt, shuffle } from '../../core/rng';

export type Count20Question = Question & { target: number };

function generateQuestions(_stage: Stage, count: number, rng: Rng): Count20Question[] {
  const out: Count20Question[] = [];
  let bag: number[] = [];
  let prev = -1;
  for (let i = 0; i < count; i++) {
    if (bag.length === 0) {
      bag = shuffle(rng, Array.from({ length: 20 }, (_, k) => k + 1));
      if (bag[bag.length - 1] === prev && bag.length > 1) {
        const j = randInt(rng, 0, bag.length - 2);
        [bag[j], bag[bag.length - 1]] = [bag[bag.length - 1], bag[j]];
      }
    }
    const target = bag.pop()!;
    prev = target;
    out.push({ id: `q${i + 1}`, prompt: `Show me ${target}`, target });
  }
  return out;
}

export const count20Pack: ContentPack<Count20Question, number> = {
  generateQuestions,
  check(q, answer) {
    if (answer === q.target) return { correct: true };
    const diff = Math.abs(q.target - answer);
    return { correct: false, hint: `That's ${answer}. You need ${diff} ${answer < q.target ? 'more' : 'fewer'} — count again!` };
  },
  explain(q, answer) {
    const t = q.target;
    const diff = Math.abs(t - answer);
    return {
      why: `You put ${answer}. We needed ${t}, that is ${diff} ${answer < t ? 'more' : 'fewer'}.`,
      how: t > 10
        ? `Fill one ten-frame to make 10, then add ${t - 10} more.`
        : `Put ${t} apples, counting 1, 2, 3… up to ${t}.`,
    };
  },
};
