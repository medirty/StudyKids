// Grade 3 Explore in mode main: scenes shaped to the screen, with nothing but pictures to tap.
import type { ToyContext } from '../../../core/types';
import { h } from '../../../ui/dom';
import { L } from './art';
import { fitted, guide, room, type Page } from './grade1';
import { layer, sizeTopic } from './grade2';
import { DIALS, countUp, gauge, item, sign, tag, tap } from './rest';
import type { Piece, Stage2D } from './stage';
import { CONVERT, UNIT_NAME, type Family } from './words';

type Say = (text: string) => void;

/** Signs in the scene that switch what the scene is about. */
function subs(st: Stage2D, spots: [number, number][], list: [string, string][], now: string, open: (key: string) => void, w: number) {
  list.forEach(([key, name], i) => {
    const e = sign(st, spots[i][0], spots[i][1], name, () => open(key), w);
    e.classList.add('tm-pick');
    e.setAttribute('data-role', 'scene-sub');
    e.setAttribute('aria-pressed', String(key === now));
  });
}
/** Three signs: a row on an upright screen, a column down the right side on a wide one. */
const subSpots = (p: Page): [number, number][] =>
  [0, 1, 2].map(i => (p.tall ? [p.W * (i + 0.5) / 3, 44] : [p.W - 68, 48 + i * 68]));

// ---------- Break: cut one big unit into ten small parts ----------
const BIG: [string, number, number, string, string][] = [['1 kg', 1000, 100, 'g', '🍚'], ['1 l', 1000, 100, 'ml', '🧃'], ['1 m', 100, 10, 'cm', '🎀'], ['1 km', 1000, 100, 'm', '👣']];

function breakTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  let k = 0, n = 0, run = 0;
  const start = () => say(`Break ${BIG[k][0]} into ten small parts. Tap!`);
  const redraw = fitted(st, p => {
    const { W, H, tall } = p;
    const mine = ++run;
    room(st, p, 'shop');
    const [name, total, step, unit, ch] = BIG[k];
    BIG.forEach((b, i) => {
      const x = W * (0.14 + i * 0.24), y = H * (tall ? 0.19 : 0.23);
      const e = item(st, x, y, b[4], tall ? 50 : 46, b[0], () => { k = i; n = 0; ctx.sfx.tick(); redraw(); start(); });
      e.classList.add('tm-pick');
      e.setAttribute('data-role', 'scene-pick');
      e.setAttribute('aria-pressed', String(i === k));
      tag(st, x, y + 26, b[0], '#fffdf7', 64);
    });
    const home: [number, number] = tall ? [W / 2, H * 0.45] : [W * 0.17, H * 0.63];
    const big = st.g(...home), face = st.el('g', {}, big);
    st.place(big, ...home, 0, 1 - n * 0.06);
    st.el('circle', { r: 52, fill: '#fff', stroke: '#F97316', 'stroke-width': 5 }, face);
    st.el('text', { y: -4, 'font-size': 30 }, face, ch);
    st.el('text', { y: 30, 'font-size': 20 }, face, name);
    st.loop(face, [{ scale: '1' }, { scale: '1.05' }], 900);
    const slot = (i: number): [number, number] => [(tall ? W / 2 - 96 : W * 0.36 + 20) + i % 5 * 48, H * (tall ? 0.64 : 0.54) + Math.floor(i / 5) * 52];
    const part = (x: number, y: number) => {
      const o = st.g(x, y);
      st.thing(ch, 30, o).setAttribute('transform', 'translate(0 10)');
      return o;
    };
    for (let i = 0; i < 10; i++) {
      const [x, y] = slot(i);
      st.el('rect', { x: x - 20, y: y - 22, width: 40, height: 44, rx: 8, fill: 'none', stroke: '#C2410C', 'stroke-width': 2, 'stroke-dasharray': '5 4' });
    }
    for (let i = 0; i < n; i++) part(...slot(i));
    const [cx, cy] = slot(7);
    const words = () => n === 10 ? `${total} ${unit} = ${name}` : `${n * step} ${unit}`;
    const count = tag(st, cx, cy + 46, words(), '#ffd766', 170);
    const pip = guide(st, p, tall ? 52 : W - 48);
    let busy = false;
    tap(big, `Cut ${name}`, async () => {
      if (n > 9 || busy) return;
      busy = true;
      await st.go(part(...home), ...slot(n), { r: 360, ms: 450, ease: 'cubic-bezier(.3,0,.2,1)' });
      if (!st.alive() || mine !== run) return;
      n++;
      busy = false;
      count.lastElementChild!.textContent = words();
      pip.jump(); ctx.sfx.tick();
      void st.go(big, ...home, { s: 1 - n * 0.06, ms: 250 });
      if (n === 10) {
        st.win(cx, cy, pip);
        say(`Ten parts of ${step} make ${name} again!`);
      } else say(words());
    });
  });
  start();
}

