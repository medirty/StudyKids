import type { ContentPack } from '../core/types';

// The one door for content packs. Phase 1: local modules, each in its own chunk.
// Phase 3: the same function asks the server, which sends a pack only for open or subscribed subjects.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyPack = ContentPack<any, any>;

const LOADERS: Record<string, () => Promise<AnyPack>> = {
  clock: () => import('../packs/math/clock').then(m => m.clockPack),
  count20: () => import('../packs/math/count20').then(m => m.count20Pack),
  fractions: () => import('../packs/math/fractions').then(m => m.fractionsPack),
  multiply: () => import('../packs/math/multiply').then(m => m.multiplyPack),
  numberLine: () => import('../packs/math/numberLine').then(m => m.numberLinePack),
  placeValue: () => import('../packs/math/placeValue').then(m => m.placeValuePack),
  shapes: () => import('../packs/math/shapes').then(m => m.shapesPack),
};

export function loadContentPack(toyId: string): Promise<AnyPack> {
  const load = LOADERS[toyId];
  return load ? load() : Promise.reject(new Error(`No content pack for toy: ${toyId}`));
}
