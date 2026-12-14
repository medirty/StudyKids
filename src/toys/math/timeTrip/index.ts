import type { Toy } from '../../../core/types';
import { composeToy } from '../../../core/contentPack';
import { timeTripPack } from '../../../packs/math/timeTrip';
import { timeTripEngine, type TimeQuestion } from './engine';

export * from './engine';

// Full toy (engine + pack) for tests and tools. The app loads the pack separately via loadContentPack.
export const timeTripToy: Toy<TimeQuestion, string | null> = composeToy(timeTripEngine, timeTripPack);
