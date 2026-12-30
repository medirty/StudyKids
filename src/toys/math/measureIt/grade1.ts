// Grade 1 Explore in mode main: every scene is laid out to the shape of the screen, and the
// pictures in it are the buttons. A turned tablet redraws the scene and keeps what the child did.
import type { ToyContext } from '../../../core/types';
import { button, h } from '../../../ui/dom';
import { line, seesaw, tank } from './props';
import { FAM, SETS, item, measureTwo, sign, tag, tap } from './rest';
import type { Piece, Stage2D } from './stage';
import type { Family } from './words';

type Say = (text: string) => void;
export interface Page { W: number; H: number; tall: boolean; ground: number; all: { x: number; y: number; width: number; height: number } }

/** Draws now, and again only when the shape of the screen really changes (not when the address bar hides). */
export function fitted(st: Stage2D, draw: (p: Page) => void): () => void {
  let drawn = 0; // width / height of the last drawing
  const paint = (force: boolean) => {
    const cw = st.root.clientWidth || 400, ch = st.root.clientHeight || 300;
    if (!force && drawn && Math.abs(cw / ch / drawn - 1) < 0.25) return;
    drawn = st.root.clientWidth ? cw / ch : 0; // 0: not on screen yet, so the first real size draws again
    st.svg.querySelectorAll(':scope > :not(defs)').forEach(e => e.remove());
    const tall = ch > cw * 0.9;
    const W = tall ? 400 : Math.max(520, Math.round(280 * cw / ch));
    const H = tall ? Math.round(400 * ch / cw) : Math.round(W * ch / cw);
    st.svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    draw({ W, H, tall, ground: H * (tall ? 0.77 : 0.82), all: { x: -900, y: -900, width: W + 1800, height: H + 1800 } });
  };
  st.root.classList.add('mi-fit');
  paint(true);
  if (typeof ResizeObserver === 'function') {
    const watch = new ResizeObserver(() => { if (st.alive()) paint(false); else watch.disconnect(); });
    watch.observe(st.root);
  }
  return () => paint(true);
}

/** Whatever `build` draws is moved into one group with this transform. */
export function group<T>(st: Stage2D, transform: string, build: () => T): T {
  const before = st.svg.children.length;
  const result = build();
  const g = st.el('g', { transform });
  g.append(...[...st.svg.children].slice(before, -1));
  return result;
}

const wash = (st: Stage2D, p: Page) => st.el('rect', { ...p.all, fill: '#fffaf0', opacity: 0.6 });

export function park(st: Stage2D, p: Page) {
  const { W, H, tall, ground } = p;
  st.el('rect', { ...p.all, fill: '#c9ecf7' });
  st.paper(st.el('circle', { cx: W - 44, cy: H * 0.07 + 20, r: 24, fill: '#ffcf5a' }));
  for (const [x, y] of [[W * 0.14, H * 0.09], [W * 0.56, H * 0.05]]) st.paper(st.el('path', { d: `M${x - 18} ${y + 8} c-14 0 -10 -22 6 -18 c2 -20 34 -20 36 0 c20 -8 28 18 8 18z`, fill: '#fffdf7' }));
  const hill = (y: number, h: number, fill: string) => st.el('path', { d: `M-400 ${y} ` + Array.from({ length: Math.ceil((W + 800) / 200) }, (_, i) => `q100 ${i % 2 ? -h : -h / 3} 200 0`).join(' ') + `V${H + 900}H-400Z`, fill, stroke: '#3a2a24', 'stroke-width': 2 });
  hill(ground - (tall ? 90 : 55), 44, '#b5e39a');
  hill(ground - (tall ? 34 : 20), 30, '#8fd06e');
  st.el('rect', { x: -900, y: ground, width: W + 1800, height: H + 900, fill: '#86c763' });
  wash(st, p);
}

/** One of the older settings: wall and floor fill the screen, its drawings stand on the floor. */
export function room(st: Stage2D, p: Page, key: string) {
  const [wall, floor, art] = SETS[key], s = Math.min(p.W / 400, p.ground / 230);
  st.el('rect', { ...p.all, fill: wall });
  st.el('rect', { x: -900, y: p.ground, width: p.W + 1800, height: p.H + 900, fill: floor });
  st.el('g', { transform: `translate(${(p.W - 400 * s) / 2} ${p.ground - 250 * s}) scale(${s})` }).innerHTML = art;
  wash(st, p);
}

export const guide = (st: Stage2D, p: Page, x = p.tall ? 52 : p.W * 0.07 + 20) =>
  st.hohoAt(x, p.H - 8, p.tall ? Math.max(0.55, Math.min(1, (p.H - p.ground - 12) / 105)) : 0.75);

