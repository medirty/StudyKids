// Grade 2 in mode main: the cat and the fish. The river takes the shape of the screen, and every
// drawing is made again from what the child did, so turning the device keeps it.
import type { ToyContext, View } from '../../../core/types';
import { h } from '../../../ui/dom';
import { box, boxTap, cut, word } from '../count20/scenes';
import { fitted, guide, park, type Page } from '../measureIt/grade1';
import { tap } from '../measureIt/rest';
import { createStage, type Piece, type Stage2D } from '../measureIt/stage';
import { planksFor } from './scale';

const INK = '#3a2a24';
type Say = (text: string) => void;

const between = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
const move = (st: Stage2D, o: Piece, x: number, y: number, ms = 450) => void st.go(o, x, y, { ms });
const popUp = (st: Stage2D, e: Element) => st.play(e, [{ scale: '1 0' }, { scale: '1 1' }], { duration: 620, easing: 'cubic-bezier(.3,1.7,.5,1)' });

/** Where the river lies: page width, plank height, bank width and water depth. */
export interface Spot { W: number; deck: number; bank: number; water: number }
/** The fixed 400x300 page of "Show me". */
export const SMALL: Spot = { W: 400, deck: 132, bank: 68, water: 82 };

/** The river fills the upper part; the fish or the wood sit in a row below it. */
export function spotFor({ W, H, tall }: Page): Spot & { row: number } {
  const row = H - (tall ? 52 : 40);
  const deck = Math.max(118, Math.min(Math.round(H * 0.44), row - 118));
  return { W, deck, row, bank: Math.round(tall ? 68 : W * 0.14), water: Math.max(60, Math.min(150, row - 36 - deck)) };
}

export function river(st: Stage2D, layer: Element, at: Spot, from: number, to: number, showTo: boolean) {
  layer.replaceChildren();
  const { W, deck: y, bank, water } = at, gap = to - from, span = W - 2 * bank;
  box(st, bank - 2, y - 4, span + 4, water + 4, '#4fb3ea', layer, 6);
  [0, 1, 2].forEach(i => {
    const w = st.el('path', { d: `M${bank + 24 + i * (span - 40) / 3} ${y + Math.min(60, water - 18)} q12 -9 24 0 t24 0`, fill: 'none', stroke: '#fffdf7', 'stroke-width': 3, 'stroke-linecap': 'round' }, layer);
    st.loop(w, [{ translate: '-8px 0' }, { translate: '8px 0' }], 1500 + i * 200);
  });
  for (const x of [-8, W - bank - 2]) {
    box(st, x, y - 12, bank + 10, water + 26, '#c98a4b', layer);
    box(st, x, y - 20, bank + 10, 18, '#86c763', layer, 8);
  }
  word(st, bank / 2 - 3, y + 38, from, 26, layer, '#fffdf7');
  word(st, W - bank / 2 + 3, y + 38, showTo ? to : '?', 26, layer, '#fffdf7');
  const deck = st.el('g', {}, layer);
  st.thing('🐠', 34, st.g(W - 32, y + water - 2, layer));
  const home: [number, number] = [bank - 38, y - 18], over: [number, number] = [W - 22, y - 18];
  const cat = st.g(...home, layer);
  st.thing('🐈', 48, cat);
  return {
    deck, cat,
    /** How wide one step of the bridge is. A very long bridge is squeezed so its end stays on the page. */
    unit: (total: number) => Math.min(span / gap, (W - 8 - bank) / Math.max(1, total)),
    /** `labels` writes the number reached at each ten and at the last plank (never in Challenge). */
    set(planks: number[], labels: boolean, takeAway?: () => void) {
      const k = this.unit(planks.reduce((a, b) => a + b, 0));
      let x = bank, reached = from;
      deck.replaceChildren();
      planks.forEach((v, i) => {
        const w = v * k, last = i === planks.length - 1;
        reached += v;
        const o = st.g(x, y, deck), b = cut(st, o);
        o.dataset.role = 'plank';
        st.el('rect', { x: 0.5, y: -9, width: Math.max(3, w - 1), height: v === 10 ? 16 : 14, rx: 3, fill: v === 10 ? '#e8a24a' : '#ffcf3f', stroke: INK, 'stroke-width': 1.4 }, b);
        if (labels && (v === 10 || last)) word(st, x + w, y - (v === 10 ? 28 : 42), reached, 15, deck);
        if (takeAway && last) {
          st.el('rect', { x: -6, y: -28, width: Math.max(w + 12, 48), height: 56, fill: 'transparent' }, o);
          o.dataset.role = 'undo';
          tap(o, 'Take the last plank away', takeAway);
        }
        x += w;
      });
    },
    home: () => move(st, cat, ...home),
    cross: () => move(st, cat, ...over, 1100),
    /** The cat already on the far bank (after the screen turned). */
    crossed: () => st.place(cat, ...over),
  };
}
export type River = ReturnType<typeof river>;

/** A number or a sum on a paper tag above the bridge. */
function tag(st: Stage2D, at: Spot, t: string | number, size: number, w: number) {
  const o = st.g(at.W / 2, at.deck - 80), b = st.el('g', {}, o);
  box(st, -w / 2, -26, w, 52, '#fffdf7', b);
  const text = word(st, 0, size * 0.35, t, size, b, '#d8423a');
  return {
    g: o,
    set(v: string | number) {
      text.textContent = String(v);
      st.play(b, [{ scale: '1.15' }, { scale: '1' }], { duration: 220 });
    },
  };
}

