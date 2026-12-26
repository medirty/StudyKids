import { describe, expect, it } from 'vitest';
import { scaled, speechRate } from '../../src/core/demoSpeed';

describe('demo speed', () => {
  it('halves demo pauses and speaks at a relaxed rate', () => {
    expect(scaled(900)).toBe(450);
    expect(speechRate()).toBe(0.9);
  });
});
