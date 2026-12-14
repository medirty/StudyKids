// Shared words and data for Measure It (used by the engine and the content pack).
export type Family = 'length' | 'mass' | 'capacity';
export const FAMILIES: Family[] = ['length', 'mass', 'capacity'];
export const FAMILY_NAME: Record<Family, string> = { length: 'Length', mass: 'Mass', capacity: 'Capacity' };

/** Things from smallest to biggest, for comparing. */
export const LADDERS: Record<Family, string[]> = {
  length: ['an ant', 'a pencil', 'a book', 'a bed', 'a bus', 'a football pitch'],
  mass: ['a feather', 'an apple', 'a book', 'a dog', 'a car', 'an elephant'],
  capacity: ['a spoon', 'a cup', 'a bottle', 'a bucket', 'a bath', 'a swimming pool'],
};

/** A picture for each thing, so children can see it. */
export const EMOJI: Record<string, string> = {
  'an ant': '🐜', 'a pencil': '✏️', 'a book': '📖', 'a bed': '🛏️', 'a bus': '🚌', 'a football pitch': '🏟️',
  'a feather': '🪶', 'an apple': '🍎', 'a dog': '🐕', 'a car': '🚗', 'an elephant': '🐘',
  'a spoon': '🥄', 'a cup': '☕', 'a bottle': '🍼', 'a bucket': '🪣', 'a bath': '🛁', 'a swimming pool': '🏊',
  'a big balloon': '🎈', 'a small stone': '🪨', 'a bag of feathers': '🪶', 'a bag of sand': '🏖️',
  'a big sponge': '🧽', 'a small rock': '🪨', 'a fluffy pillow': '🛌', 'a brick': '🧱',
};
export const TOOL_EMOJI: Record<string, string> = { ruler: '📏', scales: '⚖️', 'measuring jug': '🫗', thermometer: '🌡️' };

/** Grade 2 names the family and what it means. */
export const DEFINE: Record<Family, string> = {
  length: 'Length is how long or how tall something is.',
  mass: 'Mass is how much stuff is inside something.',
  capacity: 'Capacity is the most a container can hold.',
};

/** Grade 1 says the same thing with everyday words. */
export const DEFINE1: Record<Family, string> = {
  length: 'Length tells how long or how tall something is. We say longer and shorter.',
  mass: 'Mass tells how heavy something is. We say heavier and lighter.',
  capacity: 'Capacity tells how much a container holds. We say holds more and holds less.',
};

/** What the letters mean. */
export const UNIT_NAME: Record<Unit, { name: string; example: string }> = {
  cm: { name: 'centimetre', example: 'A paper clip is about 3 cm long.' },
  m: { name: 'metre', example: 'A door is about 2 m tall.' },
  km: { name: 'kilometre', example: 'You can walk about 5 km in one hour.' },
  g: { name: 'gram', example: 'A coin is about 5 g.' },
  kg: { name: 'kilogram', example: 'A bag of sugar is 1 kg.' },
  ml: { name: 'millilitre', example: 'A teaspoon holds about 5 ml.' },
  l: { name: 'litre', example: 'A bottle of milk holds about 1 l.' },
};

/** The words for comparing. Grade 1 uses everyday words; grade 2 uses "mass" and "capacity". */
export interface CompareWords { qHi: string; qLo: string; nHi: string; nLo: string }
export function compareWords(f: Family, stage: number): CompareWords {
  if (f === 'length') return { qHi: 'is longer', qLo: 'is shorter', nHi: 'is longer than', nLo: 'is shorter than' };
  if (f === 'mass') {
    return stage <= 1
      ? { qHi: 'is heavier', qLo: 'is lighter', nHi: 'is heavier than', nLo: 'is lighter than' }
      : { qHi: 'has more mass', qLo: 'has less mass', nHi: 'has more mass than', nLo: 'has less mass than' };
  }
  return stage <= 1
    ? { qHi: 'holds more', qLo: 'holds less', nHi: 'holds more than', nLo: 'holds less than' }
    : { qHi: 'has the greater capacity', qLo: 'has the smaller capacity', nHi: 'has a greater capacity than', nLo: 'has a smaller capacity than' };
}

