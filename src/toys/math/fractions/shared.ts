// Plain helpers used by both the engine and the content pack (no questions or answers here).
import type { FractionQuestion, QuizQuestion } from '../../../packs/math/fractions';
import { DENOMINATORS, fractionWords } from './words';

export const isQuiz = (q: FractionQuestion): q is QuizQuestion => q.kind === 'quiz';

// ---- spoken text: "3/4" -> "three quarters", symbols -> words ----
const sayFrac = (n: number, d: number) => (DENOMINATORS.includes(d) && n <= 10 ? fractionWords(n, d) : `${n} over ${d}`);
export function spokenize(text: string): string {
  return text
    .replace(/\?\/(\d+)/g, 'something over $1')
    .replace(/(\d+) (\d+)\/(\d+)/g, (_m, w: string, n: string, d: string) => `${w} and ${sayFrac(+n, +d)}`)
    .replace(/(\d+)\/(\d+)/g, (_m, n: string, d: string) => sayFrac(+n, +d))
    .replace(/ − /g, ' minus ').replace(/ \+ /g, ' plus ').replace(/ × /g, ' times ')
    .replace(/ ÷ /g, ' divided by ').replace(/ = /g, ' equals ');
}
