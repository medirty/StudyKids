// Grade 2 Challenge in mode main. The pictures in the scene are the buttons, and every drawing is
// made again from what the child did, so turning the device keeps the answer.
import type { ChallengeView, ToyContext } from '../../../core/types';
import type { ShareGroupQuestion } from '../../../packs/math/shareGroup';
import { h } from '../../../ui/dom';
import { word } from '../count20/scenes';
import { fitted } from '../measureIt/grade1';
import { createStage, type Piece, type Stage2D } from '../measureIt/stage';
import { guide, scene, type Page } from '../patterns/grade1';
import { bag, card, press } from './grade2';
import { cookie, fly } from './scenes';

interface Scene {
  has(): boolean;
  draw(p: Page): void;
  /** Reads the answer, and says in the picture what came of it. */
  check(): { answer: number; ok: boolean; picked: Element[] };
  reset(): void;
}
interface Env { st: Stage2D; ctx: ToyContext; q: ShareGroupQuestion; calm(): void; locked(): boolean }

/** A caption for the few words the picture says; long lines get smaller letters. */
function note(st: Stage2D, x: number, y: number, text: string, parent: Element) {
  const e = word(st, x, y, text, text.length > 30 ? 19 : 23, parent);
  e.setAttribute('role', 'status');
  return e;
}

/** Deal the cookies from the basket onto the plates. */
function plates({ st, ctx, q, calm, locked }: Env): Scene {
  const { total, parts } = q;
  let got = Array<number>(parts).fill(0), given: number[] = [], words = 'Tap a plate. The basket takes back.';
  let area: Element, page: Page, drawn: Piece[] = [];
  const left = () => total - got.reduce((a, b) => a + b, 0);
  const draw = (fresh = -1) => {
    area.replaceChildren();
    const { tall } = page, mid = tall ? 194 : 300;
    const cols = parts === 10 ? 5 : tall && parts === 4 ? 2 : tall && parts === 5 ? 3 : parts;
    const rows = Math.ceil(parts / cols), lw = tall ? 388 : 600, step = Math.min(lw / cols, 170);
    const top = tall ? 40 : 36, deep = (tall ? 300 : 138) / rows;
    const pw = step - 6, ph = deep - 6, by = tall ? 402 : 228, bw = tall ? 366 : 420, bh = tall ? 108 : 84;
    note(st, mid, 24, words, area);
    drawn = got.map((n, i) => {
      const inRow = Math.min(cols, parts - Math.floor(i / cols) * cols);
      const x = mid + (i % cols - (inRow - 1) / 2) * step, y = top + Math.floor(i / cols) * deep + deep / 2;
      const plate = press(st, area, x, y, pw, ph, `Plate ${i + 1}`, 'plate', () => {
        if (locked()) return;
        if (!left()) { words = 'The basket is empty.'; draw(); return; }
        words = '';
        got[i]++;
        given.push(i);
        calm();
        ctx.sfx.tick();
        draw(i);
      }, o => card(st, o, pw, ph, '#fffdf7', 28));
      // Up to every cookie on one plate: they move closer together when there are many.
      const per = Math.max(2, Math.floor((pw - 10) / 20)), lines = Math.ceil(n / per);
      const gx = Math.min(24, (pw - 16) / per), gy = Math.min(24, (ph - 18) / Math.max(1, lines));
      for (let k = 0; k < n; k++) {
        const cx = x + (k % per - (per - 1) / 2) * gx, cy = y + (Math.floor(k / per) - (lines - 1) / 2) * gy;
        const c = cookie(st, cx, cy, 9, area);
        c.style.pointerEvents = 'none';
        if (i === fresh && k === n - 1) fly(st, c, mid - cx, by - cy);
      }
      return plate;
    });
    press(st, area, mid, by, bw, bh, 'Take one back', 'basket', () => {
      if (locked()) return;
      const i = given.pop();
      if (i === undefined) return;
      got[i]--;
      words = '';
      calm();
      ctx.sfx.tick();
      draw();
    }, o => {
      card(st, o, bw, bh, '#c98a4b', 20);
      const per = tall ? 10 : 15, gap = tall ? 34 : 26, lines = Math.ceil(total / per);
      for (let k = 0; k < left(); k++) cookie(st, (k % per - (per - 1) / 2) * gap, (Math.floor(k / per) - (lines - 1) / 2) * (tall ? 31 : 30), tall ? 13 : 11, o);
    });
  };
  return {
    has: () => left() === 0,
    draw: p => { page = p; area = scene(st, p, '#e3f1da', 250, 130); draw(); },
    // Uneven plates: the fullest one holds more than the right answer, so it is always marked wrong.
    check: () => {
      const most = Math.max(...got), ok = got.every(n => n === most);
      words = ok ? `Fair! ${total} ÷ ${parts} = ${most}` : 'Is it fair? Every plate needs the same.';
      draw();
      return { answer: most, ok, picked: drawn };
    },
    reset: () => { got = got.map(() => 0); given = []; words = 'Tap a plate. The basket takes back.'; draw(); },
  };
}

