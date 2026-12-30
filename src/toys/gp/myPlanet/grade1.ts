// Grade 1 in mode main: the same pop-up pictures, laid out to the shape of the screen. Every drawing is
// made again from what the child did, so turning the device keeps it.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { Explore1, myPlanetPack, PlanetAnswer, PlanetQuestion } from '../../../packs/gp/myPlanet';
import { packOf } from '../../../core/contentPack';
import { button, h } from '../../../ui/dom';
import { fitted } from '../../math/measureIt/grade1';
import { createStage, type Stage2D } from '../../math/measureIt/stage';
import { guide } from '../../math/patterns/grade1';
import { card } from '../questionQuest/art';
import { tile } from '../sourceSleuth/scenes';
import { art, hop, pic, popUp, press, shake, word, type Art } from '../whoseView/scenes';
import {
  at, BALL, BIKE, BULB, C, CROWN, FACE, FIG, HEART, NO, P, RABBIT, SCENES, SORT_ART, TURTLE, YES, block,
} from './art';

type Page = Parameters<Parameters<typeof fitted>[1]>[0];
type Say = (short: string, long?: string) => void;

export const speak = (ctx: ToyContext, text: string) => { if (ctx.autoRead) void ctx.speech.speak(text).catch(() => {}); };

/** A box of the drawing (in its own units) that must be on screen, and where the floor runs through it. */
interface Frame { x: number; y: number; w: number; h: number; floor: number }

/** Sky and floor fill the screen; the frame sits on them as large as it fits, a little above the middle. */
export function room(st: Stage2D, p: Page, sky: string, ground: string, f: Frame) {
  const { W, H, tall } = p;
  const y0 = tall ? 40 : 30, y1 = tall ? H - 62 : H - 6;
  const fit = (side: number) => {
    const s = Math.min((W - 2 * side) / f.w, (y1 - y0) / f.h);
    return { s, tx: (W - f.w * s) / 2, ty: y0 + (y1 - y0 - f.h * s) * 0.4 };
  };
  let { s, tx, ty } = fit(tall ? 6 : 14);
  // A wide picture that reaches down to Hoho leaves the same room on both sides.
  if (!tall && ty + f.h * s > H - 92) ({ s, tx, ty } = fit(104));
  const top = ty + (f.floor - f.y) * s;
  st.el('rect', { ...p.all, fill: sky });
  // As far as the sky: the background spills past the picture on wide screens.
  st.el('path', { d: `M-900 ${top} H-10 Q${W / 4} ${top - 12} ${W / 2} ${top} T${W + 10} ${top - 4} H${W + 900} V${H + 900} H-900Z`, fill: ground });
  st.el('rect', { ...p.all, fill: '#fffaf0', opacity: 0.45 });
  return st.el('g', { transform: `translate(${tx - f.x * s} ${ty - f.y * s}) scale(${s})` });
}

export const paper = (st: Stage2D, parent: Element, markup: string, x: number, y: number, k = 1, delay = 0) => {
  const a = art(st, parent, markup, x, y, k);
  popUp(st, a.b, delay);
  return a;
};
const rock = (st: Stage2D, e: Art, d: number, ms: number) =>
  st.loop(e.b, [{ rotate: `${-d}deg` }, { rotate: `${d}deg` }], ms);
/** A picture button that is not a choice: it does something and never stays chosen. */
export const action = (o: Art) => { o.removeAttribute('aria-pressed'); return o; };

// ---------- Explore ----------
interface Play { st: Stage2D; p: Page; say: Say; ctx: ToyContext; later: (ms: number, fn: () => void) => void }
type Pip = ReturnType<typeof guide>;
export interface Topic { tab: string; hello: string; intro?: string; draw: (play: Play) => Pip }

// Explore 1: pick what Kai does; a light bulb and a heart grow in Kai's book.
const CAKE_ART = P('M-18 4 H18 V22 H-18Z', '#f6e3bd') + P('M-20 4 Q-20 -16 0 -16 Q20 -16 20 4Z', '#ffb3c1') + C(0, -19, 5, '#e8413a');
const DRAW = { bike: BIKE, bake: CAKE_ART, lost: BALL };

