// Grade 2 Explore in mode main: quarters, laid out to the shape of the screen. Every drawing is made
// again from what the child did, so turning the device keeps it.
import type { ToyContext, View } from '../../../core/types';
import { box, word } from '../count20/scenes';
import { area, playExplore, type Topic, wall } from './grade1';
import { bar, marble, parts } from './scenes';
import { fractionWords } from './words';

const INK = '#3a2a24', PURPLE = '#6D5BD0';

/** Fold the paper: whole, half, quarter, then open it again. */
const foldIt: Topic<{ n: number; opened?: boolean }> = {
  name: 'Fold it', start: () => ({ n: 0 }), hello: () => 'Tap the paper to fold it.',
  draw({ st, p, say, ctx }, s) {
    const layer = wall(st, p, '#e3f1da');
    const [x, y, w, ht] = p.tall ? [34, 60, 320, 280] : [130, 16, 340, 210];
    const sheets = st.el('g', {}, layer);
    const caption = word(st, x + w / 2, y + ht + 44, '', 34, layer);
    const draw = (move: boolean) => {
      sheets.replaceChildren();
      st.el('rect', { x, y, width: w, height: ht, rx: 4, fill: 'none', stroke: INK, 'stroke-width': 2.5, 'stroke-dasharray': '7 7' }, sheets);
      const sheet = box(st, x, y, s.n > 0 ? w / 2 : w, s.n > 1 ? ht / 2 : ht, '#ffd766', sheets, 4);
      const origin = `${x}px ${y}px`;
      if (move && s.n) st.play(sheet, [{ transform: s.n === 1 ? 'scaleX(2)' : 'scaleY(2)', transformOrigin: origin }, { transform: 'scale(1)', transformOrigin: origin }], { duration: 500 });
      if (!s.n && s.opened) st.el('path', { d: `M${x + w / 2} ${y} V${y + ht} M${x} ${y + ht / 2} H${x + w}`, stroke: INK, 'stroke-width': 3, 'stroke-dasharray': '8 7' }, sheets);
      caption.textContent = ['1 whole', '1/2', '1/4'][s.n];
    };
    area(st, layer, x + w / 2, y + ht / 2, w, ht, 'Fold the paper', () => {
      s.n = (s.n + 1) % 3;
      if (!s.n) s.opened = true;
      ctx.sfx.tick();
      draw(true);
      say(['Open it. Four equal parts: four quarters make one whole.', 'Fold once. This is one half.', 'Fold again. This is one quarter. Two quarters make one half.'][s.n]);
    });
    draw(false);
  },
};

/** Share the marbles into four bowls, then light up quarters. */
const bowls: Topic<{ n: number; shared: boolean; on: Set<number> }> = {
  name: 'Bowls', start: () => ({ n: 4 * (2 + Math.floor(Math.random() * 2)), shared: false, on: new Set<number>() }),
  hello: s => `Tap a bowl to share ${s.n} marbles.`,
  draw({ st, p, say, ctx }, s) {
    const layer = wall(st, p, '#fdeccd');
    const k = p.tall ? 1.75 : 1.45;
    const spots = [0, 1, 2, 3].map(i => (p.tall ? [[103, 250], [285, 250], [103, 370], [285, 370]][i] : [87 + i * 142, 150]));
    const home = (i: number): [number, number] => p.tall ? [69 + (i % 6) * 50, 36 + Math.floor(i / 6) * 50] : [170 + (i % 6) * 52, 24 + Math.floor(i / 6) * 42];
    const inBowl = (i: number): [number, number] => {
      const [x, y] = spots[i % 4], nth = Math.floor(i / 4);
      return [x + (-14 + (nth % 3) * 14) * k, y + (-6 - Math.floor(nth / 3) * 12) * k];
    };
    const shapes = spots.map(([x, y]) => {
      const o = st.g(x, y, layer), b = st.el('g', { transform: `scale(${k})` }, o);
      return st.paper(st.el('path', { d: 'M-40 0 H40 Q36 46 0 46 Q-36 46 -40 0Z', fill: '#cdeafb', stroke: INK, 'stroke-width': 2.5 }, b));
    });
    const beads = Array.from({ length: s.n }, (_, i) => {
      const o = marble(st, 0, 0, PURPLE);
      st.place(o, ...(s.shared ? inBowl(i) : home(i)), 0, k);
      o.classList.add('mi-ghost'); // a marble in a bowl must not block the tap
      layer.append(o);
      return o;
    });
    const caption = word(st, p.tall ? 194 : 300, p.tall ? 180 : 262, '', 28, layer);
    const paint = () => {
      shapes.forEach((e, i) => e.setAttribute('fill', s.on.has(i) ? '#f6b45e' : '#cdeafb'));
      caption.textContent = s.on.size ? `${s.on.size}/4 of ${s.n} = ${s.on.size * s.n / 4}` : '';
    };
    const share = async () => {
      s.shared = true;
      beads.forEach((b, i) => void st.go(b, ...inBowl(i), { s: k, ms: 250, delay: i * 170 }));
      for (let i = 0; i < s.n; i++) {
        ctx.sfx.tick();
        await st.wait(170);
        if (!st.alive()) return;
      }
      say(`${s.n} shared into 4 bowls. Each bowl is one quarter. Tap the bowls.`);
    };
    spots.forEach(([x, y], i) => area(st, layer, x, y + 14 * k, 84 * k, 68 * k, `Bowl ${i + 1}`, () => {
      if (!s.shared) return void share();
      if (!s.on.delete(i)) s.on.add(i);
      paint();
      ctx.sfx.tick();
      if (s.on.size) say(`${fractionWords(s.on.size, 4)} of ${s.n} is ${s.on.size * s.n / 4}.`);
    }));
    paint();
  },
};

/** A bar of halves and a bar of quarters: can they match? */
const same: Topic<{ filled: number[] }> = {
  name: 'Same', start: () => ({ filled: [0, 0] }), hello: () => 'Tap the two chocolate bars. Can they match?',
  draw({ st, p, say, ctx, pip }, s) {
    const layer = wall(st, p, '#e3f1da');
    const [x, w, ht, ys, lx] = p.tall ? [16, 300, 100, [80, 250], 354] : [40, 440, 76, [30, 160], 540];
    const bars = [2, 4].map((n, b) => {
      const { els } = bar(st, x, ys[b], w, n, ht, layer);
      const label = word(st, lx, ys[b] + ht / 2 + 10, '', 30, layer);
      return { els, label };
    });
    const paint = () => bars.forEach(({ els, label }, b) => {
      els.forEach((e, j) => e.paint(j < s.filled[b]));
      label.textContent = `${s.filled[b]}/${els.length}`;
    });
    bars.forEach(({ els }, b) => parts(els, b ? 'Quarter' : 'Half', i => {
      s.filled[b] = s.filled[b] === i + 1 ? i : i + 1;
      paint();
      ctx.sfx.tick();
      const [a, c] = s.filled;
      if (!a && !c) return;
      const match = a / 2 === c / 4;
      say(match ? `Same amount! ${fractionWords(a, 2)} is the same as ${fractionWords(c, 4)}.` : a / 2 > c / 4 ? 'The top is more.' : 'The bottom is more.');
      if (match) { pip().mood('happy'); pip().jump(); } else pip().mood('calm');
    }));
    paint();
  },
};

export const grade2Explore = (el: HTMLElement, ctx: ToyContext): View =>
  playExplore(el, ctx, [foldIt, bowls, same] as unknown as Topic<object>[]);
