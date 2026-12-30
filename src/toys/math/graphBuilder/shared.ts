import type { GraphQuestion } from '../../../packs/math/graphBuilder';
// Plain helpers used by both the engine and the content pack (no questions or answers here).
export const PETS = ['🐕', '🐈', '🐢', '🐼'];
export const PET_NAMES = ['dog', 'cat', 'turtle', 'panda'];

/** Things for the grade 2 two-way house: colour, and fruit or not. */
export const TWO_WAY: { emoji: string; name: string; colour: 'red' | 'yellow'; fruit: boolean }[] = [
  { emoji: '🍎', name: 'apple', colour: 'red', fruit: true }, { emoji: '🍓', name: 'strawberry', colour: 'red', fruit: true },
  { emoji: '🚗', name: 'car', colour: 'red', fruit: false }, { emoji: '🎀', name: 'bow', colour: 'red', fruit: false },
  { emoji: '🍌', name: 'banana', colour: 'yellow', fruit: true }, { emoji: '🌻', name: 'sunflower', colour: 'yellow', fruit: false },
];
export const BOXES: { colour: 'red' | 'yellow'; fruit: boolean }[] = [
  { colour: 'red', fruit: true }, { colour: 'red', fruit: false }, { colour: 'yellow', fruit: true }, { colour: 'yellow', fruit: false },
];
export const boxName = ({ colour, fruit }: { colour: string; fruit: boolean }): string => `${colour}, ${fruit ? 'fruit' : 'not fruit'}`;

/** The four parts of the pizza and pasta groups, in the order an answer lists them. */
export const ZONES = ['onlyA', 'both', 'onlyB', 'neither'] as const;
export type Zone = (typeof ZONES)[number];
export const LIKES: Record<Zone, string> = { onlyA: '🍕', both: '🍕🍝', onlyB: '🍝', neither: '🥪' };

/** The answer in words, for the games where it is a list of counts. */
export function answerText(q: GraphQuestion, answer: string): string {
  if (q.kind === 'who') return `${answer.split(' ').map(Number).reduce((a, b) => a + b, 0)} children`;
  if (q.kind === 'build' || q.kind === 'table' || q.kind === 'tally') return answer.split(' ').map((n, i) => `${PET_NAMES[i]} ${n}`).join(', ');
  return answer;
}
