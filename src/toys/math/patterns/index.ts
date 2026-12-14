import type { Toy } from '../../../core/types';
import { composeToy } from '../../../core/contentPack';
import { patternsPack } from '../../../packs/math/patterns';
import { patternsEngine, type PatternQuestion } from './engine';

export * from './engine';

// Full toy (engine + pack) for tests and tools. The app loads the pack separately via loadContentPack.
export const patternsToy: Toy<PatternQuestion, string | null> = composeToy(patternsEngine, patternsPack);
