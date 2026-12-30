import { describe, it, expect, afterEach, vi } from 'vitest';
import { renderToyScreen } from '../../src/ui/screens/toyScreen';
import { fakeToy } from '../fixtures/fakeToy';
import type { ToyContext } from '../../src/core/types';

// Mode main never takes the browser full screen (Bimo 2026-12-29): not on a finger tap, not on a click,
// even on a touch device (coarse pointer).

const html = document.documentElement as HTMLElement & { requestFullscreen?: () => Promise<void> };

function tapWith(pointerType: string) {
  const request = vi.fn(() => Promise.resolve());
  html.requestFullscreen = request;
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: /coarse/.test(query), media: query }));
  const root = document.createElement('div');
  document.body.appendChild(root);
  const ctx: ToyContext = {
    stage: 1, autoRead: false, celebrate: () => {},
    speech: { available: true, speak: () => Promise.resolve(), stop: () => {} },
    sfx: { tick: () => {}, success: () => {}, tryAgain: () => {} },
  };
  const view = renderToyScreen(root, {
    toy: { ...fakeToy, meta: { ...fakeToy.meta, id: 'fractions' } },
    stage: 1, mode: 'explore', ctx, rng: () => 0.5,
    onHome: () => {}, onBack: () => {}, onMode: () => {},
  });
  const tab = root.querySelector('[data-mode="explore"]')!;
  const down = new Event('pointerdown', { bubbles: true });
  Object.defineProperty(down, 'pointerType', { value: pointerType });
  tab.dispatchEvent(down);
  (tab as HTMLElement).click();
  view.destroy();
  root.remove();
  return request;
}

afterEach(() => {
  vi.unstubAllGlobals();
  delete (html as { requestFullscreen?: unknown }).requestFullscreen;
});

describe('mode main full screen', () => {
  it('a finger tap does not go full screen', () => {
    expect(tapWith('touch')).not.toHaveBeenCalled();
  });

  it('a mouse or touchpad click does not', () => {
    expect(tapWith('mouse')).not.toHaveBeenCalled();
  });
});
