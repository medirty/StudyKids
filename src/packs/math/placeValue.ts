import type { ContentPack, Question, Rng, Stage } from '../../core/types';
import { drawFresh, pick, randInt, shuffle } from '../../core/rng';
import {
  COLS_FOR, COL_NAME, DEFAULT_COLS, DP_FOR, countText, digitsOf, showNumber, unitsOf, valueOf,
  type Col, type PlaceValueAnswer,
} from '../../toys/math/placeValue/columns';
import { bigNumberToWords, numberToWords } from '../../toys/math/placeValue/words';
import { isQuiz } from '../../toys/math/placeValue/shared';

/** Build a number from blocks. Without cols/dp it is the grade 3 question (hundreds, tens, ones). */
/** `tens` (grade 2): show the target using only this many tens. */
export type BuildQuestion = Question & { kind?: 'build'; target: number; cols?: Col[]; dp?: number; tens?: number };
/** The pop-up picture game a grade 1-3 quiz is played in. */
export type PictureGame = 'ducks' | 'queue' | 'kite' | 'post' | 'worth' | 'roll';
/** Pick the right answer from a short list. `tip` is a soft nudge, `note` the explanation. */
export type QuizQuestion = Question & { kind: 'quiz'; target: string; options: string[]; tip: string; note: string; game?: PictureGame; nums?: number[] };
export type PlaceValueQuestion = BuildQuestion | QuizQuestion;
export type PlaceValueResponse = PlaceValueAnswer | string | null;

export { isQuiz };

// ---- numbers are kept in thousandths so decimals stay exact ----
const K = 1000;
const POW = (p: number) => 10 ** p;

/** Shows thousandths as a number: 4500000 -> "4 500", 3470 -> "3.47", -7000 -> "-7". Big numbers get spaces. */
export function fmtD(u: number): string {
  const a = Math.abs(u);
  const whole = Math.floor(a / K);
  const frac = a % K;
  const w = whole >= 10000 ? String(whole).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : String(whole);
  const f = frac ? `.${String(frac).padStart(3, '0').replace(/0+$/, '')}` : '';
  return `${u < 0 ? '-' : ''}${w}${f}`;
}
const fmt = (n: number) => fmtD(n * K);

type Maker = (rng: Rng) => Omit<QuizQuestion, 'id'>;

function quiz(rng: Rng, prompt: string, answer: string, wrong: string[], tip: string, note: string, spoken?: string): Omit<QuizQuestion, 'id'> {
  const others = shuffle(rng, [...new Set(wrong)].filter(w => w !== answer)).slice(0, 3);
  return { kind: 'quiz', prompt, spoken, target: answer, options: shuffle(rng, [answer, ...others]), tip, note };
}

/** Like quiz, but with numbers (in thousandths). Fills up with neighbours if there are fewer than three wrong ones. */
function numQuiz(rng: Rng, prompt: string, ans: number, wrong: number[], tip: string, note: string, spoken?: string) {
  const pool = [...new Set(wrong.filter(w => Number.isInteger(w) && w !== ans))];
  for (const f of [ans + K, ans - K, ans + 10 * K, ans * 10, ans - 10 * K, ans + 100 * K]) {
    if (pool.length >= 3) break;
    if (Number.isInteger(f) && (f >= 0 || ans < 0) && f !== ans && !pool.includes(f)) pool.push(f);
  }
  return quiz(rng, prompt, fmtD(ans), pool.map(fmtD), tip, note, spoken);
}

const PLACE: Record<number, string> = { 3: 'thousands', 2: 'hundreds', 1: 'tens', 0: 'ones', [-1]: 'tenths', [-2]: 'hundredths', [-3]: 'thousandths' };
const ROUND_NAME: Record<number, string> = {
  [-1]: 'tenth', 0: 'whole number', 1: 'ten', 2: 'hundred', 3: 'thousand', 4: 'ten thousand', 5: 'hundred thousand',
};
const ORD_WORDS = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth',
  'eleventh', 'twelfth', 'thirteenth', 'fourteenth', 'fifteenth', 'sixteenth', 'seventeenth', 'eighteenth', 'nineteenth', 'twentieth'];
