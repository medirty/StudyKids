// Grade 2 Challenge in mode main: make the order on the tray, bake it, then count the cookies.
// The pictures in the scene are the buttons, and every drawing is made again from what the child
// did, so turning the device keeps the tray and the answer.
import type { ChallengeView, ToyContext } from '../../../core/types';
import type { MultiplyQuestion } from '../../../packs/math/multiply';
import { h } from '../../../ui/dom';
import { word } from '../count20/scenes';
import { fitted } from '../measureIt/grade1';
import { createStage, type Stage2D } from '../measureIt/stage';
import { tap } from '../measureIt/rest';
import { sad, type Hoho } from '../mirrorMove/page';
import type { Page } from '../patterns/grade1';
import { bakery, cookie, drop, guide } from './grade2';
import { INK, paper, shake, thing } from './scenes';

const TRAY = 10; // each side of the tray
const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'back'];
const ticket = (st: Stage2D, x: number, y: number, w: number, text: string, size: number, parent: Element) => {
  paper(st, x, y, w, 42, '#fffdf7', parent);
  word(st, x, y + 7, text, size, parent);
};

export function bakeryChallenge(el: HTMLElement, q: MultiplyQuestion, ctx: ToyContext): ChallengeView<number | null> {
  const { a, b } = q as { a: number; b: number }; // grade 2 questions are always a rows of b
  let rows = 0, cols = 0, digits = '', baked = false;
  let shown: SVGElement | undefined;
  let page!: Page, pip!: Hoho;

  const st = createStage();
  const out = h('p', { class: 'text-center font-display font-bold text-lg', role: 'scene-say' });
  out.setAttribute('aria-live', 'polite');
  const say = (text: string) => { out.textContent = text; }; // Challenge never speaks on its own
  const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root), out);
  el.append(root);
  const order = `Order: ${a} × ${b}. ${a} rows of ${b}.`;

  const press = (k: string) => {
    if (!shown) return;
    if (k === 'back') digits = digits.slice(0, -1);
    else if (digits.length < 3) digits = digits === '0' ? k : digits + k;
    shown.textContent = digits || '?';
    ctx.sfx.tick();
  };

  /** The empty tray and the oven. */
  function build() {
    const { tall } = page;
    const layer = bakery(st, page, '#fdeccd', tall ? 388 : 510, tall ? 460 : 272);
    ticket(st, tall ? 194 : 396, tall ? 22 : 40, tall ? 340 : 228, order, tall ? 21 : 15, layer);
    const C = tall ? 34 : 26, x0 = tall ? 24 : 6, y0 = tall ? 54 : 6;
    const tray = st.g(0, 0, layer);
    paper(st, x0 + TRAY * C / 2, y0 + TRAY * C / 2, TRAY * C + 12, TRAY * C + 12, '#c9d3da', tray, 14);
    const cells = st.el('g', {}, tray), made = st.el('g', {}, tray);
    const cookies = () => {
      made.replaceChildren();
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) cookie(st, x0 + (x + 0.5) * C, y0 + (y + 0.5) * C, C * 0.41, made);
    };
    const fill = (r: number, c: number) => {
      if (baked || (r === rows && c === cols)) return;
      rows = r;
      cols = c;
      cookies();
      say(`${r} rows of ${c}`);
      ctx.sfx.tick();
    };
    for (let i = 0; i < TRAY * TRAY; i++) {
      const r = Math.floor(i / TRAY) + 1, c = (i % TRAY) + 1;
      const cell = st.el('rect', { x: x0 + (c - 1) * C + 1, y: y0 + (r - 1) * C + 1, width: C - 2, height: C - 2, rx: 6, fill: '#fffdf7', stroke: '#8f9fbc' }, cells);
      cell.dataset.role = 'cell';
      cell.dataset.i = String(i);
      tap(cell, `Row ${r}, column ${c}`, () => fill(r, c));
    }
    cells.style.touchAction = 'none';
    // A finger keeps sending events to the cell it started on, so look up the cell under it.
    cells.addEventListener('pointermove', ev => {
      const e = ev as PointerEvent;
      if (!e.buttons) return;
      const i = (document.elementFromPoint?.(e.clientX, e.clientY) as SVGElement | null)?.dataset.i;
      if (i !== undefined) fill(Math.floor(Number(i) / TRAY) + 1, (Number(i) % TRAY) + 1);
    });
    cookies();

    const ox = tall ? 214 : 396, oy = tall ? 430 : 180, k = tall ? 1 : 1.5;
    const oven = thing(st, ox, oy, 130 * k, 66 * k, 'Bake the tray', 'bake', () => {
      if (!((rows === a && cols === b) || (rows === b && cols === a))) {
        shake(st, tray);
        sad(st, pip);
        say('Look at the order again. How many rows? How many in each row?');
        return;
      }
      baked = true;
      oven.remove();
      void st.go(tray, ox - (x0 + TRAY * C / 2) * 0.2, oy - (y0 + TRAY * C / 2) * 0.2, { s: 0.2, ms: 600, ease: 'ease-in' })
        .then(() => st.wait(350))
        .then(() => { if (st.alive() && layer.parentNode) paint(true); }); // a turned screen has drawn it already
    }, o => {
      const g = st.el('g', { transform: `scale(${k})` }, o);
      paper(st, 0, 0, 124, 60, '#d8423a', g);
      paper(st, -12, 2, 76, 36, INK, g, 6);
      for (const y of [-14, 1, 16]) st.el('circle', { cx: 44, cy: y, r: 5, fill: '#ffd766' }, g);
      word(st, -12, 8, 'Bake', 17, g, '#fffdf7');
    }, layer);
  }

  /** The baked cookies and the number keys. */
  function count(fresh: boolean) {
    const { tall } = page;
    const layer = bakery(st, page, '#fdeccd', tall ? 388 : 488, tall ? 428 : 272);
    ticket(st, tall ? 194 : 120, tall ? 22 : 20, tall ? 340 : 228, order, tall ? 21 : 15, layer);
    const C = tall ? 17 : 22, cx = tall ? 194 : 120, y0 = tall ? 50 : 48, x0 = cx - TRAY * C / 2;
    paper(st, cx, y0 + TRAY * C / 2, TRAY * C + 8, TRAY * C + 8, '#c9d3da', layer);
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const c = cookie(st, x0 + (x + 0.5) * C, y0 + (y + 0.5) * C, C * 0.45, layer);
        if (fresh) drop(st, c, (y * cols + x) * 12);
      }
    }
    const kx = tall ? 194 : 366;
    paper(st, kx, tall ? 254 : 34, 150, 52, '#fffdf7', layer);
    shown = word(st, kx, tall ? 267 : 47, digits || '?', 36, layer);
    shown.dataset.role = 'answer';
    // Six keys in a row on an upright screen, four on a wide one; delete takes two places.
    const per = tall ? 6 : 4, w = tall ? 62 : 58, ht = tall ? 68 : 60, wide = w * 2 + 2;
    KEYS.forEach((k, i) => {
      const back = k === 'back', col = i % per, line = Math.floor(i / per);
      const x = kx + (col - (per - 1) / 2) * (w + 2) + (back ? (w + 2) / 2 : 0), y = (tall ? 320 : 100) + line * (ht + 2);
      const key = thing(st, x, y, back ? wide : w, ht, back ? 'Delete last digit' : k, 'pad-key', () => press(k), o => {
        paper(st, 0, 0, (back ? wide : w) - 6, ht - 6, '#cdeafb', o);
        word(st, 0, 9, back ? '⌫' : k, 27, o);
      }, layer);
      key.dataset.key = k;
    });
  }

  /** Draws the whole scene again from what the child did. */
  function paint(fresh = false) {
    st.svg.querySelectorAll(':scope > :not(defs)').forEach(e => e.remove());
    if (baked) count(fresh); else build();
    pip = guide(st, page);
    if (fresh) say('The tray is ready. How many cookies?');
  }
  say(`Make ${a} rows of ${b}. Tap or drag on the tray.`);
  fitted(st, p => {
    page = p;
    if (baked) say('The tray is ready. How many cookies?');
    paint();
  });

  const onKey = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^[0-9]$/.test(e.key)) press(e.key);
    else if (e.key === 'Backspace') press('back');
  };
  document.addEventListener('keydown', onKey);

  return {
    // Check calls this: the scene then reacts to the number the child chose.
    getAnswer: () => {
      if (!digits) return null;
      const n = Number(digits);
      if (n === q.answer) {
        st.win(page.W / 2, page.H * 0.35, pip);
        say(`Yes! ${a} × ${b} = ${n}`);
      } else {
        shake(st, st.root);
        sad(st, pip);
        say(`Count in ${b}s, ${a} times.`);
      }
      return n;
    },
    hasAnswer: () => digits !== '',
    reset: () => { digits = ''; if (shown) shown.textContent = '?'; pip.mood('calm'); },
    destroy: () => { document.removeEventListener('keydown', onKey); st.destroy(); root.remove(); },
  };
}
