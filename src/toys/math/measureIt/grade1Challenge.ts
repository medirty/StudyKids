// Grade 1 Challenge in mode main (approved mockup phase2-mode-main-challenge-rest.html).
// The pictures in the scene are the buttons. Every drawing is made again from what the child
// did, so turning the device keeps the answer.
import type { ToyContext } from '../../../core/types';
import type { MeasureQuestion } from '../../../packs/math/measureIt';
import { h } from '../../../ui/dom';
import { fitted, group, guide, park, room } from './grade1';
import { line, tank } from './props';
import { FAM, item, measureTwo, sign, tag, tap, type Game } from './rest';
import type { Piece, Stage2D } from './stage';
import { EMOJI, LADDERS, type Family } from './words';

type Maker = (st: Stage2D, q: MeasureQuestion, ctx: ToyContext) => Game;
type Hoho = ReturnType<Stage2D['hohoAt']>;

const game = (answer: () => string | null, react: (ok: boolean) => Promise<void>, solve: () => void): Game => ({ tools: h('div'), answer, react, solve });
const bare = (name: string) => name.replace(/^(a|an) /, '');
const press = (e: Element, yes: boolean) => e.setAttribute('aria-pressed', String(yes));
const pickable = <T extends Element>(e: T) => { e.setAttribute('data-role', 'game-pick'); return e; };
const shake = (st: Stage2D, e: Element) => st.play(e, [{ translate: '0 0' }, { translate: '-10px 0' }, { translate: '10px 0' }, { translate: '0 0' }], { duration: 450 });

// ---------- two big things, tap one ----------
const compare: Maker = (st, q, ctx) => {
  const fam = (Object.keys(LADDERS) as Family[]).find(f => LADDERS[f].includes(q.options[0]))!;
  const two = q.options.map((o): [string, string, number] => [EMOJI[o], bare(o), LADDERS[fam].indexOf(o) + 1]);
  let pick: string | null = null, shown = false, els: Piece[] = [], hoho: Hoho, mid: [number, number] = [200, 90];
  const redraw = fitted(st, p => {
    const { W, H, tall, ground } = p;
    mid = [W / 2, H * 0.3];
    room(st, p, FAM[fam].bg);
    if (shown) {
      const s = tall ? Math.min(W / 400, H / 300) * 1.05 : Math.min(W / 400, (ground - 20) / 200);
      group(st, `translate(${(W - 400 * s) / 2} ${ground - 262 * s}) scale(${s})`, () => measureTwo(st, fam, two));
      return;
    }
    hoho = guide(st, p);
    const size = tall ? Math.min(110, H * 0.2) : Math.min(110, H * 0.34);
    const xs = tall ? [112, 288] : [W * 0.34, W * 0.66];
    els = two.map((t, i) => {
      const e = pickable(item(st, xs[i], ground - (tall ? H * 0.12 : 16), t[0], size, t[1], () => {
        pick = q.options[i]; els.forEach((x, j) => press(x, j === i)); ctx.sfx.tick(); hoho.mood('calm');
      }));
      press(e, pick === q.options[i]);
      return e;
    });
  });
  const reveal = () => { shown = true; redraw(); };
  return game(() => pick, async ok => {
    // The comparison shows the answer, so a wrong pick only shakes and both things stay to choose again.
    if (!ok) { hoho.mood('hmm'); shake(st, els[q.options.indexOf(pick!)]); await st.wait(500); return; }
    reveal();
    await st.wait(1500);
    if (st.alive()) st.win(...mid);
  }, () => { pick = q.target; reveal(); });
};

// ---------- how full is the jug: three signs ----------
const jugLevel: Maker = (st, q, ctx) => {
  let pick: string | null = null, hoho: Hoho, els: SVGElement[] = [], at: [number, number] = [200, 100];
  const choose = (name: string) => { pick = name; els.forEach((x, j) => press(x, q.options[j] === name)); };
  fitted(st, p => {
    const { W, H, tall, ground } = p;
    room(st, p, 'pond');
    const k = tall ? Math.min(1.6, H * 0.45 / 150) : Math.min(1.3, (ground - 110) / 150);
    const top = ground - 6 - 150 * k;
    group(st, `translate(${W / 2 - 38 * k} ${top}) scale(${k})`, () => tank(st, 0, 0, 150, 4))((q.jug ?? 0) * 4);
    hoho = guide(st, p);
    const xs = tall ? [70, 200, 330] : [W * 0.22, W * 0.5, W * 0.78];
    els = q.options.map((name, i) => {
      const e = pickable(sign(st, xs[i], 46, name, () => { choose(name); ctx.sfx.tick(); hoho.mood('calm'); }, 112));
      press(e, pick === name);
      return e;
    });
    at = [W / 2, top + 30];
  });
  return game(() => pick, async ok => {
    if (ok) st.win(at[0], at[1], hoho);
    else { hoho.mood('hmm'); shake(st, els[q.options.indexOf(pick!)]); }
  }, () => choose(q.target));
};

