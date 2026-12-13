import type { Toy } from '../../../core/types';
import { composeToy } from '../../../core/contentPack';
import { fractionsPack } from '../../../packs/math/fractions';
import { fractionsEngine, type FractionQuestion, type FractionResponse } from './engine';

export * from './engine';

// Full toy (engine + pack) for tests and tools. The app loads the pack separately via loadContentPack.
export const fractionsToy: Toy<FractionQuestion, FractionResponse> = composeToy(fractionsEngine, fractionsPack);
