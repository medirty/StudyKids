// Plain helpers used by both the engine and the content pack (no questions or answers here).
import type { Stage } from '../../../core/types';

export const THINGS = [
  { name: 'cat', emoji: '🐱' }, { name: 'dog', emoji: '🐶' }, { name: 'tree', emoji: '🌳' }, { name: 'house', emoji: '🏠' },
  { name: 'fish', emoji: '🐟' }, { name: 'star', emoji: '⭐' }, { name: 'boat', emoji: '⛵' }, { name: 'flower', emoji: '🌸' },
  { name: 'apple', emoji: '🍎' }, { name: 'moon', emoji: '🌙' }, { name: 'key', emoji: '🔑' }, { name: 'drum', emoji: '🥁' },
];

/** Words for the four ways to go. `side` fills "What is ___ the cat?", `rel` fills "The cat is ___ the tree." */
export interface Way { dr: number; dc: number; go: string; side: string; rel: string }
export const PLAIN: Way[] = [
  { dr: -1, dc: 0, go: 'up', side: 'above', rel: 'above' },
  { dr: 1, dc: 0, go: 'down', side: 'below', rel: 'below' },
  { dr: 0, dc: -1, go: 'left', side: 'to the left of', rel: 'to the left of' },
  { dr: 0, dc: 1, go: 'right', side: 'to the right of', rel: 'to the right of' },
];
export const COMPASS: Way[] = [
  { dr: -1, dc: 0, go: 'north', side: 'north of', rel: 'north of' },
  { dr: 1, dc: 0, go: 'south', side: 'south of', rel: 'south of' },
  { dr: 0, dc: -1, go: 'west', side: 'west of', rel: 'west of' },
  { dr: 0, dc: 1, go: 'east', side: 'east of', rel: 'east of' },
];
export const waysFor = (stage: Stage): Way[] => (stage === 3 ? COMPASS : PLAIN);

/** "2 right, 1 down": across first, then up or down. dx is columns (+ right), dy is rows (+ down). */
export function fmtMove(ways: Way[], dx: number, dy: number): string {
  const word = (dr: number, dc: number) => ways.find(w => w.dr === dr && w.dc === dc)!.go;
  const parts: string[] = [];
  if (dx !== 0) parts.push(`${Math.abs(dx)} ${word(0, Math.sign(dx))}`);
  if (dy !== 0) parts.push(`${Math.abs(dy)} ${word(Math.sign(dy), 0)}`);
  return parts.join(', ');
}
