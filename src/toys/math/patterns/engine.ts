import type { ToyEngine } from '../../../core/types';
import type { PatternQuestion, patternsPack } from '../../../packs/math/patterns';
import { gameChallenge, gameDemonstrate, sceneExplore } from './scenes';

export type { PatternQuestion };

/** Grades 1-3, all of them pop-up scenes (scenes.ts). */
export const patternsEngine: ToyEngine<PatternQuestion, string | null> = {
  meta: {
    id: 'patterns', subject: 'math', strand: 'number', stages: [1, 2, 3], title: 'Patterns & Sequences', icon: '🔢',
    objective: {
      1: 'Tell odd from even numbers by making pairs, and say what comes next in a repeating picture pattern.',
      2: 'Know odd and even numbers, and extend and describe number patterns that count on or back in 2s, 5s and 10s.',
      3: 'Sort even and odd numbers, use a picture for an unknown number, and find the rule of a pattern that grows or shrinks by the same amount.',
    },
  },
  explore: sceneExplore,
  renderChallenge: gameChallenge,
  describeAnswer: (_q, answer) => (answer === null ? 'nothing yet' : answer),
  demonstrate: gameDemonstrate,
};
