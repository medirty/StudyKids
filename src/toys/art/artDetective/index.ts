import type { Toy } from '../../../core/types';
import { composeToy } from '../../../core/contentPack';
import { artDetectivePack } from '../../../packs/art/artDetective';
import { artDetectiveEngine, type ArtAnswer, type ArtQuestion } from './engine';

export * from './engine';

// Full toy (engine + pack) for tests and tools. The app loads the pack separately via loadContentPack.
export const artDetectiveToy: Toy<ArtQuestion, ArtAnswer> = composeToy(artDetectiveEngine, artDetectivePack);
