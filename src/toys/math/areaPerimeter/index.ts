import type { Toy } from '../../../core/types';
import { composeToy } from '../../../core/contentPack';
import { areaPerimeterPack } from '../../../packs/math/areaPerimeter';
import { areaPerimeterEngine, type AreaQuestion } from './engine';

export * from './engine';

// Full toy (engine + pack) for tests and tools. The app loads the pack separately via loadContentPack.
export const areaPerimeterToy: Toy<AreaQuestion, string | null> = composeToy(areaPerimeterEngine, areaPerimeterPack);
