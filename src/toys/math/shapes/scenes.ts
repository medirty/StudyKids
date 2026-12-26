// Shape Spotter grades 1-3 as pop-up book scenes (approved mockup phase2-shapes-popup.html).
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { FindQuestion, QuizQuestion, ShapeQuestion } from '../../../packs/math/shapes';
import { FACE_PRINTS, SHAPES, THREE_D, cornersOf, type ShapeId } from './data';
import { button, h } from '../../../ui/dom';
import { L, friend } from '../measureIt/art';
import { chooser, tap } from '../measureIt/rest';
import { createStage, type Piece, type Stage2D } from '../measureIt/stage';
import { BLUE_SKY, PALE_GREEN, sad, type Hoho } from '../mirrorMove/page';

const INK = '#3a2a24';
const CREAM = '#fdeccd';
const BLUE = '#4fb3ea', GOLD = '#ffcf3f', GREEN = '#62c24c', CORAL = '#ff8a6b', PLUM = '#9b85e0', WHITE = '#fffdf7', RED = '#d8423a';
const PLAIN = 'bg-white border-2 border-slate-300 text-slate-700 text-lg min-h-14 !px-2';
type Say = (text: string) => void;
type Pt = [number, number];

const still = () => !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches || typeof Element.prototype.animate !== 'function';

// ---------- the page ----------
function page(st: Stage2D, sky: string) {
  st.svg.setAttribute('viewBox', '0 0 400 400');
  st.el('rect', { width: 400, height: 400, fill: sky });
  st.piece(`<path d="M-10 64 Q40 28 90 64 T190 64 T290 64 T410 64 V-10 H-10Z" fill="#f0a08a" ${L}/>`, 80);
  st.piece(`<path d="M-10 374 H410 V410 H-10Z" fill="#c98a4b" ${L}/>`, 0);
  st.el('rect', { width: 400, height: 400, fill: '#fffaf0', opacity: 0.45 });
}
const guide = (st: Stage2D) => st.hohoAt(34, 396, 0.4);
const cut = (st: Stage2D, parent: Element = st.svg, cls = '') => st.paper(st.el('g', cls ? { class: cls } : {}, parent));
/** A paper card, centred on x,y. */
function paper(st: Stage2D, x: number, y: number, w: number, ht: number, fill = WHITE, parent: Element = st.svg, rx = 12) {
  const o = cut(st, parent);
  st.el('rect', { x: x - w / 2, y: y - ht / 2, width: w, height: ht, rx, fill, stroke: INK, 'stroke-width': 2.5 }, o);
  return o;
}
function word(st: Stage2D, x: number, y: number, t: string | number, size = 17, parent: Element = st.svg, fill = INK) {
  const e = st.el('text', { x, y, 'font-size': size, fill }, parent, t);
  e.style.pointerEvents = 'none';
  return e;
}
/** The label across the top of the page. */
function note(st: Stage2D, text: string, size = 22) {
  paper(st, 200, 62, 384, 40);
  return word(st, 200, 68, text, size);
}
const popUp = (st: Stage2D, e: Element, delay: number) => {
  e.classList.add('mi-pop');
  st.play(e, [{ scale: '1 0' }, { scale: '1 1' }], { duration: 620, delay, easing: 'cubic-bezier(.3,1.7,.5,1)', fill: 'backwards' });
};
const fadeIn = (st: Stage2D, e: Element, delay: number) => st.play(e, [{ opacity: 0 }, { opacity: 1 }], { duration: 220, delay, fill: 'backwards' });
const hop = (st: Stage2D, e: Element) => st.play(e, [{ translate: '0 0' }, { translate: '0 -14px' }, { translate: '0 0' }], { duration: 360 });
const shake = (st: Stage2D, e: Element) => st.play(e, [{ translate: '0 0' }, { translate: '-7px 0' }, { translate: '7px 0' }, { translate: '0 0' }], { duration: 300, iterations: 2 });
const clickOn = (e: Element) => e.dispatchEvent(new Event('click'));

