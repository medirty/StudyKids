import type { Toy } from '../../../core/types';
import { composeToy } from '../../../core/contentPack';
import { questionQuestPack } from '../../../packs/gp/questionQuest';
import { questionQuestEngine, type QuestQuestion } from './engine';

export * from './engine';

// Full toy (engine + pack) for tests and tools. The app loads the pack separately via loadContentPack.
export const questionQuestToy: Toy<QuestQuestion, string | null> = composeToy(questionQuestEngine, questionQuestPack);
