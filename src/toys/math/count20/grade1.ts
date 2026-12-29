// Grade 1 in mode main (approved mockup phase2-mode-main-count20.html): every scene is laid out to
// the shape of the screen and the pictures in it are the buttons. Every drawing is made again from
// what the child did, so turning the device keeps it.
import type { ToyContext } from '../../../core/types';
import type { Count20Question } from '../../../packs/math/count20';
import { button, h } from '../../../ui/dom';
import { fitted, group, guide, park } from '../measureIt/grade1';
import { createStage, type Piece, type Stage2D } from '../measureIt/stage';
import { apple, box, boxTap, counter, word, type Game } from './scenes';
import { numberWords } from './shared';

const INK = '#3a2a24';
const FLASH_MS = 1500;
const still = () => !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

type Page = Parameters<Parameters<typeof fitted>[1]>[0];
type Say = (text: string, spoken?: string) => void;

/** Draws a picture `lw` x `lh` as large as the page allows. Returns where it went, for dragging. */
export function place(st: Stage2D, p: Page, lw: number, lh: number, build: () => void) {
  const { W, H, tall } = p;
  const x0 = tall ? 6 : 100, y0 = 6, y1 = tall ? H - 70 : H - 6;
  const s = Math.min((W - 2 * x0) / lw, (y1 - y0) / lh);
  const ox = (W - lw * s) / 2, oy = y0 + (y1 - y0 - lh * s) / 2;
  group(st, `translate(${ox} ${oy}) scale(${s})`, build);
  return { s, ox, oy };
}

/** Two ten-frames, 300 wide, from y = top. `fresh` is the apple that just dropped in. */
function frames(st: Stage2D, on: Set<number>, top: number, fresh: number | undefined, toggle?: (i: number) => void) {
  box(st, 6, top, 288, 100, '#f7e3b0');
  box(st, 6, top + 106, 288, 100, '#f7e3b0');
  for (let i = 0; i < 20; i++) {
    const o = st.g(38 + (i % 5) * 56, top + 26 + Math.floor(i / 5) * 46 + (i > 9 ? 14 : 0));
    st.el('rect', { x: -25, y: -21, width: 50, height: 43, rx: 10, fill: '#fffdf7', stroke: INK, 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }, o);
    if (on.has(i)) apple(st, 0, 2, 17, o, i === fresh ? 0 : undefined);
    const label = `${on.has(i) ? 'Apple' : 'Empty spot'} ${i + 1}`;
    o.dataset.role = 'cell';
    o.setAttribute('aria-label', label);
    o.setAttribute('aria-pressed', String(on.has(i)));
    if (toggle) boxTap(st, o, 52, 44, label, () => toggle(i));
  }
}

/** A box with a lid: `n` apples to see, or (null) the closed lid with eyes. */
function lookBox(st: Stage2D, x: number, y: number, n: number | null) {
  const o = st.g(x, y);
  o.dataset.role = 'look-box';
  o.dataset.hidden = String(n === null);
  box(st, -135, -70, 270, 140, '#fffdf7', o);
  if (n !== null) { for (let i = 0; i < n; i++) apple(st, (i % 5 - 2) * 48, Math.floor(i / 5) * 52 - 26, 19, o); return o; }
  st.el('rect', { x: -139, y: -74, width: 278, height: 148, rx: 14, fill: '#c98a4b', stroke: INK, 'stroke-width': 2.5 }, o);
  st.el('path', { d: 'M-139 -24 H139 M-139 26 H139', fill: 'none', stroke: '#9a6038', 'stroke-width': 3 }, o);
  for (const ex of [-22, 22]) {
    st.el('ellipse', { cx: ex, cy: 0, rx: 11, ry: 15, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, o);
    st.el('circle', { cx: ex, cy: 3, r: 6, fill: INK }, o);
  }
  return o;
}

// ---------- Explore ----------
function countTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  const on = new Set<number>();
  let fresh: number | undefined;
  const repaint = fitted(st, p => {
    park(st, p);
    guide(st, p);
    place(st, p, 300, 268, () => {
      counter(st, 120, 26).set(on.size);
      frames(st, on, 56, fresh, i => {
        if (!on.delete(i)) on.add(i);
        fresh = on.has(i) ? i : undefined;
        ctx.sfx.tick();
        say(`${on.size}: ${numberWords(on.size)}.`, `${numberWords(on.size)}.`);
        repaint();
      });
      const basket = st.g(252, 28), b = st.paper(st.el('g', { class: 'mi-bob' }, basket));
      st.el('path', { d: 'M-22 -6 H22 L15 20 H-15Z M-14 -6 Q0 -32 14 -6', fill: '#c98a4b', stroke: INK, 'stroke-width': 2.5 }, b);
      boxTap(st, basket, 62, 54, 'Put all the apples back', () => { on.clear(); fresh = undefined; say('All back in the basket. Zero.'); repaint(); });
    });
    fresh = undefined;
  });
  say('Tap a spot to put an apple in. Count them.');
}

