// Tick-Tock Time pop-up book pieces (approved mockup phase2-clock-popup.html): the shared clock and paper.
// Grades 1-3 play in mode main (grade1.ts, grade2.ts, grade3.ts and their challenges).
import type { ToyContext } from '../../../core/types';
import { L } from '../measureIt/art';
import { tap } from '../measureIt/rest';
import type { Stage2D } from '../measureIt/stage';
import { at, dragOn, slider } from '../count20/scenes';
import type { Hoho } from '../mirrorMove/page';

export const INK = '#3a2a24', WHITE = '#fffdf7', HOUR = '#e8413a', LONG = '#2f7fd6';
export const GOLD = '#ffcf3f';

const reduced = () => !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const norm = (t: number) => ((t % 720) + 720) % 720;

// ---------- the page ----------
export function page(st: Stage2D, sky: string): { pip: Hoho; sky: SVGElement } {
  st.svg.setAttribute('viewBox', '0 0 400 400');
  const back = st.el('rect', { width: 400, height: 400, fill: sky });
  st.piece(`<path d="M-10 64 Q40 28 90 64 T190 64 T290 64 T410 64 V-10 H-10Z" fill="#f0a08a" ${L}/>`, 80);
  st.piece(`<path d="M-10 374 H410 V410 H-10Z" fill="#c98a4b" ${L}/>`, 0);
  st.el('rect', { width: 400, height: 400, fill: '#fffaf0', opacity: 0.45 });
  return { pip: st.hohoAt(34, 396, 0.4), sky: back };
}
const cut = (st: Stage2D, parent: Element = st.svg) => st.paper(st.el('g', {}, parent));
/** A paper card, centred on x,y. */
export function paper(st: Stage2D, x: number, y: number, w: number, ht: number, fill = WHITE, parent: Element = st.svg, rx = 12) {
  const o = cut(st, parent);
  st.el('rect', { x: x - w / 2, y: y - ht / 2, width: w, height: ht, rx, fill, stroke: INK, 'stroke-width': 2.5 }, o);
  return o;
}
export function word(st: Stage2D, x: number, y: number, t: string | number, size = 17, parent: Element = st.svg, fill = INK) {
  const e = st.el('text', { x, y, 'font-size': size, fill }, parent, t);
  e.style.pointerEvents = 'none';
  return e;
}
/** The label across the top of the page. */
export function note(st: Stage2D, text: string, size = 22) {
  paper(st, 200, 62, 384, 40);
  return word(st, 200, 68, text, size);
}
export const popUp = (st: Stage2D, e: Element) => {
  e.classList.add('mi-pop');
  st.play(e, [{ scale: '1 0' }, { scale: '1 1' }], { duration: 620, easing: 'cubic-bezier(.3,1.7,.5,1)', fill: 'backwards' });
};
export const shake = (st: Stage2D, e: Element) => st.play(e, [{ translate: '0 0' }, { translate: '-7px 0' }, { translate: '7px 0' }, { translate: '0 0' }], { duration: 300, iterations: 2 });
/** A picture that is a button. */
export function thing(st: Stage2D, x: number, y: number, w: number, ht: number, label: string, fn: () => void, draw: (parent: Element) => void, parent: Element = st.svg) {
  const o = st.g(x, y, parent);
  o.classList.add('sh-pick');
  st.el('rect', { class: 'mi-ring', x: -w / 2 - 4, y: -ht / 2 - 4, width: w + 8, height: ht + 8, rx: 16 }, o);
  draw(o);
  st.el('rect', { x: -w / 2, y: -ht / 2, width: w, height: ht, fill: 'transparent' }, o);
  return tap(o, label, fn);
}

