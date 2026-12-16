import type { Toy } from '../../../core/types';
import { composeToy } from '../../../core/contentPack';
import { sourceSleuthPack } from '../../../packs/gp/sourceSleuth';
import { sourceSleuthEngine, type SleuthQuestion } from './engine';

export * from './engine';

// Full toy (engine + pack) for tests and tools. The app loads the pack separately via loadContentPack.
export const sourceSleuthToy: Toy<SleuthQuestion, string | null> = composeToy(sourceSleuthEngine, sourceSleuthPack);
