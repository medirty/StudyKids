import type { ContentPack, Question, Rng, Stage } from '../../core/types';
import { shuffle } from '../../core/rng';
import { IDS, SHAPES, THREE_D, TWO_D, type ShapeId } from '../../toys/math/shapes/data';

export type ShapeQuestion = Question & { target: ShapeId; options: ShapeId[] };

function generateQuestions(_stage: Stage, count: number, rng: Rng): ShapeQuestion[] {
  const out: ShapeQuestion[] = [];
  let bag: ShapeId[] = [];
  let prev: ShapeId | null = null;
  for (let i = 0; i < count; i++) {
    if (bag.length === 0) {
      bag = shuffle(rng, IDS);
      if (bag[bag.length - 1] === prev) [bag[0], bag[bag.length - 1]] = [bag[bag.length - 1], bag[0]];
    }
    const target = bag.pop()!;
    prev = target;
    const pool = SHAPES[target].dim === 2 ? TWO_D : THREE_D;
    const others = shuffle(rng, pool.filter(s => s !== target)).slice(0, 3);
    out.push({ id: `q${i + 1}`, prompt: `Find the ${SHAPES[target].name}`, target, options: shuffle(rng, [target, ...others]) });
  }
  return out;
}

export const shapesPack: ContentPack<ShapeQuestion, ShapeId | null> = {
  generateQuestions,
  check(q, answer) {
    if (answer === null) return { correct: false, hint: 'Tap a shape first!' };
    if (answer === q.target) return { correct: true };
    return { correct: false, hint: SHAPES[q.target].fact };
  },
  explain(q, answer) {
    return {
      why: answer === null ? 'No shape was picked yet.' : `That is a ${SHAPES[answer].name}.`,
      how: SHAPES[q.target].fact,
    };
  },
};