const ordinal = (n: number) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[n % 10] ?? 'th'}`;

// ---- generic makers ----

/** Whole number or decimal, given as thousandths. */
type ValueGen = (rng: Rng) => number;
const whole = (min: number, max: number): ValueGen => rng => randInt(rng, min, max) * K;
const dec = (min: number, max: number, dp: number): ValueGen => rng => randInt(rng, min, max) * POW(3 - dp);

function distinct(rng: Rng, gen: ValueGen, n: number): number[] {
  const out: number[] = [];
  for (let tries = 0; out.length < n && tries < 300; tries++) { const v = gen(rng); if (!out.includes(v)) out.push(v); }
  return out;
}

function compareMaker(gen: ValueGen, equalChance = 0.15): Maker {
  return rng => {
    const a = gen(rng);
    const b = rng() < equalChance ? a : gen(rng);
    const sign = a < b ? '<' : a > b ? '>' : '=';
    const note = sign === '=' ? `${fmtD(a)} and ${fmtD(b)} are the same size.`
      : `${fmtD(a)} is ${sign === '<' ? 'smaller' : 'bigger'} than ${fmtD(b)}, so we write ${fmtD(a)} ${sign} ${fmtD(b)}.`;
    return quiz(rng, `Which sign makes this true? ${fmtD(a)} ? ${fmtD(b)}`, sign, ['<', '>', '='],
      'Compare the biggest digits first.', note, `Which sign goes between ${fmtD(a)} and ${fmtD(b)}?`);
  };
}

function orderMaker(gen: ValueGen, count: number): Maker {
  return rng => {
    const nums = distinct(rng, gen, count);
    const smallest = rng() < 0.5;
    const ans = smallest ? Math.min(...nums) : Math.max(...nums);
    return quiz(rng, `Which is the ${smallest ? 'smallest' : 'biggest'}: ${nums.map(fmtD).join(', ')}?`, fmtD(ans), nums.map(fmtD),
      smallest ? 'Find the number that is the least.' : 'Find the number that is the most.',
      `${fmtD(ans)} is the ${smallest ? 'smallest' : 'biggest'}. In order, small to big: ${[...nums].sort((x, y) => x - y).map(fmtD).join(', ')}.`);
  };
}

/** Value of one digit. Digits never repeat, so "the 4" means one place only. */
function digitValueMaker(wholeDigits: number, dp: number): Maker {
  return rng => {
    const digs = shuffle(rng, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, wholeDigits + dp);
    if (digs[0] === 0) [digs[0], digs[digs.length - 1]] = [digs[digs.length - 1], digs[0]];
    const powers = digs.map((_, i) => wholeDigits - 1 - i);
    const nonzero = digs.map((d, i) => (d ? i : -1)).filter(i => i >= 0);
    const i = pick(rng, nonzero);
    const d = digs[i], p = powers[i];
    const shown = digs.reduce((s, x, j) => s + x * POW(powers[j] + 3), 0);
    const val = (pw: number) => Math.round(d * POW(pw + 3));
    const others = digs.map((x, j) => Math.round(x * POW(powers[j] + 3))).filter((_, j) => j !== i);
    const wrong = [val(p + 1), val(p - 1), val(p + 2), d * K, shown, ...others].filter(w => w <= shown);
    return numQuiz(rng, `In ${fmtD(shown)}, what is the value of the ${d}?`, val(p), wrong, 'Look at which column the digit sits in.',
      `The ${d} is in the ${PLACE[p]} place, so it is worth ${fmtD(val(p))}.`);
  };
}

/** "34 x 10", "4 500 / 100". The value must divide exactly into thousandths. */
function shiftMaker(gen: ValueGen, factors: number[], allowDivide: boolean): Maker {
  return rng => {
    for (let tries = 0; tries < 200; tries++) {
      const v = gen(rng);
      const f = pick(rng, factors);
      const divide = allowDivide && rng() < 0.5;
      if (divide && v % f !== 0) continue;
      const ans = divide ? v / f : v * f;
      const n = Math.log10(f);
      const wrong = divide ? [v * f, v / (f * 10), v / (f / 10), v + f * K] : [v / f, v * f * 10, v * (f / 10), v + f * K];
      const sym = divide ? '÷' : '×';
      return numQuiz(rng, `What is ${fmtD(v)} ${sym} ${f}?`, ans, wrong,
        'Each digit slides along the places. Which way?',
        `${fmtD(v)} ${sym} ${f} = ${fmtD(ans)}. Each digit moves ${n} place${n > 1 ? 's' : ''} to the ${divide ? 'right' : 'left'}.`,
        `What is ${fmtD(v)} ${divide ? 'divided by' : 'times'} ${f}?`);
    }
    throw new Error('shiftMaker: no exact value found');
  };
}

/** "300 + 40 + 6 = ?", digits chosen so at least one place is empty. */
function composeMaker(wholeDigits: number, dp: number): Maker {
  return rng => {
    const n = wholeDigits + dp;
    let digs: number[];
    do { digs = Array.from({ length: n }, () => randInt(rng, 0, 9)); } while (digs[0] === 0 || digs.filter(Boolean).length < 2 || digs.every(Boolean) && rng() < 0.7);
    const powers = digs.map((_, i) => wholeDigits - 1 - i);
    const total = digs.reduce((s, d, i) => s + d * POW(powers[i] + 3), 0);
    const parts = digs.map((d, i) => d * POW(powers[i] + 3)).filter(Boolean).map(fmtD).join(' + ');
    const swapped = digs.slice();
    const at = swapped.findIndex((d, i) => i + 1 < n && d !== swapped[i + 1]);
    if (at >= 0) [swapped[at], swapped[at + 1]] = [swapped[at + 1], swapped[at]];
    const swapU = swapped.reduce((s, d, i) => s + d * POW(powers[i] + 3), 0);
    return numQuiz(rng, `${parts} = ?`, total, [total * 10, total / 10, swapU], 'Write each part in its own column. Empty columns need a zero.',
      `${parts} = ${fmtD(total)}.`);
  };
}

/** "How many hundreds are in 5 400?" */
function countMaker(power: number, kMin: number, kMax: number): Maker {
  return rng => {
    const k = randInt(rng, kMin, kMax);
    const v = k * POW(power + 3);
    return numQuiz(rng, `How many ${PLACE[power]} are in ${fmtD(v)}?`, k * K, [k * 10 * K, Math.floor(k / 10) * K, (k + 1) * K, (k - 1) * K],
      `Think about what one ${PLACE[power].replace(/s$/, '')} is worth.`,
      `${fmtD(v)} is ${k} ${PLACE[power]}, because ${k} × ${fmtD(POW(power + 3))} = ${fmtD(v)}.`);
  };
}

/** Round to the nearest 10^power. Halfway rounds up. */
function roundMaker(gen: ValueGen, powers: number[]): Maker {
  return rng => {
    const p = pick(rng, powers);
    const unitU = POW(p + 3);
    const v = gen(rng);
    const lo = Math.floor(v / unitU) * unitU;
    const hi = lo + unitU;
    const ans = v - lo >= unitU / 2 ? hi : lo;
    const note = v === lo ? `${fmtD(v)} is already a round number here.`
      : `${fmtD(v)} is between ${fmtD(lo)} and ${fmtD(hi)}. ${v - lo === unitU / 2 ? `It is halfway, and halfway rounds up to ${fmtD(ans)}.` : `It is closer to ${fmtD(ans)}.`}`;
    return numQuiz(rng, `Round ${fmtD(v)} to the nearest ${ROUND_NAME[p]}.`, ans, [ans === hi ? lo : hi, lo - unitU, hi + unitU, v],
      'Which two round numbers is it between? Which is it closer to?', note);
  };
}

const numberNames = (gen: ValueGen, words: (n: number) => string, max: number): Maker[] => [
  rng => {
    const n = gen(rng) / K;
    const alts = permutations(n);
    return quiz(rng, `Which number is "${words(n)}"?`, fmt(n), [...alts, n + 10, n - 10, n + 100].filter(x => x >= 0 && x <= max).map(fmt),
      'Say each part: thousands, hundreds, tens, ones.', `"${words(n)}" is written ${fmt(n)}.`);
  },
  rng => {
    const n = gen(rng) / K;
    const alts = [...permutations(n), n + 10, n - 10, n + 100].filter(x => x > 0 && x <= max && x !== n);
    return quiz(rng, `How do we say ${fmt(n)}?`, words(n), alts.map(words), 'Read the digits from the left.', `${fmt(n)} is "${words(n)}".`,
      `How do we say ${n}?`);
  },
];
/** Same digits in another order (no leading zero). */
function permutations(n: number): number[] {
  const s = String(n);
  const out = new Set<number>();
  for (let i = 0; i + 1 < s.length; i++) {
    const a = [...s]; [a[i], a[i + 1]] = [a[i + 1], a[i]];
    if (a[0] !== '0') out.add(Number(a.join('')));
  }
  if (s.length > 2) { const a = [...s]; [a[0], a[a.length - 1]] = [a[a.length - 1], a[0]]; if (a[0] !== '0') out.add(Number(a.join(''))); }
  out.delete(n);
  return [...out];
}

// ---- grades 1-3: the picture games ----

const sorted = (nums: number[]) => [...nums].sort((a, b) => a - b);

const ducks: Maker = rng => {
  const nums = shuffle(rng, Array.from({ length: 21 }, (_, i) => i)).slice(0, 3);
  const [a, b, c] = sorted(nums);
  const answer = [a, b, c].join(', ');
  return { ...quiz(rng, `Tap the ducks, smallest first: ${nums.join(', ')}.`, answer, [[c, b, a], [b, a, c], [a, c, b]].map(x => x.join(', ')),
    'Which number is the smallest? Start there.', `Smallest to biggest: ${answer}.`, 'Tap the ducks, smallest number first.'), game: 'ducks', nums };
};

const queue: Maker = rng => {
  const i = randInt(rng, 0, 4);
  return { ...quiz(rng, `Tap the ${ORD_WORDS[i]} friend from the flag.`, ordinal(i + 1), [0, 1, 2, 3, 4].map(k => ordinal(k + 1)),
    'Start at the flag and count.', `The ${ORD_WORDS[i]} friend is ${ordinal(i + 1)} from the flag.`), game: 'queue' };
};

const kite = (min: number, max: number, place: string): Maker => rng => {
  const a = randInt(rng, min, max);
  const b = rng() < 0.15 ? a : randInt(rng, min, max);
  const sign = a < b ? '<' : a > b ? '>' : '=';
  return { ...quiz(rng, `Which sign goes between ${a} and ${b}?`, sign, ['<', '>', '='], `Look at the ${place} first.`,
    sign === '=' ? `${a} and ${b} are the same size.` : `${a} is ${sign === '<' ? 'smaller' : 'bigger'} than ${b}, so we write ${a} ${sign} ${b}.`), game: 'kite', nums: [a, b] };
};

const post: Maker = rng => {
  let n: number;
  do { n = randInt(rng, 11, 89); } while (n % 10 === 0);
  const low = Math.floor(n / 10) * 10, near = Math.floor(n / 10 + 0.5) * 10;
  const houses = sorted([low, low + 10, low >= 20 ? low - 10 : low + 20]);
  return { ...quiz(rng, `Post letter ${n} to the nearest ten.`, String(near), houses.map(String), 'Which house is closest?',
    `${n} is between ${low} and ${low + 10}. It rounds to ${near}.`), game: 'post', nums: [n, ...houses] };
};

const worth: Maker = rng => {
  const d = shuffle(rng, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3);
  const i = randInt(rng, 0, 2), place = [100, 10, 1][i];
  return { ...quiz(rng, `In ${d.join('')}, tap the digit worth ${d[i] * place}.`, String(d[i]), d.map(String), 'Look at its column.',
    `The ${d[i]} is in the ${PLACE[2 - i]} place, so it is worth ${d[i] * place}.`), game: 'worth', nums: d };
};

const roll: Maker = rng => {
  let n: number; // not too near the top of the hill, so the nearer side can be seen
  do { n = randInt(rng, 101, 899); } while ((n % 100 > 40 && n % 100 < 60) || n % 100 === 0);
  const lo = Math.floor(n / 100) * 100, near = Math.round(n / 100) * 100;
  return { ...quiz(rng, `Round ${n} to the nearest hundred.`, String(near), [String(lo), String(lo + 100)], 'Which side is shorter to roll?',
    `${n} is between ${lo} and ${lo + 100}. It is closer to ${near}.`), game: 'roll', nums: [n] };
};

// ---- stage makers ----

const STAGE_1: Maker[] = [ducks, queue];
const STAGE_2: Maker[] = [kite(10, 99, 'tens'), post];
const STAGE_3: Maker[] = [worth, roll, kite(100, 999, 'hundreds')];

const negatives = (rng: Rng): Omit<QuizQuestion, 'id'> => {
  const n = randInt(rng, 1, 20);
  return rng() < 0.5
    ? quiz(rng, `Which number is "minus ${numberToWords(n)}"?`, fmt(-n), [fmt(n), fmt(-n * 10), fmt(n + 10)], 'Minus means below zero.', `"Minus ${numberToWords(n)}" is written -${n}.`)
    : quiz(rng, `It is ${n} degrees below zero. Which number shows this?`, fmt(-n), [fmt(n), fmt(-n - 1), fmt(-n * 10)], 'Below zero is a negative number.', `${n} below zero is -${n}.`);
};

const STAGE_4: Maker[] = [
  ...numberNames(whole(1001, 9999), bigNumberToWords, 9999),
  negatives,
  digitValueMaker(4, 0), digitValueMaker(5, 0),
  shiftMaker(whole(2, 999), [10, 100], false),
  shiftMaker(rng => randInt(rng, 2, 99) * 100 * K, [10, 100], true),
  composeMaker(4, 0),
  countMaker(2, 11, 99), countMaker(1, 101, 999),
  compareMaker(whole(-20, 20), 0.1),
  compareMaker(whole(1000, 9999)),
  orderMaker(whole(-20, 20), 4),
  roundMaker(whole(1001, 99999), [1, 2, 3, 4]),
  roundMaker(whole(10001, 99999), [4]),
  roundMaker(whole(100001, 999999), [5]),
];

const STAGE_5: Maker[] = [
  digitValueMaker(1, 2), digitValueMaker(2, 2),
  shiftMaker(whole(2, 999), [10, 100, 1000], false),
  shiftMaker(rng => randInt(rng, 2, 99) * 1000 * K, [10, 100, 1000], true),
  shiftMaker(dec(11, 99, 1), [10, 100], false),
  shiftMaker(dec(101, 999, 2), [10, 100], false),
  shiftMaker(dec(11, 99, 1), [10, 100], true),
  composeMaker(1, 2), composeMaker(1, 2),
  countMaker(-1, 11, 99),
  countMaker(-2, 101, 999),
  compareMaker(dec(11, 99, 1)), compareMaker(dec(101, 999, 2)),
  roundMaker(dec(11, 99, 1), [0]), roundMaker(dec(101, 999, 2), [0]),
];

const STAGE_6: Maker[] = [
  digitValueMaker(1, 3), digitValueMaker(2, 3),
  shiftMaker(dec(11, 99, 1), [10, 100, 1000], false),
  shiftMaker(dec(101, 999, 2), [10, 100, 1000], false),
  shiftMaker(dec(1001, 9999, 3), [10, 100], false),
  shiftMaker(dec(11, 999, 1), [10, 100, 1000], true),
  shiftMaker(dec(1001, 9999, 3), [10, 100], true),
  composeMaker(1, 3), composeMaker(1, 3),
  countMaker(-3, 101, 999), countMaker(-2, 101, 999),
  compareMaker(dec(1001, 9999, 3)),
  roundMaker(dec(101, 999, 2), [-1, 0]), roundMaker(dec(101, 999, 2), [-1, 0]),
];

const QUIZ: Record<Stage, Maker[]> = { 1: STAGE_1, 2: STAGE_2, 3: STAGE_3, 4: STAGE_4, 5: STAGE_5, 6: STAGE_6 };
const BUILD_RANGE: Record<Stage, [number, number, number]> = { // min, max, divisor (to make decimals)
  1: [11, 19, 1], 2: [10, 99, 1], 3: [100, 999, 1], 4: [1000, 9999, 1], 5: [101, 999, 100], 6: [1001, 9999, 1000],
};

const tensWord = (n: number) => `${n} ${n === 1 ? 'ten' : 'tens'}`;

function buildQuestion(stage: Stage, rng: Rng): Omit<BuildQuestion, 'id'> {
  if (stage === 2) { // same number, fewer tens
    const t = randInt(rng, 3, 7), o = randInt(rng, 1, 9), tens = t - randInt(rng, 1, 2), target = t * 10 + o;
    return { kind: 'build', prompt: `Show ${target} using only ${tensWord(tens)}.`, target, tens, cols: COLS_FOR[stage], dp: 0 };
  }
  const [min, max, div] = BUILD_RANGE[stage];
  const dp = DP_FOR[stage];
  const target = randInt(rng, min, max) / div;
  if (stage === 1) return { kind: 'build', prompt: `Slide the gate to make ${numberToWords(target)}.`, target, cols: COLS_FOR[stage], dp };
  if (stage === 3) return { prompt: `Make ${numberToWords(target)}.`, target };
  return { kind: 'build', prompt: `Make ${showNumber(target, dp)}`, target, cols: COLS_FOR[stage], dp };
}

function generateQuestions(stage: Stage, count: number, rng: Rng): PlaceValueQuestion[] {
  const out: PlaceValueQuestion[] = [];
  const seen: string[] = [];
  for (let i = 0; i < count; i++) {
    const q = drawFresh(seen, () => i % 4 === 0 ? buildQuestion(stage, rng) : pick(rng, QUIZ[stage])(rng), x => x.prompt);
    out.push({ ...q, id: `q${i + 1}` } as PlaceValueQuestion);
  }
  return out;
}

const buildOf = (q: BuildQuestion) => ({ cols: q.cols ?? DEFAULT_COLS, dp: q.dp ?? 0 });


export const placeValuePack: ContentPack<PlaceValueQuestion, PlaceValueResponse> = {
  generateQuestions,
  check(q, answer) {
    if (isQuiz(q)) {
      if (answer === null || typeof answer !== 'string') return { correct: false, hint: 'Tap an answer first!' };
      return answer === q.target ? { correct: true } : { correct: false, hint: q.tip };
    }
    const a = (answer ?? {}) as PlaceValueAnswer;
    const { cols, dp } = buildOf(q);
    if (q.tens !== undefined) {
      if ((a.t ?? 0) === q.tens && unitsOf(a, cols, dp) === q.target) return { correct: true };
      return { correct: false, hint: (a.t ?? 0) > q.tens ? 'Break another ten.' : 'Check your tens. Tie ten ones again.' };
    }
    if (unitsOf(a, cols, dp) === Math.round(q.target * 10 ** dp)) return { correct: true };
    const want = digitsOf(q.target, cols, dp);
    const wrong: Col = cols.find(c => (a[c] ?? 0) !== want[c]) ?? cols[cols.length - 1];
    return { correct: false, hint: `Check your ${COL_NAME[wrong]}.` };
  },
  explain(q, answer) {
    if (isQuiz(q)) return { why: typeof answer === 'string' ? `You picked ${answer}.` : 'No answer was picked yet.', how: q.note };
    const { cols, dp } = buildOf(q);
    if (q.tens !== undefined) {
      return {
        why: `You made ${showNumber(valueOf((answer ?? {}) as PlaceValueAnswer, cols, dp), dp)} with ${tensWord((answer as PlaceValueAnswer | null)?.t ?? 0)}.`,
        how: `${q.target} = ${tensWord(q.tens)} and ${q.target - q.tens * 10} ones.`,
      };
    }
    const d = digitsOf(q.target, cols, dp);
    const parts = cols.map(c => countText(c, d[c] ?? 0));
    const text = parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}` : parts[0];
    return {
      why: `You made ${showNumber(valueOf((answer ?? {}) as PlaceValueAnswer, cols, dp), dp)}.`,
      how: `${showNumber(q.target, dp)} = ${text}.`,
    };
  },
};
