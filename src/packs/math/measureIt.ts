import type { ContentPack, Question, Rng, Stage } from '../../core/types';
import { drawFresh, pick, randInt, shuffle } from '../../core/rng';
import {
  CONVERT, LADDERS, MASS_PAIRS, TOOLS, UNIT_RULE, cap, compareWords, fmtVal, scalesForStage, thingsForStage, unitsForStage,
  type Family, type ScaleDef,
} from '../../toys/math/measureIt/words';
import { isRight } from '../../toys/math/measureIt/right';

export type MeasureKind =
  | 'compare' | 'jugLevel' | 'chooseTool'
  | 'lineRead' | 'lineEnd' | 'massStuff' | 'capHalf' | 'scaleRead'
  | 'sensible' | 'bestUnit' | 'convert' | 'unitCompare'
  // Played inside a scene instead of picked from cards.
  | 'seesaw' | 'train' | 'halfJug' | 'toolGame' | 'bridge' | 'pourMl' | 'order';
/** A scale picture. `value` draws the filled bar; leave it out to show an empty scale. */
export interface ScaleView { unit: string; max: number; step: number; labelEvery: number; color: ScaleDef['color']; value?: number }
/** Every question is a short list of choices. `tip` is a soft nudge (no new numbers), `note` the explanation. */
export type MeasureQuestion = Question & {
  kind: MeasureKind; target: string; options: string[]; tip: string; note: string;
  scale?: ScaleView; jug?: number; // jug: how full, 0 to 1
  given?: string; // scene games: what is already on the page
  order?: { parts: number[]; unit: string; big: string; ch: string };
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

// Scene games. The options list the answers a child could end up with.
const seesawQ: Maker = rng => {
  const d = pick(rng, [{ down: 'a dog', heavy: ['a car', 'an elephant'], light: ['a feather', 'an apple'] }, { down: 'a car', heavy: ['an elephant'], light: ['a feather', 'an apple', 'a dog'] }]);
  const target = pick(rng, d.heavy), down = d.down.replace(/^an? /, '');
  return { kind: 'seesaw', given: d.down, prompt: `Lift the ${down} up into the air!`, target, options: shuffle(rng, [target, ...shuffle(rng, d.light).slice(0, 2)]),
    tip: 'It is still down. Try something heavier.', note: `${cap(target)} is heavier than ${d.down}, so it lifts the ${down}.` };
};
const trainQ: Maker = rng => {
  const n = randInt(rng, 3, 7);
  return { kind: 'train', given: `${n} cars`, prompt: 'Make your train longer than the orange train.', target: `${n + 1} cars`, options: [`${n - 1} cars`, `${n} cars`, `${n + 1} cars`],
    tip: 'Look at the line. Yours must go past it.', note: `The orange train has ${n} cars. A longer train has more than ${n} cars.` };
};
const halfJug: Maker = rng => {
  const target = pick(rng, ['half full', 'full']);
  return { kind: 'halfJug', prompt: `Fill the jug ${target} for the fish.`, target, options: ['empty', 'half full', 'full'],
    tip: 'Look at how high the water reaches.', note: target === 'full' ? 'Full means the water reaches the top.' : 'Half full means the water reaches the middle.' };
};
const toolGameQ: Maker = rng => {
  const t = pick(rng, [{ tool: 'scales', ask: 'How heavy is the cat?', note: 'Scales tell how heavy it is.' }, { tool: 'ruler', ask: 'How long is the turtle?', note: 'A ruler tells how long it is.' }, { tool: 'jug', ask: 'How much juice is there?', note: 'A measuring jug tells how much liquid there is.' }]);
  return { kind: 'toolGame', prompt: `${t.ask} Give Hoho a tool.`, target: t.tool, options: shuffle(rng, ['ruler', 'scales', 'jug']),
    tip: 'Think about what each tool is made for.', note: t.note };
};
const bridge: Maker = rng => {
  const v = randInt(rng, 3, 11);
  return { kind: 'bridge', prompt: `Cut a bridge ${v} cm long, so Hoho can cross.`, target: `${v} cm`, options: [v - 1, v, v + 1].map(x => `${x} cm`),
    tip: 'Start at zero and count along the ruler.', note: `The bridge starts at 0, so for ${v} cm you cut at the ${v} mark.` };
};
const pourMl: Maker = rng => {
  const v = randInt(rng, 1, 9) * 10;
  return { kind: 'pourMl', prompt: `Give the fish ${v} ml of water.`, target: `${v} ml`, options: [v - 10, v, v + 10].map(x => `${x} ml`),
    tip: 'Find a number on the jug, then count the small steps.', note: `Each pour adds 10 ml. Stop when the water reaches ${v} ml.` };
};
const order: Maker = rng => {
  const mass = rng() < 0.5;
  const o = mass ? { parts: [1000, 500, 100], unit: 'g', big: 'kg', ch: '🍚', food: 'rice' } : { parts: [1000, 250, 100], unit: 'ml', big: 'l', ch: '🧃', food: 'juice' };
  const extra = pick(rng, mass ? [200, 300, 400, 600, 700] : [200, 250, 350, 500, 600]), v = 1000 + extra;
  const given = `1 ${o.big} ${extra} ${o.unit}`;
  return { kind: 'order', given, order: { parts: o.parts, unit: o.unit, big: o.big, ch: o.ch }, prompt: `Panda wants ${given} of ${o.food}. Fill the order!`,
    target: `${v} ${o.unit}`, options: [v - 100, v, v + 100].map(x => `${x} ${o.unit}`),
    tip: 'Put the big one on first, then add the small ones.', note: `1 ${o.big} is 1000 ${o.unit}, so ${given} is ${v} ${o.unit}.` };
};

const twice = (m: Maker) => [m, m];

const MAKERS: Partial<Record<Stage, Maker[]>> = {
  1: [compare('length'), compare('length'), compare('mass'), compare('mass'), compare('capacity'), compare('capacity'), jugLevel, chooseTool, chooseTool, ...twice(seesawQ), ...twice(trainQ), ...twice(halfJug), ...twice(toolGameQ)],
  2: [compare('length'), compare('mass'), compare('capacity'), massStuff, capHalf, lineRead, lineRead, lineEnd, scaleRead, scaleRead, sensible, ...twice(bridge), bridge, ...twice(pourMl), pourMl],
  3: [scaleRead, scaleRead, sensible, sensible, bestUnit, bestUnit, convert, convert, unitCompare, chooseTool, ...twice(order), ...twice(order)],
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


export const measureItPack: ContentPack<MeasureQuestion, string | null> = {
  generateQuestions,
  check(q, answer) {
    if (answer === null) return { correct: false, hint: 'Tap an answer first!' };
    return isRight(q, answer) ? { correct: true } : { correct: false, hint: q.tip };
  },
  explain(q, answer) {
    return { why: answer === null ? 'No answer was picked yet.' : `${q.order || q.given || q.kind === 'bridge' || q.kind === 'pourMl' || q.kind === 'halfJug' ? 'You made' : 'You picked'} ${answer}.`, how: q.note };
  },
};
