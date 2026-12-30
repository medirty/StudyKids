// Grade 3 Explore in mode main: the crayon workshop laid out to the shape of the screen.
// Every drawing is made again from what the child did, so turning the device keeps it.
import type { ToyContext, View } from '../../../core/types';
import { h } from '../../../ui/dom';
import { playExplore, type PlayTopic } from '../count20/grade1';
import { word } from '../count20/scenes';
import { fitted } from '../measureIt/grade1';
import type { Stage2D } from '../measureIt/stage';
import { bakery, guide } from '../multiply/grade2';
import { paper, thing } from '../multiply/scenes';
import { bundle, fly, INK, split, spoken, tray } from './scenes';

type Say = (text: string) => void;
const range = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
const sign = (st: Stage2D, x: number, y: number, w: number, label: string, text: string, role: string, fn: () => void, parent: Element) =>
  thing(st, x, y, w, 84, label, role, fn, o => { paper(st, 0, 0, w - 8, 76, '#fffdf7', o); word(st, 0, 9, text, 26, o); }, parent);

/** Every box holds the same: add boxes and watch the sum grow. */
function boxesTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  let n = range(11, 19), k = 1, added = false;
  const max = () => Math.min(5, Math.floor(99 / n));
  fitted(st, p => {
    const { tall } = p;
    const layer = bakery(st, p, '#e3f1da', tall ? 384 : 540, tall ? 420 : 310);
    const area = st.el('g', {}, layer);
    const cx = tall ? 192 : 180;
    const draw = () => {
      area.replaceChildren();
      const w = tall ? 384 : 530;
      paper(st, w / 2, 28, w, 42, '#fffdf7', area);
      word(st, w / 2, 35, k === 1 ? `1 box of ${n}` : `${k} × ${n} = ${Array(k).fill(n).join(' + ')}`, k === 1 ? 24 : 21, area).dataset.role = 'sum';
      for (let i = 0; i < k; i++) {
        const y = (tall ? 90 : 80) + i * 50;
        const t = tray(st, cx, y, n, area);
        if (added && i === k - 1) fly(st, t, 0, 200, 460);
      }
      added = false;
      sign(st, tall ? 100 : 456, tall ? 368 : 120, 160, k < max() ? 'Add a box' : 'Back to one box', k < max() ? '+ box' : '1 box', 'add-box', () => {
        ctx.sfx.tick();
        if (k >= max()) { k = 1; draw(); return; }
        k++;
        added = true;
        draw();
        say(`${k} boxes of ${n}.`);
      }, area);
      sign(st, tall ? 284 : 456, tall ? 368 : 224, 160, 'New number', '↻ number', 'new-number', () => {
        do n = range(11, 24); while (n % 10 === 0);
        k = 1;
        ctx.sfx.tick();
        draw();
        say(`A box holds ${n} crayons.`);
      }, area);
    };
    draw();
    guide(st, p);
  });
  say(`A box holds ${n} crayons. Add more boxes!`);
}

/** A two-digit number that stays under 100 when multiplied by `k`, never a round ten. */
function sumOf(maxK: number) {
  const k = range(2, maxK);
  let n: number;
  do n = range(11, Math.floor(99 / k)); while (n % 10 === 0);
  return [n, k] as const;
}

/** Tear the tens from the ones, count each side, then join them. */
function splitTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  let [n, k] = sumOf(4), step = 0;
  fitted(st, p => {
    const layer = bakery(st, p, '#cdeafb', 392, p.tall ? 380 : 330);
    const area = st.el('g', {}, layer);
    const mid = p.tall ? 180 : 156, low = p.tall ? 346 : 300;
    const draw = () => {
      area.replaceChildren();
      const [t, o1] = split(n);
      paper(st, 196, 30, 384, 44, '#fffdf7', area);
      word(st, 196, 39, [`${n} × ${k}`, `${t} × ${k}  and  ${o1} × ${k}`, `${t * k}  and  ${o1 * k}`, `${t * k} + ${o1 * k} = ${n * k}`][step], 26, area).dataset.role = 'sum';
      const labels = ['Pull the tens and ones apart', 'Count each side', 'Put them together', 'Try another number'];
      thing(st, 196, mid, 384, k * 50 + 12, labels[step], 'split-boxes', () => {
        ctx.sfx.tick();
        if (step === 3) { [n, k] = sumOf(4); step = 0; } else step++;
        draw();
        const [tens, ones] = split(n);
        say([`${k} boxes of ${n}. Tap the boxes.`, 'Tens on one side, ones on the other.', `${tens} times ${k} is ${tens * k}. ${ones} times ${k} is ${ones * k}.`, `${tens * k} plus ${ones * k} is ${n * k}.`][step]);
      }, o => {
        for (let i = 0; i < k; i++) tray(st, 0, (i - (k - 1) / 2) * 50, n, o, step === 1 || step === 2).style.pointerEvents = 'none';
      }, area);
      if (step > 1) {
        for (const [x, v] of [[104, t * k], [296, o1 * k]]) {
          paper(st, x, low, 120, 48, '#fffdf7', area);
          word(st, x, low + 10, v, 28, area);
        }
      }
    };
    draw();
    guide(st, p);
  });
  say(`${k} boxes of ${n}. Tap the boxes.`);
}