// ---------- the paper clock: red short hand, blue long hand ----------
export const pt = (a: number, r: number): [number, number] => [+(r * Math.sin(a * Math.PI / 180)).toFixed(1), +(-r * Math.cos(a * Math.PI / 180)).toFixed(1)];
export function sector(from: number, to: number, r: number) {
  if (to - from <= 0) return '';
  const end = Math.min(to, from + 359);
  return `M0 0L${pt(from, r)}A${r} ${r} 0 ${end - from > 180 ? 1 : 0} 1 ${pt(end, r)}Z`;
}
export function clock(st: Stage2D, x: number, y: number, r: number, parent: Element = st.svg) {
  const o = st.g(x, y, parent), c = cut(st, o);
  o.dataset.role = 'clock-face';
  st.el('circle', { r, fill: GOLD, stroke: INK, 'stroke-width': 2.5 }, c);
  st.el('circle', { r: r * 0.88, fill: WHITE, stroke: INK, 'stroke-width': 1.5 }, c);
  const under = st.el('g', {}, c);
  for (let i = 1; i <= 12; i++) { const [a, b] = pt(i * 30, r * 0.7); word(st, a, b + r * 0.06, i, r * 0.17, c); }
  for (let i = 0; i < 60; i++) {
    const a = pt(i * 6, r * 0.86), b = pt(i * 6, r * (i % 5 ? 0.83 : 0.8));
    st.el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: INK, 'stroke-width': i % 5 ? 1 : 2.5 }, c);
  }
  const hand = (len: number, w: number, col: string) => {
    const e = st.el('g', {}, c);
    st.el('line', { y1: r * 0.1, y2: -len, stroke: INK, 'stroke-width': w + 3, 'stroke-linecap': 'round' }, e);
    st.el('line', { y1: r * 0.1, y2: -len, stroke: col, 'stroke-width': w, 'stroke-linecap': 'round' }, e);
    e.style.pointerEvents = 'none';
    return e;
  };
  const short = hand(r * 0.45, r * 0.09, HOUR), long = hand(r * 0.72, r * 0.06, LONG);
  st.el('circle', { r: r * 0.07, fill: GOLD, stroke: INK, 'stroke-width': 2 }, c);
  let t = 0, anim = 0;
  const draw = (v: number) => {
    short.setAttribute('transform', `rotate(${norm(v) * 0.5})`);
    long.setAttribute('transform', `rotate(${(norm(v) % 60) * 6})`);
    o.dataset.minutes = String(Math.round(norm(v)));
  };
  draw(0);
  return {
    o, face: c, under, short, long,
    get: () => t,
    set(v: number) { anim++; t = norm(v); draw(t); },
    /** Sweeps clockwise (or the short way round) and reports every frame. */
    to(v: number, ms = 900, step?: (now: number) => void, nearest = false): Promise<void> {
      const id = ++anim, from = t;
      let d = norm(v) - from;
      if (d < 0) d += 720;
      if (nearest && d > 360) d -= 720;
      t = norm(v);
      return new Promise<void>(done => {
        if (reduced()) { draw(t); step?.(t); return done(); }
        let t0: number | undefined;
        const frame = (now: number) => {
          if (id !== anim || !st.alive() || !o.isConnected) return done();
          t0 ??= now;
          const p = Math.min(1, (now - t0) / ms), at = from + d * (1 - (1 - p) ** 3);
          draw(at);
          step?.(at);
          if (p < 1) requestAnimationFrame(frame); else done();
        };
        requestAnimationFrame(frame);
      });
    },
  };
}
type Clock = ReturnType<typeof clock>;

/** Drag the long hand (or the short one when the finger is near the middle); arrow keys move the long hand. */
export function dragHands(st: Stage2D, c: Clock, x: number, y: number, r: number, snap: number, ctx: ToyContext, onMove?: (v: number) => void, onEnd?: (v: number) => void) {
  let which: 'short' | 'long' = 'long', dragged = false;
  const put = (v: number) => {
    if (v === c.get()) return;
    c.set(v);
    ctx.sfx.tick(v % 60 === 0);
    onMove?.(v);
  };
  dragOn(st, p => {
    if (Math.hypot(p.x - x, p.y - y) > r + 14) return false;
    const a = (Math.atan2(p.x - x, y - p.y) * 180 / Math.PI + 360) % 360;
    const near = (deg: number) => Math.abs(((a - deg + 540) % 360) - 180);
    which = Math.hypot(p.x - x, p.y - y) < r * 0.5 && near(c.get() * 0.5) < near((c.get() % 60) * 6) ? 'short' : 'long';
    return true;
  }, p => {
    dragged = true;
    let a = Math.atan2(p.x - x, y - p.y) * 180 / Math.PI;
    if (a < 0) a += 360;
    if (which === 'short') return put(norm(Math.round(a * 2 / snap) * snap));
    const old = c.get(), m = (Math.round(a / 6 / snap) * snap) % 60, was = old % 60;
    let hour = Math.floor(old / 60);
    if (m - was < -30) hour++; else if (m - was > 30) hour--;
    put(norm(hour * 60 + m));
  });
  st.svg.addEventListener('pointerup', ev => {
    if (!dragged || !at(st, ev)) return;
    dragged = false;
    onEnd?.(c.get());
  });
  slider(c.face, 'Clock hands', d => { put(norm(c.get() + d * snap)); onEnd?.(c.get()); });
}

/** Little paper pictures of a day. */
const DAY = {
  wake: `<path d="M-24 14 A24 24 0 0 1 24 14Z" fill="#ffcf3f" ${L}/><path d="M0 -18V-28M-22 -8L-30 -16M22 -8L30 -16" fill="none" ${L}/><path d="M-30 14H30" fill="none" ${L}/>`,
  lunch: `<path d="M-26 -2H26Q22 24 0 24T-26 -2Z" fill="#4fb3ea" ${L}/><path d="M-20 -2Q-14 -22 0 -16Q14 -24 20 -2Z" fill="#f4c979" ${L}/>`,
  play: `<circle r="23" fill="#e8413a" ${L}/><path d="M-22 -6Q0 8 22 -6M-8 -21Q4 0 -4 22" fill="none" stroke="#fffdf7" stroke-width="4"/>`,
  bed: `<path d="M10 -24A26 26 0 1 0 24 12A20 20 0 0 1 10 -24Z" fill="#ffd766" ${L}/><path d="M18 -18l3 7 7 2 -7 3 -3 7 -2 -7 -7 -3 7 -2Z" fill="#fffdf7" ${L}/>`,
};
export type DayKey = keyof typeof DAY;
export const SKY: Record<DayKey, string> = { wake: '#ffe0c2', lunch: '#cdeafb', play: '#e3f1da', bed: '#b9b4e8' };
export function dayCut(st: Stage2D, k: DayKey, parent: Element, size: number) {
  const c = cut(st, parent);
  c.innerHTML = `<g transform="scale(${size})">${DAY[k]}</g>`;
  return c;
}
