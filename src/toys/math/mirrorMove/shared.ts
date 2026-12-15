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
/** How many squares a cell is from the mirror line in the middle. */
export const mirrorDistance = ([r, c]: Cell, axis: Axis): number => { const v = axis === 'vertical' ? c : r; return v < GRID / 2 ? GRID / 2 - v : v - GRID / 2 + 1; };