// ---------- flat shapes ----------
type Flat = 'circle' | 'triangle' | 'square' | 'rectangle' | 'pentagon' | 'hexagon' | 'octagon';
const around = (n: number, r: number, turn = 0): Pt[] => Array.from({ length: n }, (_, i) => {
  const a = -Math.PI / 2 + turn + i * 2 * Math.PI / n;
  return [+(r * Math.cos(a)).toFixed(1), +(r * Math.sin(a)).toFixed(1)];
});
const FLAT: Record<Flat, { c: string; p?: (r: number) => Pt[] }> = {
  circle: { c: CORAL },
  triangle: { c: GOLD, p: r => [[0, -r], [r, r * 0.75], [-r, r * 0.75]] },
  square: { c: BLUE, p: r => { const a = r * 0.82; return [[-a, -a], [a, -a], [a, a], [-a, a]]; } },
  rectangle: { c: GREEN, p: r => [[-r * 1.2, -r * 0.65], [r * 1.2, -r * 0.65], [r * 1.2, r * 0.65], [-r * 1.2, r * 0.65]] },
  pentagon: { c: PLUM, p: r => around(5, r) },
  hexagon: { c: CORAL, p: r => around(6, r) },
  octagon: { c: GOLD, p: r => around(8, r, Math.PI / 8) },
};
const dOf = (p: Pt[]) => 'M' + p.map(q => q.join(' ')).join('L') + 'Z';
const flatD = (id: Flat, r: number) => {
  const f = FLAT[id].p;
  return f ? dOf(f(r)) : `M${-r} 0a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
};
function flatCut(st: Stage2D, id: Flat, r: number, parent: Element, fill = FLAT[id].c) {
  const c = cut(st, parent);
  st.el('path', { d: flatD(id, r), fill, stroke: INK, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, c);
  return c;
}

// ---------- solid shapes, drawn on a 100 x 100 card centred on 0,0 ----------
/** `hull` is the outline the choice mark follows; each face is light ('l'), plain or dark ('d'). */
const SOLID: Record<string, { c: string; hull: string; f: [string, string][] }> = {
  cube: { c: BLUE, hull: 'M0 -42L38 -22V22L0 42L-38 22V-22Z', f: [['M0 -42L38 -22L0 -2L-38 -22Z', 'l'], ['M-38 -22L0 -2V42L-38 22Z', ''], ['M0 -2L38 -22V22L0 42Z', 'd']] },
  cuboid: { c: GREEN, hull: 'M-44 -8L-22 -28H44V20L22 40H-44Z', f: [['M-44 -8L-22 -28H44L22 -8Z', 'l'], ['M-44 -8H22V40H-44Z', ''], ['M22 -8L44 -28V20L22 40Z', 'd']] },
  sphere: { c: CORAL, hull: 'M-40 0a40 40 0 1 0 80 0a40 40 0 1 0 -80 0Z', f: [['M-40 0a40 40 0 1 0 80 0a40 40 0 1 0 -80 0Z', ''], ['M-22 -14a11 8 0 1 0 22 0a11 8 0 1 0 -22 0Z', 'l']] },
  cylinder: { c: PLUM, hull: 'M-30 -26A30 12 0 0 1 30 -26V26A30 12 0 0 1 -30 26Z', f: [['M-30 -26V26A30 12 0 0 0 30 26V-26Z', ''], ['M-30 -26A30 12 0 0 0 30 -26A30 12 0 0 0 -30 -26Z', 'l']] },
  cone: { c: GOLD, hull: 'M0 -42L34 26A34 13 0 0 1 -34 26Z', f: [['M0 -42L34 26A34 13 0 0 1 -34 26Z', ''], ['M0 -42L34 26L10 36Z', 'd']] },
  pyramid: { c: CORAL, hull: 'M0 -42L42 20L2 42L-42 24Z', f: [['M0 -42L-42 24L2 42Z', ''], ['M0 -42L2 42L42 20Z', 'd']] },
};
function solidCut(st: Stage2D, id: ShapeId, k: number, parent: Element) {
  const c = cut(st, parent), g = st.el('g', { transform: `scale(${k})` }, c);
  for (const [d, shade] of SOLID[id].f) {
    st.el('path', { d, fill: SOLID[id].c, stroke: INK, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, g);
    if (shade) st.el('path', { d, fill: shade === 'l' ? '#fff' : '#000', 'fill-opacity': shade === 'l' ? 0.4 : 0.18 }, g);
  }
  return c;
}

/** Real things, one per solid. */
const K = `stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"`;
const THING: Record<string, string> = {
  sphere: `<circle r="30" fill="${WHITE}" ${K}/><path d="M0 -12L12 -3L7 11H-7L-12 -3Z" fill="${INK}"/><path d="M0 -12V-30M12 -3L28 -10M7 11L17 25M-7 11L-17 25M-12 -3L-28 -10" fill="none" ${K}/>`,
  cube: `<path d="M-26 -16L-12 -30H30V14L16 28H-26Z" fill="${WHITE}" ${K}/><path d="M-26 -16H16V28M16 -16L30 -30" fill="none" ${K}/><circle cx="-14" cy="-4" r="4" fill="#e8413a"/><circle cx="-5" cy="6" r="4" fill="#e8413a"/><circle cx="4" cy="16" r="4" fill="#e8413a"/>`,
  cylinder: `<path d="M-22 -26V26A22 8 0 0 0 22 26V-26Z" fill="#c9d3da" ${K}/><ellipse cy="-26" rx="22" ry="8" fill="#e8eef2" ${K}/><path d="M-22 -12Q0 -4 22 -12V14Q0 22 -22 14Z" fill="#e8413a" ${K}/>`,
  cone: `<path d="M0 -36L26 26Q0 38 -26 26Z" fill="#7a6ad8" ${K}/><path d="M-9 -15Q0 -10 9 -15M-19 9Q0 17 19 9" fill="none" stroke="#ffd766" stroke-width="6"/><circle cy="-37" r="7" fill="#ff8a3c" ${K}/>`,
  cuboid: `<path d="M-36 -6L-20 -20H36V14L20 28H-36Z" fill="#f6b45e" ${K}/><path d="M-36 -6H20V28M20 -6L36 -20" fill="none" ${K}/><path d="M-22 4H6" stroke="${WHITE}" stroke-width="6"/>`,
  pyramid: `<path d="M0 -34L-36 22L2 34Z" fill="#f4c979" ${K}/><path d="M0 -34L2 34L36 18Z" fill="#d9a25f" ${K}/><path d="M-8 26L-2 4L6 29Z" fill="#8a5a34" ${K}/>`,
};
function thingCut(st: Stage2D, id: ShapeId, parent: Element, k = 1) {
  const c = cut(st, parent);
  c.innerHTML = `<g transform="scale(${k})">${THING[id]}</g>`;
  return c;
}
function turtle(st: Stage2D, x: number, y: number, k: number) {
  const o = st.g(x, y);
  o.classList.add('mi-ghost');
  cut(st, st.el('g', { class: 'mi-bob' }, o)).innerHTML = friend('Turtle', 'calm', k);
  return o;
}

// ---------- picture buttons: the choice mark has the outline of the picture ----------
function shaped(st: Stage2D, x: number, y: number, d: string, label: string, fn: () => void, draw: (parent: Element) => void, parent: Element = st.svg, hit = 86, ring = 1.22) {
  const o = st.g(x, y, parent);
  o.classList.add('sh-pick');
  st.el('path', { class: 'mi-ring', d, transform: `scale(${ring})` }, o);
  draw(st.el('g', { class: 'mi-bob' }, o));
  st.el('rect', { x: -hit / 2, y: -hit / 2, width: hit, height: hit, fill: 'transparent' }, o);
  return tap(o, label, fn) as Piece;
}
const flatBtn = (st: Stage2D, x: number, y: number, id: Flat, r: number, label: string, fn: () => void, parent: Element = st.svg) =>
  shaped(st, x, y, flatD(id, r), label, fn, b => flatCut(st, id, r, b), parent, Math.max(56, r * 2.3));
const solidBtn = (st: Stage2D, x: number, y: number, id: ShapeId, k: number, label: string, fn: () => void, parent: Element = st.svg, hit = 100 * k) =>
  shaped(st, x, y, SOLID[id].hull, label, fn, b => solidCut(st, id, k, b), parent, hit, 1.22 * k);
/** A square paper button with words or a drawing on it. */
function boxBtn(st: Stage2D, x: number, y: number, w: number, ht: number, label: string, fn: () => void, draw: (parent: Element) => void, parent: Element = st.svg) {
  const o = st.g(x, y, parent);
  o.classList.add('sh-pick');
  st.el('rect', { class: 'mi-ring', x: -w / 2 - 4, y: -ht / 2 - 4, width: w + 8, height: ht + 8, rx: 16 }, o);
  draw(o);
  st.el('rect', { x: -w / 2, y: -ht / 2, width: w, height: ht, fill: 'transparent' }, o);
  return tap(o, label, fn) as Piece;
}
function slider(label: string, min: number, max: number, value: number, onInput: (v: number) => void) {
  const e = h('input', { class: 'w-full h-14 accent-emerald-700', attrs: { type: 'range', min: String(min), max: String(max), step: '12', 'aria-label': label } });
  e.value = String(value);
  e.addEventListener('input', () => onInput(Number(e.value)));
  return e;
}

// ---------- a shape with one corner that can be pulled ----------
function pulled(n: number, pull: number): Pt[] {
  const p = around(n, 92, n === 4 ? Math.PI / 4 : 0);
  p[0] = [p[0][0] + (n === 4 ? pull : 0), p[0][1] - pull];
  return p;
}
const shapeWith = (st: Stage2D, parent: Element, n: number, pull: number, fill: string) =>
  st.el('path', { d: dOf(pulled(n, pull)), fill, stroke: INK, 'stroke-width': 3 }, cut(st, parent));

// ---------- Explore ----------
type Topic = [string, (st: Stage2D, ctx: ToyContext, say: Say, tools: HTMLElement) => void];

/** Grade 1: a turtle walks round the edge and counts the corners. */
function walkTopic(st: Stage2D, _ctx: ToyContext, say: Say) {
  page(st, PALE_GREEN);
  guide(st);
  const area = st.el('g'), row = st.el('g');
  let job = 0;
  const show = async (id: Flat) => {
    const me = ++job;
    area.replaceChildren();
    paper(st, 200, 62, 384, 40, WHITE, area);
    word(st, 200, 68, id, 26, area);
    popUp(st, flatCut(st, id, 92, st.g(200, 200, area)), 0);
    const p = FLAT[id].p?.(92);
    const bug = turtle(st, 200, 108, 0.22);
    area.append(bug);
    if (!p) {
      say('Circle. It is round. No corners!');
      st.play(bug, Array.from({ length: 25 }, (_, i) => {
        const a = i / 24 * 6.283;
        return { transform: `translate(${200 + 92 * Math.sin(a)}px,${200 - 92 * Math.cos(a)}px)` };
      }), { duration: 2600 });
      return;
    }
    st.place(bug, 200 + p[0][0], 200 + p[0][1]);
    say(`${id}. Count the corners!`);
    await st.wait(900);
    for (let i = 0; i < p.length; i++) {
      if (me !== job || !st.alive()) return;
      const q = p[(i + 1) % p.length];
      await st.go(bug, 200 + q[0], 200 + q[1], { ms: 600, ease: 'ease-in-out' });
      if (me !== job || !st.alive()) return;
      st.el('line', { x1: 200 + p[i][0], y1: 200 + p[i][1], x2: 200 + q[0], y2: 200 + q[1], stroke: RED, 'stroke-width': 9, 'stroke-linecap': 'round' }, area);
      const n = st.g(200 + q[0], 200 + q[1], area);
      st.el('circle', { r: 17, fill: WHITE, stroke: INK, 'stroke-width': 2.5 }, n);
      word(st, 0, 7, i + 1, 20, n);
      say(String(i + 1));
    }
  };
  (['circle', 'triangle', 'square', 'rectangle'] as const).forEach((id, i) =>
    flatBtn(st, 128 + i * 76, 338, id, 26, id, () => void show(id), row).setAttribute('data-shape', id));
  void show('triangle');
}

/** Grade 1: things at home turn into solids. */
function thingsTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  page(st, BLUE_SKY);
  guide(st);
  note(st, 'Tap a thing!');
  paper(st, 200, 318, 388, 10, '#8a5a34');
  paper(st, 200, 204, 388, 10, '#8a5a34');
  const area = st.el('g');
  const WHAT: Record<string, string> = { sphere: 'A ball is a sphere.', cube: 'A dice is a cube.', cylinder: 'A tin is a cylinder.', cone: 'A party hat is a cone.' };
  (['sphere', 'cube', 'cylinder', 'cone'] as const).forEach((id, i) => {
    boxBtn(st, 68 + i * 88, 164, 80, 80, `Thing ${i + 1}`, () => {
      area.replaceChildren();
      ctx.sfx.tick();
      const c = st.g(200, 272, area), was = st.el('g', {}, c), now = st.el('g', {}, c);
      thingCut(st, id, was, 1.2);
      solidCut(st, id, 1, now);
      st.play(was, [{ opacity: 1, scale: '1 1' }, { opacity: 0, scale: '.1 1' }], { duration: 500, fill: 'forwards' });
      st.play(now, [{ opacity: 0, scale: '.1 1' }, { opacity: 0, scale: '.1 1', offset: 0.5 }, { opacity: 1, scale: '1 1' }], { duration: 1000, fill: 'backwards' });
      if (still()) was.remove();
      paper(st, 200, 356, 200, 36, '#ffd766', area);
      word(st, 200, 363, SHAPES[id].name, 22, area);
      say(WHAT[id]);
    }, o => thingCut(st, id, st.el('g', { class: 'mi-bob' }, o)));
  });
  say('Tap a thing. See its shape!');
}

