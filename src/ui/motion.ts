import { animate, type AnimationParams } from 'animejs';
import { scaled } from '../core/demoSpeed';

const reduced = () => !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Never let a missing animation break a lesson: no animation is fine, a crash is not. */
function run(el: HTMLElement, params: AnimationParams) {
  if (reduced()) return;
  try { animate(el, params); } catch { /* ignore */ }
}

/** A coin or note falls in from above and settles with a small bounce. */
export function dropIn(el: HTMLElement) {
  run(el, { translateY: [-48, 0], opacity: [0, 1], scale: [0.6, 1], duration: scaled(500), ease: 'outBounce' });
}

/** The running total pops each time it grows. */
export function pop(el: HTMLElement) {
  run(el, { scale: [1, 1.25, 1], duration: scaled(350), ease: 'outQuad' });
}

/** The right answer glows and wobbles. */
export function highlight(el: HTMLElement) {
  run(el, { scale: [1, 1.2, 1.1], rotate: [0, -6, 6, 0], duration: scaled(600), ease: 'outQuad' });
}
