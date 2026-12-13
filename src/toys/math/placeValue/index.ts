import type { Toy } from '../../../core/types';
import { composeToy } from '../../../core/contentPack';
import { placeValuePack } from '../../../packs/math/placeValue';
import { placeValueEngine, type PlaceValueQuestion, type PlaceValueAnswer } from './engine';

export * from './engine';

// Full toy (engine + pack) for tests and tools. The app loads the pack separately via loadContentPack.
export const placeValueToy: Toy<PlaceValueQuestion, PlaceValueAnswer> = composeToy(placeValueEngine, placeValuePack);
