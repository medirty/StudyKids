// Grade 2 in mode main: the same pop-up pictures, laid out to the shape of the screen. Every drawing is
// made again from what the child did, so turning the device keeps it.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { Explore2, PatternMakerAnswer, PatternMakerQuestion } from '../../../packs/art/patternMaker';
import { PLACES, placeOf, placeSvg } from '../../../packs/art/patternDraw';
import { h } from '../../../ui/dom';
import { room } from '../../gp/myPlanet/grade1';
import { L, friend } from '../../math/measureIt/art';
import { fitted } from '../../math/measureIt/grade1';
import { chooser } from '../../math/measureIt/rest';
import { createStage, type Stage2D } from '../../math/measureIt/stage';
import { sad } from '../../math/mirrorMove/page';
import { guide } from '../../math/patterns/grade1';
import { pickable } from './scenes';

const INK = '#3a2a24';
const ROOT = 'mi-root w-full min-w-0 max-w-[640px] mx-auto';
type Kind<K> = Extract<PatternMakerQuestion, { kind: K }>;
type Answer = ChallengeView<PatternMakerAnswer>;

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
function landmark(st: Stage2D, parent: Element, x: number, y: number, id: string, k = 1) {
  const o = st.g(x, y, parent), b = st.paper(st.el('g', {}, o));
  st.place(o, x, y, 0, k);
  b.innerHTML = LANDMARK[id] ?? friend('Panda', 'calm', 0.3);
  const w = id === 'indonesia' ? 78 : 66;
  st.el('rect', { x: -w / 2, y: 3, width: w, height: 22, rx: 8, fill: '#fffdf7', stroke: INK, 'stroke-width': 2 }, o);
  st.el('text', { y: 19, 'font-size': 14, fill: INK }, o, placeOf(id).name);
  return o;
}
function suitcase(st: Stage2D, parent: Element, x: number, y: number, w: number, ht: number) {
  const o = st.g(x, y, parent), b = st.paper(st.el('g', {}, o));
  b.innerHTML = `<path d="M-16 ${-ht / 2} v-12 h32 v12" fill="none" stroke="#8a5a34" stroke-width="7" stroke-linejoin="round"/><rect x="${-w / 2}" y="${-ht / 2}" width="${w}" height="${ht}" rx="12" fill="#c98b52" ${L}/><rect x="${-w / 2 + 8}" y="${-ht / 2 + 8}" width="${w - 16}" height="${ht - 16}" rx="8" fill="#f6e3bd" ${L}/>`;
  return o;
}

// ---------- Explore: tap a place, its suitcase opens and the cloth is made ----------
export function grade2Explore(el: HTMLElement, ctx: ToyContext, set: Explore2): View {
  const st = createStage();
  // Two lines are always kept for the words, so a longer line never shrinks the picture.
  const out = h('p', { class: 'text-center font-display font-bold text-lg', role: 'scene-say' });
  out.setAttribute('aria-live', 'polite');
  out.style.minHeight = '3em';
  const root = h('div', { class: ROOT }, h('div', { class: 'mi-explore flex flex-col gap-2 w-full min-w-0' }, h('div', { class: 'mi-page' }, st.root), out));
  el.append(root);

  const seen = new Set<string>();
  let chosen: string | null = null, run = 0, finished = false;
  /** Resolves when the voice has finished. */
  const say = (text: string): Promise<void> => {
    if (!st.alive()) return Promise.resolve();
    out.textContent = text;
    return ctx.autoRead ? ctx.speech.speak(text).catch(() => {}) : Promise.resolve();
  };

  fitted(st, p => {
    const layer = room(st, p, '#c9ecf7', '#cfe3a4', p.tall
      ? { x: 10, y: 0, w: 380, h: 460, floor: 240 }
      : { x: 20, y: 14, w: 520, h: 236, floor: 196 });
    const [cx, cy, w, ht] = p.tall ? [200, 108, 210, 168] : [140, 134, 220, 176];
    suitcase(st, layer, cx, cy, w, ht);
    const inside = st.g(cx, cy, layer), lid = st.g(cx, cy - ht / 2, layer);
    lid.innerHTML = `<g><rect x="${-w / 2}" y="0" width="${w}" height="${ht}" rx="12" fill="#c98b52" ${L}/><path d="M${-w / 2 + 30} 0 v${ht} M${w / 2 - 30} 0 v${ht}" stroke="#8a5a34" stroke-width="10"/></g>`;
    st.paper(lid.firstElementChild as SVGElement);
    const open = lid.style.transform, shut = `${open} scaleY(0)`;
    if (chosen) { cloth(st, inside, chosen, 0, 136); lid.style.transform = shut; }
    const pip = guide(st, p);
    const places = PLACES.map((place, i) => {
      const [x, y] = p.tall ? [i % 2 ? 292 : 108, i > 1 ? 416 : 288] : [i % 2 ? 484 : 350, i > 1 ? 206 : 90];
      const o = landmark(st, layer, x, y, place.id, p.tall ? 1.35 : 1.25);
      pickable(st, o, 84, 88, 16, place.name, 'line', () => {
        inside.replaceChildren();
        cloth(st, inside, place.id, 0, 136, true);
        ctx.sfx.tick();
        lid.style.transform = shut;
        st.play(lid, [{ transform: open }, { transform: shut }], { duration: 450 });
        chosen = place.id;
        places.forEach(a => a.setAttribute('aria-pressed', String(a === o)));
        seen.add(place.id);
        const mine = ++run, told = say(place.fact);
        // The cheer comes by itself, so it waits for the voice.
        if (!finished && seen.size === PLACES.length) void Promise.all([told, st.wait(1800)]).then(() => {
          if (!st.alive() || mine !== run || finished) return;
          finished = true;
          st.win(p.W / 2, p.H * 0.3, pip);
          ctx.sfx.success();
          ctx.celebrate();
          void say(set.done);
        });
      });
      o.setAttribute('aria-pressed', String(chosen === place.id));
      return o;
    });
  });
  void say(set.intro);
  return { destroy: () => { st.destroy(); root.remove(); } };
}

