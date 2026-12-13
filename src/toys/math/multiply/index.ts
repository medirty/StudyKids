import type { Toy } from '../../../core/types';
import { composeToy } from '../../../core/contentPack';
import { multiplyPack } from '../../../packs/math/multiply';
import { multiplyEngine, type MultiplyQuestion } from './engine';

export * from './engine';

// Full toy (engine + pack) for tests and tools. The app loads the pack separately via loadContentPack.
export const multiplyToy: Toy<MultiplyQuestion, number | null> = composeToy(multiplyEngine, multiplyPack);
