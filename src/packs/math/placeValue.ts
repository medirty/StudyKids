import type { ContentPack, Question, Rng, Stage } from '../../core/types';
import { randInt } from '../../core/rng';
import { COLS, COL_NAME, countText, digitsOf, valueOf, type PlaceValueAnswer } from '../../toys/math/placeValue/columns';

export type PlaceValueQuestion = Question & { target: number };

function generateQuestions(_stage: Stage, count: number, rng: Rng): PlaceValueQuestion[] {
  const out: PlaceValueQuestion[] = [];
  let prev = -1;
  for (let i = 0; i < count; i++) {
    let target: number;
    do { target = randInt(rng, 100, 999); } while (target === prev);
    prev = target;
    out.push({ id: `q${i + 1}`, prompt: `Make ${target}`, target });
  }
  return out;
}

export const placeValuePack: ContentPack<PlaceValueQuestion, PlaceValueAnswer> = {
  generateQuestions,
  check(q, answer) {
    if (valueOf(answer) === q.target) return { correct: true };
    const want = digitsOf(q.target);
    const wrong = COLS.find(c => answer[c] !== want[c]) ?? 'o';
    return { correct: false, hint: `Check your ${COL_NAME[wrong]}.` };
  },
  explain(q, answer) {
    const d = digitsOf(q.target);
    return {
      why: `You made ${valueOf(answer)}.`,
      how: `${q.target} = ${countText('h', d.h)}, ${countText('t', d.t)} and ${countText('o', d.o)}.`,
    };
  },
};