function myDay(set: Explore1['day']): Topic {
  const done = new Set<number>();
  let chosen: number | null = null, run = 0, finished = false;
  return {
    tab: set.tab, hello: set.intro.short, intro: set.intro.long,
    draw({ st, p, say, ctx, later }) {
      // Upright: the book and Kai above a row of pictures. Wide: the pictures stand beside them.
      const layer = room(st, p, '#c9ecf7', '#cfe3a4', p.tall
        ? { x: 30, y: 36, w: 340, h: 444, floor: 312 }
        : { x: 30, y: 36, w: 420, h: 354, floor: 312 });
      const mid = p.tall ? 200 : 170, kid = p.tall ? 146 : 100, side = p.tall ? 266 : 232;
      const stage = st.g(0, 0, layer), book = st.g(0, 0, layer);
      art(st, book, card(184, 94, '#fffdf7', 20), mid, 88);
      word(st, book, mid - 42, 126, set.learned, 14);
      word(st, book, mid + 44, 126, set.felt, 14);
      const slot = st.g(0, 0, book);
      set.acts.forEach((act, i) => action(tile(st, p.tall ? 88 + i * 112 : 392, p.tall ? 420 : 94 + i * 116, 104, 112,
        [act.name, DRAW[act.id]], act.name, 'act', () => play(i), '#fffdf7', 1, layer)));
      const pip = guide(st, p);
      function scene(i: number) {
        const me = paper(st, stage, FIG.boy(set.acts[i].mood), kid, 318, 2.3);
        rock(st, paper(st, stage, DRAW[set.acts[i].id], side, 262, 1.7, 150), 8, 500);
        return me;
      }
      const bulb = () => paper(st, slot, BULB, mid - 42, 82, 1.3);
      const face = (i: number) => paper(st, slot, FACE(set.acts[i].mood), mid + 44, 82, 1.05);
      function play(i: number) {
        const act = set.acts[i], mine = ++run;
        chosen = i;
        stage.replaceChildren();
        slot.replaceChildren();
        const me = scene(i);
        if (act.mood === 'happy') hop(st, me.b); else shake(st, me.b);
        later(700, () => { if (mine === run) { bulb(); ctx.sfx.tick(); } });
        later(1300, () => { if (mine === run) face(i); });
        done.add(i);
        pip.mood(act.mood === 'happy' ? 'happy' : 'hmm');
        say(act.short, act.long);
        if (done.size === set.acts.length) later(4200, () => {
          if (mine !== run) return;
          if (!finished) { finished = true; st.win(p.W / 2, p.H * 0.3, pip); ctx.sfx.success(); ctx.celebrate(); }
          say(set.done.short, set.done.long);
        });
      }
      if (chosen === null) paper(st, stage, FIG.boy('calm'), p.tall ? 200 : mid, 318, 2.3);
      else { scene(chosen); bulb(); face(chosen); }
      return pip;
    },
  };
}

// Explore 2: build the tower fast or slowly.
const COLOURS = ['#e8413a', '#4fb3ea', '#ffcf3f', '#62c24c', '#8b6fd0'];
const FALL = [-70, 60, -20, 90, 30], TILT = [-60, 45, 15, 80, -30];
const fallen = (i: number): [number, number] => [250 + FALL[i], 300 - (i === 2 ? 26 : 0)];

