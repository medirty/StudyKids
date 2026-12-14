import type { Toy } from '../../../core/types';
import { composeToy } from '../../../core/contentPack';
import { mirrorMovePack } from '../../../packs/math/mirrorMove';
import { mirrorMoveEngine, type MirrorQuestion } from './engine';

export * from './engine';

// Full toy (engine + pack) for tests and tools. The app loads the pack separately via loadContentPack.
export const mirrorMoveToy: Toy<MirrorQuestion, string | null> = composeToy(mirrorMoveEngine, mirrorMovePack);
