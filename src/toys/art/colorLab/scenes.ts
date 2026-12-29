// Color Lab as pop-up book scenes: grade 1 paint pots, grade 2 fish tones (approved mockup phase2-colorlab-popup.html).
// Grade 1 is laid out on the screen by grade1.ts.
// Explore uses the pack's explore examples. Challenge draws the question from the content pack.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { ColorAnswer, ColorQuestion, Explore1, Explore2 } from '../../../packs/art/colorLab';
import { button, h } from '../../../ui/dom';
import { L } from '../../math/measureIt/art';
import { chooser, tap } from '../../math/measureIt/rest';
import { createStage, type Piece, type Stage2D } from '../../math/measureIt/stage';
import { sad, type Hoho } from '../../math/mirrorMove/page';

const INK = '#3a2a24';
const MUD = '#8a8178';
const PAINT: Record<string, string> = { red: '#EF4444', yellow: '#FACC15', blue: '#3B82F6', orange: '#FB923C', green: '#22C55E', purple: '#A855F7', brown: '#92400E' };
const MIXES: Record<string, string> = { 'red+yellow': 'orange', 'blue+yellow': 'green', 'blue+red': 'purple', 'green+red': 'brown' };
const WHITE = '#ffffff', BLACK = '#1f1a17';
const name = (id: string) => id[0].toUpperCase() + id.slice(1);
const mixOf = (ids: string[]) => MIXES[[...ids].sort().join('+')];
export type Say = (text: string) => void;
type Answer = ChallengeView<ColorAnswer>;

// ---------- paper pieces ----------
function room(st: Stage2D, sky: string) {
  st.el('rect', { width: 400, height: 300, fill: sky });
  st.piece(`<path d="M-10 232 Q100 222 200 232 T410 228 V310 H-10Z" fill="#e9c891" ${L}/>`, 0);
  st.piece('<path d="M14 58 H386" fill="none" stroke="#c99150" stroke-width="7" stroke-linecap="round"/>', 60);
  st.el('rect', { width: 400, height: 300, fill: '#fffaf0', opacity: 0.4 });
}
const guide = (st: Stage2D) => st.hohoAt(44, 294, 0.55);
const still = <T extends SVGElement>(e: T) => { e.style.pointerEvents = 'none'; return e; };
const label = (st: Stage2D, x: number, y: number, t: string, parent: Element = st.svg, size = 17) =>
  still(st.el('text', { x, y, 'font-size': size, fill: INK }, parent, t));
const springUp = (st: Stage2D, e: Element, delay = 0) =>
  st.play(e, [{ scale: '1 0' }, { scale: '1 1' }], { duration: 560, delay, easing: 'cubic-bezier(.3,1.7,.5,1)', fill: 'backwards' });
