// Mood Board as pop-up book scenes (approved mockup phase2-moodboard-popup.html). Explore uses the pack's
// explore set, Challenge the question. Drawings are keyed by the words in the question, so no pack is bundled.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { Explore3, ExploreAll, MoodBoardAnswer, MoodBoardQuestion } from '../../../packs/art/moodBoard';
import { button, h } from '../../../ui/dom';
import { L, friend } from '../../math/measureIt/art';
import { tap } from '../../math/measureIt/rest';
import { createStage, type Piece, type Stage2D } from '../../math/measureIt/stage';
import { sad, type Hoho } from '../../math/mirrorMove/page';

const INK = '#3a2a24';
const COLUMN = 'flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto';
type Say = (text: string) => void;
type Answer = ChallengeView<MoodBoardAnswer>;
type Kind<K> = Extract<MoodBoardQuestion, { kind: K }>;

/** "🏠 House" → "House", "🐱 torn paper" → "torn paper". */
const words = (text: string) => text.slice(text.indexOf(' ') + 1);

// ---------- paper pieces ----------
function room(st: Stage2D, sky: string, floor = '#cfe3a4') {
  st.el('rect', { width: 400, height: 300, fill: sky });
  st.piece(`<path d="M-10 232 Q100 222 200 232 T410 228 V310 H-10Z" fill="${floor}" ${L}/>`, 0);
  st.el('rect', { width: 400, height: 300, fill: '#fffaf0', opacity: 0.35 });
}
const guide = (st: Stage2D) => st.hohoAt(36, 294, 0.55);
/** A cut-paper drawing around 0,0. `b` is the part that moves. */
export function art(st: Stage2D, parent: Element, markup: string, x = 0, y = 0, k = 1) {
  const o = st.g(x, y, parent);
  st.place(o, x, y, 0, k);
  const b = st.paper(st.el('g', { class: 'mi-pop' }, o));
  b.innerHTML = markup;
  return Object.assign(o, { b });
}
export function popUp(st: Stage2D, e: Element, delay = 0) {
  st.play(e, [{ scale: '1 0', rotate: '-4deg' }, { scale: '1 1', rotate: '0deg' }], { duration: 620, delay, easing: 'cubic-bezier(.3,1.7,.5,1)', fill: 'backwards' });
}
export function card(st: Stage2D, parent: Element, w: number, ht: number, fill = '#fffdf7') {
  return st.paper(st.el('rect', { x: -w / 2, y: -ht / 2, width: w, height: ht, rx: 12, fill, stroke: INK, 'stroke-width': 2.5 }, parent));
}
export const label = (st: Stage2D, parent: Element, y: number, text: string, size = 13) => st.el('text', { y, 'font-size': size, fill: INK }, parent, text);
/** The picture is the button. The chosen one glows in its own shape. */
export function pic(st: Stage2D, x: number, y: number, w: number, ht: number, name: string, role: string, fn: (ev: Event) => void, draw: (b: SVGElement) => void, parent: Element = st.svg) {
  const o = st.g(x, y, parent);
  draw(st.el('g', {}, o));
  st.el('rect', { x: -w / 2, y: -ht / 2, width: w, height: ht, fill: 'transparent' }, o);
  o.classList.add('tm-pick');
  o.dataset.role = role;
  o.setAttribute('aria-pressed', 'false');
  return tap(o, name, fn) as Piece;
}
export const press = (e: Element, on: boolean) => e.setAttribute('aria-pressed', String(on));
export const only = (all: Element[], one: number) => all.forEach((e, i) => press(e, i === one));

