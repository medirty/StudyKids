// Grade 2 Challenge in mode main. The pictures in the scene are the buttons, and every drawing is
// made again from what the child did, so turning the device keeps the answer.
import { box, word } from '../count20/scenes';
import type { Piece } from '../measureIt/stage';
import { answers, card, dot, grid, INK, pal, row, scene, type Round, type Scenes } from './grade1';
import { fruit } from './scenes';

/** Paper signs with words or numbers: two by two on an upright screen, one row on a wide one. */
function signs(r: Round, layer: Element, ys: [number, number], wideY: number, size: number, onPick?: (o: string) => void) {
  const { p, q, st } = r;
  const w = p.tall ? 176 : 138, ht = p.tall ? 84 : 80;
  const spots = p.tall ? grid([100, 288], ys) : row(q, 300, 147, wideY);
  return answers(r, spots, w, ht, layer, (g, o) => card(st, g, w, ht, o, size), onPick);
}

/** Flags with a repeating part; the last one is empty. */
function flagScene(r: Round) {
  const { st, p, q, game } = r;
  const layer = scene(st, p, '#fdeccd', 226, 134);
  const strip = q.strip!, n = strip.length, per = p.tall ? 6 : n;
  const step = p.tall ? 63 : Math.min(70, 592 / n), w = step - 3;
  let slot: SVGElement | undefined;
  strip.forEach((sym, i) => {
    const line = Math.floor(i / per), inLine = Math.min(per, n - line * per), j = i % per;
    const mid = p.tall ? 194 : 300, y = (p.tall ? 56 + line * 104 : 40) + Math.sin((j + 0.5) / inLine * Math.PI) * 18;
    const x = mid + (j - (inLine - 1) / 2) * step, last = i === n - 1;
    if (j) {
      const py = (p.tall ? 56 + line * 104 : 40) + Math.sin((j - 0.5) / inLine * Math.PI) * 18;
      st.el('path', { d: `M${x - step} ${py - 22} L${x} ${y - 22}`, stroke: '#8a5a34', 'stroke-width': 3 }, layer);
    }
    const o = st.g(x, y, layer);
    o.dataset.role = 'strip-item';
    st.el('path', { d: `M${-w / 2} -22 H${w / 2} L0 52Z`, fill: last ? '#fffdf7' : '#f6d9a2', stroke: INK, 'stroke-width': 2 }, o);
    if (last) { slot = st.g(0, 0, o); word(st, 0, 8, '?', 28, slot); }
    else fruit(st, 0, -2, sym, o, Math.min(1.2, w / 44));
  });
  const fill = (k: string) => { slot!.replaceChildren(); fruit(st, 0, -2, k, slot!, Math.min(1.2, w / 44)); };
  const cw = p.tall ? 170 : 130, ht = p.tall ? 84 : 86;
  const all = answers(r, p.tall ? grid([100, 288], [316, 414]) : row(q, 300, 147, 216), cw, ht, layer,
    (g, o) => { card(st, g, cw, ht); fruit(st, 0, 0, o, g, 1.8); }, fill);
  if (game.chosen) fill(game.chosen);
  return all;
}
/** Post the letter into the odd or the even box. */
function postScene(r: Round) {
  const { st, p, q, game } = r;
  const layer = scene(st, p, '#cdeafb', 390, 244);
  const w = p.tall ? 170 : 190, ht = p.tall ? 180 : 130;
  const spot = (o: string) => p.tall ? [o === 'odd' ? 100 : 288, 310] : [o === 'odd' ? 160 : 440, 180];
  let letter!: Piece;
  const above = (o: string): [number, number] => [spot(o)[0], spot(o)[1] - ht / 2 - 34];
  const all = answers(r, q.options.map(spot), w, ht, layer, (g, o) => {
    box(st, -w / 2, -ht / 2, w, ht, o === 'odd' ? '#f0a08a' : '#9fd57a', g);
    box(st, -52, -ht / 2 + 22, 104, 14, INK, g, 5);
    word(st, 0, 34, o, 38, g);
  }, o => void st.go(letter, ...above(o), { ms: 500 }));
  letter = st.g(...(game.chosen ? above(game.chosen) : [p.tall ? 194 : 300, p.tall ? 90 : 44] as [number, number]), layer);
  letter.style.pointerEvents = 'none';
  box(st, -52, -32, 104, 64, '#fffdf7', letter);
  st.el('path', { d: 'M-52 -30 L0 -6 L52 -30', fill: 'none', stroke: INK, 'stroke-width': 1.5 }, letter);
  word(st, 0, 24, q.num!, 32, letter);
  return all;
}
/** Tickets for the panda. */
function ticketScene(r: Round) {
  const { st, p, q } = r;
  const layer = scene(st, p, '#fdeccd', 228, 164);
  word(st, p.tall ? 194 : 300, p.tall ? 36 : 24, `I only take ${q.prompt.includes('even') ? 'even' : 'odd'} tickets.`, p.tall ? 26 : 24, layer);
  pal(st, 'Panda', p.tall ? 194 : 300, p.tall ? 220 : 160, p.tall ? 0.72 : 0.54, layer);
  return signs(r, layer, [300, 400], 220, 36);
}
/** A train of numbers with one wagon empty. */
function trainScene(r: Round) {
  const { st, p, q, game } = r;
  const layer = scene(st, p, '#e3f1da', 190, 132);
  const seq = q.seq!, step = p.tall ? 77 : 114, w = p.tall ? 70 : 100, y = p.tall ? 140 : 90;
  st.el('path', { d: p.tall ? `M2 ${y + 46} H386` : `M6 ${y + 46} H594`, stroke: INK, 'stroke-width': 4 }, layer);
  let slot: SVGElement | undefined;
  seq.forEach((v, i) => {
    const x = (p.tall ? 194 : 300) + (i - (seq.length - 1) / 2) * step, hole = i === q.hole;
    box(st, x - w / 2, y - 32, w, 64, hole ? '#fffdf7' : '#f6b45e', layer);
    dot(st, x - w / 4, y + 37, 8, INK, layer);
    dot(st, x + w / 4, y + 37, 8, INK, layer);
    const t = word(st, x, y + 10, hole ? '?' : v, 30, layer);
    if (hole) slot = t;
  });
  const fill = (k: string) => { slot!.textContent = k; };
  const all = signs(r, layer, [286, 386], 214, 34, fill);
  if (game.chosen) fill(game.chosen);
  return all;
}
/** Numbers on steps; pick the sign that tells the rule. */
function signScene(r: Round) {
  const { st, p, q } = r;
  const layer = scene(st, p, '#fdeccd', 230, 152);
  q.seq!.forEach((v, i) => {
    const up = q.down ? i : 3 - i;
    const x = p.tall ? 53 + i * 94 : 90 + i * 140, y = p.tall ? 48 + up * 40 : 12 + up * 26;
    box(st, x - (p.tall ? 42 : 55), y, p.tall ? 84 : 110, 52, '#fffdf7', layer);
    word(st, x, y + 36, v, 30, layer);
  });
  return signs(r, layer, [298, 398], 214, p.tall ? 25 : 20);
}

export const GRADE2_SCENES: Scenes = {
  picture: flagScene, parity: postScene, whichParity: ticketScene, next: trainScene, missing: trainScene, rule: signScene,
};
