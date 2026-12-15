import type { ContentPack, Question, Rng, Stage } from '../../core/types';
import { drawFresh, pick, randInt, shuffle } from '../../core/rng';

export type AreaKind = 'word' | 'areaGrid' | 'perimGrid' | 'perimSides' | 'whichArea' | 'whichPerim';
/** A grid picture: `cells` are the shaded squares as "row,col". */
export interface GridView { rows: number; cols: number; cells: string[] }
/** Every question is a short list of choices. `tip` is a soft nudge (no new numbers), `note` the explanation. */
export type AreaQuestion = Question & { kind: AreaKind; target: string; options: string[]; tip: string; note: string; grid?: GridView };

type Maker = (rng: Rng) => Omit<AreaQuestion, 'id'>;

export const rectCells = (w: number, h: number): string[] => {
  const out: string[] = [];
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) out.push(`${r},${c}`);
  return out;
};
/** Unit sides on the edge of a shape made of grid squares. */
export function perimeterOf(cells: string[]): number {
  const set = new Set(cells);
  let n = 0;
  for (const k of cells) {
    const [r, c] = k.split(',').map(Number);
    for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) if (!set.has(`${r + dr},${c + dc}`)) n++;
  }
  return n;
}

const numOptions = (rng: Rng, answer: number, wrong: number[]): string[] =>
  shuffle(rng, [answer, ...shuffle(rng, [...new Set(wrong)].filter(w => w !== answer && w > 0)).slice(0, 3)].map(String));

// 3Gg.03: the two words.
const word: Maker = rng => {
  const q = pick(rng, [
    { prompt: 'Which word means the distance all the way around a shape?', target: 'Perimeter', note: 'Perimeter is the distance around the edge of a shape.' },
    { prompt: 'Which word means the space inside a shape?', target: 'Area', note: 'Area is the space inside a shape. We count squares to find it.' },
    { prompt: 'You count the squares inside a shape. What do you find?', target: 'Area', note: 'Counting the squares inside gives the area.' },
    { prompt: 'You walk around the edge of a garden. What do you find?', target: 'Perimeter', note: 'Walking around the edge shows the perimeter.' },
  ]);
  return { kind: 'word', prompt: q.prompt, target: q.target, options: shuffle(rng, ['Perimeter', 'Area']), tip: 'Perimeter is the edge. Area is the inside.', note: q.note };
};

// 3Gg.04: area on a grid, for rectangles and L-shapes.
const areaGrid: Maker = rng => {
  const cols = randInt(rng, 2, 6), rows = randInt(rng, 2, 4);
  const notch = rng() < 0.4 && cols >= 3 && rows >= 3;
  let cells = rectCells(cols, rows), area = cols * rows, note = `${cols} squares across and ${rows} rows: ${cols} × ${rows} = ${area} squares.`;
  if (notch) {
    const a = randInt(rng, 1, cols - 1), b = randInt(rng, 1, rows - 1);
    cells = cells.filter(k => { const [r, c] = k.split(',').map(Number); return !(r < b && c >= cols - a); });
    area = cols * rows - a * b;
    note = `The whole block is ${cols} × ${rows} = ${cols * rows}. Take away the ${a * b} empty squares. ${area} squares are shaded.`;
  }
  return { kind: 'areaGrid', grid: { rows, cols, cells }, prompt: 'How many squares does the shaded shape cover?', target: String(area),
    options: numOptions(rng, area, [area + 1, area - 1, area + 2, area - 2, perimeterOf(cells)]),
    tip: 'Count the shaded squares one by one. Do not miss any.', note: `${note} The area is ${area} squares.` };
};

// 3Gg.03, 3Gg.04: perimeter on a grid.
const perimGrid: Maker = rng => {
  const cols = randInt(rng, 2, 6), rows = randInt(rng, 2, 4), p = 2 * (cols + rows);
  return { kind: 'perimGrid', grid: { rows, cols, cells: rectCells(cols, rows) }, prompt: 'Each square side is 1 unit. What is the perimeter of the shaded rectangle?', target: String(p),
    options: numOptions(rng, p, [cols * rows, cols + rows, p + 2, p - 2, p + 1]),
    tip: 'Walk around the edge and count every side of a square once.', note: `${cols} + ${rows} + ${cols} + ${rows} = ${p}. The perimeter is ${p} units.` };
};

const ensure = (rng: Rng, answer: string, wrong: string[]): string[] => shuffle(rng, [answer, ...shuffle(rng, [...new Set(wrong)]).slice(0, 3)]);

