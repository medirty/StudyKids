// Pattern Maker grade 3 as pop-up book scenes: print shop and paper shapes (approved mockup
// phase2-patternmaker-popup.html). Explore uses the pack's explore set, Challenge the question. Grade 2 lives in grade2.ts.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { Explore3, PatternMakerAnswer, PatternMakerQuestion } from '../../../packs/art/patternMaker';
import { PICTURES, SHAPE_LABEL, type ShapeId } from '../../../packs/art/patternDraw';
import { button, h } from '../../../ui/dom';
import { L } from '../../math/measureIt/art';
import { tap } from '../../math/measureIt/rest';
import { createStage, type Piece, type Stage2D } from '../../math/measureIt/stage';
import { sad, type Hoho } from '../../math/mirrorMove/page';

const INK = '#3a2a24';
const COLUMN = 'flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto';
type Say = (text: string) => void;
type Answer = ChallengeView<PatternMakerAnswer>;
type Kind<K> = Extract<PatternMakerQuestion, { kind: K }>;

// ---------- paper pieces ----------
function room(st: Stage2D, sky: string) {
  st.el('rect', { width: 400, height: 300, fill: sky });
  st.piece(`<path d="M-10 232 Q100 222 200 232 T410 228 V310 H-10Z" fill="#cfe3a4" ${L}/>`, 0);
  st.el('rect', { width: 400, height: 300, fill: '#fffaf0', opacity: 0.4 });
}
const guide = (st: Stage2D) => st.hohoAt(36, 294, 0.55);
/** Makes a picture the button. The chosen one glows in its own shape. */
export function pickable(st: Stage2D, o: Piece, w: number, ht: number, dy: number, text: string, role: string, fn: (ev: Event) => void) {
  st.el('rect', { x: -w / 2, y: dy - ht + 12, width: w, height: ht, fill: 'transparent' }, o);
  o.classList.add('tm-pick');
  o.dataset.role = role;
  return tap(o, text, fn) as Piece;
}
function paperRect(st: Stage2D, x: number, y: number, w: number, ht: number, rx: number, parent: Element = st.svg, fill = '#fffdf7') {
  return st.paper(st.el('rect', { x, y, width: w, height: ht, rx, fill, stroke: INK, 'stroke-width': 2.5 }, parent));
}
const slot = (st: Stage2D, x: number, y: number, w = 54, ht = 54) =>
  st.el('rect', { x: x - w / 2, y: y - ht / 2, width: w, height: ht, rx: 10, fill: '#fffdf7', stroke: '#b79b72', 'stroke-width': 2.5, 'stroke-dasharray': '6 6' });

// ---------- paper shapes ----------
type Shape = ShapeId | 'star';
const SHAPES: Record<Shape, [name: string, colour: string, tag: string]> = {
  triangle: ['triangle', '#EF4444', '<path d="M0 -20 L22 18 H-22Z"'],
  square: ['square', '#3B82F6', '<rect x="-18" y="-18" width="36" height="36" rx="3"'],
  circle: ['circle', '#FACC15', '<circle r="19"'],
  rectangle: ['long box', '#92400E', '<rect x="-9" y="-22" width="18" height="44" rx="3"'],
  star: ['star', '#22c55e', '<path d="M0 -22 L6 -7 L22 -6 L10 5 L14 21 L0 12 L-14 21 L-10 5 L-22 -6 L-6 -7Z"'],
};
/** The question's tiles (from the content pack) as paper shapes. */
const FROM_TILE: Record<string, Shape> = { '🔺': 'triangle', '🟦': 'square', '🟡': 'circle', '⭐': 'star',
  ...Object.fromEntries(Object.entries(SHAPE_LABEL).map(([id, label]) => [label, id as ShapeId])) };
function shape(st: Stage2D, parent: Element, id: Shape, k = 1) {
  const o = st.paper(st.el('g', {}, parent));
  o.innerHTML = `<g transform="scale(${k})">${SHAPES[id][2]} fill="${SHAPES[id][1]}" ${L}/></g>`;
  return o;
}
/** A wooden stamp block with a shape on it. */
function block(st: Stage2D, x: number, y: number, id: Shape, role: string, fn: () => void) {
  const o = st.g(x, y), b = st.el('g', {}, o);
  paperRect(st, -27, -27, 54, 54, 12, b, '#f3d9a8');
  shape(st, b, id, 0.9);
  return pickable(st, o, 60, 60, 18, SHAPES[id][0], role, fn);
}
/** A picture's shapes, stacked from top to bottom. */
const picture = (st: Stage2D, parent: Element, parts: ShapeId[], x: number, y: number, k: number, gap = 0) =>
  parts.map((id, i) => { const o = st.g(x, y + (i - 1) * (44 + gap) * k, parent); shape(st, o, id, k); return o; });

