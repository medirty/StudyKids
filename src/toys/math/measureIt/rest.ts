// The older Measure It material as pop-up scenes (approved mockup phase2-measure-rest.html).
// The picture itself is the button: a child taps a thing, a sign or a step.
import type { ToyContext } from '../../../core/types';
import type { MeasureQuestion } from '../../../packs/math/measureIt';
import { button, h } from '../../../ui/dom';
import { L } from './art';
import { X0, cmx, ruler, seesaw, tank, type Thing } from './props';
import type { Piece, Stage2D } from './stage';
import { CONVERT, EMOJI, THINGS, UNIT_NAME, type Family } from './words';

export interface Game {
  tools: HTMLElement;
  answer(): string | null;
  /** What happens in the scene on Check. */
  react(ok: boolean): Promise<void>;
  /** Puts the scene in the right state for "Show me". */
  solve(): void;
}
type Maker = (st: Stage2D, q: MeasureQuestion, ctx: ToyContext) => Game;
type Say = (text: string) => void;
export interface Topic { name: string; build(p: { st: Stage2D; say: Say; ctx: ToyContext; stage: number; again(): void }): HTMLElement }

const PLAIN = 'bg-white border-2 border-slate-300 text-slate-700 text-lg min-h-14 !px-2';
type Hoho = ReturnType<Stage2D['hohoAt']>;

// ---------- one pale, still setting per subject, so a child sees what we are talking about ----------
const box = (x: number, y: number, w: number, ht: number, f: string, r = 4) => `<rect x="${x}" y="${y}" width="${w}" height="${ht}" rx="${r}" fill="${f}" ${L}/>`;
const shape = (d: string, f: string) => `<path d="${d}" fill="${f}" ${L}/>`;
const dot = (x: number, y: number, r: number, f: string) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${L}/>`;
const each = <T>(a: T[], fn: (v: T, i: number) => string) => a.map(fn).join('');
const n = (count: number) => [...Array(count).keys()];
/** Wall colour, floor colour, drawings. */
const SETS: Record<string, [string, string, string]> = {
  playground: ['#c9ecf7', '#86c763', shape('M22 250 L62 120 H92 V250 H80 V136 H70 L40 250Z', '#e8413a') + shape('M92 124 Q130 140 150 250 H128 Q118 164 92 150Z', '#ffcf3f') + shape('M292 250 L320 110 H376 L402 250 H390 L368 124 H328 L304 250Z', '#4fb3ea') + shape('M336 122 V200 M362 122 V200', 'none') + box(328, 198, 42, 10, '#9a6038')],
  garden: ['#dff3d8', '#86c763', each([[40, 250, 1.4], [96, 250, 0.9], [320, 250, 1], [376, 250, 1.5]], ([x, y, k]) => shape(`M${x} ${y} C${x - 60 * k} ${y - 60 * k} ${x - 20 * k} ${y - 130 * k} ${x} ${y - 140 * k} C${x + 20 * k} ${y - 130 * k} ${x + 60 * k} ${y - 60 * k} ${x} ${y}Z`, '#4f9a3c') + shape(`M${x} ${y} V${y - 110 * k}`, 'none'))],
  pond: ['#c9ecf7', '#62b7d9', shape('M-10 250 Q80 190 170 250 Q290 180 410 250Z', '#86c763') + each([[30, -8], [48, 6], [360, -4], [378, 8]], ([x, d]) => shape(`M${x} 262 Q${x + d} 210 ${x + d} 170`, 'none') + box(x + d - 6, 150, 12, 30, '#9a6038', 6)) + each([[80, 280], [300, 288], [210, 296]], ([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="28" ry="8" fill="#62c24c" ${L}/>`)],
  toolroom: ['#ecd49a', '#b98a55', box(30, 44, 340, 120, '#d9a25f', 10) + each(n(27), i => `<circle cx="${56 + i % 9 * 36}" cy="${68 + Math.floor(i / 9) * 36}" r="3" fill="#8a5a34"/>`) + box(20, 186, 360, 14, '#8a5a34') + each([44, 120, 260, 330], x => box(x, 200, 26, 50, '#9a6038'))],
  shop: ['#f5eedc', '#c9a88a', each(n(8), i => shape(`M${i * 50} 0 H${i * 50 + 50} V34 Q${i * 50 + 25} 56 ${i * 50} 34Z`, i % 2 ? '#fffdf7' : '#e8413a')) + box(24, 110, 352, 10, '#8a5a34') + box(24, 180, 352, 10, '#8a5a34') + each([50, 110, 290, 344], x => shape(`M${x - 20} 180 Q${x - 30} 148 ${x - 8} 140 H${x + 8} Q${x + 30} 148 ${x + 20} 180Z`, '#ecd49a')) + each([60, 130, 310], x => box(x - 18, 80, 36, 30, '#d9a25f'))],
  lab: ['#e3f1f5', '#b7c9d8', box(24, 70, 120, 10, '#9a6038') + box(266, 70, 120, 10, '#9a6038') + each([[44, '#62c24c'], [84, '#b58be0'], [288, '#4fb3ea'], [340, '#f9a23c']] as [number, string][], ([x, c]) => shape(`M${x} 34 H${x + 14} V46 L${x + 26} 70 H${x - 12} L${x} 46Z`, c)) + box(150, 30, 100, 76, '#c9ecf7') + shape('M200 30 V106 M150 68 H250', 'none') + box(-10, 238, 420, 14, '#94A3B8')],
  street: ['#c9ecf7', '#8f9fbc', each([[10, 130, '#e0bd7a'], [96, 170, '#f6dfb4'], [262, 150, '#d9a25f'], [344, 110, '#e0bd7a']] as [number, number, string][], ([x, y, c]) => box(x, y, 72, 250 - y, c) + shape(`M${x - 8} ${y + 2} L${x + 36} ${y - 42} L${x + 80} ${y + 2}Z`, '#d8423a') + box(x + 14, y + 18, 18, 20, '#c9ecf7') + box(x + 42, y + 18, 18, 20, '#c9ecf7')) + shape('M10 278 H70 M130 278 H190 M250 278 H310 M370 278 H400', 'none')],
  treehouse: ['#d9a25f', '#9a6038', each(n(9), i => box(i * 46 - 6, -10, 44, 270, i % 2 ? '#e0bd7a' : '#d9a25f')) + dot(345, 66, 40, '#c9ecf7') + shape('M345 26 V106 M305 66 H385', 'none') + each([[290, 28], [396, 40], [300, 108]], ([x, y]) => dot(x, y, 14, '#62c24c'))],
  sewing: ['#fbe3ea', '#c9a88a', box(20, 56, 170, 10, '#9a6038') + box(230, 56, 150, 10, '#9a6038') + each([[40, '#e8413a'], [80, '#4fb3ea'], [120, '#ffcf3f'], [160, '#62c24c'], [260, '#b58be0'], [310, '#f9a23c']] as [number, string][], ([x, c]) => box(x - 12, 22, 24, 34, c) + box(x - 16, 18, 32, 7, '#9a6038') + box(x - 16, 50, 32, 7, '#9a6038')) + each(n(20), i => shape(`M${i * 22} 244 H${i * 22 + 12}`, 'none'))],
};
function backdrop(st: Stage2D, key: string) {
  const [wall, floor, art] = SETS[key];
  st.el('rect', { width: 400, height: 300, fill: wall });
  st.el('rect', { y: 250, width: 400, height: 50, fill: floor });
  st.el('g').innerHTML = art;
  st.el('rect', { width: 400, height: 300, fill: '#fffaf0', opacity: 0.55 });
}

