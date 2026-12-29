// Grade 2 Explore in mode main: the same picnic ideas as before, laid out to the shape of the screen.
// Every drawing is made again from what the child did, so turning the device keeps it.
import { box, boxTap, word } from '../count20/scenes';
import type { Piece, Stage2D } from '../measureIt/stage';
import { pal, scene, type Topic } from '../patterns/grade1';
import { cookie, fly } from './scenes';

const WHO = ['Dog', 'Cat', 'Turtle', 'Panda', 'Elephant'];

/** A picture button: `draw` makes the picture, then it gets a ring and a finger area. */
export function press(st: Stage2D, parent: Element, x: number, y: number, w: number, ht: number, label: string, role: string, fn: () => void, draw?: (o: Piece) => void) {
  const o = st.g(x, y, parent);
  o.classList.add('fp-card');
  o.dataset.role = role;
  draw?.(o);
  return boxTap(st, o, w, ht, label, fn);
}
export const card = (st: Stage2D, o: Element, w: number, ht: number, fill = '#fffdf7', rx = 14) => box(st, -w / 2, -ht / 2, w, ht, fill, o, rx);

/** A paper bag with `size` cookies; a fresh one is filled from `from`. */
export function bag(st: Stage2D, parent: Element, x: number, y: number, size: number, ht: number, from?: [number, number]) {
  box(st, x - 34, y - ht / 2, 68, ht, '#f6b45e', parent).dataset.role = 'bag';
  for (let k = 0; k < size; k++) {
    const cx = x + (k % 5 - (Math.min(size, 5) - 1) / 2) * 12, cy = y + (size > 5 ? Math.floor(k / 5) * 18 - 9 : 0);
    const c = cookie(st, cx, cy, 5.8, parent);
    if (from) fly(st, c, from[0] - cx, from[1] - cy, 420, k * 45);
  }
}

/** One cookie for each friend, round after round. */
const share: Topic<{ n: number; round: number }> = {
  name: 'Share', hello: 'Tap the basket. One cookie for each friend!', start: () => ({ n: 3, round: 0 }),
  draw({ st, p, say, ctx }, s) {
    const layer = scene(st, p, '#e3f1da', 166, 128);
    const total = 12, { tall } = p, mid = tall ? 194 : 300;
    const caption = word(st, mid, 24, '', 28, layer);
    caption.dataset.role = 'sum';
    const area = st.el('g', {}, layer);
    const draw = (fresh = false) => {
      area.replaceChildren();
      const step = (tall ? 388 : 600) / s.n, each = total / s.n, left = total - s.round * s.n;
      const k = tall ? 0.48 : 0.42, feet = tall ? 160 : 122, plateY = feet + (tall ? 36 : 30), ht = 200 * k + 6;
      const bx = tall ? 194 : 250, by = tall ? 392 : 230;
      for (let i = 0; i < s.n; i++) {
        const x = step * (i + 0.5), pw = Math.min(step - 6, 94);
        press(st, area, x, feet - ht / 2, Math.min(step - 8, 92), ht, `${WHO[i]} leaves`, 'friend', () => {
          if (s.n <= 2) return say('Sharing needs two friends or more.');
          s.n--;
          s.round = 0;
          ctx.sfx.tick();
          draw();
          say(`${s.n} friends. Tap the basket to share.`);
        }, o => pal(st, WHO[i], 0, ht / 2, k, o));
        box(st, x - pw / 2, plateY - 29, pw, 58, '#fffdf7', area, 29);
        for (let j = 0; j < s.round; j++) {
          const rows = Math.ceil(s.round / 3);
          const px = x + (j % 3 - 1) * 22, py = plateY + (Math.floor(j / 3) - (rows - 1) / 2) * 22;
          const c = cookie(st, px, py, 9.5, area);
          if (fresh && j === s.round - 1) fly(st, c, bx - px, by - py, 480, i * 90);
        }
      }
      if (s.n < 4) press(st, area, tall ? 194 : 510, tall ? 278 : by, tall ? 180 : 140, tall ? 68 : 76, 'A friend joins', 'friend-more', () => {
        s.n++;
        s.round = 0;
        ctx.sfx.tick();
        draw();
        say(`${s.n} friends now. Tap the basket to share.`);
      }, o => { card(st, o, tall ? 172 : 132, tall ? 60 : 68, '#fffdf7', 30); word(st, 0, 11, '+🐾', 30, o); });
      const bw = tall ? 340 : 320, bh = tall ? 112 : 78;
      press(st, area, bx, by, bw, bh, left ? 'Give one cookie to each friend' : 'Put the cookies back', 'basket', () => {
        ctx.sfx.tick();
        if (!left) { s.round = 0; draw(); say('Back in the basket.'); return; }
        s.round++;
        draw(true);
        const rest = total - s.round * s.n;
        say(rest ? `One for each. ${rest} left.` : `All shared! ${total} shared between ${s.n} is ${each} each.`);
        if (!rest) st.win(p.W / 2, p.H * 0.35);
      }, o => {
        card(st, o, bw, bh, '#c98a4b', 20);
        for (let j = 0; j < left; j++) cookie(st, (j % 6 - 2.5) * (tall ? 50 : 46), (tall ? 24 : 16) - Math.floor(j / 6) * (tall ? 48 : 32), tall ? 17 : 13, o);
      });
      caption.textContent = left ? `${total} cookies, ${s.n} friends` : `${total} ÷ ${s.n} = ${each}`;
    };
    draw();
  },
};

