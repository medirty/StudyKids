// Grade 2 Challenge in mode main. The pictures in the scene are the buttons, and every drawing is
// made again from what the child did, so turning the device keeps the answer.
import type { ToyContext } from '../../../core/types';
import type { MeasureQuestion } from '../../../packs/math/measureIt';
import { h } from '../../../ui/dom';
import { fitted, guide, room, type Page } from './grade1';
import { held, layer, rulerAt } from './grade2';
import { CM, X0, cmx, ruler, tank, type Thing } from './props';
import { DRAW, GROW, countUp, gauge, item, sign, tag, tap, type Game } from './rest';
import type { Piece, Stage2D } from './stage';
import { EMOJI, THINGS } from './words';

export type Maker = (st: Stage2D, q: MeasureQuestion, ctx: ToyContext) => Game;
export type Hoho = ReturnType<Stage2D['hohoAt']>;

export const game = (answer: () => string | null, react: (ok: boolean) => Promise<void>, solve: () => void): Game => ({ tools: h('div'), answer, react, solve });
export const press = (e: Element, yes: boolean) => e.setAttribute('aria-pressed', String(yes));
export const pickable = <T extends Element>(e: T) => { e.setAttribute('data-role', 'game-pick'); return e; };
const bare = (name: string) => name.replace(/^(a|an) /, '');
export const cheer = (st: Stage2D, ok: boolean, at: [number, number], hoho: Hoho) => {
  if (ok) st.win(...at);
  else hoho.mood('hmm');
};

/** The chosen answer, ringed on whatever is drawn now. */
export function choice(q: MeasureQuestion, ctx: ToyContext) {
  let pick: string | null = null, els: SVGElement[] = [];
  const set = (name: string) => { pick = name; els.forEach((e, i) => press(e, q.options[i] === name)); };
  return {
    get: () => pick,
    set,
    tap: (name: string) => () => { set(name); ctx.sfx.tick(); },
    show(drawn: SVGElement[]) { els = drawn; drawn.forEach((e, i) => press(pickable(e), q.options[i] === pick)); },
  };
}

/** The answers as paper signs: one row, or two by two on an upright phone. */
export function signs(st: Stage2D, p: Page, c: ReturnType<typeof choice>, options: string[], label: (o: string) => string = o => o) {
  const n = options.length, grid = p.tall && n > 3, per = grid ? 2 : n, w = p.W / per;
  c.show(options.map((o, i) => sign(st, w * (i % per + 0.5), 46 + Math.floor(i / per) * 72, label(o), c.tap(o), Math.min(150, w - 20))));
}

// ---------- which has more mass: two things on the seesaw ----------
const massStuff: Maker = (st, q, ctx) => {
  // The second thing in MASS_PAIRS is the one with more mass.
  const heavy = q.prompt.includes('more mass') ? q.target : q.options.find(o => o !== q.target)!;
  const pair: Thing[] = q.options.map(o => [EMOJI[o], o, o === heavy ? 3 : 1]);
  const c = choice(q, ctx);
  let dropped = false, hoho: Hoho, drop = () => {}, mid: [number, number] = [200, 100];
  fitted(st, p => {
    room(st, p, 'shop');
    const scales = held(st, p, pair);
    hoho = guide(st, p);
    mid = [p.W / 2, p.H * 0.3];
    drop = () => { dropped = true; scales.drop(); };
    c.show([scales.see.left, scales.see.right].map((e, i) => {
      e.prepend(st.el('ellipse', { class: 'mi-ring', cy: 2, rx: 38, ry: 11 }));
      st.el('rect', { x: -38, y: -60, width: 76, height: 72, fill: 'transparent' }, e);
      return tap(e, bare(pair[i][1]), c.tap(pair[i][1]));
    }));
    if (dropped) scales.drop();
  });
  return game(c.get, async ok => { drop(); cheer(st, ok, mid, hoho); }, () => { drop(); c.set(q.target); });
};

