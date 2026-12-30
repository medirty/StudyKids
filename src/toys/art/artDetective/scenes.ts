// Small paper helpers shared by the Art Detective scenes (grade1.ts, grade2.ts, grade3.ts).
import type { ToyContext } from '../../../core/types';
import type { Stage2D } from '../../math/measureIt/stage';
import { art, popUp, type Art } from '../../gp/whoseView/scenes';

export const read = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text.replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, '').trim()).catch(() => {}); };
export const paper = (st: Stage2D, parent: Element, markup: string, x: number, y: number, k = 1, delay = 0) => {
  const a = art(st, parent, markup, x, y, k);
  popUp(st, a.b, delay);
  return a;
};
export const INK = '#3a2a24';
/** Draws every line of a piece as if a hand were drawing it. */
export function trace(st: Stage2D, a: Art, ms: number, delay = 0) {
  a.b.querySelectorAll('path').forEach(p => {
    if (!p.getTotalLength) return;
    const n = p.getTotalLength();
    p.style.strokeDasharray = String(n);
    st.play(p, [{ strokeDashoffset: n }, { strokeDashoffset: 0 }], { duration: ms, delay, fill: 'backwards' });
  });
}

export const TITLE: Record<string, string> = { why: 'Why make art?', around: 'Art by hand', name: 'Shape painting', form: 'The gallery', compare: 'Two paintings', kind: 'Words for a friend', time: 'Old and new', story: 'Picture story' };