// ---------- tools: the thing on the ground, three tools in the sky; the tapped one flies over ----------
const TOOL_ART: Record<string, string> = { ruler: '📏', scales: '⚖️', jug: '🫗', 'measuring jug': '🫗' };
const THING_ART: Record<string, string> = {
  'how long a desk is': '🪑', 'how tall you are': '🧒', 'how wide a book is': '📖',
  'how heavy a bag is': '🎒', 'how heavy an apple is': '🍎', 'how heavy a cat is': '🐈',
  'how much water a bottle holds': '🍼', 'how much juice is in a jug': '🧃', 'how much milk is in a cup': '🥛',
};
const GIVE_ART: Record<string, string> = { ruler: '🐢', scales: '🐈', jug: '🧃' };
const tools: Maker = (st, q, ctx) => {
  const art = q.kind === 'toolGame' ? GIVE_ART[q.target] : THING_ART[q.prompt.replace(/^Which tool measures (.*)\?$/, '$1')];
  let pick: string | null = null, busy = false, drawing = 0;
  let hoho: Hoho, thing: Piece, seat: [number, number], pics = new Map<string, Piece>(), spots = new Map<string, [number, number]>();
  async function choose(name: string) {
    if (busy || pick === name) return;
    busy = true;
    const mine = drawing, old = pick;
    pick = name;
    if (old) void st.go(pics.get(old)!, ...spots.get(old)!, { ms: 450, ease: 'ease-in-out' });
    pics.forEach((e, n) => press(e, n === name));
    const e = pics.get(name)!;
    st.svg.append(e);
    ctx.sfx.tick();
    await st.go(e, ...seat, { ms: 600, ease: 'cubic-bezier(.45,-0.35,.55,1)' });
    if (!st.alive() || mine !== drawing) return;
    hoho.mood('calm'); hoho.jump();
    busy = false;
  }
  /** Puts the picked tool next to the thing, without flying. */
  const sit = (name: string) => {
    pick = name;
    pics.forEach((e, n) => press(e, n === name));
    const e = pics.get(name)!;
    st.svg.append(e);
    st.place(e, ...seat);
  };
  fitted(st, p => {
    const { W, H, tall, ground } = p;
    drawing++; busy = false;
    park(st, p);
    hoho = guide(st, p);
    const size = tall ? Math.min(72, H * 0.13) : Math.min(64, H * 0.22);
    thing = st.g(W / 2 + (tall ? 50 : 30), ground - 4);
    st.thing(art, tall ? Math.min(110, H * 0.19) : Math.min(100, H * 0.32), thing);
    seat = [W / 2 - (tall ? 80 : 100), ground - 4];
    spots = new Map(); pics = new Map();
    q.options.forEach((name, i) => {
      const at: [number, number] = [tall ? [68, 200, 332][i] : W * [0.22, 0.5, 0.78][i], H * [0.3, 0.22, 0.3][i]];
      tag(st, at[0], at[1] + 30, name, '#fffdf7', name.length > 8 ? 124 : 84);
      const e = pickable(item(st, at[0], at[1], TOOL_ART[name], size, name, () => { void choose(name); }));
      press(e, pick === name);
      spots.set(name, at); pics.set(name, e);
    });
    if (pick) sit(pick);
  });
  return game(() => pick, async ok => {
    const e = pics.get(pick!)!, [x, y] = seat;
    await st.go(e, x + (ok ? 40 : 10), y - 20, { r: ok ? 0 : 30 });
    if (!st.alive()) return;
    if (ok) { busy = true; st.win(thing._p[0], thing._p[1] - 80, hoho); }
    else { hoho.mood('hmm'); await st.go(e, x, y); }
  }, () => sit(q.target));
};

