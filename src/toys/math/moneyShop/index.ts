import type { Toy } from '../../../core/types';
import { composeToy } from '../../../core/contentPack';
import { moneyShopPack } from '../../../packs/math/moneyShop';
import { moneyShopEngine, type MoneyQuestion } from './engine';

export * from './engine';

// Full toy (engine + pack) for tests and tools. The app loads the pack separately via loadContentPack.
export const moneyShopToy: Toy<MoneyQuestion, number | null> = composeToy(moneyShopEngine, moneyShopPack);
