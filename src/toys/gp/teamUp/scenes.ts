// Team Up paper helpers shared by the grades (approved mockup phase2-teamup-popup.html).
// Explore words live in the pack, drawings in art.ts.
import type { ToyContext } from '../../../core/types';
import type { Stage2D } from '../../math/measureIt/stage';
import { art, popUp } from '../whoseView/scenes';
import { card } from '../questionQuest/art';
import { C } from './art';

export const read = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };
export const paper = (st: Stage2D, parent: Element, markup: string, x: number, y: number, k = 1, delay = 0) => {
  const a = art(st, parent, markup, x, y, k);
  popUp(st, a.b, delay);
  return a;
};
export const board = (w: number, ht: number) => card(w, ht, '#fffdf7', 20) + C(-w / 2 + 14, -ht / 2 + 12, 5, '#e8413a') + C(w / 2 - 14, -ht / 2 + 12, 5, '#4fb3ea');