// ---------- trains: the spare car adds one, the last car takes one off ----------
const train: Maker = (st, q, ctx) => {
  const other = parseInt(q.given!, 10);
  let n = 2, hoho: Hoho, mine: Piece | undefined, paint = () => {}, x0 = 0, y = 0, u = 1;
  const set = (v: number) => { n = Math.max(1, Math.min(9, v)); paint(); };
  const badge = (parent: Element, mark: string) => {
    st.el('circle', { cy: -34, r: 11, fill: '#fffdf7', stroke: '#3a2a24', 'stroke-width': 2 }, parent);
    st.el('text', { y: -28, 'font-size': 18, fill: '#3a2a24' }, parent, mark);
  };
  fitted(st, p => {
    const { W, H, tall } = p;
    park(st, p);
    u = tall ? 1.15 : 1.4;
    x0 = (W - 240 * u) / 2;
    const yo = H * (tall ? 0.3 : 0.28);
    y = H * (tall ? 0.5 : 0.54);
    for (const ry of [yo, y]) st.el('rect', { x: -900, y: ry + 22 * u, width: W + 1800, height: 6, fill: '#8a5a34' });
    const end = x0 + ((other - 1) * 30 + 14) * u;
    st.el('line', { x1: end, x2: end, y1: yo - 30 * u, y2: y + 30 * u, stroke: '#475569', 'stroke-width': 3, 'stroke-dasharray': '6 6' });
    hoho = guide(st, p, tall ? 52 : W - 56);
    st.place(line(st, 0, 0, other, '#F59E0B', 'train'), x0, yo, 0, u);
    mine = undefined; // the old one went with the old drawing
    paint = () => {
      mine?.remove();
      mine = line(st, 0, 0, n, '#16A34A', 'train');
      st.place(mine, x0, y, 0, u);
      if (n === 1) return;
      const last = st.g((n - 1) * 30, 0, mine);
      st.el('ellipse', { class: 'mi-ring', cy: 24, rx: 22, ry: 7 }, last);
      st.el('rect', { x: -22, y: -46, width: 44, height: 70, fill: 'transparent' }, last);
      badge(last, '−');
      pickable(tap(last, 'Take a car off', () => { ctx.sfx.tick(); set(n - 1); }));
    };
    paint();
    const sy = H * (tall ? 0.69 : 0.8), spare = st.g(W / 2, sy);
    st.place(spare, W / 2, sy, 0, u * 1.2);
    st.el('ellipse', { class: 'mi-ring', cy: 24, rx: 30, ry: 9 }, spare);
    const body = st.el('g', { class: 'mi-bob' }, spare);
    body.append(line(st, 0, 0, 1, '#16A34A', 'train'));
    badge(body, '+');
    st.el('rect', { x: -30, y: -46, width: 60, height: 72, fill: 'transparent' }, spare);
    pickable(tap(spare, 'Add a car', () => { ctx.sfx.tick(); set(n + 1); }));
  });
  return game(() => `${n} cars`, async ok => {
    await st.go(mine!, x0 + (ok ? 18 : 0), y, { s: u, ms: 600, ease: 'ease-in-out' });
    if (!st.alive()) return;
    if (ok) st.win(x0 + 120 * u, y - 40, hoho);
    else { hoho.mood('hmm'); shake(st, mine!.firstElementChild!); }
  }, () => set(parseInt(q.target, 10)));
};

// ---------- the fish jug: the tap pours, the bucket takes out ----------
const halfJug: Maker = (st, q, ctx) => {
  const WORDS = ['empty', 'a little water', 'half full', 'nearly full', 'full'];
  let level = 0, hoho: Hoho, at: [number, number] = [200, 100], fill: (v: number) => void = () => {};
  const set = (v: number) => { level = Math.max(0, Math.min(4, v)); fill(level); };
  fitted(st, p => {
    const { W, H, tall, ground } = p;
    park(st, p);
    const k = tall ? Math.min(1.7, H * 0.5 / 150) : Math.min(1.5, H * 0.58 / 150);
    const top = ground - 6 - 150 * k;
    fill = group(st, `translate(${W / 2 - 38 * k} ${top}) scale(${k})`, () => tank(st, 0, 0, 150, 4));
    hoho = guide(st, p);
    fill(level);
    const handle = (x: number, y: number, ch: string, name: string, d: number) => {
      pickable(item(st, x, y, ch, 62, name, () => { set(level + d); hoho.mood('calm'); ctx.sfx.tick(); }));
      tag(st, x, y + 28, name);
    };
    const side = tall ? 62 : 38 * k + 90;
    handle(tall ? side : W / 2 - side, top + 50 * k, '🚰', 'Pour', 1);
    handle(tall ? W - side : W / 2 + side, ground - 44, '🪣', 'Tip out', -1);
    at = [W / 2, top];
  });
  return game(() => WORDS[level], async ok => { if (ok) st.win(at[0], at[1], hoho); else hoho.mood('hmm'); },
    () => set(WORDS.indexOf(q.target)));
};

export const GRADE1_GAMES = { compare, jugLevel, chooseTool: tools, toolGame: tools, train, halfJug };