/** Fill bags until the tray is empty, then tap how many bags there are. */
function bags({ st, ctx, q, calm, locked }: Env): Scene {
  const { total, parts: size, answer: count } = q;
  const near = [count, count + 1, count > 2 ? count - 1 : count + 2].sort(() => Math.random() - 0.5);
  let full = 0, chosen: number | null = null, words = 'Tap the tray to fill the bags.';
  let area: Element, page: Page, drawn: Piece[] = [];
  const draw = (fresh = false) => {
    area.replaceChildren();
    const { tall } = page, mid = tall ? 194 : 300, ty = tall ? 104 : 80;
    const left = total - full * size;
    note(st, mid, 24, words, area);
    drawn = [];
    if (left) {
      const tw = tall ? 370 : 520, th = tall ? 116 : 90;
      press(st, area, mid, ty, tw, th, 'Fill one bag', 'tray', () => {
        if (locked()) return;
        full++;
        if (full * size >= total) words = 'Count the bags. Tap the number.';
        ctx.sfx.tick();
        draw(true);
      }, o => {
        card(st, o, tw, th, '#c9d3da');
        const per = tall ? 10 : 15, gap = tall ? 35 : 33, lines = Math.ceil(total / per);
        for (let k = 0; k < left; k++) cookie(st, (k % per - (per - 1) / 2) * gap, (Math.floor(k / per) - (lines - 1) / 2) * 31, 13, o);
      });
    } else {
      drawn = near.map(v => {
        const w = tall ? 108 : 112, ht = tall ? 100 : 84;
        const sign = press(st, area, mid + (near.indexOf(v) - 1) * (tall ? 122 : 134), ty, w, ht, `${v} bags`, 'choice', () => {
          if (locked()) return;
          chosen = v;
          drawn.forEach((e, j) => e.setAttribute('aria-pressed', String(near[j] === v)));
          calm();
          ctx.sfx.tick();
        }, o => { card(st, o, w, ht, '#cdeafb'); word(st, 0, 14, v, 40, o); });
        sign.setAttribute('aria-pressed', String(v === chosen));
        return sign;
      });
    }
    for (let i = 0; i < full; i++) {
      const x = mid + (i % 5 - 2) * (tall ? 75 : 84), y = (tall ? 230 : 170) + Math.floor(i / 5) * (tall ? 94 : 72);
      bag(st, area, x, y, size, tall ? 76 : 66, fresh && i === full - 1 ? [mid, ty] : undefined);
    }
  };
  return {
    has: () => chosen !== null,
    draw: p => { page = p; area = scene(st, p, '#fdeccd', 186, 130); draw(); },
    check: () => {
      const v = chosen!, ok = v === count;
      words = ok ? `Yes! ${total} ÷ ${size} = ${count}` : 'Touch each bag and count again.';
      draw();
      return { answer: v, ok, picked: [drawn[near.indexOf(v)]] };
    },
    reset: () => { full = 0; chosen = null; words = 'Tap the tray to fill the bags.'; draw(); },
  };
}

export function grade2Challenge(el: HTMLElement, q: ShareGroupQuestion, ctx: ToyContext): ChallengeView<number | null> {
  const st = createStage();
  const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root));
  el.append(root);
  let hoho!: ReturnType<typeof guide>, page!: Page, busy = false, acting: Promise<void> | undefined;
  const env: Env = { st, ctx, q, calm: () => hoho.mood('calm'), locked: () => busy };
  const play = (q.kind === 'share' ? plates : bags)(env);
  fitted(st, p => { page = p; play.draw(p); hoho = guide(st, p); });

  const react = async (ok: boolean, picked: Element[]) => {
    busy = true;
    if (ok) { st.win(page.W / 2, page.H * 0.35, hoho); return; }
    hoho.mood('hmm');
    picked.forEach(e => st.play(e, [{ translate: '0 0' }, { translate: '-7px 0' }, { translate: '7px 0' }, { translate: '0 0' }], { duration: 320 }));
    await st.wait(900);
    busy = false;
  };
  return {
    // Check calls this: the scene then acts out what the child made.
    getAnswer: () => {
      if (!play.has()) return null;
      const { answer, ok, picked } = play.check();
      acting = react(ok, picked);
      return answer;
    },
    hasAnswer: play.has,
    // Mode main: the verdict waits until the scene has reacted.
    settle: () => acting,
    reset: () => { busy = false; acting = undefined; play.reset(); hoho.mood('calm'); },
    destroy: () => { st.destroy(); root.remove(); },
  };
}
