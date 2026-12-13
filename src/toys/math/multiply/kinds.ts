import type { MultiplyQuestion, ArrayQuestion } from '../../../packs/math/multiply';

const PLAIN = ['swap', 'split', 'chain', 'multiples'];

/** True when the question is `a` rows of `b` dots, so the dot array can be drawn. */
export const isArray = (q: MultiplyQuestion): q is ArrayQuestion => !PLAIN.includes(q.kind ?? '');
