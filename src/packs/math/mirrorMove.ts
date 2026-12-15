import type { ContentPack, Question, Rng, Stage } from '../../core/types';
import { drawFresh, pick, randInt, shuffle } from '../../core/rng';

export type Cell = [number, number]; // [row, column]
export type Axis = 'vertical' | 'horizontal';
export type MirrorKind = 'sameTurned' | 'nameTurned' | 'symLine' | 'symWhich' | 'turnRepeat' | 'reflectPoint';
/**
 * What the picture shows.
 * pair: two shapes side by side (first, second). single: one shape.
 * sym: a pattern of squares, with a dashed line if `line` is set.
 * petals: a flower of `n` petals, turned by `rot` degrees.
 * mirror: a 6 by 6 grid with a mirror line down or across the middle and one dot.
 */
export type MirrorView =
  | { type: 'pair'; a: Cell[]; b: Cell[] }
  | { type: 'single'; cells: Cell[] }
  | { type: 'sym'; rows: string[]; line?: Axis }
  | { type: 'petals'; n: number; rot: number }
  | { type: 'mirror'; axis: Axis; dot: Cell };
export type MirrorQuestion = Question & { kind: MirrorKind; target: string; options: string[]; tip: string; note: string; view: MirrorView };

type Maker = (rng: Rng, stage: Stage) => Omit<MirrorQuestion, 'id'>;

// ---------- turning shapes (1Gg.07) ----------

export const SOLIDS: Record<string, Cell[]> = {
  'L shape': [[0, 0], [1, 0], [2, 0], [2, 1]],
  'T shape': [[0, 0], [0, 1], [0, 2], [1, 1]],
  'Straight line': [[0, 0], [1, 0], [2, 0], [3, 0]],
  'Square': [[0, 0], [0, 1], [1, 0], [1, 1]],
};
export const SHAPE_NAMES = Object.keys(SOLIDS);
/** The name inside a sentence: "L shape" keeps its capital letter, "Square" does not. */
export const inSentence = (name: string): string => (/^[A-Z] /.test(name) ? name : name.toLowerCase());

