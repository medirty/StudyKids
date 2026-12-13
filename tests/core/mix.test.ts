import { describe, it, expect } from 'vitest';
import { mixKinds } from '../../src/core/mix';
import { mulberry32 } from '../../src/core/rng';

const W = { a: 6, b: 2, c: 2 };
const count = (xs: string[], k: string) => xs.filter(x => x === k).length;

describe('mixKinds', () => {
  it('gives exact counts for 10 and shuffles', () => {
    const xs = mixKinds(mulberry32(1), 10, W);
    expect(xs).toHaveLength(10);
    expect([count(xs, 'a'), count(xs, 'b'), count(xs, 'c')]).toEqual([6, 2, 2]);
    expect(xs.join('')).not.toBe('aaaaaabbcc');
  });
  it('with count 3 every kind appears once', () => {
    const xs = mixKinds(mulberry32(2), 3, W);
    expect(xs).toHaveLength(3);
    for (const k of ['a', 'b', 'c']) expect(count(xs, k)).toBeGreaterThanOrEqual(1);
  });
  it('same seed, same output', () => {
    expect(mixKinds(mulberry32(5), 10, W)).toEqual(mixKinds(mulberry32(5), 10, W));
  });
  it('ignores zero weights', () => {
    expect(new Set(mixKinds(mulberry32(5), 8, { a: 1, b: 0 }))).toEqual(new Set(['a']));
  });
});
