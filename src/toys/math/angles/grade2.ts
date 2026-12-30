// Grade 2 Explore in mode main: a paper turtle turns in a pond, laid out to the shape of the screen.
// Every drawing is made again from what the child did, so turning the device keeps it.
import type { ToyContext, View } from '../../../core/types';
import { button, h } from '../../../ui/dom';
import { boxTap, cut, word } from '../count20/scenes';
import { fit } from '../count20/grade2';
import { fitted, guide } from '../measureIt/grade1';
import { tap } from '../measureIt/rest';
import { createStage, type Piece, type Stage2D } from '../measureIt/stage';
import { BLUE_SKY, PALE_GREEN } from '../mirrorMove/page';

const INK = '#3a2a24';
export type Page = Parameters<Parameters<typeof fitted>[1]>[0];
type Say = (text: string) => void;

/** No movement: the child asked for less, or the browser cannot animate. */
const still = () => !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches || typeof Element.prototype.animate !== 'function';
export const hop = (st: Stage2D, e: Element) => st.play(e, [{ translate: '0 0' }, { translate: '0 -14px' }, { translate: '0 0' }], { duration: 360 });

/** Sky and two pale hills that reach the edges of the screen. */
export function lawn(st: Stage2D, p: Page, sky: string) {
  const { W, H, tall, ground } = p;
  st.el('rect', { ...p.all, fill: sky });
  const hill = (y: number, ht: number, fill: string) => st.el('path', { d: `M-400 ${y} ` + Array.from({ length: Math.ceil((W + 800) / 200) }, (_, i) => `q100 ${i % 2 ? -ht : -ht / 3} 200 0`).join(' ') + `V${H + 900}H-400Z`, fill, stroke: INK, 'stroke-width': 2 });
  hill(ground - (tall ? 34 : 30), 36, '#b5e39a');
  st.el('rect', { x: -900, y: ground, width: W + 1800, height: H + 900, fill: '#86c763' });
  st.el('rect', { ...p.all, fill: '#fffaf0', opacity: 0.45 });
}
export function roundTap(st: Stage2D, o: Piece, r: number, label: string, fn: () => void) {
  o.prepend(st.el('circle', { class: 'mi-ring', r: r + 7 }, o));
  st.el('circle', { r: r + 6, fill: 'transparent' }, o);
  return tap(o, label, fn) as Piece;
}

// ---------- turning: degrees count clockwise from "up" ----------
const pol = (a: number, r: number): [number, number] => [r * Math.sin(a * Math.PI / 180), -r * Math.cos(a * Math.PI / 180)];
export function wedge(from: number, d: number, r: number): string {
  if (!d) return '';
  if (Math.abs(d) >= 360) d = 359.9 * Math.sign(d);
  const [a, b] = pol(from, r), [c, e] = pol(from + d, r);
  return `M0 0 L${a} ${b} A${r} ${r} 0 ${Math.abs(d) > 180 ? 1 : 0} ${d > 0 ? 1 : 0} ${c} ${e}Z`;
}
/** A paper turtle seen from above, nose up. */
const TURTLE = (() => {
  const l = `stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"`;
  return `<g fill="#9fd57a" ${l}><ellipse cx="-27" cy="-18" rx="13" ry="9" transform="rotate(35 -27 -18)"/><ellipse cx="27" cy="-18" rx="13" ry="9" transform="rotate(-35 27 -18)"/><ellipse cx="-27" cy="22" rx="12" ry="9" transform="rotate(-35 -27 22)"/><ellipse cx="27" cy="22" rx="12" ry="9" transform="rotate(35 27 22)"/><path d="M-6 30 L0 46 L6 30Z"/><circle cy="-42" r="16"/></g><circle cx="-6" cy="-47" r="3.5" fill="${INK}"/><circle cx="6" cy="-47" r="3.5" fill="${INK}"/><ellipse cy="2" rx="28" ry="33" fill="#4f8f46" ${l}/><path d="M-12 -14 H12 L20 4 L10 22 H-10 L-20 4Z" fill="#62a653" ${l}/>`;
})();
export function turtle(st: Stage2D, x: number, y: number, a = 0) {
  const o = st.g(x, y), r = st.el<SVGGElement>('g', {}, o), p = cut(st, r);
  p.innerHTML = TURTLE;
  const t = { o, a, job: 0, face(v: number) { t.a = v; r.style.transform = `rotate(${v}deg)`; } };
  t.face(a);
  return t;
}
type Turtle = ReturnType<typeof turtle>;
/** Turns the turtle and paints the slice it sweeps. A newer turn stops an older one. */
export function turnBy(st: Stage2D, ctx: ToyContext, t: Turtle, d: number, trail: Element | null, ms = 900): Promise<boolean> {
  const from = t.a, job = ++t.job;
  const paint = (part: number) => { t.face(from + part); trail?.setAttribute('d', wedge(from, part, 70)); };
  if (still()) { paint(d); return Promise.resolve(true); }
  const quarters = Math.abs(d) / 90;
  for (let i = 0; i < quarters; i++) setTimeout(() => { if (st.alive()) ctx.sfx.tick(); }, i * ms / quarters);
  return new Promise(done => {
    const t0 = performance.now();
    const step = (now: number) => {
      if (!st.alive() || job !== t.job) return done(false);
      const k = Math.min(1, (now - t0) / ms), e = k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k);
      paint(d * e);
      if (k < 1) requestAnimationFrame(step); else done(true);
    };
    requestAnimationFrame(step);
  });
}
export function pond(st: Stage2D, x: number, y: number, r = 78) {
  const o = st.g(x, y), b = cut(st, o);
  st.el('circle', { r, fill: '#a9ddf5', stroke: INK, 'stroke-width': 2.5 }, b);
  for (const a of [0, 90, 180, 270]) { const [cx, cy] = pol(a, r - 8); st.el('circle', { cx, cy, r: 4, fill: '#fffdf7' }, b); }
  return o;
}
export const trailIn = (st: Stage2D, o: Element, fill = '#ffd766') =>
  st.el('path', { fill, 'fill-opacity': 0.75, stroke: INK, 'stroke-width': 1.5 }, o);
