import type { Toy } from '../../../core/types';
import { composeToy } from '../../../core/contentPack';
import { measureItPack } from '../../../packs/math/measureIt';
import { measureItEngine, type MeasureQuestion } from './engine';

export * from './engine';

// Full toy (engine + pack) for tests and tools. The app loads the pack separately via loadContentPack.
export const measureItToy: Toy<MeasureQuestion, string | null> = composeToy(measureItEngine, measureItPack);
