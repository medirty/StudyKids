// Grade 1 in mode main: the room takes the shape of the screen. Every drawing is made again from
// what the child did, so turning the device keeps it.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { FindQuestion } from '../../../packs/math/shapes';
import { button, h } from '../../../ui/dom';
import { L } from '../measureIt/art';
import { fitted } from '../measureIt/grade1';
import { createStage, type Piece, type Stage2D } from '../measureIt/stage';
import { guide, scene } from '../patterns/grade1';
import { SHAPES, type ShapeId } from './data';
import { FLAT, boxBtn, flatBtn, flatCut, paper, solidBtn, solidCut, thingCut, turtle, word, type Flat } from './scenes';

type Page = Parameters<Parameters<typeof fitted>[1]>[0];
type Say = (text: string) => void | Promise<void>; // the promise ends when the voice does

const INK = '#3a2a24', WHITE = '#fffdf7', RED = '#d8423a', WOOD = '#8a5a34';
const still = () => !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches || typeof Element.prototype.animate !== 'function';
const hop = (st: Stage2D, e: Element) => st.play(e, [{ translate: '0 0' }, { translate: '0 -14px' }, { translate: '0 0' }], { duration: 360 });
const shake = (st: Stage2D, e: Element) => st.play(e, [{ translate: '0 0' }, { translate: '-7px 0' }, { translate: '7px 0' }, { translate: '0 0' }], { duration: 300, iterations: 2 });
const popUp = (st: Stage2D, e: Element) => {
  e.classList.add('mi-pop');
  st.play(e, [{ scale: '1 0' }, { scale: '1 1' }], { duration: 620, easing: 'cubic-bezier(.3,1.7,.5,1)', fill: 'backwards' });
};

// ---------- Explore ----------
interface Play { st: Stage2D; p: Page; say: Say; ctx: ToyContext; greeted: Promise<unknown> }
interface Topic<S> { name: string; start: () => S; hello: (s: S) => string; draw: (play: Play, s: S) => void }

/** Waits for the voice, so the next line does not cut this one off. Never hangs on a silent engine. */
const heard = (said: void | Promise<void>) => Promise.race([said, new Promise<void>(r => setTimeout(r, 4000))]);

/** A turtle walks round the edge and counts the corners. */
const walk: Topic<{ id: Flat; job: number }> = {
  name: 'Corners', start: () => ({ id: 'triangle', job: 0 }), hello: () => 'Tap a shape. Count the corners!',
  draw({ st, p, say, greeted }, s) {
    const layer = scene(st, p, '#e3f1da', 372, 232);
    const [cx, cy, r] = p.tall ? [194, 208, 112] : [200, 156, 90];
    const area = st.el('g', {}, layer);
    const show = async (id: Flat, after?: Promise<unknown>) => {
      const me = ++s.job;
      s.id = id;
      area.replaceChildren();
      paper(st, cx, p.tall ? 34 : 24, 220, 44, WHITE, area);
      word(st, cx, p.tall ? 43 : 33, id, 28, area);
      popUp(st, flatCut(st, id, r, st.g(cx, cy, area)));
      const pts = FLAT[id].p?.(r);
      const bug = turtle(st, cx, cy - r, 0.24);
      area.append(bug);
      if (pts) st.place(bug, cx + pts[0][0], cy + pts[0][1]);
      if (after) {
        await after;
        if (me !== s.job || !st.alive()) return;
      }
      if (!pts) {
        say('Circle. It is round. No corners!');
        st.play(bug, Array.from({ length: 25 }, (_, i) => {
          const a = i / 24 * 6.283;
          return { transform: `translate(${cx + r * Math.sin(a)}px,${cy - r * Math.cos(a)}px)` };
        }), { duration: 2600 });
        return;
      }
      await Promise.all([heard(say(`${id}. Count the corners!`)), st.wait(900)]);
      for (let i = 0; i < pts.length; i++) {
        if (me !== s.job || !st.alive()) return;
        const a = pts[i], q = pts[(i + 1) % pts.length];
        await st.go(bug, cx + q[0], cy + q[1], { ms: 600, ease: 'ease-in-out' });
        if (me !== s.job || !st.alive()) return;
        st.el('line', { x1: cx + a[0], y1: cy + a[1], x2: cx + q[0], y2: cy + q[1], stroke: RED, 'stroke-width': 9, 'stroke-linecap': 'round' }, area);
        const n = st.g(cx + q[0], cy + q[1], area);
        st.el('circle', { r: 18, fill: WHITE, stroke: INK, 'stroke-width': 2.5 }, n);
        word(st, 0, 7, i + 1, 21, n);
        await heard(say(String(i + 1)));
      }
    };
    (['circle', 'triangle', 'square', 'rectangle'] as const).forEach((id, i) => {
      const [x, y] = p.tall ? [52 + i * 95, 418] : [[420, 82], [526, 82], [420, 190], [526, 190]][i];
      flatBtn(st, x, y, id, p.tall ? 32 : 36, id, () => void show(id), layer).setAttribute('data-shape', id);
    });
    void show(s.id, greeted); // the walk that starts by itself lets the opening line finish
  },
};

