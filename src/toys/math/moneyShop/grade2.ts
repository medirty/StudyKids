// Grade 2 in mode main: the toy shop and the two purses, laid out to the shape of the screen.
// Every drawing is made again from what the child did, so turning the device keeps it.
import type { ToyContext, View } from '../../../core/types';
import { button, h } from '../../../ui/dom';
import { fitted, type Page } from '../measureIt/grade1';
import { tap } from '../measureIt/rest';
import { createStage, type Piece, type Stage2D } from '../measureIt/stage';
import { backdrop } from './grade1';
import { CURRENCIES, CURRENCY_IDS, fewest, getCurrency, money, setCurrency, spokenMoney, sum, type CurrencyId } from './money';
import {
  EXPLORE_THINGS, PURSES, WALLET, between, coin, coinButton, hop, inner, noun, oneOf, popUp, priceTag, purse, tag, thing,
} from './scenes';

export type Say = (text: string) => void | Promise<void>; // the promise ends when the voice does
const MAX_ON_COUNTER = 10;
const PLAIN = 'bg-white border-2 border-slate-300 text-slate-700 text-lg min-h-14 !px-1';

/** The stall fills the screen; one layer of lw x lh sits on it as large as it fits. */
export function market(st: Stage2D, p: Page, lw: number, lh: number, counterAt: number) {
  const { W, H, tall } = p;
  const y0 = tall ? 34 : 24, y1 = H - 6, side = tall ? 4 : 8;
  const s = Math.min((W - 2 * side) / lw, (y1 - y0) / lh);
  const tx = (W - lw * s) / 2, ty = y0 + (y1 - y0 - lh * s) * 0.35;
  backdrop(st, p, ty + counterAt * s);
  const g = st.el('g', { transform: `translate(${tx} ${ty}) scale(${s})` });
  return {
    g,
    /** A point of the layer on the page. */
    page: (x: number, y: number): [number, number] => [tx + x * s, ty + y * s],
    /** Hoho stands on a spot the layout keeps free. */
    hoho(x: number, y: number) {
      const pip = st.hohoAt(x, y, 0.6);
      g.append(pip);
      return pip;
    },
  };
}
export type Market = ReturnType<typeof market>;

/** Money in rows of `per`, centred on cx. */
export function rows(st: Stage2D, cur: CurrencyId, values: number[], parent: Element, role: string, at: { cx: number; y: number; dx: number; per: number; gap?: number; k?: number }) {
  const { cx, y, dx, per, gap = 0, k = 1 } = at;
  return values.map((v, i) => {
    const r = Math.floor(i / per), inRow = Math.min(per, values.length - r * per);
    return coin(st, cur, v, cx - (inRow - 1) * dx / 2 + (i % per) * dx, y + r * gap, role, parent, k);
  });
}

/** Put the coins out one by one while the number grows. False once that drawing is gone. */
export async function countOut(st: Stage2D, ctx: ToyContext, coins: Piece[], values: number[], into: ReturnType<typeof tag>, fmt: (n: number) => string, on: () => boolean, from = 0) {
  let n = from;
  for (const [i, v] of values.entries()) {
    if (!on()) return false;
    n += v;
    coins[i].style.visibility = '';
    hop(st, inner(coins[i]), 20);
    into.set(fmt(n));
    ctx.sfx.tick();
    await st.wait(650);
  }
  return on();
}

/** The counter: tap money below to put it down, tap it on the counter to take it back. `paid` is kept by the caller. */
export function payCounter(st: Stage2D, ctx: ToyContext, g: Element, tall: boolean, cur: CurrencyId, paid: number[], say: Say, o: {
  price: number; trayY: [number, number]; walletY: number; stopWhenPaid?: boolean; locked?: () => boolean; changed?: () => void; wallet?: number[];
}) {
  let shown: Piece[] = [];
  const draw = () => {
    shown.forEach(c => c.remove());
    shown = rows(st, cur, paid, g, 'tray-item', { cx: tall ? 194 : 390, y: o.trayY[0], dx: tall ? 76 : 80, per: 5, gap: o.trayY[1] - o.trayY[0], k: tall ? 1.15 : 1.05 });
    shown.forEach((c, i) => coinButton(st, c, `Take back ${spokenMoney(cur, paid[i])}`, () => {
      if (o.locked?.()) return;
      paid.splice(i, 1);
      ctx.sfx.tick();
      draw();
      o.changed?.();
    }));
  };
  const values = o.wallet ?? WALLET[cur][2], dx = (tall ? 388 : 500) / values.length;
  values.forEach((v, i) => {
    const c = coin(st, cur, v, (tall ? 194 : 330) + (i - (values.length - 1) / 2) * dx, o.walletY, 'wallet-item', g, values.length > 4 ? 1 : 1.2);
    coinButton(st, c, noun(cur, v), () => {
      if (o.locked?.()) return;
      if (o.stopWhenPaid && sum(paid) >= o.price) return say('You paid enough. Tap money on the counter to take it back.');
      if (paid.length >= MAX_ON_COUNTER) return say('The counter is full. Tap money there to take it back.');
      paid.push(v);
      paid.sort((a, b) => b - a);
      ctx.sfx.tick();
      hop(st, inner(c), 14);
      draw();
      o.changed?.();
    });
  });
  draw();
  return { coins: () => shown };
}

