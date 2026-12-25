import type { Stage, SubjectId, Toy, ToyEngine } from '../core/types';
import { sentenceFixerToy } from '../toys/english/sentenceFixer';
import { soundBuilderToy } from '../toys/english/soundBuilder';
import { trickyWordsToy } from '../toys/english/trickyWords';
import { wordSorterToy } from '../toys/english/wordSorter';
import { pastTenseToy } from '../toys/english/pastTense';
import { affixLabToy } from '../toys/english/affixLab';
import { storyTimeToy } from '../toys/english/storyTime';
import { bodySensesToy } from '../toys/science/bodySenses';
import { aliveOrNotToy } from '../toys/science/aliveOrNot';
import { materialsToy } from '../toys/science/materials';
import { pushPullToy } from '../toys/science/pushPull';
import { growPlantToy } from '../toys/science/growPlant';
import { magnetsToy } from '../toys/science/magnets';
import { shadowsToy } from '../toys/science/shadows';
import { skeletonToy } from '../toys/science/skeleton';
// Math toys are listed as engines only: their content packs are loaded when the toy opens (src/content/packs.ts).
import { clockEngine } from '../toys/math/clock/engine';
import { count20Engine } from '../toys/math/count20/engine';
import { fractionsEngine } from '../toys/math/fractions/engine';
import { multiplyEngine } from '../toys/math/multiply/engine';
import { moneyShopEngine } from '../toys/math/moneyShop/engine';
import { numberLineEngine } from '../toys/math/numberLine/engine';
import { patternsEngine } from '../toys/math/patterns/engine';
import { bigMultiplyEngine } from '../toys/math/bigMultiply/engine';
import { shareGroupEngine } from '../toys/math/shareGroup/engine';
import { placeValueEngine } from '../toys/math/placeValue/engine';
import { shapesEngine } from '../toys/math/shapes/engine';
import { timeTripEngine } from '../toys/math/timeTrip/engine';
import { measureItEngine } from '../toys/math/measureIt/engine';
import { areaPerimeterEngine } from '../toys/math/areaPerimeter/engine';
import { treasureMapEngine } from '../toys/math/treasureMap/engine';
import { anglesEngine } from '../toys/math/angles/engine';
import { mirrorMoveEngine } from '../toys/math/mirrorMove/engine';
import { graphBuilderEngine } from '../toys/math/graphBuilder/engine';
import { chanceSpinnerEngine } from '../toys/math/chanceSpinner/engine';
import { questionQuestEngine } from '../toys/gp/questionQuest/engine';
import { sourceSleuthEngine } from '../toys/gp/sourceSleuth/engine';
import { whoseViewEngine } from '../toys/gp/whoseView/engine';
import { causeChainEngine } from '../toys/gp/causeChain/engine';
import { myPlanetEngine } from '../toys/gp/myPlanet/engine';
import { teamUpEngine } from '../toys/gp/teamUp/engine';
import { colorLabEngine } from '../toys/art/colorLab/engine';
import { lineTextureEngine } from '../toys/art/lineTexture/engine';
import { patternMakerEngine } from '../toys/art/patternMaker/engine';
import { moodBoardEngine } from '../toys/art/moodBoard/engine';
import { artDetectiveEngine } from '../toys/art/artDetective/engine';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyToyEntry = ToyEngine<any, any> | Toy<any, any>;

// Toys are listed here explicitly. The order is the order kids see: easiest first (Cambridge progression), left to right, then down.
export const TOYS: AnyToyEntry[] = [count20Engine, placeValueEngine, numberLineEngine, moneyShopEngine, patternsEngine, fractionsEngine, multiplyEngine, shareGroupEngine, bigMultiplyEngine, shapesEngine, clockEngine, timeTripEngine, measureItEngine, areaPerimeterEngine, treasureMapEngine, mirrorMoveEngine, anglesEngine, graphBuilderEngine, chanceSpinnerEngine, sentenceFixerToy, soundBuilderToy, trickyWordsToy, wordSorterToy, pastTenseToy, affixLabToy, storyTimeToy, bodySensesToy, aliveOrNotToy, materialsToy, pushPullToy, growPlantToy, magnetsToy, shadowsToy, skeletonToy, questionQuestEngine, sourceSleuthEngine, whoseViewEngine, causeChainEngine, myPlanetEngine, teamUpEngine, colorLabEngine, lineTextureEngine, patternMakerEngine, moodBoardEngine, artDetectiveEngine];

export function toysFor(subject: SubjectId, stage: Stage): AnyToyEntry[] {
  return TOYS.filter(t => t.meta.subject === subject && t.meta.stages.includes(stage));
}

export function findToy(id: string): AnyToyEntry | undefined {
  return TOYS.find(t => t.meta.id === id);
}
