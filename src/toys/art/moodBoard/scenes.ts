// Mood Board as pop-up book scenes (approved mockup phase2-moodboard-popup.html). Explore uses the pack's
// explore set, Challenge the question. Drawings are keyed by the words in the question, so no pack is bundled.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { Explore1, Explore2, Explore3, ExploreAll, MoodBoardAnswer, MoodBoardQuestion } from '../../../packs/art/moodBoard';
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

const rnd = (n: number) => Math.floor(Math.random() * n);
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
function art(st: Stage2D, parent: Element, markup: string, x = 0, y = 0, k = 1) {
  const o = st.g(x, y, parent);
  st.place(o, x, y, 0, k);
  const b = st.paper(st.el('g', { class: 'mi-pop' }, o));
  b.innerHTML = markup;
  return Object.assign(o, { b });
}
function popUp(st: Stage2D, e: Element, delay = 0) {
  st.play(e, [{ scale: '1 0', rotate: '-4deg' }, { scale: '1 1', rotate: '0deg' }], { duration: 620, delay, easing: 'cubic-bezier(.3,1.7,.5,1)', fill: 'backwards' });
}
function card(st: Stage2D, parent: Element, w: number, ht: number, fill = '#fffdf7') {
  return st.paper(st.el('rect', { x: -w / 2, y: -ht / 2, width: w, height: ht, rx: 12, fill, stroke: INK, 'stroke-width': 2.5 }, parent));
}
const label = (st: Stage2D, parent: Element, y: number, text: string, size = 13) => st.el('text', { y, 'font-size': size, fill: INK }, parent, text);
/** The picture is the button. The chosen one glows in its own shape. */
function pic(st: Stage2D, x: number, y: number, w: number, ht: number, name: string, role: string, fn: (ev: Event) => void, draw: (b: SVGElement) => void, parent: Element = st.svg) {
  const o = st.g(x, y, parent);
  draw(st.el('g', {}, o));
  st.el('rect', { x: -w / 2, y: -ht / 2, width: w, height: ht, fill: 'transparent' }, o);
  o.classList.add('tm-pick');
  o.dataset.role = role;
  o.setAttribute('aria-pressed', 'false');
  return tap(o, name, fn) as Piece;
}
const press = (e: Element, on: boolean) => e.setAttribute('aria-pressed', String(on));
const only = (all: Element[], one: number) => all.forEach((e, i) => press(e, i === one));

