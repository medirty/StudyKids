// Plain helpers used by both the engine and the content pack (no questions or answers here).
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
