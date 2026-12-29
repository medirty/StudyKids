// Tick-Tock Time grades 1-3 as pop-up book scenes (approved mockup phase2-clock-popup.html).
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { ClockQuestion } from '../../../packs/math/clock';
import { button, h } from '../../../ui/dom';
import { L } from '../measureIt/art';
import { tap } from '../measureIt/rest';
import { createStage, type Stage2D } from '../measureIt/stage';
import { at, dragOn, slider } from '../count20/scenes';
import { BLUE_SKY, PALE_GREEN, sad, type Hoho } from '../mirrorMove/page';
import { digitalTime, hourMinute, sameTime, spokenDigital, spokenTime } from './time';

const INK = '#3a2a24', CREAM = '#fdeccd', WHITE = '#fffdf7';
const GOLD = '#ffcf3f', GREEN = '#62c24c', CORAL = '#ff8a6b', PLUM = '#9b85e0', HOUR = '#e8413a', LONG = '#2f7fd6';
const PLAIN = 'bg-white border-2 border-slate-300 text-slate-700 text-lg min-h-14 !px-2';
/** Shows a line under the picture and reads it; `voice` when digits must be said as words. */
type Say = (text: string, voice?: string) => void;

const reduced = () => !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const norm = (t: number) => ((t % 720) + 720) % 720;
const phrase = (t: number) => spokenTime(t).phrase;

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
const pt = (a: number, r: number): [number, number] => [+(r * Math.sin(a * Math.PI / 180)).toFixed(1), +(-r * Math.cos(a * Math.PI / 180)).toFixed(1)];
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

// ---------- Explore ----------
type Topic = [string, (st: Stage2D, ctx: ToyContext, say: Say) => void];

/** Grade 1: tap a part of the day, the clock turns to it. */
const dayTopic = (half: boolean) => (st: Stage2D, ctx: ToyContext, say: Say) => {
  const { sky } = page(st, CREAM);
  const label = note(st, 'Tap a picture'), c = clock(st, 200, 200, 92);
  const wedge = st.el('path', { d: '', fill: '#bbf7d0' }, c.under), show = st.el('g');
  const list: [DayKey, number, string][] = [['wake', 7, 'Wake up'], ['lunch', 12, 'Lunch'], ['play', half ? 3 : 4, 'Play'], ['bed', 8, 'Bed']];
  let job = 0;
  list.forEach(([k, hour, name], i) => thing(st, 115 + i * 78, 346, 70, 64, name, () => {
    const me = ++job;
    ctx.sfx.tick();
    show.replaceChildren();
    wedge.setAttribute('d', '');
    sky.setAttribute('fill', SKY[k]);
    popUp(st, dayCut(st, k, st.g(348, 150, show), 1.5));
    const time = norm(hour * 60 + (half ? 30 : 0));
    label.textContent = '...';
    c.set(time - (half ? 30 : 60));
    void c.to(time, 1600, now => {
      if (half && me === job) wedge.setAttribute('d', sector(0, now % 60 ? (now % 60) * 6 : (Math.abs(now - time) < 1 ? 0 : 359.9), 80));
    }).then(() => {
      if (me !== job || !st.alive()) return;
      if (half) {
        wedge.setAttribute('d', sector(0, 180, 80));
        label.textContent = `half past ${hour}`;
        say(`${name}. Half past ${hour}. The long hand went half way round.`);
      } else {
        const [a, b] = pt(0, 64), ring = st.g(200 + a, 200 + b, show);
        popUp(st, st.el('circle', { r: 15, fill: 'none', stroke: GREEN, 'stroke-width': 5 }, ring));
        label.textContent = `${hour} o'clock`;
        say(`${name}. ${hour} o'clock. The long hand is on 12.`);
      }
    });
  }, o => { paper(st, 0, 0, 68, 60, WHITE, o, 16); dayCut(st, k, o, 0.75); }));
  say(half ? 'Tap a picture. Watch the long hand go half way.' : 'Tap a picture. Watch the clock turn.');
};

