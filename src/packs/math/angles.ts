import type { ContentPack, Question, Rng, Stage } from '../../core/types';
import { drawFresh, pick, shuffle } from '../../core/rng';
import { DIRS, MOUTH_WORDS, THINGS, mouthOf, type Mouth } from '../../toys/math/angles/shared';

export type AngleKind = 'turnSize' | 'turnWay' | 'turnPoint' | 'makeTurn' | 'compare' | 'openMouth' | 'corners';
/**
 * What the scene shows. Degrees of a turn count clockwise from "up" (0 = up, 90 = right).
 * turn: a turtle that starts at `start` and turns by `delta` (negative = anticlockwise).
 * point: a turtle looking at `start` (a multiple of 90) among four things.
 * make: a turtle the child turns one quarter at a time.
 * mouth: a crocodile whose mouth is `deg` open, tilted by `rot`. open: a mouth the child opens.
 * corners: the things, in the order they are laid out.
 */
export type AngleView =
  | { type: 'turn'; start: number; delta: number }
  | { type: 'point'; start: number; delta: number }
  | { type: 'make' }
  | { type: 'mouth'; deg: number; rot: number }
  | { type: 'open'; want: Mouth; start: number }
  | { type: 'corners'; order: number[] };
export type AngleQuestion = Question & { kind: AngleKind; target: string; options: string[]; tip: string; note: string; view: AngleView };

type Maker = (rng: Rng) => Omit<AngleQuestion, 'id'>;

export { DIRS };
/** The way the turtle looks after a turn (start and delta are multiples of 90). */
export const pointsAfter = (start: number, delta: number): string => DIRS[(((start + delta) % 360) + 360) % 360 / 90];

/** The things around the pond, in the same order as DIRS. */
export const PLACES = ['apple', 'car', 'fish', 'leaf'];
const SIZE_NAME: Record<number, string> = { 90: 'quarter turn', 180: 'half turn', 360: 'whole turn' };
const SIZES = ['quarter turn', 'half turn', 'whole turn'];
const WAYS = ['clockwise', 'anticlockwise'];
const sign = (rng: Rng) => (rng() < 0.5 ? 1 : -1);
const startAngle = (rng: Rng) => pick(rng, [0, 90, 180, 270]);

// 2Gg.11: how big was the turn?
const turnSize: Maker = rng => {
  const size = pick(rng, [90, 180, 360]);
  return { kind: 'turnSize', view: { type: 'turn', start: startAngle(rng), delta: size * sign(rng) },
    prompt: 'How big was the turn? Tap the turtle to watch again.', target: SIZE_NAME[size], options: SIZES,
    tip: 'Watch again. How far round did the turtle go?',
    note: size === 90 ? 'It went a quarter of the way round. That is a quarter turn.' : size === 180 ? 'It went halfway round. That is a half turn.' : 'It went all the way round and came back. That is a whole turn.' };
};

// 2Gg.11: clockwise or anticlockwise.
const turnWay: Maker = rng => {
  const dir = sign(rng);
  return { kind: 'turnWay', view: { type: 'turn', start: startAngle(rng), delta: 90 * dir },
    prompt: 'Which way did the turtle turn?', target: dir === 1 ? 'clockwise' : 'anticlockwise', options: WAYS,
    tip: 'Watch again. Clockwise goes the same way as clock hands.',
    note: dir === 1 ? 'It went the same way as clock hands. That is clockwise.' : 'It went the opposite way to clock hands. That is anticlockwise.' };
};

// 2Gg.11: what does the turtle look at after the turn?
const turnPoint: Maker = rng => {
  const start = startAngle(rng), delta = pick(rng, [90, 180]) * sign(rng);
  const target = PLACES[DIRS.indexOf(pointsAfter(start, delta) as (typeof DIRS)[number])];
  const size = Math.abs(delta) === 90 ? 'quarter' : 'half';
  const way = delta > 0 ? 'clockwise' : 'anticlockwise';
  return { kind: 'turnPoint', view: { type: 'point', start, delta },
    prompt: `The turtle makes a ${size} turn ${way}. What will it look at?`, target, options: PLACES,
    tip: 'Turn one quarter at a time. Which way is it going?',
    note: `A ${size} turn ${way} ends at the ${target}.` };
};