// ---------- Challenge ----------
interface Board { st: Stage2D; out: HTMLElement; root: HTMLElement; say: (text: string) => void }
export function board(el: HTMLElement): Board {
  const st = createStage();
  const out = h('p', { class: 'text-center font-display font-bold text-lg min-h-14 rounded-2xl bg-[#fffdf7]/90 empty:bg-transparent', role: 'say' });
  out.setAttribute('aria-live', 'polite');
  const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root), out);
  el.append(root);
  return { st, out, root, say: text => { if (st.alive()) out.textContent = text; } }; // Challenge never speaks on its own
}

/** Where on the drawing a finger is, when the browser can tell. */
function at(layer: SVGElement, ev: MouseEvent) {
  const m = (layer as SVGGraphicsElement).getScreenCTM?.();
  return m && ev.clientX ? new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse()) : null;
}

/** Pack each cloth into its suitcase: drag it, or tap the cloth then the suitcase. */
function packCases(el: HTMLElement, q: Kind<'sort'>, ctx: ToyContext): Answer {
  const { st, root, say } = board(el);
  // What the child did is kept outside the drawing, so turning the device keeps it.
  const where: (number | null)[] = q.cards.map(() => null);
  let held: number | null = null, busy = false, solved = false, tries = 0;
  let acting = Promise.resolve();
  // Set by each drawing.
  let lay: () => void = () => {};
  let pip!: ReturnType<typeof guide>;
  let width = 400, height = 300;

  const redraw = fitted(st, p => {
    ({ W: width, H: height } = p);
    const layer = room(st, p, '#dff3d8', '#cfe3a4', p.tall
      ? { x: 0, y: 4, w: 400, h: 488, floor: 390 }
      : { x: 0, y: 26, w: 630, h: 264, floor: 236 });
    const cx = p.tall ? [103, 297] : [330, 524], cy = p.tall ? 338 : 130;
    const home = (i: number): [number, number] => (p.tall ? [i % 2 ? 280 : 120, i > 1 ? 180 : 66] : [i % 2 ? 176 : 60, i > 1 ? 196 : 84]);
    q.places.forEach((id, k) => {
      const s = suitcase(st, layer, cx[k], cy, 180, 124);
      landmark(st, layer, cx[k], p.tall ? 456 : 256, id, 1.15).style.pointerEvents = 'none';
      pickable(st, s, 184, 136, 56, `Suitcase for ${placeOf(id).name}`, 'bin', () => { if (held !== null && !busy) put(held, k); });
    });
    /** Where a cloth lies: at home, or fanned out inside its suitcase. */
    const spot = (i: number): [number, number, number, number] => {
      const k = where[i];
      if (k === null) return [...home(i), 0, 1];
      const n = where.slice(0, i).filter(w => w === k).length;
      return [cx[k] - 45 + n * 30, cy, n * 8 - 12, 0.7];
    };
    const cards = q.cards.map((c, i) => {
      const o = st.g(0, 0, layer);
      st.place(o, ...spot(i));
      cloth(st, o, c.place, c.variant, 98);
      let from: DOMPoint | null = null, dragged = false;
      pickable(st, o, 106, 106, 41, `Cloth ${i + 1}`, 'choice', () => {
        if (dragged) { dragged = false; return; } // the click that ends a drag
        if (busy) return;
        if (where[i] !== null) return back(i);
        held = i;
        ctx.sfx.tick();
        paint();
      });
      o.style.touchAction = 'none';
      o.addEventListener('pointerdown', ev => { if (busy) return; dragged = false; from = at(layer, ev); o.setPointerCapture?.(ev.pointerId); });
      o.addEventListener('pointermove', ev => {
        const at2 = from && at(layer, ev);
        if (!from || !at2) return;
        if (Math.hypot(at2.x - from.x, at2.y - from.y) > 8) dragged = true;
        if (dragged) st.place(o, at2.x, at2.y, -4);
      });
      const release = (ev: PointerEvent) => {
        if (!from) return;
        from = null;
        if (!dragged) return;
        const end = at(layer, ev);
        const k = end ? cx.findIndex(x => Math.abs(end.x - x) < 92 && Math.abs(end.y - cy) < 90) : -1;
        if (k >= 0) put(i, k); else back(i);
      };
      o.addEventListener('pointerup', release);
      o.addEventListener('pointercancel', release);
      return o;
    });
    const paint = () => cards.forEach((c, i) => c.setAttribute('aria-pressed', String(i === held)));
    lay = () => { paint(); cards.forEach((c, i) => { const [x, y, r, s] = spot(i); void st.go(c, x, y, { r, s, ms: 350 }); }); };
    paint();
    pip = guide(st, p);
    if (solved) pip.mood('happy');
  });
  function put(i: number, k: number) { where[i] = k; held = null; ctx.sfx.tick(); lay(); }
  function back(i: number) { where[i] = null; held = null; lay(); }

  const has = () => where.every(w => w !== null);
  async function react(correct: boolean) {
    if (correct) {
      solved = true;
      st.win(width / 2, height * 0.35, pip);
      say(`Yes! ${q.places.map(p => placeOf(p).fact.split('.')[0]).join('. ')}.`);
      return;
    }
    sad(st, pip);
    say('Look closely. Ovals, woven blocks, stars or blue flowers?');
    if (tries >= 2) return;
    await st.wait(1400);
    if (!st.alive()) return;
    q.cards.forEach((c, i) => { if (where[i] !== null && q.places[where[i]!] !== c.place) back(i); });
    pip.mood('calm');
    busy = false;
  }
  return {
    // Check calls this: the scene then shows what the child's answer does.
    getAnswer: () => {
      if (!has()) return null;
      const answer = Object.fromEntries(q.cards.map((c, i) => [c.id, q.places[where[i]!]]));
      const correct = q.cards.every(c => answer[c.id] === c.place);
      if (!correct) tries++;
      busy = true;
      held = null;
      say('');
      pip.mood('calm');
      acting = react(correct);
      return answer;
    },
    hasAnswer: has,
    // Mode main: the verdict waits until the scene has reacted.
    settle: () => acting,
    reset: () => { where.fill(null); held = null; busy = false; solved = false; say(''); redraw(); },
    destroy: () => { st.destroy(); root.remove(); },
  };
}