/** Grade 2: drag the long hand, a flower opens every five minutes. */
function flowerTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  page(st, PALE_GREEN);
  const label = note(st, 'Drag the long hand'), petals = st.el('g'), c = clock(st, 200, 216, 100);
  let shown = 0;
  const draw = (v: number) => {
    const k = Math.floor((v % 60) / 5);
    if (k === shown) return;
    petals.replaceChildren();
    for (let i = 1; i <= k; i++) {
      const [a, b] = pt(i * 30, 122), flower = cut(st, st.g(200 + a, 216 + b, petals));
      for (let j = 0; j < 5; j++) { const [dx, dy] = pt(j * 72, 11); st.el('circle', { cx: dx, cy: dy, r: 8, fill: i % 2 ? CORAL : PLUM }, flower); }
      st.el('circle', { r: 12, fill: WHITE, stroke: INK, 'stroke-width': 1.5 }, flower);
      word(st, 0, 5, i * 5, 13, flower);
      if (i > shown) popUp(st, flower);
    }
    shown = k;
    label.textContent = k ? `${k} ${k === 1 ? 'five' : 'fives'} = ${k * 5} minutes` : '0 minutes';
  };
  dragHands(st, c, 200, 216, 100, 5, ctx, draw, v => say(`${v % 60} minutes.`));
  say('Drag the long hand round. Count in fives.');
}

/** Grade 2: the two windows of a digital clock. */
function windowsTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  page(st, BLUE_SKY);
  note(st, 'Two clocks, one time');
  const c = clock(st, 200, 186, 86), ui = st.el('g');
  let time = 3 * 60 + 10;
  c.set(time);
  const draw = () => {
    ui.replaceChildren();
    paper(st, 226, 328, 230, 86, INK, ui, 18);
    const { hour12, minute } = hourMinute(time);
    ([['hours', 172, String(hour12), HOUR], ['minutes', 280, String(minute).padStart(2, '0'), LONG]] as const).forEach(([kind, x, text, col]) =>
      thing(st, x, 328, 90, 68, kind, () => {
        time = norm(time + (kind === 'hours' ? 60 : 5));
        ctx.sfx.tick();
        draw();
        void c.to(time, 700);
        st.play(kind === 'hours' ? c.short : c.long, [{ opacity: 1 }, { opacity: 0.25 }, { opacity: 1 }], { duration: 350, iterations: 2 });
        const now = hourMinute(time);
        say(kind === 'hours' ? `${now.hour12}. The first number is the short hand.` : `${now.minute} minutes. The second number is the long hand.`);
      }, o => { paper(st, 0, 0, 86, 64, WHITE, o); word(st, 0, 13, text, 38, o, col); }, ui));
    word(st, 226, 340, ':', 38, ui, WHITE);
  };
  draw();
  say('Tap a number. Watch its hand move.');
}

/** Grade 3: past on the green side, to on the purple side. */
function pastTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  page(st, PALE_GREEN);
  const label = note(st, "3 o'clock", 24), c = clock(st, 200, 222, 118);
  st.el('path', { d: sector(0, 180, 103), fill: '#d9f5d0' }, c.under);
  st.el('path', { d: sector(180, 359.9, 103), fill: '#e9e2fb' }, c.under);
  word(st, 48, 120, 'to', 26, st.svg, '#6b4fc4');
  word(st, 352, 120, 'past', 26, st.svg, '#047857');
  c.set(3 * 60);
  dragHands(st, c, 200, 222, 118, 5, ctx, v => { label.textContent = phrase(v); }, v => {
    const m = v % 60;
    say(phrase(v) + (m > 30 ? '. Count the minutes to the next hour.' : m ? '. Count the minutes after the hour.' : '.'));
  });
  say('Drag the long hand. Green is past. Purple is to.');
}