function tower(set: Explore1['tower']): Topic {
  let way: boolean | null = null, run = 0; // true: slow
  return {
    tab: set.tab, hello: set.intro.short, intro: set.intro.long,
    draw({ st, p, say, ctx, later }) {
      const layer = room(st, p, '#fff1d8', '#e3c79a', p.tall
        ? { x: 34, y: 56, w: 336, h: 420, floor: 306 }
        : { x: 34, y: 56, w: 492, h: 270, floor: 306 });
      const view = st.g(0, 0, layer);
      set.ways.forEach((w, i) => action(tile(st, p.tall ? (i ? 292 : 132) : 452, p.tall ? 420 : 130 + i * 118, 140, 104,
        [w.name, w.id === 'fast' ? RABBIT : TURTLE], w.name, 'way', () => build(w.id === 'slow'), '#fffdf7', 0.9, layer)));
      const pip = guide(st, p);
      function build(slow: boolean) {
        const mine = ++run, told = set.ways[slow ? 1 : 0], blocks: Art[] = [];
        way = slow;
        view.replaceChildren();
        const kid = paper(st, view, FIG.girl(slow ? 'calm' : 'happy'), 82, 306, 1.9);
        COLOURS.forEach((c, i) => later(i * (slow ? 420 : 120), () => {
          if (mine !== run) return;
          blocks[i] = paper(st, view, block(c), 250 + (slow ? 0 : i % 2 ? 14 : -14), 296 - i * 37, 1.3);
          ctx.sfx.tick();
        }));
        later(slow ? 2400 : 900, () => {
          if (mine !== run) return;
          if (slow) {
            paper(st, view, CROWN, 250, 88, 1.6);
            hop(st, kid.b);
            pip.mood('happy');
          } else {
            blocks.forEach((b, i) => void st.go(b, ...fallen(i), { r: TILT[i], s: 1.3, ms: 600, ease: 'ease-in', delay: (4 - i) * 60 }));
            pip.mood('hmm');
          }
          say(told.short, told.long);
        });
      }
      // What the child built last, or the loose blocks.
      paper(st, view, FIG.girl(way === false ? 'happy' : 'calm'), 82, 306, 1.9);
      if (way === null) COLOURS.forEach((c, i) => paper(st, view, block(c), 208 + (i % 3) * 52, 296 - (i > 2 ? 37 : 0), 1.1, i * 80));
      else if (way) {
        COLOURS.forEach((c, i) => paper(st, view, block(c), 250, 296 - i * 37, 1.3));
        paper(st, view, CROWN, 250, 88, 1.6);
      } else COLOURS.forEach((c, i) => st.place(paper(st, view, block(c), 0, 0), ...fallen(i), TILT[i], 1.3));
      return pip;
    },
  };
}

export function grade1Explore(el: HTMLElement, ctx: ToyContext): View {
  const set = packOf<typeof myPlanetPack>(ctx).explore[1];
  return planetPages(el, ctx, [set.day.tab, set.tower.tab], [() => myDay(set.day), () => tower(set.tower)]);
}

/** Two tabs, one full-screen picture each. A topic with an `intro` has it read out when it opens. */
export function planetPages(el: HTMLElement, ctx: ToyContext, names: string[], topics: (() => Topic)[]): View {
  const out = h('p', { class: 'text-center font-display font-bold text-lg', role: 'scene-say' });
  out.setAttribute('aria-live', 'polite');
  const holder = h('div', { class: 'mi-page' });
  let topic = 0;
  let st: Stage2D | undefined;
  const tabs = names.map((name, i) => button(name, () => { topic = i; ctx.sfx.tick(); show(); },
    'bg-white border-2 border-slate-300 text-slate-700 text-lg min-h-14 !px-2', 'scene-topic'));
  function show() {
    st?.destroy();
    const page = st = createStage();
    holder.replaceChildren(page.root);
    tabs.forEach((b, i) => press(b, i === topic));
    const t = topics[topic](); // a tab starts its own picture fresh
    const say: Say = (short, long = short) => { if (!page.alive()) return; out.textContent = short; speak(ctx, long); };
    const later = (ms: number, fn: () => void) => { void page.wait(ms).then(() => { if (page.alive()) fn(); }); };
    out.textContent = t.hello;
    if (t.intro) speak(ctx, t.intro);
    fitted(page, p => { t.draw({ st: page, p, say, ctx, later }); });
  }
  const tabRow = h('div', { class: 'mi-tabs grid gap-2' }, ...tabs);
  tabRow.style.gridTemplateColumns = 'repeat(2, minmax(0, 1fr))';
  const explore = h('div', { class: 'mi-explore flex flex-col gap-2 w-full min-w-0' }, tabRow, holder, out, h('div', { class: 'mi-tools' }));
  const root = h('div', { class: 'mi-root w-full min-w-0 max-w-[640px] mx-auto' }, explore);
  el.append(root);
  show();
  return { destroy: () => { st?.destroy(); root.remove(); } };
}