// ---------- Scales: hot, grams and water on one paper gauge ----------
const GAUGES: [string, string][] = [['t', '🌡️ Hot'], ['g', '⚖️ Grams'], ['ml3', '🫗 Water']];

function scaleTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  let key = 't', v = DIALS.t.step * 3, run = 0;
  const redraw = fitted(st, p => {
    const { W, tall, ground } = p;
    const mine = ++run, d = DIALS[key];
    room(st, p, 'lab');
    const s = tall ? Math.min(1.15, (ground - 92) / 246) : Math.min(1.5, (ground - 12) / 246);
    const { g, made: sc } = layer(st, tall ? W / 2 - 200 * s : (W - 140) / 2 - 190 * s, ground - 4 - 266 * s, s, () => gauge(st, d));
    subs(st, subSpots(p), GAUGES, key, next => {
      key = next; v = DIALS[next].step * 3; redraw();
      say('Tap the gauge, high or low!');
    }, 120);
    const pip = st.hohoAt(300, 268, 0.45), mark: { at?: Element; on?: Element } = { on: g };
    g.append(pip);
    sc.set(v);
    let busy = false;
    const to = async (next: number) => {
      if (busy) return;
      v = Math.max(d.step, Math.min(d.max, next));
      sc.set(v);
      busy = true;
      await countUp(st, sc, d, v, pip, ctx, mark);
      if (!st.alive() || mine !== run) return;
      busy = false;
      say(`${v} ${d.u === '°C' ? 'degrees' : UNIT_NAME[d.u as 'ml' | 'g'].name + 's'}`);
    };
    const hit = st.el('rect', { x: 120, y: 26, width: 150, height: 236, fill: 'transparent' }, g);
    tap(hit, 'Gauge. Arrow keys move the level.', ev => {
      const e = ev as MouseEvent, m = g.getScreenCTM?.();
      const at = m && e.clientX ? new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()) : null;
      void to(at ? Math.round((250 - at.y) / 210 * d.max / d.step) * d.step : v + d.step);
    });
    hit.addEventListener('keydown', ev => { const k = (ev as KeyboardEvent).key; if (k === 'ArrowUp') void to(v + d.step); if (k === 'ArrowDown') void to(v - d.step); });
  });
  say('Tap the gauge, high or low!');
}

// ---------- Tools: a tool flies to what it measures ----------
export const TOOL_PIC: Record<string, string> = { ruler: '📏', scales: '⚖️', 'measuring jug': '🫗', thermometer: '🌡️' };
const JOBS: Record<string, [string, string]> = {
  ruler: ['✏️', 'A ruler tells how long the pencil is.'], scales: ['🐈', 'Scales tell how heavy the cat is.'],
  'measuring jug': ['🧃', 'A measuring jug tells how much juice there is.'], thermometer: ['☕', 'A thermometer tells how hot the drink is.'],
};

function toolTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  const names = Object.keys(TOOL_PIC);
  let held: number | null = null;
  const words = () => held === null ? 'Tap a tool. Watch what it can measure.' : JOBS[names[held]][1];
  fitted(st, p => {
    const { W, H, tall, ground } = p;
    room(st, p, 'toolroom');
    const hoho = guide(st, p);
    const size = tall ? 56 : Math.min(58, H * 0.21);
    const home = names.map((_, i): [number, number] => [W * (i + 0.5) / 4, H * (tall ? 0.3 : 0.4)]);
    const thingX = W * (tall ? 0.72 : 0.6), toolX = thingX - (tall ? 130 : 120), floor = ground - 4;
    let thing: Piece | undefined;
    const show = (i: number) => {
      thing?.remove();
      thing = st.g(thingX, floor);
      st.thing(JOBS[names[i]][0], tall ? 80 : Math.min(70, H * 0.24), thing);
    };
    const pics = names.map((tool, i) => {
      const e = item(st, ...home[i], TOOL_PIC[tool], size, tool, () => {
        if (held === i) return;
        if (held !== null) void st.go(pics[held], ...home[held], { ms: 450 });
        held = i;
        show(i);
        st.svg.append(e);
        void st.go(e, toolX, floor, { ms: 700 });
        hoho.jump(); ctx.sfx.tick();
        say(words());
      });
      e.setAttribute('data-role', 'scene-pick');
      return e;
    });
    if (held !== null) { show(held); st.place(pics[held], toolX, floor); }
  });
  say(words());
}

