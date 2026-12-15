import type { ContentPack, Question, Rng, Stage } from '../../core/types';
import { drawFresh, pick, randInt, shuffle } from '../../core/rng';
import {
  CURRENCIES, fewest, getCurrency, kindOf, money, spokenMoney, sum, usesDecimal, type CurrencyId,
} from '../../toys/math/moneyShop/money';

/**
 * find: tap the coin or note worth a value (options are coins and notes).
 * read: one coin or note is shown, pick its value.
 * count: a purse is shown, pick the total.
 * compare: two purses, tap the one with more (or less). Answer is 1 (purse A) or 2 (purse B).
 * pay: build exactly the price with coins and notes. Answer is the amount in the tray.
 * total / change: a short shop story, pick the amount.
 * notation: Dollar only, grade 3 (3Nm.01): write dollars and cents with a decimal point.
 * Amounts are whole numbers in the smallest unit (rupiah, or cents). The currency is the child's choice, saved on the device.
 */
export type MoneyQuestion = Question & {
  kind: 'find' | 'read' | 'count' | 'compare' | 'pay' | 'total' | 'change' | 'notation';
  currency: CurrencyId;
  decimal: boolean;
  items: number[];              // read, count: the coins and notes shown
  purses: number[][];           // compare: two purses
  parts: number[];              // total: the two prices. change: [price, paid]. notation: [dollars, cents]
  options: number[];            // choices (compare and pay have none)
  answer: number;
  tip: string;
};

type Maker = (rng: Rng, cur: CurrencyId, stage: Stage) => Omit<MoneyQuestion, 'id' | 'currency' | 'decimal'>;
type Fields = Partial<Pick<MoneyQuestion, 'items' | 'purses' | 'options' | 'parts'>>;

const THINGS = ['a toy car', 'a ball', 'a book', 'a teddy bear', 'a kite', 'a puzzle', 'a lunch box'];
const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

const base = (kind: MoneyQuestion['kind'], answer: number, prompt: string, spoken: string, tip: string, f: Fields = {}) =>
  ({ kind, answer, prompt, spoken, tip, items: [], purses: [], options: [], parts: [], ...f });

/** Four choices: the answer, the given wrong choices, then near numbers; shuffled. */
function choices(rng: Rng, answer: number, step: number, wrongs: number[] = []): number[] {
  const set = new Set<number>();
  for (const w of wrongs) if (w > 0 && w !== answer && set.size < 3) set.add(w);
  for (let k = 1; set.size < 3; k++) {
    for (const v of [answer + step * k, answer - step * k]) if (v > 0 && v !== answer && set.size < 3) set.add(v);
  }
  return shuffle(rng, [answer, ...set]);
}

const multipleOf = (rng: Rng, step: number, min: number, max: number) =>
  step * randInt(rng, Math.ceil(min / step), Math.floor(max / step));

/** A purse: a few different-or-equal coins and notes, biggest first. */
function purse(rng: Rng, pool: number[], count: number, maxTotal: number): number[] {
  for (;;) {
    const items = Array.from({ length: count }, () => pick(rng, pool)).sort((a, b) => b - a);
    if (sum(items) <= maxTotal) return items;
  }
}

const fourValues = (rng: Rng, pool: number[], must: number) => {
  const others = shuffle(rng, pool.filter(v => v !== must)).slice(0, 3);
  return shuffle(rng, [must, ...others]);
};

const find: Maker = (rng, cur, stage) => {
  const pool = CURRENCIES[cur].pools[stage as 1 | 2 | 3];
  const target = pick(rng, pool);
  const kind = kindOf(cur, target);
  return base('find', target, `Tap the ${money(cur, target)} ${kind}.`, `Tap the ${spokenMoney(cur, target)} ${kind}.`,
    'Read the number on each coin or note. Look for the one that matches.', { options: fourValues(rng, pool, target) });
};

const read: Maker = (rng, cur, stage) => {
  const pool = CURRENCIES[cur].pools[stage as 1 | 2 | 3];
  const value = pick(rng, pool);
  const kind = kindOf(cur, value);
  return base('read', value, `How much is this ${kind} worth?`, `How much is this ${kind} worth?`,
    'Read the number printed on it. It tells you how much it is worth.', { items: [value], options: fourValues(rng, pool, value) });
};