// ---------- the picture is the button ----------
function tap(e: SVGElement, label: string, fn: (ev: Event) => void) {
  e.setAttribute('role', 'button');
  e.setAttribute('tabindex', '0');
  e.setAttribute('aria-label', label);
  e.classList.add('mi-tap');
  e.addEventListener('click', fn);
  e.addEventListener('keydown', ev => { const k = (ev as KeyboardEvent).key; if (k === 'Enter' || k === ' ') { ev.preventDefault(); fn(ev); } });
  return e;
}
/** A drawing that bobs, with a ring under it and a finger-sized area over it. */
function item(st: Stage2D, x: number, y: number, ch: string, size: number, label: string, fn: () => void, parent: Element = st.svg) {
  const o = st.g(x, y, parent);
  const w = Math.max(62, size + 10), ht = Math.max(62, size + 14);
  st.el('ellipse', { class: 'mi-ring', cy: 2, rx: w / 2, ry: 11 }, o);
  st.thing(ch, size, st.el('g', { class: 'mi-bob' }, o));
  st.el('rect', { x: -w / 2, y: 12 - ht, width: w, height: ht, fill: 'transparent' }, o);
  return tap(o, label, fn) as Piece;
}
/** A hanging paper label with a word or a number. */
function sign(st: Stage2D, x: number, y: number, text: string, fn: () => void, w = 96) {
  const o = st.g(x, y);
  st.el('rect', { class: 'mi-ring', x: -w / 2 - 5, y: -33, width: w + 10, height: 66, rx: 18 }, o);
  const b = st.paper(st.el('g', { class: 'mi-bob' }, o));
  st.el('rect', { x: -w / 2, y: -28, width: w, height: 56, rx: 14, fill: '#fffdf7', stroke: '#3a2a24', 'stroke-width': 2.5 }, b);
  st.el('text', { y: 7, 'font-size': 19, fill: '#3a2a24' }, b, text);
  return tap(o, text, fn);
}
/** Remembers which picture was chosen and rings it. */
function chooser(ctx: ToyContext, onPick?: (key: string) => void) {
  let chosen: string | null = null;
  const all: SVGElement[] = [];
  return {
    add(key: string, make: (pick: () => void) => SVGElement) {
      const e = make(() => { chosen = key; all.forEach(x => x.setAttribute('aria-pressed', String(x === e))); ctx.sfx.tick(); onPick?.(key); });
      e.setAttribute('aria-pressed', 'false');
      all.push(e);
      return e;
    },
    get: () => chosen,
  };
}
/** A small paper tag with words on it. */
function tag(st: Stage2D, x: number, y: number, text: string, fill = '#fffdf7', w = 90, parent: Element = st.svg) {
  const t = st.g(x, y, parent);
  st.paper(t);
  st.el('rect', { x: -w / 2, y: -17, width: w, height: 34, rx: 10, fill }, t);
  st.el('text', { y: 7, 'font-size': 18, fill: '#3a2a24' }, t, text);
  return t;
}
function prop(st: Stage2D, ch: string, x: number, y: number, size = 56, parent: Element = st.svg) {
  const o = st.g(x, y, parent);
  st.thing(ch, size, st.g(0, 0, o));
  st.play(o.firstElementChild!, [{ scale: '1 0' }, { scale: '1 1' }], { duration: 500, delay: 80, fill: 'backwards' });
  return o;
}
function cheer(st: Stage2D, ok: boolean, x: number, y: number, pip: Hoho) {
  if (ok) st.win(x, y, pip);
  else pip.mood('hmm');
}
/** A game answered by tapping something in the scene: there are no buttons under it. */
const tapGame = (answer: () => string | null, react: (ok: boolean) => Promise<void>, solve: () => void): Game => ({ tools: h('div'), answer, react, solve });
/** A row of signs across the top, one per option. */
function topSigns(st: Stage2D, c: ReturnType<typeof chooser>, options: string[], label: (o: string) => string = o => o) {
  const w = 400 / options.length;
  return options.map(o => c.add(o, fn => sign(st, w * (options.indexOf(o) + 0.5), 38, label(o), fn, Math.min(108, w - 14))));
}
/** A column of signs down the right side. */
function sideSigns(st: Stage2D, c: ReturnType<typeof chooser>, options: string[], label: (o: string) => string = o => o) {
  return options.map((o, i) => c.add(o, fn => sign(st, 350, 54 + i * 68, label(o), fn, 84)));
}
const press = (e: SVGElement | undefined) => e?.dispatchEvent(new Event('click'));

