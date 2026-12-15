import type { ContentPack, Question, Rng, Stage } from '../../core/types';
import { drawFresh, pick, randInt, shuffle } from '../../core/rng';
import {
  CONVERT, LADDERS, MASS_PAIRS, TOOLS, UNIT_RULE, cap, compareWords, fmtVal, scalesForStage, thingsForStage, unitsForStage,
  type Family, type ScaleDef,
} from '../../toys/math/measureIt/words';

export type MeasureKind =
  | 'compare' | 'jugLevel' | 'chooseTool'
  | 'lineRead' | 'lineEnd' | 'massStuff' | 'capHalf' | 'scaleRead'
  | 'sensible' | 'bestUnit' | 'convert' | 'unitCompare';
/** A scale picture. `value` draws the filled bar; leave it out to show an empty scale. */
export interface ScaleView { unit: string; max: number; step: number; labelEvery: number; color: ScaleDef['color']; value?: number }
/** Every question is a short list of choices. `tip` is a soft nudge (no new numbers), `note` the explanation. */
export type MeasureQuestion = Question & {
  kind: MeasureKind; target: string; options: string[]; tip: string; note: string;
  scale?: ScaleView; jug?: number; // jug: how full, 0 to 1
};

type Maker = (rng: Rng, stage: Stage) => Omit<MeasureQuestion, 'id'>;

const options = (rng: Rng, answer: string, wrong: string[]): string[] =>
  shuffle(rng, [answer, ...shuffle(rng, [...new Set(wrong)].filter(w => w !== answer)).slice(0, 3)]);

// 1Gg.02, 1Gg.04, 1Gg.05, 2Gg.06, 2Gg.07: compare two things (longer, heavier, holds more).
const compare = (f: Family): Maker => (rng, stage) => {
  const list = LADDERS[f], i = randInt(rng, 0, list.length - 1);
  let j = randInt(rng, 0, list.length - 2);
  if (j >= i) j++;
  const w = compareWords(f, stage), wantHi = rng() < 0.5;
  const big = list[Math.max(i, j)], small = list[Math.min(i, j)];
  const target = wantHi ? big : small;
  const tip = f === 'length' ? 'Picture each one. Which stretches further?' : f === 'mass' ? 'Think about which one is harder to lift.' : 'Think about which one could hold more water.';
  return { kind: 'compare', prompt: `Which ${wantHi ? w.qHi : w.qLo}: ${list[i]} or ${list[j]}?`, target, options: shuffle(rng, [list[i], list[j]]), tip,
    note: `${cap(big)} ${w.nHi} ${small}.` };
};
const jugLevel: Maker = rng => {
  const levels = [{ f: 0, word: 'empty' }, { f: 0.5, word: 'half full' }, { f: 1, word: 'full' }];
  const l = pick(rng, levels);
  return { kind: 'jugLevel', jug: l.f, prompt: 'Look at the jug. Is it empty, half full or full?', target: l.word, options: shuffle(rng, levels.map(x => x.word)),
    tip: 'Look at how high the water reaches.', note: l.f === 0 ? 'There is no water in the jug. It is empty.' : l.f === 1 ? 'The water reaches the top. The jug is full.' : 'The water reaches the middle. The jug is half full.' };
};
// 1Gg.08, 3Gg.11: choose the measuring tool.
const chooseTool: Maker = (rng, stage) => {
  const tools = TOOLS.filter(t => stage >= 3 || t.tool !== 'thermometer');
  const t = pick(rng, tools), job = pick(rng, t.jobs);
  return { kind: 'chooseTool', prompt: `Which tool measures ${job}?`, target: t.tool, options: tools.map(x => x.tool),
    tip: 'Think about what each tool is made for.', note: t.does };
};

