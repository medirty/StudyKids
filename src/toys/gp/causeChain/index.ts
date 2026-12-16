import type { Toy } from '../../../core/types';
import { composeToy } from '../../../core/contentPack';
import { causeChainPack } from '../../../packs/gp/causeChain';
import { causeChainEngine, type ChainAnswer, type ChainQuestion } from './engine';

export * from './engine';

// Full toy (engine + pack) for tests and tools. The app loads the pack separately via loadContentPack.
export const causeChainToy: Toy<ChainQuestion, ChainAnswer> = composeToy(causeChainEngine, causeChainPack);
