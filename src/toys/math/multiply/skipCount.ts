/** Count in b's, a times: (4, 3) -> 3, 6, 9, 12. */
export function skipCount(a: number, b: number): number[] {
  return Array.from({ length: a }, (_, i) => b * (i + 1));
}
