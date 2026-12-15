// Plain helpers used by both the engine and the content pack (no questions or answers here).
export type SpinColour = 'Red' | 'Blue' | 'Green' | 'Yellow';
export const SPIN_COLOURS: SpinColour[] = ['Red', 'Blue', 'Green', 'Yellow'];
export const COLOUR_HEX: Record<SpinColour, string> = { Red: '#EF4444', Blue: '#3B82F6', Green: '#22C55E', Yellow: '#FACC15' };
export const COLOUR_DOT: Record<SpinColour, string> = { Red: '🔴', Blue: '🔵', Green: '🟢', Yellow: '🟡' };

export const CHANCE_WORDS = ['will', 'will not', 'might'];

/** What a spinner does for one colour: it will land on it, will not, or might. */
export const chanceWord = (sectors: SpinColour[], c: SpinColour): 'will' | 'will not' | 'might' => {
  const n = sectors.filter(s => s === c).length;
  return n === 0 ? 'will not' : n === sectors.length ? 'will' : 'might';
};

/** True when the row repeats with a short rule (it is "regular"). */
export const isRegular = (items: string[]): boolean => [1, 2, 3, 4].some(p => items.every((x, i) => i < p || x === items[i - p]));

export const SEQ_PICTURES = ['🔴', '🔵', '🟢', '🟡', '⭐', '🌙'];

export const REGULAR_ROWS: string[][] = [
  ['🔴', '🔵', '🔴', '🔵', '🔴', '🔵', '🔴', '🔵'],
  ['⭐', '⭐', '🌙', '⭐', '⭐', '🌙', '⭐', '⭐', '🌙'],
  ['🟢', '🟡', '🔴', '🟢', '🟡', '🔴', '🟢', '🟡', '🔴'],
];
export const RANDOM_ROWS: string[][] = [
  ['🔴', '🔵', '🔵', '🔴', '🔴', '🔴', '🔵', '🔴'],
  ['⭐', '🌙', '🌙', '🌙', '⭐', '🌙', '⭐', '⭐'],
  ['🟢', '🔴', '🟡', '🟡', '🟢', '🔴', '🔴', '🟢'],
];