// ---------- 1. compare: longer, heavier, holds more ----------
type Ranked = [string, string, number]; // drawing, name, rank
const FAM: Record<Family, { ask: string; bg: string; set: Ranked[] }> = {
  length: { ask: 'longer', bg: 'garden', set: [['✏️', 'pencil', 2], ['🛏️', 'bed', 4], ['🚌', 'bus', 6]] },
  mass: { ask: 'heavier', bg: 'playground', set: [['🍎', 'apple', 2], ['🐕', 'dog', 3], ['🐘', 'elephant', 5]] },
  capacity: { ask: 'holds more', bg: 'pond', set: [['☕', 'cup', 2], ['🪣', 'bucket', 4], ['🛁', 'bath', 5]] },
};
const COMPARE_PIC: Record<string, [Family, number]> = {
  'an ant': ['length', 1], 'a pencil': ['length', 2], 'a book': ['length', 3], 'a bed': ['length', 4], 'a bus': ['length', 5], 'a football pitch': ['length', 6],
  'a feather': ['mass', 1], 'an apple': ['mass', 2], 'a dog': ['mass', 4], 'a car': ['mass', 5], 'an elephant': ['mass', 6],
  'a spoon': ['capacity', 1], 'a cup': ['capacity', 2], 'a bottle': ['capacity', 3], 'a bucket': ['capacity', 4], 'a bath': ['capacity', 5], 'a swimming pool': ['capacity', 6],
};
/** Show the difference with things a child can count or watch. */
function measureTwo(st: Stage2D, fam: Family, two: Ranked[]) {
  const pip = st.hohoAt(362, 268, 0.7);
  if (fam === 'mass') {
    const see = seesaw(st);
    see.put(see.left, two[0] as Thing);
    see.put(see.right, two[1] as Thing);
    void st.wait(600).then(() => { if (st.alive()) see.tilt(Math.sign(two[1][2] - two[0][2])); });
    return pip;
  }
  two.forEach(([ch, , rank], i) => {
    const y = i ? 250 : 142;
    if (fam === 'length') {
      prop(st, ch, 52, y - 30, 48);
      const bar = st.paper(st.el('rect', { x: 92, y: y - 44, width: rank * 42, height: 20, rx: 10, fill: i ? '#8B5CF6' : '#EF4444' }));
      bar.style.transformBox = 'fill-box';
      st.play(bar, [{ scale: '0 1' }, { scale: '1 1' }], { duration: 1000, delay: 250, fill: 'backwards' });
    } else {
      prop(st, ch, 52, y, 56);
      for (let k = 0; k < rank; k++) {
        const cup = st.g(112 + k * 34, y - 6);
        st.thing('☕', 28, cup);
        st.play(cup.firstElementChild!, [{ scale: '0' }, { scale: '1' }], { duration: 300, delay: 300 + k * 220, fill: 'backwards' });
      }
    }
  });
  return pip;
}
const compareGame: Maker = (st, q, ctx) => {
  // Keep the two things in the order the question names them.
  const two: Ranked[] = q.options.map(o => [EMOJI[o], o, COMPARE_PIC[o][1]]);
  const fam = COMPARE_PIC[q.options[0]][0];
  backdrop(st, FAM[fam].bg);
  const layer = st.g(), pip = st.hohoAt(200, 268, 0.7), c = chooser(ctx);
  const els = two.map((t, i) => c.add(t[1], fn => item(st, 95 + i * 210, 264, t[0], 80, t[1].replace(/^(a|an) /, ''), fn, layer)));
  const reveal = () => { layer.remove(); pip.remove(); return measureTwo(st, fam, two); };
  return tapGame(c.get, async ok => {
    const p = reveal();
    await st.wait(1500);
    if (st.alive()) cheer(st, ok, 200, 120, p);
  }, () => { press(els.find((_, i) => two[i][1] === q.target)); reveal(); });
};
const compareTopic: Topic = {
  name: '🐘 Compare',
  build({ st, say, ctx, again }) {
    let page: HTMLElement | undefined;
    const fams: [Family, string][] = [['length', '📏 Length'], ['mass', '⚖️ Mass'], ['capacity', '🫗 Holds']];
    const open = (fam: Family) => {
      const f = FAM[fam], two: Ranked[] = [];
      st.svg.querySelectorAll(':scope > :not(defs)').forEach(e => e.remove());
      backdrop(st, f.bg);
      say('Tap two things to compare.');
      const els = f.set.map((t, i) => item(st, 80 + i * 120, 268, t[0], 62 + i * 10, t[1], () => {
        if (two.includes(t) || two.length > 1) return;
        two.push(t);
        els[i].setAttribute('aria-pressed', 'true');
        ctx.sfx.tick();
        if (two.length < 2) { say('Now tap another one.'); return; }
        els.forEach(e => e.remove());
        measureTwo(st, fam, two);
        sign(st, 200, 40, '↻ Again', again, 110);
        const big = two[0][2] > two[1][2] ? two[0] : two[1];
        say(`The ${big[1]} ${fam === 'capacity' ? 'holds more.' : `is ${f.ask}.`}`);
      }));
      page?.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', String(fams[i][0] === fam)));
    };
    page = h('div', { class: 'grid grid-cols-3 gap-2' }, ...fams.map(([f, name]) => button(name, () => open(f), PLAIN, 'scene-sub')));
    open('length');
    return page;
  },
};