/** Grade 3: cut the hour into four slices. */
function quarterTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  page(st, CREAM);
  const label = note(st, 'Tap a slice'), c = clock(st, 130, 204, 96), ui = st.el('g'), pie = st.el('g', {}, c.under);
  c.set(3 * 60);
  const board = (time: number) => {
    ui.replaceChildren();
    paper(st, 312, 150, 120, 58, INK, ui, 14);
    word(st, 312, 162, digitalTime(time), 34, ui, WHITE);
  };
  ([['quarter past 3', 15], ['half past 3', 30], ['quarter to 4', 45], ["4 o'clock", 60]] as const).forEach(([name, m], i) => {
    thing(st, 283 + (i % 2) * 62, 236 + Math.floor(i / 2) * 66, 58, 60, name, () => {
      const time = 3 * 60 + m;
      ctx.sfx.tick();
      pie.replaceChildren();
      const p = st.el('path', { d: '', fill: '#ffd766' }, pie);
      c.set(3 * 60);
      void c.to(time, 1100, now => p.setAttribute('d', sector(0, (now - 180) * 6, 84)));
      board(time);
      label.textContent = name;
      const { hour12, minute } = hourMinute(time);
      say(`${name}. ${i + 1} ${i ? 'quarters' : 'quarter'} of an hour.`, `${name}. ${spokenDigital(hour12, minute, false)}.`);
    }, o => {
      paper(st, 0, 0, 56, 58, WHITE, o, 14);
      const q = cut(st, o);
      st.el('circle', { r: 20, fill: WHITE, stroke: INK, 'stroke-width': 2 }, q);
      st.el('path', { d: sector(0, m * 6, 20), fill: GOLD, stroke: INK, 'stroke-width': 2 }, q);
    });
  });
  board(3 * 60);
  say('An hour has four quarters. Tap a slice.');
}

const TOPICS: Record<number, Topic[]> = {
  1: [["O'clock", dayTopic(false)], ['Half past', dayTopic(true)]],
  2: [['Fives', flowerTopic], ['Digital', windowsTopic]],
  3: [['Past and to', pastTopic], ['Quarters', quarterTopic]],
};

export function sceneExplore(ctx: ToyContext, speak: (text: string) => void): { el: HTMLElement; destroy(): void } {
  const topics = TOPICS[ctx.stage] ?? TOPICS[1];
  const out = h('p', { class: 'text-center font-display font-bold text-lg min-h-14', role: 'scene-say' });
  out.setAttribute('aria-live', 'polite');
  const holder = h('div');
  let st: Stage2D | undefined;
  const tabs = topics.map(([name], i) => button(name, () => show(i), PLAIN, 'scene-topic'));
  function show(topic: number) {
    st?.destroy();
    const made = st = createStage();
    let ready = false; // the first line is shown, not spoken
    const say: Say = (text, voice = text) => { if (!made.alive()) return; out.textContent = text; if (ready) speak(voice); };
    holder.replaceChildren(made.root);
    topics[topic][1](made, ctx, say);
    ready = true;
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === topic)));
  }
  show(0);
  const el = h('div', { class: 'flex flex-col gap-2 w-full min-w-0' }, h('div', { class: 'grid grid-flow-col auto-cols-fr gap-2' }, ...tabs), holder, out);
  return { el, destroy: () => st?.destroy() };
}

// ---------- Challenge ----------
// The scene never gives the answer away: a wrong try only shakes the clock and puzzles Hoho.
interface Game {
  clock: Clock;
  pip: Hoho;
  /** Puts the hands back to 12 o'clock. */
  reset(): void;
}

/** Grade 1: turn the hands. */
function turnGame(st: Stage2D, ctx: ToyContext): Game {
  const { pip } = page(st, BLUE_SKY);
  const c = clock(st, 200, 222, 122);
  dragHands(st, c, 200, 222, 122, 30, ctx);
  return { clock: c, pip, reset: () => void c.to(0, 300, undefined, true) };
}

/** Grade 2: pick a hand, then tap a number on the clock. */
function tapGame(st: Stage2D, ctx: ToyContext): Game {
  const { pip } = page(st, CREAM);
  const c = clock(st, 200, 204, 112), numbers = st.el('g'), hands = st.el('g');
  let which: 'short' | 'long' = 'long', hour = 12, minute = 0;
  const drawHands = () => {
    hands.replaceChildren();
    ([['short', 172, HOUR, 30, 14], ['long', 290, LONG, 58, 9]] as const).forEach(([k, x, col, len, w]) => {
      thing(st, x, 354, 104, 44, `${k} hand`, () => { which = k; ctx.sfx.tick(); drawHands(); }, o => {
        paper(st, 0, 0, 100, 40, which === k ? '#bbf7d0' : WHITE, o, 20);
        st.el('rect', { x: -len / 2, y: -w / 2, width: len, height: w, rx: w / 2, fill: col, stroke: INK, 'stroke-width': 2 }, cut(st, o));
      }, hands).setAttribute('aria-pressed', String(which === k));
    });
  };
  for (let i = 1; i <= 12; i++) {
    const [a, b] = pt(i * 30, 78), o = st.g(200 + a, 204 + b, numbers);
    st.el('circle', { r: 17, fill: 'transparent' }, o);
    tap(o, String(i), () => {
      if (which === 'long') minute = (i % 12) * 5; else hour = i;
      ctx.sfx.tick();
      void c.to((hour % 12) * 60 + minute, 500, undefined, true);
      const ping = st.el('circle', { cx: 200 + a, cy: 204 + b, r: 16, fill: 'none', stroke: which === 'long' ? LONG : HOUR, 'stroke-width': 4, opacity: 0 }, numbers);
      ping.style.pointerEvents = 'none';
      st.play(ping, [{ opacity: 1 }, { opacity: 0 }], { duration: 500 });
      void st.wait(550).then(() => ping.remove());
    });
  }
  drawHands();
  return { clock: c, pip, reset: () => { hour = 12; minute = 0; which = 'long'; drawHands(); void c.to(0, 300, undefined, true); } };
}

