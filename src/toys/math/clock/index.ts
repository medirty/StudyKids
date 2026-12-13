import type { Toy } from '../../../core/types';
import { composeToy } from '../../../core/contentPack';
import { clockPack } from '../../../packs/math/clock';
import { clockEngine, type ClockAnswer, type ClockQuestion } from './engine';

export * from './engine';

// Full toy (engine + pack) for tests and tools. The app loads the pack separately via loadContentPack.
export const clockToy: Toy<ClockQuestion, ClockAnswer> = composeToy(clockEngine, clockPack);
