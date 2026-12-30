// Whose View? as pop-up book scenes (approved mockup phase2-whoseview-popup.html), grade 3; grades 1 and 2 are in
// grade1.ts and grade2.ts. Explore uses the pack's explore set, Challenge the question. Words live in the pack; drawings live in art.ts.
// The exported paper helpers are shared with the other GP pop-up toys.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { ExploreAll, Explore3, ViewAnswer, ViewQuestion } from '../../../packs/gp/whoseView';
import { button, h } from '../../../ui/dom';
import { L } from '../../math/measureIt/art';
import { tap } from '../../math/measureIt/rest';
import { createStage, type Piece, type Stage2D } from '../../math/measureIt/stage';
import type { Hoho } from '../../math/mirrorMove/page';
import {
  BIKE, BOAT, C, DROP, FIG, HEART, HUTS, INK, line, P, PLACE, STILT_HOME, TAPW, THING,
} from './art';

const COLUMN = 'flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto';
export type Say = (text: string, long?: string) => void;
type Answer = ChallengeView<ViewAnswer>;
type Kind<K> = ViewQuestion & { kind: K };
export type Art = Piece & { b: SVGElement };

/** "🧑‍🌾 A farmer" → "A farmer". */
export const words = (text: string) => text.slice(text.indexOf(' ') + 1);

// ---------- paper helpers ----------
export const HOP: Keyframe[] = [{ translate: '0 0' }, { translate: '0 -20px' }, { translate: '0 0' }];
export const SHAKE: Keyframe[] = [{ translate: '-4px 0' }, { translate: '4px 0' }, { translate: '0 0' }];
export const forever = (st: Stage2D, e: Element, frames: Keyframe[], ms: number, o: KeyframeAnimationOptions = {}) =>
  st.play(e, frames, { duration: ms, iterations: Infinity, easing: 'ease-in-out', ...o });
export const hop = (st: Stage2D, e: Element, delay = 0) => st.play(e, HOP, { duration: 420, delay, iterations: 2 });
export const shake = (st: Stage2D, e: Element) => st.play(e, SHAKE, { duration: 300, iterations: 2 });