/** Grade 3: wind the clock with two cranks. */
function crankGame(st: Stage2D, ctx: ToyContext): Game {
  const { pip } = page(st, BLUE_SKY);
  const c = clock(st, 200, 204, 108);
  ([['Short hand', 150, 26, 11, HOUR, 60], ['Long hand', 300, 38, 7, LONG, 5]] as const).forEach(([name, x, len, w, col, by]) => {
    st.el('rect', { x: -w / 2, y: -len / 2, width: w, height: len, rx: w / 2, fill: col, stroke: INK, 'stroke-width': 2 }, cut(st, st.g(x, 356)));
    ([['−', -46, -1], ['+', 46, 1]] as const).forEach(([sign, dx, dir]) => {
      const o = st.g(x + dx, 356);
      o.classList.add('sh-pick');
      st.el('circle', { class: 'mi-ring', r: 30 }, o);
      const b = cut(st, o);
      st.el('circle', { r: 23, fill: '#047857', stroke: INK, 'stroke-width': 2.5 }, b);
      word(st, 0, 9, sign, 27, b, WHITE);
      st.el('circle', { r: 28, fill: 'transparent' }, o);
      tap(o, `${name} ${sign}`, () => { ctx.sfx.tick(); void c.to(c.get() + dir * by, 350, undefined, true); });
    });
  });
  return { clock: c, pip, reset: () => void c.to(0, 300, undefined, true) };
}

function build(el: HTMLElement, ctx: ToyContext) {
  const st = createStage();
  const game = ctx.stage === 1 ? turnGame(st, ctx) : ctx.stage === 2 ? tapGame(st, ctx) : crankGame(st, ctx);
  // The question sits above the picture, so the empty top of the page is cut off to keep Check in reach.
  st.svg.setAttribute('viewBox', '0 88 400 312');
  thing(st, 56, 106, 96, 30, 'Start again', () => { ctx.sfx.tick(); game.reset(); }, o => {
    paper(st, 0, 0, 92, 28, WHITE, o, 10);
    word(st, 0, 5, '↻ Start again', 13, o);
  });
  const root = h('div', { class: 'w-full min-w-0 max-w-[640px] mx-auto' }, st.root);
  el.append(root);
  return { st, game, root, destroy: () => { st.destroy(); root.remove(); } };
}

export function gameChallenge(el: HTMLElement, q: ClockQuestion, ctx: ToyContext): ChallengeView<number> {
  const made = build(el, ctx);
  const { st, game } = made;
  return {
    // Check calls this: the scene then shows what the child's answer does.
    getAnswer: () => {
      const v = game.clock.get();
      if (sameTime(q.target, v)) st.win(200, 200, game.pip);
      else { sad(st, game.pip); shake(st, game.clock.face); }
      return v;
    },
    reset: () => game.reset(),
    destroy: made.destroy,
  };
}

/** "Show me": the hands sweep to the right time. */
export function gameShow(el: HTMLElement, q: ClockQuestion, ctx: ToyContext): { box: Element; view: View; done: Promise<void> } {
  const made = build(el, ctx);
  made.st.root.style.pointerEvents = 'none';
  return { box: made.root, view: { destroy: made.destroy }, done: made.game.clock.to(q.target, 1500) };
}