// ---------- Challenge: drag (or tap, then tap) each picture into one of two jars ----------
type SortQuestion = Extract<PlanetQuestion, { items: unknown }>;
const ICONS: Record<string, string> = { learned: BULB, felt: HEART, well: YES, differ: at(0, 0, 1, NO) };

/** Where everything stands: upright with room to spare (two by two), upright and short (one row), or wide. */
function layout(p: Page) {
  if (!p.tall) return {
    frame: { x: 0, y: 0, w: 600, h: 300, floor: 236 }, title: [300, 36], k: 1, binY: 196, binX: [312, 500], leftEdge: 214,
    home: (i: number): [number, number] => [60 + (i % 2) * 100, 132 + (i >> 1) * 112],
  };
  if ((p.H - 102) / 510 > 0.85) return {
    frame: { x: 0, y: 0, w: 390, h: 510, floor: 380 }, title: [195, 40], k: 1.25, binY: 440, binX: [101, 289], leftEdge: -900,
    home: (i: number): [number, number] => [112 + (i % 2) * 166, 152 + (i >> 1) * 140],
  };
  return {
    frame: { x: 0, y: 0, w: 390, h: 350, floor: 214 }, title: [195, 40], k: 1, binY: 278, binX: [101, 289], leftEdge: -900,
    home: (i: number): [number, number] => [50 + i * 97, 144],
  };
}

/** What the child did is kept outside the drawing, so turning the device keeps it. */
interface Game { where: (number | null)[]; held: number | null; busy: boolean; tries: number }

