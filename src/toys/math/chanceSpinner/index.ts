import type { Toy } from '../../../core/types';
import { composeToy } from '../../../core/contentPack';
import { chanceSpinnerPack, type ChanceQuestion } from '../../../packs/math/chanceSpinner';
import { chanceSpinnerEngine } from './engine';

export * from './engine';

// Full toy (engine + pack) for tests and tools. The app loads the pack separately via loadContentPack.
export const chanceSpinnerToy: Toy<ChanceQuestion, string | null> = composeToy(chanceSpinnerEngine, chanceSpinnerPack);
