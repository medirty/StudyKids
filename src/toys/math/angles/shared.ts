import type { AngleQuestion } from '../../../packs/math/angles';
// Plain helpers used by both the engine and the content pack (no questions or answers here).
export const DIRS = ['up', 'right', 'down', 'left'] as const;

/** Things to try the square corner on; `square` says whether it has a right angle. */
export const THINGS = [
  { name: 'book', square: true },
  { name: 'window', square: true },
  { name: 'door', square: true },
  { name: 'star', square: false },
  { name: 'party hat', square: false },
  { name: 'pizza slice', square: false },
] as const;

export type Mouth = 'smaller' | 'right' | 'bigger';
export const mouthOf = (deg: number): Mouth => (deg < 90 ? 'smaller' : deg === 90 ? 'right' : 'bigger');
export const MOUTH_WORDS: Record<Mouth, string> = {
  smaller: 'smaller than a right angle', right: 'a right angle', bigger: 'bigger than a right angle',
};

/** The things around the pond, in the same order as DIRS. */
export const PLACES = ['apple', 'car', 'fish', 'leaf'];

/** True when the answer does what the question asks. Any mouth of the asked kind is right. */
export const isRight = (q: AngleQuestion, answer: string): boolean =>
  q.view.type === 'open' ? mouthOf(Number(answer)) === q.view.want : answer === q.target;