/** Pack bags of the same size until the tray is empty. */
const bags: Topic<{ size: number; bags: number }> = {
  name: 'Bags', hello: 'Pick a bag size. Then tap the tray to fill a bag.', start: () => ({ size: 5, bags: 0 }),
  draw({ st, p, say, ctx }, s) {
    const layer = scene(st, p, '#fdeccd', 150, 130);
    const total = 20, { tall } = p, mid = tall ? 194 : 236;
    const caption = word(st, mid, 24, '', 26, layer);
    caption.dataset.role = 'sum';
    const area = st.el('g', {}, layer);
    const ty = tall ? 92 : 80, tw = tall ? 370 : 440;
    const draw = (fresh = false) => {
      area.replaceChildren();
      const left = total - s.bags * s.size;
      press(st, area, mid, ty, tw, 90, left ? 'Fill one bag' : 'Empty the bags', 'tray', () => {
        ctx.sfx.tick();
        if (!left) { s.bags = 0; draw(); return; }
        s.bags++;
        draw(true);
        const rest = total - s.bags * s.size;
        say(rest ? `${s.bags} ${s.bags === 1 ? 'bag' : 'bags'} of ${s.size}.` : `${total} in groups of ${s.size} makes ${s.bags} groups.`);
        if (!rest) st.win(p.W / 2, p.H * 0.35);
      }, o => {
        card(st, o, tw, 90, '#c9d3da');
        for (let k = 0; k < left; k++) cookie(st, (k % 10 - 4.5) * (tall ? 35 : 41), Math.floor(k / 10) * 38 - 19, 15, o);
      });
      for (let i = 0; i < s.bags; i++) {
        const x = mid + (i % 5 - 2) * (tall ? 75 : 84), y = (tall ? 196 : 164) + Math.floor(i / 5) * (tall ? 92 : 72);
        bag(st, area, x, y, s.size, tall ? 76 : 66, fresh && i === s.bags - 1 ? [mid, ty] : undefined);
      }
      caption.setAttribute('font-size', s.bags > 7 ? '19' : '26');
      caption.textContent = !s.bags ? `${total} cookies` : left ? Array(s.bags).fill(s.size).join(' + ') : `${total} ÷ ${s.size} = ${s.bags}`;
    };
    const picks: Piece[] = [2, 5, 10].map((v, i) => press(st, layer, tall ? 70 + i * 124 : 538, tall ? 408 : 56 + i * 90,
      tall ? 112 : 108, tall ? 88 : 80, `Bags of ${v}`, 'size', () => {
        s.size = v;
        s.bags = 0;
        picks.forEach((e, j) => e.setAttribute('aria-pressed', String(j === i)));
        ctx.sfx.tick();
        draw();
        say(`Bags of ${v}. Tap the tray.`);
      }, o => {
        card(st, o, tall ? 108 : 104, tall ? 84 : 76);
        const cols = Math.min(v, 5), up = v > 5 ? 22 : 14;
        for (let k = 0; k < v; k++) cookie(st, (k % 5 - (cols - 1) / 2) * 16, -up + Math.floor(k / 5) * 15, 6.5, o);
        word(st, 0, 30, v, 22, o);
      }));
    picks.forEach((e, i) => e.setAttribute('aria-pressed', String([2, 5, 10][i] === s.size)));
    draw();
  },
};

export const GRADE2_TOPICS = [share, bags] as unknown as Topic<object>[];
