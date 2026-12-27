import type { ContentPack, Question, Rng, Stage } from '../../core/types';
import { drawFresh, pick, shuffle } from '../../core/rng';

export type ColorKind = 'mix' | 'recipe' | 'darkest' | 'lightest' | 'addWhite' | 'addBlack';
export interface ColorOption { id: string; label: string; emoji?: string }
export interface Swatch { id: string; hex: string; label: string }
/**
 * Grade 1 mixes paint: pick the colour two colours make, or tap the pots that make a colour.
 * Grade 2 reads tones: line four tones up from dark or from light, or pick the tone you get after adding white or black.
 */
type ColorBase = Question & { kind: ColorKind; topic: string; emoji: string; tip: string; note: string };
export type ColorQuestion = ColorBase & (
  // given: the paints already on the table (two: name the result; one or none: tap the pots). result: the mixed colour.
  | { kind: 'mix' | 'recipe'; sum: string; options: ColorOption[]; target: string; given: string[]; result: string }
  | { kind: 'darkest' | 'lightest' | 'addWhite' | 'addBlack'; hue: string; base?: Swatch; swatches: Swatch[]; target: string }
);
/** A colour id (grade 1), a tone id, or the tone ids in the order tapped, joined by commas (grade 2). */
export type ColorAnswer = string | null;

type Made = ColorQuestion extends infer U ? (U extends unknown ? Omit<U, 'id'> : never) : never;

export interface Paint { id: string; name: string; emoji: string; hex: string }
export const PAINTS: Record<string, Paint> = {
  red: { id: 'red', name: 'Red', emoji: '🔴', hex: '#EF4444' },
  yellow: { id: 'yellow', name: 'Yellow', emoji: '🟡', hex: '#FACC15' },
  blue: { id: 'blue', name: 'Blue', emoji: '🔵', hex: '#3B82F6' },
  orange: { id: 'orange', name: 'Orange', emoji: '🟠', hex: '#FB923C' },
  green: { id: 'green', name: 'Green', emoji: '🟢', hex: '#22C55E' },
  purple: { id: 'purple', name: 'Purple', emoji: '🟣', hex: '#A855F7' },
  brown: { id: 'brown', name: 'Brown', emoji: '🟤', hex: '#92400E' },
};
const opt = (p: Paint): ColorOption => ({ id: p.id, label: p.name, emoji: p.emoji });

/** Challenge recipes (a + b = result). Explore teaches the first three. */
const RECIPES: { a: string; b: string; result: string }[] = [
  { a: 'red', b: 'yellow', result: 'orange' },
  { a: 'blue', b: 'yellow', result: 'green' },
  { a: 'red', b: 'blue', result: 'purple' },
  { a: 'red', b: 'green', result: 'brown' },
];
const pair = (r: { a: string; b: string }) => `${PAINTS[r.a].emoji} + ${PAINTS[r.b].emoji}`;

function mixMaker(rng: Rng): Made {
  const r = pick(rng, RECIPES);
  const res = PAINTS[r.result];
  const pool = Object.values(PAINTS).filter(p => p.id !== r.result && p.id !== r.a && p.id !== r.b);
  return { kind: 'mix', topic: r.result, emoji: '🎨', prompt: 'What colour will these two paints make?', given: [r.a, r.b], result: r.result,
    sum: `${PAINTS[r.a].emoji} + ${PAINTS[r.b].emoji} = ❓`,
    options: shuffle(rng, [res, ...shuffle(rng, pool).slice(0, 2)]).map(opt), target: r.result,
    tip: 'Think of two paint pots mixing together. What new colour appears?',
    note: `${PAINTS[r.a].name} and ${PAINTS[r.b].name} make ${res.name}.` };
}

function recipeMaker(rng: Rng): Made {
  const r = pick(rng, RECIPES);
  const others = shuffle(rng, RECIPES.filter(x => x.result !== r.result)).slice(0, 2);
  const all = shuffle(rng, [r, ...others]);
  return { kind: 'recipe', topic: r.result, emoji: '🧪', prompt: 'Tap two paint pots to make this colour.', given: [], result: r.result,
    sum: `❓ + ❓ = ${PAINTS[r.result].emoji}`,
    options: all.map(x => ({ id: x.result, label: pair(x) })), target: r.result,
    tip: 'Think of two paints that make the colour on the card.',
    note: `${PAINTS[r.a].name} and ${PAINTS[r.b].name} make ${PAINTS[r.result].name}.` };
}

/** Same recipes the other way round: one colour and the result are shown, find the missing colour. */
function missingMaker(rng: Rng): Made {
  const r = pick(rng, RECIPES);
  const [known, missing] = shuffle(rng, [r.a, r.b]);
  const pool = Object.values(PAINTS).filter(p => p.id !== r.result && p.id !== r.a && p.id !== r.b);
  return { kind: 'mix', topic: `${r.result}-${known}`, emoji: '🧩', prompt: 'One paint is in the bowl. Tap the other colour.', given: [known], result: r.result,
    sum: `${PAINTS[known].emoji} + ❓ = ${PAINTS[r.result].emoji}`,
    options: shuffle(rng, [PAINTS[missing], ...shuffle(rng, pool).slice(0, 2)]).map(opt), target: missing,
    tip: 'Which paint pot do you add to get the colour at the end?',
    note: `${PAINTS[known].name} and ${PAINTS[missing].name} make ${PAINTS[r.result].name}.` };
}

