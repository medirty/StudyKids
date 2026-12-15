import type { ContentPack, Question, Rng, Stage } from '../../core/types';
import { drawFresh, pick, randInt } from '../../core/rng';
import { mixKinds } from '../../core/mix';
import { fmt, hopPath, round, type ScaleFields } from '../../toys/math/numberLine/scale';

/**
 * a: where the frog starts. b: how far it hops (a multiple of `unit`). answer: where it lands.
 * kind only changes the wording of hints. tick/unit/lo describe the line (default: 0-20, hop 1).
 * exact: for 'estimate', the real numbers shown while the frog works with the rounded ones (a and b).
 */
export type NumberLineKind = 'hop' | 'skip' | 'double' | 'complement' | 'link' | 'swap' | 'estimate';
export type NumberLineQuestion = Question & ScaleFields & {
  a: number; op: '+' | '−'; b: number; answer: number; target: number;
  kind?: NumberLineKind; exact?: [number, number];
};

type Op = '+' | '−';
interface Draft { kind: NumberLineKind; a: number; op: Op; b: number; tick: number; lo: number; unit?: number; exact?: [number, number]; flip?: boolean }

const MAX = 20;
const sign = (op: Op) => (op === '+' ? 1 : -1);
const dirWord = (op: Op) => (op === '+' ? 'forward' : 'back');
const coin = (rng: Rng): Op => (rng() < 0.5 ? '+' : '−');

/** Lowest tick of the line: two ticks under the smaller number, but not below `floor`. */
function windowLo(a: number, answer: number, tick: number, floor?: number): number {
  const base = Math.min(a, answer);
  const room = floor === undefined ? 2 : Math.max(0, Math.floor(round((base - floor) / tick)));
  return round(base - tick * Math.min(2, room));
}

function draft(kind: NumberLineKind, a: number, op: Op, b: number, tick: number, o: { unit?: number; floor?: number; lo?: number; exact?: [number, number]; flip?: boolean } = {}): Draft {
  const answer = round(a + sign(op) * b);
  return { kind, a, op, b, tick, lo: o.lo ?? windowLo(a, answer, tick, o.floor), unit: o.unit, exact: o.exact, flip: o.flip };
}

// Each maker builds one question for its grade. A line is 20 ticks wide, so hops are at most 15 ticks.
const hop1 = (rng: Rng): Draft => {
  const op = coin(rng);
  if (op === '+') { const a = randInt(rng, 0, MAX - 1); return draft('hop', a, op, randInt(rng, 1, MAX - a), 1, { lo: 0 }); }
  const a = randInt(rng, 1, MAX);
  return draft('hop', a, op, randInt(rng, 1, a), 1, { lo: 0 });
};
const double1 = (rng: Rng): Draft => { const a = randInt(rng, 1, 10); return draft('double', a, '+', a, 1, { lo: 0 }); };
const hop2 = (rng: Rng): Draft => { // 2-digit, ones only, no regrouping
  const a = 10 * randInt(rng, 1, 9) + randInt(rng, 0, 9);
  const u = a % 10;
  const op: Op = u === 0 ? '+' : u === 9 ? '−' : coin(rng);
  return draft('hop', a, op, op === '+' ? randInt(rng, 1, 9 - u) : randInt(rng, 1, u), 1, { floor: 0 });
};
const tens2 = (rng: Rng): Draft => {
  const a = randInt(rng, 10, 79);
  const op: Op = a < 20 ? '+' : coin(rng);
  const k = op === '+' ? randInt(rng, 1, Math.min(5, Math.floor((99 - a) / 10))) : randInt(rng, 1, Math.min(5, Math.floor((a - 10) / 10)));
  return draft('hop', a, op, 10 * k, 10, { floor: 0 });
};
const link2 = (rng: Rng): Draft => { const a = randInt(rng, 10, 89); const b = randInt(rng, 1, 9); return draft('link', a + b, '−', b, 1, { floor: 0 }); };
const regroup3 = (rng: Rng): Draft => { // 3-digit, ones that cross a ten
  const tens = 10 * randInt(rng, 0, 9);
  if (rng() < 0.5) { const u = randInt(rng, 1, 9); return draft('hop', 100 * randInt(rng, 1, 8) + tens + u, '+', randInt(rng, 10 - u, 9), 1, { floor: 0 }); }
  const u = randInt(rng, 0, 8);
  return draft('hop', 100 * randInt(rng, 1, 9) + tens + u, '−', randInt(rng, u + 1, 9), 1, { floor: 0 });
};
const tens3 = (rng: Rng): Draft => { // tens that cross a hundred
  const t = randInt(rng, 0, 9);
  if (rng() < 0.5) { const a = 100 * randInt(rng, 1, 7) + 10 * t + randInt(rng, 0, 9); return draft('hop', a, '+', 10 * randInt(rng, 10 - t, 15), 10, { floor: 0 }); }
  const a = 100 * randInt(rng, 1, 9) + 10 * t + randInt(rng, 0, 9);
  return draft('hop', a, '−', 10 * randInt(rng, t + 1, Math.min(15, t + 10)), 10, { floor: 0 });
};
const swap3 = (rng: Rng): Draft => draft('swap', randInt(rng, 100, 990), '+', randInt(rng, 2, 9), 1, { floor: 0, flip: true });

