import type { Toy } from '../../../core/types';
import { composeToy } from '../../../core/contentPack';
import { teamUpPack } from '../../../packs/gp/teamUp';
import { teamUpEngine, type TeamAnswer, type TeamQuestion } from './engine';

export * from './engine';

// Full toy (engine + pack) for tests and tools. The app loads the pack separately via loadContentPack.
export const teamUpToy: Toy<TeamQuestion, TeamAnswer> = composeToy(teamUpEngine, teamUpPack);