/** Grade 1: roll or slide down the hill. */
function rollTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  page(st, CREAM);
  guide(st);
  note(st, 'Does it roll?');
  st.piece(`<path d="M10 150L390 292V310H10Z" fill="#9fd57a" ${L}/>`, 0);
  const area = st.el('g');
  (['sphere', 'cube', 'cylinder', 'cuboid'] as const).forEach((id, i) =>
    solidBtn(st, 128 + i * 76, 350, id, 0.55, SHAPES[id].name, () => {
      area.replaceChildren();
      const o = st.g(56, 128, area), t = st.el('g', {}, o);
      solidCut(st, id, 0.6, t);
      const rolls = id === 'sphere' || id === 'cylinder';
      ctx.sfx.tick();
      if (rolls) {
        void st.go(o, 344, 236, { ms: 1500, ease: 'ease-in' });
        st.play(t, [{ rotate: '0deg' }, { rotate: '900deg' }], { duration: 1500 });
      } else {
        void st.go(o, 190, 178, { ms: 1400, ease: 'cubic-bezier(.2,.8,.3,1)' });
        t.style.rotate = '20deg';
      }
      say(`${SHAPES[id].name}. It ${rolls ? 'rolls!' : 'slides.'}`);
    }, st.svg, 70).setAttribute('data-shape', id));
  say('Tap a shape. Roll or slide?');
}