// ---------- 2. how full is the jug ----------
const FULL: [string, number, string][] = [['empty', 0, 'Empty. No water at all.'], ['half full', 2, 'Half full. Water up to the middle.'], ['full', 4, 'Full. Water up to the top!']];
const fullTopic: Topic = {
  name: '🐠 How full',
  build({ st, say, ctx }) {
    backdrop(st, 'pond');
    const pip = st.hohoAt(375, 268, 0.45);
    say('Tap a fish tank. How full is it?');
    FULL.forEach(([name, level, line], i) => {
      tank(st, 40 + i * 120, 90, 150, 4)(level);
      tag(st, 78 + i * 120, 272, name, '#fffdf7', 100);
      const o = st.g(78 + i * 120, 272);
      st.el('rect', { class: 'mi-ring', x: -54, y: -22, width: 108, height: 44, rx: 14 }, o);
      st.el('rect', { x: -55, y: -190, width: 110, height: 212, fill: 'transparent' }, o);
      tap(o, name, () => { pip.jump(); ctx.sfx.tick(); say(line); });
    });
    return h('div');
  },
};
const jugLevelGame: Maker = (st, q, ctx) => {
  backdrop(st, 'pond');
  tank(st, 162, 90, 160, 4)((q.jug ?? 0) * 4);
  const pip = st.hohoAt(340, 268, 0.8), c = chooser(ctx);
  const els = topSigns(st, c, q.options);
  return tapGame(c.get, async ok => cheer(st, ok, 200, 110, pip), () => { press(els[q.options.indexOf(q.target)]); });
};
/** "A jug holds 600 ml when it is full. How much is in it when it is half full?" */
const capHalfGame: Maker = (st, q, ctx) => {
  backdrop(st, 'pond');
  const set = tank(st, 162, 90, 160, 4), pip = st.hohoAt(340, 268, 0.8), c = chooser(ctx);
  set(2);
  tag(st, 100, 93, `${q.prompt.match(/holds (\d+ ml)/)![1]} →`, '#ffd766', 108);
  const els = topSigns(st, c, q.options);
  return tapGame(c.get, async ok => cheer(st, ok, 200, 110, pip), () => { press(els[q.options.indexOf(q.target)]); });
};

// ---------- 3. mass: how much stuff (grade 2) ----------
/** Two things held up by blocks. drop() lets the heavier side go down. */
function held(st: Stage2D, pair: Thing[]) {
  const see = seesaw(st);
  see.put(see.left, pair[0]);
  see.put(see.right, pair[1]);
  const blocks = [52, 324].map(x => st.paper(st.el('rect', { x, y: 196, width: 24, height: 58, rx: 6, fill: '#b96a30' })));
  return { see, drop() { blocks.forEach(b => b.remove()); see.tilt(Math.sign(pair[1][2] - pair[0][2])); } };
}
function side(st: Stage2D, e: SVGElement, label: string, fn: () => void) {
  e.prepend(st.el('ellipse', { class: 'mi-ring', cy: 2, rx: 38, ry: 11 }));
  st.el('rect', { x: -38, y: -60, width: 76, height: 72, fill: 'transparent' }, e);
  return tap(e, label, fn);
}
const massTopic: Topic = {
  name: '⚖️ Mass',
  build({ st, say, ctx, again }) {
    backdrop(st, 'shop');
    const scales = held(st, [['🎈', 'balloon', 1], ['🪨', 'stone', 3]]), pip = st.hohoAt(200, 292, 0.5);
    let done = false;
    say('Big does not always mean heavy. Tap a block to pull it!');
    const pull = () => {
      if (done) return;
      done = true;
      scales.drop(); pip.jump(); ctx.sfx.tick();
      say('The small stone has more stuff inside. More mass!');
      sign(st, 200, 40, '↻ Again', again, 110);
    };
    for (const x of [64, 336]) {
      const o = st.g(x, 254);
      st.el('rect', { x: -32, y: -64, width: 64, height: 72, fill: 'transparent' }, o);
      tap(o, 'Pull the block', pull);
    }
    return h('div');
  },
};
const massGame: Maker = (st, q, ctx) => {
  backdrop(st, 'shop');
  // The second thing in MASS_PAIRS is the one with more mass.
  const heavy = q.prompt.includes('more mass') ? q.target : q.options.find(o => o !== q.target)!;
  const pair: Thing[] = q.options.map(o => [EMOJI[o], o, o === heavy ? 3 : 1]);
  const scales = held(st, pair), pip = st.hohoAt(200, 292, 0.5), c = chooser(ctx);
  const els = [scales.see.left, scales.see.right].map((e, i) => c.add(pair[i][1], fn => side(st, e, pair[i][1].replace(/^(a|an) /, ''), fn)));
  return tapGame(c.get, async ok => { scales.drop(); cheer(st, ok, 200, 120, pip); }, () => { scales.drop(); press(els[q.options.indexOf(q.target)]); });
};