// ---------- the measuring stairs: units and converting ----------
export type Stair = [string, string, number?]; // symbol, name, how many of the next one
const STAIR: Record<Family, Stair[]> = { length: [['km', 'kilometre', 1000], ['m', 'metre', 100], ['cm', 'centimetre']], mass: [['kg', 'kilogram', 1000], ['g', 'gram']], capacity: [['l', 'litre', 1000], ['ml', 'millilitre']] };
/** Draws the steps and says where Hoho stands on each one. */
export function stairs(st: Stage2D, list: Stair[]) {
  return list.map(([u, name], i) => {
    const x = 20 + i * 125, y = 110 + i * 60;
    st.piece(`<path d="M${x} 600 V${y} H${x + 125} V600Z" fill="${['#ecd49a', '#e0bd7a', '#c9a88a'][i]}" ${L}/>`, 80 + i * 140);
    tag(st, x + 62, y + 28, u, '#fffdf7', 56);
    st.el('text', { x: x + 62, y: y + 64, 'font-size': 14 }, st.svg, name);
    return { x: x + 40, y };
  });
}
/** Walking down a step breaks every block into many small ones. */
export function blocks(st: Stage2D, x: number, y: number, count: number, parent: Element) {
  const o = st.g(x, y, parent);
  for (let i = 0; i < Math.min(count, 30); i++) st.el('rect', { width: 8, height: 8, rx: 2, fill: '#0F766E' }, st.g((i % 10) * 9 - 40, -Math.floor(i / 10) * 9, o));
  return o;
}

const FAMILIES: [string, string][] = [['length', '📏 Length'], ['mass', '⚖️ Mass'], ['capacity', '🫗 Holds']];

function stairTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  let fam: Family = 'length', here = 0, run = 0;
  const words = () => {
    const list = STAIR[fam];
    return here ? `Smaller unit, so many more of them. 1 ${list[here - 1][1]} is ${list[here - 1][2]} ${list[here][1]}s.` : `One big ${list[0][1]}.`;
  };
  const redraw = fitted(st, p => {
    const { W, tall, ground } = p;
    const mine = ++run, list = STAIR[fam];
    room(st, p, 'treehouse');
    const s = tall ? Math.min(W / 390, (ground - 60) / 232) : Math.min(1.5, (W - 140) / 390, (ground + 12) / 232);
    const mid = tall ? W / 2 : (W - 130) / 2;
    const { g, made: at, page } = layer(st, mid - 207 * s, ground + 16 - 230 * s, s, () => stairs(st, list));
    subs(st, subSpots(p), FAMILIES, fam, next => { fam = next as Family; here = 0; redraw(); say('Tap a step. Hoho walks there.'); }, 116);
    const pip = st.hohoAt(at[here].x, at[here].y, 0.55);
    let busy = false, pile: Element | undefined, label: Element | undefined;
    const put = () => {
      let v = 1;
      for (let i = 0; i < here; i++) v *= list[i][2]!;
      pile?.remove(); label?.remove();
      pile = blocks(st, at[here].x + 20, at[here].y - 62, here ? 30 : 1, g);
      label = tag(st, at[here].x + 30, Math.max(18, at[here].y - 105), `${v.toLocaleString('en-US')} ${list[here][0]}`, '#ffd766', 110, g);
    };
    put();
    const walk = async (to: number) => {
      if (busy || to === here) return;
      busy = true;
      const d = Math.sign(to - here);
      while (here !== to) {
        const next = here + d;
        await st.go(pip, (at[here].x + at[next].x) / 2, Math.min(at[here].y, at[next].y) - 30, { s: 0.55, ms: 250 });
        await st.go(pip, at[next].x, at[next].y, { s: 0.55, ms: 250 });
        if (!st.alive() || mine !== run) return;
        here = next;
        put();
        ctx.sfx.tick();
      }
      busy = false;
      if (here === list.length - 1) st.win(...page(at[here].x, at[here].y - 90));
      say(words());
    };
    list.forEach(([, name], i) => {
      const o = st.g(20 + i * 125, 110 + i * 60, g);
      st.el('rect', { class: 'mi-ring', x: 4, y: 2, width: 117, height: 12, rx: 6 }, o);
      st.el('rect', { width: 125, height: 200 - i * 60, fill: 'transparent' }, o);
      tap(o, `Step ${name}`, () => { void walk(i); });
      o.setAttribute('data-role', 'scene-pick');
    });
    g.append(pip);
  });
  say('Tap a step. Hoho walks there.');
}

