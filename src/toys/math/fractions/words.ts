export const DENOMINATORS = [2, 3, 4, 5, 6, 8, 10];

const NUM_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const PART_NAMES: Record<number, [string, string]> = {
  2: ['half', 'halves'], 3: ['third', 'thirds'], 4: ['quarter', 'quarters'], 5: ['fifth', 'fifths'],
  6: ['sixth', 'sixths'], 8: ['eighth', 'eighths'], 10: ['tenth', 'tenths'],
};

const partName = (den: number, n: number) => PART_NAMES[den][n === 1 ? 0 : 1];

/** 3/4 -> "three quarters". */
export function fractionWords(num: number, den: number): string {
  return `${NUM_WORDS[num]} ${partName(den, num)}`;
}