const LOOK = [3, 5, 7, 4, 8, 6, 9, 2, 10];
let lookTurn = 0;
function peekTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  let n: number | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const repaint = fitted(st, p => {
    park(st, p);
    guide(st, p);
    place(st, p, 286, 156, () => {
      lookBox(st, 143, 78, n);
      boxTap(st, st.g(143, 78), 278, 148, 'Quick look', () => {
        if (n !== null) return;
        const now = LOOK[lookTurn++ % LOOK.length];
        n = now;
        ctx.sfx.tick();
        say('Look!');
        repaint();
        timer = setTimeout(() => {
          if (!st.alive()) return;
          n = null;
          repaint();
          say(now > 5 ? `There were ${now}. A row of 5 and ${now - 5} more.` : `There were ${now}. One look!`);
        }, still() ? 2500 : FLASH_MS);
      });
    });
  });
  say('Tap the box. How many apples can you see?');
  return () => clearTimeout(timer);
}

function handTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  let n = 0, fresh = false;
  const repaint = fitted(st, p => {
    park(st, p);
    guide(st, p);
    place(st, p, 180, 284, () => {
      const jar = box(st, 12, 30, 156, 192, '#d8f1fb', st.svg, 30);
      jar.dataset.role = 'jar';
      jar.dataset.count = String(n);
      box(st, 32, 16, 116, 18, '#d8423a', st.svg, 6);
      const fill = st.el('g');
      for (let i = 0; i < n; i++) apple(st, 90 + (i % 5 - 2) * 27 + (Math.floor(i / 5) % 2 ? 6 : -6), 200 - Math.floor(i / 5) * 40, 15, fill, fresh && i >= n - 5 ? (i % 5) * 60 : undefined);
      st.el('path', { d: 'M28 46 Q22 110 28 180', fill: 'none', stroke: '#fff', 'stroke-width': 6, 'stroke-linecap': 'round', opacity: 0.8 });
      counter(st, 90, 256).set(n);
      boxTap(st, st.g(90, 126), 156, 190, 'Drop a handful of five apples in', () => {
        if (n >= 20) return say('The jar is full.');
        n += 5;
        fresh = true;
        ctx.sfx.tick();
        say(`About ${n}. ${n / 5} handful${n === 5 ? '' : 's'} of five.`);
        repaint();
      });
      boxTap(st, st.g(90, 24), 130, 34, 'Empty the jar', () => { n = 0; say('Empty again.'); repaint(); });
    });
    fresh = false;
  });
  say('Tap the jar. Each handful is five.');
}

const TOPICS = [['🍎 Count', countTopic], ['👀 Quick look', peekTopic], ['✋ Handfuls', handTopic]] as const;

export function grade1Explore(ctx: ToyContext, speak: (text: string) => void): { el: HTMLElement; destroy(): void } {
  return playExplore(TOPICS, ctx, speak);
}

export type PlayTopic = readonly [string, (st: Stage2D, ctx: ToyContext, say: Say) => void | (() => void)];

