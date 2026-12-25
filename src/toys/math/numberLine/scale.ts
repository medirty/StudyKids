/** How the number line is laid out and how far one hop goes. Shared by the engine and the content pack. */
export const TICKS = 21; // a line always shows 21 ticks: lo, lo + tick, ... lo + 20 ticks

export interface LineScale { lo: number; tick: number; unit: number }
export interface ScaleFields { lo?: number; tick?: number; unit?: number }

/** Round away float noise such as 0.1 + 0.2. */
export const round = (n: number): number => Math.round(n * 1e6) / 1e6;

/** A number for the screen: minus sign, no float noise. */
export function fmt(n: number): string {
  const r = round(n);
  return r < 0 ? `−${-r}` : String(r);
}

export const spokenNum = (n: number): string => (round(n) < 0 ? `negative ${-round(n)}` : String(round(n)));

/** Defaults are the grade 1 line: 0 to 20, one hop = one tick. */
export function lineScale(q: ScaleFields): LineScale {
  const tick = q.tick ?? 1;
  return { lo: q.lo ?? 0, tick, unit: q.unit ?? tick };
}

export const lineHi = (s: LineScale): number => round(s.lo + (TICKS - 1) * s.tick);

/** The line the explore screen shows for each grade. */
export const EXPLORE_SCALE: Record<number, ScaleFields> = {
  1: { lo: 0, tick: 1 },
  4: { lo: -100, tick: 10 },
  5: { lo: -10, tick: 1 },
  6: { lo: 0, tick: 0.5 },
};

/** Every number the frog lands on after leaving `a`, one hop of `unit` at a time. */
export function hopPath(q: ScaleFields & { a: number; op: '+' | '−'; b: number }): number[] {
  const { unit } = lineScale(q);
  const step = q.op === '+' ? unit : -unit;
  return Array.from({ length: Math.round(q.b / unit) }, (_, i) => round(q.a + step * (i + 1)));
}

/** Grade 3 rocket: the jump buttons (there is no -100, so trips back are under 100). */
export const JUMPS = [100, 10, 1, -10, -1];
export const MAX_JUMPS = 12;
export const fmtJump = (v: number): string => (v > 0 ? `+${v}` : fmt(v));

/** Grade 2 bridge: tens first, then ones. */
export const planksFor = (length: number): number[] =>
  [...Array<number>(Math.floor(length / 10)).fill(10), ...Array<number>(length % 10).fill(1)];

/** A short way to fly: hundreds, then tens (one extra and back when the ones are 6 or more), then ones. */
export function jumpsFor(q: { op: '+' | '−'; b: number }): number[] {
  const dir = q.op === '+' ? 1 : -1;
  const over = q.b % 10 > 5;
  const rest = over ? q.b + 10 - (q.b % 10) : q.b;
  return [
    ...Array<number>(Math.floor(rest / 100)).fill(100 * dir),
    ...Array<number>(Math.floor((rest % 100) / 10)).fill(10 * dir),
    ...Array<number>(over ? 10 - (q.b % 10) : q.b % 10).fill(over ? -dir : dir),
  ];
}
