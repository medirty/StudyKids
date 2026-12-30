// Grade 3 Challenge in mode main. The pictures are the buttons, and every drawing is made again
// from what the child did, so turning the device keeps the picks and the answer.
import type { ChallengeView, ToyContext } from '../../../core/types';
import type { BigMultiplyQuestion } from '../../../packs/math/bigMultiply';
import { h } from '../../../ui/dom';
import { cut, word } from '../count20/scenes';
import { fitted } from '../measureIt/grade1';
import { createStage, type Stage2D } from '../measureIt/stage';
import { sad, type Hoho } from '../mirrorMove/page';
import { bakery, guide } from '../multiply/grade2';
import { paper, thing } from '../multiply/scenes';
import type { Page } from '../patterns/grade1';
import { crayon, fly, INK, shutBoxes, split, tray } from './scenes';

type Answer = ChallengeView<number | null>;
const shuffle = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);

interface Game {
  wall: string;
  ticket: string;
  /** Layer size for this shape of screen. */
  size(tall: boolean): [number, number];
  draw(area: SVGElement, tall: boolean): void;
  /** The child's number, or null while the pick is not finished. */
  value(): number | null;
  clear(): void;
  start: string;
  yes: string;
  no: string;
}

/** The page every question shares: the ticket, Hoho, and the boxes that open after a right answer. */
function challenge(el: HTMLElement, q: BigMultiplyQuestion, build: (st: Stage2D, changed: () => void) => Game): Answer {
  const { number: n, times: k, answer: want } = q;
  const st = createStage();
  const out = h('p', { class: 'text-center font-display font-bold text-lg', role: 'scene-say' });
  out.setAttribute('aria-live', 'polite');
  const say = (text: string) => { out.textContent = text; }; // Challenge never speaks on its own
  const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root), out);
  el.append(root);

  let open = false, fresh = false;
  let mood: 'calm' | 'happy' | 'hmm' = 'calm';
  let page!: Page, pip!: Hoho;
  let repaint = () => {};
  /** The child did something new: the boxes shut and Hoho calms down. */
  const changed = () => { open = false; mood = 'calm'; repaint(); };
  const game = build(st, changed);

  function paint() {
    const { tall } = page;
    st.svg.querySelectorAll(':scope > :not(defs)').forEach(e => e.remove());
    const [lw, lh] = open ? [384, 360] : game.size(tall);
    const layer = bakery(st, page, game.wall, lw, lh);
    paper(st, lw / 2, 24, lw - 8, 40, '#fffdf7', layer);
    word(st, lw / 2, 32, game.ticket, 22, layer);
    const area = st.el('g', {}, layer);
    if (!open) game.draw(area, tall);
    else for (let i = 0; i < k; i++) {
      const t = tray(st, lw / 2, 190 + (i - (k - 1) / 2) * 52, n, area);
      if (fresh) fly(st, t, 0, -80, 460, i * 90);
    }
    fresh = false;
    pip = guide(st, page);
    pip.mood(mood);
  }
  say(game.start);
  const fit = fitted(st, p => { page = p; paint(); });
  repaint = fit;

  return {
    // Check calls this: the scene then reacts to the number the child chose.
    getAnswer: () => {
      const v = game.value();
      if (v === null) return null;
      open = fresh = v === want;
      mood = open ? 'happy' : 'hmm';
      repaint();
      if (open) { st.win(page.W / 2, page.H * 0.35, pip); say(game.yes); }
      else { sad(st, pip); say(game.no); }
      return v;
    },
    hasAnswer: () => game.value() !== null,
    reset: () => { game.clear(); changed(); say(game.start); },
    destroy: () => { st.destroy(); root.remove(); },
  };
}

/** Plain multiplication: pick a tens number and a ones number (0 to 100). */
function flags(st: Stage2D, changed: () => void, q: BigMultiplyQuestion, ctx: ToyContext): Game {
  const { number: n, times: k, answer: want } = q;
  let tens: number | null = null, ones: number | null = null;
  const value = () => (tens === null || ones === null ? null : tens * 10 + ones);
  return {
    wall: '#e3f1da',
    ticket: `${n} × ${k} = ?`,
    size: tall => (tall ? [384, 384] : [420, 350]),
    draw(area, tall) {
      const cx = tall ? 192 : 210;
      paper(st, cx, 68, 230, 36, '#fffdf7', area);
      word(st, cx, 77, `${tens === null ? '?0' : tens * 10} + ${ones ?? '?'}`, 24, area);
      const rows = [['Tens', 11, (v: number) => v * 10, () => tens, (v: number) => { tens = v; }], ['Ones', 10, (v: number) => v, () => ones, (v: number) => { ones = v; }]] as const;
      rows.forEach(([name, count, show, get, set], r) => {
        // Portrait: six in a line, tens above ones. Landscape: two blocks of three side by side.
        const cols = tall ? 6 : 3, x0 = tall ? 37 : 35 + r * 226, y0 = tall ? 142 + r * 142 : 138;
        word(st, tall ? cx : x0 + 62, y0 - 36, name, 17, area);
        for (let v = 0; v < count; v++) {
          const on = get() === v;
          thing(st, x0 + (v % cols) * 62, y0 + Math.floor(v / cols) * 60, 60, 58, `${name}: ${show(v)}`, `${name.toLowerCase()}-pick`, () => { set(v); ctx.sfx.tick(); changed(); },
            o => { paper(st, 0, 0, 56, 52, on ? '#bbf7d0' : '#cdeafb', o, 12); word(st, 0, 8, show(v), 21, o); }, area).setAttribute('aria-pressed', String(on));
        }
      });
    },
    value,
    clear: () => { tens = ones = null; },
    start: `${k} boxes of ${n}. Tap the tens, then the ones.`,
    yes: `Yes! ${n} × ${k} = ${want}`,
    no: `Split ${n} into tens and ones. Multiply each by ${k}, then add.`,
  };
}