/** Makes a picture the button. The chosen one glows in its own shape. */
function pickable(st: Stage2D, o: Piece, w: number, ht: number, dy: number, text: string, role: string, fn: () => void) {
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
async function pour(st: Stage2D, ctx: ToyContext, x1: number, y1: number, x2: number, y2: number, fill: string) {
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
/** A fish that faces left, centre at 0,0. */
function fish(st: Stage2D, x: number, y: number, fill: string, k = 1) {
  const o = st.g(x, y), body = st.el('g', {}, o), b = st.paper(st.el('g', {}, body));
  b.setAttribute('transform', `scale(${k})`);
  b.innerHTML = `<path class="cl-skin" d="M22 0 L46 -22 Q40 0 46 22Z" fill="${fill}" ${L}/><ellipse class="cl-skin" rx="33" ry="23" fill="${fill}" ${L}/><circle cx="-17" cy="-6" r="7" fill="#fff"/><circle cx="-18" cy="-6" r="3.8" fill="${INK}"/><path d="M-29 7 q6 5 12 1" fill="none" stroke="#fffdf7" stroke-width="2.5" stroke-linecap="round"/>`;
  return Object.assign(o, {
    body,
    paint(colour: string) { b.querySelectorAll('.cl-skin').forEach(p => p.setAttribute('fill', colour)); o.dataset.hex = colour; },
  });
}
function tube(st: Stage2D, x: number, y: number, fill: string, text: string) {
  const o = st.g(x, y), b = st.paper(st.el('g', { class: 'mi-bob' }, o));
  b.innerHTML = `<path d="M-18 -46 H18 L12 -8 H-12Z" fill="${fill}" ${L}/><rect x="-8" y="-9" width="16" height="11" rx="3" fill="#c9d3da" ${L}/><path d="M-20 -54 H20 V-46 H-20Z" fill="#c9d3da" ${L}/>`;
  label(st, 0, 22, text, o);
  return o;
}
const squash = (st: Stage2D, e: Element) => st.play(e, [{ scale: '1 1' }, { scale: '1.12 .9' }, { scale: '1 1' }], { duration: 400 });

// ---------- Explore ----------
interface Page { st: Stage2D; ctx: ToyContext; say: Say; pip: Hoho }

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

/** Grade 2: pick a fish colour, then drop white or black on it. */
function tonesExplore({ st, ctx, say }: Page, set: Explore2) {
  let hue = set.hues[0], tone = 2, busy = false, finished = false;
  const seen = new Set<number>();
  const picks = set.hues.map((hu, i) => {
    const o = fish(st, 176 + i * 82, 34, hu.tones[2], 0.6);
    return pickable(st, o, 70, 56, 16, `${hu.name} fish`, 'hue', () => {
      if (busy) return;
      hue = hu;
      tone = 2;
      ctx.sfx.tick();
      paint();
      say(set.middle);
    });
  });
  const f = still(fish(st, 200, 135, hue.tones[tone], 1.7));
  f.dataset.role = 'blob';
  const shells = set.hues[0].tones.map((_, i) => {
    const o = still(st.g(136 + i * 32, 206));
    st.el('circle', { r: 13, stroke: INK, 'stroke-width': 2.5 }, o);
    return o;
  });
  function paint() {
    f.paint(hue.tones[tone]);
    picks.forEach((o, i) => o.setAttribute('aria-pressed', String(set.hues[i] === hue)));
    shells.forEach((s, i) => {
      s.firstElementChild!.setAttribute('fill', hue.tones[i]);
      void st.go(s, 136 + i * 32, i === tone ? 196 : 206, { s: i === tone ? 1.35 : 1, ms: 300 });
    });
  }
  const drop = async (d: number, x: number, colour: string) => {
    if (busy) return;
    const next = Math.max(0, Math.min(4, tone + d));
    if (next === tone) { say(d < 0 ? 'This is as light as it gets.' : 'This is as dark as it gets.'); return; }
    busy = true;
    await pour(st, ctx, x, 218, 200, 120, colour);
    tone = next;
    seen.add(tone);
    paint();
    squash(st, f.body);
    say(d < 0 ? set.lighter : set.darker);
    if (!finished && seen.has(0) && seen.has(4)) {
      finished = true;
      st.win(200, 135);
      ctx.sfx.success();
      ctx.celebrate();
      say(set.done);
    }
    busy = false;
  };
  pickable(st, tube(st, 132, 268, WHITE, 'Add white'), 74, 88, 14, 'Add white paint', 'line', () => { void drop(-1, 132, WHITE); });
  pickable(st, tube(st, 284, 268, BLACK, 'Add black'), 74, 88, 14, 'Add black paint', 'line', () => { void drop(1, 284, BLACK); });
  paint();
  say(set.intro);
}

/** Grade 2. */
export function sceneExplore(el: HTMLElement, ctx: ToyContext, set: Explore2): View {
  const st = createStage();
  const out = h('p', { class: 'flex-1 text-center font-display font-bold text-lg min-h-14', role: 'verdict' });
  out.setAttribute('aria-live', 'polite');
  const hear = button('🔊', () => { void ctx.speech.speak(out.textContent ?? '').catch(() => {}); }, 'bg-white border-2 border-slate-300 text-xl rounded-full', 'speak');
  hear.setAttribute('aria-label', 'Hear it again');
  let ready = false; // the first line is shown, not spoken
  const say: Say = text => {
    if (!st.alive()) return;
    out.textContent = text;
    if (ready && ctx.autoRead) void ctx.speech.speak(text).catch(() => {});
  };
  room(st, '#c9ecf7');
  const pip = guide(st);
  tonesExplore({ st, ctx, say, pip }, set);
  ready = true;
  const root = h('div', { class: 'flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, st.root, h('div', { class: 'flex items-center gap-2' }, out, hear));
  el.append(root);
  return { destroy: () => { st.destroy(); root.remove(); } };
}

// ---------- Challenge ----------
interface Scene { st: Stage2D; ctx: ToyContext; say: Say; pip: Hoho; busy: () => boolean }
/** `has`: something to check yet? `act` plays out one Check; on a first wrong try it must leave the scene ready again. */
interface Play { has(): boolean; answer(): string; act(correct: boolean, tries: number): Promise<void>; reset(): void }

function challenge(el: HTMLElement, ctx: ToyContext, sky: string, target: string, build: (s: Scene) => Play): Answer {
  const st = createStage();
  const out = h('p', { class: 'text-center font-display font-bold text-lg min-h-14', role: 'say' });
  out.setAttribute('aria-live', 'polite');
  const say: Say = text => { if (st.alive()) out.textContent = text; }; // Challenge never speaks on its own
  const root = h('div', { class: 'flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, st.root, out);
  el.append(root);
  room(st, sky);
  const pip = guide(st);
  return { ...answering({ st, ctx, say, pip }, target, build), destroy: () => { st.destroy(); root.remove(); } };
}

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

/** Grade 2: tap four fish into the line, darkest or lightest first. */
function lineUp(el: HTMLElement, q: Tone, ctx: ToyContext): Answer {
  return challenge(el, ctx, '#c9ecf7', q.target, ({ st, say, pip, busy }) => {
    const darkFirst = q.kind === 'darkest';
    const slot = (i: number): [number, number] => [128 + i * 78, 228];
    q.swatches.forEach((_, i) => {
      const [x, y] = slot(i);
      still(st.el('ellipse', { cx: x, cy: y + 26, rx: 32, ry: 9, fill: '#fffdf7', stroke: INK, 'stroke-width': 2, 'stroke-dasharray': '5 5' }));
    });
    label(st, 128, 288, darkFirst ? 'Darkest' : 'Lightest', st.svg, 16);
    label(st, 362, 288, darkFirst ? 'Lightest' : 'Darkest', st.svg, 16);
    const home: [number, number][] = [[86, 110], [186, 88], [280, 126], [356, 86]];
    let line: number[] = [];
    const place = () => els.forEach((o, i) => {
      const at = line.indexOf(i), [x, y] = at < 0 ? home[i] : slot(at);
      void st.go(o, x, y, { ms: 450 });
    });
    const els = q.swatches.map((s, i) => {
      const o = fish(st, ...home[i], s.hex, 0.85);
      pickable(st, o, 76, 54, 16, `Fish ${i + 1}`, 'fish', () => {
        if (busy()) return;
        const at = line.indexOf(i);
        if (at < 0) line.push(i); else line.splice(at, 1);
        ctx.sfx.tick();
        place();
      });
      return o;
    });
    const reset = () => { line = []; place(); };
    return {
      has: () => line.length === els.length,
      answer: () => line.map(i => q.swatches[i].id).join(','),
      async act(correct, tries) {
        if (correct) {
          els.forEach((o, i) => st.play(o.body, [{ translate: '0 0' }, { translate: '0 -18px' }, { translate: '0 0' }], { duration: 450, delay: line.indexOf(i) * 140 }));
          st.win(245, 170, pip);
          say(darkFirst ? 'Yes! Dark to light.' : 'Yes! Light to dark.');
          return;
        }
        sad(st, pip);
        say('A light colour looks pale. A dark colour looks deep.');
        if (tries >= 2) return;
        await st.wait(1500);
        reset();
        pip.mood('calm');
      },
      reset,
    };
  });
}

/** Grade 2: one drop of white or black, tap the fish it will look like. */
function oneDrop(el: HTMLElement, q: Tone, ctx: ToyContext): Answer {
  return challenge(el, ctx, '#dff3d8', q.target, ({ st, say, pip, busy }) => {
    const white = q.kind === 'addWhite';
    const f = still(fish(st, 150, 126, q.base!.hex, 1.4));
    still(tube(st, 300, 118, white ? WHITE : BLACK, white ? 'White' : 'Black'));
    const area = st.el('g');
    let ch = chooser(ctx);
    const draw = () => {
      area.replaceChildren();
      ch = chooser(ctx);
      f.paint(q.base!.hex);
      q.swatches.forEach((s, i) => ch.add(s.id, pick => {
        const o = fish(st, 150 + i * 94, 238, s.hex, 0.8);
        area.append(o);
        return pickable(st, o, 80, 58, 18, `Fish ${i + 1}`, 'choice', () => { if (!busy()) pick(); });
      }));
    };
    draw();
    return {
      has: () => ch.get() !== null,
      answer: () => ch.get()!,
      async act(correct, tries) {
        const why = `${white ? 'White' : 'Black'} makes a colour ${white ? 'lighter' : 'darker'}.`;
        if (!correct && tries < 2) { sad(st, pip); say(`${why} Try again.`); return; }
        await pour(st, ctx, 300, 120, 150, 110, white ? WHITE : BLACK);
        f.paint(q.swatches.find(s => s.id === q.target)!.hex);
        squash(st, f.body);
        await st.wait(300);
        if (correct) { st.win(150, 126, pip); say(`Yes! ${why}`); }
        else { sad(st, pip); say(`Look at the fish now. ${why}`); }
      },
      reset: draw,
    };
  });
}

/** Grade 2. */
export function sceneChallenge(el: HTMLElement, q: Tone, ctx: ToyContext): Answer {
  return q.kind === 'darkest' || q.kind === 'lightest' ? lineUp(el, q, ctx) : oneDrop(el, q, ctx);
}