// ---------- Explore ----------
interface Page { st: Stage2D; ctx: ToyContext; say: Say; pip: Hoho }

/** Grade 3: pick stamps for a block, the red roller prints it again and again. */
function printExplore({ st, ctx, say, pip }: Page, set: Explore3) {
  const unit: Shape[] = [], printed = new Set<string>();
  let busy = false, finished = false;
  (set.stamps as Shape[]).forEach((id, i) => block(st, 176 + i * 60, 48, id, 'tick', () => {
    if (busy) return;
    if (unit.length === 3) unit.length = 0;
    unit.push(id);
    ctx.sfx.tick();
    draw();
  }));
  paperRect(st, 74, 96, 184, 66, 14, st.svg, '#c99150');
  [0, 1, 2].forEach(i => slot(st, 108 + i * 58, 129, 50, 50));
  const held = st.g(0, 0);
  const draw = () => {
    held.replaceChildren();
    unit.forEach((id, i) => shape(st, st.g(108 + i * 58, 129, held), id, 0.85));
  };
  paperRect(st, 14, 184, 372, 58, 8);
  const paper = st.g(0, 0);
  const roller = st.g(322, 129), b = st.paper(st.el('g', { class: 'mi-bob' }, roller));
  b.innerHTML = `<path d="M0 -30 V-12 M0 -12 H-30 V6 M0 -12 H30 V6" fill="none" stroke="#8a5a34" stroke-width="7" stroke-linecap="round"/><rect x="-36" y="0" width="72" height="28" rx="14" fill="#e8413a" ${L}/>`;
  pickable(st, roller, 84, 70, 26, 'Print', 'next', () => { void print(); });
  async function print() {
    if (busy) return;
    if (unit.length < 2) return say('Pick at least 2 stamps.');
    busy = true;
    const size = unit.length, all = [...unit, ...unit, ...unit], step = 348 / all.length;
    paper.replaceChildren();
    printed.add(unit.join());
    say('Print!');
    await st.go(roller, 40, 190, { s: 0.8, ms: 350 });
    for (let i = 0; i < all.length; i++) {
      if (!st.alive()) return;
      const x = 26 + step / 2 + i * step;
      void st.go(roller, x + 10, 166, { s: 0.8, ms: 220, ease: 'linear' });
      shape(st, st.g(x, 213, paper), all[i], Math.min(0.85, step / 52));
      if (i % size === 0) ctx.sfx.tick();
      await st.wait(230);
    }
    await st.go(roller, 322, 129, { ms: 400 });
    if (!st.alive()) return;
    if (printed.size < set.need) say('One block, printed again and again. Try a new block!');
    else {
      say('A block that repeats makes a pattern.');
      if (!finished) { finished = true; st.win(200, 210, pip); ctx.sfx.success(); ctx.celebrate(); }
    }
    busy = false;
  }
  say(set.intro);
}

/** Grade 3: tap a picture, its shapes come apart with their names. */
function apartExplore({ st, ctx, say, pip }: Page, set: Explore3) {
  const stage = st.g(0, 0), seen = new Set<string>();
  let finished = false;
  const cards = set.pictures.map((key, i) => {
    const pic = PICTURES.find(p => p.id === key)!;
    const o = st.g(120 + i * 108, 242);
    paperRect(st, -34, -42, 68, 84, 10, o);
    picture(st, o, pic.parts, 0, 0, 0.55);
    pickable(st, o, 80, 96, 36, pic.name, 'line', () => {
      stage.replaceChildren();
      ctx.sfx.tick();
      cards.forEach(a => a.setAttribute('aria-pressed', String(a === o)));
      picture(st, stage, pic.parts, 182, 96, 1, 18).forEach((p, j) => {
        st.play(p, [{ transform: `translate(182px,${96 + (j - 1) * 44}px)` }, { transform: p.style.transform }], { duration: 700, delay: 450, fill: 'backwards' });
        const t = st.g(286, 96 + (j - 1) * 62, stage);
        st.el('rect', { x: -50, y: -16, width: 100, height: 32, rx: 10, fill: '#fffdf7', stroke: INK, 'stroke-width': 2 }, t);
        st.el('text', { y: 6, 'font-size': 16, fill: INK }, t, SHAPES[pic.parts[j]][0]);
        st.play(t, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 900 + j * 450, fill: 'backwards' });
      });
      seen.add(key);
      const line = `A ${pic.name}: ${pic.parts.map(s => SHAPES[s][0]).join(', ')}.`;
      if (!finished && seen.size === set.pictures.length) {
        finished = true;
        st.win(200, 96, pip);
        ctx.sfx.success();
        ctx.celebrate();
        say(`${line} ${set.done}`);
      } else say(line);
    });
    o.setAttribute('aria-pressed', 'false');
    return o;
  });
  say(set.pictureIntro);
}