// ---------- Heavy: friends fly onto the seesaw ----------
const ON = 0.82; // a little smaller on the plank

export function heavyTopic(st: Stage2D, ctx: ToyContext, say: Say, friends: [string, string, number][]) {
  let on: number[] = [];
  const bare = (i: number) => friends[i][1].replace(/^(a|an) /, '');
  const told = () => {
    if (!on.length) return 'Drop two friends on the seesaw!';
    if (on.length === 1) return 'Down it goes! Add one more.';
    return `The ${bare(friends[on[1]][2] > friends[on[0]][2] ? on[1] : on[0])} is heavier!`;
  };
  fitted(st, p => {
    const { W, H, tall, ground } = p;
    park(st, p);
    const k = tall ? 1.2 : 1;
    const top = ground + 18 - 252 * k;
    const see = group(st, `translate(${W / 2 - 200 * k} ${top}) scale(${k})`, () => seesaw(st));
    const sides = [see.left, see.right];
    const hoho = guide(st, p);
    const size = tall ? Math.min(72, H * 0.115) : Math.min(62, H * 0.23);
    const spots = tall
      ? [[68, 0.21], [200, 0.23], [332, 0.21], [112, 0.42], [288, 0.42]].map(([x, y]) => [x, H * y])
      : friends.map((_, i) => [W * (0.14 + i * 0.18), H * (i % 2 ? 0.36 : 0.3)]);
    const pics = friends.map((f, i) => {
      const e = item(st, spots[i][0], spots[i][1], f[0], size, bare(i), () => { void drop(i); });
      e.setAttribute('data-role', 'scene-pick');
      return e;
    });
    const bob = (i: number, yes: boolean) => pics[i].children[1].classList.toggle('mi-bob', yes);

    let angle = 0; // how far the plank leans, in degrees
    const lean = (d: number) => { angle = d * 15; see.tilt(d); };
    const balance = () => on.length < 2 ? (on.length ? -1 : 0) : Math.sign(friends[on[1]][2] - friends[on[0]][2]);
    /** Where the end of the plank is on the page. */
    const end = (side: number) => {
      const a = angle * Math.PI / 180, x = side ? 105 : -105, y = -12;
      return [W / 2 + (x * Math.cos(a) - y * Math.sin(a)) * k, top + (196 + x * Math.sin(a) + y * Math.cos(a)) * k];
    };
    const seat = (i: number, side: number) => { bob(i, false); sides[side].append(pics[i]); st.place(pics[i], 0, 0, 0, ON / k); };

    let busy = false;
    async function drop(i: number) {
      if (busy || on.includes(i)) return;
      busy = true;
      if (on.length > 1) { // the old pair flies home first
        const back = on.map((j, side) => {
          const [x, y] = end(side), e = pics[j];
          st.svg.append(e);
          st.place(e, x, y, angle, ON);
          return st.go(e, spots[j][0], spots[j][1], { ms: 450, ease: 'ease-in-out' }).then(() => bob(j, true));
        });
        on = [];
        lean(0);
        await Promise.all(back);
      }
      const side = on.length, [x, y] = end(side);
      on = [...on, i];
      bob(i, false);
      st.svg.append(pics[i]);
      await st.go(pics[i], x, y, { r: angle, s: ON, ms: 600, ease: 'cubic-bezier(.45,-0.35,.55,1)' });
      if (!st.alive() || !pics[i].isConnected) return;
      seat(i, side);
      st.play(pics[i].children[1], [{ scale: '1.2 .8' }, { scale: '1 1' }], { duration: 240 });
      lean(balance()); hoho.mood('wow'); hoho.jump(); ctx.sfx.tick();
      say(told());
      busy = false;
    }

    on.forEach(seat);
    if (on.length) lean(balance());
  });
  say(told());
}

