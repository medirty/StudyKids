// Color Lab as pop-up book scenes: the grade 1 paint pots and what both grades share (approved mockup
// phase2-colorlab-popup.html). Grade 1 is laid out on the screen by grade1.ts, grade 2 lives in grade2.ts.
// Explore uses the pack's explore examples. Challenge draws the question from the content pack.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { ColorAnswer, ColorQuestion, Explore1 } from '../../../packs/art/colorLab';
import { L } from '../../math/measureIt/art';
import { chooser, tap } from '../../math/measureIt/rest';
import type { Piece, Stage2D } from '../../math/measureIt/stage';
import { sad, type Hoho } from '../../math/mirrorMove/page';

const INK = '#3a2a24';
const MUD = '#8a8178';
const PAINT: Record<string, string> = { red: '#EF4444', yellow: '#FACC15', blue: '#3B82F6', orange: '#FB923C', green: '#22C55E', purple: '#A855F7', brown: '#92400E' };
const MIXES: Record<string, string> = { 'red+yellow': 'orange', 'blue+yellow': 'green', 'blue+red': 'purple', 'green+red': 'brown' };
const name = (id: string) => id[0].toUpperCase() + id.slice(1);
const mixOf = (ids: string[]) => MIXES[[...ids].sort().join('+')];
export type Say = (text: string) => void;
export type Answer = ChallengeView<ColorAnswer>;

// ---------- paper pieces ----------
const still = <T extends SVGElement>(e: T) => { e.style.pointerEvents = 'none'; return e; };
export const label = (st: Stage2D, x: number, y: number, t: string, parent: Element = st.svg, size = 17) =>
  still(st.el('text', { x, y, 'font-size': size, fill: INK }, parent, t));
const springUp = (st: Stage2D, e: Element, delay = 0) =>
  st.play(e, [{ scale: '1 0' }, { scale: '1 1' }], { duration: 560, delay, easing: 'cubic-bezier(.3,1.7,.5,1)', fill: 'backwards' });
/** Makes a picture the button. The chosen one glows in its own shape. */
export function pickable(st: Stage2D, o: Piece, w: number, ht: number, dy: number, text: string, role: string, fn: () => void) {
  st.el('rect', { x: -w / 2, y: dy - ht + 12, width: w, height: ht, fill: 'transparent' }, o);
  o.classList.add('tm-pick');
  o.dataset.role = role;
  return tap(o, text, fn) as Piece;
}

/** A glass paint pot, feet at 0,0. */
function potArt(st: Stage2D, fill: string, parent: Element) {
  const b = st.paper(st.el('g', {}, parent));
  b.innerHTML = `<path d="M-24 -46 H24 L22 -6 Q20 0 12 0 H-12 Q-20 0 -22 -6Z" fill="#fffdf7" ${L}/><path d="M-20 -34 Q0 -28 20 -34 L18 -7 Q16 -4 11 -4 H-11 Q-16 -4 -18 -7Z" fill="${fill}"/><rect x="-27" y="-55" width="54" height="11" rx="5" fill="#c9d3da" ${L}/><path d="M-14 -26 V-12" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>`;
}
function pot(st: Stage2D, x: number, y: number, id: string, text: string, role: string, fn: () => void) {
  const o = st.g(x, y), jar = st.el('g', {}, o);
  potArt(st, PAINT[id], jar);
  label(st, 0, 22, name(id), o);
  return Object.assign(pickable(st, o, 70, 92, 14, text, role, fn), { jar });
}
/** Paint flies from one place to another. */
export async function pour(st: Stage2D, ctx: ToyContext, x1: number, y1: number, x2: number, y2: number, fill: string) {
  await Promise.all([0, 1, 2].map(i => {
    const d = still(st.g(x1, y1));
    st.el('path', { d: 'M0 -11 C7 -1 9 3 9 6 A9 9 0 0 1 -9 6 C-9 3 -7 -1 0 -11Z', fill }, d);
    return st.go(d, x2 + (i - 1) * 8, y2, { ms: 420, delay: i * 110, ease: 'cubic-bezier(.5,0,.9,.6)' }).then(() => { d.remove(); ctx.sfx.tick(); });
  }));
}
function bowl(st: Stage2D, x: number, y: number) {
  const o = still(st.g(x, y)), b = st.paper(st.el('g', {}, o)), inside = st.el('g', {}, b);
  inside.dataset.role = 'bowl';
  st.el('path', { d: 'M-62 -26 Q-58 18 -22 24 H22 Q58 18 62 -26Z', fill: '#7cc4e4', stroke: INK, 'stroke-width': 2.5 }, b);
  st.el('path', { d: 'M-42 -4 Q0 10 42 -4', fill: 'none', stroke: '#fffdf7', 'stroke-width': 4, 'stroke-linecap': 'round' }, b);
  const put = (cx: number, rx: number, fill: string) =>
    springUp(st, st.el('ellipse', { class: 'mi-pop', cx, cy: -27, rx, ry: 11, fill, stroke: INK, 'stroke-width': 2.5 }, inside));
  return {
    empty: () => inside.replaceChildren(),
    parts(colours: string[]) { inside.replaceChildren(); colours.forEach((c, i) => put(colours.length > 1 ? (i ? 26 : -26) : 0, colours.length > 1 ? 27 : 52, c)); },
    mixed(colour: string) { inside.replaceChildren(); put(0, 58, colour); },
    async stir() {
      const s = still(st.g(x, y - 28)), w = st.el('g', {}, s);
      st.el('path', { d: 'M0 0 L26 -52', stroke: '#8a5a34', 'stroke-width': 8, 'stroke-linecap': 'round' }, w);
      st.play(w, [{ translate: '-26px 0' }, { translate: '26px 4px' }, { translate: '-22px 2px' }, { translate: '20px 0' }], { duration: 900, easing: 'ease-in-out' });
      await st.wait(900);
      s.remove();
    },
  };
}
function butterfly(st: Stage2D, x: number, y: number, fill: string, k = 1, parent: Element = st.svg) {
  const o = still(st.g(x, y, parent)), w = st.paper(st.el('g', {}, o));
  w.setAttribute('transform', `scale(${k})`);
  w.innerHTML = `<path d="M0 -4 C-14 -40 -46 -34 -36 -8 C-50 14 -18 30 0 6 C18 30 50 14 36 -8 C46 -34 14 -40 0 -4Z" fill="${fill}" ${L}/><path d="M0 -14 V14 M0 -14 q-4 -12 -12 -14 M0 -14 q4 -12 12 -14" fill="none" ${L}/>`;
  springUp(st, o);
  st.loop(w, [{ translate: '0 0' }, { translate: '0 -8px' }], 800);
  return o;
}
// ---------- Explore ----------
export interface Page { st: Stage2D; ctx: ToyContext; say: Say; pip: Hoho }