/** Grade 2: pop a number on every corner. */
function cornerTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  page(st, PALE_GREEN);
  guide(st);
  const area = st.el('g');
  let id: Flat = 'pentagon', seen: number[] = [];
  const draw = () => {
    area.replaceChildren();
    paper(st, 200, 62, 384, 40, WHITE, area);
    word(st, 200, 68, `${id}: ${seen.length} ${seen.length === 1 ? 'corner' : 'corners'}`, 22, area);
    const p = FLAT[id].p!(100);
    flatCut(st, id, 100, st.g(200, 208, area));
    p.forEach(([x, y], i) => {
      const at = seen.indexOf(i);
      shaped(st, 200 + x, 208 + y, flatD('circle', 17), `Corner ${i + 1}`, () => {
        if (seen.includes(i)) return;
        seen.push(i);
        ctx.sfx.tick();
        draw();
        say(seen.length === p.length ? `${p.length} corners and ${p.length} sides.` : String(seen.length));
      }, b => {
        flatCut(st, 'circle', 17, b, at < 0 ? WHITE : RED);
        if (at >= 0) word(st, 0, 7, at + 1, 19, b, WHITE);
      }, area, 52);
    });
  };
  (['pentagon', 'hexagon', 'octagon'] as const).forEach((s, i) =>
    flatBtn(st, 140 + i * 92, 348, s, 28, s, () => { id = s; seen = []; draw(); say(`${s}. Tap every corner.`); }).setAttribute('data-shape', s));
  draw();
  say('Tap every corner.');
}

