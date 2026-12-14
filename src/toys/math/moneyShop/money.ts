import type { Stage } from '../../../core/types';

/**
 * Money for Money Shop. Amounts are whole numbers in the smallest unit:
 * rupiah for Rupiah, cents for Dollar. Coins and notes are made-up generic designs, not copies of real money.
 */
export type CurrencyId = 'rupiah' | 'dollar';
export type DenomKind = 'coin' | 'note';
export interface Denom { value: number; kind: DenomKind }

export interface Currency {
  id: CurrencyId;
  label: string;
  flag: string;
  denoms: Denom[];          // smallest first, every value is different
  small: number;            // the smallest price step used in Explore
  big: number;              // the bigger price step
  prices: Record<2 | 3, { min: number; max: number }>; // price range in Explore and Challenge, by grade
  paid: number[];           // notes a child may hand over when asking for change (grade 3)
  pools: Record<1 | 2 | 3, number[]>; // values used for recognising and counting, by grade
}

const coin = (value: number): Denom => ({ value, kind: 'coin' });
const note = (value: number): Denom => ({ value, kind: 'note' });

export const CURRENCIES: Record<CurrencyId, Currency> = {
  rupiah: {
    id: 'rupiah', label: 'Rupiah', flag: '🇮🇩',
    denoms: [coin(100), coin(200), coin(500), coin(1000), note(2000), note(5000), note(10000), note(20000), note(50000), note(100000)],
    small: 500, big: 5000,
    prices: { 2: { min: 500, max: 9000 }, 3: { min: 1000, max: 50000 } },
    paid: [5000, 10000, 20000, 50000],
    pools: { 1: [100, 200, 500, 1000, 2000, 5000, 10000], 2: [100, 200, 500, 1000, 2000, 5000, 10000], 3: [100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000] },
  },
  dollar: {
    id: 'dollar', label: 'Dollar', flag: '🇺🇸',
    denoms: [coin(5), coin(10), coin(25), coin(50), note(100), note(500), note(1000), note(2000)],
    small: 5, big: 100,
    prices: { 2: { min: 10, max: 200 }, 3: { min: 50, max: 1000 } },
    paid: [500, 1000, 2000],
    pools: { 1: [5, 10, 25, 50, 100, 500, 1000], 2: [5, 10, 25, 50, 100, 500], 3: [5, 10, 25, 50, 100, 500, 1000, 2000] },
  },
};

export const CURRENCY_IDS: CurrencyId[] = ['rupiah', 'dollar'];
const KEY = 'studykids.currency';

function defaultStorage(): Storage | null {
  try { return globalThis.localStorage ?? null; } catch { return null; }
}

/** The chosen currency, remembered on this device. Rupiah until the child picks Dollar. */
export function getCurrency(storage?: Storage): CurrencyId {
  try {
    const v = (storage ?? defaultStorage())?.getItem(KEY);
    return v === 'dollar' || v === 'rupiah' ? v : 'rupiah';
  } catch { return 'rupiah'; }
}

export function setCurrency(id: CurrencyId, storage?: Storage): void {
  try { (storage ?? defaultStorage())?.setItem(KEY, id); } catch { /* storage unavailable */ }
}

export const kindOf = (cur: CurrencyId, value: number): DenomKind =>
  CURRENCIES[cur].denoms.find(d => d.value === value)?.kind ?? 'coin';

const thousands = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

/** Written the English way: Rp 5,000 and $2.50. `decimal` always shows the point (grade 3 Dollar). */
export function money(cur: CurrencyId, amount: number, decimal = false): string {
  if (cur === 'rupiah') return `Rp ${thousands(amount)}`;
  if (decimal) return `$${(amount / 100).toFixed(2)}`;
  if (amount < 100) return `${amount}¢`;
  return amount % 100 === 0 ? `$${amount / 100}` : `$${(amount / 100).toFixed(2)}`;
}

/** Words for the voice: no symbols. */
export function spokenMoney(cur: CurrencyId, amount: number): string {
  if (cur === 'rupiah') return `${amount} rupiah`;
  const dollars = Math.floor(amount / 100), cents = amount % 100;
  const d = `${dollars} ${dollars === 1 ? 'dollar' : 'dollars'}`;
  const c = `${cents} ${cents === 1 ? 'cent' : 'cents'}`;
  return dollars === 0 ? c : cents === 0 ? d : `${d} and ${c}`;
}

/** What is printed on a coin or note: a small top line and the big number. */
export function face(cur: CurrencyId, value: number): { top: string; main: string } {
  if (cur === 'rupiah') return { top: 'Rp', main: thousands(value) };
  return kindOf(cur, value) === 'coin' ? { top: '', main: `${value}¢` } : { top: '', main: `$${value / 100}` };
}

export const sum = (values: number[]): number => values.reduce((a, b) => a + b, 0);

/** The fewest coins and notes that make an amount (greedy, correct for these sets). */
export function fewest(cur: CurrencyId, amount: number): number[] {
  const out: number[] = [];
  let left = amount;
  for (const d of [...CURRENCIES[cur].denoms].reverse()) {
    while (left >= d.value) { out.push(d.value); left -= d.value; }
  }
  return out;
}

/** Whether prices show a decimal point: Dollar in grade 3 (3Nm.01). */
export const usesDecimal = (cur: CurrencyId, stage: Stage): boolean => cur === 'dollar' && stage === 3;
