import type { Stage } from '../../../core/types';

export type Col = 'th' | 'h' | 't' | 'o' | 'tn' | 'hu' | 'ts';
/** How many of each block the child placed, only for the columns of the question. */
export type PlaceValueAnswer = Partial<Record<Col, number>>;

const POWER: Record<Col, number> = { th: 3, h: 2, t: 1, o: 0, tn: -1, hu: -2, ts: -3 };
export const COL_NAME: Record<Col, string> = { th: 'thousands', h: 'hundreds', t: 'tens', o: 'ones', tn: 'tenths', hu: 'hundredths', ts: 'thousandths' };
export const COL_SINGULAR: Record<Col, string> = { th: 'thousand', h: 'hundred', t: 'ten', o: 'one', tn: 'tenth', hu: 'hundredth', ts: 'thousandth' };

export const DEFAULT_COLS: Col[] = ['h', 't', 'o'];
export const COLS_FOR: Record<Stage, Col[]> = {
  1: ['t', 'o'], 2: ['t', 'o'], 3: ['h', 't', 'o'], 4: ['th', 'h', 't', 'o'], 5: ['o', 'tn', 'hu'], 6: ['o', 'tn', 'hu', 'ts'],
};
export const DP_FOR: Record<Stage, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 2, 6: 3 };

/** Value of one block of this column, in units of 10^-dp (so it is always a whole number). */
const unit = (col: Col, dp: number) => 10 ** (POWER[col] + dp);

export const unitsOf = (a: PlaceValueAnswer, cols: Col[], dp: number) =>
  cols.reduce((sum, c) => sum + (a[c] ?? 0) * unit(c, dp), 0);
export const valueOf = (a: PlaceValueAnswer, cols: Col[] = DEFAULT_COLS, dp = 0) => unitsOf(a, cols, dp) / 10 ** dp;
export const digitsOf = (target: number, cols: Col[] = DEFAULT_COLS, dp = 0): PlaceValueAnswer => {
  const units = Math.round(target * 10 ** dp);
  const out: PlaceValueAnswer = {};
  for (const c of cols) out[c] = Math.floor(units / unit(c, dp)) % 10;
  return out;
};
export const countText = (col: Col, n: number) => `${n} ${n === 1 ? COL_SINGULAR[col] : COL_NAME[col]}`;
export const showNumber = (n: number, dp: number) => n.toFixed(dp);
