// Grade 3 Challenge in mode main: count and pay are the same games as grade 2; add, change and the
// decimal point are here. The pictures are the buttons.
import type { ToyContext } from '../../../core/types';
import type { MoneyQuestion } from '../../../packs/math/moneyShop';
import { box, word } from '../count20/scenes';
import type { Piece } from '../measureIt/stage';
import { sad } from '../mirrorMove/page';
import { countOut, market, rows, type Market } from './grade2';
import { again, countGame, numberCards, payGame, sameDrawing, shopChallenge, type Game, type Play } from './grade2Challenge';
import { fewest, spokenMoney } from './money';
import { coin, hop, inner, pal, popUp, priceTag, shake, tag, thing, thingsIn } from './scenes';

type Hoho = ReturnType<Market['hoho']>;

const totalGame = (play: Play): Game => {
  const { st, q, say, fmt, state } = play, cur = q.currency;
  const names = thingsIn(q.prompt);
  let chosen: number | null = null, things: (Piece | undefined)[] = [], pip: Hoho, m: Market, tall = false;
  return {
    draw(p) {
      tall = p.tall;
      m = tall ? market(st, p, 388, 432, 236) : market(st, p, 600, 280, 216);
      const g = m.g, xs = tall ? [97, 291] : [80, 232];
      things = q.parts.map((price, i) => {
        priceTag(st, xs[i], tall ? 204 : 180, fmt(price), 132, g);
        return names[i] ? thing(st, xs[i], tall ? 172 : 148, names[i], tall ? 1.6 : 1.45, g) : undefined;
      });
      word(st, tall ? 194 : 156, tall ? 146 : 124, '+', 44, g);
      pip = m.hoho(tall ? 46 : 156, tall ? 84 : 276);
      numberCards(play, g, tall, () => chosen, v => { chosen = v; });
    },
    answer: () => chosen,
    async react(ok) {
      things.forEach(t => { if (t) (ok ? hop(st, inner(t), 26) : shake(st, inner(t))); });
      if (ok) {
        state.won = true;
        st.win(...m.page(tall ? 194 : 156, 100), pip);
        return say(`Yes! ${spokenMoney(cur, q.answer)}.`);
      }
      sad(st, pip);
      say('Add the two prices. Big parts first.');
      again(play);
    },
  };
};

const changeGame = (play: Play): Game => {
  const { st, ctx, q, say, fmt, state } = play, cur = q.currency;
  const [price, paid] = q.parts, name = thingsIn(q.prompt)[0];
  let chosen: number | null = null, dog: Piece, pip: Hoho, m: Market, tall = false;
  return {
    draw(p) {
      tall = p.tall;
      m = tall ? market(st, p, 388, 432, 176) : market(st, p, 600, 296, 148);
      const g = m.g;
      if (name) thing(st, tall ? 52 : 40, tall ? 124 : 118, name, tall ? 1.2 : 1, g);
      const [px, gx] = tall ? [170, 310] : [142, 250];
      for (const [x, text] of [[px, 'Price'], [gx, 'You give']] as const) {
        box(st, x - 50, 6, 100, 28, '#fffdf7', g as SVGElement, 8);
        word(st, x, 26, text, 16, g);
      }
      priceTag(st, px, 72, fmt(price), tall ? 120 : 110, g);
      coin(st, cur, paid, gx, 72, 'shown-item', g, 1.35);
      dog = pal(st, 'Dog', 0, 0, 48);
      g.append(dog);
      st.place(dog, tall ? 344 : 260, tall ? 168 : 294);
      pip = m.hoho(46, tall ? 260 : 292);
      numberCards(play, g, tall, () => chosen, v => { chosen = v; });
    },
    answer: () => chosen,
    async react(ok) {
      const on = sameDrawing(play);
      if (ok) {
        state.won = true;
        hop(st, inner(dog), 26);
        st.win(...m.page(tall ? 194 : 150, 90), pip);
        return say(`Yes! The change is ${spokenMoney(cur, q.answer)}.`);
      }
      sad(st, pip);
      say('Count up from the price to the money you gave.');
      const values = fewest(cur, q.answer).reverse();
      const coins = rows(st, cur, values, m.g, 'change-item', { cx: tall ? 194 : 150, y: tall ? 196 : 180, dx: 58, per: 5, gap: 40, k: 0.85 });
      coins.forEach(c => { c.style.visibility = 'hidden'; });
      const total = tag(st, tall ? 214 : 150, tall ? 138 : 124, fmt(price), 'trail', 22, 140, m.g);
      if (!await countOut(st, ctx, coins, values, total, fmt, on, price)) return;
      say('Now tap the change.');
      again(play, () => { total.g.remove(); coins.forEach(c => c.remove()); });
    },
  };
};

const notationGame = (play: Play): Game => {
  const { st, q, say, fmt, state } = play, cur = q.currency;
  const [d, c] = q.parts;
  let chosen: number | null = null, shown = false, pip: Hoho, m: Market, tall = false;
  return {
    draw(p) {
      tall = p.tall;
      m = tall ? market(st, p, 388, 432, 236) : market(st, p, 600, 280, 216);
      const g = m.g, [left, mid, right] = tall ? [90, 194, 298] : [70, 148, 226];
      st.el('circle', { cx: mid, cy: 120, r: 13, fill: '#d8423a', stroke: '#3a2a24', 'stroke-width': 2.5 }, g);
      // Dollars on the left of the big point, cents on the right.
      const notes = rows(st, cur, Array.from({ length: d }, () => 100), g, 'shown-item', { cx: left, y: 46, dx: 48, per: 3, gap: 36, k: 0.75 });
      const cents = rows(st, cur, fewest(cur, c), g, 'shown-item', { cx: right, y: 56, dx: 46, per: 3, gap: 46, k: 0.9 });
      if (!shown) [...notes, ...cents].forEach((n, i) => popUp(st, inner(n), i * 80));
      shown = true;
      tag(st, left, 174, `${d} ${d === 1 ? 'dollar' : 'dollars'}`, 'dollars', 22, 136, g);
      tag(st, right, 174, `${c} cents`, 'cents', 22, 136, g);
      pip = m.hoho(mid, tall ? 252 : 276);
      numberCards(play, g, tall, () => chosen, v => { chosen = v; });
    },
    answer: () => chosen,
    async react(ok) {
      if (ok) {
        state.won = true;
        st.win(...m.page(tall ? 194 : 148, 100), pip);
        return say(`Yes! ${fmt(q.answer)}.`);
      }
      sad(st, pip);
      say('Dollars go before the point. Cents go after it.');
      again(play);
    },
  };
};

export const grade3Challenge = (el: HTMLElement, q: MoneyQuestion, ctx: ToyContext) =>
  shopChallenge(el, q, ctx, { count: countGame, pay: payGame, total: totalGame, change: changeGame, notation: notationGame });
