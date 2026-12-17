import type { Toy } from '../../../core/types';
import { composeToy } from '../../../core/contentPack';
import { colorLabPack } from '../../../packs/art/colorLab';
import { colorLabEngine, type ColorAnswer, type ColorQuestion } from './engine';

export * from './engine';

// Full toy (engine + pack) for tests and tools. The app loads the pack separately via loadContentPack.
export const colorLabToy: Toy<ColorQuestion, ColorAnswer> = composeToy(colorLabEngine, colorLabPack);