/** Count the bundles of ten, then read the same fact in ones. */
function tensTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  let d = 2, k = 2;
  const seen = new Set<number>();
  const fresh = () => { k = range(2, 4); d = range(2, Math.min(4, Math.floor(9 / k))); seen.clear(); };
  fresh();
  fitted(st, p => {
    const { tall } = p;
    const layer = bakery(st, p, '#fdeccd', tall ? 384 : 540, tall ? 420 : 336);
    const area = st.el('g', {}, layer);
    const cx = tall ? 192 : 270;
    const draw = () => {
      area.replaceChildren();
      const done = seen.size === d * k;
      paper(st, cx, 28, tall ? 384 : 520, 42, '#fffdf7', area);
      word(st, cx, 36, done ? `${d} × ${k} = ${d * k}, so ${d * 10} × ${k} = ${d * k * 10}` : `${d * 10} × ${k}`, 23, area).dataset.role = 'sum';
      // Portrait: one group per line. Landscape: two per line, so the bundles stay big.
      const step = tall ? 70 : d > 2 ? 78 : 96;
      const pairs = !tall && (k > 2 || d < 3);
      for (let i = 0; i < k; i++) {
        const alone = pairs && i === k - 1 && k % 2 === 1;
        const gx = !pairs || alone ? cx : cx + (i % 2 ? 1 : -1) * 132;
        const y = tall ? 94 + i * 70 : 108 + (pairs ? Math.floor(i / 2) : i) * 98;
        paper(st, gx, y, d * step + 14, 66, '#f6b45e', area);
        for (let j = 0; j < d; j++) {
          const key = i * d + j;
          thing(st, gx + (j - (d - 1) / 2) * step, y, Math.min(step - 2, 86), tall ? 66 : 90, 'Count this bundle', 'count-bundle', () => {
            if (seen.has(key)) return;
            seen.add(key);
            ctx.sfx.tick();
            draw();
            say(seen.size === d * k ? `${seen.size} tens is ${seen.size * 10}.` : `${seen.size} ${seen.size === 1 ? 'ten' : 'tens'}`);
          }, o => {
            bundle(st, 0, 3, o);
            if (seen.has(key)) {
              st.el('circle', { cx: 19, cy: -14, r: 10, fill: '#047857', stroke: INK, 'stroke-width': 1.5 }, o);
              st.el('path', { d: 'M14 -14 l4 4 l7 -8', fill: 'none', stroke: '#fffdf7', 'stroke-width': 3 }, o);
            }
          }, area);
        }
      }
      if (done) sign(st, cx, tall ? 374 : 292, 180, 'New number', '↻ number', 'new-number', () => {
        fresh();
        ctx.sfx.tick();
        draw();
        say('Tap each bundle to count the tens.');
      }, area);
    };
    draw();
    guide(st, p);
  });
  say('Tap each bundle to count the tens.');
}

const TOPICS: PlayTopic[] = [['Boxes', boxesTopic], ['Split', splitTopic], ['Tens', tensTopic]];

export function grade3Explore(el: HTMLElement, ctx: ToyContext): View {
  const page = playExplore(TOPICS, ctx, text => { if (ctx.autoRead) void ctx.speech.speak(spoken(text)).catch(() => {}); });
  const root = h('div', { class: 'mi-root w-full min-w-0 max-w-[640px] mx-auto' }, page.el);
  el.append(root);
  return { destroy: () => { page.destroy(); root.remove(); } };
}
