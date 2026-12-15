import type { ContentPack, Question, Rng, Stage } from '../../core/types';
import { drawFresh, pick, shuffle } from '../../core/rng';
import { DIRS } from '../../toys/math/angles/shared';

export type AngleKind = 'turnSize' | 'turnWay' | 'turnPoint' | 'turnCount' | 'compare' | 'rightThing';
/**
 * What the picture shows. Degrees count clockwise from "up" (0 = up, 90 = right).
 * turn: an arrow that starts at `start` and turns by `delta` (negative = anticlockwise).
 * angle: two lines meeting at a corner, opening `deg` wide, turned by `rot` so it is not always the same way up.
 */
export type AngleView = { type: 'turn'; start: number; delta: number } | { type: 'angle'; deg: number; rot: number };
export type AngleQuestion = Question & { kind: AngleKind; target: string; options: string[]; tip: string; note: string; view?: AngleView };

type Maker = (rng: Rng) => Omit<AngleQuestion, 'id'>;

export { DIRS };
/** The way an arrow points after a turn (start and delta are multiples of 90). */
export const pointsAfter = (start: number, delta: number): string => DIRS[(((start + delta) % 360) + 360) % 360 / 90];

const SIZE_NAME: Record<number, string> = { 90: 'quarter turn', 180: 'half turn', 360: 'whole turn' };
const SIZES = ['quarter turn', 'half turn', 'whole turn'];
const WAYS = ['clockwise', 'anticlockwise'];
const sign = (rng: Rng) => (rng() < 0.5 ? 1 : -1);
const startAngle = (rng: Rng) => pick(rng, [0, 90, 180, 270]);

// 2Gg.11: how big was the turn?
const turnSize: Maker = rng => {
  const size = pick(rng, [90, 180, 360]);
  const target = SIZE_NAME[size];
  return { kind: 'turnSize', view: { type: 'turn', start: startAngle(rng), delta: size * sign(rng) },
    prompt: 'The arrow turned from the grey arrow to the blue arrow. How big was the turn?', target, options: SIZES,
    tip: 'A quarter turn is one corner of a square. A half turn is two of them. A whole turn goes all the way round.',
    note: size === 90 ? 'It went a quarter of the way round. That is a quarter turn.' : size === 180 ? 'It went halfway round. That is a half turn.' : 'It went all the way round and came back. That is a whole turn.' };
};

// 2Gg.11: clockwise or anticlockwise.
const turnWay: Maker = rng => {
  const dir = sign(rng), size = pick(rng, [90, 180]);
  const target = dir === 1 ? 'clockwise' : 'anticlockwise';
  return { kind: 'turnWay', view: { type: 'turn', start: startAngle(rng), delta: size === 180 ? 180 * dir : 90 * dir },
    prompt: 'Which way did the arrow turn?', target, options: WAYS,
    tip: 'Clockwise goes the same way as the hands of a clock. Anticlockwise goes the other way.',
    note: dir === 1 ? 'It went the same way as clock hands. That is clockwise.' : 'It went the opposite way to clock hands. That is anticlockwise.' };
};

// 2Gg.11: where does the arrow point after the turn?
const turnPoint: Maker = rng => {
  const start = startAngle(rng), delta = pick(rng, [90, 180]) * sign(rng);
  const target = pointsAfter(start, delta);
  const sizeName = Math.abs(delta) === 90 ? 'quarter turn' : 'half turn';
  const way = delta > 0 ? 'clockwise' : 'anticlockwise';
  return { kind: 'turnPoint', view: { type: 'turn', start, delta: 0 },
    prompt: `The arrow points ${pointsAfter(start, 0)}. It makes a ${sizeName} ${way}. Where does it point now?`, target, options: [...DIRS],
    tip: 'Turn one quarter at a time. Clockwise from up goes to right, then down, then left.',
    note: `A ${sizeName} ${way} from ${pointsAfter(start, 0)} ends pointing ${target}.` };
};

