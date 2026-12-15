import type { ContentPack, Question, Rng, Stage } from '../../core/types';
import { drawFresh, pick, randInt, shuffle } from '../../core/rng';

export type PatternKind = 'picture' | 'parity' | 'whichParity' | 'everyOther' | 'next' | 'missing' | 'rule' | 'unknown' | 'spatial';
/** Every question is a short list of choices. `tip` is a soft nudge (no numbers), `note` the explanation. `strip` is a row of tiles, the last one is "?". */
export type PatternQuestion = Question & {
  kind: PatternKind; target: string; options: string[]; tip: string; note: string; strip?: string[];
  /** For the animated demo only: the number in an odd/even question, or the terms of a number pattern (`hole` is the index hidden as "?", `jump` the size of each step). */
  num?: number; seq?: number[]; hole?: number; jump?: number; down?: boolean;
};

type Maker = (rng: Rng) => Omit<PatternQuestion, 'id'>;

const EMOJI = ['🍎', '🍌', '🍇', '🍓', '⭐', '🌙', '🔺', '🔵', '🐟', '🌸'];
const SYMBOLS = ['■', '⭐', '🍎', '🔺', '🔵'];

const options = (rng: Rng, answer: string, wrong: string[]): string[] =>
  shuffle(rng, [answer, ...shuffle(rng, [...new Set(wrong)].filter(w => w !== answer)).slice(0, 3)]);

const numberOptions = (rng: Rng, answer: number, wrong: number[]): string[] =>
  options(rng, String(answer), wrong.filter(w => w >= 0 && w !== answer).map(String));

// 1Nc.06, 2Nc.06: object sequences (a unit that repeats).
const UNITS_1 = ['AB', 'AAB', 'ABC'];
const UNITS_2 = ['AB', 'AAB', 'ABC', 'ABB', 'AABB'];
const picture = (units: string[]): Maker => rng => {
  const unit = pick(rng, units);
  const symbols = shuffle(rng, EMOJI);
  const map: Record<string, string> = { A: symbols[0], B: symbols[1], C: symbols[2] };
  const cells = [...unit].map(c => map[c]);
  const shownCount = unit.length * 2 + randInt(rng, 1, unit.length - 1);
  const shown = Array.from({ length: shownCount }, (_, i) => cells[i % unit.length]);
  const answer = cells[shownCount % unit.length];
  return {
    kind: 'picture', prompt: 'What comes next?', strip: [...shown, '?'], target: answer,
    options: options(rng, answer, [...cells, symbols[3]]),
    tip: 'Find the part that repeats, then carry on.',
    note: `The ${cells.join(' ')} part repeats again and again. Next comes ${answer}.`,
  };
};

// 1Nc.05, 2Nc.05, 3Nc.03: even and odd.
const parity = (max: number, min = 1): Maker => rng => {
  const n = randInt(rng, min, max);
  const answer = n % 2 === 0 ? 'even' : 'odd';
  return {
    kind: 'parity', num: n, prompt: `Is ${n} odd or even?`, target: answer, options: shuffle(rng, ['odd', 'even']),
    tip: 'Look at the last digit. Even numbers share into two equal groups.',
    note: answer === 'even' ? `${n} makes pairs with none left over, so it is even. It ends in an even digit.` : `${n} always has one left over when you make pairs, so it is odd.`,
  };
};

const whichParity = (max: number, min = 1): Maker => rng => {
  const even = rng() < 0.5;
  const want = even ? 0 : 1;
  const pool = new Set<number>();
  const answer = (() => { let n = randInt(rng, min, max); if (n % 2 !== want) n += n < max ? 1 : -1; return n; })();
  pool.add(answer);
  while (pool.size < 4) {
    let n = randInt(rng, min, max);
    if (n % 2 === want) n += n < max ? 1 : -1;
    pool.add(n);
  }
  return {
    kind: 'whichParity', num: answer, prompt: `Which number is ${even ? 'even' : 'odd'}?`, target: String(answer),
    options: shuffle(rng, [...pool].map(String)),
    tip: even ? 'Even numbers end in an even digit and make pairs.' : 'Odd numbers always have one left over when you make pairs.',
    note: `${answer} is ${even ? 'even: it makes pairs with none left over' : 'odd: there is one left over when you make pairs'}.`,
  };
};

