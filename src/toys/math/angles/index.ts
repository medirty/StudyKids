import type { Toy } from '../../../core/types';
import { composeToy } from '../../../core/contentPack';
import { anglesPack } from '../../../packs/math/angles';
import { anglesEngine, type AngleQuestion } from './engine';

export * from './engine';

// Full toy (engine + pack) for tests and tools. The app loads the pack separately via loadContentPack.
export const anglesToy: Toy<AngleQuestion, string | null> = composeToy(anglesEngine, anglesPack);