/** The whole sum, left on the page. */
export function sumTag(st: Stage2D, at: Spot, planks: number[]) {
  const line = `${planks.join(' + ')} = ${planks.reduce((a, b) => a + b, 0)}`;
  return tag(st, at, line, Math.min(28, 700 / line.length), 384).g;
}

/** The cat hops along the bridge and counts it, then the whole sum stays on the page. */
export async function countUp(st: Stage2D, ctx: ToyContext, r: River, at: Spot, planks: number[], alive: () => boolean) {
  const count = tag(st, at, '', 32, 90), k = r.unit(planks.reduce((a, b) => a + b, 0));
  let n = 0, x = at.bank;
  for (const v of planks) {
    x += v * k;
    n += v;
    move(st, r.cat, Math.min(at.W - 22, x), at.deck - 18, 360);
    st.play(r.cat.firstElementChild!, [{ translate: '0 0' }, { translate: '0 -26px' }, { translate: '0 0' }], { duration: 360 });
    count.set(n);
    ctx.sfx.tick();
    await st.wait(v === 10 ? 650 : 450);
    if (!alive()) return undefined;
  }
  count.g.remove();
  const whole = sumTag(st, at, planks);
  popUp(st, whole.firstElementChild!);
  await st.wait(500);
  return alive() ? whole : undefined;
}

// ---------- Explore ----------
/** Three random rivers, each fish with a different number. */
function rivers(): [number, number][] {
  const all: [number, number][] = [];
  while (all.length < 3) {
    const gap = 10 * between(1, 3) + between(1, 9), a = between(11, 99 - gap);
    if (all.every(r => r[1] !== a + gap)) all.push([a, a + gap]);
  }
  return all;
}

/** Tap a fish, the bridge grows and the cat counts it. */
function bridgeTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  const all = rivers();
  let chosen: number | null = null, done = false, run = 0;
  const told = (i: number) => `From ${all[i][0]} to ${all[i][1]} is ${all[i][1] - all[i][0]}. Tens first, then ones.`;
  fitted(st, p => {
    run++; // a bridge still growing on the old drawing stops
    const at = spotFor(p);
    park(st, p);
    const layer = st.el('g'), extra = st.el('g');
    const r = river(st, layer, at, ...all[chosen ?? 0], chosen !== null);
    guide(st, p);
    const x0 = p.tall ? 100 : 128, dx = (p.W - x0) / 3;
    const fish: Piece[] = all.map(([from, to], i) => {
      const o = st.g(x0 + dx * (i + 0.5), at.row), k = cut(st, o, 'mi-bob');
      st.el('path', { d: 'M26 0 L42 -16 V16Z', fill: '#ff8a3c', stroke: INK, 'stroke-width': 2.5 }, k);
      st.el('ellipse', { rx: 34, ry: 23, fill: '#ff8a3c', stroke: INK, 'stroke-width': 2.5 }, k);
      st.el('circle', { cx: -20, cy: -6, r: 3.5, fill: INK }, k);
      word(st, 4, 8, to, 22, k);
      o.dataset.role = 'fish';
      const f = boxTap(st, o, 82, 52, `Fish at ${to}`, async () => {
        const mine = ++run;
        const alive = () => mine === run && st.alive();
        chosen = i;
        done = false;
        fish.forEach((other, j) => other.setAttribute('aria-pressed', String(i === j)));
        extra.replaceChildren();
        const now = river(st, layer, at, from, to, true), planks: number[] = [];
        for (const v of planksFor(to - from)) {
          await st.wait(550);
          if (!alive()) return;
          planks.push(v);
          now.set(planks, true);
          ctx.sfx.tick();
        }
        await st.wait(400);
        if (!alive()) return;
        const whole = await countUp(st, ctx, now, at, planks, alive);
        if (!whole) return;
        extra.append(whole);
        done = true;
        now.cross();
        say(told(i));
      });
      f.setAttribute('aria-pressed', String(chosen === i));
      return f;
    });
    if (chosen === null) return;
    const planks = planksFor(all[chosen][1] - all[chosen][0]);
    r.set(planks, true);
    r.crossed();
    extra.append(sumTag(st, at, planks));
    // Turned while the bridge was growing: show the whole result at once.
    if (!done) { done = true; say(told(chosen)); }
  });
  say('Tap a fish. Watch the bridge grow!');
}

export function grade2Explore(el: HTMLElement, ctx: ToyContext): View {
  const out = h('p', { class: 'text-center font-display font-bold text-lg', role: 'scene-say' });
  out.setAttribute('aria-live', 'polite');
  const st = createStage();
  let ready = false; // the first line is shown, not spoken
  const say: Say = text => {
    if (!st.alive()) return;
    out.textContent = text;
    if (ready && ctx.autoRead) void ctx.speech.speak(text).catch(() => {});
  };
  const root = h('div', { class: 'mi-root w-full min-w-0 max-w-[640px] mx-auto' },
    h('div', { class: 'mi-explore flex flex-col gap-2 w-full min-w-0' }, h('div', { class: 'mi-page' }, st.root), out));
  el.append(root);
  bridgeTopic(st, ctx, say);
  ready = true;
  return { destroy: () => { st.destroy(); root.remove(); } };
}
