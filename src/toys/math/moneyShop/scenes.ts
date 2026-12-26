// Money Shop as pop-up book scenes for grades 1-3 (approved mockup phase2-money-popup.html).
// Grade 1: the piggy bank. Grade 2: the toy shop and two purses. Grade 3: two toys and the change.
import type { ChallengeView, Stage, ToyContext, View } from '../../../core/types';
import type { MoneyQuestion } from '../../../packs/math/moneyShop';
import { button, h } from '../../../ui/dom';
import { highlight } from '../../../ui/motion';
import { friend, L } from '../measureIt/art';
import { tap } from '../measureIt/rest';
import { createStage, type Piece, type Stage2D } from '../measureIt/stage';
import { sad, type Hoho } from '../mirrorMove/page';
import { box, cut, word } from '../count20/scenes';
import { narrator, sleep } from '../numberLine/scenes';
import {
  CURRENCIES, CURRENCY_IDS, face, fewest, getCurrency, kindOf, money, setCurrency, spokenMoney, sum, usesDecimal, type CurrencyId,
} from './money';

const INK = '#3a2a24';
const PLAIN = 'bg-white border-2 border-slate-300 text-slate-700 text-lg min-h-14 !px-2';
const FILL = ['#ffe08a', '#d8e0e8', '#ffd257', '#f6b778', '#9fd8f5', '#a8e6b0', '#ffb3bd', '#cdbdf5', '#d3ec8a', '#9fe0d5'];
type Say = (text: string) => void | Promise<void>; // the promise ends when the voice does
type Grade = 1 | 2 | 3;

/** Coins and notes offered in the wallet, by grade. */
const WALLET: Record<CurrencyId, Record<Grade, number[]>> = {
  rupiah: { 1: [100, 200, 500, 1000, 2000, 5000, 10000], 2: [500, 1000, 2000, 5000], 3: [500, 1000, 2000, 5000, 10000, 20000] },
  dollar: { 1: [5, 10, 25, 50, 100, 500, 1000], 2: [5, 10, 25, 50, 100], 3: [5, 10, 25, 50, 100, 500] },
};
const MAX_ON_COUNTER = 10;

const rnd = (n: number) => Math.floor(Math.random() * n);
const between = (a: number, b: number) => a + rnd(b - a + 1);
const oneOf = <T,>(a: T[]) => a[rnd(a.length)];
const gradeOf = (stage: Stage): Grade => (stage >= 3 ? 3 : stage as Grade);
const noun = (cur: CurrencyId, v: number) => `${spokenMoney(cur, v)} ${kindOf(cur, v)}`;

// ---------- paper pieces ----------
const hop = (st: Stage2D, e: Element, height = 16) => st.play(e, [{ translate: '0 0' }, { translate: `0 -${height}px` }, { translate: '0 0' }], { duration: 340 });
const shake = (st: Stage2D, e: Element) => st.play(e, [{ translate: '0 0' }, { translate: '-7px 0' }, { translate: '7px 0' }, { translate: '0 0' }], { duration: 320 });
const popUp = (st: Stage2D, e: Element, delay = 0) => st.play(e, [{ scale: '1 0' }, { scale: '1 1' }], { duration: 620, delay, easing: 'cubic-bezier(.3,1.7,.5,1)', fill: 'backwards' });
const inner = (o: Element) => o.lastElementChild!;
/** Text size that keeps `t` inside `w`. */
const fit = (t: string, w: number, max: number) => Math.min(max, Math.floor(w / (t.length * 0.6)));

/** One coin (round) or note (long), centred on x,y. Its drawing is the last child, so it can hop. */
function coin(st: Stage2D, cur: CurrencyId, v: number, x: number, y: number, role: string, parent: Element = st.svg, k = 1): Piece {
  const o = st.g(x, y, parent), b = cut(st, o);
  st.place(o, x, y, 0, k);
  o.dataset.role = role;
  o.dataset.value = String(v);
  const fill = FILL[CURRENCIES[cur].denoms.findIndex(d => d.value === v) % FILL.length];
  if (kindOf(cur, v) === 'note') {
    st.el('rect', { x: -31, y: -18, width: 62, height: 36, rx: 6, fill, stroke: INK, 'stroke-width': 2.2 }, b);
    st.el('rect', { x: -26, y: -13, width: 52, height: 26, rx: 4, fill: 'none', stroke: '#fffdf7', 'stroke-width': 1.8 }, b);
  } else {
    st.el('circle', { r: 23, fill, stroke: INK, 'stroke-width': 2.2 }, b);
    st.el('circle', { r: 18, fill: 'none', stroke: '#fffdf7', 'stroke-width': 1.8 }, b);
  }
  const f = face(cur, v);
  if (f.top) {
    word(st, 0, -4, f.top, 9, b);
    word(st, 0, 11, f.main, f.main.length > 5 ? 11 : 13, b);
  } else word(st, 0, 5, f.main, 15, b);
  return o;
}
/** The coin itself is the button; a finger-sized see-through area sits over it. */
function coinButton(st: Stage2D, o: Piece, label: string, fn: () => void) {
  o.classList.add('ms-coin');
  o.prepend(st.el('rect', { x: -31, y: -30, width: 62, height: 60, fill: 'transparent' }, o));
  tap(o, label, fn);
  return o;
}
/** Every coin and note of this grade on the wooden counter. */
function wallet(st: Stage2D, cur: CurrencyId, values: number[], fn: (v: number, c: Piece) => void) {
  const n = values.length, per = Math.min(5, n);
  values.forEach((v, i) => {
    const r = Math.floor(i / per), k = r ? n - per : per;
    const c = coin(st, cur, v, 200 - (k - 1) * 35 + (i % per) * 70, 232 + r * 44 + (n <= per ? 16 : 0), 'wallet-item');
    coinButton(st, c, noun(cur, v), () => fn(v, c));
  });
}
/** Coins laid out in rows, centred on cx. */
function layout(st: Stage2D, cur: CurrencyId, values: number[], cx: number, y: number, role: string, per = 4, parent: Element = st.svg, dx = 66, k = 1) {
  return values.map((v, i) => {
    const r = Math.floor(i / per), inRow = Math.min(per, values.length - r * per);
    return coin(st, cur, v, cx - (inRow - 1) * dx / 2 + (i % per) * dx, y + r * 46, role, parent, k);
  });
}
/** The market stall: still and pale, so the coins stand out. */
function stall(st: Stage2D) {
  st.el('rect', { width: 400, height: 300, fill: '#dff0f7' });
  st.piece(`<path d="M-10 250 V130 C60 100 120 140 200 118 C280 96 340 132 410 108 V250Z" fill="#cfe8b8" ${L}/>`, 60);
  for (let i = 0; i < 9; i++) st.el('path', { d: `M${i * 46 - 7} -8 H${i * 46 + 39} V22 A23 14 0 0 1 ${i * 46 - 7} 22Z`, fill: i % 2 ? '#fffdf7' : '#f58b84', stroke: INK, 'stroke-width': 1.8 });
  st.el('rect', { width: 400, height: 300, fill: '#fffaf0', opacity: 0.4 });
  box(st, -10, 208, 420, 110, '#d9a25f', st.svg, 10);
  st.el('path', { d: 'M0 222 H400', stroke: '#8a5a34', 'stroke-width': 2, opacity: 0.5 });
}