/** Grade 2: the centre and the boundary of a round pond. */
function pondTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  page(st, BLUE_SKY);
  guide(st);
  const label = note(st, 'Tap the pond');
  flatCut(st, 'circle', 112, st.g(200, 214), BLUE);
  const rim = st.g(200, 214), line = st.el('circle', { r: 112, fill: 'none', stroke: 'transparent', 'stroke-width': 30 }, rim);
  const bug = turtle(st, 200, 340, 0.24), rays = st.el('g');
  rays.style.pointerEvents = 'none';
  tap(rim, 'The outside line', () => {
    ctx.sfx.tick();
    label.textContent = 'boundary';
    say('The boundary goes all the way around.');
    line.setAttribute('stroke', RED);
    line.setAttribute('stroke-width', '10');
    st.play(line, [{ strokeDasharray: '0 704' }, { strokeDasharray: '704 0' }], { duration: 2200 });
    st.play(bug, Array.from({ length: 25 }, (_, i) => {
      const a = Math.PI + i / 24 * 6.283;
      return { transform: `translate(${200 + 112 * Math.sin(a)}px,${214 - 112 * Math.cos(a)}px)` };
    }), { duration: 2200 });
  });
  rim.dataset.part = 'boundary';
  shaped(st, 200, 214, flatD('circle', 16), 'The middle dot', () => {
    ctx.sfx.tick();
    label.textContent = 'centre';
    say('The centre is in the middle.');
    rays.replaceChildren();
    for (let i = 0; i < 8; i++) {
      const a = i * 0.785;
      fadeIn(st, st.el('line', { x1: 200 + 18 * Math.cos(a), y1: 214 + 18 * Math.sin(a), x2: 200 + 104 * Math.cos(a), y2: 214 + 104 * Math.sin(a), stroke: WHITE, 'stroke-width': 3, 'stroke-dasharray': '6 6' }, rays), i * 80);
    }
  }, b => flatCut(st, 'circle', 14, b, GOLD), st.svg, 60).setAttribute('data-part', 'centre');
  say('Tap the line. Tap the dot.');
}

/** Grade 2: a cube, part by part. */
const V: Record<string, Pt> = { a: [0, -100], b: [90, -50], c: [0, 0], d: [-90, -50], e: [0, 110], f: [90, 60], g: [-90, 60] };
const EDGES = ['ab', 'bc', 'cd', 'da', 'ce', 'bf', 'dg', 'ef', 'eg'];
const PART_LINE = {
  faces: ['6 faces (3 are hiding)', 'A face is a flat side. A cube has 6.'],
  edges: ['12 edges (3 are hiding)', 'An edge is where two faces meet. A cube has 12.'],
  corners: ['8 corners (1 is hiding)', 'A corner is where edges meet. A cube has 8.'],
} as const;
function cubeTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  page(st, CREAM);
  guide(st);
  const area = st.el('g');
  const P = (k: string): Pt => [200 + V[k][0], 214 + V[k][1]];
  const draw = (part: keyof typeof PART_LINE) => {
    area.replaceChildren();
    solidCut(st, 'cube', 2.4, st.g(200, 214, area));
    paper(st, 200, 62, 384, 40, WHITE, area);
    word(st, 200, 68, PART_LINE[part][0], 21, area);
    if (part === 'faces') {
      ([[200, 168], [160, 250], [240, 250]] as const).forEach(([x, y], i) => {
        const o = st.g(x, y, area);
        popUp(st, flatCut(st, 'circle', 18, o, WHITE), i * 300);
        word(st, 0, 7, i + 1, 20, o);
      });
    }
    if (part === 'edges') {
      EDGES.forEach((e, i) => {
        const p = P(e[0]), q = P(e[1]);
        fadeIn(st, st.el('line', { x1: p[0], y1: p[1], x2: q[0], y2: q[1], stroke: RED, 'stroke-width': 8, 'stroke-linecap': 'round' }, area), i * 180);
      });
    }
    if (part === 'corners') Object.keys(V).forEach((k, i) => popUp(st, flatCut(st, 'circle', 13, st.g(...P(k), area), GOLD), i * 200));
  };
  (['faces', 'edges', 'corners'] as const).forEach((part, i) => {
    boxBtn(st, 150 + i * 100, 352, 88, 44, part, () => { ctx.sfx.tick(); draw(part); say(PART_LINE[part][1]); }, o => {
      paper(st, 0, 0, 86, 42, WHITE, o);
      word(st, 0, 6, part, 18, o);
    }).setAttribute('data-part', part);
  });
  draw('faces');
  say('A cube has faces, edges and corners.');
}

