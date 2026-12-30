// Grade 2 Explore in mode main: the same ideas as before, laid out to the shape of the screen.
import type { ToyContext } from '../../../core/types';
import { button, h } from '../../../ui/dom';
import { L } from './art';
import { compareTopicOne, fitted, group, guide, room, type Page } from './grade1';
import { X0, CM, cmx, ruler, seesaw, type Thing } from './props';
import { DIALS, SIZES, countUp, gauge, item, sign, tag, tap } from './rest';
import type { Piece, Stage2D } from './stage';
import { UNIT_NAME } from './words';

type Say = (text: string) => void;

/** Draws `build` in its own little page, moved and scaled; `page` turns its points back into screen points. */
export function layer<T>(st: Stage2D, x: number, y: number, s: number, build: () => T) {
  const made = group(st, `translate(${x} ${y}) scale(${s})`, build);
  return { g: st.svg.lastElementChild as SVGGElement, made, page: (px: number, py: number): [number, number] => [x + px * s, y + py * s] };
}

/** The ruler, as wide as the screen allows, resting just above the floor. */
export function rulerAt<T>(st: Stage2D, p: Page, build: () => T) {
  const s = Math.min((p.W - 16) / 356, 1.8);
  return layer(st, p.W / 2 - 196 * s, p.ground - 36 - 214 * s, s, build);
}

// ---------- Ruler: tap a thing, Hoho walks along it ----------
const LINES: [string, string, number, string][] = [['🖍️', 'crayon', 7, '#EF4444'], ['🐛', 'worm', 4, '#EC4899'], ['🖌️', 'brush', 11, '#8B5CF6']];

function rulerTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  let chosen: number | null = null, run = 0;
  fitted(st, p => {
    const { W, H, tall } = p;
    run++;
    room(st, p, 'toolroom');
    const { g, made: nums, page } = rulerAt(st, p, () => ruler(st, 214));
    const pip = st.hohoAt(cmx(0), 208, 0.6);
    g.append(pip);
    let bar: Piece | undefined, busy = false;
    const lay = (i: number) => {
      const [, , len, color] = LINES[i];
      bar?.remove();
      nums.forEach(t => t.setAttribute('fill', '#78350F'));
      bar = st.g(X0, 176, g);
      st.paper(st.el('rect', { width: len * CM, height: 26, rx: 13, fill: color }, bar));
      g.append(pip);
      return bar;
    };
    const step = (i: number) => {
      nums[i].setAttribute('fill', '#DC2626');
      st.el('text', { x: (i - 0.5) * CM, y: 19, 'font-size': 15, fill: '#fff' }, bar, i);
    };
    const walk = async (n: number) => {
      if (busy) return;
      busy = true;
      chosen = n;
      picks.forEach((e, j) => e.setAttribute('aria-pressed', String(j === n)));
      const [, name, len] = LINES[n], mine = run, on = () => st.alive() && mine === run;
      lay(n);
      void st.go(pip, cmx(0), 130, { s: 0.6, ms: 300 });
      await st.wait(350);
      if (!on()) return;
      say('Start at zero.');
      for (let i = 1; i <= len; i++) {
        await st.go(pip, cmx(i), 170, { s: 0.6, ms: 380 });
        if (!on()) return;
        ctx.sfx.tick();
        step(i);
      }
      st.win(...page(cmx(len), 130));
      pip.mood('happy'); pip.jump();
      say(`The ${name} is ${len} centimetres long.`);
      busy = false;
    };
    const picks = LINES.map(([ch, name], i) => {
      const e = item(st, W * (0.22 + i * 0.28), H * (tall ? 0.3 : 0.34), ch, tall ? 76 : Math.min(72, H * 0.24), name, () => { void walk(i); });
      e.setAttribute('data-role', 'scene-pick');
      e.setAttribute('aria-pressed', String(chosen === i));
      return e;
    });
    if (chosen !== null) { // the screen was turned: show the finished line
      const len = LINES[chosen][2];
      lay(chosen);
      for (let i = 1; i <= len; i++) step(i);
      st.place(pip, cmx(len), 170, 0, 0.6);
    }
  });
  say('Tap a thing. Hoho will walk along it.');
}