// 2Gg.11: quarter turns in a half and a whole turn.
const makeTurn: Maker = rng => {
  const [name, quarters] = pick(rng, [['HALF', 2], ['WHOLE', 4]] as const);
  return { kind: 'makeTurn', view: { type: 'make' },
    prompt: `Each tap is a quarter turn. Make a ${name} turn.`, target: String(quarters), options: ['1', '2', '3', '4'],
    tip: 'A tap is one quarter turn. Count your taps as the turtle goes round.',
    note: `${quarters} quarter turns make a ${name.toLowerCase()} turn.` };
};

// 3Gg.10: compare an angle with a right angle.
const compare: Maker = rng => {
  const want = pick(rng, ['smaller', 'right', 'bigger'] as const);
  const deg = want === 'smaller' ? pick(rng, [30, 45, 60]) : want === 'right' ? 90 : pick(rng, [120, 135, 150]);
  return { kind: 'compare', view: { type: 'mouth', deg, rot: pick(rng, [0, 15, 30]) },
    prompt: 'Is the mouth smaller, a right angle, or bigger?', target: want, options: ['smaller', 'right', 'bigger'],
    tip: 'Tap the yellow square corner and compare.',
    note: `The mouth is ${MOUTH_WORDS[mouthOf(deg)]}.` };
};

// 3Gg.10: make an angle that is smaller than, the same as, or bigger than a right angle.
const openMouth: Maker = rng => {
  const want = pick(rng, ['smaller', 'right', 'bigger'] as const);
  // The mouth starts in a place that is not yet right.
  const start = want === 'smaller' ? 120 : want === 'right' ? 45 : 60;
  const target = String(want === 'smaller' ? 45 : want === 'right' ? 90 : 135);
  return { kind: 'openMouth', view: { type: 'open', want, start },
    prompt: `Open the mouth: ${want === 'right' ? 'exactly a right angle' : MOUTH_WORDS[want]}.`, target, options: [target, String(start)],
    tip: 'Think of a square corner. Open or close a bit more.',
    note: `A mouth that is ${MOUTH_WORDS[want]} fits the task.` };
};

// 3Gg.10: right angles in things you know.
const RIGHT_THINGS = THINGS.filter(t => t.square).map(t => t.name).join(', ');
const corners: Maker = rng => ({
  kind: 'corners', view: { type: 'corners', order: shuffle(rng, THINGS.map((_, i) => i)) },
  prompt: 'Tap every thing with a right angle.', target: RIGHT_THINGS, options: [RIGHT_THINGS, THINGS[3].name],
  tip: 'Look for square corners, like the corner of paper.',
  note: 'The book, window and door have square corners. A square corner is a right angle.',
});

const MAKERS: Partial<Record<Stage, Maker[]>> = {
  2: [turnSize, turnSize, turnWay, turnWay, turnPoint, turnPoint, makeTurn],
  3: [compare, compare, openMouth, openMouth, corners],
};

const keyOf = (q: Omit<AngleQuestion, 'id'>) => `${q.prompt}|${JSON.stringify(q.view)}|${q.target}`;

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

/** True when the answer does what the question asks. Any mouth of the asked kind is right. */
export const isRight = (q: AngleQuestion, answer: string): boolean =>
  q.view.type === 'open' ? mouthOf(Number(answer)) === q.view.want : answer === q.target;

export const anglesPack: ContentPack<AngleQuestion, string | null> = {
  generateQuestions,
  check(q, answer) {
    if (answer === null) return { correct: false, hint: 'Tap an answer first!' };
    return isRight(q, answer) ? { correct: true } : { correct: false, hint: q.tip };
  },
  explain(q, answer) {
    const picked = answer === null ? 'No answer was picked yet.'
      : q.view.type === 'open' ? `Your mouth was ${MOUTH_WORDS[mouthOf(Number(answer))]}.` : `You picked ${answer}.`;
    return { why: picked, how: q.note };
  },
};