const count: Maker = (rng, cur, stage) => {
  const c = CURRENCIES[cur];
  const maxTotal = stage === 2 ? (cur === 'rupiah' ? 20000 : 500) : (cur === 'rupiah' ? 100000 : 5000);
  const items = purse(rng, c.pools[stage as 1 | 2 | 3], stage === 2 ? randInt(rng, 2, 4) : randInt(rng, 3, 5), maxTotal);
  const total = sum(items);
  const step = Math.min(...items);
  return base('count', total, 'How much money is here?', 'How much money is here?',
    'Start with the biggest coin or note. Add the others one at a time.',
    { items, options: choices(rng, total, step, [total - items[items.length - 1], total + items[items.length - 1]]) });
};

const compare: Maker = (rng, cur, stage) => {
  const pool = CURRENCIES[cur].pools[stage as 1 | 2 | 3];
  const maxTotal = cur === 'rupiah' ? 20000 : 500;
  let a: number[], b: number[];
  do { a = purse(rng, pool, randInt(rng, 2, 3), maxTotal); b = purse(rng, pool, randInt(rng, 2, 3), maxTotal); } while (sum(a) === sum(b));
  const dir = pick(rng, ['more', 'less']);
  const answer = (sum(a) > sum(b)) === (dir === 'more') ? 1 : 2;
  const text = `Which purse has ${dir} money, A or B?`;
  return base('compare', answer, text, text, 'Add up each purse first. Then compare the two totals.', { purses: [a, b] });
};

const pay: Maker = (rng, cur, stage) => {
  const c = CURRENCIES[cur];
  const { min, max } = c.prices[stage === 2 ? 2 : 3];
  const target = multipleOf(rng, c.small, min, max);
  const text = `Pay exactly ${money(cur, target, usesDecimal(cur, stage))}. Tap coins and notes.`;
  return base('pay', target, text, `Pay exactly ${spokenMoney(cur, target)}. Tap coins and notes.`,
    'Start with the biggest coin or note that fits. Then fill the rest.');
};

const total: Maker = (rng, cur, stage) => {
  const c = CURRENCIES[cur];
  const dec = usesDecimal(cur, stage);
  const half = c.prices[3].max / 2;
  const x = multipleOf(rng, c.small, c.prices[3].min, half);
  let y = multipleOf(rng, c.small, c.prices[3].min, half);
  if (y === x) y = x === c.prices[3].min ? x + c.small : x - c.small;
  const [t1, t2] = shuffle(rng, THINGS).slice(0, 2);
  const answer = x + y;
  return base('total', answer,
    `${cap(t1)} costs ${money(cur, x, dec)} and ${t2} costs ${money(cur, y, dec)}. How much altogether?`,
    `${cap(t1)} costs ${spokenMoney(cur, x)} and ${t2} costs ${spokenMoney(cur, y)}. How much altogether?`,
    'Add the two prices. Work in parts, big parts first.',
    { parts: [x, y], options: choices(rng, answer, c.small * 2, [Math.abs(x - y), answer + c.big]) });
};

const change: Maker = (rng, cur, stage) => {
  const c = CURRENCIES[cur];
  const dec = usesDecimal(cur, stage);
  const paid = pick(rng, c.paid);
  const price = multipleOf(rng, c.small, Math.max(c.prices[3].min, paid / 10), paid - c.small);
  const thing = pick(rng, THINGS);
  const answer = paid - price;
  return base('change', answer,
    `You buy ${thing} for ${money(cur, price, dec)}. You give ${money(cur, paid, dec)}. How much change do you get?`,
    `You buy ${thing} for ${spokenMoney(cur, price)}. You give ${spokenMoney(cur, paid)}. How much change do you get?`,
    'Change is what is left. Count up from the price to the money you gave.',
    { parts: [price, paid], options: choices(rng, answer, c.small * 2, [paid + price, price]) });
};

