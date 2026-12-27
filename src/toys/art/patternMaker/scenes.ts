// Pattern Maker as pop-up book scenes: grade 2 suitcases and cloths, grade 3 print shop and paper shapes
// (approved mockup phase2-patternmaker-popup.html). Explore uses the pack's explore set, Challenge the question.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { Explore2, Explore3, ExploreAll, PatternMakerAnswer, PatternMakerQuestion } from '../../../packs/art/patternMaker';
import { PICTURES, PLACES, SHAPE_LABEL, placeOf, placeSvg, type ShapeId } from '../../../packs/art/patternDraw';
import { button, h } from '../../../ui/dom';
import { L, friend } from '../../math/measureIt/art';
import { chooser, tap } from '../../math/measureIt/rest';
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
const still = <T extends SVGElement>(e: T) => { e.style.pointerEvents = 'none'; return e; };
/** Makes a picture the button. The chosen one glows in its own shape. */
function pickable(st: Stage2D, o: Piece, w: number, ht: number, dy: number, text: string, role: string, fn: (ev: Event) => void) {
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

// ---------- cloths: each craft is made its own way ----------
/** Wax dots appear, threads slide in from the sides, tiles fly together, the brush paints. */
const MAKE: Record<string, (st: Stage2D, m: SVGElement, i: number) => void> = {
  indonesia: (st, m, i) => st.play(m, [{ opacity: 0, scale: '.2' }, { opacity: 1, scale: '1' }], { duration: 380, delay: i * 260, fill: 'backwards' }),
  ghana: (st, m, i) => st.play(m, [{ translate: `${i % 2 ? 60 : -60}px 0` }, { translate: '0 0' }], { duration: 420, delay: i * 230, fill: 'backwards' }),
  morocco: (st, m, i) => st.play(m, [{ translate: `${i % 2 ? 30 : -30}px ${i > 1 ? 30 : -30}px`, rotate: '90deg', opacity: 0 }, { translate: '0 0', rotate: '0deg', opacity: 1 }], { duration: 600, delay: i * 180, fill: 'backwards' }),
  china: (st, m, i) => m.querySelectorAll<SVGElement>('circle[fill="none"]').forEach((c, j) => {
    const length = Number(c.getAttribute('r')) * 6.3;
    c.style.strokeDasharray = String(length);
    st.play(c, [{ strokeDashoffset: length }, { strokeDashoffset: 0 }], { duration: 260, delay: i * 240 + j * 90, fill: 'backwards' });
  }),
};
function cloth(st: Stage2D, parent: Element, id: string, variant: number, size: number, made = false) {
  const o = st.paper(st.el('g', {}, parent));
  o.innerHTML = placeSvg(id, variant).replace('class="w-full h-full"', `x="${-size / 2}" y="${-size / 2}" width="${size}" height="${size}"`);
  if (made) o.querySelectorAll<SVGElement>('.mo').forEach((m, i) => { m.style.transformBox = 'fill-box'; m.style.transformOrigin = 'center'; MAKE[id](st, m, i); });
  return o;
}

// ---------- places ----------
const LANDMARK: Record<string, string> = {
  indonesia: `<ellipse cy="-6" rx="30" ry="9" fill="#f2d38a" ${L}/><path d="M-3 -10 Q4 -30 0 -48" fill="none" stroke="#8a5a34" stroke-width="7" stroke-linecap="round"/><path d="M0 -48 q-20 -12 -30 6 q18 -8 30 -6 q-10 -20 -28 -14 q20 -4 28 14 q8 -22 28 -14 q-20 0 -28 14 q16 -8 30 6 q-14 -16 -30 -6Z" fill="#62c24c" ${L}/>`,
  ghana: `<path d="M-24 -44 H24 Q22 -24 8 -20 L14 -2 H-14 L-8 -20 Q-22 -24 -24 -44Z" fill="#b9743c" ${L}/><ellipse cy="-44" rx="24" ry="8" fill="#f2d9a8" ${L}/><path d="M-22 -38 L-8 -20 L0 -37 L8 -20 L22 -38" fill="none" ${L}/>`,
  morocco: `<path d="M-28 -2 V-20 M-16 -2 V-20 M10 -2 V-20 M20 -2 V-20" stroke="#b9854f" stroke-width="6" stroke-linecap="round"/><path d="M-32 -22 Q-26 -46 -10 -34 Q2 -52 14 -30 L24 -28 L24 -48 Q38 -54 38 -40 L30 -38 L28 -20 Q0 -8 -32 -22Z" fill="#e3b574" ${L}/><circle cx="31" cy="-46" r="2.5" fill="${INK}"/>`,
};
/** Something standing on the page with the place's name under it. */
function landmark(st: Stage2D, x: number, y: number, id: string) {
  const o = st.g(x, y), b = st.paper(st.el('g', {}, o));
  b.innerHTML = LANDMARK[id] ?? friend('Panda', 'calm', 0.3);
  const w = id === 'indonesia' ? 78 : 66;
  st.el('rect', { x: -w / 2, y: 3, width: w, height: 22, rx: 8, fill: '#fffdf7', stroke: INK, 'stroke-width': 2 }, o);
  st.el('text', { y: 19, 'font-size': 14, fill: INK }, o, placeOf(id).name);
  return o;
}
function suitcase(st: Stage2D, x: number, y: number, w: number, ht: number) {
  const o = st.g(x, y), b = st.paper(st.el('g', {}, o));
  b.innerHTML = `<path d="M-16 ${-ht / 2} v-12 h32 v12" fill="none" stroke="#8a5a34" stroke-width="7" stroke-linejoin="round"/><rect x="${-w / 2}" y="${-ht / 2}" width="${w}" height="${ht}" rx="12" fill="#c98b52" ${L}/><rect x="${-w / 2 + 8}" y="${-ht / 2 + 8}" width="${w - 16}" height="${ht - 16}" rx="8" fill="#f6e3bd" ${L}/>`;
  return o;
}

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

/** Grade 2: tap a place, its suitcase opens and the cloth is made. */
function tripExplore({ st, ctx, say, pip }: Page, set: Explore2) {
  const seen = new Set<string>();
  suitcase(st, 200, 108, 160, 156);
  const inside = st.g(200, 108), lid = st.g(200, 30);
  lid.innerHTML = `<g><rect x="-80" y="0" width="160" height="156" rx="12" fill="#c98b52" ${L}/><path d="M-50 0 v156 M50 0 v156" stroke="#8a5a34" stroke-width="10"/></g>`;
  st.paper(lid.firstElementChild as SVGElement);
  let finished = false;
  const places = PLACES.map((p, i) => {
    const o = landmark(st, 108 + i * 83, 264, p.id);
    pickable(st, o, 80, 84, 16, p.name, 'line', () => {
      inside.replaceChildren();
      cloth(st, inside, p.id, 0, 128, true);
      ctx.sfx.tick();
      const shut = 'translate(200px,30px) scaleY(0)';
      lid.style.transform = shut;
      st.play(lid, [{ transform: 'translate(200px,30px) scaleY(1)' }, { transform: shut }], { duration: 450 });
      places.forEach(a => a.setAttribute('aria-pressed', String(a === o)));
      seen.add(p.id);
      if (!finished && seen.size === PLACES.length) {
        finished = true;
        st.win(200, 108, pip);
        ctx.sfx.success();
        ctx.celebrate();
        say(`${p.fact} ${set.done}`);
      } else say(p.fact);
    });
    o.setAttribute('aria-pressed', 'false');
    return o;
  });
  say(set.intro);
}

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

export function sceneExplore(el: HTMLElement, ctx: ToyContext, set: ExploreAll): View {
  type Topic = [name: string, sky: string, build: (page: Page) => void];
  const topics: Topic[] = ctx.stage === 2
    ? [['Suitcases', '#c9ecf7', page => tripExplore(page, set[2])]]
    : [['Print', '#f7efd6', page => printExplore(page, set[3])], ['Shapes', '#dff3d8', page => apartExplore(page, set[3])]];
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
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === topic)));
    const [, sky, build] = topics[topic];
    room(page, sky);
    build({ st: page, ctx, say, pip: guide(page) });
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