/** Grade 3: pull a corner and watch the side lengths. */
function pullTopic(st: Stage2D, ctx: ToyContext, say: Say, tools: HTMLElement) {
  page(st, PALE_GREEN);
  guide(st);
  const area = st.el('g');
  let n = 4, pull = 0;
  const draw = () => {
    area.replaceChildren();
    paper(st, 200, 62, 384, 40, WHITE, area);
    word(st, 200, 68, pull === 0 ? 'regular' : 'irregular', 24, area);
    const p = pulled(n, pull), o = st.g(200, 210, area);
    shapeWith(st, o, n, pull, pull === 0 ? BLUE : CORAL);
    p.forEach((a, i) => {
      const b = p[(i + 1) % n], x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2;
      paper(st, x, y, 36, 26, WHITE, o, 8);
      word(st, x, y + 6, Math.round(Math.hypot(a[0] - b[0], a[1] - b[1]) / 10), 16, o);
    });
  };
  const bar = slider('Pull one corner', 0, 48, 0, v => {
    const was = pull;
    pull = v;
    ctx.sfx.tick();
    draw();
    if (!was !== !pull) say(pull ? 'The sides are not all equal. Irregular.' : 'All sides are equal. Regular.');
  });
  tools.append(bar);
  ([['triangle', 3], ['square', 4], ['pentagon', 5], ['hexagon', 6]] as const).forEach(([id, sides], i) =>
    flatBtn(st, 118 + i * 74, 348, id, 24, id, () => { n = sides; pull = 0; bar.value = '0'; draw(); }).setAttribute('data-shape', id));
  draw();
  say('All sides equal. Slide to pull one corner.');
}

/** Grade 3: print the flat faces of a solid. */
function printTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  page(st, BLUE_SKY);
  guide(st);
  const area = st.el('g');
  const show = (id: ShapeId) => {
    area.replaceChildren();
    paper(st, 200, 62, 384, 40, WHITE, area);
    word(st, 200, 68, SHAPES[id].name, 24, area);
    popUp(st, solidCut(st, id, 1.2, st.g(200, 150, area)), 0);
    paper(st, 200, 268, 388, 96, WHITE, area);
    const prints = FACE_PRINTS[id]!;
    prints.forEach((f, i) => {
      const x = 200 + (i - (prints.length - 1) / 2) * 62, o = st.g(x, 268, area);
      flatCut(st, f, f === 'rectangle' ? 20 : 24, o);
      st.play(o.firstElementChild!, [{ translate: `${200 - x}px -110px` }, { translate: '0px 0px' }], { duration: 500, delay: i * 220, easing: 'ease-out', fill: 'backwards' });
    });
    if (!prints.length) word(st, 200, 276, 'no flat faces', 22, area);
    say(prints.length ? `A ${id} has ${prints.length} flat ${prints.length === 1 ? 'face' : 'faces'}.` : 'A sphere has no flat faces.');
  };
  THREE_D.forEach((id, i) => solidBtn(st, 80 + i * 56, 354, id, 0.42, SHAPES[id].name, () => { ctx.sfx.tick(); show(id); }, st.svg, 54).setAttribute('data-shape', id));
  show('cube');
  say('Tap a solid. See its flat faces.');
}

const TOPICS: Record<number, Topic[]> = {
  1: [['Corners', walkTopic], ['Things', thingsTopic], ['Roll', rollTopic]],
  2: [['Corners', cornerTopic], ['Circle', pondTopic], ['Cube', cubeTopic]],
  3: [['Regular', pullTopic], ['Faces', printTopic]],
};

export function sceneExplore(ctx: ToyContext, speak: Say): { el: HTMLElement; destroy(): void } {
  const topics = TOPICS[ctx.stage] ?? TOPICS[1];
  const out = h('p', { class: 'text-center font-display font-bold text-lg min-h-14', role: 'scene-say' });
  out.setAttribute('aria-live', 'polite');
  const holder = h('div'), tools = h('div');
  let st: Stage2D | undefined;
  const tabs = topics.map(([name], i) => button(name, () => show(i), PLAIN, 'scene-topic'));
  function show(topic: number) {
    st?.destroy();
    const made = st = createStage();
    let ready = false; // the first line is shown, not spoken
    const say: Say = text => { if (!made.alive()) return; out.textContent = text; if (ready) speak(text); };
    holder.replaceChildren(made.root);
    tools.replaceChildren();
    topics[topic][1](made, ctx, say, tools);
    ready = true;
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === topic)));
  }
  show(0);
  const el = h('div', { class: 'flex flex-col gap-2 w-full min-w-0' }, h('div', { class: 'grid grid-flow-col auto-cols-fr gap-2' }, ...tabs), holder, tools, out);
  return { el, destroy: () => st?.destroy() };
}