// ---------- Mass: pull the block, the small stone goes down ----------
/** Two things held up by blocks on a seesaw. drop() lets the heavier side go down. */
export function held(st: Stage2D, p: Page, pair: Thing[]) {
  const k = p.tall ? 1.2 : Math.min(1.5, p.H / 260);
  const { made, page } = layer(st, p.W / 2 - 200 * k, p.ground + 18 - 252 * k, k, () => {
    const see = seesaw(st);
    see.put(see.left, pair[0]);
    see.put(see.right, pair[1]);
    const blocks = [52, 324].map(x => st.paper(st.el('rect', { x, y: 196, width: 24, height: 58, rx: 6, fill: '#b96a30' })));
    return { see, blocks };
  });
  return {
    see: made.see, page,
    drop() { made.blocks.forEach(b => b.remove()); made.see.tilt(Math.sign(pair[1][2] - pair[0][2])); },
  };
}

function massTopic(st: Stage2D, ctx: ToyContext, say: Say, again: () => void) {
  let done = false;
  fitted(st, p => {
    const { W, H } = p;
    room(st, p, 'shop');
    const scales = held(st, p, [['🎈', 'balloon', 1], ['🪨', 'stone', 3]]), pip = guide(st, p);
    const againSign = () => sign(st, W / 2, H * 0.12 + 20, '↻ Again', again, 130);
    if (done) { scales.drop(); againSign(); return; }
    const pull = () => {
      if (done) return;
      done = true;
      scales.drop(); pip.jump(); ctx.sfx.tick();
      say('The small stone has more stuff inside. More mass!');
      againSign();
    };
    for (const x of [64, 336]) {
      const o = st.g(...scales.page(x, 225));
      st.el('rect', { class: 'mi-ring', x: -30, y: -44, width: 60, height: 88, rx: 14 }, o);
      st.el('rect', { x: -36, y: -48, width: 72, height: 96, fill: 'transparent' }, o);
      tap(o, 'Pull the block', pull);
      o.setAttribute('data-role', 'scene-pick');
    }
  });
  say('Big does not always mean heavy. Tap a block to pull it!');
}

// ---------- Scales: tap the water gauge ----------
function scaleTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  const d = DIALS.ml2;
  let v = d.step * 3, run = 0;
  fitted(st, p => {
    const { W, tall, ground } = p;
    const mine = ++run;
    room(st, p, 'lab');
    const s = Math.min(tall ? 1.15 : 1.5, (ground - (tall ? 90 : 8)) / 246);
    const { g, made: sc, page } = layer(st, W / 2 - (tall ? 210 : 190) * s, ground - 4 - 266 * s, s, () => gauge(st, d));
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
      say(`${v} ${UNIT_NAME.ml.name}s`);
    };
    const hit = st.el('rect', { x: 120, y: 26, width: 150, height: 236, fill: 'transparent' }, g);
    tap(hit, 'Gauge. Arrow keys move the level.', ev => {
      const e = ev as MouseEvent, m = g.getScreenCTM?.();
      const at = m && e.clientX ? new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()) : null;
      void to(at ? Math.round((250 - at.y) / 210 * d.max / d.step) * d.step : v + d.step);
    });
    hit.addEventListener('keydown', ev => { const k = (ev as KeyboardEvent).key; if (k === 'ArrowUp') void to(v + d.step); if (k === 'ArrowDown') void to(v - d.step); });
    const [hx, hy] = tall ? [W / 2, page(0, 26)[1] - 50] : [page(345, 0)[0], page(0, 60)[1]];
    sign(st, hx, hy, '➗ Half', async () => { await to(50); if (mine === run) say('Half of 100 is 50 millilitres.'); }, 100);
  });
  say('Tap the gauge, high or low!');
}

// ---------- How big: a thing and the right unit ----------
export function sizeTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  let chosen: typeof SIZES[number] | undefined;
  const words = () => chosen
    ? `The ${chosen.name} is about ${chosen.v} ${chosen.u === 'm' ? 'metres' : 'centimetres'}.`
    : 'Tap a thing on top. How big is it?';
  const redraw = fitted(st, p => {
    const { W, H, tall, ground } = p;
    room(st, p, 'street');
    const shown = chosen ?? SIZES[2];
    const z = tall ? Math.min(2, H * 0.24 / 90) : Math.min(1.6, H / 240);
    const big = st.g(W / 2, ground - 34);
    st.thing(shown.ch, 64 * shown.k * z, big);
    st.play(big.firstElementChild!, [{ scale: '1 0' }, { scale: '1 1' }], { duration: 500, fill: 'backwards' });
    const pip = guide(st, p);
    SIZES.forEach((x, i) => {
      const e = item(st, W * (0.14 + i * 0.24), H * (tall ? 0.2 : 0.26), x.ch, tall ? 58 : Math.min(58, H * 0.19), x.name, () => { chosen = x; ctx.sfx.tick(); redraw(); say(words()); });
      e.setAttribute('data-role', 'scene-pick');
      e.setAttribute('aria-pressed', String(x === chosen));
    });
    if (!chosen) return;
    const count = Math.min(chosen.v, 10), span = Math.min(W * 0.7, 340), w = span / count;
    for (let i = 0; i < count; i++) {
      const m = st.g((W - span) / 2 + i * w, ground - 12);
      st.paper(st.el('rect', { x: 0, y: -12, width: w - 3, height: 20, rx: 4, fill: i % 2 ? '#ffd766' : '#f9a23c' }, m));
      st.play(m.firstElementChild!, [{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: i * 120, fill: 'backwards' });
    }
    tag(st, W / 2, ground + 30, `${chosen.v} ${chosen.u}`, '#ffd766', 90);
    pip.jump();
  });
  say(words());
}

