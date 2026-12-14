import type { Toy } from '../../../core/types';
import { composeToy } from '../../../core/contentPack';
import { bigMultiplyPack } from '../../../packs/math/bigMultiply';
import { bigMultiplyEngine, type BigMultiplyQuestion } from './engine';

export * from './engine';

// Full toy (engine + pack) for tests and tools. The app loads the pack separately via loadContentPack.
export const bigMultiplyToy: Toy<BigMultiplyQuestion, number | null> = composeToy(bigMultiplyEngine, bigMultiplyPack);