// ---------- 4. read a scale ----------
interface Dial { max: number; step: number; labelEvery: number; u: string; ch: string; c: string }
/** One tall paper gauge for every unit, so a child learns one way of reading. */
function gauge(st: Stage2D, d: Dial) {
  const top = 40, ht = 210, x = 150, steps = d.max / d.step, y = (v: number) => top + ht - ht * v / d.max;
  st.paper(st.el('rect', { x: x - 6, y: top - 14, width: 56, height: ht + 28, rx: 26, fill: '#fffdf7' }));
  const fill = st.el('rect', { class: 'mi-water', x: x + 6, width: 32, rx: 8, fill: d.c, y: y(0), height: 0 });
  for (let i = 0; i <= steps; i++) {
    const at = y(i * d.step), big = i % d.labelEvery === 0;
    st.el('line', { x1: x + 50, x2: x + (big ? 70 : 61), y1: at, y2: at, stroke: '#3a2a24', 'stroke-width': big ? 3 : 2 });
    if (big) st.el('text', { x: x + 94, y: at + 5, 'font-size': 15 }, st.svg, i * d.step);
  }
  prop(st, d.ch, 70, 150, 70);
  st.el('text', { x: 70, y: 190, 'font-size': 22 }, st.svg, d.u);
  return { y, x: x + 50, set(v: number) { fill.setAttribute('y', String(y(v))); fill.setAttribute('height', String(ht * v / d.max)); } };
}
/** Hoho hops up the small steps and counts along. */
async function countUp(st: Stage2D, sc: ReturnType<typeof gauge>, d: Dial, v: number, pip: Hoho, ctx: ToyContext, mark: { at?: Element }) {
  for (let i = 1; i <= v / d.step; i++) {
    await st.go(pip, 300, sc.y(i * d.step) + 20, { s: 0.45, ms: 220 });
    if (!st.alive()) return;
    ctx.sfx.tick();
    mark.at?.remove();
    mark.at = tag(st, sc.x + 86, sc.y(i * d.step), String(i * d.step), '#ffd766', 52);
  }
}
const DIALS: Record<string, Dial> = {
  t: { max: 40, step: 2, labelEvery: 5, u: '°C', ch: '🌡️', c: '#e8413a' },
  g: { max: 1000, step: 100, labelEvery: 2, u: 'g', ch: '⚖️', c: '#f9a23c' },
  ml3: { max: 500, step: 50, labelEvery: 2, u: 'ml', ch: '🫗', c: '#38BDF8' },
  ml2: { max: 100, step: 10, labelEvery: 2, u: 'ml', ch: '🫗', c: '#38BDF8' },
  cm: { max: 20, step: 2, labelEvery: 5, u: 'cm', ch: '📏', c: '#f9a23c' },
};
const scaleTopic: Topic = {
  name: '🌡️ Scales',
  build({ st, say, ctx, stage }) {
    const subs: [string, string][] = stage === 2 ? [['ml2', '🫗 Water'], ['cm', '📏 Ruler']] : [['t', '🌡️ Hot'], ['g', '⚖️ Grams'], ['ml3', '🫗 Water']];
    let run = 0, row: HTMLElement | undefined;
    const open = (key: string) => {
      const mine = ++run, d = DIALS[key];
      st.svg.querySelectorAll(':scope > :not(defs)').forEach(e => e.remove());
      backdrop(st, 'lab');
      const sc = gauge(st, d), pip = st.hohoAt(300, 268, 0.45), mark: { at?: Element } = {};
      let v = d.step * 3, busy = false;
      sc.set(v);
      say('Tap the gauge, high or low!');
      const to = async (next: number) => {
        if (busy) return;
        v = Math.max(d.step, Math.min(d.max, next));
        sc.set(v);
        busy = true;
        await countUp(st, sc, d, v, pip, ctx, mark);
        if (!st.alive() || mine !== run) return;
        busy = false;
        say(`${v} ${d.u === '°C' ? 'degrees' : UNIT_NAME[d.u as 'ml' | 'g' | 'cm'].name + 's'}`);
      };
      const hit = st.el('rect', { x: 120, y: 26, width: 150, height: 236, fill: 'transparent' });
      tap(hit, 'Gauge. Arrow keys move the level.', ev => {
        const e = ev as MouseEvent, m = st.svg.getScreenCTM?.();
        const at = m && e.clientX ? new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()) : null;
        void to(at ? Math.round((250 - at.y) / 210 * d.max / d.step) * d.step : v + d.step);
      });
      hit.addEventListener('keydown', ev => { const k = (ev as KeyboardEvent).key; if (k === 'ArrowUp') void to(v + d.step); if (k === 'ArrowDown') void to(v - d.step); });
      if (key === 'ml2') sign(st, 345, 60, '➗ Half', async () => { await to(50); if (mine === run) say('Half of 100 is 50 millilitres.'); }, 90);
      row?.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', String(subs[i][0] === key)));
    };
    row = h('div', { class: 'grid grid-flow-col auto-cols-fr gap-2' }, ...subs.map(([k, name]) => button(name, () => open(k), PLAIN, 'scene-sub')));
    open(subs[0][0]);
    return row;
  },
};
const scaleReadGame: Maker = (st, q, ctx) => {
  const s = q.scale!, v = s.value!;
  const d: Dial = { max: s.max, step: s.step, labelEvery: s.labelEvery, u: s.unit, ch: s.unit === '°C' ? '🌡️' : s.unit === 'g' ? '⚖️' : s.unit === 'ml' ? '🫗' : '📏', c: s.color === 'blue' ? '#38BDF8' : s.color === 'rose' ? '#e8413a' : '#f9a23c' };
  backdrop(st, 'lab');
  const sc = gauge(st, d), pip = st.hohoAt(285, 268, 0.45), c = chooser(ctx);
  sc.set(v);
  const els = sideSigns(st, c, q.options);
  return tapGame(c.get, async ok => {
    await countUp(st, sc, d, v, pip, ctx, {});
    if (st.alive()) cheer(st, ok, 300, sc.y(v), pip);
  }, () => { press(els[q.options.indexOf(q.target)]); });
};