const notation: Maker = (rng, cur) => {
  const dollars = randInt(rng, 1, 9), cents = 5 * randInt(rng, 1, 19);
  const answer = dollars * 100 + cents;
  const flipped = Number(String(cents).padStart(2, '0').split('').reverse().join(''));
  const text = `${dollars} ${dollars === 1 ? 'dollar' : 'dollars'} and ${cents} cents. How do you write it with a decimal point?`;
  return base('notation', answer, text, text, 'Dollars go before the point. Cents go after it.',
    { parts: [dollars, cents], options: choices(rng, answer, 100, [answer * 100, dollars * 100 + flipped, cents * 100 + dollars]) });
};

const MAKERS: Record<Stage, (cur: CurrencyId) => Maker[]> = {
  1: () => [find, find, read, read],
  2: () => [count, count, compare, compare, pay, find],
  3: cur => [total, total, change, change, pay, count, ...(cur === 'dollar' ? [notation, notation] : [])],
  4: () => [], 5: () => [], 6: () => [],
};

const BY_KIND: Record<MoneyQuestion['kind'], Maker> = { find, read, count, compare, pay, total, change, notation };

/** One fresh question of a given kind, for the Explore "Show me" demo (not scored, not seeded). */
export function sampleMoneyQuestion(kind: MoneyQuestion['kind'], cur: CurrencyId, stage: Stage): MoneyQuestion {
  const m = BY_KIND[kind](Math.random, cur, stage);
  return { id: 'showme', ...m, currency: cur, decimal: usesDecimal(cur, stage) };
}

function generateQuestions(stage: Stage, n: number, rng: Rng): MoneyQuestion[] {
  const cur = getCurrency();
  const makers = MAKERS[stage](cur);
  const seen: string[] = [];
  const out: MoneyQuestion[] = [];
  for (let i = 0; i < n; i++) {
    const q = drawFresh(seen, () => {
      const m = pick(rng, makers)(rng, cur, stage);
      return { ...m, currency: cur, decimal: usesDecimal(cur, stage) };
    }, f => JSON.stringify(f));
    out.push({ id: `q${i + 1}`, ...q });
  }
  return out;
}

const say = (q: MoneyQuestion, amount: number) => money(q.currency, amount, q.decimal);

function how(q: MoneyQuestion): string {
  const m = (n: number) => say(q, n);
  switch (q.kind) {
    case 'find': return `Find the ${kindOf(q.currency, q.answer)} with ${m(q.answer)} printed on it.`;
    case 'read': return `This ${kindOf(q.currency, q.items[0])} is worth ${m(q.answer)}.`;
    case 'count': return `Add them up: ${q.items.map(m).join(' + ')} = ${m(q.answer)}.`;
    case 'compare': {
      const [a, b] = q.purses.map(sum);
      return `Purse A is ${m(a)}. Purse B is ${m(b)}. So the answer is purse ${q.answer === 1 ? 'A' : 'B'}.`;
    }
    case 'pay': return `One way: ${fewest(q.currency, q.answer).map(m).join(' + ')} = ${m(q.answer)}.`;
    case 'total': return `Add the prices: ${q.parts.map(m).join(' + ')} = ${m(q.answer)}.`;
    case 'change': return `Take the price away from the money you gave: ${m(q.parts[1])} − ${m(q.parts[0])} = ${m(q.answer)}.`;
    case 'notation': return `The dollars go before the point, the cents after it: ${m(q.answer)}.`;
  }
}

function hintFor(q: MoneyQuestion, answer: number | null): string {
  if (q.kind !== 'pay') return answer === null ? 'Pick an answer first.' : q.tip;
  if (answer === null || answer === 0) return 'Tap coins and notes to fill the tray.';
  return answer > q.answer ? 'That is too much. Tap one in the tray to take it out.' : 'That is not enough yet. Add more coins or notes.';
}

/** sampleOne: one question of a kind, for the Explore "Show me" demo (the engine reads it from ctx.pack). */
export const moneyShopPack: ContentPack<MoneyQuestion, number | null> & { sampleOne: typeof sampleMoneyQuestion } = {
  generateQuestions,
  sampleOne: sampleMoneyQuestion,
  check(q, answer) {
    if (answer === q.answer) return { correct: true };
    return { correct: false, hint: hintFor(q, answer) };
  },
  explain(q, answer) {
    return { why: answer === null ? 'This needs an answer.' : 'Let us look at it together.', how: how(q) };
  },
};