/** The price tag, with a finger-sized area behind it. */
export function bigTag(st: Stage2D, g: Element, x: number, y: number, text: string, k: number) {
  const o = priceTag(st, x, y, text, 124, g);
  o.prepend(st.el('rect', { x: -66, y: -26, width: 132, height: 52, fill: 'transparent' }, o));
  st.place(o, x, y, 0, k);
  return o;
}

export interface Topic { st: Stage2D; ctx: ToyContext; cur: CurrencyId; say: Say; again: () => void }

// ---------- Shop: pay for a thing and get the change ----------
function shopTopic({ st, ctx, cur, say, again }: Topic) {
  const price = cur === 'rupiah' ? 500 * between(2, 16) : 5 * between(3, 30), name = oneOf(EXPLORE_THINGS);
  const paid: number[] = [];
  const fmt = (n: number) => money(cur, n);
  fitted(st, p => {
    const { tall } = p;
    const m = tall ? market(st, p, 388, 468, 170) : market(st, p, 600, 296, 192), g = m.g;
    const it = thing(st, 72, tall ? 158 : 188, name, tall ? 1.5 : 1.2, g);
    const label = bigTag(st, g, tall ? 282 : 76, tall ? 42 : 88, fmt(price), tall ? 1.25 : 1.15);
    tap(label, 'Change the price', again);
    inner(label).classList.add('mi-bob');
    const pip = m.hoho(tall ? 178 : 165, tall ? 160 : 188);
    const total = tag(st, tall ? 290 : 390, tall ? 112 : 26, fmt(sum(paid)), 'tray-total', 22, 140, g);
    let change: Piece[] = [];
    const back = () => {
      const over = sum(paid) - price;
      change.forEach(c => c.remove());
      change = over > 0 ? rows(st, cur, fewest(cur, over), g, 'change-item', { cx: tall ? 194 : 390, y: tall ? 350 : 200, dx: 60, per: 6, k: 0.85 }) : [];
    };
    payCounter(st, ctx, g, tall, cur, paid, say, {
      price, stopWhenPaid: true, trayY: tall ? [210, 280] : [84, 148], walletY: tall ? 428 : 258,
      changed() {
        const n = sum(paid);
        total.set(fmt(n));
        back();
        change.forEach((c, i) => popUp(st, inner(c), i * 120));
        if (n < price) return say(`${spokenMoney(cur, price - n)} more.`);
        if (n > price) return say(`Your change is ${spokenMoney(cur, n - price)}.`);
        hop(st, inner(it), 30);
        st.win(...m.page(72, tall ? 100 : 140), pip);
        say('Exactly right! No change.');
      },
    });
    back();
  });
  say(`The ${name} costs ${spokenMoney(cur, price)}. Tap money to pay.`);
}