/** Turn a shape a quarter turn clockwise, `times` times. The result sits in the top-left corner. */
export function turnCells(cells: Cell[], times: number): Cell[] {
  let out = cells;
  for (let i = 0; i < ((times % 4) + 4) % 4; i++) {
    const maxR = Math.max(...out.map(([r]) => r));
    out = out.map(([r, c]): Cell => [c, maxR - r]);
  }
  const minR = Math.min(...out.map(([r]) => r)), minC = Math.min(...out.map(([, c]) => c));
  return out.map(([r, c]): Cell => [r - minR, c - minC]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
}

// ---------- lines of symmetry (2Gg.09, 3Gg.09) ----------

const transpose = (rows: string[]): string[] => [...rows[0]].map((_, c) => rows.map(r => r[c]).join(''));
/** A vertical line goes up and down (left and right halves match). A horizontal line goes across (top and bottom match). */
export const hasSymmetry = (rows: string[], axis: Axis): boolean =>
  axis === 'vertical' ? rows.every(r => r === [...r].reverse().join('')) : rows.every((r, i) => r === rows[rows.length - 1 - i]);

const BASE: string[][] = [
  ['..#..', '.###.', '#####'], // triangle
  ['#####', '..#..', '..#..'], // T
  ['..#..', '.###.', '#####', '..#..'], // arrow
  ['#...#', '#...#', '.###.'], // cup
  ['#.#.#', '#####'], // crown
  ['..#..', '..#..', '#####', '..#..', '..#..'], // plus
  ['###', '#.#', '###'], // ring
  ['#.#', '###', '#.#'], // H
  ['#.#', '.#.', '#.#'], // X
  ['.#.', '###', '.#.'], // diamond
  ['#..', '#..', '###'], // L
  ['#..', '##.', '###'], // stairs
  ['###', '..#', '..#'], // hook
  ['##.', '###', '#..'], // lopsided
];
const BIGGER: string[][] = [
  ['#...#', '##.##', '#####', '.###.'], // butterfly
  ['.#.#.', '#####', '#####', '.###.', '..#..'], // heart
];
const withTurned = (list: string[][]) => [...list, ...list.map(transpose)];
const POOL: Record<number, string[][]> = { 2: withTurned(BASE), 3: withTurned([...BASE, ...BIGGER]) };

export const symmetryName = (rows: string[]): string => {
  const v = hasSymmetry(rows, 'vertical'), h = hasSymmetry(rows, 'horizontal');
  return v && h ? 'Both' : v ? 'Vertical (up and down)' : h ? 'Horizontal (across)' : 'None';
};
const SYM_OPTIONS = ['Vertical (up and down)', 'Horizontal (across)', 'Both', 'None'];

// ---------- reflection on a grid (2Gp.02, 3Gp.02) ----------

export const GRID = 6;
export const cellName = ([r, c]: Cell): string => `${'ABCDEF'[c]}${r + 1}`;
export const reflectCell = ([r, c]: Cell, axis: Axis): Cell => (axis === 'vertical' ? [r, GRID - 1 - c] : [GRID - 1 - r, c]);
/** How many squares a cell is from the mirror line in the middle. */
export const mirrorDistance = ([r, c]: Cell, axis: Axis): number => { const v = axis === 'vertical' ? c : r; return v < GRID / 2 ? GRID / 2 - v : v - GRID / 2 + 1; };

// ---------- questions ----------

const SAME = 'Yes, just turned';
const DIFFERENT = 'No, a different shape';

// 1Gg.07: is the second shape the first one turned?
const sameTurned: Maker = rng => {
  const name = pick(rng, SHAPE_NAMES);
  const same = rng() < 0.5;
  const other = same ? name : pick(rng, SHAPE_NAMES.filter(n => n !== name));
  const a = turnCells(SOLIDS[name], randInt(rng, 0, 3));
  const b = turnCells(SOLIDS[other], same ? randInt(rng, 1, 3) : randInt(rng, 0, 3));
  return { kind: 'sameTurned', view: { type: 'pair', a, b }, prompt: 'Is the second shape the same as the first one, just turned round?',
    target: same ? SAME : DIFFERENT, options: [SAME, DIFFERENT],
    tip: 'Turn the first shape round in your mind. Does it fit the second one?',
    note: same ? 'It is the same shape, only turned round. Turning does not change a shape.' : 'It is a different shape. Turning the first one round would not make it look like the second.' };
};

// 1Gg.07: name a shape that has been turned.
const nameTurned: Maker = rng => {
  const name = pick(rng, SHAPE_NAMES);
  return { kind: 'nameTurned', view: { type: 'single', cells: turnCells(SOLIDS[name], randInt(rng, 0, 3)) },
    prompt: 'This shape has been turned round. Which shape is it?', target: name, options: shuffle(rng, SHAPE_NAMES),
    tip: 'Turn it round in your mind until it is the right way up.',
    note: `Turned round, it is still the ${inSentence(name)}. A turned shape is the same shape.` };
};

// 2Gg.09 and 3Gg.09: is the dashed line a line of symmetry?
const symLine: Maker = (rng, stage) => {
  const wantYes = rng() < 0.5;
  const choices = (POOL[stage] ?? POOL[2]).flatMap(rows => (['vertical', 'horizontal'] as Axis[]).map(axis => ({ rows, axis })))
    .filter(x => hasSymmetry(x.rows, x.axis) === wantYes);
  const { rows, axis } = pick(rng, choices);
  return { kind: 'symLine', view: { type: 'sym', rows, line: axis }, prompt: 'Is the dashed line a line of symmetry?',
    target: wantYes ? 'Yes' : 'No', options: ['Yes', 'No'],
    tip: 'Imagine folding the shape along the dashed line. Do the two halves fit on top of each other?',
    note: wantYes ? 'Fold it along the dashed line and both halves match. So it is a line of symmetry.' : 'Fold it along the dashed line and the halves do not match. So it is not a line of symmetry.' };
};

// 2Gg.09 and 3Gg.09: which lines of symmetry does the shape have?
const symWhich: Maker = (rng, stage) => {
  const rows = pick(rng, POOL[stage] ?? POOL[2]);
  const target = symmetryName(rows);
  return { kind: 'symWhich', view: { type: 'sym', rows }, prompt: 'Which lines of symmetry does this shape have?', target, options: SYM_OPTIONS,
    tip: 'Imagine folding it up and down, then across. When do the halves match?',
    note: target === 'Both' ? 'It matches when folded up and down, and when folded across. It has both lines.'
      : target === 'None' ? 'The halves never match, up and down or across. It has no line of symmetry.'
      : `It only matches when folded ${target === SYM_OPTIONS[0] ? 'up and down' : 'across'}. It has one line of symmetry.` };
};

// 2Gg.10: how many times does the shape repeat in a whole turn?
const turnRepeat: Maker = rng => {
  const n = randInt(rng, 2, 6);
  const options = [n, ...shuffle(rng, [2, 3, 4, 5, 6].filter(x => x !== n)).slice(0, 3)].sort((a, b) => a - b).map(String);
  return { kind: 'turnRepeat', view: { type: 'petals', n, rot: randInt(rng, 0, 11) * 15 },
    prompt: 'This shape turns all the way round, one whole turn. How many times does it look the same?', target: String(n), options,
    tip: 'Count the matching parts. Each one is a place where the shape looks the same again.',
    note: `It has ${n} matching parts, so it looks the same ${n} times in a whole turn.` };
};

// 2Gp.02 and 3Gp.02: where is the reflection of the dot?
const reflectPoint: Maker = (rng, stage) => {
  const axis: Axis = stage === 3 ? pick(rng, ['vertical', 'horizontal'] as Axis[]) : 'vertical';
  const dot: Cell = [randInt(rng, 0, GRID - 1), randInt(rng, 0, GRID - 1)];
  const mirror = reflectCell(dot, axis);
  const [r, c] = dot;
  const shift: Cell[] = axis === 'vertical' ? [[mirror[0], mirror[1] + 1], [mirror[0], mirror[1] - 1]] : [[mirror[0] + 1, mirror[1]], [mirror[0] - 1, mirror[1]]];
  const otherWay: Cell = axis === 'vertical' ? [GRID - 1 - r, c] : [r, GRID - 1 - c];
  const wrong: Cell[] = [otherWay, [GRID - 1 - r, GRID - 1 - c] as Cell, ...shift]
    .filter(([y, x]) => y >= 0 && y < GRID && x >= 0 && x < GRID);
  const names = [...new Set(wrong.map(cellName))].filter(n => n !== cellName(mirror) && n !== cellName(dot));
  const target = cellName(mirror), d = mirrorDistance(dot, axis);
  return { kind: 'reflectPoint', view: { type: 'mirror', axis, dot },
    prompt: `The dot is at ${cellName(dot)}. The dashed line is a mirror. Where is the reflection of the dot?`,
    target, options: shuffle(rng, [target, ...names.slice(0, 3)]),
    tip: 'The reflection is the same distance from the mirror as the dot, on the other side.',
    note: `${cellName(dot)} is ${d} square${d === 1 ? '' : 's'} from the mirror. The reflection is ${d} square${d === 1 ? '' : 's'} on the other side, at ${target}.` };
};

const MAKERS: Record<number, Maker[]> = {
  1: [sameTurned, sameTurned, nameTurned, nameTurned],
  2: [symLine, symLine, symWhich, symWhich, turnRepeat, turnRepeat, reflectPoint, reflectPoint],
  3: [symLine, symLine, symWhich, symWhich, reflectPoint, reflectPoint, reflectPoint],
};

const keyOf = (q: Omit<MirrorQuestion, 'id'>) => `${q.prompt}|${JSON.stringify(q.view)}|${q.target}`;

function generateQuestions(stage: Stage, count: number, rng: Rng): MirrorQuestion[] {
  const makers = MAKERS[stage] ?? MAKERS[2];
  const seen: string[] = [];
  const out: MirrorQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const q = drawFresh(seen, () => pick(rng, makers)(rng, stage), keyOf);
    out.push({ id: `q${i + 1}`, ...q });
  }
  return out;
}

/** Fresh questions for the Explore "Show me" demo (not scored, not seeded). */
export const sampleMirrorQuestions = (stage: Stage, count = 4): MirrorQuestion[] => generateQuestions(stage, count, Math.random);

export const mirrorMovePack: ContentPack<MirrorQuestion, string | null> = {
  generateQuestions,
  check(q, answer) {
    if (answer === null) return { correct: false, hint: 'Tap an answer first!' };
    return answer === q.target ? { correct: true } : { correct: false, hint: q.tip };
  },
  explain(q, answer) {
    return { why: answer === null ? 'No answer was picked yet.' : `You picked ${answer}.`, how: q.note };
  },
};
