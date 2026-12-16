import type { Toy } from '../../../core/types';
import { composeToy } from '../../../core/contentPack';
import { myPlanetPack } from '../../../packs/gp/myPlanet';
import { myPlanetEngine, type PlanetAnswer, type PlanetQuestion } from './engine';

export * from './engine';

// Full toy (engine + pack) for tests and tools. The app loads the pack separately via loadContentPack.
export const myPlanetToy: Toy<PlanetQuestion, PlanetAnswer> = composeToy(myPlanetEngine, myPlanetPack);
