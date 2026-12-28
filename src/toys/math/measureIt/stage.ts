// The pop-up book page the Measure It scenes are drawn on: SVG helpers, movement and scenery.
import { h } from '../../../ui/dom';
import { L, ball, flower, friend, mushroom, pine, tufts, ART } from './art';

type Attrs = Record<string, string | number>;
export type Piece = SVGElement & { _p: number[] };
export interface GoOpts { r?: number; s?: number; ms?: number; ease?: string; delay?: number }

const reduced = () => !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
let pages = 0;

/** A rectangle far bigger than the page, so the background reaches the edge of the screen. */
export const BLEED = { x: -700, y: -900, width: 1900, height: 2100 };
const waves = (from: number, y: number) => Array.from({ length: 4 }, (_, i) => `Q${from + i * 170 + 85} ${y - (i % 2 ? 26 : -10)} ${from + i * 170 + 170} ${y}`).join(' ');

export function createStage() {
  const cutId = `mi-cut-${++pages}`;
  const calm = reduced() || typeof Element.prototype.animate !== 'function';
  const NS = 'http://www.w3.org/2000/svg';
  const s = document.createElementNS(NS, 'svg') as SVGSVGElement;
  s.setAttribute('viewBox', '0 0 400 300');
  s.setAttribute('class', 'mi-scene');
  s.setAttribute('role', 'img');
  s.setAttribute('aria-label', 'Animated scene');
  let gone = false;

  function el<T extends SVGElement = SVGElement>(tag: string, attrs: Attrs = {}, parent: Element = s, text?: string | number): T {
    const e = document.createElementNS(NS, tag) as T;
    for (const k in attrs) e.setAttribute(k, String(attrs[k]));
    if (text !== undefined) e.textContent = String(text);
    parent.append(e);
    return e;
  }
  const defs = el('defs');
  defs.innerHTML = `<filter id="${cutId}" x="-50%" y="-60%" width="200%" height="230%"><feMorphology in="SourceAlpha" operator="dilate" radius="3" result="fat"/><feFlood flood-color="#f9e3c4"/><feComposite in2="fat" operator="in" result="white"/><feOffset in="fat" dy="2.5" result="low"/><feFlood flood-color="#d9b48a"/><feComposite in2="low" operator="in" result="edge"/><feDropShadow in="edge" dx="3" dy="4" stdDeviation="2.5" flood-color="#3a2a24" flood-opacity=".4" result="shade"/><feMerge><feMergeNode in="shade"/><feMergeNode in="white"/><feMergeNode in="SourceGraphic"/></feMerge></filter><filter id="${cutId}-on" x="-40%" y="-40%" width="180%" height="180%"><feMorphology in="SourceAlpha" operator="dilate" radius="5" result="fat"/><feFlood flood-color="#F59E0B"/><feComposite in2="fat" operator="in"/><feGaussianBlur stdDeviation="2" result="glow"/><feMerge><feMergeNode in="glow"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
  // The glow around a chosen picture (styles.css). An SVG filter, because Safari ignores CSS drop-shadow inside SVG.
  s.style.setProperty('--mi-on', `url(#${cutId}-on)`);
  const paper = (e: SVGElement) => { e.setAttribute('filter', `url(#${cutId})`); return e; };

  function place(e: Piece, x: number, y: number, r = 0, k = 1) {
    e.style.transform = `translate(${x}px,${y}px) rotate(${r}deg) scale(${k})`;
    e._p = [x, y, r, k];
  }
  function g(x = 0, y = 0, parent: Element = s): Piece {
    const e = el('g', {}, parent) as Piece;
    place(e, x, y);
    return e;
  }
  /** Moves from where it is to a new place. */
  function go(e: Piece, x: number, y: number, { r = 0, s: k = 1, ms = 500, ease = 'cubic-bezier(.34,1.56,.64,1)', delay = 0 }: GoOpts = {}): Promise<unknown> {
    const from = e.style.transform;
    place(e, x, y, r, k);
    if (calm) return Promise.resolve();
    return e.animate([{ transform: from }, { transform: e.style.transform }], { duration: ms, delay, easing: ease, fill: 'backwards' }).finished.catch(() => {});
  }
  function play(e: Element, frames: Keyframe[], opts: KeyframeAnimationOptions) { if (!calm) e.animate(frames, opts); }
  const loop = (e: Element, frames: Keyframe[], ms: number) => play(e, frames, { duration: ms, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' });
  const wait = (ms: number) => new Promise<void>(r => setTimeout(r, calm ? Math.min(ms, 150) : ms));

  /** A drawing of our own for `ch`, or the plain emoji when there is none. */
  function thing(ch: string, size: number, parent: Element): SVGElement {
    if (!ART[ch]) return el('text', { 'font-size': size, y: 0 }, parent, ch);
    const o = el('g', {}, parent);
    const a = paper(el('g', { transform: `scale(${size / 48})` }, o));
    a.innerHTML = ART[ch];
    return o;
  }

  function burst(x: number, y: number, colors = ['#e8413a', '#ffcf3f', '#4fb3ea', '#62c24c'], n = 18) {
    if (calm) return;
    for (let i = 0; i < n; i++) {
      const p = g(x, y);
      el('path', { d: i % 3 ? 'M-6 -4 L7 -6 L4 6 L-5 4Z' : 'M0 -9 L3 -3 L9 -2 L4 3 L6 9 L0 5 L-6 9 L-4 3 L-9 -2 L-3 -3Z', fill: colors[i % colors.length], stroke: '#fffdf7', 'stroke-width': 1.5 }, p);
      const a = i / n * 6.28, d = 60 + i % 3 * 30;
      void go(p, x + Math.cos(a) * d, y + Math.sin(a) * d - 30, { r: i * 40, ms: 700, ease: 'cubic-bezier(.2,.8,.4,1)' })
        .then(() => go(p, p._p[0], p._p[1] + 90, { s: 0, ms: 500, ease: 'ease-in' })).then(() => p.remove());
    }
  }

  /** Hoho, the guide, with a mood and a jump. */
  function hohoAt(x: number, y: number, k = 1) {
    const o = g(x, y), j = paper(el('g', {}, o)), b = el('g', {}, j);
    loop(b, [{ scale: '1 1' }, { scale: '1.02 .975' }], 900);
    place(o, x, y, 0, k);
    o.classList.add('mi-ghost'); // the guide never blocks a tap
    const mood = (m: string) => { b.innerHTML = friend('Hoho the owl', m, 0.42); };
    mood('calm');
    return Object.assign(o, {
      mood,
      jump() { play(j, [{ translate: '0 0' }, { translate: '0 -34px', scale: '.95 1.08' }, { translate: '0 0', scale: '1.12 .88' }, { translate: '0 0', scale: '1 1' }], { duration: 520, iterations: 2 }); },
    });
  }
  type Hoho = ReturnType<typeof hohoAt>;
  function win(x: number, y: number, pip?: Hoho) { burst(x, y); pip?.mood('happy'); pip?.jump(); }

  /** A piece of paper that springs up from the page. */
  function piece(markup: string, delay: number) {
    const o = el('g', { class: 'mi-pop' }), i = paper(el('g', { class: 'mi-pop' }, o));
    i.innerHTML = markup;
    play(o, [{ scale: '1 0', rotate: '-4deg' }, { scale: '1 1', rotate: '0deg' }], { duration: 620, delay, easing: 'cubic-bezier(.3,1.7,.5,1)', fill: 'backwards' });
    return o;
  }

  function scenery(sky: string, ground: string) {
    el('rect', { ...BLEED, fill: sky });
    const sun = g(348, 52), sunFace = paper(el('g', {}, sun));
    const rays = Array.from({ length: 24 }, (_, i) => { const r = i % 2 ? 26 : 34, a = i / 24 * 6.283; return `${i ? 'L' : 'M'}${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`; }).join('');
    sunFace.innerHTML = `<path d="${rays}Z" fill="#f9a23c" ${L}/><circle r="22" fill="#ffcf5a" ${L}/><path d="M-11 -4q4 -7 8 0M3 -4q4 -7 8 0M-7 6q7 8 14 0" fill="none" ${L}/><circle cx="-13" cy="4" r="4" fill="#ff7878" opacity=".55"/><circle cx="13" cy="4" r="4" fill="#ff7878" opacity=".55"/>`;
    for (const [x, y] of [[62, 50], [214, 30]]) {
      const i = paper(el('g', {}, g(x, y)));
      el('path', { d: 'M-18 8 C-32 8 -28 -14 -12 -10 C-10 -30 22 -30 24 -10 C44 -18 52 8 32 8Z', fill: '#f9e3c4', stroke: '#3a2a24', 'stroke-width': 2.5 }, i);
    }
    const green = ground === '#86c763';
    piece(`<path d="M-690 800 V188 ${waves(-690, 188)} C40 140 80 190 130 172 C180 130 230 170 270 160 C320 130 360 170 410 152 ${waves(410, 152)} V800Z" fill="${green ? '#b5e39a' : '#ecd49a'}" ${L}/>` + (green ? tufts([[96, 200], [200, 186], [300, 190], [370, 200]]) : ''), 80);
    if (green) {
      piece(`<path d="M-690 800 V224 ${waves(-690, 224)} C60 190 120 230 190 222 C260 190 340 220 410 200 ${waves(410, 200)} V800Z" fill="#8fd06e" stroke="#3a2a24" stroke-width="2.5"/>` + tufts([[130, 240], [250, 232], [320, 240]]), 200);
      piece(pine(16, 252), 320); piece(mushroom(62, 252), 400); piece(ball(378, 252, 1.05), 480);
    }
    piece(`<path d="M-700 252 H-10 Q100 240 200 250 T410 248 H1200 V900 H-700Z" fill="${ground}" ${L}/>` + (green ? '<path d="M-700 266H1200M-700 288H1200" stroke="#9fd57a" stroke-width="9"/><path d="M180 250 C170 270 250 278 244 302 L300 900 H372 L286 302 C290 272 200 270 204 250Z" fill="#ecd49a"/>' : ''), 0);
    if (green) [[22, '#fffdf7'], [104, '#b58be0'], [340, '#ff7a8a'], [386, '#ffcf3f']].forEach(([x, c], i) => piece(flower(Number(x), 297, String(c)), 560 + i * 90));
    wash();
  }

  /** A pale sheet over the background, so only the things being asked about stand out. */
  function wash() { el('rect', { ...BLEED, fill: '#fffaf0', opacity: 0.6 }); }

  const root = h('div', { class: 'mi-book', role: 'scene' });
  root.append(s);
  return {
    root, svg: s, el, g, go, place, play, loop, wait, paper, thing, burst, hohoAt, win, piece, scenery, wash,
    /** False once the page is thrown away, so a running animation can stop. */
    alive: () => !gone,
    destroy() { gone = true; root.remove(); },
  };
}
export type Stage2D = ReturnType<typeof createStage>;