/** Things at home turn into solids. */
const WHAT: Record<string, string> = { sphere: 'A ball is a sphere.', cube: 'A dice is a cube.', cylinder: 'A tin is a cylinder.', cone: 'A party hat is a cone.' };
const things: Topic<{ id?: ShapeId }> = {
  name: 'Things', start: () => ({}), hello: () => 'Tap a thing. See its shape!',
  draw({ st, p, say, ctx }, s) {
    const layer = scene(st, p, '#c9ecf7', 372, 232);
    if (p.tall) paper(st, 194, 110, 388, 12, WOOD, layer);
    else { paper(st, 114, 118, 228, 12, WOOD, layer); paper(st, 114, 232, 228, 12, WOOD, layer); }
    const area = st.el('g', {}, layer);
    const show = (id: ShapeId, move: boolean) => {
      area.replaceChildren();
      const c = st.g(p.tall ? 194 : 420, p.tall ? 260 : 124, area), was = st.el('g', {}, c), now = st.el('g', {}, c);
      solidCut(st, id, 1.8, now);
      if (move && !still()) {
        thingCut(st, id, was, 2.1);
        st.play(was, [{ opacity: 1, scale: '1 1' }, { opacity: 0, scale: '.1 1' }], { duration: 500, fill: 'forwards' });
        st.play(now, [{ opacity: 0, scale: '.1 1' }, { opacity: 0, scale: '.1 1', offset: 0.5 }, { opacity: 1, scale: '1 1' }], { duration: 1000, fill: 'backwards' });
      }
      paper(st, p.tall ? 194 : 420, p.tall ? 390 : 236, 220, 44, '#ffd766', area);
      word(st, p.tall ? 194 : 420, p.tall ? 399 : 245, SHAPES[id].name, 28, area);
    };
    (['sphere', 'cube', 'cylinder', 'cone'] as const).forEach((id, i) => {
      const [x, y] = p.tall ? [50 + i * 96, 60] : [[58, 68], [170, 68], [58, 182], [170, 182]][i];
      boxBtn(st, x, y, 88, 88, `Thing ${i + 1}`, () => {
        s.id = id;
        ctx.sfx.tick();
        show(id, true);
        say(WHAT[id]);
      }, o => thingCut(st, id, st.el('g', { class: 'mi-bob' }, o), 1.15), layer);
    });
    if (s.id) show(s.id, false);
  },
};

