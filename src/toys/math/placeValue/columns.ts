export interface PlaceValueAnswer { h: number; t: number; o: number }
export type Col = 'h' | 't' | 'o';

export const COLS: Col[] = ['h', 't', 'o'];
export const COL_NAME: Record<Col, string> = { h: 'hundreds', t: 'tens', o: 'ones' };
export const COL_SINGULAR: Record<Col, string> = { h: 'hundred', t: 'ten', o: 'one' };

export const valueOf = (a: PlaceValueAnswer) => a.h * 100 + a.t * 10 + a.o;
export const digitsOf = (n: number): PlaceValueAnswer => ({ h: Math.floor(n / 100), t: Math.floor(n / 10) % 10, o: n % 10 });
export const countText = (col: Col, n: number) => `${n} ${n === 1 ? COL_SINGULAR[col] : COL_NAME[col]}`;