// ---------- half full ----------
const capHalf: Maker = (st, q, ctx) => {
  const c = choice(q, ctx);
  let hoho: Hoho, at: [number, number] = [200, 110];
  fitted(st, p => {
    const { W, H, tall, ground } = p;
    room(st, p, 'pond');
    const k = tall ? Math.min(1.5, H * 0.42 / 150) : Math.min(1.3, (ground - 110) / 150);
    const top = ground - 6 - 150 * k;
    layer(st, W / 2 - 38 * k, top, k, () => tank(st, 0, 0, 150, 4)).made(2);
    tag(st, W / 2 - 38 * k - 62, top + 3, `${q.prompt.match(/holds (\d+ ml)/)![1]} →`, '#ffd766', 108);
    hoho = guide(st, p);
    signs(st, p, c, q.options);
    at = [W / 2, top + 30];
  });
  return game(c.get, async ok => cheer(st, ok, at, hoho), () => c.set(q.target));
};

// ---------- the ruler: read a line, or find where it stops ----------
function rulerGame(mode: 'read' | 'end'): Maker {
  return (st, q, ctx) => {
    const c = choice(q, ctx), want = mode === 'read' ? q.scale!.value! : Number(q.target);
    let shown = mode === 'read', run = 0;
    let walk: () => Promise<void> = async () => {}, draw = () => {};
    let hoho: Hoho, end: [number, number] = [200, 100];
    fitted(st, p => {
      run++;
      room(st, p, 'toolroom');
      const { g, made: nums, page } = rulerAt(st, p, () => ruler(st, 214));
      const pip = hoho = st.hohoAt(cmx(0), 176, 0.6);
      g.append(pip);
      let bar: SVGElement | undefined;
      draw = () => {
        shown = true;
        bar?.remove();
        bar = st.paper(st.el('rect', { x: X0, y: 180, width: want * CM, height: 26, rx: 13, fill: '#8B5CF6' }, g));
        g.append(pip);
      };
      walk = async () => {
        const mine = run;
        for (let i = 1; i <= want; i++) {
          await st.go(pip, cmx(i), 176, { s: 0.6, ms: 260 });
          if (!st.alive() || mine !== run) return;
          ctx.sfx.tick();
          nums[i].setAttribute('fill', '#DC2626');
        }
      };
      if (shown) draw();
      signs(st, p, c, q.options, mode === 'read' ? o => o : o => `${o} cm`);
      end = page(cmx(want), 130);
    });
    return game(c.get, async ok => {
      draw();
      await walk();
      if (st.alive()) cheer(st, ok, end, hoho);
    }, () => { draw(); c.set(q.target); });
  };
}

// ---------- read a scale ----------
const scaleRead: Maker = (st, q, ctx) => {
  const s = q.scale!, v = s.value!;
  const d = { max: s.max, step: s.step, labelEvery: s.labelEvery, u: s.unit, ch: s.unit === '°C' ? '🌡️' : s.unit === 'g' ? '⚖️' : s.unit === 'ml' ? '🫗' : '📏', c: s.color === 'blue' ? '#38BDF8' : s.color === 'rose' ? '#e8413a' : '#f9a23c' };
  const c = choice(q, ctx);
  let hoho: Hoho, climb: () => Promise<void> = async () => {}, at: [number, number] = [200, 100];
  fitted(st, p => {
    const { W, H, tall, ground } = p;
    room(st, p, 'lab');
    const top = tall ? 180 : 8;
    const k = Math.min(1.5, (ground - 8 - top) / 246, tall ? 1.15 : (W - 200) / 320);
    const x = tall ? W / 2 - 185 * k : (W - 170) / 2 - 185 * k;
    const { g, made: sc, page } = layer(st, x, ground - 4 - 266 * k, k, () => gauge(st, d));
    const pip = hoho = st.hohoAt(300, 268, 0.45);
    g.append(pip);
    sc.set(v);
    climb = () => countUp(st, sc, d, v, pip, ctx, { on: g });
    if (tall) signs(st, p, c, q.options);
    else c.show(q.options.map((o, i) => sign(st, W - 90, H * (0.15 + i * 0.22), o, c.tap(o), 130)));
    at = page(300, sc.y(v));
  });
  return game(c.get, async ok => {
    await climb();
    if (st.alive()) cheer(st, ok, at, hoho);
  }, () => c.set(q.target));
};

