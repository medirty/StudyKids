import type { ContentPack, Question, Toy, ToyEngine } from './types';

/** A playable toy = public engine + its content pack. */
export function composeToy<Q extends Question, A>(engine: ToyEngine<Q, A>, pack: ContentPack<Q, A>): Toy<Q, A> {
  return { ...engine, generateQuestions: pack.generateQuestions, check: pack.check, explain: pack.explain };
}