export function room(st: Stage2D, sky: string, floor: string, height: number): Hoho {
  st.svg.setAttribute('viewBox', `0 0 400 ${height}`);
  st.el('rect', { width: 400, height, fill: sky });
  st.el('path', { d: `M-10 ${height - 80} Q100 ${height - 92} 200 ${height - 80} T410 ${height - 84} V${height + 10} H-10Z`, fill: floor });
  st.el('rect', { width: 400, height, fill: '#fffaf0', opacity: 0.45 });
  return st.hohoAt(34, height - 6, 0.45);
}
/** A cut-paper drawing around 0,0. `b` is the part that moves. */
export function art(st: Stage2D, parent: Element, markup: string, x = 0, y = 0, k = 1): Art {
  const o = st.g(x, y, parent);
  st.place(o, x, y, 0, k);
  const b = st.paper(st.el('g', { class: 'mi-pop' }, o));
  b.innerHTML = markup;
  return Object.assign(o, { b });
}
export function popUp(st: Stage2D, e: Element, delay = 0) {
  st.play(e, [{ scale: '1 0', rotate: '-4deg' }, { scale: '1 1', rotate: '0deg' }], { duration: 620, delay, easing: 'cubic-bezier(.3,1.7,.5,1)', fill: 'backwards' });
}
export const word = (st: Stage2D, parent: Element, x: number, y: number, text: string | number, size = 14) => st.el('text', { x, y, 'font-size': size, fill: INK }, parent, text);
export const press = (e: Element, on: boolean) => e.setAttribute('aria-pressed', String(on));
export const only = (all: Element[], one: number) => all.forEach((e, i) => press(e, i === one));
/** The drawing is the button; the chosen one glows in its own shape. */
export function pic(st: Stage2D, x: number, y: number, w: number, ht: number, name: string, role: string, fn: () => void, draw: (b: SVGElement) => void, parent: Element = st.svg) {
  const o = st.g(x, y, parent), b = st.el('g', {}, o);
  draw(b);
  st.el('rect', { x: -w / 2, y: -ht / 2, width: w, height: ht, fill: 'transparent' }, o);
  o.classList.add('tm-pick');
  o.dataset.role = role;
  press(o, false);
  tap(o, name, fn);
  return Object.assign(o, { b }) as Art;
}
/** A thought or speech bubble with pictures inside. */
export function bubble(st: Stage2D, x: number, y: number, w: number, ht: number, inside: (c: SVGElement) => void, delay = 0, parent: Element = st.svg) {
  const o = st.g(x, y, parent), b = st.el('g', { class: 'mi-pop' }, o), a = -w / 2, z = w / 2, t = -ht / 2, u = ht / 2;
  art(st, b, P(`M${a + 14} ${t} H${z - 14} Q${z} ${t} ${z} ${t + 14} V${u - 14} Q${z} ${u} ${z - 14} ${u} H10 L0 ${u + 14} L-6 ${u} H${a + 14} Q${a} ${u} ${a} ${u - 14} V${t + 14} Q${a} ${t} ${a + 14} ${t}Z`, '#fffdf7'));
  inside(st.g(0, 0, b));
  popUp(st, b, delay);
  o.classList.add('mi-ghost');
  return o;
}
// ---------- Explore ----------
export interface Page { st: Stage2D; ctx: ToyContext; say: Say; pip: Hoho; later: (ms: number, fn: () => void) => void; again?: () => void }
/** Only for a game that can run out of things to tap: shown once it has. */
export function againSign({ st, ctx }: Page, x: number, y: number, fn: () => void, parent?: Element) {
  const b = pic(st, x, y, 116, 48, 'Again', 'again', () => { ctx.sfx.tick(); fn(); }, o => {
    art(st, o, `<rect x="-54" y="-20" width="108" height="40" rx="14" fill="#fffdf7" ${L}/>`);
    word(st, o, 0, 7, '↻ Again', 20);
  }, parent);
  b.removeAttribute('aria-pressed');
}
/** Cheers once everything was tried, otherwise just tells the line. */
export function finisher({ st, ctx, say, pip }: Page, x: number, y: number) {
  let finished = false;
  return (short: string, long: string, complete: boolean) => {
    if (complete && !finished) { finished = true; st.win(x, y, pip); ctx.sfx.success(); ctx.celebrate(); }
    say(short, long);
  };
}

// grade 3
const places = (st: Stage2D, names: string[], y: number, lit?: number) => names.map((name, i) => {
  const o = st.g(104 + i * 192, y);
  popUp(st, art(st, o, PLACE[name] ?? HUTS.sea).b, i * 150);
  word(st, o, 0, 56, name, 15);
  if (lit === i) art(st, o, '<text font-size="30">⭐</text>', 0, -50);
  else if (lit !== undefined) o.style.opacity = '.4';
  return o;
});

function compare(page: Page, set: Explore3) {
  const { st, ctx, say } = page;
  const tell = finisher(page, 200, 160);
  places(st, [set.a, set.b], 84);
  const seen = new Set<number>(), stage = st.g(0, 0);
  const drink = (x: number, k: 'girl' | 'boy') => {
    art(st, stage, TAPW, x + 16, 196, 1.1);
    forever(st, art(st, stage, DROP, x + 25, 196, 0.6).b, [{ translate: '0 0', opacity: 1 }, { translate: '0 20px', opacity: 0 }], 700);
    hop(st, art(st, stage, FIG[k]('happy'), x - 32, 226, 0.8).b, 500);
  };
  const travel = (x: number, icon: string, under: string, dy: number) => {
    art(st, stage, under, x, 214, 0.9);
    forever(st, art(st, stage, icon, x, 200, 1.2).b, [{ translate: `-44px ${dy}px` }, { translate: `44px ${-dy}px` }], 1600, { direction: 'alternate' });
  };
  const home = (x: number, parts: string[]) => parts.forEach((m, i) => popUp(st, art(st, stage, m, x, 200, 1.3).b, i * 400));
  const SEAWATER = P('M-56 6 q14 -9 28 0 t28 0 t28 0 t28 0 V24 H-56Z', '#8fd0ee');
  const TOPIC: Record<string, { icon: string; play: () => void }> = {
    water: { icon: DROP, play: () => { drink(104, 'girl'); drink(296, 'boy'); } },
    travel: { icon: BIKE, play: () => { travel(104, BOAT, SEAWATER, 0); travel(296, BIKE, line('M-56 14 L56 -12', '#8a5a34', 5), 12); } },
    homes: { icon: HUTS.house, play: () => { home(104, [STILT_HOME]); home(296, [HUTS.hill]); } },
  };
  const els: Art[] = set.topics.map((t, i) => pic(st, 116 + i * 96, 316, 80, 76, t.name, 'line', () => {
    ctx.sfx.tick();
    only(els, i);
    stage.replaceChildren();
    TOPIC[t.id].play();
    popUp(st, art(st, stage, t.same ? line('M-60 8 Q0 -30 60 8', '#e8a013', 7) + HEART : line('M4 -30 L-8 -8 L8 8 L-4 30', '#d8423a', 5), 200, t.same ? 190 : 196).b, 300);
    seen.add(i);
    const all = seen.size === set.topics.length;
    tell(t.short, all ? `${t.long} ${set.done}` : t.long, all);
  }, b => { art(st, b, TOPIC[t.id].icon, 0, -8); word(st, b, 0, 34, t.name, 14); }));
  say(set.short, set.long);
}