// ---------- which is more: two ribbons that unroll ----------
const inSmall = (text: string) => {
  const [v, u] = text.split(' ');
  const c = CONVERT.find(x => x.big === u);
  return c ? { v: Number(v) * c.n, u: c.small } : { v: Number(v), u };
};
/** Two ribbons that unroll to their real length in the same small unit. */
export function ribbons(st: Stage2D, p: Page, two: string[]) {
  const { W, H, tall } = p;
  room(st, p, 'sewing');
  const values = two.map(inSmall), max = Math.max(...values.map(x => x.v));
  const s = Math.min(W / 385, tall ? 1.3 : 1.5, H / 200);
  const { g, made } = layer(st, W / 2 - 182 * s, H * 0.5 - 145 * s, s, () => two.map((text, i) => {
    // One group per ribbon, so a chosen ribbon can glow as a whole.
    const row = st.g(), y = 110 + i * 70, fill = i ? '#8B5CF6' : '#e8413a';
    tag(st, 52, y, text, '#fffdf7', 90, row);
    st.paper(st.el('rect', { x: 104, y: y - 18, width: 34, height: 36, rx: 17, fill }, row));
    return { row, bar: st.paper(st.el('rect', { x: 120, y: y - 9, width: 0, height: 18, rx: 6, fill }, row)) };
  }));
  const label = (i: number) => tag(st, 300, 82 + i * 70, `${values[i].v.toLocaleString('en-US')} ${values[i].u}`, '#ffd766', 100, g);
  return {
    /** `still` shows the ribbons already unrolled (the screen was turned). */
    unroll(still = false) {
      made.forEach(({ bar }, i) => {
        bar.setAttribute('width', String(values[i].v / max * 250));
        if (still) { label(i); return; }
        bar.style.transformBox = 'fill-box';
        st.play(bar, [{ scale: '0 1' }, { scale: '1 1' }], { duration: 1200 });
        void st.wait(1200).then(() => { if (st.alive() && bar.isConnected) label(i); });
      });
    },
    rows: made.map(({ row }, i) => {
      const y = 110 + i * 70;
      st.el('rect', { class: 'mi-ring', x: 8, y: y - 27, width: 136, height: 54, rx: 16 }, row);
      st.el('rect', { x: 0, y: y - 34, width: 200, height: 68, fill: 'transparent' }, row);
      return row;
    }),
  };
}

function ribbonTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  const two = ['1 m', '150 cm'];
  let done = false;
  fitted(st, p => {
    const r = ribbons(st, p, two), pip = guide(st, p);
    r.rows.forEach((row, i) => {
      tap(row, two[i], () => {
        if (done) return;
        done = true;
        r.unroll(); pip.jump(); ctx.sfx.tick();
        say('150 centimetres is longer. 1 metre is 100 centimetres.');
      });
      row.setAttribute('data-role', 'scene-pick');
    });
    if (done) r.unroll(true);
  });
  say('Tap a ribbon to unroll them.');
}

/** Grade 3 plays in mode main. */
export function grade3Topics(ctx: ToyContext): [string, (st: Stage2D, say: Say) => HTMLElement][] {
  const bare = (draw: (st: Stage2D, say: Say) => void) => (st: Stage2D, say: Say) => { draw(st, say); return h('div'); };
  return [
    ['✂️ Break', bare((st, say) => breakTopic(st, ctx, say))],
    ['🌡️ Scales', bare((st, say) => scaleTopic(st, ctx, say))],
    ['🧰 Tools', bare((st, say) => toolTopic(st, ctx, say))],
    ['🚪 How big', bare((st, say) => sizeTopic(st, ctx, say))],
    ['🪜 Stairs', bare((st, say) => stairTopic(st, ctx, say))],
    ['🎀 Which is more', bare((st, say) => ribbonTopic(st, ctx, say))],
  ];
}
