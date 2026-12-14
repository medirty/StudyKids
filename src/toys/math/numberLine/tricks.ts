import type { Stage } from '../../../core/types';
import { fmt, round, type ScaleFields } from './scale';

/** One worked example the frog acts out in Explore. Each one matches a kind of Challenge question for that grade. */
export interface Trick extends ScaleFields {
  label: string;
  a: number; op: '+' | '−'; b: number;
  tick: number; lo: number;
  exact?: [number, number]; // estimate: the real numbers, while the frog hops with a and b
  flip?: boolean; // swap: show the small number first
  note: string;
}

export const trickAnswer = (t: Trick): number => round(t.op === '+' ? t.a + t.b : t.a - t.b);

/** The sum shown above the worked example. */
export function trickSum(t: Trick): string {
  const [x, y] = t.exact ?? (t.flip ? [t.b, t.a] : [t.a, t.b]);
  const r = fmt(trickAnswer(t));
  return t.exact ? `${fmt(x)} ${t.op} ${fmt(y)} ≈ ${fmt(t.a)} ${t.op} ${fmt(t.b)} ≈ ${r}` : `${fmt(x)} ${t.op} ${fmt(y)} = ${r}`;
}

export const TRICKS: Record<Stage, Trick[]> = {
  1: [
    { label: 'Add', a: 3, op: '+', b: 4, tick: 1, lo: 0, note: 'Plus hops forward. Start at 3 and hop 4 times.' },
    { label: 'Take away', a: 9, op: '−', b: 5, tick: 1, lo: 0, note: 'Take away hops back. Start at 9 and hop back 5 times.' },
    { label: 'Double', a: 6, op: '+', b: 6, tick: 1, lo: 0, note: 'A double adds the same number twice: 6 + 6.' },
    { label: 'Make 10', a: 10, op: '−', b: 7, tick: 1, lo: 0, note: 'Start at 10 and hop back 7. You land on what you add to 7 to make 10.' },
    { label: 'Count in 2s', a: 0, op: '+', b: 10, tick: 1, lo: 0, unit: 2, note: 'Skip counting: each hop is 2. 0, 2, 4, 6, 8, 10.' },
    { label: 'Count in 10s', a: 0, op: '+', b: 20, tick: 1, lo: 0, unit: 10, note: 'Each hop is 10, so you only need two hops to reach 20.' },
  ],
  2: [
    { label: 'Hop in ones', a: 52, op: '+', b: 4, tick: 1, lo: 50, note: 'Ones only change the last digit. 52 + 4: the tens stay the same.' },
    { label: 'Hop in tens', a: 34, op: '+', b: 30, tick: 10, lo: 14, unit: 10, note: 'Each hop is 10. Only the tens digit changes: 34, 44, 54, 64.' },
    { label: 'Count in 2s', a: 0, op: '+', b: 12, tick: 2, lo: 0, unit: 2, note: 'Each hop is 2. You say the 2 times table: 2, 4, 6, 8, 10, 12.' },
    { label: 'Count in 5s', a: 0, op: '+', b: 25, tick: 5, lo: 0, unit: 5, note: 'Each hop is 5. Every number ends in 5 or 0.' },
    { label: 'Undo it', a: 51, op: '−', b: 6, tick: 1, lo: 45, note: '45 + 6 = 51, so 51 − 6 = 45. Taking away undoes adding.' },
    { label: 'Make 100', a: 100, op: '−', b: 70, tick: 10, lo: 0, unit: 10, note: 'Start at 100 and hop back 70. You land on what you add to 70 to make 100.' },
  ],
  3: [
    { label: 'Cross a ten', a: 187, op: '+', b: 5, tick: 1, lo: 185, note: 'Hop 3 to reach 190, then 2 more. Crossing a ten changes the tens digit.' },
    { label: 'Cross a hundred', a: 283, op: '+', b: 40, tick: 10, lo: 263, unit: 10, note: 'Hop in tens: 293, 303, 313, 323. You pass 300, so the hundreds digit changes.' },
    { label: 'Swap it', a: 245, op: '+', b: 3, tick: 1, lo: 243, flip: true, note: '3 + 245 is the same as 245 + 3. Start at the big number and hop the small one.' },
    { label: 'Count in 4s', a: 0, op: '+', b: 20, tick: 4, lo: 0, unit: 4, note: 'Each hop is 4, so five hops reach 20. This is the 4 times table.' },
    { label: 'Count in 100s', a: 300, op: '+', b: 400, tick: 100, lo: 100, unit: 100, note: 'Each hop is 100. Only the hundreds digit changes.' },
    { label: 'Make 1000', a: 1000, op: '−', b: 300, tick: 100, lo: 0, unit: 100, note: 'Start at 1000 and hop back 300. You land on what you add to 300 to make 1000.' },
  ],
  4: [
    { label: 'Round first', a: 300, op: '+', b: 500, tick: 100, lo: 100, unit: 100, exact: [296, 512], note: 'To estimate, round each number to the nearest 100: 296 is about 300 and 512 is about 500. Then hop.' },
    { label: 'Hop in 100s', a: 1300, op: '+', b: 500, tick: 100, lo: 1100, unit: 100, note: 'Big hops of 100. Only the hundreds digit changes, and 1300 + 500 stays in the thousands.' },
    { label: 'Count in 1000s', a: 3000, op: '+', b: 4000, tick: 1000, lo: 1000, unit: 1000, note: 'Each hop is 1000. Only the thousands digit changes.' },
    { label: 'Cross zero', a: -20, op: '+', b: 50, tick: 10, lo: -40, unit: 10, note: 'Numbers go below zero. Hop 2 to reach 0, then 3 more. −20 + 50 is above zero.' },
    { label: 'Count in 5s', a: -10, op: '+', b: 25, tick: 5, lo: -30, unit: 5, note: 'Skip counting can start below zero: −10, −5, 0, 5, 10, 15.' },
  ],
  5: [
    { label: 'Below zero', a: -3, op: '−', b: 4, tick: 1, lo: -10, note: 'Taking away hops left, even past zero. −3 − 4 goes further below zero.' },
    { label: 'Cross zero', a: -15, op: '+', b: 35, tick: 5, lo: -25, unit: 5, note: 'Adding hops right. −15 + 35: hop 15 to reach 0, then 20 more.' },
    { label: 'Round to 1000', a: 4000, op: '+', b: 3000, tick: 1000, lo: 2000, unit: 1000, exact: [4210, 2890], note: 'Round to the nearest 1000: 4210 is about 4000 and 2890 is about 3000. Then hop.' },
    { label: 'Hop in 1000s', a: 12000, op: '+', b: 5000, tick: 1000, lo: 10000, unit: 1000, note: 'Hops of 1000 on a big number line. Only the thousands digit changes.' },
    { label: 'Count in 25s', a: 25, op: '+', b: 100, tick: 25, lo: 0, unit: 25, note: 'Each hop is 25. Four hops make 100.' },
    { label: 'Count in 7s', a: 14, op: '+', b: 21, tick: 7, lo: 0, unit: 7, note: 'Each hop is 7. 14, 21, 28, 35: the 7 times table.' },
  ],
  6: [
    { label: 'Tenths', a: 1.2, op: '+', b: 0.7, tick: 0.1, lo: 1, unit: 0.1, note: 'Each hop is one tenth (0.1). Seven hops add 0.7.' },
    { label: 'Count in 0.25s', a: 0, op: '+', b: 1.25, tick: 0.25, lo: 0, unit: 0.25, note: 'Each hop is a quarter: 0.25, 0.5, 0.75, 1, 1.25.' },
    { label: 'Count in halves', a: 0, op: '+', b: 2.5, tick: 0.5, lo: 0, unit: 0.5, note: 'Each hop is half (0.5). Two hops make 1.' },
    { label: 'Cross zero', a: -300, op: '+', b: 800, tick: 100, lo: -500, unit: 100, note: 'Start below zero and hop right in hundreds. You pass 0 after 3 hops.' },
    { label: 'Round to 10 000', a: 50000, op: '+', b: 30000, tick: 10000, lo: 30000, unit: 10000, exact: [48200, 31700], note: 'Round to the nearest 10 000: 48 200 is about 50 000 and 31 700 is about 30 000. Then hop.' },
  ],
};
