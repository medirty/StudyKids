import type { Toy } from '../../../core/types';
import { composeToy } from '../../../core/contentPack';
import { shapesPack } from '../../../packs/math/shapes';
import { shapesEngine, type ShapeQuestion } from './engine';

export * from './engine';

// Full toy (engine + pack) for tests and tools. The app loads the pack separately via loadContentPack.
export const shapesToy: Toy<ShapeQuestion, string | null> = composeToy(shapesEngine, shapesPack);