// ---------- Challenge ----------
// The scene never gives the answer away: a wrong try only gets a puzzled Hoho.
interface Game {
  answer(): string | null;
  /** Sets the answer, for "Show me". */
  choose(answer: string): void;
  /** What happens in the scene on Check. */
  react(ok: boolean): void;
}

/** Pictures that are the answer buttons: tap one, then Check. */
function picks(st: Stage2D, ctx: ToyContext, pip: Hoho, add: (ch: (key: string, make: (pick: () => void) => Piece) => void) => void, onRight?: () => void): Game {
  const ch = chooser(ctx);
  const made = new Map<string, SVGElement>();
  add((key, make) => {
    const e = ch.add(key, make) as SVGElement;
    e.dataset.role = 'game-pick';
    made.set(key, e);
  });
  return {
    answer: ch.get,
    choose: key => { const e = made.get(key); if (e) clickOn(e); },
    react(ok) {
      const e = made.get(ch.get() ?? '');
      if (!ok) { sad(st, pip); if (e) shake(st, e); return; }
      if (e) hop(st, e);
      st.win(200, 170, pip);
      onRight?.();
    },
  };
}

/** Grade 1: the named flat shape is a part of the robot; a solid sits on the toy shelf. */
function findGame(st: Stage2D, q: FindQuestion, ctx: ToyContext): Game {
  if (SHAPES[q.target].dim === 2) {
    page(st, BLUE_SKY);
    const pip = guide(st);
    paper(st, 62, 148, 84, 84);
    flatCut(st, q.target as Flat, 26, st.g(62, 148));
    const AT: Record<string, [number, number, number]> = { square: [176, 303, 62], circle: [176, 210, 42], triangle: [176, 138, 40], rectangle: [312, 300, 40] };
    return picks(st, ctx, pip, add => {
      for (const id of ['square', 'circle', 'triangle', 'rectangle'] as const) {
        const [x, y, r] = AT[id];
        add(id, pick => { const e = flatBtn(st, x, y, id, r, `Part ${id}`, pick); e.dataset.shape = id; return e; });
      }
    });
  }
  page(st, PALE_GREEN);
  const pip = guide(st);
  paper(st, 200, 200, 388, 12, '#8a5a34');
  paper(st, 200, 332, 388, 12, '#8a5a34');
  return picks(st, ctx, pip, add => q.options.forEach((id, i) => add(id, pick => {
    const e = solidBtn(st, 110 + (i % 2) * 180, 144 + Math.floor(i / 2) * 132, id, 1, `Solid ${i + 1}`, pick);
    e.dataset.shape = id;
    return e;
  })));
}

function cornersGame(st: Stage2D, q: QuizQuestion, ctx: ToyContext, id: Flat): Game {
  page(st, PALE_GREEN);
  const pip = guide(st);
  flatCut(st, id, 90, st.g(200, 190));
  return picks(st, ctx, pip, add => q.options.forEach((n, i) => add(n, pick => {
    const x = 96 + (i % 5) * 68, y = i > 4 ? 356 : 308;
    return shaped(st, x, y, flatD('circle', 21), n, pick, b => { flatCut(st, 'circle', 21, b, WHITE); word(st, 0, 7, n, 21, b); }, st.svg, 50);
  })), () => FLAT[id].p!(90).forEach(([x, y], i) => popUp(st, flatCut(st, 'circle', 12, st.g(200 + x, 190 + y), RED), i * 150)));
}

function spotGame(st: Stage2D, ctx: ToyContext): Game {
  page(st, BLUE_SKY);
  const pip = guide(st);
  flatCut(st, 'circle', 112, st.g(200, 224), BLUE);
  const SPOTS = { centre: [200, 224], boundary: [279, 145], water: [146, 268], outside: [340, 336] } as const;
  return picks(st, ctx, pip, add => Object.entries(SPOTS).forEach(([key, [x, y]], i) =>
    add(key, pick => shaped(st, x, y, flatD('circle', 16), `Spot ${i + 1}`, pick, b => flatCut(st, 'circle', 15, b, WHITE), st.svg, 52))));
}

/** Four named solids to pick from. */
const solidPicks = (st: Stage2D, q: QuizQuestion, ctx: ToyContext, pip: Hoho, y: number, gap: number, named: boolean) =>
  picks(st, ctx, pip, add => q.options.forEach((id, i) => add(id, pick => {
    const e = solidBtn(st, 130 + (i % 2) * 160, y + Math.floor(i / 2) * gap, id as ShapeId, named ? 0.62 : 0.85, named ? id : `Solid ${i + 1}`, pick);
    if (named) word(st, 0, 48, id, 17, e);
    return e;
  })));