// ---------- a sensible guess: the thing really grows or shrinks to the size picked ----------
export const sizeGuess = (unitOf: (answer: string) => string): Maker => (st, q, ctx) => {
  const t = THINGS.find(x => q.prompt.endsWith(`${x.q}?`))!;
  const c = choice(q, ctx);
  let hoho: Hoho, thing: Piece, home: [number, number] = [200, 250], z = 1;
  fitted(st, p => {
    const { W, H, tall, ground } = p;
    room(st, p, 'street');
    home = [W / 2, ground - 4];
    z = tall ? Math.min(1.8, H * 0.2 / 90) : Math.min(1.4, H / 250);
    thing = st.g(...home);
    st.thing(t.e, 64 * DRAW[t.u] * z, thing);
    hoho = guide(st, p);
    signs(st, p, c, q.options);
  });
  return game(c.get, async ok => {
    const unit = unitOf(c.get()!), mine = thing;
    await st.go(mine, ...home, { s: ok ? 1 : GROW[unit] / GROW[t.u], ms: 900 });
    if (!st.alive() || mine !== thing) return;
    cheer(st, ok, [home[0], home[1] - 100 * z], hoho);
    if (!ok) void st.wait(1600).then(() => { if (st.alive() && mine === thing) void st.go(mine, ...home); });
  }, () => c.set(q.target));
};

const sensible = sizeGuess(answer => answer.split(' ')[1]);

// ---------- cut the bridge: drag the saw ----------
const bridge: Maker = (st, q) => {
  const want = parseInt(q.target, 10);
  let v = 12, cut = false, solved = false, run = 0;
  let saw = (ok: boolean) => Promise.resolve(void ok), solve = () => {};
  st.svg.style.touchAction = 'none'; // a finger on the saw drags it instead of the page
  fitted(st, p => {
    const { W, H, tall } = p;
    run++;
    st.el('rect', { ...p.all, fill: '#c9ecf7' });
    const k = tall ? 1 : Math.min(1.5, W / 420, (H - 10) / 270);
    const x = W / 2 - 200 * k, y = tall ? H * 0.64 - 236 * k : H - 8 - 280 * k;
    const { g, made, page } = layer(st, x, y, k, () => {
      st.el('rect', { x: -900, y: 190, width: 2200, height: 900, fill: '#38BDF8' });
      st.el('rect', { x: -900, y: 178, width: 900 + X0, height: 900, fill: '#A16207' });
      // The far bank starts at the edge and only slides into place after the cut, so the gap does not give the answer.
      const bank = st.g(cmx(12), 0);
      st.el('rect', { x: 0, y: 178, width: 900, height: 900, fill: '#A16207' }, bank);
      st.thing('🐢', 34, st.g(18, 172, bank));
      ruler(st, 236);
      const pip = st.hohoAt(20, 178, 0.6);
      const plank = st.g(X0, 60), wood = st.el('rect', { width: v * CM, height: 18, rx: 5, fill: '#d9a25f', stroke: '#3a2a24', 'stroke-width': 2 }, plank);
      const blade = st.g(cmx(v), 62);
      st.el('ellipse', { class: 'mi-ring', cy: 8, rx: 28, ry: 9 }, blade);
      st.thing('🪚', 44, st.el('g', { class: 'mi-bob' }, blade));
      return { bank, pip, plank, wood, blade };
    });
    const { bank, pip, plank, wood, blade } = made;
    const whole = () => {
      run++; // stops an animation that is still playing
      cut = false;
      wood.setAttribute('width', String(v * CM));
      void st.go(plank, X0, 60); void st.go(bank, cmx(12), 0);
      void st.go(pip, 20, 178, { s: 0.6 });
      pip.mood('calm');
    };
    const move = (next: number) => {
      const to = Math.max(1, Math.min(12, next));
      if (cut) whole();
      v = to;
      wood.setAttribute('width', String(v * CM));
      void st.go(blade, cmx(v), 62, { ms: 120, ease: 'ease-out' });
    };
    const pad = st.el('rect', { x: X0 - 30, y: 20, width: 12 * CM + 60, height: 260, fill: 'transparent' }, g);
    const at = (e: PointerEvent) => {
      const m = g.getScreenCTM?.();
      if (!m || pad.getAttribute('data-off')) return;
      move(Math.round((new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()).x - X0) / CM));
    };
    let dragging = false;
    pad.addEventListener('pointerdown', e => { dragging = true; pad.setPointerCapture?.((e as PointerEvent).pointerId); at(e as PointerEvent); });
    pad.addEventListener('pointermove', e => { if (dragging) at(e as PointerEvent); });
    for (const n of ['pointerup', 'pointercancel']) pad.addEventListener(n, () => { dragging = false; });
    pad.setAttribute('data-role', 'game-saw');
    pad.setAttribute('role', 'slider');
    pad.setAttribute('tabindex', '0');
    pad.setAttribute('aria-label', 'Move the saw');
    pad.classList.add('mi-tap');
    pad.addEventListener('keydown', e => {
      const key = (e as KeyboardEvent).key;
      if (key === 'ArrowLeft') move(v - 1);
      if (key === 'ArrowRight') move(v + 1);
    });
    saw = async ok => {
      if (cut) whole();
      const mine = ++run, on = () => st.alive() && mine === run;
      cut = true;
      pad.setAttribute('data-off', '1');
      for (let i = 0; i < (ok ? 2 : 4); i++) await st.go(blade, cmx(v) + (i % 2 ? 6 : -6), 62 + i * 3, { ms: ok ? 60 : 90 });
      if (!on()) return;
      wood.setAttribute('width', String(v * CM));
      void st.go(blade, 430, 40, { r: 40 });
      await st.go(bank, cmx(ok ? v : want), 0, { ms: ok ? 200 : 500, ease: 'ease-in-out' });
      await st.go(plank, X0, 172, { ms: ok ? 200 : 500, ease: 'cubic-bezier(.4,0,.6,1)' });
      if (!on()) return;
      if (ok) {
        for (let i = 1; i <= 4; i++) await st.go(pip, X0 - 20 + i * (v * CM + 10) / 4, i % 2 ? 158 : 168, { s: 0.6, ms: 100 });
        if (on()) { st.win(...page(cmx(v), 130)); pip.mood('happy'); }
        return;
      }
      pip.mood('hmm');
      if (v < want) {
        await st.go(pip, cmx(v), 172, { s: 0.6, ms: 500 });
        void st.go(plank, X0 + 10, 262, { r: 18, ms: 500, ease: 'ease-in' });
        await st.go(pip, cmx(v) + 14, 276, { s: 0.6, r: 60, ms: 500, ease: 'ease-in' });
        if (!on()) return;
        st.burst(...page(cmx(v), 200), ['#9ad8f5', '#4fb3ea'], 14);
      }
      // The result stays on the page; moving the saw puts the plank back.
      pad.removeAttribute('data-off');
    };
    solve = () => { solved = true; v = want; wood.setAttribute('width', String(want * CM)); st.place(bank, cmx(want), 0); st.place(plank, X0, 172); blade.remove(); };
    if (solved) solve();
  });
  return game(() => `${v} cm`, ok => saw(ok), () => solve());
};