/** A sign with a curved arrow: the way a clock goes (dir 1), or the other way (-1). */
export function waySign(st: Stage2D, way: string, dir: number, x: number, y: number) {
  const o = st.g(x, y), b = cut(st, o, 'mi-bob');
  st.el('rect', { x: -70, y: -36, width: 140, height: 76, rx: 14, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, b);
  const arrow = st.el('g', { transform: `scale(${dir} 1)` }, st.g(0, -7, b));
  const [a, c] = pol(-120, 19), [d, e] = pol(120, 19);
  st.el('path', { d: `M${a} ${c} A19 19 0 1 1 ${d} ${e}`, fill: 'none', stroke: '#047857', 'stroke-width': 7, 'stroke-linecap': 'round' }, arrow);
  st.el('path', { d: 'M-11 0 L8 -10 V10Z', fill: '#047857', stroke: '#047857', 'stroke-width': 3, 'stroke-linejoin': 'round', transform: `translate(${d} ${e}) rotate(-25)` }, arrow);
  word(st, 0, 34, way, 16, b);
  return o;
}
/** The four things around the pond, in the same order as PLACES: where they sit from its middle. */
export const SPOTS = [['🍎', 0, -1], ['🚗', 1, 0], ['🐠', 0, 1], ['🍃', -1, 0]] as const;

// ---------- Explore ----------
interface Play { st: Stage2D; p: Page; say: Say; ctx: ToyContext }
interface Topic { name: string; hello: string; draw: (play: Play) => void }

/** Each tap on the turtle is one quarter turn. */
const turnTopic = (): Topic => {
  let n = 0, busy = false;
  let number = (_k: number) => {};
  return {
    name: 'Turn it', hello: 'Tap the turtle. Count the turns.',
    draw({ st, p, say, ctx }) {
      lawn(st, p, BLUE_SKY);
      const pip = guide(st, p);
      fit(st, p, [320, 320, () => {
        const c = pond(st, 160, 160, 106), trails = st.el('g', {}, c);
        for (const [ch, dx, dy] of SPOTS) st.thing(ch, 44, st.g(160 + dx * 134, 176 + dy * 134));
        const colour = (i: number) => ['#ffd766', '#f6a24e', '#f58b84', '#c9a7ff'][i];
        number = k => { const [x, y] = pol((k - 1) * 90 + 45, 66); word(st, x, y + 9, k, 28, c); };
        for (let i = 0; i < n; i++) { trailIn(st, trails, colour(i)).setAttribute('d', wedge(i * 90, 90, 70)); number(i + 1); }
        const t = turtle(st, 160, 160, n * 90);
        roundTap(st, t.o, 62, 'Turn the turtle', async () => {
          if (busy) return;
          busy = true;
          if (n === 4) { n = 0; trails.replaceChildren(); c.querySelectorAll(':scope > text').forEach(e => e.remove()); t.face(0); }
          const trail = trailIn(st, trails, colour(n));
          const k = ++n;
          await turnBy(st, ctx, t, 90, trail, 700);
          if (!st.alive()) return;
          busy = false;
          number(k); // on whatever is drawn now
          say(['1 quarter turn.', '2 quarter turns. That is a half turn.', '3 quarter turns.', '4 quarter turns. A whole turn. Back to the start!'][k - 1]);
          if (k === 4) { st.burst(p.W / 2, p.H * 0.4); hop(st, pip); }
        });
      }]);
    },
  };
};

/** Clockwise and anticlockwise, beside a clock. */
const wayTopic = (): Topic => {
  let busy = false;
  return {
    name: 'Which way', hello: 'Tap an arrow. Watch the clock and the turtle.',
    draw({ st, p, say, ctx }) {
      lawn(st, p, PALE_GREEN);
      guide(st, p);
      const build = (clockAt: [number, number], pondAt: [number, number], signs: [number, number][], k: number) => () => {
        const clock = st.g(...clockAt), face = cut(st, clock);
        st.el('circle', { r: 72, fill: '#fffdf7', stroke: INK, 'stroke-width': 4 }, face);
        for (const v of [12, 3, 6, 9]) { const [x, y] = pol(v * 30, 52); word(st, x, y + 6, v, 18, face); }
        const hand = st.el<SVGGElement>('g', {}, clock);
        st.el('path', { d: 'M0 6 L0 -40', stroke: '#e8413a', 'stroke-width': 7, 'stroke-linecap': 'round' }, hand);
        st.el('circle', { r: 6, fill: INK }, clock);
        pond(st, pondAt[0], pondAt[1], 76);
        const t = turtle(st, ...pondAt);
        ([['clockwise', 1], ['anticlockwise', -1]] as const).forEach(([way, dir], i) => {
          const o = waySign(st, way, dir, ...signs[i]);
          st.place(o, ...signs[i], 0, k);
          boxTap(st, o, 140, 76, way, async () => {
            if (busy) return;
            busy = true;
            hand.style.transform = `rotate(${dir * 360}deg)`;
            st.play(hand, [{ transform: 'rotate(0deg)' }, { transform: `rotate(${dir * 360}deg)` }], { duration: 1400, easing: 'ease-in-out' });
            say(dir > 0 ? 'Clockwise: the same way as clock hands.' : 'Anticlockwise: the other way.');
            await turnBy(st, ctx, t, dir * 360, null, 1400);
            busy = false;
          });
        });
      };
      fit(st, p,
        [340, 340, build([82, 90], [258, 90], [[85, 260], [255, 260]], 1.15)],
        [660, 200, build([236, 100], [424, 100], [[80, 100], [580, 100]], 1.05)]);
    },
  };
};

/** The Explore page: two tabs, one scene, one line. Tapping a tab starts its scene afresh. */
export function grade2Explore(el: HTMLElement, ctx: ToyContext): View {
  const out = h('p', { class: 'text-center font-display font-bold text-lg', role: 'scene-say' });
  out.setAttribute('aria-live', 'polite');
  const holder = h('div', { class: 'mi-page' });
  const topics = [turnTopic, wayTopic];
  let st: Stage2D | undefined;
  const say: Say = text => { out.textContent = text; if (ctx.autoRead) void ctx.speech.speak(text).catch(() => {}); };
  const tabs = topics.map((t, i) => button(t().name, () => { ctx.sfx.tick(); show(i); },
    'bg-white border-2 border-slate-300 text-slate-700 text-lg min-h-14 !px-2', 'scene-topic'));
  function show(i: number) {
    st?.destroy();
    const page = st = createStage(), topic = topics[i]();
    holder.replaceChildren(page.root);
    tabs.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
    out.textContent = topic.hello;
    if (ctx.autoRead) void ctx.speech.speak(topic.hello).catch(() => {});
    fitted(page, p => topic.draw({ st: page, p, say, ctx }));
  }
  const tabRow = h('div', { class: 'mi-tabs grid gap-2' }, ...tabs);
  tabRow.style.gridTemplateColumns = 'repeat(2, minmax(0, 1fr))';
  const explore = h('div', { class: 'mi-explore flex flex-col gap-2 w-full min-w-0' }, tabRow, holder, out, h('div', { class: 'mi-tools' }));
  const root = h('div', { class: 'mi-root w-full min-w-0 max-w-[640px] mx-auto' }, explore);
  el.append(root);
  show(0);
  return { destroy: () => { st?.destroy(); root.remove(); } };
}
