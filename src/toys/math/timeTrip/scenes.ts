// The paper pictures of Time Trip (approved mockup phase2-timetrip-popup.html), shared by all grades.
// Grades 1-3 play in mode main (grade1.ts, grade2.ts, grade3.ts and their challenges).
import { L, friend } from '../measureIt/art';
import { tap } from '../measureIt/rest';
import type { Stage2D } from '../measureIt/stage';
import { clock, paper, thing, word } from '../clock/scenes';
import { ACTIVITIES, DAYS, DAY_EVENTS, MONTHS } from './words';

const INK = '#3a2a24', WHITE = '#fffdf7';
const GOLD = '#ffcf3f', GREEN = '#62c24c';
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

// ---------- little paper pictures ----------
const DAY: Record<string, string> = {
  'wake up': `<path d="M-24 14 A24 24 0 0 1 24 14Z" fill="#ffcf3f" ${L}/><path d="M0 -18V-28M-22 -8L-30 -16M22 -8L30 -16" fill="none" ${L}/><path d="M-30 14H30" fill="none" ${L}/>`,
  'eat breakfast': `<path d="M-24 -2H22Q18 22 -1 22T-24 -2Z" fill="#ff8a6b" ${L}/><path d="M-10 -10q-6 -8 0 -16M4 -10q-6 -8 0 -16" fill="none" ${L}/><path d="M14 -4L28 -24" fill="none" stroke="#8a5a34" stroke-width="5" stroke-linecap="round"/>`,
  'go to school': `<path d="M-24 18V-6L0 -24L24 -6V18Z" fill="#e8413a" ${L}/><rect x="-7" y="2" width="14" height="16" fill="#ffd766" ${L}/><circle cy="-8" r="5" fill="#fffdf7" ${L}/>`,
  'eat lunch': `<path d="M-26 -2H26Q22 24 0 24T-26 -2Z" fill="#4fb3ea" ${L}/><path d="M-20 -2Q-14 -22 0 -16Q14 -24 20 -2Z" fill="#f4c979" ${L}/>`,
  'play outside': `<circle r="23" fill="#e8413a" ${L}/><path d="M-22 -6Q0 8 22 -6M-8 -21Q4 0 -4 22" fill="none" stroke="#fffdf7" stroke-width="4"/>`,
  'eat dinner': `<ellipse cy="4" rx="28" ry="19" fill="#fffdf7" ${L}/><ellipse cy="2" rx="18" ry="11" fill="#f4c979" ${L}/><path d="M-6 2q6 -8 12 0q-6 8 -12 0" fill="#e8413a" ${L}/>`,
  'go to bed': `<path d="M10 -24A26 26 0 1 0 24 12A20 20 0 0 1 10 -24Z" fill="#ffd766" ${L}/><path d="M18 -18l3 7 7 2 -7 3 -3 7 -2 -7 -7 -3 7 -2Z" fill="#fffdf7" ${L}/>`,
};
const PIC: Record<string, string> = {
  'clap your hands': `<path d="M-20 16L-6 -16Q0 -24 4 -14L2 16Z M20 16L6 -16Q0 -24 -4 -14L-2 16Z" fill="#f4c979" ${L}/><path d="M-22 -18l-6 -8M22 -18l6 -8M0 -26v-8" fill="none" ${L}/>`,
  'brush your teeth': `<path d="M-18 -18Q0 -30 18 -18Q22 6 10 22Q4 26 2 8Q0 2 -2 8Q-4 26 -10 22Q-22 6 -18 -18Z" fill="#fffdf7" ${L}/><path d="M-8 -10q8 7 16 0" fill="none" ${L}/>`,
  'a long film': `<rect x="-26" y="-18" width="52" height="34" rx="6" fill="#9b85e0" ${L}/><path d="M-7 -11L11 -1L-7 9Z" fill="#fffdf7" ${L}/><path d="M-12 22H12" fill="none" ${L}/>`,
  'a beach holiday': `<path d="M0 20V-14" fill="none" stroke="#8a5a34" stroke-width="6"/><path d="M0 -14Q-24 -26 -28 -6M0 -14Q24 -26 28 -6M0 -14Q-4 -34 14 -30" fill="none" stroke="#62c24c" stroke-width="7" stroke-linecap="round"/><path d="M-28 22Q0 10 28 22Z" fill="#ffcf3f" ${L}/>`,
};
const EMOJI: Record<string, string> = {
  'blink your eyes': '👁️', 'sneeze': '🤧', 'say your name': '🗣️', 'eat a snack': '🍪', 'tidy your room': '🧹', 'read a short story': '📖',
  'a school day': '🏫', 'sleeping at night': '😴', 'a flight to another country': '✈️', 'a weekend': '🏕️', 'a trip to the mountains': '⛰️',
  'the school holidays': '🎒', 'a long visit to grandma': '👵',
};

