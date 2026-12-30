// Grade 3 Explore in mode main: the chocolate bar laid out to the shape of the screen.
// Every drawing is made again from what the child did, so turning the device keeps it.
import type { ToyContext, View } from '../../../core/types';
import { h } from '../../../ui/dom';
import { playExplore, type PlayTopic } from '../count20/grade1';
import { cut, word } from '../count20/scenes';
import { fitted } from '../measureIt/grade1';
import type { Stage2D } from '../measureIt/stage';
import { bakery, guide } from './grade2';
import { INK, spoken, thing } from './scenes';

const TRAY = 10; // rows of a bar
type Say = (text: string) => void;

/** A chocolate bar drawn around (x, y); `split` > 0 leaves a gap after that column. */
export function bar(st: Stage2D, parent: Element, x: number, y: number, r: number, c: number, q: number, split = 0) {
  const o = st.g(x, y, parent), gap = split ? q * 0.8 : 0, w = c * q + gap, ht = r * q, sheet = cut(st, o);
  const part = (x0: number, n: number) => {
    st.el('rect', { x: x0 - 2, y: -ht / 2 - 2, width: n * q + 4, height: ht + 4, rx: 4, fill: '#6f4426', stroke: INK, 'stroke-width': 1.5 }, sheet);
    for (let row = 0; row < r; row++) {
      for (let col = 0; col < n; col++) {
        const s = st.el('rect', { x: x0 + col * q + 1.5, y: -ht / 2 + row * q + 1.5, width: q - 3, height: q - 3, rx: 3, fill: '#a8703f', stroke: '#4d2e18' }, sheet);
        s.dataset.role = 'square';
      }
    }
  };
  if (split) { part(-w / 2, split); part(-w / 2 + split * q + gap, c - split); } else part(-w / 2, c);
  o.style.pointerEvents = 'none';
  o.dataset.role = 'bar';
  return o;
}
/** The bar really turns a quarter, then lies the other way. */
export const spin = (st: Stage2D, o: Element) =>
  st.play(o.firstElementChild!, [{ rotate: '-90deg' }, { rotate: '0deg' }], { duration: 700, easing: 'cubic-bezier(.3,1.4,.5,1)' });
/** A green arrow above every column line: tap it to break the bar there. */
export function breakArrows(st: Stage2D, parent: Element, x: number, y: number, r: number, c: number, q: number, fn: (col: number) => void) {
  for (let i = 1; i < c; i++) {
    const o = thing(st, x - (c * q) / 2 + i * q, y, q, r * q + 44, `Break after column ${i}`, 'break', () => fn(i),
      t => st.el('path', { d: `M-7 ${-(r * q) / 2 - 18} L0 ${-(r * q) / 2 - 7} L7 ${-(r * q) / 2 - 18}Z`, fill: '#047857', stroke: INK, 'stroke-width': 1.5 }, t), parent);
    o.dataset.col = String(i);
  }
}

/** One more row means count on. */
function rowsTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  let r = 3;
  const c = 7;
  const change = (d: number, draw: () => void) => {
    r += d;
    ctx.sfx.tick();
    draw();
    say(`${d > 0 ? `One more row. Count on ${c}.` : `One row less. Count back ${c}.`} ${r} × ${c} = ${r * c}`);
  };
  fitted(st, p => {
    const { tall } = p;
    const layer = bakery(st, p, '#e3f1da', tall ? 384 : 500, tall ? 460 : 290);
    const area = st.el('g', {}, layer), sum = word(st, tall ? 192 : 420, tall ? 450 : 150, '', tall ? 30 : 28, layer);
    sum.dataset.role = 'sum';
    const cx = tall ? 192 : 160;
    const draw = () => {
      area.replaceChildren();
      // The bar grows smaller as rows are added, so it always fits above the sum.
      const q = Math.min(46, (tall ? 350 : 220) / r, 320 / c), top = 8, ht = Math.max(q, 56);
      bar(st, area, cx, top + (r * q) / 2, r, c, q);
      if (r > 1) thing(st, cx, top + r * q - ht / 2, c * q + 8, ht, 'Take a row', 'row-less', () => change(-1, draw), undefined, area);
      if (r < TRAY) thing(st, cx, top + r * q + ht / 2 + 4, c * q, ht, 'Add a row', 'row-more', () => change(1, draw), o => {
        st.el('rect', { x: -(c * q) / 2, y: -ht / 2 + 1, width: c * q, height: ht - 2, rx: 8, fill: '#fffdf7', stroke: INK, 'stroke-width': 1.5, 'stroke-dasharray': '6 5' }, o);
        word(st, 0, 7, '+ row', 20, o);
      }, area);
      sum.textContent = `${r} × ${c} = ${r * c}`;
    };
    draw();
    guide(st, p);
  });
  say('Tap the dotted row to add one. Tap the last row to take it away.');
}

