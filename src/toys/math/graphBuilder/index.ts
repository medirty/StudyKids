import type { Toy } from '../../../core/types';
import { composeToy } from '../../../core/contentPack';
import { graphBuilderPack, type GraphQuestion } from '../../../packs/math/graphBuilder';
import { graphBuilderEngine } from './engine';

export * from './engine';

// Full toy (engine + pack) for tests and tools. The app loads the pack separately via loadContentPack.
export const graphBuilderToy: Toy<GraphQuestion, string | null> = composeToy(graphBuilderEngine, graphBuilderPack);
