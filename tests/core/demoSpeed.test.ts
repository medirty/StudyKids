import { describe, expect, it } from 'vitest';
import { scaled, speechRate } from '../../src/core/demoSpeed';

describe('demo speed', () => {
  it('always runs at the quick pace', () => {
    expect(scaled(900)).toBe(450);
    expect(speechRate()).toBeGreaterThan(1);
  });
});
