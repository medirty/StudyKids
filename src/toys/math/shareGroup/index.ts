import type { Toy } from '../../../core/types';
import { composeToy } from '../../../core/contentPack';
import { shareGroupPack } from '../../../packs/math/shareGroup';
import { shareGroupEngine, type ShareGroupQuestion } from './engine';

export * from './engine';

// Full toy (engine + pack) for tests and tools. The app loads the pack separately via loadContentPack.
export const shareGroupToy: Toy<ShareGroupQuestion, number | null> = composeToy(shareGroupEngine, shareGroupPack);