// ---------- pour the right amount: the tap pours, the bucket takes out ----------
const pourMl: Maker = (st, q, ctx) => {
  let ml = 0, hoho: Hoho, at: [number, number] = [200, 100], fill: (v: number) => void = () => {};
  const set = (v: number) => { ml = Math.max(0, Math.min(100, v)); fill(ml); };
  fitted(st, p => {
    const { W, H, tall, ground } = p;
    room(st, p, 'pond');
    const k = tall ? Math.min(1.3, H * 0.5 / 200) : Math.min(1.4, (ground - 12) / 200);
    const { made, page } = layer(st, W / 2 - 195 * k, ground - 6 - 250 * k, k, () => {
      const level = tank(st, 150, 70, 180, 100);
      for (const n of [0, 20, 40, 60, 80, 100]) {
        const y = 247 - 174 * n / 100;
        st.el('line', { x1: 228, x2: 240, y1: y, y2: y, stroke: '#3a2a24', 'stroke-width': 3 });
        st.el('text', { x: 260, y: y + 5, 'font-size': 14 }, st.svg, n);
      }
      return level;
    });
    fill = made;
    fill(ml);
    hoho = guide(st, p);
    const handle = (x: number, y: number, ch: string, name: string, d: number) => {
      pickable(item(st, x, y, ch, 62, name, () => { set(ml + d); hoho.mood('calm'); ctx.sfx.tick(); }));
      tag(st, x, y + 28, name);
    };
    const side = tall ? 52 : W / 2 - 45 * k - 90;
    handle(side, ground - 150, '🚰', 'Pour', 10);
    handle(W - side, ground - 44, '🪣', 'Tip out', -10);
    at = page(188, 90);
  });
  return game(() => `${ml} ml`, async ok => cheer(st, ok, at, hoho), () => set(parseInt(q.target, 10)));
};

export const GRADE2_GAMES = {
  massStuff, capHalf, lineRead: rulerGame('read'), lineEnd: rulerGame('end'), scaleRead, sensible, bridge, pourMl,
};