// 2Gg.03, 2Gg.04: read a ruler and draw a line.
const lineRead: Maker = rng => {
  const v = randInt(rng, 2, 12);
  return { kind: 'lineRead', scale: { unit: 'cm', max: 12, step: 1, labelEvery: 1, color: 'amber', value: v }, prompt: 'How long is the line?', target: fmtVal(v, 'cm'),
    options: options(rng, fmtVal(v, 'cm'), [v - 2, v - 1, v + 1, v + 2].filter(x => x >= 1 && x <= 12).map(x => fmtVal(x, 'cm'))),
    tip: 'The line starts at zero. See where it stops.', note: `The line starts at 0 and stops at the ${v} mark. It is ${v} cm long.` };
};
const lineEnd: Maker = rng => {
  const v = randInt(rng, 3, 11);
  return { kind: 'lineEnd', scale: { unit: 'cm', max: 12, step: 1, labelEvery: 1, color: 'amber' }, prompt: `Draw a line ${v} cm long, starting at 0. At which mark does it stop?`, target: String(v),
    options: options(rng, String(v), [v - 2, v - 1, v + 1, v + 2].map(String)),
    tip: 'Put your pencil on zero, then count along.', note: `The line starts at 0, so for ${v} cm it stops at the ${v} mark.` };
};
// 2Gg.06: mass is how much stuff is inside.
const massStuff: Maker = rng => {
  const p = pick(rng, MASS_PAIRS), wantMore = rng() < 0.5;
  return { kind: 'massStuff', prompt: `Which has ${wantMore ? 'more' : 'less'} mass: ${p.light} or ${p.heavy}?`, target: wantMore ? p.heavy : p.light,
    options: shuffle(rng, [p.light, p.heavy]), tip: 'Mass is how much stuff is inside. Big does not always mean more.',
    note: `${cap(p.heavy)} has more stuff packed inside, so it has more mass than ${p.light}.` };
};
// 2Gg.07: capacity is the most a container can hold.
const capHalf: Maker = rng => {
  const full = pick(rng, [100, 200, 400, 600, 800, 1000]), half = full / 2;
  return { kind: 'capHalf', jug: 0.5, prompt: `A jug holds ${full} ml when it is full. How much is in it when it is half full?`, target: fmtVal(half, 'ml'),
    options: options(rng, fmtVal(half, 'ml'), [full, full / 4, full + half, half + 50].map(x => fmtVal(x, 'ml'))),
    tip: 'Half means two equal parts.', note: `Capacity is the most the jug can hold: ${full} ml. Half of ${full} is ${half}, so half full is ${half} ml.` };
};
// 2Gg.12, 3Gg.11: read a scale.
const scaleRead: Maker = (rng, stage) => {
  const s = pick(rng, scalesForStage(stage)), n = s.max / s.step, k = randInt(rng, 1, n - 1), v = k * s.step;
  const wrong = [-3, -2, -1, 1, 2, 3].map(d => k + d).filter(x => x >= 0 && x <= n).map(x => fmtVal(x * s.step, s.unit));
  return { kind: 'scaleRead', scale: { unit: s.unit, max: s.max, step: s.step, labelEvery: s.labelEvery, color: s.color, value: v }, prompt: s.ask,
    target: fmtVal(v, s.unit), options: options(rng, fmtVal(v, s.unit), wrong),
    tip: 'First work out how much one small step is. Then count the steps.',
    note: `Each small step is ${s.step} ${s.unit}. Count the steps from 0 to the top of the bar: ${fmtVal(v, s.unit)}.` };
};