/** Turning the bar keeps every piece. */
function turnTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  let r = 3, c = 7, turned = false;
  fitted(st, p => {
    const { tall } = p;
    const layer = bakery(st, p, '#cdeafb', tall ? 384 : 480, tall ? 440 : 280);
    const q = tall ? 50 : 36, x = tall ? 192 : 134, y = tall ? 188 : 134;
    const area = st.el('g', {}, layer), sum = word(st, tall ? 192 : 380, tall ? 416 : y + 10, '', tall ? 32 : 28, layer);
    sum.dataset.role = 'sum';
    const draw = () => {
      area.replaceChildren();
      const o = bar(st, area, x, y, r, c, q);
      if (turned) spin(st, o);
      turned = false;
      thing(st, x, y, c * q + 16, r * q + 16, 'Turn the chocolate', 'turn', () => {
        [r, c] = [c, r];
        turned = true;
        ctx.sfx.tick();
        draw();
        say(`Turned! ${r} × ${c} = ${r * c}. The same pieces as ${c} × ${r}.`);
      }, undefined, area);
      sum.textContent = `${r} × ${c} = ${r * c}`;
    };
    draw();
    guide(st, p);
  });
  say('Tap the chocolate to turn it. Is it still the same?');
}

/** Two small parts make the whole bar. */
function breakTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  const r = 4, c = 8;
  let split = 0;
  fitted(st, p => {
    const { tall } = p;
    const layer = bakery(st, p, '#fdeccd', 390, tall ? 360 : 290);
    const q = tall ? 44 : 40, x = 195, y = tall ? 140 : 108;
    const area = st.el('g', {}, layer);
    const sum = word(st, x, tall ? 296 : 232, '', 28, layer);
    const sum2 = word(st, x, tall ? 340 : 268, '', 28, layer);
    sum.dataset.role = 'sum';
    sum2.dataset.role = 'sum-total';
    const draw = () => {
      area.replaceChildren();
      bar(st, area, x, y, r, c, q, split);
      if (split) thing(st, x, y, c * q + q, r * q + 10, 'Join it', 'join', () => { split = 0; ctx.sfx.tick(); draw(); say('Whole again.'); }, undefined, area);
      else breakArrows(st, area, x, y, r, c, q, i => {
        split = i;
        ctx.sfx.tick();
        draw();
        say(`Two small parts make the whole bar. ${r} × ${i} + ${r} × ${c - i} = ${r * c}`);
      });
      sum.textContent = split ? `${r} × ${split} + ${r} × ${c - split}` : `${r} × ${c} = ${r * c}`;
      sum2.textContent = split ? `= ${r * split} + ${r * (c - split)} = ${r * c}` : '';
    };
    draw();
    guide(st, p);
  });
  say('Tap a green arrow to break the bar there.');
}

const TOPICS: PlayTopic[] = [['Rows', rowsTopic], ['Turn', turnTopic], ['Break', breakTopic]];

export function grade3Explore(el: HTMLElement, ctx: ToyContext): View {
  const page = playExplore(TOPICS, ctx, text => { if (ctx.autoRead) void ctx.speech.speak(spoken(text)).catch(() => {}); });
  const root = h('div', { class: 'mi-root w-full min-w-0 max-w-[640px] mx-auto' }, page.el);
  el.append(root);
  return { destroy: () => { page.destroy(); root.remove(); } };
}
