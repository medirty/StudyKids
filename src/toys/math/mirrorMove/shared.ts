// Plain helpers used by both the engine and the content pack (no questions or answers here).
export type Cell = [number, number]; // [row, column]
export type Axis = 'vertical' | 'horizontal';

// turning shapes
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

// lines of symmetry
/** A vertical line goes up and down (left and right halves match). A horizontal line goes across (top and bottom match). */
export const hasSymmetry = (rows: string[], axis: Axis): boolean =>
  axis === 'vertical' ? rows.every(r => r === [...r].reverse().join('')) : rows.every((r, i) => r === rows[rows.length - 1 - i]);

// reflection on a grid
export const GRID = 6;
export const cellName = ([r, c]: Cell): string => `${'ABCDEF'[c]}${r + 1}`;
export const reflectCell = ([r, c]: Cell, axis: Axis): Cell => (axis === 'vertical' ? [r, GRID - 1 - c] : [GRID - 1 - r, c]);
/** A line between two squares: `at` squares from the left (vertical) or from the top (horizontal). */
export interface MirrorLine { axis: Axis; at: number }
export const flipCell = ([r, c]: Cell, axis: Axis, at: number): Cell => (axis === 'vertical' ? [r, 2 * at - 1 - c] : [2 * at - 1 - r, c]);
export const matchesAcross = (cells: Cell[], { axis, at }: MirrorLine): boolean => {
  const have = new Set(cells.map(cellName));
  return cells.every(cell => { const [r, c] = flipCell(cell, axis, at); return r >= 0 && r < GRID && c >= 0 && c < GRID && have.has(cellName([r, c])); });
};
export const lineName = ({ axis, at }: MirrorLine): string => `the ${axis === 'vertical' ? 'up and down' : 'across'} line after square ${at}`;
/** A random shape with half of it on each side of the line. */
export function symShape(random: () => number, axis: Axis, at: number): Cell[] {
  const whole = (n: number) => Math.floor(random() * n);
  const width = Math.min(at, GRID - at, 2 + whole(2)), length = 2 + whole(3), start = whole(GRID - length + 1);
  const cells: Cell[] = [];
  for (let i = start; i < start + length; i++) {
    const steps = [...Array(width).keys()].filter(() => random() < 0.55);
    for (const d of steps.length ? steps : [whole(width)]) {
      const near: Cell = axis === 'vertical' ? [i, at - 1 - d] : [at - 1 - d, i];
      cells.push(near, flipCell(near, axis, at));
    }
  }
  return cells;
}

/** How many squares a cell is from the mirror line in the middle. */
export const mirrorDistance = ([r, c]: Cell, axis: Axis): number => { const v = axis === 'vertical' ? c : r; return v < GRID / 2 ? GRID / 2 - v : v - GRID / 2 + 1; };