/** Where on the page a finger is, when the browser can tell. */
function at(st: Stage2D, ev: MouseEvent) {
  const m = st.svg.getScreenCTM?.();
  return m && ev.clientX ? new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse()) : null;
}

/** Grade 2: pack each cloth into its suitcase: drag it, or tap the cloth then the suitcase. */
function packCases(el: HTMLElement, q: Kind<'sort'>, ctx: ToyContext): Answer {
  const right = (a: PatternMakerAnswer) => q.cards.every(c => (a as Record<string, string>)[c.id] === c.place);
  return challenge(el, ctx, '#dff3d8', right, ({ st, say, pip, busy }) => {
    const cx = [144, 310];
    const where: (number | null)[] = q.cards.map(() => null);
    let held: number | null = null;
    const home = (i: number): [number, number] => [80 + i * 86, 56];
    q.places.forEach((id, k) => {
      const s = suitcase(st, cx[k], 182, 150, 92);
      still(landmark(st, cx[k], 264, id));
      pickable(st, s, 150, 104, 40, `Suitcase for ${placeOf(id).name}`, 'bin', () => { if (held !== null && !busy()) put(held, k); });
    });
    const cards = q.cards.map((c, i) => {
      const o = st.g(...home(i));
      cloth(st, o, c.place, c.variant, 62);
      let from: DOMPoint | null = null, dragged = false;
      pickable(st, o, 70, 70, 23, `Cloth ${i + 1}`, 'choice', () => {
        if (dragged) { dragged = false; return; } // the click that ends a drag
        if (busy()) return;
        if (where[i] !== null) return back(i);
        held = i;
        ctx.sfx.tick();
        paint();
      });
      o.style.touchAction = 'none';
      o.setAttribute('aria-pressed', 'false');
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
        const k = p && p.y > 120 ? cx.findIndex(x => Math.abs(p.x - x) < 80) : -1;
        if (k >= 0) put(i, k); else back(i);
      };
      o.addEventListener('pointerup', release);
      o.addEventListener('pointercancel', release);
      return o;
    });
    const paint = () => cards.forEach((c, i) => c.setAttribute('aria-pressed', String(i === held)));
    const lay = () => q.places.forEach((_, k) => where.flatMap((w, i) => (w === k ? [i] : []))
      .forEach((i, n) => { void st.go(cards[i], cx[k] - 48 + n * 32, 182, { r: n * 8 - 12, s: 0.75, ms: 350 }); }));
    function put(i: number, k: number) { where[i] = k; held = null; paint(); ctx.sfx.tick(); lay(); }
    function back(i: number) { where[i] = null; held = null; paint(); void st.go(cards[i], ...home(i), { ms: 350 }); lay(); }
    const reset = () => cards.forEach((_, i) => back(i));
    return {
      has: () => where.every(w => w !== null),
      answer: () => Object.fromEntries(q.cards.map((c, i) => [c.id, q.places[where[i]!]])),
      async act(correct, tries) {
        if (correct) { st.win(226, 150, pip); say(`Yes! ${q.places.map(p => placeOf(p).fact.split('.')[0]).join('. ')}.`); return; }
        sad(st, pip);
        say('Look closely. Ovals, woven blocks, stars or blue flowers?');
        if (tries >= 2) return;
        await st.wait(1400);
        q.cards.forEach((c, i) => { if (where[i] !== null && q.places[where[i]!] !== c.place) back(i); });
        pip.mood('calm');
      },
      reset,
    };
  });
}