export function sceneExplore(el: HTMLElement, ctx: ToyContext, set: Explore3): View {
  type Topic = [name: string, sky: string, build: (page: Page) => void];
  const topics: Topic[] = [['Print', '#f7efd6', page => printExplore(page, set)], ['Shapes', '#dff3d8', page => apartExplore(page, set)]];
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
    const say: Say = text => {
      if (!page.alive()) return;
      out.textContent = text;
      if (ctx.autoRead) void ctx.speech.speak(text).catch(() => {});
    };
    holder.replaceChildren(page.root);
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === topic)));
    const [, sky, build] = topics[topic];
    room(page, sky);
    build({ st: page, ctx, say, pip: guide(page) });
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
interface Play { has(): boolean; answer(): PatternMakerAnswer; act(correct: boolean, tries: number): Promise<void>; reset(): void }

function challenge(el: HTMLElement, ctx: ToyContext, sky: string, right: (a: PatternMakerAnswer) => boolean, build: (s: Scene) => Play): Answer {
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

/** Grade 3: fill three boxes with blocks, one after another. Tap a filled box to empty it. */
function fillBoxes(el: HTMLElement, q: Kind<'repeat' | 'build'>, ctx: ToyContext): Answer {
  const printing = q.kind === 'repeat';
  const right = (a: PatternMakerAnswer) => (a as string[]).join() === q.order.join();
  return challenge(el, ctx, printing ? '#f7e4f0' : '#c9ecf7', right, ({ st, say, pip, busy }) => {
    const spots: [number, number][] = q.order.map((_, i) => (printing ? [262 + i * 46, 88] : [215, 76 + i * 60]));
    const fill: (string | null)[] = q.order.map(() => null);
    if (q.kind === 'repeat') {
      paperRect(st, 8, 52, 384, 72, 10);
      q.row.forEach((tile, i) => {
        const o = st.g(32 + i * 37, 88);
        shape(st, o, FROM_TILE[tile], 0.7);
        st.play(o.firstElementChild!, [{ opacity: 0, scale: '1.8' }, { opacity: 1, scale: '1' }], { duration: 250, delay: 300 + i * 200, fill: 'backwards' });
      });
    } else {
      paperRect(st, 50, 52, 90, 168, 12);
      picture(st, st.svg, q.parts, 95, 136, 1);
    }
    spots.forEach(([x, y]) => slot(st, x, y, printing ? 40 : 54, printing ? 48 : 54));
    const held = st.g(0, 0);
    const draw = () => {
      held.replaceChildren();
      fill.forEach((tile, i) => {
        if (!tile) return;
        const o = st.g(...spots[i], held);
        shape(st, o, FROM_TILE[tile], printing ? 0.7 : 1);
        pickable(st, o, printing ? 46 : 60, 60, 18, `Box ${i + 1}`, 'filled', () => {
          if (busy()) return;
          fill[i] = null;
          ctx.sfx.tick();
          draw();
        });
      });
    };
    const tiles = [...new Set(q.tiles)];
    tiles.forEach((tile, i) => {
      const [x, y] = printing ? [226 - (tiles.length - 1) * 40 + i * 80, 210] : [330, 45 + i * 68];
      block(st, x, y, FROM_TILE[tile], 'choice', () => {
        const k = fill.indexOf(null);
        if (busy() || k < 0) return;
        fill[k] = tile;
        ctx.sfx.tick();
        draw();
      });
    });
    const reset = () => { fill.fill(null); draw(); };
    return {
      has: () => !fill.includes(null),
      answer: () => fill as string[],
      async act(correct, tries) {
        if (correct) {
          const [x, y] = printing ? [310, 88] : [215, 136];
          st.win(x, y, pip);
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

export function sceneChallenge(el: HTMLElement, q: Kind<'repeat' | 'build'>, ctx: ToyContext): Answer {
  return fillBoxes(el, q, ctx);
}