/** Count in steps of `unit`, `n` hops (1 to 5), the start on a multiple of `unit` inside [min, max]. */
function skipFrom(rng: Rng, unit: number, min: number, max: number): Draft {
  const n = randInt(rng, 1, 5);
  const op = coin(rng);
  const lowK = Math.ceil(round(min / unit)) + (op === '−' ? n : 0);
  const highK = Math.floor(round(max / unit)) - (op === '+' ? n : 0);
  if (lowK > highK) return skipFrom(rng, unit, min, max); // this many hops do not fit: draw again
  return draft('skip', round(unit * randInt(rng, lowK, highK)), op, round(unit * n), unit, { unit, floor: min >= 0 ? 0 : undefined });
}
const skip = (stage: Stage) => (rng: Rng): Draft => {
  switch (stage) {
    case 1: { const unit = pick(rng, [2, 10]); return skipFrom(rng, unit, 0, MAX); }
    case 2: return skipFrom(rng, pick(rng, [2, 5, 10]), 0, 100);
    case 3: { const unit = pick(rng, [3, 4, 6, 7, 9, 10, 100]); return skipFrom(rng, unit, 0, 1000); }
    case 4: { const unit = pick(rng, [2, 5, 10, 100, 1000]); return unit === 1000 ? skipFrom(rng, unit, 0, 10000) : skipFrom(rng, unit, unit === 100 ? 0 : -50, unit === 100 ? 1000 : 100); }
    case 5: { const unit = pick(rng, [3, 4, 6, 7, 9, 25, 50, 100, 1000]); return unit === 1000 ? skipFrom(rng, unit, -2000, 10000) : skipFrom(rng, unit, -10 * unit, 20 * unit); }
    default: return skipFrom(rng, pick(rng, [0.1, 0.2, 0.25, 0.5]), -2, 5);
  }
};
const complement = (stage: Stage) => (rng: Rng): Draft => {
  if (stage === 1) return draft('complement', 10, '−', randInt(rng, 1, 9), 1, { lo: 0 });
  if (stage === 2 && rng() < 0.5) return draft('complement', 20, '−', randInt(rng, 1, 19), 1, { lo: 0 });
  if (stage === 3 && rng() < 0.5) return draft('complement', 1000, '−', 100 * randInt(rng, 1, 9), 100, { floor: 0 });
  return draft('complement', 100, '−', 10 * randInt(rng, 1, 9), 10, { floor: 0 });
};
/** Estimate by rounding both numbers to `place` first; the frog hops with the rounded numbers. */
const estimate = (stage: Stage) => (rng: Rng): Draft => {
  const place = stage === 4 ? 100 : stage === 5 ? 1000 : 10000;
  // a real number within 45% of the place value away from the rounded one, never exactly on it
  const near = (r: number) => place * r + pick(rng, [-1, 1]) * randInt(rng, place / 100, Math.round(place * 0.45));
  const op = coin(rng);
  let r1 = randInt(rng, 1, stage === 4 ? 8 : 30);
  let r2 = randInt(rng, 1, stage === 4 ? 8 : 15);
  if (op === '−' && r1 <= r2) [r1, r2] = [r2 + 1, r1];
  return draft('estimate', place * r1, op, place * r2, place, { floor: 0, exact: [near(r1), near(r2)] });
};
const neg = (stage: Stage) => (rng: Rng): Draft => {
  const tick = stage === 4 ? 1 : stage === 5 ? pick(rng, [1, 5, 10]) : pick(rng, [10, 100]);
  for (;;) {
    const a = randInt(rng, -15, 15);
    const to = randInt(rng, -15, 15);
    if (a === to || Math.min(a, to) >= 0 || Math.abs(to - a) > 15) continue;
    return draft('hop', a * tick, to > a ? '+' : '−', Math.abs(to - a) * tick, tick);
  }
};
const big = (stage: Stage) => (rng: Rng): Draft => {
  const tick = stage === 4 ? 100 : 1000;
  const op = coin(rng);
  const k = randInt(rng, 1, 10);
  const a = tick * (op === '+' ? randInt(rng, 1, 40) : randInt(rng, k + 1, 40));
  return draft('hop', a, op, tick * k, tick, { floor: 0 });
};
const decimal6 = (rng: Rng): Draft => {
  const op = coin(rng);
  const tenths = randInt(rng, 1, 15);
  const a = op === '+' ? randInt(rng, 5, 60) : randInt(rng, tenths + 1, 60);
  return draft('hop', round(a / 10), op, round(tenths / 10), 0.1, { floor: 0 });
};

