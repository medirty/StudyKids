// Whose View? as pop-up book scenes (approved mockup phase2-whoseview-popup.html). Explore uses the pack's
// explore set, Challenge the question. Words live in the pack; drawings live in art.ts.
// The exported paper helpers are shared with the other GP pop-up toys.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { ExploreAll, Explore1, Explore2, Explore3, ViewAnswer, ViewQuestion } from '../../../packs/gp/whoseView';
import { button, h } from '../../../ui/dom';
import { L } from '../../math/measureIt/art';
import { tap } from '../../math/measureIt/rest';
import { createStage, type Piece, type Stage2D } from '../../math/measureIt/stage';
import type { Hoho } from '../../math/mirrorMove/page';
import {
  at, BELL, BIKE, BOAT, BROC, C, CHAIR, CLOUD, CRY, DOOR, DROP, FAIR, FAIR_THING, FIG, HEART, HUTS, INK, JAG, KITE,
  LEAFY, LENS, line, P, PLACE, POOL, POT, PUDDLE, RING, SAID, SPIDER, SPROUT, STILT_HOME, STORY, SUN,
  SWING, TAPW, THING, THOUGHT, WHO,
} from './art';

const COLUMN = 'flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto';
export type Say = (text: string, long?: string) => void;
type Answer = ChallengeView<ViewAnswer>;
type Kind<K> = ViewQuestion & { kind: K };
export type Art = Piece & { b: SVGElement };

/** "🧑‍🌾 A farmer" → "A farmer". */
const words = (text: string) => text.slice(text.indexOf(' ') + 1);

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
/** Drops that keep falling. */
function rain(st: Stage2D, x: number, y: number, w: number, fall: number, n = 7) {
  for (let i = 0; i < n; i++) {
    const d = art(st, st.svg, DROP, x - w / 2 + i * w / (n - 1), y, 0.55);
    d.classList.add('mi-ghost');
    forever(st, d.b, [{ translate: '0 0', opacity: 1 }, { translate: `0 ${fall * 1.8}px`, opacity: 0 }], 900, { delay: i * 137 % 900, easing: 'ease-in' });
  }
}

// ---------- Explore ----------
export interface Page { st: Stage2D; ctx: ToyContext; say: Say; pip: Hoho; later: (ms: number, fn: () => void) => void }
/** Cheers once everything was tried, otherwise just tells the line. */
export function finisher({ st, ctx, say, pip }: Page, x: number, y: number) {
  let finished = false;
  return (short: string, long: string, complete: boolean) => {
    if (complete && !finished) { finished = true; st.win(x, y, pip); ctx.sfx.success(); ctx.celebrate(); }
    say(short, long);
  };
}