// ---------- Long: feed a caterpillar and it grows ----------
export function longTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  const len = [2, 4], colors = ['#16A34A', '#F59E0B'], names = ['green', 'orange'];
  let fed = false;
  const words = () => !fed ? 'Feed the caterpillars. Watch them grow!'
    : len[0] === len[1] ? 'Now they are the same length.' : `The ${names[len[0] > len[1] ? 0 : 1]} one is longer.`;
  fitted(st, p => {
    const { W, H, tall } = p;
    park(st, p);
    const k = tall ? 1.12 : Math.min(1.5, (W - 120) / 300);
    const x0 = tall ? 34 : (W - 330 * k) / 2;
    const hoho = guide(st, p, tall ? 52 : W - 56);
    let busy = false;
    [0, 1].forEach(i => {
      const row = st.g();
      st.place(row, x0, H * (tall ? [0.34, 0.54] : [0.36, 0.66])[i], 0, k);
      let leaf: Piece | undefined;
      const paint = () => {
        row.replaceChildren(line(st, 0, 0, len[i], colors[i], 'worm'));
        const head = len[i] * 30 + 4;
        st.el('rect', { x: -20, y: -32, width: head + 86, height: 60, fill: 'transparent' }, row);
        leaf = undefined;
        if (len[i] > 8) return; // fully grown
        leaf = st.g(head + 48, 8, row);
        st.thing('🍃', 30, st.el('g', { class: 'mi-bob' }, leaf));
      };
      paint();
      row.classList.add('tm-pick');
      row.setAttribute('data-role', 'scene-pick');
      tap(row, `Feed the ${names[i]} caterpillar`, async () => {
        if (busy || !leaf) return;
        busy = true;
        await st.go(leaf, len[i] * 30 + 4, 0, { r: 220, ms: 500, ease: 'ease-in' });
        if (!st.alive() || !row.isConnected) return;
        len[i]++; fed = true;
        paint();
        busy = false;
        hoho.jump(); ctx.sfx.tick();
        say(words());
      });
    });
  });
  say(words());
}

// ---------- Holds: pour water in and out ----------
const WATER = ['Empty. The fish is waiting.', 'A little water.', 'Half full.', 'Nearly full.', 'Full! Swim, fish, swim!'];

export function holdsTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  let level = 0, poured = false;
  const words = () => poured ? WATER[level] : 'Pour water. The fish wants to swim!';
  fitted(st, p => {
    const { W, H, tall, ground } = p;
    park(st, p);
    const k = tall ? Math.min(1.7, H * 0.5 / 150) : Math.min(1.5, H * 0.58 / 150);
    const left = W / 2 - 38 * k, top = ground - 6 - 150 * k;
    const set = group(st, `translate(${left} ${top}) scale(${k})`, () => tank(st, 0, 0, 150, 4));
    const hoho = guide(st, p);
    set(level);
    const handle = (x: number, y: number, ch: string, name: string, d: number) => {
      const e = item(st, x, y, ch, 62, name, () => {
        level = Math.max(0, Math.min(4, level + d)); poured = true;
        set(level);
        hoho.mood(level === 4 ? 'happy' : level ? 'wow' : 'calm');
        ctx.sfx.tick();
        if (level === 4) st.win(W / 2, top, hoho);
        say(words());
      });
      e.setAttribute('data-role', 'scene-pick');
      tag(st, x, y + 28, name);
    };
    const side = tall ? 62 : 38 * k + 90;
    handle(tall ? side : W / 2 - side, top + 50 * k, '🚰', 'Pour', 1);
    handle(tall ? W - side : W / 2 + side, ground - 44, '🪣', 'Tip out', -1);
  });
  say(words());
}

// ---------- Compare: pick two things ----------
export function compareTopicOne(st: Stage2D, ctx: ToyContext, say: Say, again: () => void): HTMLElement {
  const fams: [Family, string][] = [['length', '📏 Length'], ['mass', '⚖️ Mass'], ['capacity', '🫗 Holds']];
  let fam: Family = 'length', two: number[] = [];
  const words = () => {
    if (two.length < 2) return two.length ? 'Now tap another one.' : 'Tap two things to compare.';
    const set = FAM[fam].set, big = set[two[0]][2] > set[two[1]][2] ? set[two[0]] : set[two[1]];
    return `The ${big[1]} ${fam === 'capacity' ? 'holds more.' : `is ${FAM[fam].ask}.`}`;
  };
  const redraw = fitted(st, p => {
    const { W, H, tall, ground } = p;
    room(st, p, FAM[fam].bg);
    const set = FAM[fam].set;
    if (two.length === 2) {
      const s = tall ? Math.min(W / 400, H / 300) * 1.05 : Math.min(W / 400, (ground - 20) / 200);
      group(st, `translate(${(W - 400 * s) / 2} ${ground - 262 * s}) scale(${s})`, () => measureTwo(st, fam, two.map(i => set[i])));
      sign(st, tall ? W / 2 : W - 76, H * 0.12 + 20, '↻ Again', again, 130);
      return;
    }
    const size = tall ? Math.min(78, H * 0.16) : Math.min(84, H * 0.3);
    const spots = tall
      ? [[108, H * 0.42], [292, H * 0.42], [200, ground - 4]]
      : [0.22, 0.5, 0.78].map(x => [W * x, ground - 4]);
    set.forEach((t, i) => {
      const e = item(st, spots[i][0], spots[i][1], t[0], size + i * 6, t[1], () => {
        if (two.includes(i) || two.length > 1) return;
        two = [...two, i];
        e.setAttribute('aria-pressed', 'true');
        ctx.sfx.tick();
        if (two.length === 2) redraw();
        say(words());
      });
      e.classList.add('tm-pick');
      e.setAttribute('data-role', 'scene-pick');
      e.setAttribute('aria-pressed', String(two.includes(i)));
    });
  });
  const subs = fams.map(([f, name]) => button(name, () => open(f), 'bg-white border-2 border-slate-300 text-slate-700 text-lg min-h-14 !px-2', 'scene-sub'));
  const mark = () => subs.forEach((b, i) => b.setAttribute('aria-pressed', String(fams[i][0] === fam)));
  function open(f: Family) { fam = f; two = []; mark(); redraw(); say(words()); }
  mark();
  say(words());
  // The page shrinks once the buttons below are in place, so draw again to that size (browser only).
  if (typeof ResizeObserver === 'function') queueMicrotask(() => { if (st.alive()) redraw(); });
  return h('div', { class: 'grid grid-cols-3 gap-2' }, ...subs);
}

