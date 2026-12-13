import type { Toy } from '../../../core/types';
import { composeToy } from '../../../core/contentPack';
import { numberLinePack } from '../../../packs/math/numberLine';
import { numberLineEngine, type NumberLineQuestion } from './engine';

export * from './engine';

// Full toy (engine + pack) for tests and tools. The app loads the pack separately via loadContentPack.
export const numberLineToy: Toy<NumberLineQuestion, number> = composeToy(numberLineEngine, numberLinePack);