const eyes = (y: number) => [-8, 8].map(x => `<ellipse cx="${x}" cy="${y}" rx="3.6" ry="4.8" fill="${INK}"/><circle cx="${x + 1.2}" cy="${y - 1.8}" r="1.5" fill="#fff"/>`).join('');
/** The things the questions talk about, drawn with their feet at 0,0. */
const THINGS: Record<string, string> = {
  'toy car': `<path d="M-32 -10 V-24 Q-30 -28 -20 -28 L-12 -44 H14 L24 -28 Q32 -28 32 -20 V-10Z" fill="#d8423a" ${L}/><circle cx="-18" cy="-8" r="9" fill="${INK}"/><circle cx="18" cy="-8" r="9" fill="${INK}"/>`,
  'teddy bear': `<circle cx="-17" cy="-52" r="9" fill="#c98a4b" ${L}/><circle cx="17" cy="-52" r="9" fill="#c98a4b" ${L}/><ellipse cy="-15" rx="21" ry="17" fill="#c98a4b" ${L}/><ellipse cy="-12" rx="11" ry="10" fill="#ecd49a"/><circle cy="-38" r="20" fill="#d9a25f" ${L}/>${eyes(-42)}<path d="M-4 -33 Q0 -29 4 -33" fill="none" ${L}/>`,
  'ball': `<circle cy="-26" r="26" fill="#4fb3ea" ${L}/><path d="M-26 -26 Q0 -12 26 -26 M0 -52 Q-16 -26 0 0" fill="none" stroke="#fffdf7" stroke-width="4"/>`,
  'kite': `<path d="M0 -62 L22 -36 L0 -6 L-22 -36Z" fill="#ffcf3f" ${L}/><path d="M0 -62 V-6 M-22 -36 H22 M0 -6 q10 8 0 14" fill="none" ${L}/>`,
  'book': `<path d="M-26 -46 Q-12 -52 0 -44 Q12 -52 26 -46 V-6 Q12 -12 0 -4 Q-12 -12 -26 -6Z" fill="#fffdf7" ${L}/><path d="M0 -44 V-4" fill="none" ${L}/><path d="M-19 -34 h11 M-19 -24 h11 M8 -34 h11 M8 -24 h11" fill="none" stroke="#7cc6ef" stroke-width="3"/>`,
  'puzzle': `<path d="M-24 0 V-18 q12 4 12 -6 t-12 -6 V-48 H-6 q-4 -12 6 -12 t6 12 H24 V0Z" fill="#b58be0" ${L}/>`,
  'lunch box': `<path d="M-14 -38 q0 -14 14 -14 t14 14" fill="none" ${L}/><rect x="-28" y="-38" width="56" height="38" rx="8" fill="#62c24c" ${L}/><path d="M-28 -24 H28" fill="none" ${L}/>`,
};
const EXPLORE_THINGS = ['teddy bear', 'ball', 'kite', 'book'];
/** The things named in a question, in the order they are named. */
const thingsIn = (prompt: string) => {
  const text = prompt.toLowerCase();
  return Object.keys(THINGS).map(name => [name, text.search(new RegExp(`\\ba ${name}\\b`))] as const)
    .filter(([, at]) => at >= 0).sort((a, b) => a[1] - b[1]).map(([name]) => name);
};
function thing(st: Stage2D, x: number, y: number, name: string, k = 1, parent: Element = st.svg) {
  const o = st.g(x, y, parent), b = cut(st, o, 'mi-bob');
  b.innerHTML = THINGS[name];
  st.place(o, x, y, 0, k);
  return o;
}
/** The cat and the dog, the same friends as in the other scenes. */
function pal(st: Stage2D, name: 'Cat' | 'Dog', x: number, y: number, size: number) {
  const o = st.g(x, y), b = cut(st, o);
  b.innerHTML = `<g transform="scale(${size / 48})">${friend(name, 'calm', 0.34)}</g>`;
  return o;
}
function priceTag(st: Stage2D, x: number, y: number, t: string, w = 104) {
  const o = st.g(x, y), b = cut(st, o);
  st.el('path', { d: `M${-w / 2} 0 L${-w / 2 + 14} -18 H${w / 2} V18 H${-w / 2 + 14}Z`, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, b);
  st.el('circle', { cx: -w / 2 + 13, r: 4, fill: INK }, b);
  word(st, 6, 6, t, fit(t, w - 24, 18), b, '#d8423a').dataset.role = 'price';
  return o;
}
/** A number or a sum on a paper card. */
function tag(st: Stage2D, x: number, y: number, t: string, role = 'tag', size = 24, w = 150) {
  const o = st.g(x, y), b = st.el('g', {}, o);
  box(st, -w / 2, -21, w, 42, '#fffdf7', b);
  const text = word(st, 0, size * 0.35, t, fit(t || '0', w - 14, size), b, '#d8423a');
  text.dataset.role = role;
  return {
    g: o,
    set(v: string) {
      text.textContent = v;
      text.setAttribute('font-size', String(fit(v, w - 14, size)));
      st.play(b, [{ scale: '1.15' }, { scale: '1' }], { duration: 220 });
    },
  };
}
/** A purse: closed lid on top, coins come out of it. */
function purse(st: Stage2D, x: number, y: number, name: string, color: string, parent: Element = st.svg) {
  const o = st.g(x, y, parent), b = cut(st, o);
  b.innerHTML = `<path d="M-42 0 Q-48 -44 -16 -52 H16 Q48 -44 42 0Z" fill="${color}" ${L}/><path d="M-20 -52 q0 -16 20 -16 t20 16" fill="none" ${L}/><circle cy="-51" r="6" fill="#ffd766" ${L}/>`;
  word(st, 0, -14, name, 28, o, '#fffdf7');
  return o;
}
const PURSES: [string, string][] = [['A', '#6D5BD0'], ['B', '#2f9e77']];

/** Put the coins out one by one while the number grows. False once the page is gone. */
async function countUp(st: Stage2D, ctx: ToyContext, coins: Piece[], values: number[], into: ReturnType<typeof tag>, fmt: (n: number) => string, from = 0) {
  let n = from;
  for (const [i, v] of values.entries()) {
    if (!st.alive()) return false;
    n += v;
    coins[i].style.visibility = '';
    hop(st, inner(coins[i]), 20);
    into.set(fmt(n));
    ctx.sfx.tick();
    await st.wait(650);
  }
  return st.alive();
}

/** Pay at the counter: tap money to put it down, tap it on the counter to take it back. */
function counter(st: Stage2D, ctx: ToyContext, cur: CurrencyId, pool: number[], say: Say, o: {
  price: number; stopWhenPaid?: boolean; locked?: () => boolean; changed?: (paid: number[]) => void;
}) {
  const paid: number[] = [];
  let shown: Piece[] = [];
  const draw = () => {
    shown.forEach(c => c.remove());
    shown = layout(st, cur, paid, 230, 104, 'tray-item', 6, st.svg, Math.min(66, 300 / Math.max(1, Math.min(6, paid.length))));
    shown.forEach((c, i) => coinButton(st, c, `Take back ${spokenMoney(cur, paid[i])}`, () => {
      if (o.locked?.()) return;
      paid.splice(i, 1);
      ctx.sfx.tick();
      draw();
      o.changed?.(paid);
    }));
  };
  wallet(st, cur, pool, (v, c) => {
    if (o.locked?.()) return;
    if (o.stopWhenPaid && sum(paid) >= o.price) return say('You paid enough. Tap money on the counter to take it back.');
    if (paid.length >= MAX_ON_COUNTER) return say('The counter is full. Tap money there to take it back.');
    paid.push(v);
    paid.sort((a, b) => b - a);
    ctx.sfx.tick();
    hop(st, inner(c), 14);
    draw();
    o.changed?.(paid);
  });
  return { paid, coins: () => shown };
}

// ---------- Explore ----------
interface Page { st: Stage2D; ctx: ToyContext; cur: CurrencyId; say: Say; fmt: (n: number) => string; again: () => void }
type Topic = [string, (p: Page) => void];
const price2 = (cur: CurrencyId) => (cur === 'rupiah' ? 500 * between(2, 16) : 5 * between(3, 30));
const guide = (st: Stage2D, x = 30, y = 298) => st.hohoAt(x, y, 0.36);

/** Grade 1: tap money, it drops into the piggy bank and is named. */
function piggyTopic({ st, ctx, cur, say, fmt }: Page) {
  stall(st);
  const pig = st.g(200, 104), b = cut(st, pig);
  b.innerHTML = `<path d="M-46 30 V46 H-30 V34Z M30 34 V46 H46 V30Z" fill="#ef8f9c" ${L}/><ellipse rx="62" ry="44" fill="#ffb3c1" ${L}/><path d="M-48 -28 L-52 -54 L-28 -40Z" fill="#ffb3c1" ${L}/><ellipse cx="-46" cy="6" rx="19" ry="15" fill="#ef8f9c" ${L}/><circle cx="-52" cy="6" r="3.5" fill="${INK}"/><circle cx="-40" cy="6" r="3.5" fill="${INK}"/><ellipse cx="-32" cy="-18" rx="3.6" ry="4.8" fill="${INK}"/><rect x="-2" y="-45" width="34" height="7" rx="3" fill="${INK}"/><path d="M62 -4 q16 -6 8 -16 q-8 -4 -6 6" fill="none" ${L}/>`;
  const last = tag(st, 200, 182, '?', 'tray-total', 24, 180);
  guide(st);
  let busy = false;
  wallet(st, cur, WALLET[cur][1], async (v, c) => {
    if (busy) return;
    busy = true;
    const fly = coin(st, cur, v, c._p[0], c._p[1], 'flying');
    await st.go(fly, 214, 30, { ms: 520, s: 1.5 });
    if (!st.alive()) return;
    last.set(fmt(v));
    say(`${noun(cur, v)}.`);
    await st.wait(700);
    if (!st.alive()) return;
    await st.go(fly, 214, 62, { ms: 300, s: 0.4, ease: 'ease-in' });
    fly.remove();
    hop(st, b, 12);
    ctx.sfx.tick();
    busy = false;
  });
  say('Tap money. Feed the piggy!');
}

/** Grade 2: pay at the toy shop and get the change. */
function shopTopic({ st, ctx, cur, say, fmt, again }: Page) {
  stall(st);
  const price = price2(cur), name = oneOf(EXPLORE_THINGS);
  const it = thing(st, 72, 190, name, 1.15);
  const label = priceTag(st, 120, 60, fmt(price), 124);
  guide(st);
  const total = tag(st, 286, 60, fmt(0), 'tray-total', 22);
  tap(label, 'Change the price', again);
  inner(label).classList.add('mi-bob');
  let change: Piece[] = [];
  counter(st, ctx, cur, WALLET[cur][2], say, {
    price, stopWhenPaid: true,
    changed(paid) {
      const n = sum(paid);
      total.set(fmt(n));
      change.forEach(c => c.remove());
      change = [];
      if (n < price) return say(`${spokenMoney(cur, price - n)} more.`);
      if (n === price) {
        hop(st, inner(it), 30);
        st.burst(72, 150);
        return say('Exactly right! No change.');
      }
      change = layout(st, cur, fewest(cur, n - price), 230, 188, 'change-item', 6, st.svg, 52, 0.8);
      change.forEach((c, i) => popUp(st, inner(c), i * 120));
      say(`Your change is ${spokenMoney(cur, n - price)}.`);
    },
  });
  say(`The ${name} costs ${spokenMoney(cur, price)}. Tap money to pay. Tap the price tag for a new one.`);
}

/** Grade 2: open two purses and see which has more. */
function pursesTopic({ st, cur, ctx, say, fmt }: Page) {
  stall(st);
  const make = () => Array.from({ length: between(2, 3) }, () => oneOf(WALLET[cur][2])).sort((a, b) => b - a);
  const a = make();
  let b = make();
  while (sum(a) === sum(b)) b = make();
  const sums = [a, b], opened: (number | undefined)[] = [undefined, undefined], started = [false, false];
  guide(st);
  PURSES.forEach(([name, color], i) => {
    const x = 110 + i * 180, p = purse(st, x, 134, name, color);
    p.dataset.role = 'purse';
    st.el('rect', { x: -44, y: -70, width: 88, height: 74, fill: 'transparent' }, p);
    tap(p, `Open purse ${name}`, async () => {
      if (started[i]) return;
      started[i] = true;
      const total = tag(st, x, 268, fmt(0), 'purse-total', 22, 140);
      const coins = layout(st, cur, sums[i], x, 170, 'compare-item', 2);
      coins.forEach(c => { c.style.visibility = 'hidden'; });
      if (!await countUp(st, ctx, coins, sums[i], total, fmt)) return;
      opened[i] = sum(sums[i]);
      const other = opened[1 - i];
      if (other === undefined) return say(`Purse ${name} has ${spokenMoney(cur, opened[i]!)}. Now open the other one.`);
      const w = opened[i]! > other ? i : 1 - i;
      st.burst(110 + w * 180, 100);
      say(`Purse ${PURSES[w][0]} has more. ${spokenMoney(cur, opened[w]!)} is more than ${spokenMoney(cur, opened[1 - w]!)}.`);
    });
  });
  say('Tap a purse. Which one has more?');
}

/** Grade 3: tap two things and add the prices. */
function twoTopic({ st, ctx, cur, say, fmt }: Page) {
  stall(st);
  const prices = EXPLORE_THINGS.map(() => (cur === 'rupiah' ? 500 * between(2, 40) : 5 * between(10, 100)));
  const picked: number[] = [];
  const total = tag(st, 210, 276, 'Tap two things', 'total-result', 20, 350);
  guide(st);
  EXPLORE_THINGS.forEach((name, i) => {
    const x = 56 + i * 96, it = thing(st, x, 124, name);
    priceTag(st, x, 146, fmt(prices[i]), 94);
    it.prepend(st.el('rect', { x: -34, y: -70, width: 68, height: 74, fill: 'transparent' }, it)); // behind, so the drawing stays last
    tap(it, `${name}, ${spokenMoney(cur, prices[i])}`, () => {
      if (picked.length > 1 || picked.includes(i)) return;
      picked.push(i);
      hop(st, inner(it), 26);
      ctx.sfx.tick();
      const coins = layout(st, cur, fewest(cur, prices[i]), 116 + (picked.length - 1) * 170, 192, 'total-item', 4, st.svg, 38, 0.72);
      coins.forEach((c, k) => popUp(st, inner(c), k * 110));
      if (picked.length === 1) {
        total.set(`${fmt(prices[i])} + ?`);
        return say(`${spokenMoney(cur, prices[i])}. Tap one more.`);
      }
      const [a, b] = picked.map(k => prices[k]);
      total.set(`${fmt(a)} + ${fmt(b)} = ${fmt(a + b)}`);
      st.burst(240, 220);
      say(`Altogether ${spokenMoney(cur, a + b)}.`);
    });
  });
  say('Tap two things. How much together?');
}

/** The shop dog with a price tag and the money that was given. */
function till(st: Stage2D, cur: CurrencyId, fmt: (n: number) => string, price: number, paid: number, name: string | undefined) {
  stall(st);
  if (name) thing(st, 52, 118, name, 0.95);
  box(st, 104, 38, 84, 24, '#fffdf7', st.svg, 8);
  word(st, 146, 55, 'Price', 15);
  box(st, 264, 38, 84, 24, '#fffdf7', st.svg, 8);
  word(st, 306, 55, 'You give', 15);
  priceTag(st, 146, 86, fmt(price), 118);
  coin(st, cur, paid, 306, 90, 'shown-item', st.svg, 1.3);
  return pal(st, 'Dog', 352, 200, 60);
}

/** Grade 3: count up from the price to the money given. */
function changeTopic({ st, ctx, cur, say, fmt }: Page) {
  const paid = oneOf(cur === 'rupiah' ? [10000, 20000, 50000] : [500, 1000]);
  const price = paid - CURRENCIES[cur].small * between(2, cur === 'rupiah' ? 12 : 40);
  const dog = till(st, cur, fmt, price, paid, oneOf(EXPLORE_THINGS));
  guide(st);
  const total = tag(st, 210, 268, fmt(price), 'demo-total', 24, 330);
  const values = fewest(cur, paid - price).reverse();
  const coins = layout(st, cur, values, 176, 160, 'change-item', 4, st.svg, 64);
  coins.forEach(c => { c.style.visibility = 'hidden'; });
  dog.prepend(st.el('rect', { x: -40, y: -90, width: 80, height: 94, fill: 'transparent' }, dog));
  inner(dog).classList.add('mi-bob');
  let going = false;
  tap(dog, 'Count the change', async () => {
    if (going) return;
    going = true;
    // Count only after the whole sentence: the next line would cut it off. 8 s covers a voice that never reports its end.
    await Promise.all([st.wait(900), Promise.race([say(`Start at ${spokenMoney(cur, price)}. Count up.`), sleep(8000)])]);
    if (!await countUp(st, ctx, coins, values, total, fmt, price)) return;
    total.set(`${fmt(paid)} − ${fmt(price)} = ${fmt(paid - price)}`);
    hop(st, inner(dog), 26);
    say(`Your change is ${spokenMoney(cur, paid - price)}.`);
  });
  say('Tap the dog. Count the change.');
}

const TOPICS: Record<Grade, Topic[]> = {
  1: [['Piggy bank', piggyTopic]],
  2: [['Shop', shopTopic], ['Purses', pursesTopic]],
  3: [['Two things', twoTopic], ['Change', changeTopic]],
};

export function sceneExplore(el: HTMLElement, ctx: ToyContext): View {
  const grade = gradeOf(ctx.stage), topics = TOPICS[grade];
  let cur = getCurrency(), topic = 0;
  const out = h('p', { class: 'flex-1 text-center font-display font-bold text-lg min-h-14', role: 'say' });
  out.setAttribute('aria-live', 'polite');
  const hear = button('🔊', () => { void ctx.speech.speak(out.textContent ?? '').catch(() => {}); }, 'bg-white border-2 border-slate-300 text-xl rounded-full', 'speak');
  hear.setAttribute('aria-label', 'Hear it again');
  const holder = h('div');
  let st: Stage2D | undefined;
  const tabs = topics.length > 1 ? topics.map(([name], i) => button(name, () => { topic = i; show(); }, PLAIN, 'scene-topic')) : [];
  const currencies = CURRENCY_IDS.map(id => {
    const b = button(`${CURRENCIES[id].flag} ${CURRENCIES[id].label}`, () => { cur = id; setCurrency(id); ctx.sfx.tick(); show(); }, PLAIN, 'currency');
    b.dataset.id = id;
    return b;
  });
  function show() {
    st?.destroy();
    const page = st = createStage();
    let ready = false; // the first line is shown, not spoken
    const say: Say = text => {
      if (!page.alive()) return;
      out.textContent = text;
      if (ready && ctx.autoRead) return ctx.speech.speak(text).catch(() => {});
    };
    holder.replaceChildren(page.root);
    const c = cur;
    topics[topic][1]({ st: page, ctx, cur: c, say, fmt: n => money(c, n, usesDecimal(c, ctx.stage)), again: show });
    ready = true;
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === topic)));
    currencies.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.id === cur)));
  }
  show();
  const tabRow = (kids: HTMLElement[]) => h('div', { class: 'grid grid-flow-col auto-cols-fr gap-2' }, ...kids);
  const root = h('div', { class: 'flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' },
    ...(tabs.length ? [tabRow(tabs)] : []), tabRow(currencies),
    holder, h('div', { class: 'flex items-center gap-2' }, out, hear));
  el.append(root);
  return { destroy: () => { st?.destroy(); root.remove(); } };
}