// ---------- the ruler: read a line, or find where it stops ----------
function rulerGame(mode: 'read' | 'end'): Maker {
  return (st, q, ctx) => {
    st.scenery('#f5eedc', '#c9a88a');
    const nums = ruler(st, 214), pip = st.hohoAt(cmx(0), 176, 0.6), c = chooser(ctx);
    const bar = (len: number) => st.paper(st.el('rect', { x: X0, y: 180, width: len * (cmx(1) - X0), height: 26, rx: 13, fill: '#8B5CF6' }));
    if (mode === 'read') bar(q.scale!.value!);
    const els = topSigns(st, c, q.options, mode === 'read' ? o => o : o => `${o} cm`);
    const walk = async (len: number) => {
      for (let i = 1; i <= len; i++) {
        await st.go(pip, cmx(i), 176, { s: 0.6, ms: 260 });
        if (!st.alive()) return;
        ctx.sfx.tick();
        nums[i].setAttribute('fill', '#DC2626');
      }
    };
    const want = mode === 'read' ? q.scale!.value! : Number(q.target);
    return tapGame(c.get, async ok => {
      if (mode === 'end') bar(want);
      await walk(want);
      if (st.alive()) cheer(st, ok, cmx(want), 130, pip);
    }, () => { if (mode === 'end') bar(want); press(els[q.options.indexOf(q.target)]); });
  };
}

