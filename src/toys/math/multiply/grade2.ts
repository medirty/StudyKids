// Grade 2 Explore in mode main: the bakery laid out to the shape of the screen.
// Every drawing is made again from what the child did, so turning the device keeps it.
import type { ToyContext, View } from '../../../core/types';
import { h } from '../../../ui/dom';
import { box, cut, word } from '../count20/scenes';
import { L } from '../measureIt/art';
import { fitted } from '../measureIt/grade1';
import { createStage, type Stage2D } from '../measureIt/stage';
import type { Page } from '../patterns/grade1';
import { INK, paper, spoken, thing } from './scenes';

const CHOC = '#8a5a34';
const BOX_SIZES = [2, 5, 10];
const BOXES = 10; // boxes on the shelf

/**
 * The bakery reaches the edges of the screen; one layer of lw x lh sits on it as large as it fits.
 * Hoho's corner is kept free: below the layer, or left of it when that leaves a bigger picture.
 */
export function bakery(st: Stage2D, p: Page, wall: string, lw: number, lh: number) {
  const { W, H, tall } = p;
  const y0 = 30;
  const fit = (x0: number, y1: number) => ({ x0, y1, s: Math.min((W - x0 - 8) / lw, (y1 - y0) / lh) });
  const below = fit(8, H - (tall ? 62 : 68)), beside = fit(92, H - 6);
  const { x0, y1, s } = !tall && beside.s > below.s ? beside : below;
  const tx = Math.max(x0, Math.min((W - lw * s) / 2, W - 8 - lw * s)), ty = y0 + (y1 - y0 - lh * s) * 0.35;
  st.el('rect', { ...p.all, fill: wall });
  st.piece(`<path d="M-400 -900 H${W + 400} V14 ` + Array.from({ length: Math.ceil((W + 800) / 90) }, () => 'q-45 34 -90 0').join(' ') + `Z" fill="#f0a08a" ${L}/>`, 60);
  st.el('rect', { ...p.all, fill: '#fffaf0', opacity: 0.45 });
  box(st, -900, ty + lh * s - 14, W + 1800, H + 900, '#e2b982', st.svg, 10);
  return st.el('g', { transform: `translate(${tx} ${ty}) scale(${s})` });
}
export const guide = (st: Stage2D, p: Page) => st.hohoAt(p.tall ? 50 : 46, p.H - 8, p.tall ? 0.6 : 0.75);

export function cookie(st: Stage2D, x: number, y: number, r: number, parent: Element) {
  const o = st.g(x, y, parent), c = cut(st, o);
  st.el('circle', { r, fill: '#e8b86a', stroke: INK, 'stroke-width': 1.5 }, c);
  for (const [a, b] of [[-0.4, -0.3], [0.35, -0.1], [-0.05, 0.4]]) st.el('circle', { cx: a * r, cy: b * r, r: r * 0.17, fill: CHOC }, c);
  o.style.pointerEvents = 'none';
  o.dataset.role = 'cookie';
  return o;
}
export const drop = (st: Stage2D, o: Element, delay: number) =>
  st.play(o.firstElementChild!, [{ translate: '0 -40px', opacity: 0 }, { translate: '0 3px', opacity: 1, offset: 0.7 }, { translate: '0 0' }], { duration: 420, delay, fill: 'backwards' });

/** Writes `text` on as many lines as it needs; the words read the same. */
function lines(st: Stage2D, o: SVGElement, text: string, x: number, y: number, chars: number, gap: number) {
  const rows: string[] = [];
  for (const part of text.match(/\S+\s*/g) ?? []) {
    if (rows.length && (rows[rows.length - 1] + part).length <= chars) rows[rows.length - 1] += part;
    else rows.push(part);
  }
  o.replaceChildren();
  rows.forEach((row, i) => st.el('tspan', { x, y: y + (i - (rows.length - 1) / 2) * gap }, o, row));
}

