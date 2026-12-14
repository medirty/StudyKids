import type { Toy } from '../../../core/types';
import { composeToy } from '../../../core/contentPack';
import { treasureMapPack } from '../../../packs/math/treasureMap';
import { treasureMapEngine, type MapQuestion } from './engine';

export * from './engine';

// Full toy (engine + pack) for tests and tools. The app loads the pack separately via loadContentPack.
export const treasureMapToy: Toy<MapQuestion, string | null> = composeToy(treasureMapEngine, treasureMapPack);
