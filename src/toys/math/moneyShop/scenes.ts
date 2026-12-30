// Money Shop as pop-up book scenes for grades 1-3 (approved mockup phase2-money-popup.html).
// Every grade plays in mode main (grade1.ts, grade2.ts, grade3.ts and the challenge files). Here: the shared
// paper pieces and "Show me".
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { MoneyQuestion } from '../../../packs/math/moneyShop';
import { h } from '../../../ui/dom';
import { highlight } from '../../../ui/motion';
import { friend, L } from '../measureIt/art';
import { tap } from '../measureIt/rest';
import { createStage, type Piece, type Stage2D } from '../measureIt/stage';
import { box, cut, word } from '../count20/scenes';
import { narrator } from '../numberLine/scenes';
import {
  CURRENCIES, face, fewest, kindOf, money, spokenMoney, sum, type CurrencyId,
} from './money';
import { grade1Challenge, grade1Explore } from './grade1';
import { grade2Explore } from './grade2';
import { grade2Challenge } from './grade2Challenge';
import { grade3Explore } from './grade3';
import { grade3Challenge } from './grade3Challenge';

const INK = '#3a2a24';
const FILL = ['#ffe08a', '#d8e0e8', '#ffd257', '#f6b778', '#9fd8f5', '#a8e6b0', '#ffb3bd', '#cdbdf5', '#d3ec8a', '#9fe0d5'];
type Grade = 1 | 2 | 3;

/** Coins and notes offered in the wallet, by grade. */
export const WALLET: Record<CurrencyId, Record<Grade, number[]>> = {
  rupiah: { 1: [100, 200, 500, 1000, 2000, 5000, 10000], 2: [500, 1000, 2000, 5000], 3: [500, 1000, 2000, 5000, 10000, 20000] },
  dollar: { 1: [5, 10, 25, 50, 100, 500, 1000], 2: [5, 10, 25, 50, 100], 3: [5, 10, 25, 50, 100, 500] },
};

const rnd = (n: number) => Math.floor(Math.random() * n);
export const between = (a: number, b: number) => a + rnd(b - a + 1);
export const oneOf = <T,>(a: T[]) => a[rnd(a.length)];
export const noun = (cur: CurrencyId, v: number) => `${spokenMoney(cur, v)} ${kindOf(cur, v)}`;

// ---------- paper pieces ----------
export const hop = (st: Stage2D, e: Element, height = 16) => st.play(e, [{ translate: '0 0' }, { translate: `0 -${height}px` }, { translate: '0 0' }], { duration: 340 });
export const shake = (st: Stage2D, e: Element) => st.play(e, [{ translate: '0 0' }, { translate: '-7px 0' }, { translate: '7px 0' }, { translate: '0 0' }], { duration: 320 });
export const popUp = (st: Stage2D, e: Element, delay = 0) => st.play(e, [{ scale: '1 0' }, { scale: '1 1' }], { duration: 620, delay, easing: 'cubic-bezier(.3,1.7,.5,1)', fill: 'backwards' });
export const inner = (o: Element) => o.lastElementChild!;
/** Text size that keeps `t` inside `w`. */
const fit = (t: string, w: number, max: number) => Math.min(max, Math.floor(w / (t.length * 0.6)));

/** One coin (round) or note (long), centred on x,y. Its drawing is the last child, so it can hop. */
export function coin(st: Stage2D, cur: CurrencyId, v: number, x: number, y: number, role: string, parent: Element = st.svg, k = 1): Piece {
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
export function coinButton(st: Stage2D, o: Piece, label: string, fn: () => void) {
  o.classList.add('ms-coin');
  o.prepend(st.el('rect', { x: -31, y: -30, width: 62, height: 60, fill: 'transparent' }, o));
  tap(o, label, fn);
  return o;
}
/** Coins laid out in rows, centred on cx. */
export function layout(st: Stage2D, cur: CurrencyId, values: number[], cx: number, y: number, role: string, per = 4, parent: Element = st.svg, dx = 66, k = 1) {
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
export const EXPLORE_THINGS = ['teddy bear', 'ball', 'kite', 'book'];
/** The things named in a question, in the order they are named. */
export const thingsIn = (prompt: string) => {
  const text = prompt.toLowerCase();
  return Object.keys(THINGS).map(name => [name, text.search(new RegExp(`\\ba ${name}\\b`))] as const)
    .filter(([, at]) => at >= 0).sort((a, b) => a[1] - b[1]).map(([name]) => name);
};
export function thing(st: Stage2D, x: number, y: number, name: string, k = 1, parent: Element = st.svg) {
  const o = st.g(x, y, parent), b = cut(st, o, 'mi-bob');
  b.innerHTML = THINGS[name];
  st.place(o, x, y, 0, k);
  return o;
}
/** The cat and the dog, the same friends as in the other scenes. */
export function pal(st: Stage2D, name: 'Cat' | 'Dog', x: number, y: number, size: number) {
  const o = st.g(x, y), b = cut(st, o);
  b.innerHTML = `<g transform="scale(${size / 48})">${friend(name, 'calm', 0.34)}</g>`;
  return o;
}
export function priceTag(st: Stage2D, x: number, y: number, t: string, w = 104, parent: Element = st.svg) {
  const o = st.g(x, y, parent), b = cut(st, o);
  st.el('path', { d: `M${-w / 2} 0 L${-w / 2 + 14} -18 H${w / 2} V18 H${-w / 2 + 14}Z`, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, b);
  st.el('circle', { cx: -w / 2 + 13, r: 4, fill: INK }, b);
  word(st, 6, 6, t, fit(t, w - 24, 18), b, '#d8423a').dataset.role = 'price';
  return o;
}
/** A number or a sum on a paper card. */
export function tag(st: Stage2D, x: number, y: number, t: string, role = 'tag', size = 24, w = 150, parent: Element = st.svg) {
  const o = st.g(x, y, parent), b = st.el('g', {}, o);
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
export function purse(st: Stage2D, x: number, y: number, name: string, color: string, parent: Element = st.svg) {
  const o = st.g(x, y, parent), b = cut(st, o);
  b.innerHTML = `<path d="M-42 0 Q-48 -44 -16 -52 H16 Q48 -44 42 0Z" fill="${color}" ${L}/><path d="M-20 -52 q0 -16 20 -16 t20 16" fill="none" ${L}/><circle cy="-51" r="6" fill="#ffd766" ${L}/>`;
  word(st, 0, -14, name, 28, o, '#fffdf7');
  return o;
}
export const PURSES: [string, string][] = [['A', '#6D5BD0'], ['B', '#2f9e77']];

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

// ---------- Explore and Challenge, by grade ----------
export function sceneExplore(el: HTMLElement, ctx: ToyContext): View {
  if (ctx.stage === 1) return grade1Explore(el, ctx);
  return ctx.stage === 2 ? grade2Explore(el, ctx) : grade3Explore(el, ctx);
}

export function gameChallenge(el: HTMLElement, q: MoneyQuestion, ctx: ToyContext): ChallengeView<number | null> {
  if (ctx.stage === 1) return grade1Challenge(el, q, ctx);
  return ctx.stage === 2 ? grade2Challenge(el, q, ctx) : grade3Challenge(el, q, ctx);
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
  const holder = h('div', { class: 'mi-page' }); // mode main sizes the picture through .mi-page
  st.root.replaceWith(holder);
  holder.append(st.root);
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