// grade 1: one event, three views
const fallingKite = (st: Stage2D, c: Element) => {
  const k = art(st, c, KITE, 0, -4, 0.9);
  st.play(k.b, [{ translate: '0 -26px', rotate: '0deg' }, { translate: '6px 22px', rotate: '70deg' }], { duration: 1400, fill: 'forwards', easing: 'ease-in' });
  art(st, c, CLOUD, -28, -30, 0.4);
};
const growing = (st: Stage2D, c: Element) => {
  st.play(art(st, c, SPROUT, 0, 10, 1.4).b, [{ scale: '.2' }, { scale: '1' }], { duration: 1300, fill: 'backwards' });
  forever(st, art(st, c, DROP, 0, -28, 0.7).b, [{ translate: '0 -6px', opacity: 1 }, { translate: '0 30px', opacity: 0 }], 900);
};
const splash = (st: Stage2D, c: Element) => {
  art(st, c, PUDDLE, 0, 24);
  forever(st, art(st, c, FIG.frog('happy'), 0, 22, 0.7).b, [{ translate: '0 0' }, { translate: '0 -52px' }, { translate: '0 0' }], 1000);
  [-30, 30].forEach((x, i) => forever(st, art(st, c, DROP, x, 12, 0.6).b, [{ translate: '0 0', opacity: 1 }, { translate: `${x / 2}px -28px`, opacity: 0 }], 1000, { delay: i * 200 }));
};
const tooLoud = (st: Stage2D, c: Element) => forever(st, art(st, c, JAG, -4, 0, 1.1).b, [{ scale: '.8' }, { scale: '1.15' }], 260, { direction: 'alternate' });
const classTime = (st: Stage2D, c: Element) => {
  art(st, c, DOOR, 22, 4, 1.1);
  forever(st, art(st, c, FIG.boy('happy'), -30, 28, 0.55).b, [{ translate: '0 0' }, { translate: '80px 0' }], 1600);
};
const woken = (st: Stage2D, c: Element) => forever(st, art(st, c, CRY, 0, 2, 1.3).b, [{ rotate: '-9deg' }, { rotate: '9deg' }], 300, { direction: 'alternate' });
type Seen = [mood: string, story: (st: Stage2D, c: Element) => void];
const SEEN: Record<string, Seen> = {
  farmer: ['happy', growing], kid: ['sad', fallingKite], frog: ['happy', splash],
  dog: ['sad', tooLoud], teacher: ['happy', classTime], baby: ['sad', woken],
};
const OPENING: Record<string, (p: Page) => void> = {
  rain({ st }) {
    forever(st, art(st, st.svg, CLOUD, 200, 44, 1.7).b, [{ translate: '-8px 0' }, { translate: '8px 0' }], 2200, { direction: 'alternate' });
    rain(st, 200, 72, 110, 50);
  },
  bell({ st }) {
    forever(st, art(st, st.svg, BELL, 200, 56, 1.4).b, [{ rotate: '-22deg' }, { rotate: '22deg' }], 420, { direction: 'alternate' });
    [-1, 1].forEach(d => {
      const w = art(st, st.svg, line('M0 -18 Q14 0 0 18 M12 -28 Q34 0 12 28', '#e8a013', 4), 200 + d * 56, 56);
      if (d < 0) st.place(w, 144, 56, 180);
      forever(st, w.b, [{ opacity: 0 }, { opacity: 1 }], 420, { direction: 'alternate' });
    });
  },
};

function views(page: Page, set: Explore1['views'][number]) {
  const { st, ctx, say } = page;
  const tell = finisher(page, 200, 110);
  OPENING[set.id](page);
  const seen = new Set<number>();
  set.who.forEach((who, i) => {
    const x = 78 + i * 122, key = who.id as keyof typeof FIG, [mood, story] = SEEN[who.id];
    let fig: Art, done = false;
    pic(st, x, 268, 100, 110, who.name, 'line', () => {
      ctx.sfx.tick();
      if (done) { hop(st, fig.b); return say(who.short, who.long); }
      done = true;
      fig.b.innerHTML = FIG[key](mood);
      popUp(st, fig.b);
      if (mood === 'sad') shake(st, fig.b); else hop(st, fig.b);
      bubble(st, x, 142, 112, 96, c => story(st, c));
      seen.add(i);
      const all = seen.size === set.who.length;
      tell(all ? set.same : who.short, all ? `${who.long} ${set.same}` : who.long, all);
    }, b => { fig = art(st, b, FIG[key]('calm'), 0, 30, 0.95); word(st, b, 0, 48, who.name, 13); });
  });
  say(set.short, set.long);
}

const WEDGE = (share: number, fill: string) => (share >= 1 ? C(0, 0, 30, fill)
  : P(`M0 0 L30 0 A30 30 0 ${share > 0.5 ? 1 : 0} 1 ${30 * Math.cos(share * 6.283)} ${30 * Math.sin(share * 6.283)}Z`, fill));
const CUTS: [number[], string[]][] = [[[1 / 3, 1 / 3, 1 / 3], ['happy', 'happy', 'happy']], [[0.8, 0.1, 0.1], ['happy', 'sad', 'sad']], [[1, 0, 0], ['happy', 'sad', 'sad']]];

