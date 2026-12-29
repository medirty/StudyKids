// Grade 1 in mode main (approved mockup phase2-mode-main-numberline.html): the frog pond takes the shape
// of the screen. Every drawing is made again from what the child did, so turning the device keeps it.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { NumberLineQuestion } from '../../../packs/math/numberLine';
import { button, h } from '../../../ui/dom';
import { at, box, boxTap, cut, dragOn, slider, word } from '../count20/scenes';
import { fitted, guide, park } from '../measureIt/grade1';
import { createStage, type Piece, type Stage2D } from '../measureIt/stage';
import { spokenNum } from './scale';

const INK = '#3a2a24';
const between = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
const oneOf = <T,>(a: T[]) => a[between(0, a.length - 1)];

type Page = Parameters<Parameters<typeof fitted>[1]>[0];
type Say = (text: string) => void;

/** Upright screens get a bigger canvas (at least 640 units high) so the pond is not crowded, above all on a tablet. */
const roomy = (st: Stage2D, draw: (p: Page) => void) => fitted(st, p => {
  if (!p.tall) return draw(p);
  const W = Math.round(Math.min(640, Math.max(460, 640 * 400 / p.H))), H = Math.round(p.H * W / 400);
  st.svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  draw({ ...p, W, H, ground: H * 0.77, all: { x: -900, y: -900, width: W + 1800, height: H + 1800 } });
});

// ---------- the lily pond, 0-20 ----------
/** Upright: four rows of five (0 at the left of the first row). Wide: 0-10, then 11-20. */
function layout(p: Page, top: number) {
  const { W, H, tall } = p;
  if (tall) {
    const rowH = Math.min(112, (H - 120 - top) / 3), k = Math.min(1.3, Math.max(0.95, rowH / 70)), dx = (W - 80) / 5;
    const spots = Array.from({ length: 21 }, (_, n): [number, number] => {
      const row = n <= 5 ? 0 : Math.floor((n - 1) / 5), col = n === 0 ? 0 : (n - 1) % 5 + 1;
      return [40 + col * dx, top + row * rowH];
    });
    return { spots, k, hit: dx - 4, water: [4, top - 30 * k, W - 8, rowH * 3 + 66 * k] as const };
  }
  const x0 = Math.min(Math.max(112, W * 0.07 + 84), (W - 360) / 2), dx = (W - 2 * x0) / 10, k = Math.min(1.7, Math.max(1, dx / 36));
  const y1 = Math.max(top + 24, H * 0.47), y2 = Math.min(H - 74, y1 + Math.max(62, H * 0.27));
  const spots = Array.from({ length: 21 }, (_, n): [number, number] => [x0 + (n <= 10 ? n : n - 10) * dx, n <= 10 ? y1 : y2]);
  return { spots, k, hit: 40 * k, water: [x0 - 30, y1 - 30 * k, W - 2 * x0 + 60, y2 - y1 + 66 * k] as const };
}

