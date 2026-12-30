import type { ToyEngine } from '../../../core/types';
import type { PatternQuestion, patternsPack } from '../../../packs/math/patterns';
import { META } from '../../../content/toyMeta';
import { gameChallenge, gameDemonstrate, sceneExplore } from './scenes';

export type { PatternQuestion };

/** Grades 1-3, all of them pop-up scenes (scenes.ts). */
export const patternsEngine: ToyEngine<PatternQuestion, string | null> = {
  meta: META.patterns,
  explore: sceneExplore,
  renderChallenge: gameChallenge,
  describeAnswer: (_q, answer) => (answer === null ? 'nothing yet' : answer),
  demonstrate: gameDemonstrate,
};