/** Tap the cloth that comes from the place on the suitcase. */
function whichCloth(el: HTMLElement, q: Kind<'which'>, ctx: ToyContext): Answer {
  const { st, root, say } = board(el);
  // What the child did is kept outside the drawing, so turning the device keeps it.
  let got: string | null = null, busy = false, solved = false, tries = 0;
  let pip!: ReturnType<typeof guide>;
  let width = 400, height = 300;

  const redraw = fitted(st, p => {
    ({ W: width, H: height } = p);
    const layer = room(st, p, '#c9ecf7', '#cfe3a4', p.tall
      ? { x: 0, y: 4, w: 400, h: 410, floor: 250 }
      : { x: 10, y: 24, w: 620, h: 220, floor: 204 });
    const [cx, cy] = p.tall ? [200, 118] : [132, 138];
    suitcase(st, layer, cx, cy, 230, 180);
    landmark(st, layer, cx, cy + 30, q.place, 1.4).style.pointerEvents = 'none';
    const ch = chooser(ctx, key => { got = key; });
    q.options.forEach((id, i) => ch.add(id, pick => {
      const [x, y] = p.tall ? [72 + i * 128, 344] : [328 + i * 120, 140];
      const o = st.g(x, y, layer);
      cloth(st, st.el('g', { class: 'mi-bob' }, o), id, q.variant, 108);
      return pickable(st, o, 120, 120, 48, `Cloth ${i + 1}`, 'choice', () => { if (!busy) pick(); });
    }).setAttribute('aria-pressed', String(got === id)));
    pip = guide(st, p);
    if (solved) pip.mood('happy');
  });

  return {
    getAnswer: () => {
      if (got === null) return null;
      busy = true;
      say('');
      pip.mood('calm');
      if (got === q.place) {
        solved = true;
        st.win(width / 2, height * 0.3, pip);
        say(`Yes! ${placeOf(q.place).fact}`);
      } else {
        sad(st, pip);
        say('That cloth is from another place. Look at its pattern again.');
        if (++tries < 2) busy = false; // a second try
      }
      return got;
    },
    hasAnswer: () => got !== null,
    reset: () => { got = null; busy = false; solved = false; say(''); redraw(); },
    destroy: () => { st.destroy(); root.remove(); },
  };
}

export const grade2Challenge = (el: HTMLElement, q: Kind<'sort' | 'which'>, ctx: ToyContext): Answer =>
  q.kind === 'sort' ? packCases(el, q, ctx) : whichCloth(el, q, ctx);