export type Topic = [name: string, sky: string, floor: string, height: number, build: (page: Page) => void];
export function sceneExplore(el: HTMLElement, ctx: ToyContext, set: ExploreAll): View {
  return scenePages(el, ctx, [[set[3].tab, '#c9ecf7', '#cfe3a4', 380, p => compare(p, set[3])]]);
}

/** One pop-up page per topic, with tabs when there are several. */
export function scenePages(el: HTMLElement, ctx: ToyContext, topics: Topic[]): View {
  const out = h('p', { class: 'flex-1 text-center font-display font-bold text-lg min-h-14', role: 'verdict' });
  out.setAttribute('aria-live', 'polite');
  let spoken = '';
  const speak = () => { void ctx.speech.speak(spoken).catch(() => {}); };
  const hear = button('🔊', speak, 'bg-white border-2 border-slate-300 text-xl rounded-full', 'speak');
  hear.setAttribute('aria-label', 'Hear it again');
  const holder = h('div');
  let st: Stage2D | undefined;
  const tabs = topics.length > 1 ? topics.map(([name], i) => button(name, () => show(i), 'bg-white border-2 border-slate-300 text-slate-700 text-lg min-h-14 !px-2 aria-pressed:bg-slate-800 aria-pressed:text-white', 'scene-topic')) : [];
  function show(topic: number) {
    st?.destroy();
    const page = st = createStage();
    let ready = false; // the first line is shown, not spoken
    const say: Say = (short, long = short) => {
      if (!page.alive()) return;
      out.textContent = short;
      spoken = long;
      if (ready && ctx.autoRead) speak();
    };
    const later = (ms: number, fn: () => void) => { void page.wait(ms).then(() => { if (page.alive()) fn(); }); };
    holder.replaceChildren(page.root);
    tabs.forEach((b, i) => press(b, i === topic));
    const [, sky, floor, height, build] = topics[topic];
    const pip = room(page, sky, floor, height);
    build({ st: page, ctx, say, pip, later, again: () => show(topic) });
    ready = true;
  }
  const root = h('div', { class: COLUMN },
    ...(tabs.length ? [h('div', { class: tabs.length > 2 ? 'grid grid-cols-3 gap-2' : 'grid grid-cols-2 gap-2' }, ...tabs)] : []),
    holder, h('div', { class: 'flex items-center gap-2' }, out, hear));
  show(0);
  el.append(root);
  return { destroy: () => { st?.destroy(); root.remove(); } };
}

// ---------- Challenge ----------
export interface Scene { st: Stage2D; ctx: ToyContext; say: Say; pip: Hoho; busy: () => boolean }
/** `has`: something to check yet? `act` plays out one Check; on a first wrong try it must leave the scene ready again. */
export interface Play<A = ViewAnswer> { has(): boolean; answer(): A; act(correct: boolean, tries: number): Promise<void>; reset(): void }

function isRight(q: ViewQuestion, a: ViewAnswer): boolean {
  if ('target' in q) return a === q.target;
  if ('targets' in q) return Array.isArray(a) && a.length === q.targets.length && q.targets.every(t => a.includes(t));
  return q.items.every(i => (a as Record<string, string>)[i.id] === q.correct[i.id]);
}

