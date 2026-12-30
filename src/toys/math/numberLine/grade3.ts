// Grade 3 in mode main: the rocket trip. Space takes the shape of the screen, the clouds and the rocket
// are the buttons, and every drawing is made again from what the child did, so turning the device keeps it.
import type { ToyContext, View } from '../../../core/types';
import { h } from '../../../ui/dom';
import { L } from '../measureIt/art';
import { fitted, type Page } from '../measureIt/grade1';
import { createStage, type Piece, type Stage2D } from '../measureIt/stage';
import { box, boxTap, cut, word } from '../count20/scenes';
import { JUMPS, fmtJump, spokenNum } from './scale';

const INK = '#3a2a24';
type Say = (text: string) => void;

const between = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
export const squash = (st: Stage2D, e: Element) => st.play(e, [{ scale: '1.25 .7' }, { scale: '1' }], { duration: 260 });
export const sign = (v: number) => (v > 0 ? '+' : '−');

/** Where space lies: page size and the height of the number line. */
export interface Sky { W: number; H: number; line: number }
/** The fixed 400x300 page of "Show me". */
export const SMALL: Sky = { W: 400, H: 300, line: 172 };

/** The planet, rocket and line sit above the clouds. */
export function skyFor({ W, H, tall }: Page): Sky {
  const line = tall ? Math.min(H - 196, Math.round((H - 134) * 0.62)) : Math.min(H - 140, Math.round((H - 66) * 0.6));
  return { W, H, line: Math.max(140, line) };
}

export const hohoIn = (st: Stage2D, p: Page) => st.hohoAt(p.tall ? 42 : 50, p.H - 6, p.tall ? 0.48 : 0.5);

export function space(st: Stage2D, { W, H, line }: Sky, from: number, to: number) {
  st.el('rect', { x: -900, y: -900, width: W + 1800, height: H + 1800, fill: '#2f3566' });
  for (let i = 0; i < 34; i++) {
    const s = st.el('circle', { cx: (i * 97) % (W - 3), cy: ((i * 53) % (line + 24)) + 6, r: i % 5 ? 1.6 : 3, fill: '#fff3c4' });
    if (!(i % 5)) st.loop(s, [{ opacity: 0.3 }, { opacity: 1 }], 900 + i * 30);
  }
  const lo = Math.min(from, to), hi = Math.max(from, to), pad = (hi - lo) * 0.25;
  const X = (n: number) => 50 + (W - 100) * Math.max(0, Math.min(1, (n - lo + pad) / (hi - lo + 2 * pad)));
  st.el('path', { d: `M24 ${line} H${W - 24}`, stroke: '#fffdf7', 'stroke-width': 4, 'stroke-linecap': 'round' });
  for (const n of [from, to]) {
    st.el('path', { d: `M${X(n)} ${line - 8} v16`, stroke: '#fffdf7', 'stroke-width': 4 });
    word(st, X(n), line + 27, n, 20, st.svg, '#fffdf7');
  }
  st.piece(`<g transform="translate(${X(to)} ${line - 108})"><circle r="26" fill="#f58b84" ${L}/><ellipse rx="42" ry="9" fill="none" stroke="#ffd766" stroke-width="6" transform="rotate(-16)"/><circle cx="-8" cy="-5" r="3.5" fill="${INK}"/><circle cx="8" cy="-5" r="3.5" fill="${INK}"/><path d="M-5 5 q5 5 10 0" fill="none" ${L}/></g>`, 200);
  const rocket = st.g(X(from), line - 42), k = cut(st, rocket);
  k.innerHTML = `<path d="M-9 20 Q0 44 9 20Z" fill="#ffcf3f" ${L}/><path d="M-14 6 L-26 24 L-12 20Z M14 6 L26 24 L12 20Z" fill="#d8423a" ${L}/><path d="M0 -34 C16 -18 16 4 13 20 H-13 C-16 4 -16 -18 0 -34Z" fill="#fffdf7" ${L}/><circle cy="-8" r="7" fill="#4fb3ea" ${L}/>`;
  rocket.dataset.role = 'rocket';
  rocket.style.pointerEvents = 'none';
  const tagged = st.g(X(from), line - 90);
  box(st, -30, -18, 60, 34, '#fffdf7', tagged, 9);
  const num = word(st, 0, 7, from, 20, tagged, '#d8423a');
  num.dataset.role = 'rocket-number';
  const trail = word(st, W / 2, line + 50, '', 19, st.svg, '#fff3c4');
  trail.dataset.role = 'trail';
  return {
    rocket, body: k as SVGElement, trail,
    place(n: number, label: string | number = n, landed = false, ms = 420) {
      const x = X(n);
      void st.go(rocket, x, line - (landed ? 88 : 42), { ms });
      void st.go(tagged, x, line - (landed ? 40 : 90), { ms });
      num.textContent = String(label);
      if (ms) st.play(k, [{ rotate: '0deg' }, { rotate: `${n < from ? -14 : 14}deg` }, { rotate: '0deg' }], { duration: ms });
    },
  };
}

