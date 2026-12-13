import type { Toy } from '../../../core/types';
import { composeToy } from '../../../core/contentPack';
import { count20Pack } from '../../../packs/math/count20';
import { count20Engine, type Count20Question } from './engine';

export * from './engine';

// Full toy (engine + pack) for tests and tools. The app loads the pack separately via loadContentPack.
export const count20Toy: Toy<Count20Question, number> = composeToy(count20Engine, count20Pack);