// ---------- grade 1 drawings ----------
const eye = (x: number, y: number) => `<ellipse cx="${x}" cy="${y}" rx="3.6" ry="4.8" fill="${INK}"/><circle cx="${x + 1.2}" cy="${y - 1.8}" r="1.5" fill="#fff"/>`;
/** A colour slot: grey paper in Explore until a feeling is chosen, its own colour in Challenge. */
const c = (slot: string, own: string) => `style="fill:var(--${slot},${own});transition:fill .8s"`;
const THING: Record<string, string> = {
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
const THING_OF: Record<string, string> = {
  '🐠': 'fish', '🐚': 'shell', '🐙': 'octopus', '⛵': 'boat', '🐄': 'cow', '🐔': 'chicken', '🚜': 'tractor', '🌽': 'corn',
  '🚀': 'rocket', '🪐': 'planet', '👩‍🚀': 'astronaut', '🛰️': 'satellite', '🍄': 'mushroom', '🦉': 'owl', '🦌': 'deer', '🐿️': 'squirrel',
};
const COLOUR: Record<string, string> = { '🔴': '#e8413a', '🟠': '#ff9a3c', '🟡': '#ffd23f', '🔵': '#3b82c4', '🟢': '#4fae7a', '🟣': '#8b6fd0' };
const BLOB = (fill: string) => `<path d="M-2 -23 C10 -30 14 -16 22 -12 C32 -4 20 4 22 14 C18 28 6 18 -4 23 C-18 28 -16 12 -23 6 C-32 -8 -16 -10 -16 -18 C-14 -26 -8 -20 -2 -23Z" fill="${fill}" ${L}/><ellipse cx="-8" cy="-10" rx="6" ry="4" fill="#fff" opacity=".6"/>`;
/** [thing, x, y, scale] inside a 248 x 168 picture. */
const SCENES: Record<string, [sky: string, things: [string, number, number, number][]]> = {
  sea: ['#dff3fb', [['boat', 52, -30, 1.1], ['fish', -40, 22, 1.2], ['fish', 34, 48, 0.9], ['shell', -92, 58, 0.9]]],
  farm: ['#eef6d4', [['barn', -52, -4, 1.5], ['cow', 46, 32, 1.1], ['corn', 102, 30, 1], ['corn', -102, 44, 0.9]]],
  space: ['#e4e0f4', [['rocket', -16, 4, 1.5], ['planet', 72, -34, 1.1], ['star', -82, -42, 0.9], ['star', 62, 46, 0.7], ['star', -76, 42, 0.6]]],
  forest: ['#e4f1dd', [['tree', -78, 8, 1.6], ['tree', 76, 0, 1.4], ['owl', 2, -22, 1.1], ['mushroom', -20, 48, 1], ['mushroom', 30, 52, 0.7]]],
};
const BACK: Record<string, string> = {
  sea: `<path d="M-72 0 q18 -12 36 0 t36 0 t36 0 t36 0 V52 H-72Z" fill="#8fd0ee" ${L}/>`,
  farm: `<path d="M-72 14 Q-20 -10 72 8 V52 H-72Z" fill="#b9dc7a" ${L}/><path d="M-66 8 H66 M-54 -2 V24 M-18 -2 V24 M18 -2 V24 M54 -2 V24" fill="none" stroke="#8a5a34" stroke-width="4"/>`,
  space: `<rect x="-72" y="-54" width="144" height="106" rx="8" fill="#3d3a6b"/><g fill="#fff"><circle cx="-48" cy="-30" r="2"/><circle cx="30" cy="-40" r="2"/><circle cx="54" cy="6" r="2"/><circle cx="-20" cy="20" r="2"/></g>`,
  forest: `<path d="M-72 20 Q0 -4 72 20 V52 H-72Z" fill="#7cae62" ${L}/><path d="M-56 16 V-36 M52 16 V-36" stroke="#8a5a34" stroke-width="10" stroke-linecap="round"/>`,
};
const FEEL: Record<string, { a: string; b: string; c: string; bg: string }> = {
  happy: { a: '#e8413a', b: '#ff9a3c', c: '#ffd23f', bg: '#ffe3ae' },
  calm: { a: '#3b82c4', b: '#4fae7a', c: '#8b6fd0', bg: '#c9e4ff' },
};
const SUN = `<g class="rays">${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M-4 -26 L0 -38 L4 -26Z" fill="#ffd23f" transform="rotate(${a})"/>`).join('')}</g><circle r="23" fill="#ffd23f" ${L}/><path d="M-12 -4 q4 -7 8 0 M4 -4 q4 -7 8 0 M-9 6 q9 10 18 0" fill="none" ${L}/>`;
const MOON = `<circle r="24" fill="#e8ecff" ${L}/><path d="M-13 -3 q4 6 9 0 M4 -3 q4 6 9 0 M-5 10 q5 4 10 0" fill="none" ${L}/>`;
/** The sun turns, the moon rocks. */
function alive(st: Stage2D, orb: SVGElement & { b: SVGElement }) {
  const rays = orb.querySelector('.rays');
  if (rays) st.loop(rays, [{ rotate: '0deg' }, { rotate: '45deg' }], 1500);
  else st.loop(orb.b, [{ rotate: '-8deg' }, { rotate: '8deg' }], 2400);
}

// ---------- grade 2 drawings: one outline per idea, made in different ways ----------
const dot = (x: number, y: number) => `<circle cx="${x}" cy="${y}" r="3.5" fill="${INK}"/>`;
const IDEA: Record<string, [colour: string, outline: string, extra: string]> = {
  fish: ['#ff8a3c', 'M-30 0 C-18 -24 14 -20 22 -4 L36 -18 V18 L22 4 C14 20 -18 24 -30 0Z', dot(-17, -4)],
  cat: ['#f6b45e', 'M-24 -30 L-8 -18 H8 L24 -30 L26 -2 C32 34 -32 34 -26 -2Z', `${dot(-10, 0)}${dot(10, 0)}<path d="M-6 11 q6 6 12 0" fill="none" stroke="${INK}" stroke-width="2.5"/>`],
  house: ['#e8736b', 'M-24 26 V-4 L-32 -4 L0 -30 L32 -4 H24 V26Z', `<path d="M-7 26 V8 H7 V26" fill="#fff1d8" stroke="${INK}" stroke-width="2.5"/>`],
  apple: ['#e8413a', 'M0 -18 C12 -32 32 -20 28 2 C24 24 8 34 0 26 C-8 34 -24 24 -28 2 C-32 -20 -12 -32 0 -18Z', `<path d="M0 -18 Q0 -30 8 -34" fill="none" stroke="${INK}" stroke-width="3"/>`],
  tree: ['#4f8f46', 'M0 -34 L22 -8 H12 L30 14 H6 V30 H-6 V14 H-30 L-12 -8 H-22Z', ''],
  car: ['#d8423a', 'M-34 16 V-2 L-20 -4 L-10 -22 H14 L24 -4 L34 0 V16Z', `<circle cx="-18" cy="17" r="8" fill="${INK}"/><circle cx="18" cy="17" r="8" fill="${INK}"/>`],
  butterfly: ['#8b6fd0', 'M0 -10 C10 -34 40 -30 30 -6 C40 14 14 34 0 12 C-14 34 -40 14 -30 -6 C-40 -30 -10 -34 0 -10Z', `<path d="M0 -12 V18 M0 -12 L-8 -26 M0 -12 L8 -26" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`],
};
const IDEA_OF: Record<string, string> = { '🐱': 'cat', '🏠': 'house', '🌳': 'tree', '🚗': 'car', '🦋': 'butterfly', '🍎': 'apple' };
let clips = 0;
function made(st: Stage2D, parent: Element, id: string, way: string): SVGElement {
  const [fill, d, extra] = IDEA[id], o = st.el('g', { class: 'mi-pop' }, parent), k = `mb-cp${++clips}`;
  const clip = `<clipPath id="${k}"><path d="${d}"/></clipPath>`;
  const ways: Record<string, () => string> = {
    paint: () => `<path d="${d}" fill="${fill}" ${L}/>${clip}<path clip-path="url(#${k})" d="M-34 -12 Q0 -26 34 -8 M-34 8 Q0 -4 34 14" fill="none" stroke="#fff" opacity=".45" stroke-width="7" stroke-linecap="round"/>${extra}`,
    clay: () => `<path d="${d}" fill="${fill}" stroke="${fill}" stroke-width="12" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${INK}" opacity=".25" stroke-width="3" transform="translate(1 3) scale(.93)"/><g fill="#fff" opacity=".35"><ellipse cx="-12" cy="-10" rx="8" ry="5"/><circle cx="10" cy="14" r="4"/></g>${extra}`,
    'torn paper': () => `${clip}<path d="${d}" fill="#fffdf7" stroke="#fffdf7" stroke-width="7" stroke-dasharray="4 3"/><g clip-path="url(#${k})"><path d="M-40 -40 H4 L-6 -14 L8 8 L-4 40 H-40Z" fill="${fill}"/><path d="M4 -40 H40 V6 L18 0 L8 8 L-6 -14Z" fill="#ffd23f"/><path d="M8 8 L18 0 L40 6 V40 H-4Z" fill="#4fb3ea"/></g>${extra}`,
    printing: () => `<g transform="translate(5 4)" opacity=".3"><path d="${d}" fill="${fill}"/></g>${clip}<path d="${d}" fill="${fill}" opacity=".85"/><g clip-path="url(#${k})" fill="#fffdf7">${Array.from({ length: 30 }, (_, i) => `<circle cx="${-30 + (i % 6) * 12 + (Math.floor(i / 6) % 2) * 6}" cy="${-28 + Math.floor(i / 6) * 13}" r="2.2"/>`).join('')}</g>${extra}`,
    chalk: () => `<rect x="-42" y="-36" width="84" height="72" rx="6" fill="#2f4a42"/><path d="${d}" fill="none" stroke="#f5f1e4" stroke-width="3.5" stroke-dasharray="9 3" stroke-linecap="round"/><g style="filter:invert(.92)">${extra.replace(/fill="#fff1d8"/g, 'fill="none"')}</g>`,
    line: () => `<path d="${d}" fill="#fffdf7" ${L}/>${extra}`,
  };
  o.innerHTML = ways[way]();
  return o;
}
const TOOL: Record<string, string> = {
  Idea: `<path d="M-9 12 C-9 4 -20 -2 -20 -14 C-20 -26 -10 -32 0 -32 C10 -32 20 -26 20 -14 C20 -2 9 4 9 12Z" fill="#ffd23f" ${L}/><path d="M-8 18 H8 M-6 25 H6" fill="none" ${L}/>`,
  Sketch: `<path d="M-22 22 L-18 8 L14 -26 L26 -15 L-7 20Z" fill="#ffcf3f" ${L}/><path d="M-22 22 L-18 8 L-7 20Z" fill="#f3d9a8" ${L}/><path d="M9 -21 L21 -10" fill="none" ${L}/>`,
  Colour: `<path d="M20 -28 L28 -20 L2 8 L-7 0Z" fill="#8a5a34" ${L}/><path d="M-7 0 L2 8 C-2 26 -18 24 -28 24 C-20 16 -22 2 -7 0Z" fill="#e8413a" ${L}/>`,
  Show: `<rect x="-28" y="-26" width="56" height="52" rx="5" fill="#d9a441" ${L}/><rect x="-18" y="-16" width="36" height="32" fill="#fffdf7" ${L}/><path d="M-14 12 L-4 -2 L3 8 L8 2 L15 12Z" fill="#62c24c"/>`,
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

/** Grade 1: pick a picture, then pour in a feeling. */
function paintExplore(page: Page, set: Explore1) {
  const { st, ctx, say } = page;
  const tell = finisher(page, 200, 100);
  art(st, st.svg, `<path d="M-96 96 L-60 -40 M96 96 L60 -40" fill="none" stroke="#8a5a34" stroke-width="9" stroke-linecap="round"/>`, 200, 128);
  const frame = st.g(200, 108);
  card(st, frame, 264, 184, '#c99150');
  const paper = st.el('rect', { x: -124, y: -84, width: 248, height: 168, rx: 6, fill: '#fffdf7' }, frame);
  paper.style.transition = 'fill .8s';
  const scene = st.g(0, 0, frame), sky = st.g(0, 0, frame);
  let subject: string | null = null, feel: string | null = null;
  let things: (SVGElement & { b: SVGElement })[] = [];
  const subjects = new Set<string>(), feelings = new Set<string>();
  const done = () => subjects.size >= 2 && feelings.size === set.feelings.length;
  const dress = () => {
    const p = feel ? FEEL[feel] : null;
    for (const k of ['a', 'b', 'c'] as const) scene.style.setProperty(`--${k}`, p ? p[k] : '#f4efe2');
    paper.style.fill = p ? p.bg : '#fffdf7';
    sky.replaceChildren();
    things.forEach(t => t.b.getAnimations?.().forEach(a => a.cancel()));
    if (!p) return;
    const orb = art(st, sky, feel === 'happy' ? SUN : MOON, 88, -48, 0.9);
    popUp(st, orb.b);
    alive(st, orb);
    things.forEach((t, i) => feel === 'happy'
      ? st.play(t.b, [{ translate: '0 0' }, { translate: '0 -11px', scale: '1.05 .96' }], { duration: 330, delay: i * 90, iterations: Infinity, direction: 'alternate' })
      : st.play(t.b, [{ rotate: '-4deg', translate: '-4px 0' }, { rotate: '4deg', translate: '4px 0' }], { duration: 2200, delay: i * 300, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' }));
  };
  const tiles = set.subjects.map((s, i) => pic(st, 112 + i * 74, 258, 64, 60, s.name, 'line', () => {
    ctx.sfx.tick();
    subject = s.id;
    subjects.add(s.id);
    only(tiles, i);
    scene.replaceChildren();
    things = SCENES[s.id][1].map(([t, x, y, k], j) => { const o = art(st, scene, THING[t], x, y, k); popUp(st, o.b, j * 110); return o; });
    dress();
    tell(done() ? `${s.name}. ${set.done}` : `${s.name}. ${set.pour}`, done());
  }, b => { card(st, b, 60, 56, SCENES[s.id][0]); art(st, b, THING[SCENES[s.id][1][0][0]], 0, 2, 0.75); }));
  const pots = set.feelings.map((f, i) => pic(st, i ? 368 : 32, 108, 56, 88, f.pot, 'tick', () => {
    if (!subject) return say(set.first);
    ctx.sfx.tick();
    feel = f.id;
    feelings.add(f.id);
    only(pots, i);
    const p = FEEL[f.id];
    for (let n = 0; n < 7; n++) {
      const d = st.g(i ? 368 : 32, 70);
      st.el('circle', { r: 7, fill: [p.a, p.b, p.c][n % 3] }, d);
      void st.go(d, 110 + rnd(180), 50 + rnd(110), { ms: 550, delay: n * 50, ease: 'ease-in' })
        .then(() => st.go(d, d._p[0], d._p[1], { s: 4, ms: 200 })).then(() => d.remove());
    }
    void st.wait(450).then(() => { if (st.alive()) dress(); });
    tell(done() ? `${f.fact} ${set.done}` : f.fact, done());
  }, b => {
    const p = FEEL[f.id];
    art(st, b, `<path d="M-22 -8 H22 L16 36 H-16Z" fill="#fffdf7" ${L}/><ellipse cy="-8" rx="22" ry="7" fill="${p.a}" ${L}/><circle cx="-8" cy="8" r="6" fill="${p.b}"/><circle cx="8" cy="18" r="6" fill="${p.c}"/>`);
    art(st, b, f.id === 'happy' ? SUN : MOON, 0, -30, 0.5);
  }));
  say(set.intro);
}

/** Grade 2: tap the four tools in order to plan a fish picture. */
function planExplore(page: Page, set: Explore2) {
  const { st, ctx, say, pip } = page;
  const easel = st.g(214, 112);
  card(st, easel, 210, 160);
  const hang = st.g(0, 0, easel), work = st.g(0, 0, easel);
  let step = 0, busy = false;
  const tools = set.steps.map((s, i) => pic(st, 116 + i * 74, 258, 66, 66, s.name, 'next', () => { void run(i); }, b => { card(st, b, 60, 60); art(st, b, TOOL[s.name], 0, 0, 0.85); }));
  async function run(i: number) {
    if (busy) return;
    if (i < step) return say(set.steps[i].fact);
    if (i > step) return say(set.notYet);
    busy = true;
    step++;
    press(tools[i], true);
    ctx.sfx.tick();
    const name = set.steps[i].name;
    if (name === 'Idea') {
      const t = st.g(-10, -4, work);
      t.innerHTML = '<g class="mi-pop"><ellipse rx="74" ry="52" fill="#fff" stroke="#8a8fb0" stroke-width="2.5"/><circle cx="-62" cy="52" r="10" fill="#fff" stroke="#8a8fb0"/><circle cx="-80" cy="70" r="6" fill="#fff" stroke="#8a8fb0"/></g>';
      st.paper(t.firstElementChild as SVGElement);
      st.el('path', { d: IDEA.fish[1], fill: 'none', stroke: '#8a8fb0', 'stroke-width': 3.5, 'stroke-dasharray': '9 3' }, t);
      popUp(st, t.firstElementChild!);
    }
    if (name === 'Sketch') {
      work.replaceChildren();
      const holder = st.g(0, 0, work);
      st.place(holder, 0, 0, 0, 2);
      const path = made(st, holder, 'fish', 'line').querySelector<SVGPathElement>('path')!;
      const length = path.getTotalLength?.() ?? 300;
      st.play(path, [{ strokeDasharray: `${length}`, strokeDashoffset: length }, { strokeDasharray: `${length}`, strokeDashoffset: 0 }], { duration: 1400 });
      const pen = art(st, work, TOOL.Sketch, -50, 0, 0.8);
      await st.go(pen, 10, -40, { ms: 450, ease: 'linear' });
      await st.go(pen, 60, 10, { ms: 450, ease: 'linear' });
      await st.go(pen, -30, 30, { ms: 450, ease: 'linear' });
      pen.remove();
    }
    if (name === 'Colour') {
      const holder = st.g(0, 0, work);
      st.place(holder, 0, 0, 0, 2);
      st.play(made(st, holder, 'fish', 'paint'), [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)' }], { duration: 1000 });
      const brush = art(st, work, TOOL.Colour, -70, 6, 0.9);
      await st.go(brush, 80, 0, { ms: 1000, ease: 'linear' });
      brush.remove();
    }
    if (!st.alive()) return;
    say(set.steps[i].fact);
    if (step === set.steps.length) {
      const frame = art(st, hang, `<rect x="-112" y="-86" width="224" height="172" rx="10" fill="#d9a441" ${L}/><rect x="-94" y="-70" width="188" height="140" rx="4" fill="#fffdf7" ${L}/>`);
      popUp(st, frame.b);
      ['Dog', 'Cat'].forEach((who, k) => popUp(st, art(st, st.svg, friend(who, 'happy', 0.34), k ? 366 : 84, 230).b, 200 + k * 200));
      st.win(214, 100, pip);
      ctx.sfx.success();
      ctx.celebrate();
      say(`${set.steps[i].fact} ${set.done}`);
    }
    busy = false;
  }
  say(set.intro);
}

/** Grade 2: the same fish, made new ways. */
function waysExplore(page: Page, set: Explore2) {
  const { st, ctx, say } = page;
  const tell = finisher(page, 214, 112);
  const easel = st.g(214, 112);
  card(st, easel, 210, 160);
  const work = st.g(0, 0, easel);
  const first = st.g(0, 0, work);
  st.place(first, 0, 0, 0, 2);
  made(st, first, 'fish', 'paint');
  const seen = new Set<string>();
  const all = set.ways.map((way, i) => pic(st, 130 + i * 92, 256, 80, 68, way.name, 'choice', () => {
    ctx.sfx.tick();
    only(all, i);
    work.replaceChildren();
    const holder = st.g(0, 0, work);
    st.place(holder, 0, 0, 0, 2);
    const fish = made(st, holder, 'fish', way.name);
    if (way.name === 'clay') {
      st.play(fish, [{ scale: '.2 .2', opacity: 0.3 }, { scale: '1.25 .7' }, { scale: '.85 1.15' }, { scale: '1 1' }], { duration: 900 });
      for (let n = 0; n < 6; n++) {
        const d = st.g(rnd(2) ? -180 : 180, rnd(160) - 80, work);
        st.el('circle', { r: 11, fill: '#ff8a3c' }, d);
        void st.go(d, 0, 0, { ms: 500, delay: n * 40 }).then(() => d.remove());
      }
    }
    if (way.name === 'torn paper') {
      for (let n = 0; n < 12; n++) {
        const d = st.g(rnd(300) - 150, rnd(200) - 100, work);
        st.el('path', { d: 'M-9 -7 L8 -9 L5 8 L-6 6Z', fill: ['#ff8a3c', '#ffd23f', '#4fb3ea'][n % 3], stroke: '#fff', 'stroke-width': 2 }, d);
        void st.go(d, rnd(80) - 40, rnd(50) - 25, { r: rnd(360), ms: 700, delay: n * 40 }).then(() => d.remove());
      }
    }
    if (way.name === 'printing') {
      const stamp = art(st, work, `<rect x="-44" y="-18" width="88" height="36" rx="10" fill="#c99150" ${L}/><path d="M0 -18 V-40" stroke="#8a5a34" stroke-width="14" stroke-linecap="round"/>`, 0, -140);
      st.play(fish, [{ opacity: 0 }, { opacity: 0 }, { opacity: 1 }], { duration: 600 });
      void st.go(stamp, 0, 0, { ms: 400, ease: 'ease-in' }).then(() => st.go(stamp, 0, -170, { ms: 400 })).then(() => stamp.remove());
    }
    seen.add(way.name);
    const all3 = seen.size === set.ways.length;
    tell(all3 ? `${way.fact} ${set.waysDone}` : way.fact, all3);
  }, b => {
    card(st, b, 76, 64);
    const small = st.g(0, -6, b);
    st.place(small, 0, -6, 0, 0.7);
    made(st, small, 'fish', way.name);
    label(st, b, 27, way.name, 12);
  }));
  say(set.waysIntro);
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

export function sceneExplore(el: HTMLElement, ctx: ToyContext, set: ExploreAll): View {
  type Topic = [name: string, sky: string, floor: string, build: (page: Page) => void];
  const topics: Topic[] = ctx.stage === 1 ? [['Paint', '#f7efd6', '#e3c79a', page => paintExplore(page, set[1])]]
    : ctx.stage === 2 ? [['Plan', '#c9ecf7', '#e3c79a', page => planExplore(page, set[2])], ['New ways', '#f7e4f0', '#e3c79a', page => waysExplore(page, set[2])]]
      : [['Design lab', '#f7efd6', '#e3c79a', page => designExplore(page, set[3])]];
  const out = h('p', { class: 'flex-1 text-center font-display font-bold text-lg min-h-14', role: 'verdict' });
  out.setAttribute('aria-live', 'polite');
  const hear = button('🔊', () => { void ctx.speech.speak(out.textContent ?? '').catch(() => {}); }, 'bg-white border-2 border-slate-300 text-xl rounded-full', 'speak');
  hear.setAttribute('aria-label', 'Hear it again');
  const holder = h('div');
  let st: Stage2D | undefined;
  const tabs = topics.length > 1 ? topics.map(([name], i) => button(name, () => show(i), 'bg-white border-2 border-slate-300 text-slate-700 text-lg min-h-14 !px-2 aria-pressed:bg-slate-800 aria-pressed:text-white', 'scene-topic')) : [];
  function show(topic: number) {
    st?.destroy();
    const page = st = createStage();
    let ready = false; // the first line is shown, not spoken
    const say: Say = text => {
      if (!page.alive()) return;
      out.textContent = text;
      if (ready && ctx.autoRead) void ctx.speech.speak(text).catch(() => {});
    };
    holder.replaceChildren(page.root);
    tabs.forEach((b, i) => press(b, i === topic));
    const [, sky, floor, build] = topics[topic];
    room(page, sky, floor);
    build({ st: page, ctx, say, pip: guide(page) });
    pic(page, 56, 22, 100, 34, 'Start again', 'start-again', () => { ctx.sfx.tick(); show(topic); }, b => {
      card(page, b, 96, 30);
      label(page, b, 5, '↻ Start again');
    });
    ready = true;
  }
  const root = h('div', { class: COLUMN },
    ...(tabs.length ? [h('div', { class: 'grid grid-cols-2 gap-2' }, ...tabs)] : []),
    holder, h('div', { class: 'flex items-center gap-2' }, out, hear));
  show(0);
  el.append(root);
  return { destroy: () => { st?.destroy(); root.remove(); } };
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
function at(st: Stage2D, ev: MouseEvent) {
  const m = st.svg.getScreenCTM?.();
  return m && ev.clientX ? new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse()) : null;
}

/** Grade 1: drag a card, or tap the card then the place. */
function sortCards(el: HTMLElement, q: Kind<'feel' | 'subject'>, ctx: ToyContext): Answer {
  const feel = q.kind === 'feel';
  const right = (a: MoodBoardAnswer) => q.cards.every(x => (a as Record<string, string>)[x.id] === x.bin);
  return challenge(el, ctx, feel ? '#dff3d8' : '#f7efd6', right, ({ st, say, pip, busy }) => {
    const cx = [136, 304];
    const where: (number | null)[] = q.cards.map(() => null);
    let held: number | null = null;
    const home = (i: number): [number, number] => [80 + i * 86, 52];
    q.bins.forEach((bin, k) => {
      const s = pic(st, cx[k], 180, 150, 120, bin.label, 'bin', () => { if (held !== null && !busy()) put(held, k); }, b => {
        if (feel) {
          card(st, b, 150, 120);
          alive(st, art(st, b, bin.id === 'happy' ? SUN : MOON, 0, -22));
          label(st, b, 50, bin.label, 20);
        } else {
          card(st, b, 150, 120, SCENES[bin.id][0]);
          art(st, b, BACK[bin.id], 0, 4);
          const tag = st.g(0, -44, b);
          card(st, tag, 70, 24);
          label(st, tag, 6, bin.label, 16);
        }
      });
      s.removeAttribute('aria-pressed');
    });
    const cards = q.cards.map((x, i) => {
      const o = st.g(...home(i));
      card(st, o, 68, 68);
      art(st, o, feel ? BLOB(COLOUR[x.emoji]) : THING[THING_OF[x.emoji]]);
      st.el('rect', { x: -36, y: -36, width: 72, height: 72, fill: 'transparent' }, o);
      o.classList.add('tm-pick');
      o.dataset.role = 'choice';
      let from: DOMPoint | null = null, dragged = false;
      tap(o, `Card ${i + 1}`, () => {
        if (dragged) { dragged = false; return; } // the click that ends a drag
        if (busy()) return;
        if (where[i] !== null) return back(i);
        held = i;
        ctx.sfx.tick();
        paint();
      });
      o.style.touchAction = 'none';
      press(o, false);
      o.addEventListener('pointerdown', ev => { if (busy()) return; dragged = false; from = at(st, ev); o.setPointerCapture?.(ev.pointerId); });
      o.addEventListener('pointermove', ev => {
        const p = from && at(st, ev);
        if (!from || !p) return;
        if (Math.hypot(p.x - from.x, p.y - from.y) > 8) dragged = true;
        if (dragged) st.place(o, p.x, p.y, -4);
      });
      const release = (ev: PointerEvent) => {
        if (!from) return;
        from = null;
        if (!dragged) return;
        const p = at(st, ev);
        const k = p && p.y > 100 ? cx.findIndex(v => Math.abs(p.x - v) < 84) : -1;
        if (k >= 0) put(i, k); else back(i);
      };
      o.addEventListener('pointerup', release);
      o.addEventListener('pointercancel', release);
      return o;
    });
    const paint = () => cards.forEach((card_, i) => press(card_, i === held));
    const lay = () => cx.forEach((x, k) => where.flatMap((w, i) => (w === k ? [i] : []))
      .forEach((i, n) => { st.svg.append(cards[i]); void st.go(cards[i], x - 36 + (n % 2) * 72, 196 + (n > 1 ? 30 : 0), { s: 0.8, ms: 350 }); }));
    function put(i: number, k: number) { where[i] = k; held = null; paint(); ctx.sfx.tick(); lay(); }
    function back(i: number) { where[i] = null; held = null; paint(); void st.go(cards[i], ...home(i), { ms: 350 }); lay(); }
    return {
      has: () => where.every(w => w !== null),
      answer: () => Object.fromEntries(q.cards.map((x, i) => [x.id, q.bins[where[i]!].id])),
      async act(correct, tries) {
        if (correct) {
          cards.forEach((card_, i) => st.play(card_, [{ translate: '0 0' }, { translate: '0 -16px' }, { translate: '0 0' }], { duration: 450, delay: i * 90 }));
          st.win(220, 110, pip);
          say(feel ? `Yes! ${q.note}` : `Yes! ${q.bins.map(b => b.label).join(' and ')}. Everything is in its place!`);
          return;
        }
        sad(st, pip);
        say(q.tip);
        if (tries >= 2) return;
        await st.wait(1400);
        q.cards.forEach((x, i) => { if (where[i] !== null && q.bins[where[i]!].id !== x.bin) back(i); });
        pip.mood('calm');
      },
      reset: () => cards.forEach((_, i) => back(i)),
    };
  });
}

/** Grade 2: put the four planning steps on the line. */
function planLine(el: HTMLElement, q: Kind<'plan'>, ctx: ToyContext): Answer {
  const right = (a: MoodBoardAnswer) => (a as string[]).join() === q.order.join();
  return challenge(el, ctx, '#dff3d8', right, ({ st, say, pip, busy }) => {
    const idea = IDEA_OF[q.emoji];
    const bubble = st.g(52, 70);
    card(st, bubble, 84, 80);
    made(st, bubble, idea, 'line');
    st.el('path', { d: 'M104 56 Q240 80 392 54', fill: 'none', stroke: '#8a5a34', 'stroke-width': 4 });
    const xs = [140, 214, 288, 362];
    const slots: (number | null)[] = xs.map(() => null);
    xs.forEach((x, i) => {
      st.el('rect', { x: x - 32, y: 74, width: 64, height: 72, rx: 10, fill: '#fffdf7', stroke: '#b79b72', 'stroke-width': 2.5, 'stroke-dasharray': '6 6' });
      st.el('text', { x, y: 164, 'font-size': 18, fill: INK }, st.svg, i + 1);
    });
    const home = (i: number) => 120 + i * 76;
    const cards = q.tiles.map((tile, i) => {
      const o = pic(st, home(i), 240, 66, 76, words(tile), 'choice', () => {
        if (busy()) return;
        const s = slots.indexOf(i);
        ctx.sfx.tick();
        if (s >= 0) { slots[s] = null; void st.go(o, home(i), 240, { ms: 350 }); return; }
        const free = slots.indexOf(null);
        slots[free] = i;
        void st.go(o, xs[free], 110, { ms: 450 });
      }, b => { card(st, b, 62, 72); art(st, b, TOOL[words(tile)], 0, -8, 0.75); label(st, b, 30, words(tile)); });
      o.removeAttribute('aria-pressed');
      return o;
    });
    const reset = () => { slots.fill(null); cards.forEach((o, i) => { void st.go(o, home(i), 240, { ms: 350 }); }); };
    return {
      has: () => !slots.includes(null),
      answer: () => slots.map(i => q.tiles[i!]),
      async act(correct, tries) {
        if (correct) {
          slots.forEach((i, n) => st.play(cards[i!].firstElementChild!, [{ rotate: '-12deg' }, { rotate: '10deg' }, { rotate: '0deg' }], { duration: 500, delay: n * 350 }));
          await st.wait(1500);
          if (!st.alive()) return;
          popUp(st, made(st, bubble, idea, 'paint'));
          st.win(214, 100, pip);
          say(`Yes! ${q.note}`);
          return;
        }
        sad(st, pip);
        say(q.tip);
        if (tries >= 2) return;
        await st.wait(1400);
        reset();
        pip.mood('calm');
      },
      reset,
    };
  });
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
/** The shared end of the three "tap the right pictures" games. */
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

/** Grade 2: three ways to try the same idea. */
function pickWays(el: HTMLElement, q: Kind<'ways'>, ctx: ToyContext): Answer {
  return challenge(el, ctx, '#c9ecf7', a => sameSet(a as string[], q.order), s => {
    const { st, pip } = s;
    const think = st.g(200, 62);
    think.innerHTML = `<ellipse rx="66" ry="48" fill="#fff" stroke="${INK}" stroke-width="2.5"/>`;
    made(st, think, IDEA_OF[q.emoji], 'line');
    art(st, st.svg, '<circle cx="-78" cy="34" r="8" fill="#fff"/><circle cx="-100" cy="48" r="5" fill="#fff"/>', 200, 62);
    const ch = choose(ctx, 3, s.busy);
    q.tiles.forEach((tile, i) => {
      const idea = IDEA_OF[tile.slice(0, tile.indexOf(' '))], way = words(tile);
      ch.els.push(pic(st, 62 + i * 92, 182, 82, 106, `${idea}, ${way}`, 'choice', () => ch.tap(i), b => {
        card(st, b, 80, 104);
        const small = st.g(0, -10, b);
        st.place(small, 0, -10, 0, 0.82);
        made(st, small, idea, way);
        label(st, b, 43, way);
      }));
    });
    return picking(s, q, ch, {
      n: 3, values: q.tiles,
      cheer: () => {
        ch.got.forEach((i, k) => st.play(ch.els[i].firstElementChild!, [{ translate: '0 0' }, { translate: '0 -18px' }, { translate: '0 0' }], { duration: 450, delay: k * 200 }));
        st.win(200, 70, pip);
      },
    });
  });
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

export function sceneChallenge(el: HTMLElement, q: MoodBoardQuestion, ctx: ToyContext): Answer {
  if (q.kind === 'feel' || q.kind === 'subject') return sortCards(el, q as Kind<'feel' | 'subject'>, ctx);
  if (q.kind === 'plan') return planLine(el, q as Kind<'plan'>, ctx);
  if (q.kind === 'ways') return pickWays(el, q as Kind<'ways'>, ctx);
  if (q.kind === 'combine') return combine(el, q as Kind<'combine'>, ctx);
  return improve(el, q as Kind<'improve'>, ctx);
}
