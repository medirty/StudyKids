import type { Rng } from './types';
import { shuffle } from './rng';

/**
 * A shuffled list of `count` kinds, in proportion to `weights` (largest remainder).
 * When count is at least the number of kinds, each kind with weight > 0 appears at least once.
 */
export function mixKinds<K extends string>(rng: Rng, count: number, weights: Partial<Record<K, number>>): K[] {
  const kinds = (Object.keys(weights) as K[]).filter(k => (weights[k] ?? 0) > 0);
  const total = kinds.reduce((s, k) => s + (weights[k] ?? 0), 0);
  if (!kinds.length || count <= 0) return [];
  const exact = kinds.map(k => ({ k, share: ((weights[k] ?? 0) / total) * count }));
  const n = new Map<K, number>(exact.map(e => [e.k, Math.floor(e.share)]));
  let left = count - [...n.values()].reduce((s, v) => s + v, 0);
  for (const e of [...exact].sort((a, b) => (b.share % 1) - (a.share % 1))) {
    if (left <= 0) break;
    n.set(e.k, n.get(e.k)! + 1);
    left--;
  }
  if (count >= kinds.length) {
    for (const k of kinds) {
      if (n.get(k)! > 0) continue;
      const donor = [...n.entries()].sort((a, b) => b[1] - a[1])[0][0];
      n.set(donor, n.get(donor)! - 1);
      n.set(k, 1);
    }
  }
  const out: K[] = [];
  for (const [k, c] of n) for (let i = 0; i < c; i++) out.push(k);
  return shuffle(rng, out);
}
