// Grade 3 Challenge in mode main. The pictures in the scene are the buttons, and every drawing is
// made again from what the child did, so turning the device keeps the answer.
// Reading a scale and guessing a size play the same as in grade 2 (grade2Challenge.ts).
import type { ToyContext } from '../../../core/types';
import type { MeasureQuestion } from '../../../packs/math/measureIt';
import { fitted, guide, room } from './grade1';
import { layer } from './grade2';
import { cheer, choice, game, pickable, press, signs, sizeGuess, type Hoho, type Maker } from './grade2Challenge';
import { TOOL_PIC, blocks, ribbons, stairs, type Stair } from './grade3';
import { item, sign, tag, tap } from './rest';
import type { Piece } from './stage';
import { CONVERT, UNIT_NAME } from './words';

// ---------- which tool ----------
const JOB_PIC: Record<string, string> = {
  'how long a desk is': '📏', 'how tall you are': '🚪', 'how wide a book is': '📖',
  'how heavy a bag is': '🎒', 'how heavy an apple is': '🍎', 'how heavy a cat is': '🐈',
  'how much water a bottle holds': '🍼', 'how much juice is in a jug': '🧃', 'how much milk is in a cup': '☕',
  'how hot the weather is': '☀️', 'how hot a drink is': '☕', 'how cold a fridge is': '🧊',
};

const chooseTool: Maker = (st, q, ctx) => {
  const job = q.prompt.replace(/^Which tool measures (.*)\?$/, '$1');
  let pick: string | null = null, hoho: Hoho, thing: Piece, seat: [number, number] = [100, 250];
  let pics = new Map<string, Piece>(), spots = new Map<string, [number, number]>();
  const select = (name: string) => { pick = name; pics.forEach((e, n) => press(e, n === name)); };
  const choose = (name: string) => {
    if (pick === name) return;
    if (pick) void st.go(pics.get(pick)!, ...spots.get(pick)!, { ms: 450 });
    select(name);
    const e = pics.get(name)!;
    st.svg.append(e);
    ctx.sfx.tick();
    hoho.mood('calm'); hoho.jump();
    void st.go(e, ...seat, { ms: 600, ease: 'cubic-bezier(.45,-0.35,.55,1)' });
  };
  const sit = (name: string) => {
    select(name);
    const e = pics.get(name)!;
    st.svg.append(e);
    st.place(e, ...seat);
  };
  fitted(st, p => {
    const { W, H, tall, ground } = p;
    room(st, p, 'toolroom');
    hoho = guide(st, p);
    thing = st.g(W / 2 + (tall ? 70 : 50), ground - 4);
    st.thing(JOB_PIC[job], tall ? Math.min(100, H * 0.19) : Math.min(90, H * 0.3), thing);
    seat = [W / 2 - (tall ? 70 : 90), ground - 4];
    pics = new Map(); spots = new Map();
    q.options.forEach((name, i) => {
      const at: [number, number] = [W * (i + 0.5) / q.options.length, H * 0.3];
      const e = pickable(item(st, ...at, TOOL_PIC[name], tall ? 56 : Math.min(58, H * 0.21), name, () => choose(name)));
      press(e, pick === name);
      spots.set(name, at); pics.set(name, e);
    });
    if (pick) sit(pick);
  });
  return game(() => pick, async ok => {
    const e = pics.get(pick!)!, [x, y] = seat;
    await st.go(e, x + (ok ? 60 : 20), y - 20, { r: ok ? 0 : 35, ms: 500 });
    if (!st.alive()) return;
    if (ok) st.win(thing._p[0], thing._p[1] - 80, hoho);
    else { hoho.mood('hmm'); await st.go(e, x, y); }
  }, () => sit(q.target));
};

// ---------- how many small units: walk down a step ----------
const convert: Maker = (st, q, ctx) => {
  const [, small, count, big] = q.prompt.match(/How many (\w+) are in (\d+) (\w+)\?/)!;
  const unit = CONVERT.find(x => x.big === big && x.small === small)!, k = Number(count);
  const step = (u: string): Stair => [u, UNIT_NAME[u as 'm'].name];
  const c = choice(q, ctx);
  let broken = false, hoho: Hoho, at: [number, number] = [200, 100];
  let walk: () => Promise<void> = async () => {}, stack: (i: number) => void = () => {};
  fitted(st, p => {
    const { W, H, tall, ground } = p;
    room(st, p, 'treehouse');
    const top = tall && q.options.length > 3 ? 150 : 80;
    const s = Math.min(1.5, W / 300, (ground + 16 - top) / 232);
    const { g, made: steps } = layer(st, W / 2 - 160 * s, ground + 16 - 230 * s, s, () => stairs(st, [step(big), step(small)]));
    const pip = hoho = st.hohoAt(steps[0].x, steps[0].y, 0.55);
    g.append(pip);
    blocks(st, steps[0].x + 20, steps[0].y - 60, k, g);
    tag(st, steps[0].x + 30, steps[0].y - 95, `${k} ${big}`, '#ffd766', 90, g);
    stack = i => {
      blocks(st, steps[1].x - 16, steps[1].y - 20 - i * 28, 30, g);
      tag(st, steps[1].x + 71, steps[1].y - 30 - i * 28, `${i * unit.n}`, '#fffdf7', 76, g);
    };
    walk = async () => {
      await st.go(pip, (steps[0].x + steps[1].x) / 2, steps[0].y - 30, { s: 0.55, ms: 300 });
      await st.go(pip, steps[1].x, steps[1].y, { s: 0.55, ms: 300 });
    };
    signs(st, p, c, q.options, o => `${o} ${small}`);
    if (broken) { st.place(pip, steps[1].x, steps[1].y, 0, 0.55); for (let i = 1; i <= k; i++) stack(i); }
    at = [W / 2, H * 0.4];
  });
  return game(c.get, async ok => {
    if (!broken) {
      await walk();
      for (let i = 1; i <= k && st.alive() && !broken; i++) {
        stack(i);
        ctx.sfx.tick();
        await st.wait(600);
      }
      broken = true;
    }
    if (st.alive()) cheer(st, ok, at, hoho);
  }, () => { c.set(q.target); broken = true; for (let i = 1; i <= k; i++) stack(i); });
};

