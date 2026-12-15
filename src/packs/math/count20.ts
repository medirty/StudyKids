import type { ContentPack, Question, Rng, Stage } from '../../core/types';
import { drawFresh, pick, randInt, shuffle } from '../../core/rng';
import { mixKinds } from '../../core/mix';

/**
 * make: put that many apples on the board. flash: dots show for a moment, pick how many.
 * build (grade 3): set hundreds, tens and ones to make the number. estimate: look at a jar and pick the nearest option (`answer`). Every answer is a number.
 * `cells` are the dot spots of a flash in a 5-column grid.
 */
export type Count20Question = Question & (
  | { kind: 'make'; target: number; words: boolean }
  | { kind: 'flash'; target: number; options: number[]; cells: number[] }
  | { kind: 'estimate'; target: number; options: number[]; answer: number; unit?: number }
  | { kind: 'build'; target: number }
);

const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve',
  'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

/** 0-100 in words: 14 -> "fourteen", 47 -> "forty-seven". */
export function numberWords(n: number): string {
  if (n < 20) return ONES[n];
  if (n === 100) return 'one hundred';
  return TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : '');
}

export function correctCount(q: Count20Question): number {
  return q.kind === 'estimate' ? q.answer : q.target;
}

/** Three options around the nearest one, from a list of evenly spaced values. */
function windowOptions(rng: Rng, values: number[], nearest: number, size: number): number[] {
  const at = values.indexOf(nearest);
  const starts: number[] = [];
  for (let s = 0; s + size <= values.length; s++) if (at >= s && at < s + size) starts.push(s);
  const s = pick(rng, starts);
  return values.slice(s, s + size);
}

function estimateQ(stage: Stage, rng: Rng, id: string, seen: string[]): Count20Question {
  if (stage === 1) {
    const target = drawFresh(seen, () => randInt(rng, 8, 20), t => `e${t}`);
    const nearest = [5, 10, 15, 20].reduce((a, b) => (Math.abs(b - target) < Math.abs(a - target) ? b : a));
    return { id, kind: 'estimate', prompt: 'About how many apples are in the jar?', target, answer: nearest, options: windowOptions(rng, [5, 10, 15, 20], nearest, 3) };
  }
  if (stage === 2) {
    const target = drawFresh(seen, () => { let t; do { t = randInt(rng, 20, 100); } while (t % 10 === 5); return t; }, t => `e${t}`);
    const nearest = Math.round(target / 10) * 10;
    const all = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
    return { id, kind: 'estimate', prompt: 'About how many are in the jar? Each band is 10. Count the bands.', target, answer: nearest, unit: 10, options: windowOptions(rng, all, nearest, 3) };
  }
  const target = drawFresh(seen, () => { let t; do { t = randInt(rng, 120, 980); } while (t % 100 === 50); return t; }, t => `e${t}`);
  const nearest = Math.round(target / 100) * 100;
  return { id, kind: 'estimate', prompt: 'About how many are in the big jar? Each band is one small jar of 100. Count the bands.', target, answer: nearest, unit: 100, options: windowOptions(rng, [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000], nearest, 4) };
}

function flashQ(stage: Stage, rng: Rng, id: string, seen: string[]): Count20Question {
  const target = drawFresh(seen, () => randInt(rng, 1, 10), t => `f${t}`);
  // Grade 1: the familiar ten-frame order. Grade 2: scattered spots in a 5 x 4 grid.
  const cells = stage === 1 ? Array.from({ length: target }, (_, i) => i) : shuffle(rng, Array.from({ length: 20 }, (_, i) => i)).slice(0, target).sort((a, b) => a - b);
  const wrong = shuffle(rng, [target - 2, target - 1, target + 1, target + 2].filter(n => n >= 1 && n <= 10)).slice(0, 2);
  return { id, kind: 'flash', prompt: 'How many dots did you see?', target, cells, options: [target, ...wrong].sort((a, b) => a - b) };
}

function makeQ(stage: Stage, rng: Rng, id: string, seen: string[]): Count20Question {
  const [lo, hi] = stage === 1 ? [0, 20] : [21, 100];
  const { target, words } = drawFresh(seen, () => { const t = randInt(rng, lo, hi); return { target: t, words: t === 0 || rng() < 1 / 3 }; }, x => `m${x.target}${x.words}`);
  const asWords = words;
  return { id, kind: 'make', prompt: `Show me ${asWords ? numberWords(target) : target}`, target, words: asWords };
}