/** Five jump clouds: blue goes on, orange goes back. Upright: two rows beside Hoho. */
export function clouds(st: Stage2D, p: Page, fn: (v: number, cloud: Element) => void): Piece[] {
  return JUMPS.map((v, i) => {
    const x = p.tall ? (i < 3 ? 134 + i * 100 : 184 + (i - 3) * 100) : 100 + (p.W - 108) / 5 * (i + 0.5);
    const y = p.tall ? p.H - (i < 3 ? 104 : 38) : p.H - 38;
    const o = st.g(x, y), k = cut(st, o);
    st.el('path', { d: 'M-28 10 C-38 -6 -20 -20 -10 -14 C-6 -28 18 -26 18 -12 C36 -18 40 8 24 12Z', fill: v > 0 ? '#c9ecf7' : '#ffd9a8', stroke: INK, 'stroke-width': 2.5, transform: 'scale(1.15)' }, k);
    word(st, 0, 6, fmtJump(v), 20, o);
    o.dataset.role = 'jump';
    o.dataset.jump = String(v);
    return boxTap(st, o, 72, 60, `Jump ${fmtJump(v)}`, () => fn(v, k));
  });
}

// ---------- Explore ----------
/** Tap a cloud, the rocket jumps and the sum is shown. */
function rocketTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  const first = between(120, 880), to = first + between(12, 48);
  let n = first, told = '';
  fitted(st, p => {
    const s = space(st, skyFor(p), first, to);
    s.place(n, n, false, 0);
    s.trail.textContent = told;
    clouds(st, p, (v, cloud) => {
      const before = n;
      n += v;
      s.place(n);
      ctx.sfx.tick();
      squash(st, cloud);
      told = `${before} ${sign(v)} ${Math.abs(v)} = ${n}`;
      s.trail.textContent = told;
      say(spokenNum(n));
    });
    hohoIn(st, p);
  });
  say('Tap a cloud. Watch the number change!');
}

export function grade3Explore(el: HTMLElement, ctx: ToyContext): View {
  const out = h('p', { class: 'text-center font-display font-bold text-lg', role: 'scene-say' });
  out.setAttribute('aria-live', 'polite');
  const st = createStage();
  const say: Say = text => {
    if (!st.alive()) return;
    out.textContent = text;
    if (ctx.autoRead) void ctx.speech.speak(text).catch(() => {});
  };
  const root = h('div', { class: 'mi-root w-full min-w-0 max-w-[640px] mx-auto' },
    h('div', { class: 'mi-explore flex flex-col gap-2 w-full min-w-0' }, h('div', { class: 'mi-page' }, st.root), out));
  el.append(root);
  rocketTopic(st, ctx, say);
  return { destroy: () => { st.destroy(); root.remove(); } };
}