export function grade1Challenge(el: HTMLElement, q: PlanetQuestion, ctx: ToyContext): ChallengeView<PlanetAnswer> {
  const { items, bins, correct, lines, prompt } = q as SortQuestion;
  const story = `${lines[0]} ${prompt}`;
  const game: Game = { where: items.map(() => null), held: null, busy: false, tries: 0 };
  const st = createStage();
  const out = h('p', { class: 'text-center font-display font-bold text-lg min-h-7', role: 'say', text: 'Sort the pictures.' });
  out.setAttribute('aria-live', 'polite');
  const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root), out);
  el.append(root);

  // Set by each drawing.
  let back: (i: number) => void = () => {};
  let cards: Art[] = [];
  let pip!: ReturnType<typeof guide>;
  let page!: Page;

  fitted(st, p => {
    page = p;
    const L = layout(p);
    const layer = room(st, p, '#f7e4f0', '#cfe3a4', L.frame);
    const [title, markup] = SCENES[lines[0]];
    // Tap the sign to hear the story.
    action(pic(st, L.title[0], L.title[1], 260, 66, story, 'story', () => { out.textContent = lines[0]; void ctx.speech.speak(story).catch(() => {}); }, b => {
      art(st, b, card(260, 66, '#fffdf7', 22));
      popUp(st, art(st, b, markup, -100, 2, 0.8).b);
      word(st, b, 24, 6, title, 17);
    }, layer));
    /** Where on the picture a finger is, when the browser can tell. */
    const spot = (ev: MouseEvent) => {
      const m = (layer as SVGGraphicsElement).getScreenCTM?.();
      return m && ev.clientX ? new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse()) : null;
    };
    const paint = () => cards.forEach((e, i) => press(e, i === game.held));
    /** The spot of a card that is in a jar. */
    const inJar = (i: number): [number, number] => {
      const k = game.where[i]!, all = game.where.flatMap((v, j) => (v === k ? [j] : []));
      return [L.binX[k] + (all.indexOf(i) - (all.length - 1) / 2) * (170 / Math.max(all.length, 2)), L.binY + 22];
    };
    const lay = () => game.where.forEach((k, i) => {
      if (k === null) return;
      layer.append(cards[i]);
      void st.go(cards[i], ...inJar(i), { s: 0.6, ms: 350 });
    });
    const put = (i: number, k: number) => { game.where[i] = k; game.held = null; paint(); ctx.sfx.tick(); lay(); };
    back = i => { game.where[i] = null; game.held = null; paint(); void st.go(cards[i], ...L.home(i), { s: L.k, ms: 350 }); lay(); };
    bins.forEach((bin, k) => {
      action(pic(st, L.binX[k], L.binY, 180, 140, bin.label, 'bin', () => { if (game.held !== null && !game.busy) put(game.held, k); }, b => {
        art(st, b, P('M-88 -52 L-68 -66 H-10 L2 -52 H88 V64 H-88Z', k ? '#fff1d8' : '#e5f6ea'));
        art(st, b, ICONS[bin.id], -56, -28, 0.55);
        word(st, b, 22, -24, bin.label, 17);
      }, layer));
    });
    cards = items.map((item, i) => {
      let from: DOMPoint | null = null, dragged = false;
      const [short, draw] = SORT_ART[item.label];
      const o: Art = pic(st, ...L.home(i), 94, 108, item.label, 'card', () => {
        if (dragged) { dragged = false; return; } // the click that ends a drag
        if (game.busy) return;
        out.textContent = item.label;
        speak(ctx, item.label);
        if (game.where[i] !== null) return back(i);
        game.held = i;
        ctx.sfx.tick();
        paint();
      }, b => {
        art(st, b, card(88, 104, '#fffdf7', 14));
        art(st, b, draw, 0, -12, 0.8);
        word(st, b, 0, 42, short, 13);
      }, layer);
      st.place(o, ...L.home(i), 0, L.k);
      o.style.touchAction = 'none';
      o.addEventListener('pointerdown', ev => { if (game.busy) return; dragged = false; from = spot(ev); o.setPointerCapture?.(ev.pointerId); });
      o.addEventListener('pointermove', ev => {
        const at = from && spot(ev);
        if (!from || !at) return;
        if (Math.hypot(at.x - from.x, at.y - from.y) > 8) dragged = true;
        if (dragged) st.place(o, at.x, at.y, -3, L.k);
      });
      const release = (ev: PointerEvent) => {
        if (!from) return;
        from = null;
        if (!dragged) return;
        const at = spot(ev);
        if (at && at.y > L.binY - 80 && at.x > L.leftEdge) put(i, at.x < (L.binX[0] + L.binX[1]) / 2 ? 0 : 1); else back(i);
      };
      o.addEventListener('pointerup', release);
      o.addEventListener('pointercancel', release);
      return o;
    });
    game.where.forEach((k, i) => { if (k !== null) { layer.append(cards[i]); st.place(cards[i], ...inJar(i), 0, 0.6); } });
    paint();
    pip = guide(st, p);
  });

  const has = () => game.where.every(v => v !== null);
  let acting: Promise<void> | undefined;
  /** Check: the right pictures cheer; the others shake and, after a first try, go back. */
  async function react() {
    game.busy = true;
    const wrong = items.flatMap((c, i) => (bins[game.where[i]!].id !== correct[c.id] ? [i] : []));
    if (!wrong.length) {
      cards.forEach((e, i) => hop(st, e.b, i * 90));
      st.win(page.W / 2, page.H * 0.35, pip);
      return;
    }
    game.tries++;
    pip.mood('hmm');
    wrong.forEach(i => shake(st, cards[i].b));
    if (game.tries >= 2) return;
    await st.wait(1400);
    if (!st.alive()) return;
    wrong.forEach(i => back(i));
    pip.mood('calm');
    game.busy = false;
  }
  return {
    // Check calls this: the scene then shows what the child's answer does.
    getAnswer: () => {
      if (!has()) return null;
      const answer = Object.fromEntries(items.map((c, i) => [c.id, bins[game.where[i]!].id]));
      acting = react();
      return answer;
    },
    hasAnswer: has,
    // Mode main: the verdict waits until the scene has reacted.
    settle: () => acting,
    reset: () => { items.forEach((_, i) => back(i)); game.busy = false; game.tries = 0; acting = undefined; out.textContent = 'Sort the pictures.'; pip.mood('calm'); },
    destroy: () => { st.destroy(); root.remove(); },
  };
}