function cake(page: Page, set: Explore1['cake']) {
  const { st, ctx, say, later } = page;
  const tell = finisher(page, 200, 90);
  const seen = new Set<number>(), names = ['girl', 'boy', 'washer'] as const;
  const kids = names.map((k, i) => {
    const x = 92 + i * 108, o = art(st, st.svg, FIG[k]('calm'), x, 128, 0.95);
    art(st, st.svg, `<ellipse rx="34" ry="9" fill="#fffdf7" ${L}/>`, x, 142);
    return o;
  });
  const slices = st.g(0, 0);
  let turn = 0;
  const all = set.ways.map((way, i) => pic(st, 92 + i * 108, 272, 92, 92, way.name, 'line', () => {
    const mine = ++turn, [cut, moods] = CUTS[i];
    ctx.sfx.tick();
    only(all, i);
    slices.replaceChildren();
    kids.forEach((k, j) => { k.b.innerHTML = FIG[names[j]]('calm'); });
    cut.forEach((share, j) => {
      if (share) void st.go(art(st, slices, WEDGE(share, '#f6b45e'), 92 + i * 108, 272), 92 + j * 108, 142, { s: 0.8, ms: 650, delay: j * 220 });
    });
    later(1100, () => {
      if (mine !== turn) return;
      kids.forEach((k, j) => { k.b.innerHTML = FIG[names[j]](moods[j]); if (moods[j] === 'sad') shake(st, k.b); else hop(st, k.b); });
      seen.add(i);
      const every = seen.size === set.ways.length;
      tell(way.short, every ? `${way.long} ${set.done}` : way.long, every);
    });
  }, b => {
    art(st, b, `<circle r="42" fill="#fffdf7" ${L}/>`);
    let start = 0;
    CUTS[i][0].forEach((share, j) => {
      if (!share) return;
      art(st, b, WEDGE(share, ['#f9c27a', '#ffb3c1', '#c9ecf7'][j])).b.setAttribute('transform', `rotate(${start * 360})`);
      start += share;
    });
  }));
  say(set.short, set.long);
}

// grade 2
const PROOF: Record<string, { draw: (st: Stage2D, c: Element) => void; show: (p: Page, c: Element) => void }> = {
  spider: {
    draw: (st, c) => { popUp(st, art(st, c, SPIDER, 0, 0, 1.7).b); },
    show: ({ st, ctx, later }, c) => {
      [[-62, -30], [-68, -6], [-66, 20], [-54, 46], [62, -30], [68, -6], [66, 20], [54, 46]].forEach(([x, y], i) => later(i * 260, () => {
        const n = st.g(x, y, c);
        art(st, n, C(0, 0, 12, '#ffcf3f'));
        word(st, n, 0, 5, i + 1, 15);
        ctx.sfx.tick();
      }));
    },
  },
  broccoli: {
    draw: (st, c) => { popUp(st, art(st, c, BROC, 0, 6, 1.6).b); },
    show: ({ st }, c) => {
      ([['girl', 'happy', -110, HEART], ['boy', 'sad', 110, JAG]] as const).forEach(([k, mood, x, icon], n) => {
        st.play(art(st, c, FIG[k](mood), x, 62, 0.95).b, [{ translate: `${x / 2}px 0` }, { translate: '0 0' }], { duration: 500 });
        bubble(st, x, -44, 62, 48, b => { art(st, b, icon, -3, 0, 0.8); }, 500 + n * 500, c);
      });
    },
  },
  plant: {
    draw: (st, c) => { popUp(st, art(st, c, POT + LEAFY(true), 0, 30, 1.2).b); },
    show: ({ st }, c) => {
      c.replaceChildren();
      art(st, c, SUN, -124, -34);
      const a = art(st, c, LEAFY(true), -70, 36, 1.2);
      art(st, c, POT, -70, 36, 1.2);
      st.play(a.b, [{ scale: '.2' }, { scale: '1' }], { duration: 1400, fill: 'backwards' });
      art(st, c, P('M-46 -52 H46 V40 H-46Z', '#6b5648'), 74, 14);
      const d = art(st, c, LEAFY(false), 74, 36, 1.2);
      art(st, c, POT, 74, 36, 1.2);
      st.play(d.b, [{ rotate: '-40deg' }, { rotate: '0deg' }], { duration: 1400, fill: 'backwards' });
    },
  },
};