export function challenge<A>(el: HTMLElement, right: (answer: A) => boolean, ctx: ToyContext, sky: string, floor: string, height: number, story: string, build: (s: Scene) => Play<A>): ChallengeView<A> {
  const st = createStage();
  const out = h('p', { class: 'flex-1 text-center font-display font-bold text-lg min-h-14', role: 'say' });
  out.setAttribute('aria-live', 'polite');
  let spoken = story;
  const say: Say = (short, long = short) => { if (st.alive()) { out.textContent = short; spoken = long || story; } }; // Challenge never speaks on its own
  const hear = button('🔊', () => { void ctx.speech.speak(spoken).catch(() => {}); }, 'bg-white border-2 border-slate-300 text-xl rounded-full', 'speak');
  hear.setAttribute('aria-label', 'Hear the story');
  const root = h('div', { class: COLUMN }, st.root, h('div', { class: 'flex items-center gap-2' }, out, hear));
  el.append(root);
  const pip = room(st, sky, floor, height);
  let busy = false, tries = 0, acting = Promise.resolve();
  const play = build({ st, ctx, say, pip, busy: () => busy });
  return {
    getAnswer: () => {
      if (!play.has()) return null as A; // every toy's answer type includes null
      const answer = play.answer(), correct = right(answer);
      if (!correct) tries++;
      busy = true;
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

/** A sorting game for the other pop-up toys: drag a picture, or tap it then tap the place. */
interface Card { id: string; name: string; say?: string; draw: (b: SVGElement) => void }
export function sorting(s: Scene, cards: Card[], bins: { id: string; label: string; icon: string }[], home: (i: number) => [number, number], w: number, ht: number, binY: number, right: Record<string, string>): Play {
  const { st, ctx, say, pip, busy } = s;
  const cx = [106, 294];
  const where: (number | null)[] = cards.map(() => null);
  let held: number | null = null;
  bins.forEach((bin, k) => {
    const o = pic(st, cx[k], binY, 180, 140, bin.label, 'bin', () => { if (held !== null && !busy()) put(held, k); }, b => {
      art(st, b, P('M-88 -52 L-68 -66 H-10 L2 -52 H88 V64 H-88Z', k ? '#fff1d8' : '#e5f6ea'));
      art(st, b, bin.icon, -56, -28, 0.55);
      word(st, b, 22, -24, bin.label, 17);
    });
    o.removeAttribute('aria-pressed');
  });
  /** Where on the page a finger is, when the browser can tell. */
  const spot = (ev: MouseEvent) => {
    const m = st.svg.getScreenCTM?.();
    return m && ev.clientX ? new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse()) : null;
  };
  const els = cards.map((card, i) => {
    let from: DOMPoint | null = null, dragged = false;
    const o: Art = pic(st, ...home(i), w, ht, card.name, 'card', () => {
      if (dragged) { dragged = false; return; } // the click that ends a drag
      if (busy()) return;
      if (card.say) say(card.say);
      if (where[i] !== null) return back(i);
      held = i;
      ctx.sfx.tick();
      paint();
    }, card.draw);
    o.style.touchAction = 'none';
    o.addEventListener('pointerdown', ev => { if (busy()) return; dragged = false; from = spot(ev); o.setPointerCapture?.(ev.pointerId); });
    o.addEventListener('pointermove', ev => {
      const p = from && spot(ev);
      if (!from || !p) return;
      if (Math.hypot(p.x - from.x, p.y - from.y) > 8) dragged = true;
      if (dragged) st.place(o, p.x, p.y, -3);
    });
    const release = (ev: PointerEvent) => {
      if (!from) return;
      from = null;
      if (!dragged) return;
      const p = spot(ev);
      if (p && p.y > binY - 80) put(i, p.x < 200 ? 0 : 1); else back(i);
    };
    o.addEventListener('pointerup', release);
    o.addEventListener('pointercancel', release);
    return o;
  });
  const paint = () => els.forEach((e, i) => press(e, i === held));
  const lay = () => cx.forEach((x, k) => where.flatMap((v, i) => (v === k ? [i] : [])).forEach((i, n, all) => {
    st.svg.append(els[i]);
    void st.go(els[i], x + (n - (all.length - 1) / 2) * (170 / Math.max(all.length, 2)), binY + 22, { s: 0.6, ms: 350 });
  }));
  function put(i: number, k: number) { where[i] = k; held = null; paint(); ctx.sfx.tick(); lay(); }
  function back(i: number) { where[i] = null; held = null; paint(); void st.go(els[i], ...home(i), { ms: 350 }); lay(); }
  return {
    has: () => where.every(v => v !== null),
    answer: () => Object.fromEntries(cards.map((c, i) => [c.id, bins[where[i]!].id])),
    async act(correct, tries) {
      if (correct) { els.forEach((e, i) => hop(st, e.b, i * 90)); st.win(200, 200, pip); return; }
      pip.mood('hmm');
      const wrong = cards.flatMap((c, i) => (where[i] !== null && bins[where[i]!].id !== right[c.id] ? [i] : []));
      wrong.forEach(i => shake(st, els[i].b));
      if (tries >= 2) return;
      await st.wait(1400);
      wrong.forEach(back);
      pip.mood('calm');
    },
    reset: () => els.forEach((_, i) => back(i)),
  };
}

/** Grade 3: watch both places, then tap the 2 pictures that answer the question. */
function twoPlaces(el: HTMLElement, q: Kind<'same' | 'differ'>, ctx: ToyContext): Answer {
  const lines = q.lines.map(text => {
    const [head, body] = text.split(': ');
    return { name: words(head), facts: body.split(/(?<=\.) /) };
  });
  const lit = q.kind === 'differ' ? q.place : undefined;
  return challenge(el, a => isRight(q, a), ctx, '#f7efd6', '#e3c79a', 390, q.lines.join(' '), s => {
    const { st, ctx: c, pip, busy, say } = s;
    places(st, lines.map(l => l.name), 72, lit);
    // Each place acts out its day, one picture after another.
    lines.forEach((place, p) => place.facts.forEach((fact, i) => {
      void st.wait(400 + (p * 3 + i) * 500).then(() => {
        if (!st.alive()) return;
        const step = 192 / place.facts.length;
        const a = art(st, st.svg, THING[fact][1], 8 + p * 192 + step * (i + 0.5), 172, 0.85);
        a.classList.add('mi-ghost');
        popUp(st, a.b);
        forever(st, a.b, [{ translate: '0 0' }, { translate: '0 -5px' }, { translate: '0 0' }], 1400 + i * 200);
      });
    }));
    say(lines.map(l => l.name).join(' and '));
    const got: number[] = [];
    const home = (i: number): [number, number] => [50 + i * 100, 284];
    const els: Art[] = q.options.map((fact, i) => pic(st, ...home(i), 92, 100, fact, 'choice', () => {
      if (busy()) return;
      const n = got.indexOf(i);
      if (n >= 0) got.splice(n, 1);
      else { got.push(i); if (got.length > 2) got.shift(); }
      c.sfx.tick();
      say(fact);
      els.forEach((e, j) => press(e, got.includes(j)));
    }, b => {
      art(st, b, `<rect x="-45" y="-46" width="90" height="94" rx="12" fill="#fffdf7" ${L}/>`);
      art(st, b, THING[fact][1], 0, -10, 1.05);
      word(st, b, 0, 38, THING[fact][0], 13);
    }));
    const clear = () => { got.length = 0; els.forEach((e, i) => { press(e, false); void st.go(e, ...home(i), { ms: 350 }); }); };
    return {
      has: () => got.length === 2,
      answer: () => got.map(i => q.options[i]),
      async act(correct, tries) {
        if (correct) {
          const target = lit === undefined ? 200 : 104 + lit * 192;
          got.forEach((i, n) => { st.svg.append(els[i]); void st.go(els[i], target + (n ? 38 : -38), 214, { s: 0.55, ms: 700, delay: n * 200 }); });
          await st.wait(900);
          if (st.alive()) st.win(200, 150, pip);
          return;
        }
        pip.mood('hmm');
        got.forEach(i => shake(st, els[i].b));
        if (tries >= 2) return;
        await st.wait(1500);
        clear();
        pip.mood('calm');
      },
      reset: clear,
    };
  });
}

export function sceneChallenge(el: HTMLElement, q: ViewQuestion, ctx: ToyContext): Answer {
  return twoPlaces(el, q as Kind<'same' | 'differ'>, ctx);
}
