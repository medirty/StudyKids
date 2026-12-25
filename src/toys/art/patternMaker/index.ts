import type { Toy } from '../../../core/types';
import { composeToy } from '../../../core/contentPack';
import { patternMakerPack } from '../../../packs/art/patternMaker';
import { patternMakerEngine, type PatternMakerAnswer, type PatternMakerQuestion } from './engine';

export * from './engine';

// Full toy (engine + pack) for tests and tools. The app loads the pack separately via loadContentPack.
export const patternMakerToy: Toy<PatternMakerQuestion, PatternMakerAnswer> = composeToy(patternMakerEngine, patternMakerPack);