function cutOut(st: Stage2D, markup: string, parent: Element, size = 1) {
  const c = st.paper(st.el('g', {}, parent));
  c.innerHTML = `<g transform="scale(${size})">${markup}</g>`;
  return c;
}
export const dayPic = (st: Stage2D, say: string, parent: Element, size = 1) => cutOut(st, DAY[say] ?? '', parent, size);
/** Our own drawing of an activity when there is one, a big emoji otherwise. */
export function actPic(st: Stage2D, say: string, parent: Element, size = 1) {
  return PIC[say] ? cutOut(st, PIC[say], parent, size) : word(st, 0, 14 * size, EMOJI[say] ?? '⏳', 42 * size, parent);
}
/** A paper friend, feet on x,y. */
export function pet(st: Stage2D, name: string, x: number, y: number, k: number, parent: Element = st.svg) {
  const o = st.g(x, y, parent);
  o.classList.add('mi-ghost');
  st.el('g', { class: 'mi-bob' }, o).innerHTML = friend(name, 'calm', k);
  return o;
}
/** Text on as few lines as fit, centred on x,y. */
export function wrap(st: Stage2D, x: number, y: number, text: string, width: number, size: number, parent: Element) {
  const lines: string[] = [];
  for (const w of text.split(' ')) {
    const last = lines[lines.length - 1];
    if (last !== undefined && (last.length + w.length + 1) * size * 0.55 <= width) lines[lines.length - 1] = `${last} ${w}`;
    else lines.push(w);
  }
  lines.forEach((l, i) => word(st, x, y + size / 3 + (i - (lines.length - 1) / 2) * size * 1.05, l, size, parent));
}
/** A paper card that is a button. */
export function card(st: Stage2D, x: number, y: number, w: number, ht: number, label: string, fn: () => void, draw: (o: Element) => void, parent: Element = st.svg, fill = WHITE) {
  return thing(st, x, y, w, ht, label, fn, o => { paper(st, 0, 0, w - 8, ht - 8, fill, o, 14); draw(o); }, parent);
}
/** A round button with a ring under it. */
function round(st: Stage2D, x: number, y: number, r: number, label: string, fn: () => void, draw: (paperG: Element) => void, parent: Element = st.svg) {
  const o = st.g(x, y, parent);
  o.classList.add('sh-pick');
  st.el('circle', { class: 'mi-ring', r: r + 6 }, o);
  draw(st.paper(st.el('g', {}, o)));
  st.el('circle', { r: r + 3, fill: 'transparent' }, o);
  return tap(o, label, fn);
}

/** The week is a caterpillar: four segments, then three. */
export const SEG = [[60, 170], [140, 170], [220, 170], [300, 170], [100, 268], [180, 268], [260, 268]];
export function caterpillar(st: Stage2D, onTap: (i: number) => void, parent: Element = st.svg) {
  return SEG.map(([x, y], i) => round(st, x, y, 35, DAYS[i], () => onTap(i), b => {
    if (i === 0) b.innerHTML = `<path d="M-14 -30q-8 -16 -18 -12M10 -32q4 -18 16 -16" fill="none" ${L}/>`;
    st.el('circle', { r: 35, fill: i % 2 ? '#9fd57a' : GREEN, stroke: INK, 'stroke-width': 2.5 }, b);
    word(st, 0, 7, DAYS[i].slice(0, 3), 20, b);
  }, parent));
}
/** The months go round in a ring, coloured by season. */
export const ringAt = (i: number): [number, number] => [200 + 130 * Math.sin(i * Math.PI / 6), 238 - 130 * Math.cos(i * Math.PI / 6)];
const SEASON = ['#cdeafb', '#cdeafb', '#d9f5d0', '#d9f5d0', '#d9f5d0', '#ffe9a6', '#ffe9a6', '#ffe9a6', '#f9c9a0', '#f9c9a0', '#f9c9a0', '#cdeafb'];
export function ring(st: Stage2D, onTap: (i: number) => void, parent: Element = st.svg) {
  return MONTHS.map((m, i) => round(st, ...ringAt(i), 28, m.name, () => onTap(i), b => {
    st.el('circle', { r: 28, fill: SEASON[i], stroke: INK, 'stroke-width': 2.5 }, b);
    word(st, 0, 6, m.name.slice(0, 3), 18, b);
  }, parent));
}
/** The picture moves at that speed: 0 seconds, 1 minutes, 2 hours, 3 days, 4 weeks. */
export function showSpeed(st: Stage2D, rank: number, o: Element) {
  if (rank === 0) st.loop(actPic(st, 'clap your hands', o, 2), [{ scale: '1' }, { scale: '1.2' }], 220);
  else if (rank < 3) {
    const c = clock(st, 0, 0, 58, o);
    c.set(3 * 60);
    const step = () => { if (st.alive() && c.o.isConnected) void c.to(c.get() + (rank === 1 ? 5 : 60), 900).then(() => st.wait(200)).then(step); };
    if (!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) step();
  } else {
    const n = rank === 3 ? 3 : 6;
    for (let k = 0; k < n; k++) {
      const s = st.g((k - (n - 1) / 2) * (rank === 3 ? 60 : 40), 0, o), q = st.paper(st.el('g', {}, s));
      if (rank === 3) st.el('circle', { r: 22, fill: GOLD, stroke: INK, 'stroke-width': 2 }, q);
      else {
        st.el('rect', { x: -16, y: -18 - k * 3, width: 32, height: 36 + k * 6, rx: 5, fill: WHITE, stroke: INK, 'stroke-width': 2 }, q);
        word(st, 0, 6, k + 1, 17, q);
      }
      st.play(q, [{ scale: '0' }, { scale: '1' }], { duration: 300, delay: k * 450, fill: 'backwards' });
    }
  }
}

/** The picture on an order tile. */
export function tileFace(st: Stage2D, o: Element, tile: string, step: number) {
  const day = DAY_EVENTS.find(e => tile === `${e.emoji} ${cap(e.say)}`);
  if (day) { dayPic(st, day.say, st.g(0, -14, o), 0.85); wrap(st, 0, 24, cap(day.say), step - 14, 12, o); }
  else if (MONTHS.some(m => m.name === tile)) word(st, 0, 8, tile.slice(0, 3), 24, o);
  else word(st, 0, 6, tile, 17, o);
}
/** The picture on a sort card. */
export function itemFace(st: Stage2D, o: Element, label: string, width: number) {
  const act = ACTIVITIES.find(a => cap(a.say) === label);
  if (!act) return wrap(st, 0, 0, label, width, 15, o);
  actPic(st, act.say, st.g(0, -14, o), 0.55);
  wrap(st, 0, 17, label, width, 11, o);
}
