import type { ContentPack, Toy, ToyEngine } from '../core/types';
import { composeToy } from '../core/contentPack';
import type { AnyToyEntry } from './registry';
import { loadToyCode } from './toyCode';

// The one door for content packs. Phase 1: local modules, each in its own chunk.
// Phase 3: the same function asks the server, which sends a pack only for open or subscribed subjects.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyPack = ContentPack<any, any>;

const LOADERS: Record<string, () => Promise<AnyPack>> = {
  angles: () => import('../packs/math/angles').then(m => m.anglesPack),
  areaPerimeter: () => import('../packs/math/areaPerimeter').then(m => m.areaPerimeterPack),
  bigMultiply: () => import('../packs/math/bigMultiply').then(m => m.bigMultiplyPack),
  chanceSpinner: () => import('../packs/math/chanceSpinner').then(m => m.chanceSpinnerPack),
  clock: () => import('../packs/math/clock').then(m => m.clockPack),
  count20: () => import('../packs/math/count20').then(m => m.count20Pack),
  fractions: () => import('../packs/math/fractions').then(m => m.fractionsPack),
  graphBuilder: () => import('../packs/math/graphBuilder').then(m => m.graphBuilderPack),
  measureIt: () => import('../packs/math/measureIt').then(m => m.measureItPack),
  mirrorMove: () => import('../packs/math/mirrorMove').then(m => m.mirrorMovePack),
  moneyShop: () => import('../packs/math/moneyShop').then(m => m.moneyShopPack),
  multiply: () => import('../packs/math/multiply').then(m => m.multiplyPack),
  numberLine: () => import('../packs/math/numberLine').then(m => m.numberLinePack),
  sourceSleuth: () => import('../packs/gp/sourceSleuth').then(m => m.sourceSleuthPack),
  whoseView: () => import('../packs/gp/whoseView').then(m => m.whoseViewPack),
  causeChain: () => import('../packs/gp/causeChain').then(m => m.causeChainPack),
  myPlanet: () => import('../packs/gp/myPlanet').then(m => m.myPlanetPack),
  teamUp: () => import('../packs/gp/teamUp').then(m => m.teamUpPack),
  colorLab: () => import('../packs/art/colorLab').then(m => m.colorLabPack),
  lineTexture: () => import('../packs/art/lineTexture').then(m => m.lineTexturePack),
  patternMaker: () => import('../packs/art/patternMaker').then(m => m.patternMakerPack),
  moodBoard: () => import('../packs/art/moodBoard').then(m => m.moodBoardPack),
  artDetective: () => import('../packs/art/artDetective').then(m => m.artDetectivePack),
  questionQuest: () => import('../packs/gp/questionQuest').then(m => m.questionQuestPack),
  patterns: () => import('../packs/math/patterns').then(m => m.patternsPack),
  placeValue: () => import('../packs/math/placeValue').then(m => m.placeValuePack),
  shareGroup: () => import('../packs/math/shareGroup').then(m => m.shareGroupPack),
  shapes: () => import('../packs/math/shapes').then(m => m.shapesPack),
  treasureMap: () => import('../packs/math/treasureMap').then(m => m.treasureMapPack),
  timeTrip: () => import('../packs/math/timeTrip').then(m => m.timeTripPack),
};

export function loadContentPack(toyId: string): Promise<AnyPack> {
  const load = LOADERS[toyId];
  return load ? load() : Promise.reject(new Error(`No content pack for toy: ${toyId}`));
}

/** True when the toy already carries its content (toys not yet split into engine + pack). */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function isPlayable(t: AnyToyEntry): t is Toy<any, any> {
  return 'generateQuestions' in t;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const isEngine = (t: AnyToyEntry): t is ToyEngine<any, any> => 'explore' in t;

/** A playable toy: as it is, or its code (loaded unless already here) joined with the loaded pack. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function resolveToy(t: AnyToyEntry): Promise<Toy<any, any>> {
  if (isPlayable(t)) return t;
  // Code and pack load side by side. Toys not yet split have no pack: that rejection only matters for an engine.
  const pack = loadContentPack(t.meta.id);
  pack.catch(() => {});
  const code = isEngine(t) ? t : await loadToyCode(t.meta.id);
  return isPlayable(code) ? code : composeToy(code, await pack);
}