// 1Nc.05: even and odd numbers are every other number.
const everyOther: Maker = rng => {
  const even = rng() < 0.5;
  const start = even ? 2 * randInt(rng, 1, 5) : 2 * randInt(rng, 0, 4) + 1;
  const shown = [start, start + 2, start + 4];
  const next = start + 6;
  return {
    kind: 'everyOther', seq: [...shown, next], hole: 3, jump: 2, prompt: `${even ? 'Even' : 'Odd'} numbers: ${shown.join(', ')}, ?`, target: String(next),
    options: numberOptions(rng, next, [next - 1, next + 1, next - 2, next + 2]),
    tip: 'Every other number counts. Skip the number in between.',
    note: `${even ? 'Even' : 'Odd'} numbers go up by two each time: ${shown[2]} + 2 = ${next}.`,
  };
};

interface Seq { terms: number[]; step: number; down: boolean }
/** Four terms of a linear sequence, positive and well under 1000. */
function sequence(rng: Rng, steps: number[], startMax: number): Seq {
  const step = pick(rng, steps);
  const down = rng() < 0.35;
  const start = down
    ? randInt(rng, 5 * step, 5 * step + startMax)
    : (step >= 5 ? step * randInt(rng, 0, Math.floor(startMax / step)) : randInt(rng, 0, startMax));
  const d = down ? -step : step;
  return { terms: [0, 1, 2, 3].map(i => start + i * d), step, down };
}
const stepWord = (s: Seq) => `${s.down ? 'take away' : 'add'} ${s.step}`;
const jumpNote = (s: Seq, a: number, b: number) =>
  `Each number is ${s.step} ${s.down ? 'less' : 'more'} than the one before: ${a} ${s.down ? '−' : '+'} ${s.step} = ${b}.`;

// 2Nc.06 and 3Nc.05: recognise, extend and describe sequences.
const next = (steps: number[], startMax: number): Maker => rng => {
  const s = sequence(rng, steps, startMax);
  const d = s.down ? -s.step : s.step;
  const answer = s.terms[3] + d;
  return {
    kind: 'next', seq: [...s.terms, answer], hole: 4, jump: s.step, down: s.down, prompt: `What comes next? ${s.terms.join(', ')}, ?`, target: String(answer),
    options: numberOptions(rng, answer, [answer + 1, answer - 1, answer - d, answer + 2, answer - 2]),
    tip: 'Find the jump between two numbers next to each other.',
    note: jumpNote(s, s.terms[3], answer),
  };
};

const missing = (steps: number[], startMax: number): Maker => rng => {
  const s = sequence(rng, steps, startMax);
  const hole = randInt(rng, 1, 2);
  const answer = s.terms[hole];
  const shown = s.terms.map((t, i) => (i === hole ? '?' : String(t)));
  return {
    kind: 'missing', seq: s.terms, hole, jump: s.step, down: s.down, prompt: `What is missing? ${shown.join(', ')}`, spoken: `What is missing? ${shown.join(', ').replace('?', 'blank')}`,
    target: String(answer),
    options: numberOptions(rng, answer, [answer + 1, answer - 1, answer + s.step, answer - s.step, answer + 2]),
    tip: 'Find the jump between two numbers you can see.',
    note: jumpNote(s, s.terms[hole - 1], answer),
  };
};

const rule = (steps: number[], startMax: number): Maker => rng => {
  const s = sequence(rng, steps, startMax);
  const answer = stepWord(s);
  const sameWay = s.down ? 'take away' : 'add';
  const otherWay = s.down ? 'add' : 'take away';
  return {
    kind: 'rule', seq: s.terms, jump: s.step, down: s.down, prompt: `What is the rule? ${s.terms.join(', ')}`, target: answer,
    options: options(rng, answer, [`${otherWay} ${s.step}`, `${sameWay} ${s.step + 1}`, `${sameWay} ${s.step > 2 ? s.step - 1 : s.step + 2}`]),
    tip: 'Look at the jump between two numbers next to each other.',
    note: `${jumpNote(s, s.terms[0], s.terms[1])} The rule is: ${answer}.`,
  };
};