/** Grade 1: tap two paint pots and stir. */
export function potsExplore({ st, ctx, say, pip }: Page, set: Explore1) {
  const b = bowl(st, 196, 252), found = new Set<string>(), pets = still(st.el('g'));
  let first: string | null = null, fly: Element | undefined, busy = false;
  set.pots.forEach((paint, i) => {
    const x = 100 + i * 100;
    const p = pot(st, x, 128, paint.id, `${paint.name} paint`, 'line', () => { void mix(); });
    const mix = async () => {
      if (busy) return;
      if (first === paint.id) { say(set.again); return; }
      busy = true;
      if (!first) { b.empty(); fly?.remove(); }
      st.play(p.jar, [{ rotate: '0deg' }, { rotate: x < 196 ? '32deg' : '-32deg' }, { rotate: '0deg' }], { duration: 700 });
      await pour(st, ctx, x, 100, 196, 220, PAINT[paint.id]);
      if (!first) {
        first = paint.id;
        b.parts([PAINT[first]]);
        say(`${paint.name}. Now tap another pot.`);
      } else {
        const a: string = first;
        first = null;
        b.parts([PAINT[a], PAINT[paint.id]]);
        await st.wait(250);
        await b.stir();
        const r = set.mixes[[a, paint.id].sort().join('+')];
        b.mixed(r.hex);
        fly = butterfly(st, 316, 206, r.hex);
        const isNew = !found.has(r.id);
        found.add(r.id);
        if (isNew) butterfly(st, 210 + found.size * 48, 34, r.hex, 0.45, pets);
        pip.mood('happy');
        say(`${name(a)} and ${paint.name.toLowerCase()} make ${r.name.toLowerCase()}!`);
        if (isNew && found.size === Object.keys(set.mixes).length) {
          st.win(196, 190, pip);
          ctx.sfx.success();
          ctx.celebrate();
          say(set.done);
        }
      }
      busy = false;
    };
  });
  say(set.intro);
}

// ---------- Challenge ----------
export interface Scene { st: Stage2D; ctx: ToyContext; say: Say; pip: Hoho; busy: () => boolean }
/** `has`: something to check yet? `act` plays out one Check; on a first wrong try it must leave the scene ready again. */
export interface Play { has(): boolean; answer(): string; act(correct: boolean, tries: number): Promise<void>; reset(): void }

