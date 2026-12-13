import type { Rng } from './types';

export function mulberry32(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Inclusive on both ends. */
export function randInt(rng: Rng, min: number, max: number): number {
  return min + Math.floor(rng() * (max - min + 1));
}

export function pick<T>(rng: Rng, items: readonly T[]): T {
  return items[Math.floor(rng() * items.length)];
}

export function shuffle<T>(rng: Rng, items: readonly T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Next question that has not appeared yet. `seen` holds the keys used so far, newest last.
 * When the pool is used up it starts a new pass, but never repeats the question just before.
 */
export function drawFresh<T>(seen: string[], make: () => T, key: (item: T) => string): T {
  for (let tries = 0; tries < 200; tries++) {
    const item = make();
    if (!seen.includes(key(item))) { seen.push(key(item)); return item; }
  }
  const last = seen[seen.length - 1];
  seen.splice(0, seen.length - 1);
  let item: T;
  let tries = 0;
  do { item = make(); } while (key(item) === last && ++tries < 200); // a stuck rng must not hang
  seen.push(key(item));
  return item;
}
