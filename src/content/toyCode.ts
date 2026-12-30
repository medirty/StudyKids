import type { Toy, ToyEngine } from '../core/types';
import type { META } from './toyMeta';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyCode = ToyEngine<any, any> | Toy<any, any>;

// Each toy's code in its own chunk, loaded when the toy opens. Engines get their content from src/content/packs.ts.
const LOADERS: Record<keyof typeof META, () => Promise<AnyCode>> = {
  count20: () => import('../toys/math/count20/engine').then(m => m.count20Engine),
  placeValue: () => import('../toys/math/placeValue/engine').then(m => m.placeValueEngine),
  numberLine: () => import('../toys/math/numberLine/engine').then(m => m.numberLineEngine),
  moneyShop: () => import('../toys/math/moneyShop/engine').then(m => m.moneyShopEngine),
  patterns: () => import('../toys/math/patterns/engine').then(m => m.patternsEngine),
  fractions: () => import('../toys/math/fractions/engine').then(m => m.fractionsEngine),
  multiply: () => import('../toys/math/multiply/engine').then(m => m.multiplyEngine),
  shareGroup: () => import('../toys/math/shareGroup/engine').then(m => m.shareGroupEngine),
  bigMultiply: () => import('../toys/math/bigMultiply/engine').then(m => m.bigMultiplyEngine),
  shapes: () => import('../toys/math/shapes/engine').then(m => m.shapesEngine),
  clock: () => import('../toys/math/clock/engine').then(m => m.clockEngine),
  timeTrip: () => import('../toys/math/timeTrip/engine').then(m => m.timeTripEngine),
  measureIt: () => import('../toys/math/measureIt/engine').then(m => m.measureItEngine),
  areaPerimeter: () => import('../toys/math/areaPerimeter/engine').then(m => m.areaPerimeterEngine),
  treasureMap: () => import('../toys/math/treasureMap/engine').then(m => m.treasureMapEngine),
  mirrorMove: () => import('../toys/math/mirrorMove/engine').then(m => m.mirrorMoveEngine),
  angles: () => import('../toys/math/angles/engine').then(m => m.anglesEngine),
  graphBuilder: () => import('../toys/math/graphBuilder/engine').then(m => m.graphBuilderEngine),
  chanceSpinner: () => import('../toys/math/chanceSpinner/engine').then(m => m.chanceSpinnerEngine),
  sentenceFixer: () => import('../toys/english/sentenceFixer').then(m => m.sentenceFixerToy),
  soundBuilder: () => import('../toys/english/soundBuilder').then(m => m.soundBuilderToy),
  trickyWords: () => import('../toys/english/trickyWords').then(m => m.trickyWordsToy),
  wordSorter: () => import('../toys/english/wordSorter').then(m => m.wordSorterToy),
  pastTense: () => import('../toys/english/pastTense').then(m => m.pastTenseToy),
  affixLab: () => import('../toys/english/affixLab').then(m => m.affixLabToy),
  storyTime: () => import('../toys/english/storyTime').then(m => m.storyTimeToy),
  bodySenses: () => import('../toys/science/bodySenses').then(m => m.bodySensesToy),
  aliveOrNot: () => import('../toys/science/aliveOrNot').then(m => m.aliveOrNotToy),
  materials: () => import('../toys/science/materials').then(m => m.materialsToy),
  pushPull: () => import('../toys/science/pushPull').then(m => m.pushPullToy),
  growPlant: () => import('../toys/science/growPlant').then(m => m.growPlantToy),
  magnets: () => import('../toys/science/magnets').then(m => m.magnetsToy),
  shadows: () => import('../toys/science/shadows').then(m => m.shadowsToy),
  skeleton: () => import('../toys/science/skeleton').then(m => m.skeletonToy),
  questionQuest: () => import('../toys/gp/questionQuest/engine').then(m => m.questionQuestEngine),
  sourceSleuth: () => import('../toys/gp/sourceSleuth/engine').then(m => m.sourceSleuthEngine),
  whoseView: () => import('../toys/gp/whoseView/engine').then(m => m.whoseViewEngine),
  causeChain: () => import('../toys/gp/causeChain/engine').then(m => m.causeChainEngine),
  myPlanet: () => import('../toys/gp/myPlanet/engine').then(m => m.myPlanetEngine),
  teamUp: () => import('../toys/gp/teamUp/engine').then(m => m.teamUpEngine),
  colorLab: () => import('../toys/art/colorLab/engine').then(m => m.colorLabEngine),
  lineTexture: () => import('../toys/art/lineTexture/engine').then(m => m.lineTextureEngine),
  patternMaker: () => import('../toys/art/patternMaker/engine').then(m => m.patternMakerEngine),
  moodBoard: () => import('../toys/art/moodBoard/engine').then(m => m.moodBoardEngine),
  artDetective: () => import('../toys/art/artDetective/engine').then(m => m.artDetectiveEngine),
};

export function loadToyCode(toyId: string): Promise<AnyCode> {
  const load = (LOADERS as Record<string, () => Promise<AnyCode>>)[toyId];
  return load ? load() : Promise.reject(new Error(`No code for toy: ${toyId}`));
}
