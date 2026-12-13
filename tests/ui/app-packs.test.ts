import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { startApp } from '../../src/app';
import { count20Engine } from '../../src/toys/math/count20/engine';
import type { Speech, Sfx, ToyEngine } from '../../src/core/types';

let root: HTMLElement;
let app: { destroy(): void } | null = null;
const speech: Speech = { available: true, speak: () => Promise.resolve(), stop() {} };
const sfx: Sfx = { tick() {}, success() {}, tryAgain() {} };

function boot(toys: ToyEngine[]) {
  app = startApp(root, { speech, sfx, celebrate() {}, rng: () => 0.5, toys });
}
const q = (sel: string) => root.querySelector<HTMLElement>(sel);

beforeEach(() => {
  localStorage.clear();
  location.hash = '';
  root = document.createElement('div');
  document.body.appendChild(root);
});
afterEach(() => {
  app?.destroy();
  app = null;
  root.remove();
});

describe('toys whose content pack loads on open', () => {
  it('shows a short wait, then the challenge', async () => {
    location.hash = '#/k/1/math/count20/challenge';
    boot([count20Engine]);
    expect(q('[data-role="loading"]')).not.toBeNull();
    await vi.waitFor(() => expect(q('[data-role="progress"]')?.textContent).toBe('Question 1 of 10'));
    expect(q('[data-role="loading"]')).toBeNull();
  });

  it('offers Try again when the pack cannot load', async () => {
    const missing: ToyEngine = { ...count20Engine, meta: { ...count20Engine.meta, id: 'missing' } };
    location.hash = '#/k/1/math/missing/challenge';
    boot([missing]);
    await vi.waitFor(() => expect(q('[data-role="retry-load"]')).not.toBeNull());
    expect(root.textContent).not.toMatch(/wrong|error/i);
    expect(q('[data-role="progress"]')).toBeNull();
  });

  it('leaving before the pack arrives does not show the toy', async () => {
    location.hash = '#/k/1/math/count20/challenge';
    boot([count20Engine]);
    location.hash = '#/k/1/math';
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    await new Promise(r => setTimeout(r, 50));
    expect(q('[data-role="progress"]')).toBeNull();
    expect(q('[data-role="toy-card"]')).not.toBeNull();
  });
});