/** Two tries, one picture: what every Color Lab challenge does with Check. */
export function answering({ st, ctx, say, pip }: Page, target: string, build: (s: Scene) => Play): Omit<Answer, 'destroy'> {
  let busy = false, tries = 0, acting = Promise.resolve();
  const play = build({ st, ctx, say, pip, busy: () => busy });
  return {
    getAnswer: () => {
      if (!play.has()) return null;
      const answer = play.answer(), correct = answer === target;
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
  };
}

type Mix = Extract<ColorQuestion, { kind: 'mix' | 'recipe' }>;
type Tone = Extract<ColorQuestion, { swatches: unknown }>;

/** Grade 1: two pots are shown, tap the splash of the colour they make. */
export function whatColour(q: Mix, ctx: ToyContext) {
  return ({ st, say, pip, busy }: Scene): Play => {
    q.given.forEach((id, i) => {
      const o = still(st.g(110 + i * 172, 128));
      potArt(st, PAINT[id], o);
      label(st, 0, 22, name(id), o);
    });
    label(st, 196, 112, '+', st.svg, 36);
    let ch = chooser(ctx);
    const area = st.el('g');
    const draw = () => {
      area.replaceChildren();
      ch = chooser(ctx);
      q.options.forEach((opt, i) => ch.add(opt.id, pick => {
        const o = st.g(150 + i * 92, 262, area), s = st.paper(st.el('g', { class: 'mi-bob' }, o));
        st.el('path', { d: 'M-30 2 C-38 -18 -14 -16 -8 -26 C4 -38 14 -18 28 -18 C42 -10 26 2 34 12 C20 28 8 14 -6 22 C-24 28 -18 8 -30 2Z', fill: PAINT[opt.id], stroke: INK, 'stroke-width': 2.5 }, s);
        return pickable(st, o, 80, 62, 20, opt.label, 'choice', () => { if (!busy()) pick(); });
      }));
    };
    draw();
    /** The two pots pour into the bowl: shown when right, or once there is no try left. */
    const reveal = async () => {
      const b = bowl(st, 196, 190);
      const [a, c] = q.given;
      await Promise.all([pour(st, ctx, 110, 100, 184, 160, PAINT[a]), pour(st, ctx, 282, 100, 208, 160, PAINT[c])]);
      b.parts([PAINT[a], PAINT[c]]);
      await st.wait(200);
      await b.stir();
      b.mixed(PAINT[q.result]);
      butterfly(st, 330, 176, PAINT[q.result], 0.9);
    };
    return {
      has: () => ch.get() !== null,
      answer: () => ch.get()!,
      async act(correct, tries) {
        if (!correct && tries < 2) { sad(st, pip); say('Think about the two paints, then try again.'); return; }
        await reveal();
        const made = `${name(q.given[0])} and ${q.given[1]} make ${q.result}.`;
        if (correct) { st.win(196, 150, pip); say(`Yes! ${made}`); }
        else { sad(st, pip); say(made); }
      },
      reset: draw,
    };
  };
}

/** Grade 1: a colour to make, tap the pot (or two pots) that go in the bowl. */
export function makeColour(q: Mix, ctx: ToyContext) {
  return ({ st, say, pip, busy }: Scene): Play => {
    const known = q.given, want = 2 - known.length;
    const tag = still(st.g(56, 112));
    st.el('rect', { x: -40, y: -42, width: 80, height: 92, rx: 12, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, st.paper(st.el('g', {}, tag)));
    butterfly(st, 0, 0, PAINT[q.result], 0.75, tag);
    label(st, 0, 40, 'Make me', tag, 16);
    const b = bowl(st, 214, 252), prize = st.el('g');
    let mine: string[] = [], adding = false;
    const ids = ['red', 'yellow', 'blue', 'green'].filter(id => id !== q.result && !known.includes(id));
    const show = () => {
      b.parts([...known, ...mine].map(id => PAINT[id]));
      pots.forEach((p, i) => p.setAttribute('aria-pressed', String(mine.includes(ids[i]))));
    };
    const pots = ids.map((id, i) => {
      const x = (ids.length > 3 ? 128 : 150) + i * (ids.length > 3 ? 76 : 100);
      return pot(st, x, 128, id, `${name(id)} paint`, 'pot', () => {
        if (busy() || adding) return;
        if (mine.includes(id)) { mine = mine.filter(m => m !== id); ctx.sfx.tick(); show(); return; }
        if (mine.length === want) mine.shift();
        mine.push(id);
        adding = true;
        void pour(st, ctx, x, 100, 214, 220, PAINT[id]).then(() => { adding = false; show(); });
      });
    });
    show();
    const reset = () => { mine = []; prize.replaceChildren(); show(); };
    return {
      has: () => mine.length === want,
      answer: () => (want === 2 ? mixOf(mine) ?? 'none' : mine[0]),
      async act(correct, tries) {
        const got = mixOf([...known, ...mine]);
        await b.stir();
        b.mixed(got ? PAINT[got] : MUD);
        if (correct) {
          butterfly(st, 336, 206, PAINT[q.result], 1, prize);
          st.win(214, 190, pip);
          say(`Yes! You made ${q.result}.`);
          return;
        }
        sad(st, pip);
        say('That made a different colour.');
        // One more try: empty the bowl after the child has had a look.
        if (tries >= 2) return;
        await st.wait(1400);
        reset();
        pip.mood('calm');
      },
      reset,
    };
  };
}