// 3Gg.03: perimeter from side lengths.
const perimSides: Maker = rng => {
  if (rng() < 0.35) {
    const s = randInt(rng, 2, 9), p = 4 * s;
    return { kind: 'perimSides', prompt: `A square has sides of ${s} cm. What is its perimeter?`, target: `${p} cm`,
      options: ensure(rng, `${p} cm`, [2 * s, s * s, p + 2, p - 2].filter(v => v > 0 && v !== p).map(v => `${v} cm`)),
      tip: 'All the sides of a square are the same. Add every side.', note: `${s} + ${s} + ${s} + ${s} = ${p}. The perimeter is ${p} cm.` };
  }
  const l = randInt(rng, 3, 9), w = randInt(rng, 2, l - 1), p = 2 * (l + w);
  return { kind: 'perimSides', prompt: `A rectangle is ${l} cm long and ${w} cm wide. What is its perimeter?`, target: `${p} cm`,
    options: ensure(rng, `${p} cm`, [l + w, l * w, p + 2, p - 2].filter(v => v > 0 && v !== p).map(v => `${v} cm`)),
    tip: 'A rectangle has two long and two short sides. Add every side.', note: `${l} + ${w} + ${l} + ${w} = ${p}. The perimeter is ${p} cm.` };
};

// 3Gg.04: which rectangle (squares across by squares down) has this area or perimeter.
const which = (kind: 'whichArea' | 'whichPerim'): Maker => rng => {
  const val = (w: number, h: number) => (kind === 'whichArea' ? w * h : 2 * (w + h));
  for (;;) {
    const w = randInt(rng, 2, 6), h = randInt(rng, 2, 5), v = val(w, h);
    const wrong: [number, number][] = [];
    for (let t = 0; t < 40 && wrong.length < 3; t++) {
      const a = randInt(rng, 1, 7), b = randInt(rng, 1, 6);
      if (val(a, b) !== v && !wrong.some(([x, y]) => val(x, y) === val(a, b) || (x === a && y === b) || (x === b && y === a))) wrong.push([a, b]);
    }
    if (wrong.length < 3) continue;
    const name = (a: number, b: number) => `${a} by ${b}`;
    return { kind, prompt: kind === 'whichArea' ? `Which rectangle covers ${v} squares? (squares across by squares down)` : `Which rectangle has a perimeter of ${v} units? (squares across by squares down)`,
      target: name(w, h), options: shuffle(rng, [name(w, h), ...wrong.map(([a, b]) => name(a, b))]),
      tip: kind === 'whichArea' ? 'Try each one. Multiply across by down, or count the squares.' : 'Try each one. Add all four sides.',
      note: kind === 'whichArea' ? `${w} by ${h} means ${w} across and ${h} down: ${w} × ${h} = ${v} squares.` : `${w} + ${h} + ${w} + ${h} = ${v} units.` };
  }
};

const MAKERS: Partial<Record<Stage, Maker[]>> = {
  3: [word, areaGrid, areaGrid, perimGrid, perimGrid, perimSides, perimSides, which('whichArea'), which('whichPerim')],
};

const keyOf = (q: Omit<AreaQuestion, 'id'>) => `${q.prompt}|${q.grid ? `${q.grid.cols}x${q.grid.rows}:${q.grid.cells.length}` : ''}|${q.target}`;

function generateQuestions(stage: Stage, count: number, rng: Rng): AreaQuestion[] {
  const makers = MAKERS[stage] ?? MAKERS[3]!;
  const seen: string[] = [];
  const out: AreaQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const q = drawFresh(seen, () => pick(rng, makers)(rng), keyOf);
    out.push({ id: `q${i + 1}`, ...q });
  }
  return out;
}

/** Fresh questions for the Explore "Show me" demo (not scored, not seeded). */
export const sampleAreaQuestions = (stage: Stage, count = 4): AreaQuestion[] => generateQuestions(stage, count, Math.random);

export const areaPerimeterPack: ContentPack<AreaQuestion, string | null> = {
  generateQuestions,
  check(q, answer) {
    if (answer === null) return { correct: false, hint: 'Tap an answer first!' };
    return answer === q.target ? { correct: true } : { correct: false, hint: q.tip };
  },
  explain(q, answer) {
    return { why: answer === null ? 'No answer was picked yet.' : `You picked ${answer}.`, how: q.note };
  },
};
