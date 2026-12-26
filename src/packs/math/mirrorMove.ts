import type { ContentPack, Question, Rng, Stage } from '../../core/types';
import { drawFresh, pick, randInt, shuffle } from '../../core/rng';
import {
  GRID, SHAPE_NAMES, SOLIDS, cellName, hasSymmetry, inSentence, lineName, matchesAcross, mirrorDistance, reflectCell, symShape, turnCells,
  type Axis, type Cell, type MirrorLine,
} from '../../toys/math/mirrorMove/shared';

export { GRID, SHAPE_NAMES, SOLIDS, cellName, hasSymmetry, inSentence, mirrorDistance, reflectCell, turnCells, type Axis, type Cell };
export type MirrorKind = 'sameTurned' | 'nameTurned' | 'symLine' | 'symWhich' | 'turnRepeat' | 'reflectPoint' | 'paintHalf' | 'findLine';
/**
 * What the picture shows.
 * pair: two shapes side by side (first, second). single: one shape.
 * sym: a pattern of squares, with a dashed line if `line` is set.
 * petals: a flower of `n` petals, turned by `rot` degrees.
 * mirror: a 6 by 6 grid with a mirror line down or across the middle and one dot.
 * half: the grid with a mirror line in the middle and one side painted.
 * lines: the grid with a painted shape and some lines that could be its line of symmetry.
 */
export type MirrorView =
  | { type: 'pair'; a: Cell[]; b: Cell[] }
  | { type: 'single'; cells: Cell[] }
  | { type: 'sym'; rows: string[]; line?: Axis }
  | { type: 'petals'; n: number; rot: number }
  | { type: 'mirror'; axis: Axis; dot: Cell }
  | { type: 'half'; axis: Axis; cells: Cell[] }
  | { type: 'lines'; cells: Cell[]; lines: MirrorLine[] };
export type MirrorQuestion = Question & { kind: MirrorKind; target: string; options: string[]; tip: string; note: string; view: MirrorView };

type Maker = (rng: Rng, stage: Stage) => Omit<MirrorQuestion, 'id'>;

// ---------- lines of symmetry (2Gg.09) ----------

const transpose = (rows: string[]): string[] => [...rows[0]].map((_, c) => rows.map(r => r[c]).join(''));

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
const POOL: string[][] = [...BASE, ...BASE.map(transpose)];

export const symmetryName = (rows: string[]): string => {
  const v = hasSymmetry(rows, 'vertical'), h = hasSymmetry(rows, 'horizontal');
  return v && h ? 'Both' : v ? 'Vertical (up and down)' : h ? 'Horizontal (across)' : 'None';
};
const SYM_OPTIONS = ['Vertical (up and down)', 'Horizontal (across)', 'Both', 'None'];

// ---------- questions ----------

const SAME = 'It fits';
const DIFFERENT = 'No fit';

// 1Gg.07: does the block (b) fit the hole (a) when it is turned?
const sameTurned: Maker = rng => {
  const name = pick(rng, SHAPE_NAMES);
  const same = rng() < 0.5;
  const other = same ? name : pick(rng, SHAPE_NAMES.filter(n => n !== name));
  const a = turnCells(SOLIDS[name], randInt(rng, 0, 3));
  const b = turnCells(SOLIDS[other], same ? randInt(rng, 1, 3) : randInt(rng, 0, 3));
  return { kind: 'sameTurned', view: { type: 'pair', a, b }, prompt: 'Can the blue block fit the hole, if you turn it?',
    target: same ? SAME : DIFFERENT, options: [SAME, DIFFERENT],
    tip: 'Turn the block round in your mind. Can it match the hole?',
    note: same ? 'It is the same shape, only turned round. Turning does not change a shape.' : 'It is a different shape. Turning the block round will never make it fit.' };
};

// 1Gg.07: name a shape that has been turned.
const nameTurned: Maker = rng => {
  const name = pick(rng, SHAPE_NAMES);
  return { kind: 'nameTurned', view: { type: 'single', cells: turnCells(SOLIDS[name], randInt(rng, 0, 3)) },
    prompt: 'Where does this block belong? Tap its box.', target: name, options: shuffle(rng, SHAPE_NAMES),
    tip: 'Turn it round in your mind until it is the right way up.',
    note: `Turned round, it is still the ${inSentence(name)}. A turned shape is the same shape.` };
};

// 2Gg.09: is the dashed line a line of symmetry?
const symLine: Maker = rng => {
  const wantYes = rng() < 0.5;
  const choices = POOL.flatMap(rows => (['vertical', 'horizontal'] as Axis[]).map(axis => ({ rows, axis })))
    .filter(x => hasSymmetry(x.rows, x.axis) === wantYes);
  const { rows, axis } = pick(rng, choices);
  return { kind: 'symLine', view: { type: 'sym', rows, line: axis }, prompt: 'Is the red line a line of symmetry?',
    target: wantYes ? 'Yes' : 'No', options: ['Yes', 'No'],
    tip: 'Imagine folding the shape along the red line. Do the two halves fit on top of each other?',
    note: wantYes ? 'Fold it along the red line and both halves match. So it is a line of symmetry.' : 'Fold it along the red line and the halves do not match. So it is not a line of symmetry.' };
};