function buildQ(rng: Rng, id: string, seen: string[]): Count20Question {
  const target = drawFresh(seen, () => randInt(rng, 101, 999), t => `b${t}`);
  return { id, kind: 'build', prompt: `Show me ${target}`, target };
}

/** One fresh question of a given kind, for the Explore "Show me" demo (not scored, not seeded). */
export function sampleCount20Question(kind: Count20Question['kind'], stage: Stage): Count20Question {
  const rng = Math.random, id = 'showme', seen: string[] = [];
  if (kind === 'flash') return flashQ(stage, rng, id, seen);
  if (kind === 'estimate') return estimateQ(stage, rng, id, seen);
  if (kind === 'build') return buildQ(rng, id, seen);
  return makeQ(stage, rng, id, seen);
}

function generateQuestions(stage: Stage, count: number, rng: Rng): Count20Question[] {
  const kinds = stage === 1 ? mixKinds(rng, count, { make: 6, flash: 2, estimate: 2 })
    : stage === 2 ? mixKinds(rng, count, { make: 5, flash: 2, estimate: 3 })
    : mixKinds(rng, count, { build: 1, estimate: 1 });
  const seen: string[] = [];
  return kinds.map((kind, i) => {
    const id = `q${i + 1}`;
    if (kind === 'flash') return flashQ(stage, rng, id, seen);
    if (kind === 'estimate') return estimateQ(stage, rng, id, seen);
    if (kind === 'build') return buildQ(rng, id, seen);
    return makeQ(stage, rng, id, seen);
  });
}

export const count20Pack: ContentPack<Count20Question, number> = {
  generateQuestions,
  check(q, answer) {
    if (answer === correctCount(q)) return { correct: true };
    if (q.kind === 'flash') {
      return { correct: false, hint: answer < 0 ? 'Pick an answer first, then check!' : `You chose ${answer}. Try to see small groups, like a few on top and a few below.` };
    }
    if (q.kind === 'estimate') {
      return { correct: false, hint: answer < 0 ? 'Pick an answer first, then check!' : `You chose ${answer}. Look at the jar again. Are there more or fewer than that?` };
    }
    if (q.kind === 'build') {
      return { correct: false, hint: `That makes ${answer}. Try ${answer < q.target ? 'more' : 'less'}. Check the hundreds, the tens and the ones.` };
    }
    return { correct: false, hint: `That's ${answer}. Try ${answer < q.target ? 'more' : 'fewer'} apples. Count again!` };
  },
  explain(q, answer) {
    const t = q.target;
    if (q.kind === 'flash') {
      return { why: `There were ${t} dots. Small groups are quick to spot.`, how: 'Look for groups you know, like a row of 5, and add the rest.' };
    }
    if (q.kind === 'estimate') {
      return {
        why: `A good guess is about ${q.answer}. An estimate does not need to be exact.`,
        how: q.unit === 100 || q.target > 100 ? 'Each band is 100. Count the bands, and the nearest option is the answer. 2 bands is about 200.'
          : q.unit === 10 ? 'Each band is 10. Count the bands, and the nearest option is the answer. 4 bands is about 40.'
          : 'Count a small group, then see how many groups fit in the jar.',
      };
    }
    if (q.kind === 'build') {
      return {
        why: `You made ${answer}. We needed ${t}.`,
        how: `${t} is ${Math.floor(t / 100)} hundred${Math.floor(t / 100) === 1 ? '' : 's'}, ${Math.floor(t / 10) % 10} ten${Math.floor(t / 10) % 10 === 1 ? '' : 's'} and ${t % 10} one${t % 10 === 1 ? '' : 's'}. Set each column to its digit.`,
      };
    }
    if (t === 0) return { why: `You put ${answer}. Zero means none at all.`, how: 'Leave every spot empty. Zero means none!' };
    const diff = Math.abs(t - answer);
    return {
      why: `You put ${answer}. We needed ${t}, that is ${diff} ${answer < t ? 'more' : 'fewer'}.`,
      how: t > 20 ? `Fill ${Math.floor(t / 10)} rows of ten${t % 10 ? `, then add ${t % 10} more` : ''}.`
        : t > 10 ? `Fill one ten-frame to make 10, then add ${t - 10} more.`
        : `Put ${t} apples, counting 1, 2, 3… up to ${t}.`,
    };
  },
};