// 2Gg.03, 3Gg.02, 3Gg.06, 3Gg.07: a sensible guess, and the best unit.
const sensible: Maker = (rng, stage) => {
  const t = pick(rng, thingsForStage(stage)), units = unitsForStage(t.fam, stage), target = fmtVal(t.v, t.u);
  const wrong = [...units.filter(u => u !== t.u).map(u => fmtVal(t.v, u)), fmtVal(t.v * 10, t.u), ...(t.v % 10 === 0 ? [fmtVal(t.v / 10, t.u)] : [])];
  return { kind: 'sensible', prompt: `Which is the best guess for ${t.q}?`, target, options: options(rng, target, wrong),
    tip: 'Picture the real thing. Pick the size and the unit that fit.', note: `${cap(t.q)}: about ${target}. ${UNIT_RULE[t.fam]}` };
};
const bestUnit: Maker = (rng, stage) => {
  const t = pick(rng, thingsForStage(stage)), units = unitsForStage(t.fam, stage);
  return { kind: 'bestUnit', prompt: `Which unit is best for ${t.q}?`, target: t.u, options: shuffle(rng, units),
    tip: 'Is it small or big? Pick the unit that fits.', note: `${cap(t.q)}: about ${fmtVal(t.v, t.u)}, so ${t.u} is the unit to use. ${UNIT_RULE[t.fam]}` };
};
const convert: Maker = rng => {
  const c = pick(rng, CONVERT), n = randInt(rng, 1, 5), ans = n * c.n;
  return { kind: 'convert', prompt: `How many ${c.small} are in ${n} ${c.big}?`, target: String(ans),
    options: options(rng, String(ans), [n * 10, n * 100, n * 1000, n * 10000, ans + c.n].map(String)),
    tip: 'Think about how many small units fill one big unit.', note: `1 ${c.big} = ${c.n} ${c.small}, so ${n} ${c.big} = ${ans} ${c.small}.` };
};
const unitCompare: Maker = rng => {
  const c = pick(rng, CONVERT), n = randInt(rng, 1, 3), delta = pick(rng, [c.n / 10, c.n / 4, c.n / 2]) * (rng() < 0.5 ? 1 : -1);
  const small = n * c.n + delta, a = `${n} ${c.big}`, b = `${small} ${c.small}`;
  const W = { length: ['longer', 'shorter'], mass: ['heavier', 'lighter'], capacity: ['more', 'less'] }[c.fam];
  const wantHi = rng() < 0.5, bigIsA = delta < 0, hi = bigIsA ? a : b, lo = bigIsA ? b : a;
  return { kind: 'unitCompare', prompt: `Which is ${W[wantHi ? 0 : 1]}: ${a} or ${b}?`, target: wantHi ? hi : lo,
    options: shuffle(rng, [a, b]), tip: 'Change both to the same unit, then compare.',
    note: `${n} ${c.big} is ${n * c.n} ${c.small}. ${cap(hi)} is ${W[0]} than ${lo}.` };
};

const MAKERS: Partial<Record<Stage, Maker[]>> = {
  1: [compare('length'), compare('length'), compare('mass'), compare('mass'), compare('capacity'), compare('capacity'), jugLevel, chooseTool, chooseTool],
  2: [compare('length'), compare('mass'), compare('capacity'), massStuff, capHalf, lineRead, lineRead, lineEnd, scaleRead, scaleRead, sensible],
  3: [scaleRead, scaleRead, sensible, sensible, bestUnit, bestUnit, convert, convert, unitCompare, chooseTool],
};

const keyOf = (q: Omit<MeasureQuestion, 'id'>) => `${q.prompt}|${q.scale?.value ?? ''}|${q.jug ?? ''}|${q.target}`;

function generateQuestions(stage: Stage, count: number, rng: Rng): MeasureQuestion[] {
  const makers = MAKERS[stage] ?? MAKERS[3]!;
  const seen: string[] = [];
  const out: MeasureQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const q = drawFresh(seen, () => pick(rng, makers)(rng, stage), keyOf);
    out.push({ id: `q${i + 1}`, ...q });
  }
  return out;
}

/** Fresh questions for the Explore "Show me" demo (not scored, not seeded). */
export const sampleMeasureQuestions = (stage: Stage, count = 4): MeasureQuestion[] => generateQuestions(stage, count, Math.random);

export const measureItPack: ContentPack<MeasureQuestion, string | null> = {
  generateQuestions,
  check(q, answer) {
    if (answer === null) return { correct: false, hint: 'Tap an answer first!' };
    return answer === q.target ? { correct: true } : { correct: false, hint: q.tip };
  },
  explain(q, answer) {
    return { why: answer === null ? 'No answer was picked yet.' : `You picked ${answer}.`, how: q.note };
  },
};