// 2Gg.09: which lines of symmetry does the shape have?
const symWhich: Maker = rng => {
  const rows = pick(rng, POOL);
  const target = symmetryName(rows);
  return { kind: 'symWhich', view: { type: 'sym', rows }, prompt: 'Switch on every line of symmetry. There may be none.', target, options: SYM_OPTIONS,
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
    prompt: 'The pinwheel makes one whole turn. How many times does it look the same?', target: String(n), options,
    tip: 'Count the blades. Each one is a place where it looks the same again.',
    note: `It has ${n} matching blades, so it looks the same ${n} times in a whole turn.` };
};

// 2Gp.02: where is the reflection of the dot?
const reflectPoint: Maker = rng => {
  const axis: Axis = 'vertical';
  const dot: Cell = [randInt(rng, 0, GRID - 1), randInt(rng, 0, GRID - 1)];
  const mirror = reflectCell(dot, axis);
  const [r, c] = dot;
  const shift: Cell[] = [[mirror[0], mirror[1] + 1], [mirror[0], mirror[1] - 1]];
  const otherWay: Cell = [GRID - 1 - r, c];
  const wrong: Cell[] = [otherWay, [GRID - 1 - r, GRID - 1 - c] as Cell, ...shift]
    .filter(([y, x]) => y >= 0 && y < GRID && x >= 0 && x < GRID);
  const names = [...new Set(wrong.map(cellName))].filter(n => n !== cellName(mirror) && n !== cellName(dot));
  const target = cellName(mirror), d = mirrorDistance(dot, axis);
  return { kind: 'reflectPoint', view: { type: 'mirror', axis, dot },
    prompt: `The frog is at ${cellName(dot)}. The orange line is a mirror. Tap the square where you see the frog in the mirror.`,
    target, options: shuffle(rng, [target, ...names.slice(0, 3)]),
    tip: 'The reflection is the same distance from the mirror as the frog, on the other side.',
    note: `${cellName(dot)} is ${d} square${d === 1 ? '' : 's'} from the mirror. The reflection is ${d} square${d === 1 ? '' : 's'} on the other side, at ${target}.` };
};

const names = (cells: Cell[]) => cells.map(cellName).sort().join(' ');
const someAxis = (rng: Rng): Axis => pick(rng, ['vertical', 'horizontal'] as Axis[]);

// 3Gp.02: paint the reflection of a whole shape.
const paintHalf: Maker = rng => {
  const axis = someAxis(rng), v = axis === 'vertical', middle = GRID / 2;
  const shape = symShape(rng, axis, middle);
  const given = shape.filter(([r, c]) => (v ? c : r) < middle), missing = shape.filter(([r, c]) => (v ? c : r) >= middle);
  const slid = given.map(([r, c]): Cell => (v ? [r, c + middle] : [r + middle, c]));
  const target = names(missing);
  return { kind: 'paintHalf', view: { type: 'half', axis, cells: given }, prompt: 'Paint the other half, so both sides of the red line match.',
    target, options: shuffle(rng, [...new Set([target, names(missing.slice(1)), names(missing.slice(0, -1)), names(slid)])]),
    tip: 'Each painted square has a partner the same distance from the line, on the other side.',
    note: 'The red line is a mirror. Every square has a partner the same distance away on the other side.' };
};

// 3Gg.09: which line is the line of symmetry?
const findLine: Maker = rng => {
  const right: MirrorLine = { axis: someAxis(rng), at: randInt(rng, 2, 4) };
  const cells = symShape(rng, right.axis, right.at);
  const others = (['vertical', 'horizontal'] as Axis[]).flatMap(axis => [1, 2, 3, 4, 5].map((at): MirrorLine => ({ axis, at })))
    .filter(line => !matchesAcross(cells, line));
  const lines = [right, ...shuffle(rng, others).slice(0, 3)].sort((a, b) => a.axis.localeCompare(b.axis) || a.at - b.at);
  return { kind: 'findLine', view: { type: 'lines', cells, lines }, prompt: 'Where is the line of symmetry? Tap its mirror.',
    target: lineName(right), options: lines.map(lineName),
    tip: 'Imagine folding the page along a line. Do the two halves fit on top of each other?',
    note: `Fold along ${lineName(right)} and both halves match.` };
};

const MAKERS: Record<number, Maker[]> = {
  1: [sameTurned, sameTurned, nameTurned, nameTurned],
  2: [symLine, symLine, symWhich, symWhich, turnRepeat, turnRepeat, reflectPoint, reflectPoint],
  3: [paintHalf, findLine],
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


export const mirrorMovePack: ContentPack<MirrorQuestion, string | null> = {
  generateQuestions,
  check(q, answer) {
    if (answer === null) return { correct: false, hint: 'Tap an answer first!' };
    return answer === q.target ? { correct: true } : { correct: false, hint: q.tip };
  },
  explain(q, answer) {
    const picked = q.kind === 'paintHalf' ? `painted ${answer?.split(' ').length} squares` : `picked ${answer}`;
    return { why: answer === null ? 'No answer was picked yet.' : `You ${picked}.`, how: q.note };
  },
};
