import type { Toy } from '../../../core/types';
import { composeToy } from '../../../core/contentPack';
import { placeValuePack, type PlaceValueResponse } from '../../../packs/math/placeValue';
import { placeValueEngine, type PlaceValueQuestion } from './engine';

export * from './engine';

// Full toy (engine + pack) for tests and tools. The app loads the pack separately via loadContentPack.
export const placeValueToy: Toy<PlaceValueQuestion, PlaceValueResponse> = composeToy(placeValueEngine, placeValuePack);