/** The tens part is given: slide the giant crayon to the ones part. */
function ruler(st: Stage2D, changed: () => void, q: BigMultiplyQuestion, ctx: ToyContext, slider: HTMLInputElement): Game {
  const { number: n, times: k } = q;
  const [t, o1] = split(n);
  let v = 0;
  slider.addEventListener('input', () => { v = Number(slider.value); ctx.sfx.tick(); changed(); });
  return {
    wall: '#cdeafb',
    ticket: `${n} × ${k}:   ${t} × ${k} = ${t * k}`,
    size: () => [400, 310],
    draw(area) {
      shutBoxes(st, n, k, 200, 90, area);
      paper(st, 200, 160, 230, 44, '#fffdf7', area);
      word(st, 200, 170, `${o1} × ${k} = ${v || '?'}`, 28, area);
      paper(st, 200, 260, 388, 74, '#ffd766', area);
      for (let i = 0; i <= 45; i++) {
        const x = 20 + i * 8;
        st.el('path', { d: `M${x} 223 v${i % 5 ? 9 : 16}`, stroke: INK, 'stroke-width': 1.5 }, area);
        if (i % 5 === 0) word(st, x, 268, i, 13, area);
      }
      crayon(st, 20 + v * 8, 208, '#e8413a', area, 40);
    },
    value: () => (v > 0 ? v : null),
    clear: () => { v = 0; slider.value = '0'; },
    start: `What is ${o1} times ${k}? Slide the crayon.`,
    yes: `Yes! ${t * k} + ${q.answer} = ${n * k}`,
    no: `Count only the ones: ${k} groups of ${o1}.`,
  };
}

/** A story sum: glue the two parts that make the total. */
function glue(st: Stage2D, changed: () => void, q: BigMultiplyQuestion, ctx: ToyContext): Game {
  const { number: n, times: k, answer: want } = q;
  const [t, o1] = split(n);
  const parts = [t * k, o1 * k];
  // Extra pieces never add up to the total with any other piece.
  const options = new Set(parts);
  for (const v of shuffle([o1 + k, t + k, t * k + 10, o1 * k + 2, (t / 10) * k, o1 * k + 10, 1, 3])) {
    if (options.size < 4 && !options.has(v) && ![...options].some(x => x + v === want)) options.add(v);
  }
  const order = shuffle([...options]);
  let picked: number[] = [];
  return {
    wall: '#fdeccd',
    ticket: `${k} groups of ${n}`,
    size: () => [384, 390],
    draw(area) {
      const cx = 192;
      shutBoxes(st, n, k, cx, 90, area);
      paper(st, cx, 170, 300, 56, '#fffdf7', area);
      word(st, cx, 180, `${picked[0] ?? '?'} + ${picked[1] ?? '?'}`, 30, area);
      order.forEach((v, i) => {
        const on = picked.includes(v);
        thing(st, 117 + (i % 2) * 150, 254 + Math.floor(i / 2) * 88, 128, 76, String(v), 'choice', () => {
          picked = on ? picked.filter(x => x !== v) : [...picked, v].slice(-2);
          ctx.sfx.tick();
          changed();
        }, o => {
          const c = cut(st, o, 'mi-bob');
          st.el('path', { d: 'M-56 -24 H-10 C-16 -38 16 -38 10 -24 H56 V24 H-56Z', fill: on ? '#bbf7d0' : '#cdeafb', stroke: INK, 'stroke-width': 2.5 }, c);
          word(st, 0, 11, v, 28, c);
        }, area).setAttribute('aria-pressed', String(on));
      });
    },
    value: () => (picked.length === 2 ? picked[0] + picked[1] : null),
    clear: () => { picked = []; },
    start: 'Which two parts make the total?',
    yes: `Yes! ${parts[0]} + ${parts[1]} = ${want}`,
    no: `One piece is ${t} × ${k}. The other is ${o1} × ${k}.`,
  };
}

export function grade3Challenge(el: HTMLElement, q: BigMultiplyQuestion, ctx: ToyContext): Answer {
  if (q.kind !== 'split') return challenge(el, q, (st, changed) => (q.kind === 'calc' ? flags : glue)(st, changed, q, ctx));
  const slider = h('input', { class: 'w-full h-12 accent-emerald-700', role: 'ruler' }) as HTMLInputElement;
  slider.type = 'range';
  slider.min = '0';
  slider.max = '45';
  slider.value = '0';
  slider.setAttribute('aria-label', `${q.number % 10} times ${q.times}`);
  const view = challenge(el, q, (st, changed) => ruler(st, changed, q, ctx, slider));
  el.querySelector('.mi-page')!.after(slider);
  return view;
}