// ---------- Challenge ----------
interface Game {
  answer(): number | null;
  /** What happens in the scene on Check. Resolves when the child has seen it. */
  react(ok: boolean): Promise<void> | void;
}
interface Play { st: Stage2D; ctx: ToyContext; q: MoneyQuestion; cur: CurrencyId; say: Say; fmt: (n: number) => string; pip: () => Hoho }

/** Number cards to choose from. */
function cards({ st, ctx, q, fmt }: Play, busy: () => boolean) {
  let chosen: number | null = null;
  const all = q.options.map((v, i) => {
    const o = st.g(53 + i * 98, 262);
    o.classList.add('ms-card');
    st.el('rect', { class: 'mi-ring', x: -51, y: -33, width: 102, height: 66, rx: 18 }, o);
    const b = cut(st, o, 'mi-bob');
    st.el('rect', { x: -46, y: -28, width: 92, height: 56, rx: 14, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, b);
    const t = fmt(v).replace(/^Rp /, '');
    if (q.currency === 'rupiah') word(st, 0, -7, 'Rp', 13, b);
    word(st, 0, q.currency === 'rupiah' ? 16 : 7, t, fit(t, 80, 20), b);
    o.dataset.role = 'option';
    o.dataset.value = String(v);
    o.setAttribute('aria-pressed', 'false');
    return tap(o, fmt(v), () => {
      if (busy()) return;
      chosen = v;
      all.forEach(x => x.setAttribute('aria-pressed', String(x === o)));
      ctx.sfx.tick();
    });
  });
  return () => chosen;
}

/** Keeps the page still while a try is shown, then clears what it left behind so the child can try again. */
function turns(st: Stage2D) {
  let busy = false, tidy = () => {};
  return {
    busy: () => busy,
    start() { tidy(); busy = true; },
    /** The answer is right: the page stays as it is. */
    end() { tidy = () => {}; },
    again(clean: () => void = () => {}) {
      const clear = () => {
        if (tidy !== clear || !st.alive()) return;
        tidy = () => {};
        clean();
        busy = false;
      };
      tidy = clear;
      void st.wait(1800).then(clear);
    },
  };
}

function findGame({ st, ctx, q, cur, say, pip }: Play): Game {
  stall(st);
  const cat = pal(st, 'Cat', 96, 196, 92);
  tag(st, 250, 96, money(cur, q.answer), 'wanted', 34, 190);
  const turn = turns(st);
  let chosen: number | null = null;
  const coins = q.options.map((v, i) => {
    const c = coin(st, cur, v, 96 + i * 84, 248, 'option', st.svg, 1.2);
    inner(c).setAttribute('data-role', 'option-piece');
    c.setAttribute('aria-pressed', 'false');
    return coinButton(st, c, noun(cur, v), () => {
      if (turn.busy()) return;
      chosen = v;
      coins.forEach(x => x.setAttribute('aria-pressed', String(x === c)));
      hop(st, inner(c), 12);
      ctx.sfx.tick();
    });
  });
  return {
    answer: () => chosen,
    async react(ok) {
      const c = coins[q.options.indexOf(chosen!)];
      turn.start();
      if (ok) {
        await st.go(c, 140, 150, { ms: 600, s: 1.2 });
        if (!st.alive()) return;
        hop(st, inner(cat), 24);
        st.win(200, 110, pip());
        turn.end();
        return say(`Yes! That is ${spokenMoney(cur, q.answer)}.`);
      }
      shake(st, inner(c));
      sad(st, pip());
      say('Look at the number on each one. Try again.');
      turn.again();
    },
  };
}

function readGame(p: Play): Game {
  const { st, q, cur, say, pip } = p;
  stall(st);
  const big = coin(st, cur, q.items[0], 200, 104, 'shown-item', st.svg, 2.6);
  st.loop(inner(big), [{ rotate: '-5deg' }, { rotate: '5deg' }], 1400);
  const turn = turns(st);
  const chosen = cards(p, turn.busy);
  return {
    answer: chosen,
    react(ok) {
      turn.start();
      hop(st, inner(big), ok ? 26 : 10);
      if (ok) {
        st.win(200, 110, pip());
        turn.end();
        return say(`Yes! ${spokenMoney(cur, q.answer)}.`);
      }
      sad(st, pip());
      say('Read the number on it. Try again.');
      turn.again();
    },
  };
}

function countGame(p: Play): Game {
  const { st, ctx, q, cur, say, fmt, pip } = p;
  stall(st);
  purse(st, 200, 86, '', '#6D5BD0');
  const coins = layout(st, cur, q.items, 200, 128, 'shown-item', 3, st.svg, 78);
  coins.forEach((c, i) => popUp(st, inner(c), i * 140));
  const turn = turns(st);
  const chosen = cards(p, turn.busy);
  return {
    answer: chosen,
    async react(ok) {
      turn.start();
      if (ok) {
        coins.forEach(c => hop(st, inner(c), 18));
        st.win(200, 110, pip());
        turn.end();
        return say(`Yes! ${spokenMoney(cur, q.answer)}.`);
      }
      sad(st, pip());
      say('Count with me, biggest first.');
      const total = tag(st, 320, 58, '', 'trail', 22, 130);
      if (!await countUp(st, ctx, coins, q.items, total, fmt)) return;
      say('Now tap the card that matches.');
      turn.again(() => total.g.remove());
    },
  };
}

function compareGame({ st, ctx, q, cur, say, fmt, pip }: Play): Game {
  stall(st);
  const turn = turns(st);
  let chosen: number | null = null;
  const coins: Piece[][] = [];
  const groups = q.purses.map((items, i) => {
    const x = 110 + i * 180, [name, color] = PURSES[i], o = st.g(0, 0);
    o.classList.add('ms-card');
    st.el('rect', { class: 'mi-ring', x: x - 82, y: 42, width: 164, height: 214, rx: 30 }, o);
    st.el('rect', { x: x - 82, y: 42, width: 164, height: 214, fill: 'transparent' }, o);
    const bag = purse(st, x, 112, name, color, o);
    coins[i] = layout(st, cur, items, x, 148, 'shown-item', 2, o);
    o.dataset.role = 'purse';
    o.setAttribute('aria-pressed', 'false');
    return tap(o, `Purse ${name}`, () => {
      if (turn.busy()) return;
      chosen = i + 1;
      groups.forEach(g => g.setAttribute('aria-pressed', String(g === o)));
      hop(st, bag.firstElementChild!, 10);
      ctx.sfx.tick();
    });
  });
  return {
    answer: () => chosen,
    async react(ok) {
      turn.start();
      if (ok) {
        st.win(110 + (q.answer - 1) * 180, 90, pip());
        turn.end();
        return say(`Yes! Purse ${PURSES[q.answer - 1][0]}.`);
      }
      sad(st, pip());
      say('Count each purse.');
      const totals = [0, 1].map(i => tag(st, 110 + i * 180, 274, '', 'purse-total', 20, 130));
      for (const i of [0, 1]) if (!await countUp(st, ctx, coins[i], q.purses[i], totals[i], fmt)) return;
      say('Now tap again.');
      turn.again(() => totals.forEach(t => t.g.remove()));
    },
  };
}

function payGame({ st, ctx, q, cur, say, fmt, pip }: Play): Game {
  stall(st);
  const it = thing(st, 72, 190, oneOf(EXPLORE_THINGS), 1.15);
  priceTag(st, 120, 56, fmt(q.answer), 124);
  const turn = turns(st);
  const c = counter(st, ctx, cur, WALLET[cur][gradeOf(ctx.stage)], say, { price: q.answer, locked: turn.busy });
  return {
    answer: () => (c.paid.length ? sum(c.paid) : null),
    async react(ok) {
      turn.start();
      if (ok) {
        await st.go(it, 200, 190, { ms: 600, s: 1.4 });
        if (!st.alive()) return;
        st.win(200, 110, pip());
        turn.end();
        return say('Yes! You paid exactly.');
      }
      const total = tag(st, 300, 56, fmt(0), 'tray-total', 22, 130);
      if (!await countUp(st, ctx, c.coins(), [...c.paid], total, fmt)) return;
      sad(st, pip());
      say(sum(c.paid) > q.answer ? 'That is too much. Tap one on the counter to take it back.' : 'Not enough yet. Put more money down.');
      turn.again(() => total.g.remove());
    },
  };
}

function totalGame(p: Play): Game {
  const { st, q, cur, say, fmt, pip } = p;
  stall(st);
  const names = thingsIn(q.prompt);
  const things = q.parts.map((price, i) => {
    const x = 116 + i * 168;
    priceTag(st, x, 176, fmt(price), 116);
    return names[i] ? thing(st, x, 150, names[i], 1.2) : undefined;
  });
  word(st, 200, 128, '+', 40);
  const turn = turns(st);
  const chosen = cards(p, turn.busy);
  return {
    answer: chosen,
    react(ok) {
      turn.start();
      things.forEach(t => { if (t) (ok ? hop(st, inner(t), 26) : shake(st, inner(t))); });
      if (ok) {
        st.win(200, 110, pip());
        turn.end();
        return say(`Yes! ${spokenMoney(cur, q.answer)}.`);
      }
      sad(st, pip());
      say('Add the two prices. Big parts first.');
      turn.again();
    },
  };
}

function changeGame(p: Play): Game {
  const { st, ctx, q, cur, say, fmt, pip } = p;
  const [price, paid] = q.parts;
  const dog = till(st, cur, fmt, price, paid, thingsIn(q.prompt)[0]);
  const turn = turns(st);
  const chosen = cards(p, turn.busy);
  return {
    answer: chosen,
    async react(ok) {
      turn.start();
      if (ok) {
        hop(st, inner(dog), 26);
        st.win(200, 110, pip());
        turn.end();
        return say(`Yes! The change is ${spokenMoney(cur, q.answer)}.`);
      }
      sad(st, pip());
      say('Count up from the price to the money you gave.');
      const values = fewest(cur, q.answer).reverse();
      const coins = layout(st, cur, values, 176, 180, 'change-item', 5, st.svg, 56);
      coins.forEach(c => { c.style.visibility = 'hidden'; });
      const total = tag(st, 186, 134, fmt(price), 'trail', 20, 130);
      if (!await countUp(st, ctx, coins, values, total, fmt, price)) return;
      say('Now tap the change.');
      turn.again(() => { total.g.remove(); coins.forEach(c => c.remove()); });
    },
  };
}

/** Dollars on the left of the big point, cents on the right. */
function dollarsPage(st: Stage2D, q: MoneyQuestion) {
  stall(st);
  const [d, c] = q.parts;
  st.el('circle', { cx: 200, cy: 154, r: 13, fill: '#d8423a', stroke: INK, 'stroke-width': 2.5 });
  Array.from({ length: d }, (_, i) => coin(st, q.currency, 100, 46 + (i % 3) * 50, 78 + Math.floor(i / 3) * 32, 'shown-item', st.svg, 0.75))
    .forEach((n, i) => popUp(st, inner(n), i * 80));
  layout(st, q.currency, fewest(q.currency, c), 300, 86, 'shown-item', 3, st.svg, 50).forEach((n, i) => popUp(st, inner(n), 400 + i * 80));
  tag(st, 96, 188, `${d} ${d === 1 ? 'dollar' : 'dollars'}`, 'dollars', 20, 130);
  tag(st, 300, 188, `${c} cents`, 'cents', 20, 130);
}

function notationGame(p: Play): Game {
  const { st, q, say, fmt, pip } = p;
  dollarsPage(st, q);
  const turn = turns(st);
  const chosen = cards(p, turn.busy);
  return {
    answer: chosen,
    react(ok) {
      turn.start();
      if (ok) {
        st.win(200, 110, pip());
        turn.end();
        return say(`Yes! ${fmt(q.answer)}.`);
      }
      sad(st, pip());
      say('Dollars go before the point. Cents go after it.');
      turn.again();
    },
  };
}

const GAMES: Record<MoneyQuestion['kind'], (p: Play) => Game> = {
  find: findGame, read: readGame, count: countGame, compare: compareGame,
  pay: payGame, total: totalGame, change: changeGame, notation: notationGame,
};

function buildGame(el: HTMLElement, q: MoneyQuestion, ctx: ToyContext) {
  const st = createStage();
  const out = h('p', { class: 'text-center font-display font-bold text-lg min-h-14', role: 'say' });
  out.setAttribute('aria-live', 'polite');
  const say: Say = text => { out.textContent = text; }; // Challenge never speaks on its own
  let hoho: Hoho;
  const game = GAMES[q.kind]({ st, ctx, q, cur: q.currency, say, fmt: n => money(q.currency, n, q.decimal), pip: () => hoho });
  // Hoho stands in front of the scenery, higher up where number cards fill the bottom.
  hoho = guide(st, 30, ['read', 'count', 'change'].includes(q.kind) ? 206 : q.kind === 'total' || q.kind === 'notation' ? 226 : 298);
  const root = h('div', { class: 'flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, st.root, out);
  el.append(root);
  return { game, destroy: () => { st.destroy(); root.remove(); } };
}

export function gameChallenge(el: HTMLElement, q: MoneyQuestion, ctx: ToyContext): ChallengeView<number | null> {
  let page = buildGame(el, q, ctx);
  let seen: Promise<void> | void;
  return {
    // Check calls this: the scene then acts out what the child chose.
    getAnswer: () => {
      const a = page.game.answer();
      if (a !== null) seen = page.game.react(a === q.answer);
      return a;
    },
    settle: () => seen,
    hasAnswer: () => page.game.answer() !== null,
    reset: () => { page.destroy(); seen = undefined; page = buildGame(el, q, ctx); },
    destroy: () => page.destroy(),
  };
}

// ---------- "Show me" ----------
export async function gameDemonstrate(el: HTMLElement, q: MoneyQuestion, ctx: ToyContext): Promise<View> {
  const cur = q.currency;
  const fmt = (n: number) => money(cur, n, q.decimal);
  const st = createStage();
  st.root.style.pointerEvents = 'none'; // pictures are buttons, so the page stops listening
  const note = h('p', { class: 'text-center font-display text-lg font-bold text-emerald-700 w-full', role: 'demo-result' });
  const root = h('div', { class: 'flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, st.root, note);
  el.append(root);
  const view: View = { destroy: () => { st.destroy(); root.remove(); } };
  const nar = narrator(ctx, () => root.isConnected); // removed (self or any ancestor) mid-way: stop cleanly

  /** Money comes out one piece at a time and the number grows. */
  const drop = async (values: number[], coins: Piece[], total: ReturnType<typeof tag>, from = 0) => {
    let n = from;
    coins.forEach(c => { c.style.visibility = 'hidden'; });
    for (const [i, v] of values.entries()) {
      if (!await nar.beat()) return false;
      n += v;
      coins[i].style.visibility = '';
      popUp(st, inner(coins[i]));
      total.set(fmt(n));
      ctx.sfx.tick();
      nar.speak(spokenMoney(cur, n));
    }
    return true;
  };
  const finish = async (text: string, spoken: string) => {
    note.textContent = text;
    highlight(note);
    nar.speak(spoken);
    await nar.beat();
    return view;
  };

  switch (q.kind) {
    case 'find':
    case 'read': {
      stall(st);
      const values = q.kind === 'find' ? q.options : q.items;
      const coins = layout(st, cur, values, 200, 130, 'demo-option', 4, st.svg, 90, q.kind === 'find' ? 1.2 : 2.6);
      if (!await nar.beat()) return view;
      const hit = coins[q.kind === 'find' ? values.indexOf(q.answer) : 0];
      hit.classList.add('ms-coin');
      hit.setAttribute('aria-pressed', 'true');
      hop(st, inner(hit), 24);
      ctx.sfx.tick();
      return q.kind === 'find'
        ? finish(`This ${kindOf(cur, q.answer)} has ${fmt(q.answer)} printed on it.`, `This one is ${spokenMoney(cur, q.answer)}`)
        : finish(`Read the number: it is worth ${fmt(q.answer)}.`, `It is worth ${spokenMoney(cur, q.answer)}`);
    }
    case 'count':
    case 'pay': {
      stall(st);
      const values = q.kind === 'count' ? q.items : fewest(cur, q.answer);
      const total = tag(st, 200, 60, fmt(0), 'demo-total');
      if (!await drop(values, layout(st, cur, values, 200, 130, 'demo-item', 5), total)) return view;
      return q.kind === 'count'
        ? finish(`${values.map(fmt).join(' + ')} = ${fmt(q.answer)}`, `Altogether ${spokenMoney(cur, q.answer)}`)
        : finish(`${fmt(q.answer)}: exactly the price.`, `That makes ${spokenMoney(cur, q.answer)}`);
    }
    case 'compare': {
      stall(st);
      for (const [i, items] of q.purses.entries()) {
        const x = 110 + i * 180;
        purse(st, x, 112, ...PURSES[i]);
        const total = tag(st, x, 274, fmt(0), 'demo-total', 20, 130);
        if (!await drop(items, layout(st, cur, items, x, 148, 'demo-item', 2), total)) return view;
      }
      const [won, lost] = [sum(q.purses[q.answer - 1]), sum(q.purses[2 - q.answer])];
      st.burst(110 + (q.answer - 1) * 180, 90);
      return finish(`Purse ${PURSES[q.answer - 1][0]} is the answer: ${fmt(won)} against ${fmt(lost)}.`, `Purse ${PURSES[q.answer - 1][0]}`);
    }
    case 'total': {
      stall(st);
      const [x, y] = q.parts;
      const total = tag(st, 200, 60, fmt(0), 'demo-total', 24, 200);
      nar.speak(`${spokenMoney(cur, x)} plus ${spokenMoney(cur, y)}`);
      for (const [i, price] of q.parts.entries()) {
        const values = fewest(cur, price), cx = 108 + i * 184;
        priceTag(st, cx, 110, fmt(price), 116);
        if (!await drop(values, layout(st, cur, values, cx, 160, 'demo-item', 4, st.svg, 42, 0.72), total, i ? x : 0)) return view;
      }
      return finish(`${fmt(x)} + ${fmt(y)} = ${fmt(q.answer)}`, `Altogether ${spokenMoney(cur, q.answer)}`);
    }
    case 'change': {
      const [price, paid] = q.parts;
      till(st, cur, fmt, price, paid, thingsIn(q.prompt)[0]);
      const total = tag(st, 200, 268, fmt(price), 'demo-total', 24, 200);
      nar.speak(`Start at ${spokenMoney(cur, price)}. Count up to ${spokenMoney(cur, paid)}`);
      const values = fewest(cur, q.answer).reverse();
      if (!await drop(values, layout(st, cur, values, 176, 160, 'demo-item', 4, st.svg, 64), total, price)) return view;
      return finish(`${fmt(paid)} − ${fmt(price)} = ${fmt(q.answer)}. That is your change.`, `Your change is ${spokenMoney(cur, q.answer)}`);
    }
    case 'notation': {
      dollarsPage(st, q);
      const [d, c] = q.parts;
      nar.speak(`${d} ${d === 1 ? 'dollar' : 'dollars'}, and ${c} cents`);
      if (!await nar.beat()) return view;
      tag(st, 200, 250, fmt(q.answer), 'demo-total', 30, 150);
      ctx.sfx.tick();
      return finish(`Dollars go before the point, cents after it: ${fmt(q.answer)}`, `Write it as ${spokenMoney(cur, q.answer)}`);
    }
  }
}