function judge(page: Page, set: Explore2['judge']) {
  const { st, ctx, say, pip } = page;
  const tag = st.g(200, 40), scene = st.g(200, 142);
  let n = 0, busy = false;
  const show = () => {
    const j = set.items[n];
    tag.replaceChildren();
    art(st, tag, P('M-70 -20 H70 V20 H-70Z', '#fffdf7'));
    word(st, tag, 0, 7, j.tag, 20);
    scene.replaceChildren();
    PROOF[j.id].draw(st, scene);
    els.forEach(e => press(e, false));
    say(j.tag, `${j.long} ${set.ask}`);
  };
  const els: Art[] = set.answers.map((name, i) => pic(st, i ? 284 : 120, 296, 120, 96, name, 'judge', () => { void answer(i); }, b => {
    art(st, b, i ? THOUGHT : LENS, 0, -12);
    word(st, b, 0, 44, name, 17);
  }));
  async function answer(i: number) {
    if (busy) return;
    const j = set.items[n], el = els[i];
    ctx.sfx.tick();
    press(el, true);
    busy = true;
    if ((i === 0) !== j.fact) {
      pip.mood('hmm');
      say(set.other, set.otherLong);
      shake(st, el.b);
      await st.wait(900);
      if (!st.alive()) return;
      press(el, false);
      busy = false;
      return;
    }
    pip.mood('calm');
    PROOF[j.id].show(page, scene);
    await st.wait(2400);
    if (!st.alive()) return;
    st.win(200, 120, pip);
    ctx.sfx.success();
    say(`${set.answers[i]}!`, j.why);
    if (n === set.items.length - 1) { ctx.celebrate(); return; }
    await st.wait(2600);
    if (!st.alive()) return;
    n++;
    pip.mood('calm');
    busy = false;
    show();
  }
  show();
}

