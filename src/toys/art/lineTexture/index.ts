import type { Toy } from '../../../core/types';
import { composeToy } from '../../../core/contentPack';
import { lineTexturePack } from '../../../packs/art/lineTexture';
import { lineTextureEngine, type LineAnswer, type LineQuestion } from './engine';

export * from './engine';

// Full toy (engine + pack) for tests and tools. The app loads the pack separately via loadContentPack.
export const lineTextureToy: Toy<LineQuestion, LineAnswer> = composeToy(lineTextureEngine, lineTexturePack);