/** Roll or slide down the hill. */
const roll: Topic<{ id?: ShapeId }> = {
  name: 'Roll', start: () => ({}), hello: () => 'Tap a shape. Roll or slide?',
  draw({ st, p, say, ctx }, s) {
    const layer = scene(st, p, '#fdeccd', 372, 205);
    layer.append(st.piece(`<path d="${p.tall ? 'M10 150L378 330V350H10Z' : 'M20 70L580 180V200H20Z'}" fill="#9fd57a" ${L}/>`, 0));
    const area = st.el('g', {}, layer);
    // Where it starts, where a rolling and where a sliding shape ends, and the slope of the hill.
    const at = p.tall
      ? { k: 1, from: [56, 126], rolls: [334, 262], slides: [194, 194], tilt: 26 }
      : { k: 0.9, from: [66, 39], rolls: [520, 128], slides: [290, 83], tilt: 11 };
    const show = (id: ShapeId, move: boolean) => {
      area.replaceChildren();
      const rolls = id === 'sphere' || id === 'cylinder';
      const end = rolls ? at.rolls : at.slides;
      const o = st.g(at.from[0], at.from[1], area), t = st.el('g', {}, o);
      solidCut(st, id, at.k, t);
      if (!rolls) t.style.rotate = `${at.tilt}deg`;
      if (!move) return st.place(o, end[0], end[1]);
      if (rolls) {
        void st.go(o, end[0], end[1], { ms: 1500, ease: 'ease-in' });
        st.play(t, [{ rotate: '0deg' }, { rotate: '900deg' }], { duration: 1500 });
      } else void st.go(o, end[0], end[1], { ms: 1400, ease: 'cubic-bezier(.2,.8,.3,1)' });
    };
    (['sphere', 'cube', 'cylinder', 'cuboid'] as const).forEach((id, i) => {
      const [x, y] = p.tall ? [52 + i * 95, 420] : [130 + i * 114, 236];
      solidBtn(st, x, y, id, p.tall ? 0.8 : 0.66, SHAPES[id].name, () => {
        s.id = id;
        ctx.sfx.tick();
        show(id, true);
        say(`${SHAPES[id].name}. It ${id === 'sphere' || id === 'cylinder' ? 'rolls!' : 'slides.'}`);
      }, layer, 80).setAttribute('data-shape', id);
    });
    if (s.id) show(s.id, false);
  },
};

const TOPICS = [walk, things, roll] as unknown as Topic<object>[];

export function grade1Explore(ctx: ToyContext, speak: Say): { el: HTMLElement; destroy(): void } {
  const out = h('p', { class: 'text-center font-display font-bold text-lg', role: 'scene-say' });
  out.setAttribute('aria-live', 'polite');
  const holder = h('div', { class: 'mi-page' });
  let topic = 0;
  let st: Stage2D | undefined;
  const tabs = TOPICS.map((t, i) => button(t.name, () => { topic = i; ctx.sfx.tick(); show(); },
    'bg-white border-2 border-slate-300 text-slate-700 text-lg min-h-14 !px-2', 'scene-topic'));
  function show() {
    st?.destroy();
    const made = st = createStage();
    const say: Say = text => { if (!made.alive()) return; out.textContent = text; speak(text); };
    holder.replaceChildren(made.root);
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === topic)));
    const t = TOPICS[topic], state = t.start();
    out.textContent = t.hello(state);
    const greeted = heard(speak(t.hello(state)));
    fitted(made, p => { t.draw({ st: made, p, say, ctx, greeted }, state); guide(made, p); });
  }
  const tabRow = h('div', { class: 'mi-tabs grid gap-2' }, ...tabs);
  tabRow.style.gridTemplateColumns = 'repeat(3, minmax(0, 1fr))';
  const explore = h('div', { class: 'mi-explore flex flex-col gap-2 w-full min-w-0' }, tabRow, holder, out, h('div', { class: 'mi-tools' }));
  const el = h('div', { class: 'mi-root w-full min-w-0 max-w-[640px] mx-auto' }, explore);
  show();
  return { el, destroy: () => st?.destroy() };
}