// ---------- which is more: two different units ----------
const unitCompare: Maker = (st, q, ctx) => {
  const c = choice(q, ctx);
  let done = false, hoho: Hoho, unroll = () => {}, at: [number, number] = [200, 80];
  fitted(st, p => {
    const r = ribbons(st, p, q.options);
    hoho = guide(st, p);
    c.show(r.rows.map((row, i) => tap(row, q.options[i], c.tap(q.options[i]))));
    unroll = () => { done = true; r.unroll(); };
    at = [p.W / 2, p.H * 0.25];
    if (done) r.unroll(true);
  });
  return game(c.get, async ok => {
    if (!done) unroll();
    await st.wait(1300);
    if (st.alive()) cheer(st, ok, at, hoho);
  }, () => { c.set(q.target); unroll(); });
};

// ---------- Panda's order: put weights on the pan ----------
const order: Maker = (st, q, ctx) => {
  const { parts, unit, big, ch } = q.order!;
  const label = (n: number) => n >= 1000 ? `1 ${big}` : `${n} ${unit}`;
  let on: number[] = [], items: Piece[] = [], shown = false;
  let hoho: Hoho, guest: Piece, home: [number, number] = [350, 215];
  let draw: (drop: boolean) => void = () => {}, reveal = () => {};
  const total = () => on.reduce((a, b) => a + b, 0);
  const add = (n: number) => { if (on.length >= 12) return; on.push(n); shown = false; draw(true); ctx.sfx.tick(); };
  fitted(st, p => {
    const { W, tall, ground } = p;
    room(st, p, 'shop');
    parts.forEach((n, i) => pickable(sign(st, W * (0.2 + i * 0.3), 46, `+ ${label(n)}`, () => add(n), 100)));
    home = [W - 44, ground + 4];
    guest = st.g(...home);
    st.thing('🐼', 60, guest);
    const bubble = st.g(W - 90, tall ? 124 : 110);
    st.paper(st.el('rect', { x: -84, y: -30, width: 168, height: 56, rx: 20, fill: '#fff' }, bubble));
    st.el('text', { y: 6, 'font-size': 18 }, bubble, `${ch} ${q.given}`);
    const x = W * 0.42;
    const pan = st.g(x, ground - 14);
    st.el('rect', { x: -90, y: 0, width: 180, height: 12, rx: 6, fill: '#94A3B8' }, pan);
    st.el('rect', { x: x - 50, y: ground + 8, width: 100, height: 30, rx: 8, fill: '#1f5566' });
    // The display stays covered until Check: adding up is the child's job.
    const screen = st.el('text', { x, y: ground + 30, 'font-size': 20, fill: '#fff' }, st.svg, '? ? ?');
    hoho = guide(st, p);
    items = [];
    draw = drop => {
      screen.textContent = shown ? `${total()} ${unit}` : '? ? ?';
      items.forEach(e => e.remove());
      items = on.map((n, i) => {
        const w = n >= 1000 ? 74 : n >= 250 ? 52 : 38, e = st.g(-64 + i % 4 * 44, -22 - Math.floor(i / 4) * 42, pan);
        st.paper(e);
        st.el('rect', { x: -w / 2 + 4, y: -18, width: w - 8, height: 40, rx: 10, fill: '#0F766E' }, e);
        st.el('text', { y: 7, 'font-size': 14, fill: '#fff' }, e, label(n));
        return tap(e, `Take off ${label(n)}`, () => { on.splice(i, 1); shown = false; draw(false); }) as Piece;
      });
      const last = items.at(-1);
      if (drop && last) { const [lx, ly] = last._p; st.place(last, lx, ly - 160); void st.go(last, lx, ly, { ms: 420, ease: 'cubic-bezier(.5,0,.9,.6)' }); }
    };
    reveal = () => { shown = true; screen.textContent = `${total()} ${unit}`; };
    draw(false);
  });
  return game(() => on.length ? `${total()} ${unit}` : null, async ok => {
    reveal();
    if (ok) { await st.go(guest, home[0] - 20, home[1] - 10); if (st.alive()) st.win(home[0] - 40, home[1] - 90, hoho); }
    else { hoho.mood('hmm'); await st.go(guest, ...home, { r: total() < parseInt(q.target, 10) ? -14 : 14 }); }
  }, () => {
    let left = parseInt(q.target, 10);
    on = [];
    for (const n of parts) while (left >= n) { on.push(n); left -= n; }
    draw(false);
    reveal();
  });
};

export const GRADE3_GAMES = { chooseTool, bestUnit: sizeGuess(unit => unit), convert, unitCompare, order };