/** Grade 2: tap the cloth that comes from the place on the suitcase. */
function whichCloth(el: HTMLElement, q: Kind<'which'>, ctx: ToyContext): Answer {
  return challenge(el, ctx, '#c9ecf7', a => a === q.place, ({ st, say, pip, busy }) => {
    suitcase(st, 200, 92, 170, 132);
    still(landmark(st, 200, 118, q.place));
    let ch = chooser(ctx);
    const area = st.el('g');
    const draw = () => {
      area.replaceChildren();
      ch = chooser(ctx);
      q.options.forEach((id, i) => ch.add(id, pick => {
        const o = st.g(130 + i * 100, 226, area);
        cloth(st, st.el('g', { class: 'mi-bob' }, o), id, q.variant, 78);
        return pickable(st, o, 92, 92, 34, `Cloth ${i + 1}`, 'choice', () => { if (!busy()) pick(); });
      }));
    };
    draw();
    return {
      has: () => ch.get() !== null,
      answer: () => ch.get()!,
      async act(correct) {
        if (correct) { st.win(200, 100, pip); say(`Yes! ${placeOf(q.place).fact}`); return; }
        sad(st, pip);
        say('That cloth is from another place. Look at its pattern again.');
      },
      reset: draw,
    };
  });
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

export function sceneChallenge(el: HTMLElement, q: PatternMakerQuestion, ctx: ToyContext): Answer {
  if (q.kind === 'sort') return packCases(el, q, ctx);
  if (q.kind === 'which') return whichCloth(el, q, ctx);
  return fillBoxes(el, q, ctx);
}