/** The mode main Explore page: tabs, one scene, one spoken line. */
export function playExplore(topics: readonly PlayTopic[], ctx: ToyContext, speak: (text: string) => void): { el: HTMLElement; destroy(): void } {
  const out = h('p', { class: 'text-center font-display font-bold text-lg', role: 'scene-say' });
  out.setAttribute('aria-live', 'polite');
  const holder = h('div', { class: 'mi-page' });
  let st: Stage2D | undefined, stop: void | (() => void);
  const tabs = topics.map(([name], i) => button(name, () => show(i), 'bg-white border-2 border-slate-300 text-slate-700 text-lg min-h-14 !px-2', 'scene-topic'));
  const close = () => { stop?.(); st?.destroy(); };
  function show(topic: number) {
    close();
    const page = st = createStage();
    let ready = false; // the first line is shown, not spoken
    const say: Say = (text, spoken = text) => { if (!page.alive()) return; out.textContent = text; if (ready) speak(spoken); };
    holder.replaceChildren(page.root);
    stop = topics[topic][1](page, ctx, say);
    ready = true;
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === topic)));
  }
  const el = h('div', { class: 'mi-explore flex flex-col gap-2 w-full min-w-0' }, h('div', { class: 'mi-tabs grid grid-cols-3 gap-2' }, ...tabs), holder, out, h('div', { class: 'mi-tools' }));
  show(0);
  return { el, destroy: close };
}

// ---------- Challenge ----------
export interface PlayGame extends Game {
  /** Draws the scene and keeps it fitted to the screen; call once the scene is on the page. */
  start(): void;
  /** Check calls this: Hoho shows how it went. */
  react(ok: boolean): void;
}

/** What the games share: the background, Hoho and their mood, and the redraw. */
export function scene(st: Stage2D, draw: (p: Page) => void, back: (st: Stage2D, p: Page) => void = park) {
  let mood: 'calm' | 'happy' | 'hmm' = 'calm';
  let repaint = () => {};
  let hoho: ReturnType<typeof guide>;
  let mid: [number, number] = [200, 100];
  return {
    start() {
      repaint = fitted(st, p => {
        back(st, p);
        hoho = guide(st, p);
        hoho.mood(mood);
        mid = [p.W / 2, p.H * 0.35];
        draw(p);
      });
    },
    repaint: () => repaint(),
    /** The child did something new: Hoho calms down. */
    touched() { mood = 'calm'; repaint(); },
    /** The same without drawing again (dragging): only Hoho's face changes. */
    calm() { if (mood !== 'calm') { mood = 'calm'; hoho.mood('calm'); } },
    react(ok: boolean) {
      mood = ok ? 'happy' : 'hmm';
      repaint();
      if (ok) st.win(mid[0], mid[1], hoho);
    },
  };
}

/** Pick apples off the tree into the basket (wide screens: the basket stands beside the tree). */
function treeGame(st: Stage2D, ctx: ToyContext): PlayGame {
  const picked: number[] = [];
  let fresh: number | undefined;
  const pick = (i: number) => {
    if (picked.includes(i)) return;
    picked.push(i);
    fresh = i;
    ctx.sfx.tick();
    s.touched();
  };
  const s = scene(st, p => {
    const wide = !p.tall;
    place(st, p, wide ? 540 : 300, wide ? 210 : 300, () => {
      for (const [cx, cy, r] of [[62, 80, 62], [150, 64, 70], [238, 80, 62], [100, 130, 54], [200, 130, 54]]) st.paper(st.el('circle', { cx, cy, r, fill: '#8fce6a' }));
      const bx = wide ? 420 : 150, by = wide ? 160 : 248;
      box(st, -114, -30, 228, 66, '#c98a4b', st.g(bx, by));
      counter(st, bx, wide ? 66 : 196).set(picked.length);
      boxTap(st, st.g(bx, by + 3), 228, 66, 'Put one apple back', () => {
        if (!picked.length) return;
        picked.pop();
        fresh = undefined;
        ctx.sfx.tick();
        s.touched();
      });
      for (let i = 0; i < 20; i++) {
        const home: [number, number] = [38 + (i % 5) * 56, 30 + Math.floor(i / 5) * 40];
        const k = picked.indexOf(i);
        const [x, y] = k < 0 ? home : [bx - 95 + (k % 10) * 21, by - 8 + Math.floor(k / 10) * 24];
        const o = st.g(x, y);
        apple(st, 0, 0, k < 0 ? 15 : 11, o);
        if (k < 0) boxTap(st, o, 52, 38, 'Pick an apple', () => pick(i));
        else {
          o.style.pointerEvents = 'none';
          if (i === fresh) { st.place(o, ...home); void st.go(o as Piece, x, y, { ms: 420 }); }
        }
      }
    });
    fresh = undefined;
  });
  const fill = (n: number) => Array.from({ length: n }, (_, i) => () => { pick(i); return i + 1; });
  return { start: s.start, react: s.react, answer: () => picked.length, choose: n => fill(n).forEach(f => f()), steps: fill };
}