type MakerName = 'hop1' | 'double1' | 'hop2' | 'tens2' | 'link2' | 'regroup3' | 'tens3' | 'swap3' | 'skip' | 'complement' | 'estimate' | 'neg' | 'big' | 'decimal6';
const WEIGHTS: Record<Stage, Partial<Record<MakerName, number>>> = {
  1: { hop1: 5, skip: 2, double1: 1, complement: 1 },
  2: { hop2: 3, tens2: 2, skip: 2, link2: 1, complement: 1 },
  3: { regroup3: 3, tens3: 1, skip: 2, swap3: 1, complement: 1 },
  4: { estimate: 2, big: 1, skip: 2, neg: 2 },
  5: { neg: 2, skip: 2, estimate: 2, big: 1 },
  6: { decimal6: 2, skip: 2, neg: 1, estimate: 1 },
};
function maker(name: MakerName, stage: Stage): (rng: Rng) => Draft {
  switch (name) {
    case 'hop1': return hop1;
    case 'double1': return double1;
    case 'hop2': return hop2;
    case 'tens2': return tens2;
    case 'link2': return link2;
    case 'regroup3': return regroup3;
    case 'tens3': return tens3;
    case 'swap3': return swap3;
    case 'skip': return skip(stage);
    case 'complement': return complement(stage);
    case 'estimate': return estimate(stage);
    case 'neg': return neg(stage);
    case 'big': return big(stage);
    case 'decimal6': return decimal6;
  }
}

function toQuestion(d: Draft, i: number): NumberLineQuestion {
  const answer = round(d.a + sign(d.op) * d.b);
  const plain = d.op === '+' ? 'plus' : 'take away';
  const spokenNum = (n: number) => (n < 0 ? `negative ${-n}` : String(n));
  const [x, y] = d.exact ?? (d.flip ? [d.b, d.a] : [d.a, d.b]);
  const q: NumberLineQuestion = {
    id: `q${i + 1}`,
    prompt: `${fmt(x)} ${d.op} ${fmt(y)} ${d.kind === 'estimate' ? '≈' : '='} ?`,
    spoken: `${d.kind === 'estimate' ? 'About ' : ''}${spokenNum(x)} ${plain} ${spokenNum(y)}`,
    a: d.a, op: d.op, b: d.b, answer, target: answer, kind: d.kind,
    tick: d.tick, lo: d.lo,
  };
  if (d.unit !== undefined) q.unit = d.unit;
  if (d.exact) q.exact = d.exact;
  return q;
}

function generateQuestions(stage: Stage, count: number, rng: Rng): NumberLineQuestion[] {
  const names = mixKinds(rng, count, WEIGHTS[stage]);
  const seen: string[] = [];
  return names.map((name, i) => {
    const make = maker(name, stage);
    return toQuestion(drawFresh(seen, () => make(rng), d => `${d.kind}|${d.exact?.join(',') ?? ''}|${d.a}${d.op}${d.b}`), i);
  });
}

/** Fresh questions for the Explore "Show me" demo (not scored, not seeded). */
export const sampleNumberLineQuestions = (stage: Stage, count = 4): NumberLineQuestion[] => generateQuestions(stage, count, Math.random);

/** Hints use only numbers that are already in the prompt, so they never give the answer away. */
function hintFor(q: NumberLineQuestion): string {
  const unit = q.unit ?? q.tick ?? 1;
  const hops = `hop ${fmt(q.b)} ${dirWord(q.op)}${unit === 1 ? '' : ' in equal steps'}`;
  if (q.kind === 'estimate') return 'Round each number first. Then start at the first one and hop along the line.';
  if (q.kind === 'complement') return `What do you add to ${fmt(q.b)} to make ${fmt(q.a)}? Start at ${fmt(q.a)} and ${hops}.`;
  if (q.kind === 'link') return `Adding and taking away undo each other. Start at ${fmt(q.a)} and ${hops}.`;
  return `Start at ${fmt(q.a)} and ${hops}.`;
}

/** Every stop for a short trip; for a long one the first few stops and the last. */
const listPath = (path: number[]): string => (path.length > 10 ? `${path.slice(0, 4).map(fmt).join(', ')}, … ${fmt(path[path.length - 1])}` : path.map(fmt).join(', '));

export const numberLinePack: ContentPack<NumberLineQuestion, number> = {
  generateQuestions,
  check(q, answer) {
    if (round(answer) === round(q.answer)) return { correct: true };
    return { correct: false, hint: hintFor(q) };
  },
  explain(q, answer) {
    const unit = q.unit ?? q.tick ?? 1;
    const how = unit === 1 ? `hop ${fmt(q.b)} ${dirWord(q.op)}` : `hop ${fmt(q.b)} ${dirWord(q.op)}, ${fmt(unit)} at a time`;
    const lead = q.kind === 'estimate' && q.exact ? `Round to ${fmt(q.a)} and ${fmt(q.b)}. ` : '';
    return {
      why: `You landed on ${fmt(answer)}.`,
      how: `${lead}Start at ${fmt(q.a)}, ${how}: ${listPath(hopPath(q))}… you land on ${fmt(q.answer)}.`,
    };
  },
};
