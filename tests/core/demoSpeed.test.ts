import { afterEach, describe, expect, it } from 'vitest';
import { isFast, scaled, setFast, speechRate } from '../../src/core/demoSpeed';

afterEach(() => setFast(false));

describe('demo speed', () => {
  it('is normal by default', () => {
    expect(isFast()).toBe(false);
    expect(scaled(900)).toBe(900);
    expect(speechRate()).toBe(0.92);
  });
  it('faster halves pauses and speeds up speech', () => {
    setFast(true);
    expect(scaled(900)).toBe(450);
    expect(speechRate()).toBeGreaterThan(0.92);
  });
});
