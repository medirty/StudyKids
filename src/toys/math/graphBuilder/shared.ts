// Plain helpers used by both the engine and the content pack (no questions or answers here).
import type { Stage } from '../../../core/types';
import type { ChartStyle } from '../../../packs/math/graphBuilder';

export interface Theme { title: string; cats: { label: string; emoji: string }[] }
export const THEMES: Theme[] = [
  { title: 'Favourite fruit', cats: [{ label: 'Apple', emoji: '🍎' }, { label: 'Banana', emoji: '🍌' }, { label: 'Grapes', emoji: '🍇' }, { label: 'Strawberry', emoji: '🍓' }] },
  { title: 'Pets at home', cats: [{ label: 'Dog', emoji: '🐶' }, { label: 'Cat', emoji: '🐱' }, { label: 'Rabbit', emoji: '🐰' }, { label: 'Fish', emoji: '🐟' }] },
  { title: 'How we come to school', cats: [{ label: 'Bus', emoji: '🚌' }, { label: 'Bike', emoji: '🚲' }, { label: 'Car', emoji: '🚗' }, { label: 'Walk', emoji: '🚶' }] },
  { title: 'Favourite sport', cats: [{ label: 'Football', emoji: '⚽' }, { label: 'Basketball', emoji: '🏀' }, { label: 'Swimming', emoji: '🏊' }, { label: 'Tennis', emoji: '🎾' }] },
  { title: 'Favourite colour', cats: [{ label: 'Red', emoji: '🟥' }, { label: 'Blue', emoji: '🟦' }, { label: 'Green', emoji: '🟩' }, { label: 'Yellow', emoji: '🟨' }] },
];

export const SETS_PAIRS = [
  { verb: 'like', a: 'pizza', b: 'pasta' },
  { verb: 'have', a: 'a dog', b: 'a cat' },
  { verb: 'play', a: 'football', b: 'tennis' },
];
export type SetsPair = (typeof SETS_PAIRS)[number];

export const SORT_ITEMS: { emoji: string; name: string; colour: string; fruit: boolean }[] = [
  { emoji: '🍎', name: 'apple', colour: 'Red', fruit: true }, { emoji: '🍓', name: 'strawberry', colour: 'Red', fruit: true }, { emoji: '🍒', name: 'cherries', colour: 'Red', fruit: true },
  { emoji: '🍌', name: 'banana', colour: 'Yellow', fruit: true }, { emoji: '🌻', name: 'sunflower', colour: 'Yellow', fruit: false }, { emoji: '🍋', name: 'lemon', colour: 'Yellow', fruit: true },
  { emoji: '🐸', name: 'frog', colour: 'Green', fruit: false }, { emoji: '🥦', name: 'broccoli', colour: 'Green', fruit: false }, { emoji: '🥬', name: 'lettuce', colour: 'Green', fruit: false },
  { emoji: '🐳', name: 'whale', colour: 'Blue', fruit: false }, { emoji: '🫐', name: 'blueberries', colour: 'Blue', fruit: true },
];
export const SORT_COLOURS = ['Red', 'Yellow', 'Green', 'Blue'];

/** Grade 2 sorts by two things at once (a Carroll diagram): colour, and fruit or not. */
export const twoWayBox = (colour: string, fruit: boolean): string => (fruit ? `${colour} fruit` : `${colour}, not a fruit`);
/** The four boxes for one item at grade 2. `colourOther` is any colour that differs from the item's. */
export const twoWayBoxes = (it: { colour: string; fruit: boolean }, colourOther: string): string[] =>
  [twoWayBox(it.colour, it.fruit), twoWayBox(it.colour, !it.fruit), twoWayBox(colourOther, it.fruit), twoWayBox(colourOther, !it.fruit)];

export const MAX_COUNT: Record<number, number> = { 1: 6, 2: 8, 3: 10 };
const STYLES: Record<number, ChartStyle[]> = { 1: ['blocks', 'picto', 'table'], 2: ['blocks', 'picto', 'table'], 3: ['tally', 'bars', 'picto', 'table'] };
export const stylesFor = (stage: Stage): ChartStyle[] => STYLES[stage] ?? STYLES[2];