// ---------- 5. how big is it: number and unit ----------
const GROW: Record<string, number> = { cm: 0.35, m: 1, km: 2.6, g: 0.5, kg: 1.4, ml: 0.5, l: 1.4 };
const DRAW: Record<string, number> = { cm: 0.8, m: 1.6, km: 1.9, g: 0.8, kg: 1.3, ml: 0.8, l: 1.3 };
/** The thing really becomes the size that was picked, so a silly answer looks silly. */
function sizeGame(kind: 'sensible' | 'bestUnit'): Maker {
  return (st, q, ctx) => {
    const t = THINGS.find(x => q.prompt.endsWith(`${x.q}?`))!;
    backdrop(st, 'street');
    const o = prop(st, t.e, 230, 252, 64 * DRAW[t.u]), pip = st.hohoAt(80, 268, 0.8), c = chooser(ctx);
    const els = topSigns(st, c, q.options);
    return tapGame(c.get, async ok => {
      const unit = kind === 'bestUnit' ? c.get()! : c.get()!.split(' ')[1];
      await st.go(o, 230, 252, { s: ok ? 1 : GROW[unit] / GROW[t.u], ms: 900 });
      if (!st.alive()) return;
      cheer(st, ok, 230, 150, pip);
      if (!ok) void st.wait(1600).then(() => { if (st.alive()) void st.go(o, 230, 252); });
    }, () => { press(els[q.options.indexOf(q.target)]); });
  };
}
const SIZES = [{ ch: '📎', name: 'paper clip', v: 3, u: 'cm', k: 0.5 }, { ch: '✏️', name: 'pencil', v: 15, u: 'cm', k: 0.8 }, { ch: '🚪', name: 'door', v: 2, u: 'm', k: 1.6 }, { ch: '🚌', name: 'bus', v: 10, u: 'm', k: 1.9 }];
const sizeTopic: Topic = {
  name: '🚪 How big',
  build({ st, say, ctx }) {
    const show = (t?: typeof SIZES[number]) => {
      st.svg.querySelectorAll(':scope > :not(defs)').forEach(e => e.remove());
      backdrop(st, 'street');
      const shown = t ?? SIZES[2];
      prop(st, shown.ch, 230, 252, 64 * shown.k);
      const pip = st.hohoAt(80, 268, 0.8);
      SIZES.forEach(x => item(st, 52 + SIZES.indexOf(x) * 84, 78, x.ch, 44, x.name, () => { ctx.sfx.tick(); show(x); }).setAttribute('aria-pressed', String(x === t)));
      if (!t) { say('Tap a thing on top. How big is it?'); return; }
      say(`The ${t.name} is about ${t.v} ${t.u === 'm' ? 'metres' : 'centimetres'}.`);
      const count = Math.min(t.v, 10), w = 230 / count;
      for (let i = 0; i < count; i++) {
        const m = st.g(120 + i * w, 282);
        st.paper(st.el('rect', { x: 0, y: -12, width: w - 3, height: 18, rx: 4, fill: i % 2 ? '#ffd766' : '#f9a23c' }, m));
        st.play(m.firstElementChild!, [{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: i * 120, fill: 'backwards' });
      }
      tag(st, 352, 130, `${t.v} ${t.u}`, '#ffd766', 80);
      pip.jump();
    };
    show();
    return h('div');
  },
};

// ---------- 6. the measuring stairs: units and converting ----------
type Stair = [string, string, number?]; // symbol, name, how many of the next one
const STAIR: Record<Family, Stair[]> = { length: [['km', 'kilometre', 1000], ['m', 'metre', 100], ['cm', 'centimetre']], mass: [['kg', 'kilogram', 1000], ['g', 'gram']], capacity: [['l', 'litre', 1000], ['ml', 'millilitre']] };
function stairs(st: Stage2D, list: Stair[]) {
  backdrop(st, 'treehouse');
  return list.map(([u, name], i) => {
    const x = 20 + i * 125, y = 110 + i * 60;
    st.piece(`<path d="M${x} 310 V${y} H${x + 125} V310Z" fill="${['#ecd49a', '#e0bd7a', '#c9a88a'][i]}" ${L}/>`, 80 + i * 140);
    tag(st, x + 62, y + 28, u, '#fffdf7', 56);
    st.el('text', { x: x + 62, y: y + 64, 'font-size': 14 }, st.svg, name);
    return { x: x + 40, y };
  });
}
/** Walking down a step breaks every block into many small ones. */
function blocks(st: Stage2D, x: number, y: number, count: number) {
  const o = st.g(x, y);
  for (let i = 0; i < Math.min(count, 30); i++) st.el('rect', { width: 8, height: 8, rx: 2, fill: '#0F766E' }, st.g((i % 10) * 9 - 40, -Math.floor(i / 10) * 9, o));
  return o;
}
const stairTopic: Topic = {
  name: '🪜 Stairs',
  build({ st, say, ctx, stage }) {
    const fams: [Family, string][] = stage === 2 ? [] : [['length', '📏 Length'], ['mass', '⚖️ Mass'], ['capacity', '🫗 Holds']];
    let run = 0, row: HTMLElement | undefined;
    const open = (fam: Family) => {
      const mine = ++run, list = stage === 2 ? STAIR.length.slice(1) : STAIR[fam];
      st.svg.querySelectorAll(':scope > :not(defs)').forEach(e => e.remove());
      const at = stairs(st, list), pip = st.hohoAt(at[0].x, at[0].y, 0.55);
      let here = 0, busy = false, pile: Element | undefined, label: Element | undefined;
      const put = () => {
        let v = 1;
        for (let i = 0; i < here; i++) v *= list[i][2]!;
        pile?.remove(); label?.remove();
        pile = blocks(st, at[here].x + 20, at[here].y - 62, here ? 30 : 1);
        label = tag(st, at[here].x + 30, Math.max(18, at[here].y - 105), `${v.toLocaleString('en-US')} ${list[here][0]}`, '#ffd766', 110);
      };
      put();
      say('Tap a step. Hoho walks there.');
      const walk = async (to: number) => {
        if (busy || to === here) return;
        busy = true;
        const d = Math.sign(to - here);
        while (here !== to) {
          const next = here + d;
          await st.go(pip, (at[here].x + at[next].x) / 2, Math.min(at[here].y, at[next].y) - 30, { s: 0.55, ms: 250 });
          await st.go(pip, at[next].x, at[next].y, { s: 0.55, ms: 250 });
          if (!st.alive() || mine !== run) return;
          here = next;
          put();
          ctx.sfx.tick();
        }
        busy = false;
        say(here ? `Smaller unit, so many more of them. 1 ${list[here - 1][1]} is ${list[here - 1][2]} ${list[here][1]}s.` : `One big ${list[0][1]}.`);
      };
      list.forEach(([, name], i) => {
        const o = st.g(20 + i * 125, 110 + i * 60);
        st.el('rect', { class: 'mi-ring', x: 4, y: 2, width: 117, height: 12, rx: 6 }, o);
        st.el('rect', { width: 125, height: 200 - i * 60, fill: 'transparent' }, o);
        tap(o, `Step ${name}`, () => { void walk(i); });
      });
      row?.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', String(fams[i][0] === fam)));
    };
    row = h('div', { class: 'grid grid-flow-col auto-cols-fr gap-2' }, ...fams.map(([f, name]) => button(name, () => open(f), PLAIN, 'scene-sub')));
    open('length');
    return row;
  },
};
/** "How many cm are in 2 m?" */
const convertGame: Maker = (st, q, ctx) => {
  const [, small, count, big] = q.prompt.match(/How many (\w+) are in (\d+) (\w+)\?/)!;
  const unit = CONVERT.find(x => x.big === big && x.small === small)!, k = Number(count);
  const step = (u: string): Stair => [u, UNIT_NAME[u as 'm'].name];
  const at = stairs(st, [step(big), step(small)]), pip = st.hohoAt(at[0].x, at[0].y, 0.55), c = chooser(ctx);
  blocks(st, at[0].x + 20, at[0].y - 60, k);
  tag(st, at[0].x + 30, at[0].y - 95, `${k} ${big}`, '#ffd766');
  const els = sideSigns(st, c, q.options, o => `${o} ${small}`);
  const breakUp = async () => {
    for (let i = 1; i <= k && st.alive(); i++) {
      blocks(st, at[1].x - 16, at[1].y - 20 - i * 28, 30);
      tag(st, at[1].x + 71, at[1].y - 30 - i * 28, `${i * unit.n}`, '#fffdf7', 76);
      ctx.sfx.tick();
      await st.wait(600);
    }
  };
  return tapGame(c.get, async ok => {
    await st.go(pip, (at[0].x + at[1].x) / 2, at[0].y - 30, { s: 0.55, ms: 300 });
    await st.go(pip, at[1].x, at[1].y, { s: 0.55, ms: 300 });
    await breakUp();
    if (st.alive()) cheer(st, ok, 200, 90, pip);
  }, () => { press(els[q.options.indexOf(q.target)]); void breakUp(); });
};

// ---------- 7. which is more: two different units (grade 3) ----------
const inSmall = (text: string) => {
  const [v, u] = text.split(' ');
  const c = CONVERT.find(x => x.big === u);
  return c ? { v: Number(v) * c.n, u: c.small } : { v: Number(v), u };
};
/** Two ribbons that unroll to their real length in the same small unit. */
function ribbons(st: Stage2D, two: string[]) {
  backdrop(st, 'sewing');
  const values = two.map(inSmall), max = Math.max(...values.map(x => x.v));
  const bars = two.map((text, i) => {
    const y = 110 + i * 70, fill = i ? '#8B5CF6' : '#e8413a';
    tag(st, 52, y, text);
    st.paper(st.el('rect', { x: 104, y: y - 18, width: 34, height: 36, rx: 17, fill }));
    return st.paper(st.el('rect', { x: 120, y: y - 9, width: 0, height: 18, rx: 6, fill }));
  });
  const unroll = () => bars.forEach((bar, i) => {
    bar.setAttribute('width', String(values[i].v / max * 250));
    bar.style.transformBox = 'fill-box';
    st.play(bar, [{ scale: '0 1' }, { scale: '1 1' }], { duration: 1200 });
    void st.wait(1200).then(() => { if (st.alive()) tag(st, 300, 82 + i * 70, `${values[i].v.toLocaleString('en-US')} ${values[i].u}`, '#ffd766', 100); });
  });
  const roll = (i: number, fn: () => void) => {
    const e = st.g(70, 110 + i * 70);
    st.el('rect', { class: 'mi-ring', x: -62, y: -27, width: 136, height: 54, rx: 16 }, e);
    st.el('rect', { x: -62, y: -30, width: 140, height: 60, fill: 'transparent' }, e);
    return tap(e, two[i], fn);
  };
  return { unroll, roll };
}
const ribbonTopic: Topic = {
  name: '🎀 Which is more',
  build({ st, say, ctx }) {
    const two = ['1 m', '150 cm'], r = ribbons(st, two), pip = st.hohoAt(360, 292, 0.55);
    let done = false;
    say('Tap a ribbon to unroll them.');
    two.forEach((_, i) => r.roll(i, () => {
      if (done) return;
      done = true;
      r.unroll(); pip.jump(); ctx.sfx.tick();
      say('150 centimetres is longer. 1 metre is 100 centimetres.');
    }));
    return h('div');
  },
};
const ribbonGame: Maker = (st, q, ctx) => {
  const r = ribbons(st, q.options), pip = st.hohoAt(360, 292, 0.55), c = chooser(ctx);
  const els = q.options.map((o, i) => c.add(o, fn => r.roll(i, fn)));
  return tapGame(c.get, async ok => {
    r.unroll();
    await st.wait(1300);
    if (st.alive()) cheer(st, ok, 200, 80, pip);
  }, () => { press(els[q.options.indexOf(q.target)]); r.unroll(); });
};

// ---------- 8. which tool ----------
const TOOL_PIC: Record<string, string> = { ruler: '📏', scales: '⚖️', 'measuring jug': '🫗', thermometer: '🌡️' };
const JOB_PIC: Record<string, string> = {
  'how long a desk is': '📏', 'how tall you are': '🚪', 'how wide a book is': '📖',
  'how heavy a bag is': '🎒', 'how heavy an apple is': '🍎', 'how heavy a cat is': '🐈',
  'how much water a bottle holds': '🍼', 'how much juice is in a jug': '🧃', 'how much milk is in a cup': '☕',
  'how hot the weather is': '☀️', 'how hot a drink is': '☕', 'how cold a fridge is': '🧊',
};
/** The tools on the shelf, in a row. */
const shelf = (tools: string[]) => tools.map((t, i): [string, number] => [t, 200 + (i - (tools.length - 1) / 2) * 92]);
const toolTopic: Topic = {
  name: '🧰 Tools',
  build({ st, say, ctx, stage }) {
    backdrop(st, 'toolroom');
    const pip = st.hohoAt(70, 268, 0.9), c = chooser(ctx);
    let thing: Piece | undefined, inHand: Piece | undefined;
    say('Tap a tool. Watch what it can measure.');
    const JOBS: Record<string, [string, string]> = {
      ruler: ['✏️', 'A ruler tells how long the pencil is.'], scales: ['🐈', 'Scales tell how heavy the cat is.'],
      'measuring jug': ['🧃', 'A measuring jug tells how much juice there is.'], thermometer: ['☕', 'A thermometer tells how hot the drink is.'],
    };
    for (const [tool, x] of shelf(Object.keys(TOOL_PIC).filter(t => stage >= 3 || t !== 'thermometer'))) {
      c.add(tool, fn => item(st, x, 82, TOOL_PIC[tool], 52, tool, () => {
        fn();
        thing?.remove(); inHand?.remove();
        thing = prop(st, JOBS[tool][0], 290, 250, 80);
        inHand = st.g(x, 82);
        st.thing(TOOL_PIC[tool], 60, inHand);
        void st.go(inHand, 215, 250, { ms: 700 });
        pip.jump();
        say(JOBS[tool][1]);
      }));
    }
    return h('div');
  },
};
const chooseToolGame: Maker = (st, q, ctx) => {
  const job = q.prompt.replace(/^Which tool measures (.*)\?$/, '$1');
  backdrop(st, 'toolroom');
  const pip = st.hohoAt(70, 268, 0.9), o = prop(st, JOB_PIC[job], 290, 250, 80);
  let inHand: Piece | undefined;
  const c = chooser(ctx, tool => {
    inHand?.remove();
    inHand = st.g(90, 230);
    st.thing(TOOL_PIC[tool], 60, inHand);
    void st.go(inHand, 175, 250);
    void st.go(o, 290, 250);
  });
  const els = shelf(q.options).map(([tool, x]) => c.add(tool, fn => item(st, x, 82, TOOL_PIC[tool], 52, tool, fn)));
  return tapGame(c.get, async ok => {
    if (!inHand) return;
    await st.go(inHand, 225, 250, { r: ok ? 0 : 35, ms: 500 });
    if (!st.alive()) return;
    if (ok) { void st.go(o, 290, 225); st.win(290, 170, pip); }
    else { pip.mood('hmm'); void st.go(inHand, 175, 250); }
  }, () => { press(els[q.options.indexOf(q.target)]); });
};

/** The older questions, each played in its own scene. */
export const REST_GAMES: Record<
  'compare' | 'jugLevel' | 'chooseTool' | 'lineRead' | 'lineEnd' | 'massStuff' | 'capHalf' | 'scaleRead' | 'sensible' | 'bestUnit' | 'convert' | 'unitCompare', Maker
> = {
  compare: compareGame, jugLevel: jugLevelGame, chooseTool: chooseToolGame, lineRead: rulerGame('read'), lineEnd: rulerGame('end'), massStuff: massGame,
  capHalf: capHalfGame, scaleRead: scaleReadGame, sensible: sizeGame('sensible'), bestUnit: sizeGame('bestUnit'), convert: convertGame, unitCompare: ribbonGame,
};
export const REST_TOPICS: Record<number, Topic[]> = {
  1: [compareTopic, fullTopic, toolTopic],
  2: [compareTopic, massTopic, scaleTopic, sizeTopic, stairTopic],
  3: [scaleTopic, toolTopic, sizeTopic, stairTopic, ribbonTopic],
};
