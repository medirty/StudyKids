// Plain helpers used by both the engine and the content pack (no questions or answers here).
import type { PlaceValueQuestion, QuizQuestion } from '../../../packs/math/placeValue';

export const isQuiz = (q: PlaceValueQuestion): q is QuizQuestion => q.kind === 'quiz';