/** Pairs where the small thing has the most mass (mass is how much stuff is inside). */
export const MASS_PAIRS: { light: string; heavy: string }[] = [
  { light: 'a big balloon', heavy: 'a small stone' },
  { light: 'a bag of feathers', heavy: 'a bag of sand' },
  { light: 'a big sponge', heavy: 'a small rock' },
  { light: 'a fluffy pillow', heavy: 'a brick' },
];

/** What we use to measure, with jobs for each tool. */
export const TOOLS: { tool: string; does: string; jobs: string[] }[] = [
  { tool: 'ruler', does: 'A ruler measures how long something is.', jobs: ['how long a desk is', 'how tall you are', 'how wide a book is'] },
  { tool: 'scales', does: 'Scales measure how heavy something is.', jobs: ['how heavy a bag is', 'how heavy an apple is', 'how heavy a cat is'] },
  { tool: 'measuring jug', does: 'A measuring jug measures how much a container holds.', jobs: ['how much water a bottle holds', 'how much juice is in a jug', 'how much milk is in a cup'] },
  { tool: 'thermometer', does: 'A thermometer measures how hot or cold something is.', jobs: ['how hot the weather is', 'how hot a drink is', 'how cold a fridge is'] },
];

export type Unit = 'cm' | 'm' | 'km' | 'g' | 'kg' | 'ml' | 'l';
export const FAMILY_UNITS: Record<Family, Unit[]> = { length: ['cm', 'm', 'km'], mass: ['g', 'kg'], capacity: ['ml', 'l'] };
export const UNIT_RULE: Record<Family, string> = {
  length: 'Use cm (centimetres) for small things, m (metres) for bigger things, and km (kilometres) for far away.',
  mass: 'Use g (grams) for light things and kg (kilograms) for heavy things.',
  capacity: 'Use ml (millilitres) for small amounts and l (litres) for big amounts.',
};
/** How things are in real life, so children can guess the number and the unit. */
export interface Thing { fam: Family; q: string; v: number; u: Unit; e: string }
export const THINGS: Thing[] = [
  { fam: 'length', q: 'how long a paper clip is', v: 3, u: 'cm', e: '📎' },
  { fam: 'length', q: 'how long a pencil is', v: 15, u: 'cm', e: '✏️' },
  { fam: 'length', q: 'how long a book is', v: 25, u: 'cm', e: '📖' },
  { fam: 'length', q: 'how tall a door is', v: 2, u: 'm', e: '🚪' },
  { fam: 'length', q: 'how long a classroom is', v: 8, u: 'm', e: '🏫' },
  { fam: 'length', q: 'how long a swimming pool is', v: 25, u: 'm', e: '🏊' },
  { fam: 'length', q: 'how far you walk in one hour', v: 5, u: 'km', e: '🚶' },
  { fam: 'length', q: 'how far a car drives in one hour', v: 80, u: 'km', e: '🚗' },
  { fam: 'mass', q: 'how heavy a coin is', v: 5, u: 'g', e: '🪙' },
  { fam: 'mass', q: 'how heavy a slice of bread is', v: 30, u: 'g', e: '🍞' },
  { fam: 'mass', q: 'how heavy an apple is', v: 100, u: 'g', e: '🍎' },
  { fam: 'mass', q: 'how heavy a bag of sugar is', v: 1, u: 'kg', e: '🍬' },
  { fam: 'mass', q: 'how heavy a cat is', v: 4, u: 'kg', e: '🐈' },
  { fam: 'mass', q: 'how heavy a bag of rice is', v: 5, u: 'kg', e: '🍚' },
  { fam: 'mass', q: 'how heavy a big dog is', v: 30, u: 'kg', e: '🐕' },
  { fam: 'capacity', q: 'how much a teaspoon holds', v: 5, u: 'ml', e: '🥄' },
  { fam: 'capacity', q: 'how much a cup holds', v: 250, u: 'ml', e: '☕' },
  { fam: 'capacity', q: 'how much a bottle of milk holds', v: 1, u: 'l', e: '🥛' },
  { fam: 'capacity', q: 'how much a bucket holds', v: 10, u: 'l', e: '🪣' },
  { fam: 'capacity', q: 'how much a fish tank holds', v: 50, u: 'l', e: '🐟' },
  { fam: 'capacity', q: 'how much a bath holds', v: 100, u: 'l', e: '🛁' },
];
/** Which units a grade knows. Grade 2: only cm and m. */
export const unitsForStage = (f: Family, stage: number): Unit[] => (stage >= 3 ? FAMILY_UNITS[f] : FAMILY_UNITS[f].filter(u => u === 'cm' || u === 'm'));
export const thingsForStage = (stage: number): Thing[] => THINGS.filter(t => unitsForStage(t.fam, stage).includes(t.u));