// ---------- Purses: open two purses and see which has more ----------
function pursesTopic({ st, ctx, cur, say }: Topic) {
  const make = () => Array.from({ length: between(2, 3) }, () => oneOf(WALLET[cur][2])).sort((a, b) => b - a);
  const a = make();
  let b = make();
  while (sum(a) === sum(b)) b = make();
  const sums = [a, b], started = [false, false], opened = [false, false];
  const fmt = (n: number) => money(cur, n);
  let run = 0;
  fitted(st, p => {
    const { tall } = p;
    const mine = ++run, on = () => st.alive() && mine === run;
    const m = tall ? market(st, p, 388, 440, 180) : market(st, p, 600, 270, 172), g = m.g;
    const pip = m.hoho(tall ? 194 : 300, tall ? 436 : 268);
    const cx = tall ? [97, 291] : [160, 440];
    const show = (i: number, hidden: boolean) => {
      const coins = rows(st, cur, sums[i], g, 'compare-item', tall
        ? { cx: cx[i], y: 172, dx: 0, per: 1, gap: 66, k: 1.5 }
        : { cx: cx[i], y: 134, dx: 86, per: 3, k: 1.25 });
      if (hidden) coins.forEach(c => { c.style.visibility = 'hidden'; });
      const total = tag(st, cx[i], tall ? 362 : 214, fmt(hidden ? 0 : sum(sums[i])), 'purse-total', 22, 140, g);
      return { coins, total };
    };
    const result = (i: number) => {
      opened[i] = true;
      if (!opened[1 - i]) return say(`Purse ${PURSES[i][0]} has ${spokenMoney(cur, sum(sums[i]))}. Now open the other one.`);
      const w = sum(sums[i]) > sum(sums[1 - i]) ? i : 1 - i;
      st.win(...m.page(cx[w], 60), pip);
      say(`Purse ${PURSES[w][0]} has more. ${spokenMoney(cur, sum(sums[w]))} is more than ${spokenMoney(cur, sum(sums[1 - w]))}.`);
    };
    PURSES.forEach(([name, color], i) => {
      const bag = purse(st, cx[i], tall ? 136 : 82, name, color, g);
      bag.dataset.role = 'purse';
      st.el('rect', { x: -44, y: -70, width: 88, height: 74, fill: 'transparent' }, bag);
      tap(bag, `Open purse ${name}`, async () => {
        if (started[i]) return;
        started[i] = true;
        const { coins, total } = show(i, true);
        if (await countOut(st, ctx, coins, sums[i], total, fmt, on)) result(i);
      });
      if (!started[i]) return;
      show(i, false);
      if (!opened[i]) result(i); // the screen was turned while the coins were coming out
    });
  });
  say('Tap a purse. Which one has more?');
}

const TOPICS: [string, (t: Topic) => void][] = [['Shop', shopTopic], ['Purses', pursesTopic]];

export const grade2Explore = (el: HTMLElement, ctx: ToyContext) => shopExplore(el, ctx, TOPICS);

/** The page around the Explore scenes: two topic tabs, the two currencies, the picture and one line. */
export function shopExplore(el: HTMLElement, ctx: ToyContext, topics: [string, (t: Topic) => void][]): View {
  let cur = getCurrency(), topic = 0;
  const out = h('p', { class: 'text-center font-display font-bold text-lg min-h-14', role: 'scene-say' });
  out.setAttribute('aria-live', 'polite');
  const holder = h('div', { class: 'mi-page' });
  let st: Stage2D | undefined;
  const tabs = topics.map(([name], i) => button(name, () => { topic = i; show(); }, PLAIN, 'scene-topic'));
  const currencies = CURRENCY_IDS.map(id => {
    const b = button(`${CURRENCIES[id].flag} ${CURRENCIES[id].label}`, () => { cur = id; setCurrency(id); ctx.sfx.tick(); show(); }, PLAIN, 'currency');
    b.dataset.id = id;
    return b;
  });
  function show() {
    st?.destroy();
    const page = st = createStage();
    const say: Say = text => {
      if (!page.alive()) return;
      out.textContent = text;
      if (ctx.autoRead) return ctx.speech.speak(text).catch(() => {});
    };
    holder.replaceChildren(page.root);
    topics[topic][1]({ st: page, ctx, cur, say, again: show });
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === topic)));
    currencies.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.id === cur)));
  }
  show();
  const tabRow = h('div', { class: 'mi-tabs grid gap-2' }, ...tabs, ...currencies);
  tabRow.style.gridTemplateColumns = 'repeat(4, minmax(0, 1fr))';
  const explore = h('div', { class: 'mi-explore flex flex-col gap-2 w-full min-w-0' }, tabRow, holder, out, h('div', { class: 'mi-tools' }));
  const root = h('div', { class: 'mi-root w-full min-w-0 max-w-[640px] mx-auto' }, explore);
  el.append(root);
  return { destroy: () => { st?.destroy(); root.remove(); } };
}
