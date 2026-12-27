import type { ContentPack, Question, Rng, Stage } from '../../core/types';
import { drawFresh, pick, shuffle } from '../../core/rng';
import { PICTURES, PLACES, SHAPE_LABEL, placeOf, type ShapeId } from './patternDraw';

export type PatternKind = 'sort' | 'which' | 'repeat' | 'build';
export interface Card { id: string; place: string; variant: number }

/**
 * Grade 2 sorts patterns to the place they come from (sort) or picks the cloth of one place (which).
 * Grade 3 continues a printed pattern (repeat) or lists the shapes of a picture from top to bottom (build).
 */
type Base = Question & { kind: PatternKind; topic: string; emoji: string; tip: string; note: string };
export type PatternMakerQuestion = Base & (
  | { kind: 'sort'; places: string[]; cards: Card[] }
  | { kind: 'which'; place: string; options: string[]; variant: number }
  | { kind: 'repeat'; row: string[]; tiles: string[]; order: string[] }
  | { kind: 'build'; parts: ShapeId[]; tiles: string[]; order: string[] }
);
/** Sort: card id to place id. Which: the chosen place id. Repeat and build: the tiles in order. */
export type PatternMakerAnswer = Record<string, string> | string | string[] | null;

type Made = PatternMakerQuestion extends infer U ? (U extends unknown ? Omit<U, 'id'> : never) : never;

// ---------- questions ----------
const PAIRS = PLACES.flatMap((a, i) => PLACES.slice(i + 1).map(b => [a.id, b.id]));

function sortPatterns(rng: Rng): Made {
  const places = shuffle(rng, pick(rng, PAIRS));
  const mixed = shuffle(rng, places.flatMap(place => [0, 1].map(variant => ({ place, variant }))));
  return { kind: 'sort', topic: [...places].sort().join('-'), emoji: '🧳', prompt: 'Put each pattern with its place.',
    places, cards: mixed.map((c, i) => ({ id: `p${i + 1}`, ...c })),
    tip: 'Look closely: ovals, woven blocks, stars or blue flowers?',
    note: places.map(p => `${placeOf(p).name}: ${placeOf(p).art}.`).join(' ') };
}

function whichCloth(rng: Rng): Made {
  const options = shuffle(rng, PLACES.map(p => p.id)).slice(0, 3);
  const place = pick(rng, options);
  const variant = pick(rng, [0, 1]);
  return { kind: 'which', topic: `${place}-${variant}`, emoji: '🧳', prompt: `Which cloth is from ${placeOf(place).name}?`,
    place, options, variant,
    tip: 'That cloth is from another place. Look at its pattern again.',
    note: placeOf(place).fact };
}

const BLOCKS = ['🔺', '🟦', '🟡', '⭐'];
const UNITS = [[0, 1, 2], [0, 0, 1], [0, 1, 1]];

function repeatPattern(rng: Rng): Made {
  const shapes = shuffle(rng, BLOCKS);
  const form = pick(rng, UNITS);
  const unit = form.map(i => shapes[i]);
  return { kind: 'repeat', topic: unit.join(''), emoji: '🖨️', prompt: 'Print the next block of the pattern.',
    row: [...unit, ...unit], order: unit, tiles: shuffle(rng, [...unit, shapes[3]]),
    tip: 'Find the block that repeats. Say the shapes out loud.',
    note: `The block ${unit.join(' ')} repeats again and again.` };
}

function buildPicture(rng: Rng): Made {
  const p = pick(rng, PICTURES);
  const extra = pick(rng, (Object.keys(SHAPE_LABEL) as ShapeId[]).filter(s => !p.parts.includes(s)));
  const order = p.parts.map(s => SHAPE_LABEL[s]);
  return { kind: 'build', topic: p.id, emoji: p.emoji, prompt: `Which shapes make this ${p.name}? Go from top to bottom.`,
    parts: p.parts, order, tiles: shuffle(rng, [...order, SHAPE_LABEL[extra]]),
    tip: 'Start at the very top. Which shape do you see first?',
    note: `From top to bottom: ${p.parts.map(s => SHAPE_LABEL[s].slice(SHAPE_LABEL[s].indexOf(' ') + 1).toLowerCase()).join(', ')}.` };
}

const MAKERS: Partial<Record<Stage, ((rng: Rng) => Made)[]>> = {
  2: [sortPatterns, whichCloth],
  3: [repeatPattern, buildPicture],
};

const keyOf = (x: Made) => `${x.kind}|${x.topic}`;

function generateQuestions(stage: Stage, count: number, rng: Rng): PatternMakerQuestion[] {
  const makers = MAKERS[stage];
  if (!makers) return [];
  const seen: string[] = [];
  return Array.from({ length: count }, (_, i) => {
    const q = drawFresh(seen, () => pick(rng, makers)(rng), keyOf);
    return { ...q, id: `pm${stage}-${i}` } as PatternMakerQuestion;
  });
}

/** Explore: grade 2 opens a suitcase per place, grade 3 prints a block and takes pictures apart. Own examples. */
export interface Explore2 { intro: string; done: string }
export interface Explore3 { intro: string; stamps: string[]; need: number; pictures: string[]; pictureIntro: string; done: string }
export interface ExploreAll { 2: Explore2; 3: Explore3 }
export const EXPLORE: ExploreAll = {
  2: { intro: 'Tap a place to open its suitcase.', done: '🎉 You visited all four places!' },
  3: { intro: 'Pick 2 or 3 stamps. Then tap the red roller.', stamps: ['circle', 'triangle', 'star', 'square'], need: 2,
    pictures: ['house', 'rocket', 'doll'], pictureIntro: 'Tap a picture to pull its shapes apart.', done: '🎉 Great printing and building!' },
};

const same = (a: string[], b: string[]) => a.length === b.length && a.every((x, i) => x === b[i]);

export const patternMakerPack: ContentPack<PatternMakerQuestion, PatternMakerAnswer> & { explore: typeof EXPLORE } = {
  generateQuestions,
  explore: EXPLORE,
  check(q, answer) {
    if (answer === null) return { correct: false, hint: 'Try it first!' };
    const correct = q.kind === 'sort'
      ? typeof answer === 'object' && !Array.isArray(answer) && q.cards.every(c => answer[c.id] === c.place)
      : q.kind === 'which' ? answer === q.place : Array.isArray(answer) && same(answer, q.order);
    return correct ? { correct: true } : { correct: false, hint: q.tip };
  },
  explain(q, answer) {
    return { why: answer === null ? 'No answer was given yet.' : 'Here is how it works.', how: q.note };
  },
};