// 2Gg.11: quarter turns in a half and a whole turn.
const turnCount: Maker = rng => {
  const q = pick(rng, [
    { prompt: 'How many quarter turns make a half turn?', target: '2', note: 'Two quarter turns make a half turn.' },
    { prompt: 'How many quarter turns make a whole turn?', target: '4', note: 'Four quarter turns make a whole turn.' },
    { prompt: 'How many half turns make a whole turn?', target: '2', note: 'Two half turns make a whole turn.' },
  ]);
  return { kind: 'turnCount', prompt: q.prompt, target: q.target, options: ['1', '2', '3', '4'],
    tip: 'Turn a little at a time and count. A whole turn goes all the way round.', note: q.note };
};

const ANGLE_WORDS = ['smaller than a right angle', 'the same as a right angle', 'bigger than a right angle'];

// 3Gg.10: compare a drawn angle with a right angle.
const compare: Maker = rng => {
  const group = pick(rng, ['small', 'right', 'big']);
  const deg = group === 'small' ? pick(rng, [30, 45, 60, 70]) : group === 'right' ? 90 : pick(rng, [110, 120, 135, 150]);
  const target = ANGLE_WORDS[group === 'small' ? 0 : group === 'right' ? 1 : 2];
  return { kind: 'compare', view: { type: 'angle', deg, rot: pick(rng, [0, 30, 60, 90, 180, 210, 270, 300]) },
    prompt: 'Look at the angle. How does it compare with a right angle?', target, options: ANGLE_WORDS,
    tip: 'A right angle is the corner of a square. Imagine fitting that corner into the angle.',
    note: group === 'small' ? 'It is narrower than the corner of a square. It is smaller than a right angle.' : group === 'right' ? 'It fits the corner of a square exactly. It is a right angle.' : 'It is wider than the corner of a square. It is bigger than a right angle.' };
};

// 3Gg.10: right angles in things you know.
const rightThing: Maker = rng => {
  const yes = pick(rng, ['The corner of a book', 'The corner of a door', 'The corner of a window', 'The corner of a table']);
  const no = shuffle(rng, ['The tip of a pencil', 'The point of a star', 'The edge of a coin', 'The tip of a party hat']).slice(0, 3);
  return { kind: 'rightThing', prompt: 'Which one has a right angle?', target: yes, options: shuffle(rng, [yes, ...no]),
    tip: 'A right angle is a square corner. Think of the corner of a piece of paper.',
    note: `${yes} is a square corner. A square corner is a right angle.` };
};

const MAKERS: Partial<Record<Stage, Maker[]>> = {
  2: [turnSize, turnSize, turnWay, turnWay, turnPoint, turnPoint, turnCount],
  3: [compare, compare, compare, compare, rightThing],
};

const keyOf = (q: Omit<AngleQuestion, 'id'>) => `${q.prompt}|${q.view ? JSON.stringify(q.view) : ''}|${q.target}`;

function generateQuestions(stage: Stage, count: number, rng: Rng): AngleQuestion[] {
  const makers = MAKERS[stage] ?? MAKERS[2]!;
  const seen: string[] = [];
  const out: AngleQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const q = drawFresh(seen, () => pick(rng, makers)(rng), keyOf);
    out.push({ id: `q${i + 1}`, ...q });
  }
  return out;
}

/** Fresh questions for the Explore "Show me" demo (not scored, not seeded). */
export const sampleAngleQuestions = (stage: Stage, count = 4): AngleQuestion[] => generateQuestions(stage, count, Math.random);

export const anglesPack: ContentPack<AngleQuestion, string | null> = {
  generateQuestions,
  check(q, answer) {
    if (answer === null) return { correct: false, hint: 'Tap an answer first!' };
    return answer === q.target ? { correct: true } : { correct: false, hint: q.tip };
  },
  explain(q, answer) {
    return { why: answer === null ? 'No answer was picked yet.' : `You picked ${answer}.`, how: q.note };
  },
};