// ---------- grade 1 drawings (used by grade1.ts) ----------
const eye = (x: number, y: number) => `<ellipse cx="${x}" cy="${y}" rx="3.6" ry="4.8" fill="${INK}"/><circle cx="${x + 1.2}" cy="${y - 1.8}" r="1.5" fill="#fff"/>`;
/** A colour slot: grey paper in Explore until a feeling is chosen, its own colour in Challenge. */
const c = (slot: string, own: string) => `style="fill:var(--${slot},${own});transition:fill .8s"`;
export const THING: Record<string, string> = {
  fish: `<path d="M14 0 L30 -14 V14Z" ${c('c', '#ffcf3f')} ${L}/><ellipse rx="22" ry="15" ${c('b', '#ff8a3c')} ${L}/>${eye(-10, -3)}<path d="M-16 6 q5 4 10 1" fill="none" ${L}/>`,
  shell: `<path d="M0 16 C-30 6 -26 -20 0 -18 C26 -20 30 6 0 16Z" ${c('c', '#ffb3c1')} ${L}/><path d="M0 16 V-18 M0 16 L-16 -12 M0 16 L16 -12" fill="none" ${L}/>`,
  octopus: `<path d="M-18 4 q-12 14 -2 18 M-7 8 q-8 16 2 18 M7 8 q8 16 -2 18 M18 4 q12 14 2 18" fill="none" stroke="#c46bb5" stroke-width="7" stroke-linecap="round"/><ellipse cy="-6" rx="22" ry="19" fill="#d987cb" ${L}/>${eye(-8, -8)}${eye(8, -8)}<path d="M-5 3 q5 5 10 0" fill="none" ${L}/>`,
  boat: `<path d="M-2 4 V-34 L22 0Z" ${c('c', '#fffdf7')} ${L}/><path d="M-30 4 H30 L20 20 H-20Z" ${c('a', '#d8423a')} ${L}/>`,
  cow: `<path d="M-16 8 V22 M14 8 V22" fill="none" stroke="${INK}" stroke-width="7"/><ellipse rx="27" ry="17" fill="#fffdf7" ${L}/><path d="M-8 -12 q12 8 16 -2 q4 12 -10 14Z" fill="#8a5a34"/><circle cx="-22" cy="-12" r="14" fill="#fffdf7" ${L}/>${eye(-27, -15)}${eye(-18, -15)}<ellipse cx="-22" cy="-5" rx="9" ry="6" fill="#ffb3c1" ${L}/>`,
  chicken: `<path d="M-6 16 V24 M8 16 V24" fill="none" stroke="#f59e0b" stroke-width="4"/><ellipse cx="2" cy="4" rx="22" ry="15" fill="#fffdf7" ${L}/><path d="M22 -2 q12 -14 2 -18 q2 10 -10 10Z" fill="#fffdf7" ${L}/><circle cx="-14" cy="-12" r="12" fill="#fffdf7" ${L}/><path d="M-20 -22 q3 -10 7 -2 q4 -8 7 2Z" fill="#e8413a" ${L}/><path d="M-25 -13 l-9 4 l9 4Z" fill="#f59e0b" ${L}/>${eye(-17, -13)}`,
  barn: `<path d="M-30 22 V-10 L0 -34 L30 -10 V22Z" ${c('a', '#d8423a')} ${L}/><path d="M-10 22 V2 H10 V22" fill="#fff1d8" ${L}/>`,
  tractor: `<path d="M-6 -2 V-24 H18 V-2" fill="#c9ecf7" ${L}/><path d="M-30 8 V-6 H26 V8Z" fill="#62c24c" ${L}/><path d="M-22 -6 V-20" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><circle cx="14" cy="10" r="15" fill="${INK}"/><circle cx="14" cy="10" r="6" fill="#ffd766"/><circle cx="-20" cy="15" r="9" fill="${INK}"/><circle cx="-20" cy="15" r="3.5" fill="#ffd766"/>`,
  corn: `<ellipse cy="-6" rx="11" ry="24" ${c('c', '#ffd23f')} ${L}/><path d="M0 24 C-28 18 -18 -10 -14 -16 C-12 6 0 8 0 24 C0 8 12 6 14 -16 C18 -10 28 18 0 24Z" ${c('b', '#62c24c')} ${L}/>`,
  rocket: `<path d="M-12 14 L-24 24 V6Z M12 14 L24 24 V6Z" ${c('c', '#ffcf3f')} ${L}/><path d="M0 -34 C18 -18 16 8 10 20 H-10 C-16 8 -18 -18 0 -34Z" ${c('a', '#e8413a')} ${L}/><circle cy="-8" r="8" fill="#c9ecf7" ${L}/>`,
  planet: `<circle r="20" ${c('b', '#4fb3ea')} ${L}/><ellipse rx="32" ry="8" fill="none" stroke="${INK}" stroke-width="3" transform="rotate(-18)"/>`,
  astronaut: `<path d="M-14 6 H14 L18 26 H6 L0 18 L-6 26 H-18Z" fill="#fffdf7" ${L}/><path d="M-13 8 L-26 16 M13 8 L26 -2" stroke="#c9d3da" stroke-width="8" stroke-linecap="round"/><circle cy="-10" r="19" fill="#fffdf7" ${L}/><ellipse cy="-10" rx="13" ry="11" fill="#3d3a6b"/>${'<circle cx="-5" cy="-14" r="3" fill="#fff" opacity=".8"/>'}`,
  satellite: `<path d="M-34 -10 H-14 V10 H-34Z M14 -10 H34 V10 H14Z" fill="#4fb3ea" ${L}/><path d="M-14 0 H14 M0 -12 V-22" stroke="${INK}" stroke-width="3"/><rect x="-10" y="-12" width="20" height="24" rx="4" fill="#c9d3da" ${L}/><circle cy="-24" r="5" fill="#ffd23f" ${L}/>`,
  star: `<path d="M0 -20 L6 -6 L21 -5 L10 5 L13 20 L0 12 L-13 20 L-10 5 L-21 -5 L-6 -6Z" ${c('c', '#ffd23f')} ${L}/>`,
  tree: `<path d="M-5 26 V6 H5 V26Z" fill="#8a5a34" ${L}/><path d="M0 -36 L22 -6 H12 L28 14 H-28 L-12 -6 H-22Z" ${c('b', '#4f8f46')} ${L}/>`,
  mushroom: `<path d="M-9 20 Q-6 4 -8 -2 H8 Q6 4 9 20Z" fill="#fff1d8" ${L}/><path d="M-26 0 Q-24 -28 0 -28 Q24 -28 26 0Z" ${c('a', '#e8413a')} ${L}/><circle cx="-10" cy="-14" r="4" fill="#fffdf7"/><circle cx="8" cy="-18" r="3" fill="#fffdf7"/>`,
  owl: `<ellipse rx="19" ry="23" ${c('c', '#c99150')} ${L}/><circle cx="-8" cy="-7" r="9" fill="#fffdf7" ${L}/><circle cx="8" cy="-7" r="9" fill="#fffdf7" ${L}/>${eye(-8, -7)}${eye(8, -7)}<path d="M-4 3 H4 L0 10Z" fill="#f59e0b" ${L}/>`,
  deer: `<path d="M-10 -16 L-20 -32 M-15 -24 L-26 -24 M10 -16 L20 -32 M15 -24 L26 -24" fill="none" stroke="#8a5a34" stroke-width="5" stroke-linecap="round"/><path d="M-14 -10 L-28 -16 L-16 0Z M14 -10 L28 -16 L16 0Z" fill="#c99150" ${L}/><path d="M0 24 C-12 20 -18 -4 -16 -14 Q0 -22 16 -14 C18 -4 12 20 0 24Z" fill="#d9a25f" ${L}/>${eye(-7, -6)}${eye(7, -6)}<ellipse cy="15" rx="6" ry="4" fill="${INK}"/>`,
  squirrel: `<path d="M6 18 C36 20 34 -28 8 -26 C24 -18 20 2 4 6Z" fill="#c9702f" ${L}/><ellipse cx="-4" cy="8" rx="13" ry="15" fill="#e0883c" ${L}/><path d="M-20 -18 L-20 -30 L-11 -22Z" fill="#e0883c" ${L}/><circle cx="-11" cy="-11" r="13" fill="#e89a52" ${L}/>${eye(-15, -13)}<circle cx="-23" cy="-8" r="3" fill="${INK}"/><ellipse cx="-13" cy="12" rx="6" ry="8" fill="#8a5a34" ${L}/>`,
};
export const THING_OF: Record<string, string> = {
  '🐠': 'fish', '🐚': 'shell', '🐙': 'octopus', '⛵': 'boat', '🐄': 'cow', '🐔': 'chicken', '🚜': 'tractor', '🌽': 'corn',
  '🚀': 'rocket', '🪐': 'planet', '👩‍🚀': 'astronaut', '🛰️': 'satellite', '🍄': 'mushroom', '🦉': 'owl', '🦌': 'deer', '🐿️': 'squirrel',
};
export const COLOUR: Record<string, string> = { '🔴': '#e8413a', '🟠': '#ff9a3c', '🟡': '#ffd23f', '🔵': '#3b82c4', '🟢': '#4fae7a', '🟣': '#8b6fd0' };
export const BLOB = (fill: string) => `<path d="M-2 -23 C10 -30 14 -16 22 -12 C32 -4 20 4 22 14 C18 28 6 18 -4 23 C-18 28 -16 12 -23 6 C-32 -8 -16 -10 -16 -18 C-14 -26 -8 -20 -2 -23Z" fill="${fill}" ${L}/><ellipse cx="-8" cy="-10" rx="6" ry="4" fill="#fff" opacity=".6"/>`;
/** [thing, x, y, scale] inside a 248 x 168 picture. */
export const SCENES: Record<string, [sky: string, things: [string, number, number, number][]]> = {
  sea: ['#dff3fb', [['boat', 52, -30, 1.1], ['fish', -40, 22, 1.2], ['fish', 34, 48, 0.9], ['shell', -92, 58, 0.9]]],
  farm: ['#eef6d4', [['barn', -52, -4, 1.5], ['cow', 46, 32, 1.1], ['corn', 102, 30, 1], ['corn', -102, 44, 0.9]]],
  space: ['#e4e0f4', [['rocket', -16, 4, 1.5], ['planet', 72, -34, 1.1], ['star', -82, -42, 0.9], ['star', 62, 46, 0.7], ['star', -76, 42, 0.6]]],
  forest: ['#e4f1dd', [['tree', -78, 8, 1.6], ['tree', 76, 0, 1.4], ['owl', 2, -22, 1.1], ['mushroom', -20, 48, 1], ['mushroom', 30, 52, 0.7]]],
};
export const BACK: Record<string, string> = {
  sea: `<path d="M-72 0 q18 -12 36 0 t36 0 t36 0 t36 0 V52 H-72Z" fill="#8fd0ee" ${L}/>`,
  farm: `<path d="M-72 14 Q-20 -10 72 8 V52 H-72Z" fill="#b9dc7a" ${L}/><path d="M-66 8 H66 M-54 -2 V24 M-18 -2 V24 M18 -2 V24 M54 -2 V24" fill="none" stroke="#8a5a34" stroke-width="4"/>`,
  space: `<rect x="-72" y="-54" width="144" height="106" rx="8" fill="#3d3a6b"/><g fill="#fff"><circle cx="-48" cy="-30" r="2"/><circle cx="30" cy="-40" r="2"/><circle cx="54" cy="6" r="2"/><circle cx="-20" cy="20" r="2"/></g>`,
  forest: `<path d="M-72 20 Q0 -4 72 20 V52 H-72Z" fill="#7cae62" ${L}/><path d="M-56 16 V-36 M52 16 V-36" stroke="#8a5a34" stroke-width="10" stroke-linecap="round"/>`,
};
export const FEEL: Record<string, { a: string; b: string; c: string; bg: string }> = {
  happy: { a: '#e8413a', b: '#ff9a3c', c: '#ffd23f', bg: '#ffe3ae' },
  calm: { a: '#3b82c4', b: '#4fae7a', c: '#8b6fd0', bg: '#c9e4ff' },
};
export const SUN = `<g class="rays">${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M-4 -26 L0 -38 L4 -26Z" fill="#ffd23f" transform="rotate(${a})"/>`).join('')}</g><circle r="23" fill="#ffd23f" ${L}/><path d="M-12 -4 q4 -7 8 0 M4 -4 q4 -7 8 0 M-9 6 q9 10 18 0" fill="none" ${L}/>`;
export const MOON = `<circle r="24" fill="#e8ecff" ${L}/><path d="M-13 -3 q4 6 9 0 M4 -3 q4 6 9 0 M-5 10 q5 4 10 0" fill="none" ${L}/>`;
/** The sun turns, the moon rocks. */
export function alive(st: Stage2D, orb: SVGElement & { b: SVGElement }) {
  const rays = orb.querySelector('.rays');
  if (rays) st.loop(rays, [{ rotate: '0deg' }, { rotate: '45deg' }], 1500);
  else st.loop(orb.b, [{ rotate: '-8deg' }, { rotate: '8deg' }], 2400);
}

// ---------- one outline per idea (grade2.ts, and the grade 3 sketches) ----------
const dot = (x: number, y: number) => `<circle cx="${x}" cy="${y}" r="3.5" fill="${INK}"/>`;
export const IDEA: Record<string, [colour: string, outline: string, extra: string]> = {
  fish: ['#ff8a3c', 'M-30 0 C-18 -24 14 -20 22 -4 L36 -18 V18 L22 4 C14 20 -18 24 -30 0Z', dot(-17, -4)],
  cat: ['#f6b45e', 'M-24 -30 L-8 -18 H8 L24 -30 L26 -2 C32 34 -32 34 -26 -2Z', `${dot(-10, 0)}${dot(10, 0)}<path d="M-6 11 q6 6 12 0" fill="none" stroke="${INK}" stroke-width="2.5"/>`],
  house: ['#e8736b', 'M-24 26 V-4 L-32 -4 L0 -30 L32 -4 H24 V26Z', `<path d="M-7 26 V8 H7 V26" fill="#fff1d8" stroke="${INK}" stroke-width="2.5"/>`],
  apple: ['#e8413a', 'M0 -18 C12 -32 32 -20 28 2 C24 24 8 34 0 26 C-8 34 -24 24 -28 2 C-32 -20 -12 -32 0 -18Z', `<path d="M0 -18 Q0 -30 8 -34" fill="none" stroke="${INK}" stroke-width="3"/>`],
  tree: ['#4f8f46', 'M0 -34 L22 -8 H12 L30 14 H6 V30 H-6 V14 H-30 L-12 -8 H-22Z', ''],
  car: ['#d8423a', 'M-34 16 V-2 L-20 -4 L-10 -22 H14 L24 -4 L34 0 V16Z', `<circle cx="-18" cy="17" r="8" fill="${INK}"/><circle cx="18" cy="17" r="8" fill="${INK}"/>`],
  butterfly: ['#8b6fd0', 'M0 -10 C10 -34 40 -30 30 -6 C40 14 14 34 0 12 C-14 34 -40 14 -30 -6 C-40 -30 -10 -34 0 -10Z', `<path d="M0 -12 V18 M0 -12 L-8 -26 M0 -12 L8 -26" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`],
};
// ---------- grade 3 drawings ----------
const ANIMAL: Record<string, string> = {
  Turtle: `<path d="M-26 6 Q-22 -26 4 -26 Q28 -24 30 6Z" fill="#4f8f46" ${L}/><circle cx="-28" cy="-2" r="13" fill="#9fd57a" ${L}/>${eye(-32, -4)}${eye(-23, -4)}<path d="M-12 6 v10 M16 6 v10" stroke="#9fd57a" stroke-width="10" stroke-linecap="round"/>`,
  Elephant: `<ellipse cx="-20" cy="-6" rx="14" ry="18" fill="#c2cde2" ${L}/><ellipse cx="20" cy="-6" rx="14" ry="18" fill="#c2cde2" ${L}/><circle cy="-4" r="20" fill="#a9b8d4" ${L}/>${eye(-8, -9)}${eye(8, -9)}<path d="M0 0 q-3 20 13 19" fill="none" stroke="#a9b8d4" stroke-width="9" stroke-linecap="round"/>`,
  Bee: `<ellipse cx="-8" cy="-22" rx="11" ry="15" fill="#d8f1ff" ${L}/><ellipse cx="12" cy="-22" rx="11" ry="15" fill="#d8f1ff" ${L}/><ellipse rx="24" ry="18" fill="#ffd23f" ${L}/><path d="M2 -17 v34 M13 -14 v28" stroke="${INK}" stroke-width="6"/>${eye(-15, -3)}${eye(-5, -3)}`,
};
const wheel = (x: number, y = 26) => `<circle cx="${x}" cy="${y}" r="12" fill="${INK}"/><circle cx="${x}" cy="${y}" r="5" fill="#ffd766"/>`;
const MACHINE: Record<string, string> = {
  Bus: `<rect x="-56" y="-24" width="112" height="50" rx="12" fill="#ffb02e" ${L}/><g fill="#c9ecf7" ${L}><rect x="-46" y="-14" width="22" height="18"/><rect x="-16" y="-14" width="22" height="18"/><rect x="14" y="-14" width="30" height="18"/></g>${wheel(-32)}${wheel(32)}`,
  Shower: `<path d="M40 30 V-30 H0 V-18" fill="none" stroke="#8fa3b5" stroke-width="10" stroke-linejoin="round"/><path d="M-24 -4 Q-22 -18 0 -18 Q22 -18 24 -4Z" fill="#c9d3da" ${L}/><path d="M-14 6 v14 M0 8 v20 M14 6 v14" stroke="#4fb3ea" stroke-width="6" stroke-linecap="round" stroke-dasharray="6 8"/>`,
  Helicopter: `<path class="rotor" d="M-52 -34 H52" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M0 -34 V-20 M28 0 L62 -14 M-24 30 H26 M-12 22 V30 M14 22 V30" fill="none" stroke="${INK}" stroke-width="4"/><ellipse cy="2" rx="36" ry="23" fill="#e8413a" ${L}/><path d="M-30 -2 Q-24 -16 -6 -16 V6 H-30Z" fill="#c9ecf7" ${L}/>`,
};
const FIX_ICON = [
  `<circle cx="-4" cy="-5" r="17" fill="#c9ecf7" ${L}/><path d="M9 8 L22 22" stroke="#8a5a34" stroke-width="9" stroke-linecap="round"/><path d="M-12 -5 H4 M-4 -13 V3" fill="none" ${L}/>`,
  `<path d="M-18 -6 H18 L13 22 H-13Z" fill="#fffdf7" ${L}/><ellipse cy="-6" rx="18" ry="6" fill="#e8413a" ${L}/><circle cx="-6" cy="8" r="5" fill="#4fb3ea"/><circle cx="7" cy="14" r="4" fill="#62c24c"/>`,
  `<rect x="-22" y="-20" width="44" height="40" rx="4" fill="#bfe3ff" ${L}/><circle cx="-9" cy="-7" r="6" fill="#ffd23f"/><path d="M-22 20 L-6 0 L6 12 L13 5 L22 20Z" fill="#62c24c" ${L}/>`,
];
const PART: Record<string, string> = {
  House: `<path d="M-24 22 V-4 L0 -26 L24 -4 V22Z" fill="#f6b45e" ${L}/><path d="M-7 22 V6 H7 V22" fill="#fff1d8" ${L}/>`,
  Boat: `<path d="M-32 -2 H32 L20 18 H-20Z" fill="#d8423a" ${L}/><path d="M-30 24 q8 -6 15 0 t15 0 t15 0 t15 0" fill="none" stroke="#4fb3ea" stroke-width="4"/>`,
  Hat: `<rect x="-15" y="-22" width="30" height="34" rx="4" fill="#6D5BD0" ${L}/><path d="M-30 13 H30" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>`,
  Cactus: `<path d="M-7 24 V-22 Q0 -32 7 -22 V-4 H16 V-16 H23 V3 H7 V24Z M-7 6 H-22 V-12 H-15 V-1 H-7Z" fill="#62c24c" ${L}/>`,
  Cap: `<path d="M-24 8 Q-22 -22 4 -20 Q22 -18 22 8Z" fill="#3b82c4" ${L}/><path d="M18 8 H36" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>`,
  Torch: `<rect x="-24" y="-8" width="30" height="16" rx="4" fill="#8fa3b5" ${L}/><path d="M6 -14 L18 -18 V18 L6 14Z" fill="#c9d3da" ${L}/><path d="M20 -12 L34 -20 M22 0 H36 M20 12 L34 20" stroke="#f59e0b" stroke-width="4" stroke-linecap="round"/>`,
  Drum: `<path d="M-24 -10 V16 Q0 28 24 16 V-10Z" fill="#e8413a" ${L}/><ellipse cy="-10" rx="24" ry="9" fill="#f3d9a8" ${L}/><path d="M-16 0 L-6 18 L4 1 L14 18 L22 2" fill="none" stroke="#fffdf7" stroke-width="3"/>`,
  Apple: `<path d="M0 -12 C10 -24 28 -12 22 6 C18 22 6 26 0 20 C-6 26 -18 22 -22 6 C-28 -12 -10 -24 0 -12Z" fill="#e8413a" ${L}/><path d="M0 -12 Q0 -22 7 -25" fill="none" ${L}/>`,
  Chair: `<path d="M-16 -26 H-7 V0 H18 V10 H-16Z M-14 10 V24 M15 10 V24" fill="#c99150" ${L}/>`,
  Wheels: wheel(-15, 6) + wheel(15, 6) + `<path d="M-15 6 H15" stroke="#8fa3b5" stroke-width="5"/>`,
  Leaf: `<path d="M-24 18 C-26 -18 0 -30 26 -24 C24 8 2 24 -24 18Z" fill="#62c24c" ${L}/><path d="M-24 18 L16 -16" fill="none" ${L}/>`,
  Bell: `<path d="M-22 14 C-12 6 -16 -22 0 -22 C16 -22 12 6 22 14Z" fill="#ffd23f" ${L}/><circle cy="19" r="5" fill="#f59e0b" ${L}/><circle cy="-25" r="4" fill="#ffd23f" ${L}/>`,
  Bag: `<path d="M-12 -14 Q-12 -28 0 -28 Q12 -28 12 -14" fill="none" stroke="#8a5a34" stroke-width="5"/><rect x="-22" y="-16" width="44" height="40" rx="12" fill="#4fae7a" ${L}/><rect x="-13" y="4" width="26" height="14" rx="5" fill="#fffdf7" ${L}/>`,
  Umbrella: `<path d="M-30 0 Q-28 -28 0 -28 Q28 -28 30 0 Q20 -8 10 0 Q0 -8 -10 0 Q-20 -8 -30 0Z" fill="#8b6fd0" ${L}/><path d="M0 -4 V18 Q0 26 8 22" fill="none" ${L}/>`,
  Spoon: `<ellipse cy="-13" rx="12" ry="15" fill="#c9d3da" ${L}/><path d="M0 2 V24" stroke="#8fa3b5" stroke-width="8" stroke-linecap="round"/>`,
  Ball: `<circle r="22" fill="#fffdf7" ${L}/><path d="M0 -9 L9 -2 L5 9 H-5 L-9 -2Z M0 -9 V-22 M9 -2 L21 -7 M5 9 L13 18 M-5 9 L-13 18 M-9 -2 L-21 -7" fill="${INK}" stroke="${INK}" stroke-width="2"/>`,
  Bed: `<path d="M-30 22 V-18 H-22 V2 H28 V22 H22 V14 H-22 V22Z" fill="#c99150" ${L}/><rect x="-22" y="-6" width="50" height="12" rx="4" fill="#4fb3ea" ${L}/><rect x="-21" y="-13" width="16" height="9" rx="4" fill="#fffdf7" ${L}/>`,
  Balloon: `<ellipse cy="-8" rx="18" ry="21" fill="#e8413a" ${L}/><path d="M-4 13 h8 l-4 4Z M0 17 q7 5 0 10" fill="none" ${L}/><ellipse cx="-7" cy="-16" rx="4" ry="6" fill="#fff" opacity=".55"/>`,
  Brick: `<rect x="-28" y="-13" width="56" height="28" rx="3" fill="#c9604a" ${L}/><path d="M-28 1 H28 M-6 -13 V1 M10 1 V15" fill="none" ${L}/>`,
  Sock: `<path d="M-12 -24 H8 V4 Q22 10 18 20 Q12 28 -2 20 L-12 12Z" fill="#ff9a3c" ${L}/><path d="M-12 -16 H8 M-12 -9 H8" stroke="#fffdf7" stroke-width="3"/>`,
};
const drops = [-70, -34, 6, 46, 76].map((x, i) => `<path d="M${x} ${-44 + (i % 2) * 14} l-4 12" stroke="#4fb3ea" stroke-width="4" stroke-linecap="round"/>`).join('');
/** One design board per brief: its sky, ground, a friend to try it, and how the two ideas join. */
const BOARDS: Record<string, { sky: string; scene: string; who: string; join: [string, number, number, number][] }> = {
  floathome: { sky: '#c9ecf7', who: 'Panda', scene: `<path d="M-100 20 q20 -12 40 0 t40 0 t40 0 t40 0 t40 0 V56 H-100Z" fill="#8fd0ee" ${L}/>`, join: [['Boat', 0, 26, 1.7], ['House', 0, -12, 1.3]] },
  lightcap: { sky: '#3d3a6b', who: 'Dog', scene: `<path d="M-100 30 H100 V56 H-100Z" fill="#6b6590" ${L}/><g fill="#fff"><circle cx="-60" cy="-40" r="2"/><circle cx="30" cy="-48" r="2"/><circle cx="72" cy="-14" r="2"/></g>`, join: [['Cap', -6, -22, 1.5], ['Torch', 24, -24, 1]] },
  rollseat: { sky: '#e4f1dd', who: 'Cat', scene: `<path d="M-100 34 Q0 22 100 34 V56 H-100Z" fill="#d9c49a" ${L}/>`, join: [['Wheels', 6, 26, 1.4], ['Chair', 8, -8, 1.4]] },
  rainbag: { sky: '#cdd8e4', who: 'Turtle', scene: `<path d="M-100 34 H100 V56 H-100Z" fill="#9fb3a0" ${L}/>${drops}`, join: [['Umbrella', 12, -20, 1.4], ['Bag', 12, 20, 1.2]] },
  flybed: { sky: '#bfe3ff', who: 'Elephant', scene: `<g fill="#fff"><ellipse cx="-50" cy="34" rx="34" ry="12"/><ellipse cx="50" cy="40" rx="40" ry="12"/></g>`, join: [['Balloon', 8, -26, 1.3], ['Bed', 8, 22, 1.3]] },
};
const catPic = (x: number, y: number, k: number, body: string) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="${IDEA.cat[1]}" fill="${body}" ${L}/>${IDEA.cat[2]}</g>`;
const paperSheet = (fill: string) => `<rect x="-106" y="-66" width="212" height="132" rx="8" fill="${fill}"/>`;
const hill = (fill: string) => `<path d="M-106 36 Q0 20 106 36 V66 H-106Z" fill="${fill}" ${L}/>`;
const at2 = (x: number, y: number, k: number, markup: string) => `<g transform="translate(${x} ${y}) scale(${k})">${markup}</g>`;
const flowers = (xs: number[]) => xs.map((x, i) => `<path d="M${x} 52 V30" stroke="#4f8f46" stroke-width="4"/><circle cx="${x}" cy="28" r="9" fill="${['#ff7a8a', '#ffd23f', '#b58be0'][i % 3]}" ${L}/><circle cx="${x}" cy="28" r="3" fill="#fffdf7"/>`).join('');
/** A sketch drawn with any mix of the four changes. */
const SKETCH: Record<string, (has: (change: string) => boolean) => string> = {
  cat: has => paperSheet(has('Put a dark cat on light paper') ? '#fff4cf' : '#c9a883')
    + catPic(0, 8, has('Make the cat tiny') ? 0.4 : has('Make the cat bigger') ? 1.6 : 0.9, has('Put a dark cat on light paper') ? '#4a3830' : '#c9a06a')
    + (has('Hide it behind a tree') ? at2(6, 6, 2, THING.tree) : ''),
  night: has => {
    const sky = has('Colour the sky dark blue') ? '#2e3566' : has('Colour the sky yellow') ? '#ffd23f' : '#bfe3ff';
    return paperSheet(sky) + hill('#7cae62') + at2(30, 20, 1, THING.barn)
      + (has('Add a moon and stars') ? `<circle cx="-62" cy="-32" r="18" fill="#f4f1d0"/><circle cx="-54" cy="-38" r="14" fill="${sky}"/><g fill="#fff" stroke="${INK}"><circle cx="-10" cy="-42" r="4"/><circle cx="60" cy="-48" r="4"/><circle cx="84" cy="-12" r="4"/></g>` : '')
      + (has('Add a bright sun') ? at2(70, -30, 1, SUN) : '');
  },
  rocket: has => {
    const y = has('Park it on the ground') ? 24 : -4;
    return paperSheet('#e4e0f4') + hill('#c9a883')
      + (has('Draw speed lines behind it') ? '<path d="M-40 6 V50 M-22 30 V58 M22 30 V58 M40 6 V50" stroke="#6b6590" stroke-width="5" stroke-linecap="round"/>' : '')
      + (has('Add long flames') ? `<path d="M-10 ${y + 24} Q-14 ${y + 54} 0 ${y + 74} Q14 ${y + 54} 10 ${y + 24}Z" fill="#ff9a3c" ${L}/>` : '')
      + at2(0, y, 1.3, THING.rocket)
      + (has('Give it a sleepy face') ? at2(0, y, 1, `<path d="M-10 8 h7 M3 8 h7 M-3 17 h6" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/><text x="24" y="-18" font-size="18">z</text>`) : '');
  },
  garden: has => {
    const picture = paperSheet('#dff3fb') + hill('#8fd06e')
      + (has('Rub out the plants') ? '' : flowers([-50, 30]) + (has('Add more flowers') ? flowers([-86, -18, 62, 92, 4]) : ''))
      + (has('Draw bees and butterflies') ? at2(-46, -24, 0.8, ANIMAL.Bee) + at2(40, -30, 0.8, `<path d="${IDEA.butterfly[1]}" fill="#8b6fd0" ${L}/>${IDEA.butterfly[2]}`) : '');
    return has('Colour it all grey') ? `<g style="filter:grayscale(1)">${picture}</g>` : picture;
  },
  storm: has => paperSheet('#d3e2ee')
    + (has('Add a smiling sun') ? at2(60, -30, 1, SUN) : '')
    + (has('Add dark clouds') ? '<g fill="#55607a"><ellipse cx="-52" cy="-40" rx="40" ry="18"/><ellipse cx="-20" cy="-48" rx="28" ry="18"/><ellipse cx="44" cy="-42" rx="42" ry="17"/></g>' : '')
    + (has('Make the water flat')
      ? `<path d="M-106 26 H106 V66 H-106Z" fill="#4fb3ea" ${L}/>`
      : has('Draw big waves')
        ? `<path d="M-106 30 C-90 -18 -50 -14 -48 8 C-56 0 -68 4 -64 20 C-44 34 -26 -22 14 -18 C38 -14 40 6 30 12 C28 0 12 2 16 20 C40 36 56 -6 106 -2 V66 H-106Z" fill="#3b82c4" ${L}/>`
        : `<path d="M-106 24 q26 -12 53 0 t53 0 t53 0 t53 0 V66 H-106Z" fill="#4fb3ea" ${L}/>`)
    + at2(-2, 14, 0.9, THING.boat),
};
/** Splits a change into lines that fit its card. */
const lines = (text: string) => text.split(' ').reduce<string[]>((all, w) => {
  const last = all[all.length - 1];
  if (last && `${last} ${w}`.length <= 15) all[all.length - 1] = `${last} ${w}`;
  else all.push(w);
  return all;
}, []);

// ---------- Explore ----------
interface Page { st: Stage2D; ctx: ToyContext; say: Say; pip: Hoho }
/** Cheers once, then keeps saying the line. */
function finisher({ st, ctx, say, pip }: Page, x: number, y: number) {
  let finished = false;
  return (line: string, complete: boolean) => {
    if (complete && !finished) { finished = true; st.win(x, y, pip); ctx.sfx.success(); ctx.celebrate(); }
    say(line);
  };
}

/** Grade 3: mix an animal and a machine, then improve the sketch. */
function designExplore(page: Page, set: Explore3) {
  const { st, ctx, say } = page;
  const tell = finisher(page, 200, 106);
  const sheet = st.g(200, 106);
  const paper = card(st, sheet, 222, 172);
  paper.style.transition = 'fill .6s';
  const back = st.g(0, 0, sheet), mix = st.g(0, 0, sheet);
  mix.classList.add('mi-pop');
  let animal: string | null = null, machine: string | null = null, busy = false;
  const fixed = set.fixes.map(() => false);
  const dress = () => {
    mix.style.transition = 'transform .6s cubic-bezier(.34,1.56,.64,1), filter .8s';
    mix.style.filter = fixed[1] ? '' : 'grayscale(1)';
    mix.style.transform = `scale(${fixed[0] ? 1.35 : 0.75})`;
    paper.style.fill = fixed[2] ? '#bfe3ff' : '#fffdf7';
    back.replaceChildren();
    if (fixed[2]) popUp(st, art(st, back, `<circle cx="-78" cy="-52" r="16" fill="#ffd23f" ${L}/><path d="M-106 52 Q-30 34 40 54 T106 48 V80 H-106Z" fill="#b9dc7a" ${L}/>`).b);
  };
  async function build() {
    mix.replaceChildren();
    if (!animal || !machine) {
      popUp(st, art(st, mix, animal ? ANIMAL[animal] : MACHINE[machine!]).b);
      return say(set.other);
    }
    busy = true;
    const a = animal, m = machine;
    const left = art(st, mix, ANIMAL[a], -90, 0), right = art(st, mix, MACHINE[m], 90, 0);
    dress();
    await Promise.all([st.go(left, 0, 0, { ms: 550, ease: 'ease-in' }), st.go(right, 0, 0, { ms: 550, ease: 'ease-in' })]);
    if (!st.alive()) return;
    st.burst(200, 106, ['#fff', '#ffd766'], 10);
    left.remove();
    right.remove();
    const body = art(st, mix, MACHINE[m], 0, 14);
    art(st, mix, ANIMAL[a], m === 'Shower' ? -22 : 0, m === 'Shower' ? 34 : -38, 0.9);
    popUp(st, mix);
    const rotor = body.querySelector<SVGElement>('.rotor');
    if (rotor) {
      rotor.style.transformOrigin = 'center';
      rotor.style.transformBox = 'fill-box';
      st.loop(rotor, [{ scale: '1 1' }, { scale: '.2 1' }], 220);
    } else st.loop(body.b, [{ translate: '0 0' }, { translate: '0 -4px' }], 500);
    say(`A new design: the ${a.toLowerCase()} ${m.toLowerCase()}. ${set.better}`);
    busy = false;
  }
  const animals = set.animals.map((n, i) => pic(st, 44, 86 + i * 62, 70, 58, n, 'line', () => {
    if (busy) return;
    ctx.sfx.tick();
    animal = n;
    only(animals, i);
    void build();
  }, b => { card(st, b, 68, 56); art(st, b, ANIMAL[n], 0, 3, 0.75); }));
  const machines = set.machines.map((n, i) => pic(st, 356, 86 + i * 62, 70, 58, n, 'tick', () => {
    if (busy) return;
    ctx.sfx.tick();
    machine = n;
    only(machines, i);
    void build();
  }, b => { card(st, b, 68, 56); art(st, b, MACHINE[n], 0, 0, 0.5); }));
  const fixes = set.fixes.map((f, i) => pic(st, 122 + i * 80, 252, 72, 70, f.name, 'fix', () => {
    if (busy) return;
    if (!animal || !machine) return say(set.first);
    fixed[i] = !fixed[i];
    press(fixes[i], fixed[i]);
    ctx.sfx.tick();
    dress();
    const all = fixed.every(Boolean);
    tell(all ? set.done : fixed[i] ? f.fact : set.compare, all);
  }, b => { card(st, b, 70, 68); art(st, b, FIX_ICON[i], 0, -8, 0.8); label(st, b, 28, f.name, 12); }));
  dress();
  say(set.intro);
}

/** Grade 3; grades 1 and 2 are in grade1.ts and grade2.ts. */
export function sceneExplore(el: HTMLElement, ctx: ToyContext, set: ExploreAll): View {
  const out = h('p', { class: 'flex-1 text-center font-display font-bold text-lg min-h-14', role: 'verdict' });
  out.setAttribute('aria-live', 'polite');
  const hear = button('🔊', () => { void ctx.speech.speak(out.textContent ?? '').catch(() => {}); }, 'bg-white border-2 border-slate-300 text-xl rounded-full', 'speak');
  hear.setAttribute('aria-label', 'Hear it again');
  const st = createStage();
  const say: Say = text => {
    if (!st.alive()) return;
    out.textContent = text;
    if (ctx.autoRead) void ctx.speech.speak(text).catch(() => {});
  };
  room(st, '#f7efd6', '#e3c79a');
  designExplore({ st, ctx, say, pip: guide(st) }, set[3]);
  const root = h('div', { class: COLUMN }, h('div', {}, st.root), h('div', { class: 'flex items-center gap-2' }, out, hear));
  el.append(root);
  return { destroy: () => { st.destroy(); root.remove(); } };
}

// ---------- Challenge ----------
interface Scene { st: Stage2D; ctx: ToyContext; say: Say; pip: Hoho; busy: () => boolean }
/** `has`: something to check yet? `act` plays out one Check; on a first wrong try it must leave the scene ready again. */
interface Play { has(): boolean; answer(): MoodBoardAnswer; act(correct: boolean, tries: number): Promise<void>; reset(): void }

function challenge(el: HTMLElement, ctx: ToyContext, sky: string, right: (a: MoodBoardAnswer) => boolean, build: (s: Scene) => Play): Answer {
  const st = createStage();
  const out = h('p', { class: 'text-center font-display font-bold text-lg min-h-14', role: 'say' });
  out.setAttribute('aria-live', 'polite');
  const say: Say = text => { if (st.alive()) out.textContent = text; }; // Challenge never speaks on its own
  const root = h('div', { class: COLUMN }, st.root, out);
  el.append(root);
  room(st, sky);
  const pip = guide(st);
  let busy = false, tries = 0, acting = Promise.resolve();
  const play = build({ st, ctx, say, pip, busy: () => busy });
  return {
    getAnswer: () => {
      if (!play.has()) return null;
      const answer = play.answer(), correct = right(answer);
      if (!correct) tries++;
      busy = true;
      say('');
      pip.mood('calm');
      // A first wrong try leaves a second one: unlock once the scene has finished.
      acting = play.act(correct, tries).then(() => { if (!correct && tries < 2) busy = false; });
      return answer;
    },
    hasAnswer: play.has,
    settle: () => acting,
    reset: () => { play.reset(); say(''); pip.mood('calm'); busy = false; },
    destroy: () => { st.destroy(); root.remove(); },
  };
}
const sameSet = (a: string[], b: string[]) => a.length === b.length && b.every(x => a.includes(x));

/** Where on the page a finger is, when the browser can tell. */
export function at(st: Stage2D, ev: MouseEvent) {
  const m = st.svg.getScreenCTM?.();
  return m && ev.clientX ? new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse()) : null;
}

/** Choose n pictures: one more swaps out the oldest. */
function choose(ctx: ToyContext, n: number, busy: () => boolean, changed?: (got: number[]) => void) {
  const got: number[] = [];
  const els: Element[] = [];
  const paint = () => { els.forEach((e, i) => press(e, got.includes(i))); changed?.(got); };
  return {
    got, els,
    tap(i: number) {
      if (busy()) return;
      const k = got.indexOf(i);
      if (k >= 0) got.splice(k, 1);
      else { got.push(i); if (got.length > n) got.shift(); }
      ctx.sfx.tick();
      paint();
    },
    clear() { got.length = 0; paint(); },
  };
}

interface Picking { n: number; values: string[]; cheer: () => void; wrongSay?: string }
/** The shared end of the two "tap the right pictures" games. */
function picking(s: Scene, q: MoodBoardQuestion, ch: ReturnType<typeof choose>, { n, values, cheer }: Picking): Play {
  return {
    has: () => ch.got.length === n,
    answer: () => ch.got.map(i => values[i]),
    async act(correct, tries) {
      if (correct) { cheer(); s.say(`Yes! ${q.note}`); return; }
      sad(s.st, s.pip);
      s.say(q.tip);
      if (tries >= 2) return;
      await s.st.wait(1400);
      ch.clear();
      s.pip.mood('calm');
    },
    reset: () => ch.clear(),
  };
}

/** Grade 3: which two ideas make the design? */
function combine(el: HTMLElement, q: Kind<'combine'>, ctx: ToyContext): Answer {
  return challenge(el, ctx, '#dff3d8', a => sameSet(a as string[], q.right), s => {
    const { st, pip } = s;
    const plan = BOARDS[q.topic];
    const board = st.g(200, 190);
    card(st, board, 208, 120, plan.sky);
    art(st, board, plan.scene);
    art(st, board, friend(plan.who, 'calm', 0.34), -66, 44);
    const built = st.g(0, 0, board);
    const names = q.options.map(words);
    const ch = choose(ctx, 2, s.busy, got => {
      built.replaceChildren();
      got.forEach((i, k) => popUp(st, art(st, built, PART[names[i]], k ? 58 : 6, -2, 1.1).b));
    });
    names.forEach((n, i) => ch.els.push(pic(st, 62 + i * 92, 58, 80, 86, n, 'choice', () => ch.tap(i), b => {
      card(st, b, 78, 84);
      art(st, b, PART[n], 0, -8, 0.9);
      label(st, b, 34, n);
    })));
    return picking(s, q, ch, {
      n: 2, values: q.options,
      cheer: () => {
        built.replaceChildren();
        plan.join.forEach(([n, x, y, k], j) => { void st.go(art(st, built, PART[n], j ? 110 : -110, y, k), x + 20, y, { s: k, ms: 700, delay: j * 250 }); });
        st.loop(built, [{ translate: '0 -3px' }, { translate: '0 4px' }], 900);
        st.win(220, 180, pip);
      },
    });
  });
}

/** Grade 3: try changes on the sketch, keep the two that help. */
function improve(el: HTMLElement, q: Kind<'improve'>, ctx: ToyContext): Answer {
  return challenge(el, ctx, '#f7efd6', a => sameSet(a as string[], q.right), s => {
    const { st, pip } = s;
    const draw = (holder: Element, changes: string[]) => { holder.innerHTML = SKETCH[q.topic](change => changes.includes(change)); };
    const sheet = st.g(200, 84);
    card(st, sheet, 224, 146, '#c99150');
    const view = st.g(0, 0, sheet);
    draw(view, []);
    const ch = choose(ctx, 2, s.busy, got => {
      draw(view, got.map(i => q.options[i]));
      st.play(view, [{ opacity: 0.3 }, { opacity: 1 }], { duration: 400 });
    });
    q.options.forEach((change, i) => ch.els.push(pic(st, 62 + i * 92, 211, 86, 104, change, 'choice', () => ch.tap(i), b => {
      card(st, b, 84, 102);
      const thumb = st.g(0, -21, b);
      st.place(thumb, 0, -21, 0, 0.34);
      draw(thumb, [change]);
      lines(change).forEach((line, n) => label(st, b, 16 + n * 13, line, 11));
    })));
    return picking(s, q, ch, {
      n: 2, values: q.options,
      cheer: () => {
        st.play(view, [{ scale: '1' }, { scale: '1.08' }, { scale: '1' }], { duration: 600 });
        st.win(200, 88, pip);
      },
    });
  });
}

/** Grade 3; the games of grades 1 and 2 are in grade1.ts and grade2.ts. */
export function sceneChallenge(el: HTMLElement, q: Extract<MoodBoardQuestion, { kind: 'combine' | 'improve' }>, ctx: ToyContext): Answer {
  return q.kind === 'combine' ? combine(el, q as Kind<'combine'>, ctx) : improve(el, q as Kind<'improve'>, ctx);
}