/** Boxes of cookies add up. */
function boxes(st: Stage2D, p: Page, s: { size: number; n: number }, say: (t: string) => void, ctx: ToyContext) {
  const { tall } = p;
  const layer = bakery(st, p, '#e3f1da', tall ? 388 : 540, tall ? 460 : 270);
  const area = st.el('g', {}, layer);
  const sum = word(st, 0, 0, '', tall ? 22 : 19, layer);
  sum.dataset.role = 'sum';
  const line = () => (s.n ? `${s.n} ${s.n === 1 ? 'box' : 'boxes'} of ${s.size}. ${s.n} × ${s.size} = ${s.n * s.size}` : 'Tap the dotted place to add a box.');
  const draw = (fresh = -1) => {
    area.replaceChildren();
    for (let i = 0; i < Math.min(BOXES, s.n + 1); i++) {
      const x = 98 + (i % 2) * 192, y = tall ? 28 + Math.floor(i / 2) * 62 : 27 + Math.floor(i / 2) * 54, ht = tall ? 58 : 52, filled = i < s.n;
      thing(st, x, y, 188, ht, filled ? `Take box ${i + 1} away` : 'Add a box', filled ? 'box' : 'box-more', () => {
        s.n += filled ? -1 : 1;
        ctx.sfx.tick();
        draw(filled ? -1 : s.n - 1);
        say(line());
      }, o => {
        if (filled) {
          paper(st, 0, 0, 186, ht - 6, '#f6b45e', o, 10);
          for (let k = 0; k < s.size; k++) {
            const c = cookie(st, (k - (s.size - 1) / 2) * 17.5, 0, 8.5, o);
            if (i === fresh) drop(st, c, k * 60);
          }
        } else {
          st.el('rect', { x: -92, y: -(ht - 6) / 2, width: 184, height: ht - 6, rx: 10, fill: '#fffdf7', stroke: INK, 'stroke-width': 2, 'stroke-dasharray': '7 6' }, o);
          word(st, 0, 7, '+ box', 20, o);
        }
      }, area);
    }
    const text = s.n ? `${Array(s.n).fill(s.size).join(' + ')} = ${s.n * s.size}` : '';
    lines(st, sum, text, tall ? 194 : 463, tall ? 346 : 56, tall ? 34 : 15, tall ? 26 : 20);
  };
  const sizes = BOX_SIZES.map((v, i) => {
    const big = v === 10, w = tall ? (big ? 148 : 100) : 148, ht = tall ? 72 : 52;
    const o = thing(st, tall ? [58, 164, 306][i] : 463, tall ? 420 : 120 + i * 62, w, ht, `${v} in a box`, 'size', () => {
      s.size = v;
      sizes.forEach((e, j) => e.setAttribute('aria-pressed', String(j === i)));
      ctx.sfx.tick();
      draw();
      say(line());
    }, g => {
      paper(st, 0, 0, w - 8, ht - 6, '#cdeafb', g);
      for (let k = 0; k < v; k++) cookie(st, (k - (v - 1) / 2) * 13, -9, 6, g);
      word(st, 0, 19, v, 18, g);
    }, layer);
    o.dataset.size = String(v);
    o.setAttribute('aria-pressed', String(v === s.size));
    return o;
  });
  draw();
}

export function grade2Explore(el: HTMLElement, ctx: ToyContext): View {
  const out = h('p', { class: 'text-center font-display font-bold text-lg', role: 'scene-say' });
  out.setAttribute('aria-live', 'polite');
  const st = createStage();
  const say = (text: string) => { out.textContent = text; if (ctx.autoRead) void ctx.speech.speak(spoken(text)).catch(() => {}); };
  const explore = h('div', { class: 'mi-explore flex flex-col gap-2 w-full min-w-0' }, h('div', { class: 'mi-page' }, st.root), out);
  const root = h('div', { class: 'mi-root w-full min-w-0 max-w-[640px] mx-auto' }, explore);
  el.append(root);
  const state = { size: 5, n: 2 };
  out.textContent = 'Tap the dotted place to add a box. Watch the cookies add up!';
  fitted(st, p => { boxes(st, p, state, say, ctx); guide(st, p); });
  return { destroy: () => { st.destroy(); root.remove(); } };
}