// 3Nc.04: an object stands for an unknown number in addition and subtraction.
const unknown: Maker = rng => {
  const sym = pick(rng, SYMBOLS);
  if (rng() < 0.5) {
    const total = randInt(rng, 8, 60), n = randInt(rng, 2, total - 2), answer = total - n;
    return {
      kind: 'unknown', prompt: `${sym} + ${n} = ${total}. What is ${sym}?`, spoken: `Something plus ${n} equals ${total}. What is the something?`,
      target: String(answer), options: numberOptions(rng, answer, [total + n, answer + 1, answer - 1, n]),
      tip: 'Undo the adding. Take the small number away from the total.',
      note: `${sym} + ${n} = ${total}, so ${sym} = ${total} − ${n} = ${answer}.`,
    };
  }
  const answer = randInt(rng, 8, 60), n = randInt(rng, 2, answer - 1), result = answer - n;
  return {
    kind: 'unknown', prompt: `${sym} − ${n} = ${result}. What is ${sym}?`, spoken: `Something minus ${n} equals ${result}. What is the something?`,
    target: String(answer), options: numberOptions(rng, answer, [n - result > 0 ? n - result : answer + 3, answer + 1, answer - 1, n]),
    tip: 'Undo the taking away. Add the small number back.',
    note: `${sym} − ${n} = ${result}, so ${sym} = ${result} + ${n} = ${answer}.`,
  };
};

// 3Nc.06: spatial patterns that grow by a constant amount.
const spatial: Maker = rng => {
  const start = randInt(rng, 1, 5), step = randInt(rng, 1, 4);
  const counts = [0, 1, 2].map(i => start + i * step);
  const answer = counts[2] + step;
  return {
    kind: 'spatial', prompt: 'How many blocks will pattern 4 have?', strip: [...counts.map(c => '●'.repeat(c)), '?'],
    target: String(answer), options: numberOptions(rng, answer, [answer + 1, answer - 1, answer - step, counts[2] + 1]),
    tip: 'Count how many blocks each pattern adds.',
    note: `Each pattern adds ${step} block${step > 1 ? 's' : ''}: ${counts[2]} + ${step} = ${answer}.`,
  };
};

const MAKERS: Partial<Record<Stage, Maker[]>> = {
  1: [picture(UNITS_1), picture(UNITS_1), picture(UNITS_1), parity(20), parity(20), parity(20), everyOther, everyOther, whichParity(20), whichParity(20)],
  2: [picture(UNITS_2), picture(UNITS_2), parity(100), whichParity(100), next([2, 5, 10], 40), next([2, 5, 10], 40), next([2, 5, 10], 40),
    missing([2, 5, 10], 40), missing([2, 5, 10], 40), rule([2, 5, 10], 40), rule([2, 5, 10], 40)],
  3: [parity(999, 100), whichParity(999, 100), unknown, unknown, unknown, next([2, 3, 4, 5, 6, 7, 8, 9, 10], 100), next([2, 3, 4, 5, 6, 7, 8, 9, 10], 100),
    missing([2, 3, 4, 5, 6, 7, 8, 9, 10], 100), missing([2, 3, 4, 5, 6, 7, 8, 9, 10], 100), rule([2, 3, 4, 5, 6, 7, 8, 9, 10], 100),
    rule([2, 3, 4, 5, 6, 7, 8, 9, 10], 100), spatial, spatial],
};

const keyOf = (q: Omit<PatternQuestion, 'id'>) => `${q.prompt}|${q.strip?.join('') ?? ''}|${q.target}`;

function generateQuestions(stage: Stage, count: number, rng: Rng): PatternQuestion[] {
  const makers = MAKERS[stage] ?? MAKERS[3]!;
  const seen: string[] = [];
  const out: PatternQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const q = drawFresh(seen, () => pick(rng, makers)(rng), keyOf);
    out.push({ id: `q${i + 1}`, ...q });
  }
  return out;
}

/** Fresh questions for the Explore "Show me" demo (not scored, not seeded). */
export const samplePatternQuestions = (stage: Stage, count = 4): PatternQuestion[] => generateQuestions(stage, count, Math.random);

export const patternsPack: ContentPack<PatternQuestion, string | null> = {
  generateQuestions,
  check(q, answer) {
    if (answer === null) return { correct: false, hint: 'Tap an answer first!' };
    return answer === q.target ? { correct: true } : { correct: false, hint: q.tip };
  },
  explain(q, answer) {
    return { why: answer === null ? 'No answer was picked yet.' : `You picked ${answer}.`, how: q.note };
  },
};