/** Five tones per hue, 0 = lightest, 4 = darkest. */
export interface Hue { id: string; name: string; tones: string[] }
export const HUES: Hue[] = [
  { id: 'red', name: 'red', tones: ['#FECACA', '#F87171', '#DC2626', '#991B1B', '#450A0A'] },
  { id: 'blue', name: 'blue', tones: ['#BFDBFE', '#60A5FA', '#2563EB', '#1E3A8A', '#0B1535'] },
  { id: 'green', name: 'green', tones: ['#BBF7D0', '#4ADE80', '#16A34A', '#166534', '#052E16'] },
  { id: 'purple', name: 'purple', tones: ['#E9D5FF', '#C084FC', '#9333EA', '#6B21A8', '#2E1065'] },
];
const BASE_TONE = 2;
const swatch = (h: Hue, tone: number): Swatch => ({ id: String(tone), hex: h.tones[tone], label: `${h.name} swatch` });

function lineUp(kind: 'darkest' | 'lightest'): (rng: Rng) => Made {
  return rng => {
    const h = pick(rng, HUES);
    const tones = shuffle(rng, [0, 1, 2, 3, 4]).slice(0, 4);
    const dark = kind === 'darkest';
    const order = [...tones].sort((a, b) => (dark ? b - a : a - b));
    return { kind, topic: `${kind}|${h.id}`, emoji: dark ? '🌑' : '🌕',
      prompt: `Tap the ${h.name} fish in order, from ${dark ? 'darkest to lightest' : 'lightest to darkest'}.`,
      hue: h.id, swatches: tones.map(t => swatch(h, t)), target: order.join(','),
      tip: 'A light tone looks pale, like a cloud. A dark tone looks deep, like night.',
      note: `These ${h.name} tones go from ${dark ? 'dark to light' : 'light to dark'}.` };
  };
}

function addMaker(kind: 'addWhite' | 'addBlack'): (rng: Rng) => Made {
  return rng => {
    const h = pick(rng, HUES);
    const white = kind === 'addWhite';
    const right = white ? pick(rng, [0, 1]) : pick(rng, [3, 4]);
    const wrongs = white ? [3, 4] : [0, 1];
    return { kind, topic: `${kind}|${h.id}`, emoji: white ? '⚪' : '⚫',
      prompt: `Add ${white ? 'white' : 'black'} to this ${h.name} fish. Which fish will it look like?`,
      hue: h.id, base: swatch(h, BASE_TONE), swatches: shuffle(rng, [right, ...wrongs]).map(t => swatch(h, t)), target: String(right),
      tip: white ? 'White makes a colour lighter and paler.' : 'Black makes a colour darker and deeper.',
      note: `${white ? 'White' : 'Black'} makes ${h.name} ${white ? 'lighter' : 'darker'}.` };
  };
}

const MAKERS: Partial<Record<Stage, ((rng: Rng) => Made)[]>> = {
  1: [mixMaker, recipeMaker, missingMaker],
  2: [lineUp('darkest'), lineUp('lightest'), addMaker('addWhite'), addMaker('addBlack')],
};

const keyOf = (x: Made) => `${x.kind}|${x.topic}|${x.target}`;

function generateQuestions(stage: Stage, count: number, rng: Rng): ColorQuestion[] {
  const makers = MAKERS[stage];
  if (!makers) return [];
  const seen: string[] = [];
  return Array.from({ length: count }, (_, i) => {
    const q = drawFresh(seen, () => pick(rng, makers)(rng), keyOf);
    return { ...q, id: `cl${stage}-${i}` } as ColorQuestion;
  });
}

/** Explore: grade 1 mixes pots in a bowl, grade 2 adds white or black to a tone. Own examples, not the Challenge bank. */
export interface Explore1 { title: string; intro: string; pots: Paint[]; mixes: Record<string, Paint>; again: string; done: string }
export interface Explore2 { title: string; intro: string; hues: Hue[]; lighter: string; darker: string; middle: string; done: string }
export interface ExploreAll { 1: Explore1; 2: Explore2 }
export const EXPLORE: ExploreAll = {
  1: { title: '🎨 Paint pots', intro: 'Tap two paint pots to mix them in the bowl.',
    pots: [PAINTS.red, PAINTS.yellow, PAINTS.blue],
    // Key: the two pot ids sorted A to Z, joined by "+".
    mixes: { 'red+yellow': PAINTS.orange, 'blue+yellow': PAINTS.green, 'blue+red': PAINTS.purple },
    again: 'Pick two different pots.', done: '🎉 You found all the new colours!' },
  2: { title: '🌗 Light and dark', intro: 'Add white or black. Watch the tone change.',
    hues: HUES.slice(0, 3), lighter: 'White makes it lighter.', darker: 'Black makes it darker.',
    middle: 'This is the middle tone.', done: '🎉 You made a light tone and a dark tone!' },
};

export const colorLabPack: ContentPack<ColorQuestion, ColorAnswer> & { explore: typeof EXPLORE } = {
  generateQuestions,
  explore: EXPLORE,
  check(q, answer) {
    if (answer === null) return { correct: false, hint: 'Pick one first!' };
    return answer === q.target ? { correct: true } : { correct: false, hint: q.tip };
  },
  explain(q, answer) {
    return { why: answer === null ? 'No answer was given yet.' : 'Here is how it works.', how: q.note };
  },
};
