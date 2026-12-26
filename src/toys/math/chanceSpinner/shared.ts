// Plain helpers used by both the engine and the content pack (no questions or answers here).
export type SpinColour = 'Red' | 'Blue' | 'Green' | 'Yellow';
export const SPIN_COLOURS: SpinColour[] = ['Red', 'Blue', 'Green', 'Yellow'];
export const COLOUR_HEX: Record<SpinColour, string> = { Red: '#f0635a', Blue: '#5aaef0', Green: '#6cc655', Yellow: '#ffd23f' };

export const CHANCE_WORDS = ['will', 'will not', 'might'];

/** What a spinner does for one colour: it will land on it, will not, or might. */
export const chanceWord = (sectors: SpinColour[], c: SpinColour): 'will' | 'will not' | 'might' => {
  const n = sectors.filter(s => s === c).length;
  return n === 0 ? 'will not' : n === sectors.length ? 'will' : 'might';
};

/** True when the row repeats with a short rule (it is "regular"). */
export const isRegular = (items: string[]): boolean => [1, 2, 3, 4].some(p => items.every((x, i) => i < p || x === items[i - p]));

/** Rows with no rule, written with two placeholder colours. */
export const RANDOM_ROWS = ['abbaaaba', 'aabababb', 'abaaabba'];
