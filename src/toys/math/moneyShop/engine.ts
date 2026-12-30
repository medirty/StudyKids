import type { ToyEngine } from '../../../core/types';
import type { MoneyQuestion, moneyShopPack } from '../../../packs/math/moneyShop';
import { META } from '../../../content/toyMeta';
import { gameChallenge, gameDemonstrate, sceneExplore } from './scenes';
import { money } from './money';

export type { MoneyQuestion };

export const moneyShopEngine: ToyEngine<MoneyQuestion, number | null> = {
  meta: META.moneyShop,
  explore: sceneExplore,
  renderChallenge: gameChallenge,
  demonstrate: gameDemonstrate,
  describeAnswer: (q, answer) => {
    if (answer === null) return 'nothing yet';
    return q.kind === 'compare' ? `Purse ${answer === 1 ? 'A' : 'B'}` : money(q.currency, answer, q.decimal);
  },
};