/** Look in the box, then make the same. `show` is true for "Show me": nothing hides or waits. */
function copyGame(st: Stage2D, q: Count20Question & { kind: 'flash' }, ctx: ToyContext, show: boolean): PlayGame {
  const on = new Set<number>();
  let peek = !show, fresh: number | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const s = scene(st, p => {
    if (peek) place(st, p, 286, 156, () => { lookBox(st, 143, 78, q.target); });
    else place(st, p, 300, 268, () => {
      counter(st, 150, 26).set(on.size);
      frames(st, on, 56, fresh, show ? undefined : i => {
        if (!on.delete(i)) on.add(i);
        fresh = on.has(i) ? i : undefined;
        ctx.sfx.tick();
        s.touched();
      });
    });
    fresh = undefined;
  });
  return {
    start() {
      s.start();
      if (peek) timer = setTimeout(() => { if (!st.alive()) return; peek = false; s.repaint(); }, still() ? 2500 : FLASH_MS);
    },
    react: s.react,
    answer: () => on.size || null,
    choose: n => { on.clear(); for (let i = 0; i < n; i++) on.add(i); s.repaint(); },
    stop: () => clearTimeout(timer),
  };
}

/** Which small jar looks like the big one? */
function sampleGame(st: Stage2D, q: Count20Question & { kind: 'estimate' }, ctx: ToyContext): PlayGame {
  let pick: number | null = null;
  const miniJar = (x: number, y: number, n: number, k: number) => {
    const o = st.g(x, y), g = st.el('g', { transform: `scale(${k})` }, o);
    box(st, -38, -40, 76, 88, '#d8f1fb', g, 16);
    box(st, -28, -48, 56, 9, '#d8423a', g, 4);
    for (let i = 0; i < n; i++) apple(st, (i % 5 - 2) * 13.5, 38 - Math.floor(i / 5) * 17, 7.5, g);
    return o;
  };
  const choose = (v: number) => { pick = v; s.touched(); };
  const s = scene(st, p => {
    const wide = !p.tall;
    place(st, p, wide ? 500 : 330, wide ? 190 : 320, () => {
      const big = wide ? miniJar(72, 100, q.target, 1.7) : miniJar(165, 82, q.target, 1.6);
      big.dataset.role = 'jar';
      big.dataset.count = String(q.target);
      q.options.forEach((v, i) => {
        const x = wide ? 215 + i * 115 : 55 + i * 110, y = wide ? 100 : 222;
        const o = miniJar(x, y, v, 1);
        o.dataset.role = 'game-pick';
        word(st, 0, 74, `about ${v}`, 18, o);
        boxTap(st, o, 96, 108, `About ${v}`, () => { ctx.sfx.tick(); choose(v); });
        o.setAttribute('aria-pressed', String(pick === v));
      });
    });
  });
  return { start: s.start, react: s.react, answer: () => pick, choose };
}

/** Grade 1 questions are only of these three kinds (see the pack). */
export function grade1Game(st: Stage2D, q: Count20Question, ctx: ToyContext, show: boolean): PlayGame {
  if (q.kind === 'flash') return copyGame(st, q, ctx, show);
  if (q.kind === 'estimate') return sampleGame(st, q, ctx);
  return treeGame(st, ctx);
}
