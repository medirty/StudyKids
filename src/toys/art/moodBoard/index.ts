import type { Toy } from '../../../core/types';
import { composeToy } from '../../../core/contentPack';
import { moodBoardPack } from '../../../packs/art/moodBoard';
import { moodBoardEngine, type MoodBoardAnswer, type MoodBoardQuestion } from './engine';

export * from './engine';

// Full toy (engine + pack) for tests and tools. The app loads the pack separately via loadContentPack.
export const moodBoardToy: Toy<MoodBoardQuestion, MoodBoardAnswer> = composeToy(moodBoardEngine, moodBoardPack);
