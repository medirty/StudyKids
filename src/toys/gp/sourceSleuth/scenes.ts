// Paper helpers and the grade 1 Explore drawings of Source Sleuth (approved mockup
// phase2-sourcesleuth-popup.html), shared with other pop-up toys. Drawings live in art.ts.
import type { Stage2D } from '../../math/measureIt/stage';
import { art, forever, pic, word, type Art } from '../whoseView/scenes';
import { C, CLOUD, DROP, HEART, LEAFY, line, POT } from '../whoseView/art';
import { card } from '../questionQuest/art';
import { BAKER, BREAD, DOC, GARDENER, PLANET, RAINBOW, VOLCANO, type Pictured } from './art';

/** A paper card with a picture and a short label; the card itself is the button. */
export function tile(st: Stage2D, x: number, y: number, w: number, ht: number, [label, markup]: Pictured, name: string, role: string, fn: () => void, fill = '#fffdf7', k = 1, parent?: Element) {
  return pic(st, x, y, w, ht, name, role, fn, b => {
    art(st, b, card(w - 6, ht - 6, fill));
    art(st, b, markup, 0, -10, k);
    word(st, b, 0, ht / 2 - 12, label, 14);
  }, parent);
}
/** A mark that drops onto the page. */
export function stamp(st: Stage2D, parent: Element, markup: string, x: number, y: number, k = 1) {
  const s = art(st, parent, markup, x, y, k);
  st.play(s.b, [{ scale: '2.6', opacity: 0 }, { scale: '1', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.3,1.8,.5,1)', fill: 'backwards' });
  return s;
}
const rise = (st: Stage2D, e: Art, ms: number) => forever(st, e.b, [{ translate: '0 8px', opacity: 0 }, { opacity: 1 }, { translate: '0 -14px', opacity: 0 }], ms);
const fall = (st: Stage2D, e: Art, delay = 0) => forever(st, e.b, [{ translate: '0 -10px', opacity: 0 }, { opacity: 1 }, { translate: '0 14px', opacity: 0 }], 800, { delay });
const beat = (st: Stage2D, e: Art) => forever(st, e.b, [{ scale: '.8' }, { scale: '1.15' }], 600, { direction: 'alternate' });
const rock = (st: Stage2D, e: Art, d: number, ms: number) => forever(st, e.b, [{ rotate: `${-d}deg` }, { rotate: `${d}deg` }], ms, { direction: 'alternate' });

// ---------- grade 1 Explore drawings: a page of the book, or a person at work (grade1.ts) ----------
export const PAGES: Record<string, (st: Stage2D, c: Element) => void> = {
  volcano(st, c) {
    art(st, c, VOLCANO, 0, 8, 1.2);
    [-16, 0, 16].forEach((x, i) => rise(st, art(st, c, DROP.replace('#4fb3ea', '#ff8a3c'), x, -42), 800 + i * 200));
  },
  rainbow(st, c) {
    st.play(art(st, c, RAINBOW, 0, 0, 1.3).b, [{ scale: '0' }, { scale: '1' }], { duration: 900 });
    [-66, 66].forEach(x => art(st, c, CLOUD, x, 32, 0.7));
  },
  planets(st, c) {
    rock(st, art(st, c, PLANET, 0, 0, 1.6), 12, 1400);
    [[-80, -30], [76, 24], [60, -40]].forEach(([x, y], i) => beat(st, art(st, c, C(0, 0, 4 + i, '#ffe27a'), x, y)));
  },
};
export const PEOPLE: Record<string, { figure: string; work: (st: Stage2D, c: Element) => void }> = {
  doctor: { figure: DOC, work(st, c) { art(st, c, DOC, -50, 44, 1.7); beat(st, art(st, c, HEART, 40, -4, 2.4)); } },
  baker: {
    figure: BAKER,
    work(st, c) {
      art(st, c, BAKER, -60, 44, 1.6);
      st.play(art(st, c, BREAD, 44, 10, 1.8).b, [{ scale: '1 .35', translate: '0 16px' }, { scale: '1 1', translate: '0 0' }], { duration: 1800, fill: 'backwards' });
      rise(st, art(st, c, line('M0 8 q-8 -8 0 -16 t0 -16', '#c9a864', 4), 44, -40), 1400);
    },
  },
  gardener: {
    figure: GARDENER,
    work(st, c) {
      art(st, c, GARDENER, -60, 44, 1.6);
      art(st, c, POT, 44, 22, 1.5);
      st.play(art(st, c, LEAFY(true), 44, 22, 1.5).b, [{ scale: '.1' }, { scale: '1' }], { duration: 1600, fill: 'backwards' });
      [0, 1, 2].forEach(i => fall(st, art(st, c, DROP, 20 + i * 10, -46, 0.6), i * 200));
    },
  },
};