// ---------- Challenge ----------
/** The named flat shape is a part of the robot; a solid sits on the toy shelf. */
function grade1Scene(el: HTMLElement, q: FindQuestion, ctx: ToyContext) {
  const st = createStage();
  const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root));
  el.append(root);
  // What the child chose is kept outside the drawing, so turning the device keeps it.
  let chosen: ShapeId | null = null, busy = false;
  let page!: Page, hoho!: ReturnType<typeof guide>;
  const made = new Map<ShapeId, Piece>();
  const add = (id: ShapeId, make: (pick: () => void) => Piece) => {
    const e = make(() => {
      if (busy) return;
      chosen = id;
      made.forEach((x, key) => x.setAttribute('aria-pressed', String(key === id)));
      ctx.sfx.tick();
    });
    e.dataset.role = 'game-pick';
    e.dataset.shape = id;
    e.setAttribute('aria-pressed', String(chosen === id));
    made.set(id, e);
  };
  fitted(st, p => {
    page = p;
    made.clear();
    const flat = SHAPES[q.target].dim === 2;
    const layer = scene(st, p, flat ? '#c9ecf7' : '#e3f1da', 440, flat ? 262 : 200);
    if (flat) {
      // The card shows the shape to look for.
      const card = p.tall ? [52, 54] : [96, 92];
      paper(st, card[0], card[1], 92, 92, WHITE, layer);
      flatCut(st, q.target as Flat, 30, st.g(card[0], card[1], layer));
      // The robot: its parts keep their places around (242, 226).
      const [x, y, k] = p.tall ? [194, 272, 1.35] : [330, 135, 1.04];
      const robot = st.el('g', { transform: `translate(${x - 242 * k} ${y - 226 * k}) scale(${k})` }, layer);
      const AT = { square: [176, 303, 62], circle: [176, 210, 42], triangle: [176, 138, 40], rectangle: [312, 300, 40] } as const;
      for (const id of ['square', 'circle', 'triangle', 'rectangle'] as const) {
        const [bx, by, r] = AT[id];
        add(id, pick => flatBtn(st, bx, by, id, r, `Part ${id}`, pick, robot));
      }
    } else {
      if (p.tall) for (const y of [200, 400]) paper(st, 194, y, 388, 14, WOOD, layer);
      else paper(st, 300, 197, 600, 14, WOOD, layer);
      q.options.forEach((id, i) => {
        const [x, y] = p.tall
          ? [100 + (i % 2) * 188, 130 + Math.floor(i / 2) * 200]
          : [300 + (i - (q.options.length - 1) / 2) * 146, 134];
        add(id, pick => solidBtn(st, x, y, id, p.tall ? 1.5 : 1.3, `Solid ${i + 1}`, pick, layer));
      });
    }
    hoho = guide(st, p);
  });
  return {
    st, root,
    answer: () => chosen,
    /** Sets the answer, for "Show me". */
    choose: (id: ShapeId) => { made.get(id)?.dispatchEvent(new Event('click')); },
    async react(ok: boolean) {
      busy = true;
      const e = made.get(chosen!);
      if (ok) {
        if (e) hop(st, e);
        return st.win(page.W / 2, page.H * 0.3, hoho);
      }
      if (e) shake(st, e);
      hoho.mood('hmm');
      await st.wait(1200);
      busy = false;
    },
    destroy: () => { st.destroy(); root.remove(); },
  };
}

// The scene never says which one is right: the question stands above it.
export function grade1Challenge(el: HTMLElement, q: FindQuestion, ctx: ToyContext): ChallengeView<ShapeId | null> {
  let view = grade1Scene(el, q, ctx);
  let acting: Promise<void> | undefined;
  return {
    // Check calls this: the scene then shows what the child's answer does.
    getAnswer: () => {
      const a = view.answer();
      if (a !== null) acting = view.react(a === q.target);
      return a;
    },
    hasAnswer: () => view.answer() !== null,
    // Mode main: the verdict waits until the scene has reacted.
    settle: () => acting,
    reset: () => { view.destroy(); acting = undefined; view = grade1Scene(el, q, ctx); },
    destroy: () => view.destroy(),
  };
}

export function grade1Show(el: HTMLElement, q: FindQuestion, ctx: ToyContext): View {
  const view = grade1Scene(el, q, ctx);
  view.choose(q.target);
  void view.react(true);
  view.st.root.style.pointerEvents = 'none'; // pictures are buttons, so the page stops listening
  return { destroy: view.destroy };
}
