import type { Toy } from '../../../core/types';
import { composeToy } from '../../../core/contentPack';
import { whoseViewPack } from '../../../packs/gp/whoseView';
import { whoseViewEngine, type ViewAnswer, type ViewQuestion } from './engine';

export * from './engine';

// Full toy (engine + pack) for tests and tools. The app loads the pack separately via loadContentPack.
export const whoseViewToy: Toy<ViewQuestion, ViewAnswer> = composeToy(whoseViewEngine, whoseViewPack);