// ---------- Stairs: a step down breaks a metre into centimetres ----------
const STEPS = [['m', 'metre'], ['cm', 'centimetre']];

function stairTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  let here = 0, run = 0;
  const words = () => here ? 'Smaller unit, so many more of them. 1 metre is 100 centimetres.' : 'One big metre.';
  fitted(st, p => {
    const { W, H, tall, ground } = p;
    const mine = ++run;
    room(st, p, 'treehouse');
    const s = tall ? Math.min(1.45, W / 270) : Math.min(1.6, H / 270);
    const at = [0, 1].map(i => ({ x: 60 + i * 125, y: 110 + i * 60 }));
    const { g, page } = layer(st, W / 2 - 145 * s, ground + 16 - 230 * s, s, () => STEPS.forEach(([u, name], i) => {
      const x = 20 + i * 125, y = 110 + i * 60;
      st.piece(`<path d="M${x} 600 V${y} H${x + 125} V600Z" fill="${['#ecd49a', '#e0bd7a'][i]}" ${L}/>`, 80 + i * 140);
      tag(st, x + 62, y + 28, u, '#fffdf7', 56);
      st.el('text', { x: x + 62, y: y + 64, 'font-size': 14 }, st.svg, name);
    }));
    const pip = st.hohoAt(at[here].x, at[here].y, 0.55);
    g.append(pip);
    let pile: Element | undefined, label: Element | undefined, busy = false;
    const put = () => {
      pile?.remove(); label?.remove();
      const o = pile = st.g(at[here].x + 20, at[here].y - 62, g);
      for (let i = 0; i < (here ? 30 : 1); i++) st.el('rect', { width: 8, height: 8, rx: 2, fill: '#0F766E' }, st.g((i % 10) * 9 - 40, -Math.floor(i / 10) * 9, pile));
      label = tag(st, at[here].x + 30, at[here].y - 105, here ? '100 cm' : '1 m', '#ffd766', 110, g);
      return o;
    };
    put();
    const walk = async (to: number) => {
      if (busy || to === here) return;
      busy = true;
      await st.go(pip, (at[here].x + at[to].x) / 2, Math.min(at[here].y, at[to].y) - 30, { s: 0.55, ms: 250 });
      await st.go(pip, at[to].x, at[to].y, { s: 0.55, ms: 250 });
      if (!st.alive() || mine !== run) return;
      here = to;
      put();
      ctx.sfx.tick();
      if (here) st.win(...page(at[1].x, at[1].y - 90));
      busy = false;
      say(words());
    };
    STEPS.forEach(([, name], i) => {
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

/** Grade 2 plays in mode main: scenes shaped to the screen, with nothing but pictures to tap. */
export function grade2Topics(ctx: ToyContext, again: () => void): [string, (st: Stage2D, say: Say) => HTMLElement][] {
  const bare = (draw: (st: Stage2D, say: Say) => void) => (st: Stage2D, say: Say) => { draw(st, say); return h('div'); };
  return [
    ['📏 Ruler', bare((st, say) => rulerTopic(st, ctx, say))],
    ['🐘 Compare', (st, say) => compareTopicOne(st, ctx, say, again)],
    ['⚖️ Mass', bare((st, say) => massTopic(st, ctx, say, again))],
    ['🌡️ Scales', bare((st, say) => scaleTopic(st, ctx, say))],
    ['🚪 How big', bare((st, say) => sizeTopic(st, ctx, say))],
    ['🪜 Stairs', bare((st, say) => stairTopic(st, ctx, say))],
  ];
}