function meeting(page: Page, set: Explore2['meeting']) {
  const { st, ctx, say, later } = page;
  const tell = finisher(page, 322, 190);
  const names = ['mayor', 'builder'] as const;
  const who = names.map((k, i) => {
    const x = i ? 170 : 70, f = art(st, st.svg, FIG[k]('happy'), x, 230, 1.15);
    bubble(st, x, 96, 80, 70, c => { art(st, c, POOL); }, 400 + i * 900);
    later(400 + i * 900, () => hop(st, f.b));
    return f;
  });
  art(st, st.svg, P('M-118 0 H118 L108 16 H-108Z M-90 16 V44 M90 16 V44', '#c98b52'), 150, 224);
  const seat = st.g(322, 240);
  const waves = art(st, st.svg, line('M-16 0 q8 -9 16 0 t16 0', '#4fb3ea', 4), 322, 148);
  forever(st, waves.b, [{ opacity: 0.15, translate: '0 6px' }, { opacity: 1, translate: '0 -4px' }], 900, { direction: 'alternate' });
  let found = false;
  const chair = pic(st, 0, -30, 90, 96, set.chair, 'who', () => {
    if (found) return;
    found = true;
    ctx.sfx.tick();
    seat.replaceChildren();
    waves.remove();
    const c = art(st, seat, FIG.kid('happy'), 0, 0, 1.1);
    art(st, seat, RING, 0, -14, 1.1);
    st.play(c.b, [{ translate: '70px -30px' }, { translate: '0 0' }], { duration: 600 });
    bubble(st, 316, 96, 104, 80, b => {
      art(st, b, P('M-40 8 H40 V22 H-40Z', '#8fd0ee'));
      const k = art(st, b, FIG.girl('happy'), 0, 16, 0.5);
      art(st, b, RING, 0, 8, 0.6);
      forever(st, k.b, [{ translate: '-10px 0' }, { translate: '10px 0' }], 800, { direction: 'alternate' });
    }, 500);
    later(900, () => who.forEach((f, i) => { f.b.innerHTML = FIG[names[i]]('calm'); hop(st, f.b); }));
    tell(set.short, set.long, true);
  }, b => { art(st, b, CHAIR); word(st, b, 4, -6, '?', 34); }, seat);
  chair.removeAttribute('aria-pressed');
  say(set.ask, set.askLong);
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
  const one = set[1], two = set[2];
  const topics: Topic[] = ctx.stage === 1
    ? [...one.views.map((v, i): Topic => [v.tab, i ? '#f7efd6' : '#c9d9e8', '#cfe3a4', 350, p => views(p, v)]), [one.cake.tab, '#f7e4f0', '#e3c79a', 350, p => cake(p, one.cake)]]
    : ctx.stage === 2
      ? [[two.judge.tab, '#f7efd6', '#e3c79a', 380, p => judge(p, two.judge)], [two.meeting.tab, '#c9ecf7', '#cfe3a4', 350, p => meeting(p, two.meeting)]]
      : [[set[3].tab, '#c9ecf7', '#cfe3a4', 380, p => compare(p, set[3])]];
  return scenePages(el, ctx, topics);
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
    build({ st: page, ctx, say, pip, later });
    const again = pic(page, 56, 22, 100, 34, 'Start again', 'start-again', () => { ctx.sfx.tick(); show(topic); }, b => {
      art(page, b, `<rect x="-48" y="-15" width="96" height="30" rx="12" fill="#fffdf7" ${L}/>`);
      word(page, b, 0, 5, '↻ Start again', 13);
    });
    again.removeAttribute('aria-pressed');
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

/** One picture to tap. `after` acts out what that choice would mean. */
interface Choice { value: string; name: string; draw: (b: SVGElement) => void; after: (b: SVGElement) => void; calm: () => void }
function chooseOne(s: Scene, choices: Choice[], right: string, y: number): Play {
  const { st, ctx, pip, busy } = s;
  let got: number | null = null;
  const els: Art[] = choices.map((c, i) => pic(st, 82 + i * 118, y, 108, 124, c.name, 'choice', () => {
    if (busy()) return;
    got = i;
    ctx.sfx.tick();
    only(els, i);
  }, c.draw));
  const clear = () => { if (got !== null) { press(els[got], false); choices[got].calm(); } got = null; };
  return {
    has: () => got !== null,
    answer: () => choices[got!].value,
    async act(correct, tries) {
      const c = choices[got!];
      c.after(els[got!].b);
      if (correct) { hop(st, els[got!].b); st.win(200, 150, pip); return; }
      shake(st, els[got!].b);
      pip.mood('hmm');
      if (tries >= 2) return;
      await st.wait(1800);
      clear();
      pip.mood('calm');
    },
    reset: clear,
  };
}

// Grade 1 cannot read a long story yet: it is heard, and only written out when there is no voice.
const listen = (ctx: ToyContext, story: string) => (ctx.speech.available ? 'Tap 🔊 to listen.' : story);

/** Grade 1: who would say this? */
function whoSaid(el: HTMLElement, q: Kind<'view'>, ctx: ToyContext): Answer {
  const quote = q.lines[0];
  return challenge(el, a => isRight(q, a), ctx, '#c9ecf7', '#cfe3a4', 360, quote, s => {
    const { st, say } = s;
    const shade = art(st, st.svg, P('M-19 -6 Q-19 -34 0 -34 Q19 -34 19 -6Z', '#8b8178') + C(0, -50, 19, '#8b8178') + '<text y="-42" font-size="24" fill="#fffdf7">?</text>', 110, 196, 1.15);
    popUp(st, shade.b);
    bubble(st, 252, 82, 176, 100, b => {
      (SAID[q.topic] ?? [DROP, HEART]).forEach((icon, i) => forever(st, art(st, b, icon, i ? 40 : -40, 0, 1.2).b, [{ translate: '0 -4px' }, { translate: '0 5px' }], 800 + i * 300, { direction: 'alternate' }));
    }, 400);
    say(listen(ctx, quote), quote);
    return chooseOne(s, q.options.map(o => {
      const [name, fig] = WHO[words(o)];
      let body: Art;
      return {
        value: o, name: words(o),
        draw: b => { body = art(st, b, fig('calm'), 0, 36); word(st, b, 0, 56, name, 13); },
        after: () => { const happy = o === q.target; body.b.innerHTML = fig(happy ? 'happy' : 'sad'); if (happy) { shade.b.innerHTML = fig('happy'); popUp(st, shade.b); } },
        calm: () => { body.b.innerHTML = fig('calm'); },
      };
    }), q.target, 280);
  });
}

/** Grade 1: what is fair? */
function whatFair(el: HTMLElement, q: Kind<'fair'>, ctx: ToyContext): Answer {
  const story = q.lines[0];
  return challenge(el, a => isRight(q, a), ctx, '#dff3d8', '#cfe3a4', 360, story, s => {
    const { st, say } = s;
    const thing = art(st, st.svg, FAIR_THING[q.emoji] ?? SWING, 200, 90, 1.5);
    popUp(st, thing.b);
    forever(st, thing.b, [{ rotate: '-4deg' }, { rotate: '4deg' }], 1200, { direction: 'alternate' });
    ([['girl', 74], ['boy', 326]] as const).forEach(([k, x], i) => {
      st.play(art(st, st.svg, FIG[k]('calm'), x, 144).b, [{ translate: `${i ? 70 : -70}px 0` }, { translate: '0 0' }], { duration: 900, fill: 'backwards' });
    });
    say(listen(ctx, story), story);
    return chooseOne(s, q.options.map(o => {
      const plan = FAIR[o];
      let figs: Art[] = [];
      const draw = (mood: (after: string) => string) => figs.forEach((f, i) => { const [who, , , after] = plan.people[i]; f.b.innerHTML = FIG[who](mood(after)); });
      return {
        value: o, name: o,
        draw: b => {
          art(st, b, `<rect x="-54" y="-58" width="108" height="118" rx="14" fill="#fffdf7" ${L}/>`);
          (plan.things ?? []).forEach(([m, x, y, k, slide], i) => forever(st, art(st, b, m, x, y, k).b,
            slide ? [{ translate: `${-slide}px 0` }, { translate: `${slide}px 0` }] : [{ translate: '0 -2px' }, { translate: '0 3px' }], 900 + i * 150, { direction: 'alternate' }));
          figs = plan.people.map(([who, x, y]) => art(st, b, FIG[who]('calm'), x, y, 0.52));
        },
        after: () => draw(after => after),
        calm: () => draw(() => 'calm'),
      };
    }), q.target, 264);
  });
}

/** Grade 2: drag a picture, or tap it then tap the place. */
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

/** Grade 2: fact or opinion? */
function factSort(el: HTMLElement, q: Kind<'factOpinion'>, ctx: ToyContext): Answer {
  const story = q.items.map(i => i.label).join(' ');
  return challenge(el, a => isRight(q, a), ctx, '#f7efd6', '#e3c79a', 420, story, s => sorting(s,
    q.items.map(item => {
      const [short, markup] = THING[item.label];
      return {
        id: item.id, name: item.label, say: item.label,
        draw: b => {
          art(s.st, b, `<rect x="-75" y="-46" width="150" height="92" rx="12" fill="#fffdf7" ${L}/>`);
          art(s.st, b, markup, 0, -8, 0.85);
          word(s.st, b, 0, 38, short, 15);
        },
      };
    }),
    q.bins.map(b => ({ id: b.id, label: b.label, icon: b.id === 'fact' ? LENS : THOUGHT })),
    i => [102 + (i % 2) * 196, 66 + (i > 1 ? 104 : 0)], 150, 92, 312, q.correct));
}

/** Grade 2: who spoke, and who was not asked? */
function whoMissing(el: HTMLElement, q: Kind<'missing'>, ctx: ToyContext): Answer {
  const story = q.lines.join(' ');
  return challenge(el, a => isRight(q, a), ctx, '#c9ecf7', '#cfe3a4', 420, story, s => {
    const { st, say } = s;
    const thing = art(st, st.svg, STORY[q.emoji] ?? DOOR, 330, 96, 1.5);
    popUp(st, thing.b);
    // The speakers are the ones quoted in the story lines.
    q.lines.slice(1).forEach((text, i) => {
      const [who, quote] = text.split(': '), x = 62 + i * 140, f = art(st, st.svg, WHO[who][1]('calm'), x, 142, 0.85);
      bubble(st, x, 42, 64, 50, c => { art(st, c, STORY[q.emoji] ?? DOOR, 0, 0, 0.7); }, 500 + i * 1100);
      void st.wait(500 + i * 1100).then(() => { if (st.alive()) { f.b.innerHTML = WHO[who][1]('happy'); hop(st, f.b); } });
      f.setAttribute('aria-label', `${who} says ${quote}`);
    });
    say(q.lines[0]);
    return sorting(s,
      q.items.map(item => {
        const [name, fig] = WHO[item.label];
        return { id: item.id, name: item.label, say: item.label, draw: b => { art(st, b, fig('calm'), 0, 24, 0.75); word(st, b, 0, 40, name, 12); } };
      }),
      q.bins.map(b => ({ id: b.id, label: b.label, icon: b.id === 'spoke' ? P('M-22 -18 H22 V10 H4 L-6 22 L-6 10 H-22Z', '#fffdf7') : '<text y="14" font-size="46" fill="#3a2a24">?</text>' })),
      i => [50 + i * 100, 208], 92, 96, 330, q.correct);
  });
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
  if (q.kind === 'view') return whoSaid(el, q as Kind<'view'>, ctx);
  if (q.kind === 'fair') return whatFair(el, q as Kind<'fair'>, ctx);
  if (q.kind === 'factOpinion') return factSort(el, q as Kind<'factOpinion'>, ctx);
  if (q.kind === 'missing') return whoMissing(el, q as Kind<'missing'>, ctx);
  return twoPlaces(el, q as Kind<'same' | 'differ'>, ctx);
}