function thingGame(st: Stage2D, q: QuizQuestion, ctx: ToyContext, id: ShapeId): Game {
  page(st, CREAM);
  const pip = guide(st);
  paper(st, 200, 152, 150, 116);
  thingCut(st, id, st.g(200, 152), 1.4);
  return solidPicks(st, q, ctx, pip, 248, 86, true);
}

function printsGame(st: Stage2D, q: QuizQuestion, ctx: ToyContext, id: ShapeId): Game {
  page(st, BLUE_SKY);
  const pip = guide(st);
  paper(st, 200, 134, 388, 88);
  const prints = FACE_PRINTS[id]!;
  prints.forEach((f, i) => popUp(st, flatCut(st, f, f === 'rectangle' ? 20 : 24, st.g(200 + (i - (prints.length - 1) / 2) * 62, 134), '#7a6ad8'), i * 120));
  return solidPicks(st, q, ctx, pip, 242, 104, false);
}

/** Post the shape into the regular or the irregular box. */
function postGame(st: Stage2D, ctx: ToyContext, n: number, pull: number): Game {
  page(st, PALE_GREEN);
  const pip = guide(st), card = st.g(200, 200);
  shapeWith(st, st.el('g', { transform: 'scale(.8)' }, card), n, pull, PLUM);
  const boxes = ['regular', 'irregular'] as const;
  return picks(st, ctx, pip, add => boxes.forEach((t, i) => add(t, pick => boxBtn(st, i ? 292 : 108, 322, 150, 96, t, () => {
    pick();
    void st.go(card, i ? 292 : 108, 245, { s: 0.4 });
    st.svg.insertBefore(card, st.svg.querySelector('[data-role="game-pick"]'));
  }, o => {
    paper(st, 0, 4, 140, 82, '#f6b45e', o);
    paper(st, 0, -30, 90, 10, INK, o, 5);
    word(st, 0, 22, t, 21, o);
  }))));
}

/** Slide one corner until every side is equal. */
function mendGame(st: Stage2D, ctx: ToyContext, n: number, start: number, tools: HTMLElement): Game {
  page(st, CREAM);
  const pip = st.hohoAt(34, 346, 0.4), area = st.g(200, 236);
  let pull = start, moved = false;
  const draw = () => { area.replaceChildren(); shapeWith(st, area, n, pull, GOLD); };
  const bar = slider('Move one corner', -48, 48, start, v => { pull = v; moved = true; ctx.sfx.tick(); draw(); });
  tools.append(bar);
  draw();
  const answer = () => (pull === 0 ? 'regular' : 'irregular');
  return {
    answer: () => (moved ? answer() : null),
    choose: a => { pull = a === 'regular' ? 0 : start; moved = true; bar.value = String(pull); draw(); },
    react(ok) {
      if (!ok) return sad(st, pip);
      hop(st, area);
      st.win(200, 170, pip);
    },
  };
}

function gameFor(st: Stage2D, q: ShapeQuestion, ctx: ToyContext, tools: HTMLElement): Game {
  if (q.kind !== 'quiz') return findGame(st, q, ctx);
  const v = q.view!;
  switch (v.type) {
    case 'corners': return cornersGame(st, q, ctx, v.id as Flat);
    case 'spot': return spotGame(st, ctx);
    case 'thing': return thingGame(st, q, ctx, v.id);
    case 'prints': return printsGame(st, q, ctx, v.id);
    case 'post': return postGame(st, ctx, cornersOf(v.id), v.pull);
    case 'mend': return mendGame(st, ctx, cornersOf(v.id), v.pull, tools);
  }
}

function build(el: HTMLElement, q: ShapeQuestion, ctx: ToyContext) {
  const st = createStage(), tools = h('div'), game = gameFor(st, q, ctx, tools);
  // The question sits above the picture, so the empty top of the page is cut off to keep Check in reach.
  // A slider needs room under the picture, so that page is cut shorter at the bottom too.
  st.svg.setAttribute('viewBox', `0 88 400 ${tools.childElementCount ? 260 : 312}`);
  const root = h('div', { class: 'flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, st.root, tools);
  el.append(root);
  return { game, destroy: () => { st.destroy(); root.remove(); } };
}

export function gameChallenge(el: HTMLElement, q: ShapeQuestion, ctx: ToyContext): ChallengeView<string | null> {
  let made = build(el, q, ctx);
  return {
    // Check calls this: the scene then shows what the child's answer does.
    getAnswer: () => {
      const a = made.game.answer();
      if (a !== null) made.game.react(a === q.target);
      return a;
    },
    hasAnswer: () => made.game.answer() !== null,
    reset: () => { made.destroy(); made = build(el, q, ctx); },
    destroy: () => made.destroy(),
  };
}

export function gameShow(el: HTMLElement, q: ShapeQuestion, ctx: ToyContext): View {
  const made = build(el, q, ctx);
  made.game.choose(q.target);
  made.game.react(true);
  // Pictures in the scene are buttons, so the whole page stops listening.
  el.querySelectorAll<HTMLElement>('[data-role="scene"], input').forEach(e => { e.style.pointerEvents = 'none'; });
  return { destroy: made.destroy };
}
