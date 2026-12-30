// Small movements and paper helpers shared by the Cause Chain scenes (grade1.ts, grade2.ts, grade3.ts).
import type { ToyContext } from '../../../core/types';
import type { Stage2D } from '../../math/measureIt/stage';
import { art, forever, popUp, type Art } from '../whoseView/scenes';

export const read = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };
export const beat = (st: Stage2D, e: Art) => forever(st, e.b, [{ scale: '.8' }, { scale: '1.15' }], 600, { direction: 'alternate' });
export const fall = (st: Stage2D, e: Art, ms: number, delay = 0) => forever(st, e.b, [{ translate: '0 -10px', opacity: 0 }, { opacity: 1 }, { translate: '0 14px', opacity: 0 }], ms, { delay });
export const swim = (st: Stage2D, e: Art) => forever(st, e.b, [{ translate: '-8px 0' }, { translate: '8px -3px' }], 900, { direction: 'alternate' });
export const paper = (st: Stage2D, parent: Element, markup: string, x: number, y: number, k = 1, delay = 0) => {
  const a = art(st, parent, markup, x, y, k);
  popUp(st, a.b, delay);
  return a;
};
/** A picture button that is not a choice: it does something and never stays chosen. */
export const action = (o: Art) => { o.removeAttribute('aria-pressed'); return o; };