function pond(st: Stage2D, p: Page, top: number, start: number) {
  const { spots, k, water, hit } = layout(p, top);
  box(st, ...water, '#4fb3ea', st.svg, 26);
  const pads: Piece[] = spots.map(([x, y], n) => {
    const o = st.g(x, y), inner = st.el('g', { transform: `scale(${k})` }, o), b = cut(st, inner);
    o.dataset.role = 'tick';
    o.dataset.n = String(n);
    st.el('path', { d: 'M0 4 L12 -3 A17 12 0 1 0 16 2Z', fill: n % 5 ? '#9fd57a' : '#62c24c', stroke: INK, 'stroke-width': 1.8 }, b);
    word(st, 0, 27, n, 16, inner);
    return o;
  });
  const spot = (n: number): [number, number] => [spots[n][0], spots[n][1] - 6 * k];
  const frog = st.g(...spot(start)), f = cut(st, frog), art = st.el('g', { transform: `scale(${k})` }, f);
  art.innerHTML = `<ellipse cy="-9" rx="15" ry="12" fill="#62c24c" stroke="${INK}" stroke-width="2"/><ellipse cy="-5" rx="8" ry="6" fill="#dff3b0"/>`
    + [-8, 8].map(x => `<circle cx="${x}" cy="-21" r="6.5" fill="#62c24c" stroke="${INK}" stroke-width="2"/><circle cx="${x}" cy="-21" r="2.8" fill="${INK}"/>`).join('')
    + `<path d="M-6 -11 Q0 -6 6 -11" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/><ellipse cx="-13" cy="0" rx="7" ry="4" fill="#4f9f3f"/><ellipse cx="13" cy="0" rx="7" ry="4" fill="#4f9f3f"/>`;
  frog.dataset.role = 'frog';
  frog.dataset.position = String(start);
  frog.style.pointerEvents = 'none';
  let pos = start;
  return {
    frog, body: f, pads, spots, k, hit,
    get: () => pos,
    to(n: number, ctx: ToyContext) {
      pos = n;
      frog.dataset.position = String(n);
      void st.go(frog, ...spot(n), { ms: 260 });
      st.play(f, [{ translate: '0 0', scale: '1 1' }, { translate: `0 ${-24 * k}px`, scale: '.9 1.12' }, { translate: '0 0', scale: '1 1' }], { duration: 260 });
      ctx.sfx.tick();
    },
  };
}
type Pond = ReturnType<typeof pond>;

/** Drag the frog, tap a lily pad, or use the arrow keys. `rest` runs where the frog comes to a stop. */
function draggable(st: Stage2D, ctx: ToyContext, pd: Pond, changed: (n: number) => void = () => {}, rest: () => void = () => {}) {
  const set = (v: number) => {
    const n = Math.max(0, Math.min(20, v));
    if (n === pd.get()) return;
    pd.to(n, ctx);
    pd.frog.setAttribute('aria-valuenow', String(n));
    changed(n);
  };
  pd.pads.forEach((pad, n) => {
    pad.style.cursor = 'pointer';
    st.el('rect', { x: -pd.hit / 2, y: -30 * pd.k, width: pd.hit, height: 62 * pd.k, fill: 'transparent' }, pad);
    pad.addEventListener('click', () => { set(n); rest(); });
  });
  st.svg.append(pd.frog);
  dragOn(st, () => true, q => {
    let best = 0, d = Infinity;
    pd.spots.forEach(([x, y], n) => { const v = (q.x - x) ** 2 + (q.y - y) ** 2; if (v < d) { d = v; best = n; } });
    if (d < Math.max(40 * pd.k, pd.hit * 0.7) ** 2) set(best);
  });
  pd.frog.style.pointerEvents = '';
  pd.frog.classList.add('mi-tap');
  slider(pd.frog, 'The frog. Arrow keys move it.', d => { set(pd.get() + d); rest(); });
  pd.frog.setAttribute('aria-valuemin', '0');
  pd.frog.setAttribute('aria-valuemax', '20');
  pd.frog.setAttribute('aria-valuenow', String(pd.get()));
}

// ---------- Explore ----------
type Topic = (st: Stage2D, ctx: ToyContext, say: Say, speak: Say) => void;

/** Drag the frog; the number is said where it comes to rest. */
function hopTopic(st: Stage2D, ctx: ToyContext, say: Say, speak: Say) {
  let pos = between(0, 20), said = pos, pd: Pond;
  const rest = () => { if (pd.get() !== said) { said = pd.get(); speak(spokenNum(said)); } };
  roomy(st, p => {
    park(st, p);
    guide(st, p);
    const card = st.g(p.W / 2, p.tall ? 70 : 40);
    box(st, -56, -32, 112, 64, '#fffdf7', card);
    const num = word(st, 0, 15, pos, 42, card, '#d8423a');
    num.dataset.role = 'count';
    pd = pond(st, p, p.tall ? 170 : 100, pos);
    draggable(st, ctx, pd, n => { pos = n; num.textContent = String(n); }, rest);
  });
  // Added once: drawing again must not stack listeners.
  st.svg.addEventListener('pointerup', ev => { if (at(st, ev)) rest(); });
  say('Drag the frog. Or tap a lily pad.');
}

