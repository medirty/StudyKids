// Question Quest as pop-up book scenes (approved mockup phase2-questionquest-popup.html). The picture is
// the button and the voice reads the words. Explore words live in the pack, drawings in art.ts.
// Shared by grade 1 (grade1.ts), grade 2 (grade2.ts) and grade 3 (grade3.ts).
import type { ToyContext } from '../../../core/types';
import { friend } from '../../math/measureIt/art';
import type { Stage2D } from '../../math/measureIt/stage';
import { art, forever, hop, word, type Art, type Page } from '../whoseView/scenes';
import { C, DOOR, FISH, HEART, INK, line } from '../whoseView/art';
import { BASKET, MILK, TREE } from './art';

/** Sentences lose their mark on the cards and balloons, so reading them never gives the answer away. */
export const bare = (text: string) => text.replace(/[?.]$/, '');
/** Short lines of text on a paper card. */
export function wrap(st: Stage2D, parent: Element, x: number, y: number, text: string, size = 17, max = 16) {
  const rows = [''];
  for (const w of text.split(' ')) {
    const last = rows[rows.length - 1];
    if (last && `${last} ${w}`.length > max) rows.push(w);
    else rows[rows.length - 1] = last ? `${last} ${w}` : w;
  }
  rows.forEach((r, i) => word(st, parent, x, y + (i - (rows.length - 1) / 2) * (size + 3), r, size));
}
export const BUDDIES = ['Cat', 'Turtle', 'Elephant', 'Panda'];
export const buddy = (name: string, mood = 'calm', k = 0.32) => friend(name, mood, k);
export const read = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };
/** When the line is read aloud, wait long enough (by its length) for the voice to finish it. */
export const heard = (st: Stage2D, ctx: ToyContext, text: string) =>
  ctx.autoRead ? new Promise<void>(r => setTimeout(r, 1500 + text.length * 85)) : st.wait(1500);

// ---------- small moving pictures ----------
export const swim = (st: Stage2D, e: Art) => forever(st, e.b, [{ translate: '-8px 0' }, { translate: '8px -3px' }], 900, { direction: 'alternate' });
export const beat = (st: Stage2D, e: Art) => forever(st, e.b, [{ scale: '.8' }, { scale: '1.15' }], 600, { direction: 'alternate' });
export const rise = (st: Stage2D, e: Art, ms = 1400) => forever(st, e.b, [{ translate: '0 8px', opacity: 0 }, { opacity: 1 }, { translate: '0 -14px', opacity: 0 }], ms);
export const fall = (st: Stage2D, e: Art, ms = 1300, delay = 0) => forever(st, e.b, [{ translate: '0 -10px', opacity: 0 }, { opacity: 1 }, { translate: '0 14px', opacity: 0 }], ms, { delay });
export const rock = (st: Stage2D, e: Art, d = 8, ms = 500) => forever(st, e.b, [{ rotate: `${-d}deg` }, { rotate: `${d}deg` }], ms, { direction: 'alternate' });
const zz = (st: Stage2D, c: Element, x: number, y: number) => rise(st, art(st, c, `<text font-size="20" fill="${INK}">z z</text>`, x, y));
const cat = (st: Stage2D, c: Element, x: number, y: number, k = 0.3) => art(st, c, buddy('Cat', 'calm', k), x, y);
const elephant = (st: Stage2D, c: Element, x: number, y: number, k: number) => art(st, c, buddy('Elephant', 'calm', k), x, y);

// ---------- grade 1 Explore: the cat talks in pictures, the voice says the line ----------
interface Mark { say(st: Stage2D, c: Element): void; after(p: Page, c: Element, me: Art): void }
export const MARKS: Record<string, Mark> = {
  eat: {
    say(st, c) {
      cat(st, c, -70, 26);
      swim(st, art(st, c, FISH, 20, 0, 1.3));
      beat(st, art(st, c, C(0, 0, 4, '#8a5a34') + C(14, 0, 4, '#8a5a34') + C(28, 0, 4, '#8a5a34'), 62, 4));
    },
    after({ st, ctx, later }, c) {
      const f = art(st, c, FISH, 318, 190, 1.5);
      void st.go(f, 150, 222, { ms: 1100 });
      later(1100, () => { f.remove(); ctx.sfx.tick(); });
    },
  },
  milk: {
    say(st, c) {
      cat(st, c, -70, 26);
      beat(st, art(st, c, HEART, 0, 0, 1.4));
      art(st, c, MILK, 62, 0, 1.1);
    },
    after({ st }, c, me) {
      art(st, c, MILK, 190, 232, 1.3);
      st.play(me.b, [{ rotate: '0deg' }, { rotate: '16deg' }, { rotate: '0deg' }], { duration: 700, iterations: 3 });
      [0, 1, 2].forEach(i => rise(st, art(st, c, HEART, 96 + i * 24, 140, 0.6), 1200 + i * 250));
    },
  },
  sleep: {
    say(st, c) {
      cat(st, c, -70, 26);
      zz(st, c, -32, 0);
      rock(st, art(st, c, DOOR, 48, 2, 0.9), 5, 700);
    },
    after({ st, later }, c, me) {
      art(st, c, BASKET, 190, 238, 1.6);
      c.append(me);
      void st.go(me, 190, 238, { ms: 900 });
      later(900, () => zz(st, c, 216, 170));
    },
  },
  climb: {
    say(st, c) {
      const k = cat(st, c, -20, 26);
      art(st, c, TREE, 30, 2, 1.1);
      forever(st, k.b, [{ translate: '0 0' }, { translate: '26px -22px' }], 900, { direction: 'alternate' });
    },
    after({ st, later }, c, me) {
      art(st, c, TREE, 240, 200, 2.6);
      c.append(me);
      void st.go(me, 222, 190, { ms: 1100 });
      later(1100, () => hop(st, me.b));
    },
  },
};
