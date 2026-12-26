import type { ToyEngine } from '../../../core/types';
import type { MoneyQuestion, moneyShopPack } from '../../../packs/math/moneyShop';
import { gameChallenge, gameDemonstrate, sceneExplore } from './scenes';
import { money } from './money';

export type { MoneyQuestion };

export const moneyShopEngine: ToyEngine<MoneyQuestion, number | null> = {
  meta: {
    id: 'moneyShop', subject: 'math', strand: 'number', stages: [1, 2, 3], title: 'Money Shop', icon: '🪙',
    objective: {
      1: 'Recognise coins and notes and say how much each is worth.',
      2: 'Count coins and notes, compare amounts, and pay an exact price.',
      3: 'Add prices, work out change, and write money with a decimal point.',
    },
  },
  explore: sceneExplore,
  renderChallenge: gameChallenge,
  demonstrate: gameDemonstrate,
  describeAnswer: (q, answer) => {
    if (answer === null) return 'nothing yet';
    return q.kind === 'compare' ? `Purse ${answer === 1 ? 'A' : 'B'}` : money(q.currency, answer, q.decimal);
  },
};