/** A trick card: where the frog starts, how far it goes, the size of one hop and what to say. */
type Card = [name: string, a: number, b: number, unit: number, note: string];

/** The trick cards are pictures: tap one and the frog acts it out. */
function trickCards(st: Stage2D, ctx: ToyContext, say: Say, list: Card[], ask: string) {
  let pos = 0, chosen: number | null = null, done = false, run = 0;
  let pd: Pond, cards: Piece[], out: SVGElement, page: Page;
  const sumText = ([, a, b]: Card) => `${a} ${b < 0 ? '−' : '+'} ${Math.abs(b)}`;
  const showSum = () => {
    const c = list[chosen!], p = page;
    const o = st.g(p.tall ? p.W * 0.63 : p.W / 2, p.tall ? p.H - 46 : p.H - 24, out);
    box(st, -108, -22, 216, 44, '#fffdf7', o);
    word(st, 0, 9, `${sumText(c)} = ${c[1] + c[2]}`, 26, o, '#d8423a').dataset.role = 'trick-sum';
  };
  const play = async (i: number) => {
    const mine = ++run, alive = () => mine === run && st.alive();
    const [, a, b, unit, note] = list[i];
    chosen = i;
    done = false;
    cards.forEach((c, j) => c.setAttribute('aria-pressed', String(i === j)));
    out.replaceChildren();
    pd.to(pos = a, ctx);
    await st.wait(400);
    for (let s = unit; s <= Math.abs(b); s += unit) {
      if (!alive()) return;
      pd.to(pos = a + Math.sign(b) * s, ctx);
      await st.wait(450);
    }
    if (!alive()) return;
    done = true;
    showSum();
    say(note);
  };
  roomy(st, p => {
    page = p;
    // Turned while the frog is hopping: show the result at once.
    run++;
    if (chosen !== null && !done) { pos = list[chosen][1] + list[chosen][2]; done = true; }
    park(st, p);
    guide(st, p);
    // u: on an upright screen the cards grow with the canvas, so their words do not shrink.
    const cols = p.tall && p.W < 560 ? Math.min(2, list.length) : list.length, u = p.tall ? 1.15 : 1;
    const w = (p.W - 16) / cols;
    pd = pond(st, p, p.tall ? (list.length > cols ? 262 : 180) : 118, pos);
    cards = list.map((c, i) => {
      const o = st.g(8 + w * (i % cols) + w / 2, (p.tall ? 90 : 56) + Math.floor(i / cols) * 70 * u), k = cut(st, o, 'mi-bob'), cw = w / u - 10;
      o.style.transform += ` scale(${u})`;
      o.dataset.role = 'trick';
      o.dataset.trick = c[0];
      box(st, -cw / 2, -31, cw, 62, '#fffdf7', k);
      word(st, 0, -6, c[0], 17, k);
      word(st, 0, 22, sumText(c), 24, k, '#d8423a');
      const card = boxTap(st, o, cw, 62, c[0], () => { void play(i); });
      card.setAttribute('aria-pressed', String(chosen === i));
      return card;
    });
    st.svg.append(pd.frog);
    out = st.el('g');
    if (done) showSum();
  });
  say(ask);
}

/** New numbers every time the page opens. */
function tricksTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  const a = between(2, 9), b = between(2, 9), c = between(8, 18), d = between(2, 7), e = between(2, 10), f = between(1, 9);
  trickCards(st, ctx, say, [
    ['Add', a, b, 1, `Plus hops forward. ${a} plus ${b} is ${a + b}.`],
    ['Take away', c, -d, 1, `Take away hops back. ${c} take away ${d} is ${c - d}.`],
    ['Double', e, e, 1, `Double ${e} is ${2 * e}.`],
    ['Make 10', 10, -f, 1, `${f} and ${10 - f} make 10.`],
  ], 'Tap a card. Watch the frog!');
}

function bigHopsTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  const n = between(3, 6), a = 2 * between(0, 10 - n), m = between(1, 2), c = m === 2 ? 0 : oneOf([0, 10]);
  const stops = (from: number, unit: number, k: number) => `${Array.from({ length: k }, (_, i) => from + unit * (i + 1)).join(', ')}.`;
  trickCards(st, ctx, say, [
    ['Count in 2s', a, 2 * n, 2, `Each hop is 2. ${stops(a, 2, n)}`],
    ['Count in 10s', c, 10 * m, 10, `Each hop is 10. ${stops(c, 10, m)}`],
  ], 'Tap a card. Big equal hops!');
}

const TOPICS: [string, Topic][] = [['Hop', hopTopic], ['Tricks', tricksTopic], ['Big hops', bigHopsTopic]];

export function grade1Explore(el: HTMLElement, ctx: ToyContext): View {
  const out = h('p', { class: 'text-center font-display font-bold text-lg', role: 'scene-say' });
  out.setAttribute('aria-live', 'polite');
  const holder = h('div', { class: 'mi-page' });
  let st: Stage2D | undefined;
  const tabs = TOPICS.map(([name], i) => button(name, () => show(i), 'bg-white border-2 border-slate-300 text-slate-700 text-lg min-h-14 !px-2', 'scene-topic'));
  function show(topic: number) {
    st?.destroy();
    const page = st = createStage();
    let ready = false; // the first line is shown, not spoken
    const speak: Say = text => { if (page.alive() && ctx.autoRead) void ctx.speech.speak(text).catch(() => {}); };
    const say: Say = text => { if (!page.alive()) return; out.textContent = text; if (ready) speak(text); };
    holder.replaceChildren(page.root);
    TOPICS[topic][1](page, ctx, say, speak);
    ready = true;
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === topic)));
  }
  const explore = h('div', { class: 'mi-explore flex flex-col gap-2 w-full min-w-0' }, h('div', { class: 'mi-tabs grid grid-cols-3 gap-2' }, ...tabs), holder, out, h('div', { class: 'mi-tools' }));
  const root = h('div', { class: 'mi-root w-full min-w-0 max-w-[640px] mx-auto' }, explore);
  el.append(root);
  show(0);
  return { destroy: () => { st?.destroy(); root.remove(); } };
}

// ---------- Challenge ----------
// The question stands above; the pond only shows the frog on the first number. No hint of the answer.
export function grade1Challenge(el: HTMLElement, q: NumberLineQuestion, ctx: ToyContext): ChallengeView<number> {
  const build = () => {
    const st = createStage();
    const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root));
    el.append(root);
    let pos = q.a, mood: 'calm' | 'happy' | 'hmm' = 'calm';
    let pd: Pond, page: Page;
    const repaint = roomy(st, p => {
      page = p;
      park(st, p);
      const hoho = guide(st, p);
      hoho.mood(mood);
      pd = pond(st, p, p.tall ? Math.max(90, (p.H - 3 * 112) / 2 - 20) : 60, pos);
      draggable(st, ctx, pd, n => { pos = n; if (mood !== 'calm') { mood = 'calm'; hoho.mood(mood); } });
    });
    return {
      st,
      answer: () => pos,
      react(ok: boolean) {
        mood = ok ? 'happy' : 'hmm';
        repaint();
        if (ok) st.burst(page.W / 2, page.H * 0.3);
        else st.play(pd.body, [{ translate: '0 0' }, { translate: '-7px 0' }, { translate: '7px 0' }, { translate: '0 0' }], { duration: 320 });
        return st.wait(700);
      },
      destroy: () => { st.destroy(); root.remove(); },
    };
  };
  let game = build();
  let acting: Promise<void> | undefined;
  return {
    getAnswer: () => {
      const a = game.answer();
      acting = game.react(a === q.answer);
      return a;
    },
    // Mode main: the verdict waits until Hoho has reacted.
    settle: () => acting,
    reset: () => { game.destroy(); acting = undefined; game = build(); },
    destroy: () => game.destroy(),
  };
}
