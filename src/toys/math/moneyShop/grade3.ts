// Grade 3 Explore in mode main: add two prices, and count up the change. Every drawing is made again
// from what the child did, so turning the device keeps it.
import type { ToyContext } from '../../../core/types';
import { tap } from '../measureIt/rest';
import { fitted } from '../measureIt/grade1';
import { sleep } from '../numberLine/scenes';
import { countOut, market, rows, shopExplore, type Topic } from './grade2';
import { CURRENCIES, fewest, money, spokenMoney, usesDecimal } from './money';
import { EXPLORE_THINGS, between, coin, hop, inner, oneOf, pal, popUp, priceTag, tag, thing } from './scenes';
import { box, word } from '../count20/scenes';

// ---------- Two things: tap two and add the prices ----------
function twoTopic({ st, ctx, cur, say }: Topic) {
  const fmt = (n: number) => money(cur, n, usesDecimal(cur, 3));
  const prices = EXPLORE_THINGS.map(() => (cur === 'rupiah' ? 500 * between(2, 40) : 5 * between(10, 100)));
  const picked: number[] = [];
  fitted(st, p => {
    const { tall } = p;
    const m = tall ? market(st, p, 388, 468, 272) : market(st, p, 600, 296, 148), g = m.g;
    const total = tag(st, tall ? 232 : 320, tall ? 422 : 270, 'Tap two things', 'total-result', 22, tall ? 310 : 420, g);
    m.hoho(46, tall ? 466 : 292);
    /** The money for one price comes out under the things. */
    const pile = (nth: number, price: number, pop: boolean) => {
      const coins = rows(st, cur, fewest(cur, price), g, 'total-item', { cx: tall ? [97, 291][nth] : [190, 440][nth], y: tall ? 312 : 180, dx: 46, per: 4, gap: 42, k: 0.75 });
      if (pop) coins.forEach((c, k) => popUp(st, inner(c), k * 110));
    };
    const sumUp = () => {
      const [a, b] = picked.map(k => prices[k]);
      total.set(b === undefined ? `${fmt(a)} + ?` : `${fmt(a)} + ${fmt(b)} = ${fmt(a + b)}`);
    };
    EXPLORE_THINGS.forEach((name, i) => {
      const x = tall ? [100, 288][i % 2] : 75 + i * 150, y = tall ? [100, 222][Math.floor(i / 2)] : 98;
      const it = thing(st, x, y, name, 1.2, g);
      priceTag(st, x, y + 24, fmt(prices[i]), 118, g);
      it.prepend(st.el('rect', { x: -44, y: -68, width: 88, height: 90, fill: 'transparent' }, it)); // behind, so the drawing stays last
      tap(it, `${name}, ${spokenMoney(cur, prices[i])}`, () => {
        if (picked.length > 1 || picked.includes(i)) return;
        picked.push(i);
        hop(st, inner(it), 26);
        ctx.sfx.tick();
        pile(picked.length - 1, prices[i], true);
        sumUp();
        if (picked.length === 1) return say(`${spokenMoney(cur, prices[i])}. Tap one more.`);
        st.burst(...m.page(tall ? 194 : 320, tall ? 422 : 270));
        say(`Altogether ${spokenMoney(cur, prices[picked[0]] + prices[i])}.`);
      });
    });
    picked.forEach((k, nth) => pile(nth, prices[k], false));
    if (picked.length) sumUp();
  });
  say('Tap two things. How much together?');
}

// ---------- Change: count up from the price to the money given ----------
function changeTopic({ st, ctx, cur, say }: Topic) {
  const fmt = (n: number) => money(cur, n, usesDecimal(cur, 3));
  const paid = oneOf(cur === 'rupiah' ? [10000, 20000, 50000] : [500, 1000]);
  const price = paid - CURRENCIES[cur].small * between(2, cur === 'rupiah' ? 12 : 40);
  const name = oneOf(EXPLORE_THINGS), values = fewest(cur, paid - price).reverse();
  let going = false, run = 0;
  fitted(st, p => {
    const { tall } = p;
    const mine = ++run, on = () => st.alive() && mine === run;
    const m = tall ? market(st, p, 388, 464, 176) : market(st, p, 600, 292, 148), g = m.g;
    thing(st, tall ? 56 : 66, tall ? 130 : 122, name, 1.3, g);
    const [px, gx] = tall ? [180, 312] : [220, 364];
    for (const [x, text] of [[px, 'Price'], [gx, 'You give']] as const) {
      box(st, x - 56, 8, 112, 30, '#fffdf7', g as SVGElement, 8);
      word(st, x, 29, text, 17, g);
    }
    priceTag(st, px, 84, fmt(price), 124, g);
    coin(st, cur, paid, gx, 84, 'shown-item', g, 1.5);
    m.hoho(46, tall ? 460 : 288);
    const total = tag(st, tall ? 194 : 306, tall ? 336 : 262, fmt(price), 'demo-total', 24, 330, g);
    const coins = rows(st, cur, values, g, 'change-item', tall
      ? { cx: 194, y: 214, dx: 86, per: 4, gap: 62, k: 1.2 }
      : { cx: 306, y: 186, dx: 66, per: 8, gap: 40, k: 1 });
    coins.forEach(c => { c.style.visibility = 'hidden'; });
    const dog = pal(st, 'Dog', 0, 0, 66);
    g.append(dog);
    st.place(dog, tall ? 318 : 516, tall ? 460 : 152);
    dog.prepend(st.el('rect', { x: -48, y: -100, width: 96, height: 104, fill: 'transparent' }, dog));
    inner(dog).classList.add('mi-bob');
    const result = () => {
      total.set(`${fmt(paid)} − ${fmt(price)} = ${fmt(paid - price)}`);
      hop(st, inner(dog), 26);
      say(`Your change is ${spokenMoney(cur, paid - price)}.`);
    };
    tap(dog, 'Count the change', async () => {
      if (going) return;
      going = true;
      // Count only after the whole sentence: the next line would cut it off. 8 s covers a voice that never reports its end.
      await Promise.all([st.wait(900), Promise.race([say(`Start at ${spokenMoney(cur, price)}. Count up.`), sleep(8000)])]);
      if (await countOut(st, ctx, coins, values, total, fmt, on, price)) result();
    });
    if (going) { // the screen was turned while the coins were coming out
      coins.forEach(c => { c.style.visibility = ''; });
      result();
    }
  });
  if (!going) say('Tap the dog. Count the change.');
}

export const grade3Explore = (el: HTMLElement, ctx: ToyContext) =>
  shopExplore(el, ctx, [['Two things', twoTopic], ['Change', changeTopic]]);