// ---------- Tools: a tool flies to what it measures ----------
const TOOLS: [tool: string, pic: string, thing: string, text: string][] = [
  ['ruler', '📏', '✏️', 'A ruler tells how long the pencil is.'],
  ['scales', '⚖️', '🐈', 'Scales tell how heavy the cat is.'],
  ['measuring jug', '🫗', '🧃', 'A measuring jug tells how much juice there is.'],
];

export function toolsTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  let held: number | null = null;
  const words = () => held === null ? 'Tap a tool. Watch what it can measure.' : TOOLS[held][3];
  fitted(st, p => {
    const { W, H, tall, ground } = p;
    room(st, p, 'toolroom');
    const hoho = guide(st, p);
    const size = tall ? 64 : Math.min(58, H * 0.21);
    const home = TOOLS.map((_, i) => [W * (0.2 + i * 0.3), H * (tall ? 0.3 : 0.4)]);
    const thingX = W * (tall ? 0.72 : 0.6), toolX = thingX - (tall ? 130 : 120), floor = ground - 4;
    let thing: Piece | undefined;
    const show = (i: number) => {
      thing?.remove();
      thing = st.g(thingX, floor);
      st.thing(TOOLS[i][2], tall ? 80 : Math.min(70, H * 0.24), thing);
    };
    const pics = TOOLS.map(([tool, pic], i) => {
      const e = item(st, home[i][0], home[i][1], pic, size, tool, () => {
        if (held === i) return;
        if (held !== null) void st.go(pics[held], home[held][0], home[held][1], { ms: 450 });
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

// ---------- How full: three tanks ----------
const FULL: [string, number, string][] = [['empty', 0, 'Empty. No water at all.'], ['half full', 2, 'Half full. Water up to the middle.'], ['full', 4, 'Full. Water up to the top!']];

export function howFullTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  let chosen: number | null = null;
  const words = () => chosen === null ? 'Tap a fish tank. How full is it?' : FULL[chosen][2];
  fitted(st, p => {
    const { W, H, tall, ground } = p;
    room(st, p, 'pond');
    const k = tall ? Math.min(1.35, H * 0.5 / 150) : Math.min(1.5, H * 0.58 / 150);
    const base = ground - (tall ? 52 : 6); // room under the labels for Hoho
    const hoho = st.hohoAt(tall ? 46 : W * 0.07 + 20, H - 6, tall ? Math.max(0.45, Math.min(0.8, (H - ground - 20) / 105)) : 0.75);
    FULL.forEach(([name, level], i) => {
      const x = W * (tall ? [0.18, 0.5, 0.82] : [0.24, 0.5, 0.76])[i];
      group(st, `translate(${x - 38 * k} ${base - 150 * k}) scale(${k})`, () => tank(st, 0, 0, 150, 4))(level);
      tag(st, x, base + 26, name, '#fffdf7', 100);
      const o = st.g(x, base);
      st.el('rect', { x: -55, y: -150 * k - 10, width: 110, height: 150 * k + 54, fill: 'transparent' }, o);
      o.classList.add('tm-pick');
      o.setAttribute('data-role', 'scene-pick');
      tap(o, name, () => { chosen = i; hoho.jump(); ctx.sfx.tick(); say(words()); });
    });
  });
  say(words());
}