/** How many of the small unit make one of the big unit. */
export const CONVERT: { big: Unit; small: Unit; n: number; fam: Family }[] = [
  { big: 'm', small: 'cm', n: 100, fam: 'length' },
  { big: 'km', small: 'm', n: 1000, fam: 'length' },
  { big: 'kg', small: 'g', n: 1000, fam: 'mass' },
  { big: 'l', small: 'ml', n: 1000, fam: 'capacity' },
];

/** Adds the unit name after each number with a unit: "5 g" becomes "5 g (grams)". */
export const withNames = (s: string): string => s.replace(/(\d)°C(?! \()/g, '$1°C (degrees Celsius)').replace(/\b(\d+(?:\.\d+)?) (km|kg|cm|ml|g|m|l)\b(?! \()/g,
  (_, n: string, u: Unit) => `${n} ${u} (${UNIT_NAME[u].name}${n === '1' ? '' : 's'})`);
/** For speech: "5 g (grams)" is read as "5 grams". */
export const speakUnits = (s: string): string => s.replace(/°C \(degrees Celsius\)/g, ' degrees Celsius').replace(/\b(km|kg|cm|ml|g|m|l) \(([a-z]+)\)/g, '$2');

/** The measuring staircase: from the biggest unit down to the smallest. */
export const STAIRS: Record<Family, Unit[]> = { length: ['km', 'm', 'cm'], mass: ['kg', 'g'], capacity: ['l', 'ml'] };

/** The full metric staircase: kilo, hecto, deca, the base unit, deci, centi, milli. pow is the power of 10 compared with the base unit. */
export interface Step { sym: string; name: string; pow: number }
const PREFIXES: [string, string, number][] = [['k', 'kilo', 3], ['h', 'hecto', 2], ['da', 'deca', 1], ['', '', 0], ['d', 'deci', -1], ['c', 'centi', -2], ['m', 'milli', -3]];
const fullStairs = (sym: string, name: string): Step[] => PREFIXES.map(([p, pn, pow]) => ({ sym: p + sym, name: pn + name, pow }));
export const FULL_STAIRS: Record<Family, Step[]> = { length: fullStairs('m', 'metre'), mass: fullStairs('g', 'gram'), capacity: fullStairs('l', 'litre') };

/** A scale to read: ticks every `step`, a number on every `labelEvery`-th tick. */
export interface ScaleDef { id: string; name: string; unit: string; max: number; step: number; labelEvery: number; color: 'blue' | 'amber' | 'rose'; ask: string }
export const GRADE2_SCALES: ScaleDef[] = [
  { id: 'jug', name: 'Jug', unit: 'ml', max: 100, step: 10, labelEvery: 2, color: 'blue', ask: 'How much water is in the jug?' },
  { id: 'ruler', name: 'Ruler', unit: 'cm', max: 20, step: 2, labelEvery: 5, color: 'amber', ask: 'How long is the line?' },
];
export const GRADE3_SCALES: ScaleDef[] = [
  { id: 'jug', name: 'Jug', unit: 'ml', max: 500, step: 50, labelEvery: 2, color: 'blue', ask: 'How much water is in the jug?' },
  { id: 'scales', name: 'Scales', unit: 'g', max: 1000, step: 100, labelEvery: 2, color: 'amber', ask: 'How heavy is the apple bag?' },
  { id: 'thermometer', name: 'Thermometer', unit: '°C', max: 40, step: 2, labelEvery: 5, color: 'rose', ask: 'What is the temperature?' },
];
export const scalesForStage = (stage: number): ScaleDef[] => (stage >= 3 ? GRADE3_SCALES : GRADE2_SCALES);
/** A value with its unit: "40 ml", "12°C". */
export const fmtVal = (v: number, unit: string): string => (unit === '°C' ? `${v}°C` : `${v} ${unit}`);

export const cap = (s: string): string => s[0].toUpperCase() + s.slice(1);
