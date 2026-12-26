// Number Line Hops as pop-up book scenes for grades 1-3 (approved mockup phase2-numberline-popup.html).
// Grade 1: the frog pond. Grade 2: the cat builds a bridge to a fish. Grade 3: a rocket trip to a planet.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { NumberLineQuestion } from '../../../packs/math/numberLine';
import { scaled } from '../../../core/demoSpeed';
import { button, h } from '../../../ui/dom';
import { highlight } from '../../../ui/motion';
import { L } from '../measureIt/art';
import { tap } from '../measureIt/rest';
import { createStage, type Piece, type Stage2D } from '../measureIt/stage';
import { BLUE_SKY, meadow, sad, type Hoho } from '../mirrorMove/page';
import { box, boxTap, cut, dragOn, at, word } from '../count20/scenes';
import { JUMPS, MAX_JUMPS, fmtJump, hopPath, jumpsFor, planksFor, spokenNum } from './scale';

const INK = '#3a2a24';
const DEMO_STEP_MS = 450; // quick pace via scaled()
const SPEECH_WAIT_MS = 2500; // never hang on a speech engine that does not report the end
const PLAIN = 'bg-white border-2 border-slate-300 text-slate-700 text-lg min-h-14 !px-2';
type Say = (text: string) => void;

export const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));

/** Speech is awaited so the next hop never cuts the current words off. */
export function narrator(ctx: ToyContext, alive: () => boolean) {
  let talking: Promise<unknown> = Promise.resolve();
  return {
    speak(text: string) {
      if (!ctx.autoRead) return;
      talking = Promise.race([ctx.speech.speak(text).catch(() => {}), sleep(SPEECH_WAIT_MS)]);
    },
    async beat() { await Promise.all([sleep(scaled(DEMO_STEP_MS)), talking]); return alive(); },
  };
}

const between = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
const oneOf = <T,>(a: T[]) => a[between(0, a.length - 1)];
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
const move = (st: Stage2D, o: Piece, x: number, y: number, ms = 450) => void st.go(o, x, y, { ms });
const shake = (st: Stage2D, e: Element) => st.play(e, [{ translate: '0 0' }, { translate: '-7px 0' }, { translate: '7px 0' }, { translate: '0 0' }], { duration: 320 });
const popUp = (st: Stage2D, e: Element) => st.play(e, [{ scale: '1 0' }, { scale: '1 1' }], { duration: 620, easing: 'cubic-bezier(.3,1.7,.5,1)' });
/** A number or a sum on a paper tag. */
function tag(st: Stage2D, x: number, y: number, t: string | number, size = 32, w = 90, parent: Element = st.svg) {
  const o = st.g(x, y, parent), b = st.el('g', {}, o);
  box(st, -w / 2, -26, w, 52, '#fffdf7', b);
  const text = word(st, 0, size * 0.35, t, size, b, '#d8423a');
  return {
    g: o, text,
    set(v: string | number) {
      text.textContent = String(v);
      st.play(b, [{ scale: '1.15' }, { scale: '1' }], { duration: 220 });
    },
  };
}

// ---------- grade 1: the frog pond ----------
const PAD = (n: number): [number, number] => (n <= 10 ? [24 + n * 35.2, 150] : [41.6 + (n - 11) * 35.2, 224]);

/** A lily pad for every number from 0 to 20, with a frog on one of them. */
function pond(st: Stage2D, start: number) {
  meadow(st, BLUE_SKY);
  box(st, 4, 108, 392, 152, '#4fb3ea', st.svg, 26);
  const pads: Piece[] = [];
  for (let n = 0; n <= 20; n++) {
    const p = st.g(...PAD(n)), b = cut(st, p);
    p.dataset.role = 'tick';
    p.dataset.n = String(n);
    st.el('path', { d: 'M0 4 L12 -3 A17 12 0 1 0 16 2Z', fill: n % 5 ? '#9fd57a' : '#62c24c', stroke: INK, 'stroke-width': 1.8 }, b);
    word(st, 0, 27, n, 15, p);
    pads.push(p);
  }
  const frog = st.g(PAD(start)[0], PAD(start)[1] - 6), f = cut(st, frog);
  f.innerHTML = `<ellipse cy="-9" rx="15" ry="12" fill="#62c24c" stroke="${INK}" stroke-width="2"/><ellipse cy="-5" rx="8" ry="6" fill="#dff3b0"/>`
    + [-8, 8].map(x => `<circle cx="${x}" cy="-21" r="6.5" fill="#62c24c" stroke="${INK}" stroke-width="2"/><circle cx="${x}" cy="-21" r="2.8" fill="${INK}"/>`).join('')
    + `<path d="M-6 -11 Q0 -6 6 -11" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/><ellipse cx="-13" cy="0" rx="7" ry="4" fill="#4f9f3f"/><ellipse cx="13" cy="0" rx="7" ry="4" fill="#4f9f3f"/>`;
  frog.dataset.role = 'frog';
  frog.style.pointerEvents = 'none';
  let pos = start;
  frog.dataset.position = String(pos);
  return {
    frog, body: f as SVGElement, pads,
    get: () => pos,
    to(n: number, ctx: ToyContext) {
      pos = n;
      frog.dataset.position = String(n);
      const [x, y] = PAD(n);
      move(st, frog, x, y - 6, 260);
      st.play(f, [{ translate: '0 0', scale: '1 1' }, { translate: '0 -24px', scale: '.9 1.12' }, { translate: '0 0', scale: '1 1' }], { duration: 260 });
      ctx.sfx.tick();
    },
  };
}
type Pond = ReturnType<typeof pond>;

/** Drag the frog, tap a lily pad, or use the arrow keys. `rest` runs where the frog comes to a stop. */
function draggable(st: Stage2D, ctx: ToyContext, p: Pond, changed: (n: number) => void = () => {}, rest: (n: number) => void = () => {}) {
  const set = (v: number) => {
    const n = Math.max(0, Math.min(20, v));
    if (n === p.get()) return;
    p.to(n, ctx);
    p.frog.setAttribute('aria-valuenow', String(n));
    changed(n);
  };
  p.pads.forEach((pad, n) => {
    pad.style.cursor = 'pointer';
    st.el('rect', { x: -17, y: -30, width: 35, height: 62, fill: 'transparent' }, pad);
    pad.addEventListener('click', () => { set(n); rest(n); });
  });
  dragOn(st, () => true, q => {
    let best = 0, d = Infinity;
    for (let n = 0; n <= 20; n++) {
      const [x, y] = PAD(n), k = (q.x - x) ** 2 + (q.y - y) ** 2;
      if (k < d) { d = k; best = n; }
    }
    if (d < 2500) set(best);
  });
  // A finger that lifts off the pond says where the frog stopped (a tap on a pad does so through its click).
  st.svg.addEventListener('pointerup', ev => { if (at(st, ev)) rest(p.get()); });
  p.frog.style.pointerEvents = '';
  p.frog.classList.add('mi-tap');
  p.frog.setAttribute('tabindex', '0');
  p.frog.setAttribute('role', 'slider');
  p.frog.setAttribute('aria-label', 'The frog. Arrow keys move it.');
  p.frog.setAttribute('aria-valuemin', '0');
  p.frog.setAttribute('aria-valuemax', '20');
  p.frog.setAttribute('aria-valuenow', String(p.get()));
  p.frog.addEventListener('keydown', ev => {
    const d = ({ ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 } as Record<string, number>)[(ev as KeyboardEvent).key];
    if (d) { ev.preventDefault(); set(p.get() + d); rest(p.get()); }
  });
  return set;
}

// ---------- grade 2: the cat and the fish ----------
function river(st: Stage2D, layer: Element, from: number, to: number, showTo: boolean) {
  layer.replaceChildren();
  const gap = to - from;
  box(st, 66, 128, 268, 86, '#4fb3ea', layer, 6);
  [0, 1, 2].forEach(i => {
    const w = st.el('path', { d: `M${92 + i * 76} 192 q12 -9 24 0 t24 0`, fill: 'none', stroke: '#fffdf7', 'stroke-width': 3, 'stroke-linecap': 'round' }, layer);
    st.loop(w, [{ translate: '-8px 0' }, { translate: '8px 0' }], 1500 + i * 200);
  });
  box(st, -8, 120, 78, 108, '#c98a4b', layer);
  box(st, 330, 120, 78, 108, '#c98a4b', layer);
  box(st, -8, 112, 78, 18, '#86c763', layer, 8);
  box(st, 330, 112, 78, 18, '#86c763', layer, 8);
  word(st, 31, 170, from, 26, layer, '#fffdf7');
  const far = word(st, 369, 170, showTo ? to : '?', 26, layer, '#fffdf7');
  const deck = st.el('g', {}, layer);
  st.thing('🐠', 34, st.g(368, 212, layer));
  const cat = st.g(30, 114, layer);
  st.thing('🐈', 48, cat);
  return {
    deck, cat, far,
    /** `labels` writes the number reached at each ten and at the last plank (never in Challenge). */
    set(planks: number[], labels: boolean, takeAway?: () => void) {
      let x = 68, reached = from;
      deck.replaceChildren();
      planks.forEach((v, i) => {
        const w = (v / gap) * 264, last = i === planks.length - 1;
        reached += v;
        const o = st.g(x, 132, deck), b = cut(st, o);
        o.dataset.role = 'plank';
        st.el('rect', { x: 0.5, y: -9, width: Math.max(3, w - 1), height: v === 10 ? 16 : 14, rx: 3, fill: v === 10 ? '#e8a24a' : '#ffcf3f', stroke: INK, 'stroke-width': 1.4 }, b);
        if (labels && (v === 10 || last)) word(st, x + w, v === 10 ? 104 : 90, reached, 15, deck);
        if (takeAway && last) {
          st.el('rect', { x: -6, y: -24, width: Math.max(w + 12, 44), height: 44, fill: 'transparent' }, o);
          o.dataset.role = 'undo';
          tap(o, 'Take the last plank away', takeAway);
        }
        x += w;
      });
    },
    home: () => move(st, cat, 30, 114),
    cross: () => move(st, cat, 378, 114, 1100),
  };
}
type River = ReturnType<typeof river>;

/** The cat hops along the bridge and counts it, then the whole sum stays on the page. */
async function countUp(st: Stage2D, ctx: ToyContext, r: River, planks: number[], gap: number, alive: () => boolean) {
  const count = tag(st, 200, 76, '', 32);
  let n = 0, x = 68;
  for (const v of planks) {
    x += (v / gap) * 264;
    n += v;
    move(st, r.cat, Math.min(378, x), 114, 360);
    st.play(r.cat.firstElementChild!, [{ translate: '0 0' }, { translate: '0 -26px' }, { translate: '0 0' }], { duration: 360 });
    count.set(n);
    ctx.sfx.tick();
    await st.wait(v === 10 ? 650 : 450);
    if (!alive()) return undefined;
  }
  const line = `${planks.join(' + ')} = ${n}`;
  count.g.remove();
  const whole = tag(st, 200, 76, line, Math.min(28, 700 / line.length), 384);
  popUp(st, whole.g.firstElementChild!);
  await st.wait(500);
  return alive() ? whole.g : undefined;
}

// ---------- grade 3: the rocket trip ----------
function space(st: Stage2D, from: number, to: number) {
  st.el('rect', { width: 400, height: 300, fill: '#2f3566' });
  for (let i = 0; i < 34; i++) {
    const s = st.el('circle', { cx: (i * 97) % 397, cy: ((i * 53) % 196) + 6, r: i % 5 ? 1.6 : 3, fill: '#fff3c4' });
    if (!(i % 5)) st.loop(s, [{ opacity: 0.3 }, { opacity: 1 }], 900 + i * 30);
  }
  const lo = Math.min(from, to), hi = Math.max(from, to), pad = (hi - lo) * 0.25;
  const X = (n: number) => 50 + 300 * Math.max(0, Math.min(1, (n - lo + pad) / (hi - lo + 2 * pad)));
  st.el('path', { d: 'M24 172 H376', stroke: '#fffdf7', 'stroke-width': 4, 'stroke-linecap': 'round' });
  for (const n of [from, to]) {
    st.el('path', { d: `M${X(n)} 164 v16`, stroke: '#fffdf7', 'stroke-width': 4 });
    word(st, X(n), 199, n, 20, st.svg, '#fffdf7');
  }
  st.piece(`<g transform="translate(${X(to)} 64)"><circle r="26" fill="#f58b84" ${L}/><ellipse rx="42" ry="9" fill="none" stroke="#ffd766" stroke-width="6" transform="rotate(-16)"/><circle cx="-8" cy="-5" r="3.5" fill="${INK}"/><circle cx="8" cy="-5" r="3.5" fill="${INK}"/><path d="M-5 5 q5 5 10 0" fill="none" ${L}/></g>`, 200);
  const rocket = st.g(X(from), 130), k = cut(st, rocket);
  k.innerHTML = `<path d="M-9 20 Q0 44 9 20Z" fill="#ffcf3f" ${L}/><path d="M-14 6 L-26 24 L-12 20Z M14 6 L26 24 L12 20Z" fill="#d8423a" ${L}/><path d="M0 -34 C16 -18 16 4 13 20 H-13 C-16 4 -16 -18 0 -34Z" fill="#fffdf7" ${L}/><circle cy="-8" r="7" fill="#4fb3ea" ${L}/>`;
  rocket.dataset.role = 'rocket';
  rocket.style.pointerEvents = 'none';
  const sign = st.g(X(from), 82);
  box(st, -30, -18, 60, 34, '#fffdf7', sign, 9);
  const num = word(st, 0, 7, from, 20, sign, '#d8423a');
  num.dataset.role = 'rocket-number';
  const trail = word(st, 200, 222, '', 19, st.svg, '#fff3c4');
  trail.dataset.role = 'trail';
  return {
    rocket, body: k as SVGElement, trail,
    place(n: number, label: string | number = n, landed = false) {
      const x = X(n);
      move(st, rocket, x, landed ? 84 : 130, 420);
      move(st, sign, x, landed ? 132 : 82, 420);
      num.textContent = String(label);
      st.play(k, [{ rotate: '0deg' }, { rotate: `${n < from ? -14 : 14}deg` }, { rotate: '0deg' }], { duration: 420 });
    },
  };
}

/** Five jump clouds: blue goes on, orange goes back. */
function clouds(st: Stage2D, fn: (v: number, cloud: Element) => void): Piece[] {
  return JUMPS.map((v, i) => {
    const o = st.g(80 + i * 68, 250), k = cut(st, o);
    st.el('path', { d: 'M-28 10 C-38 -6 -20 -20 -10 -14 C-6 -28 18 -26 18 -12 C36 -18 40 8 24 12Z', fill: v > 0 ? '#c9ecf7' : '#ffd9a8', stroke: INK, 'stroke-width': 2.5 }, k);
    word(st, 0, 6, fmtJump(v), 19, o);
    o.dataset.role = 'jump';
    o.dataset.jump = String(v);
    return boxTap(st, o, 64, 52, `Jump ${fmtJump(v)}`, () => fn(v, k));
  });
}
const squash = (st: Stage2D, e: Element) => st.play(e, [{ scale: '1.25 .7' }, { scale: '1' }], { duration: 260 });
const sign = (v: number) => (v > 0 ? '+' : '−');

// ---------- Explore ----------
type Topic = [string, (st: Stage2D, ctx: ToyContext, say: Say, speak: Say) => void];

/** Grade 1: drag the frog; the number is said where it comes to rest. */
function hopTopic(st: Stage2D, ctx: ToyContext, say: Say, speak: Say) {
  const start = between(0, 20), p = pond(st, start);
  st.hohoAt(30, 298, 0.42);
  const num = tag(st, 200, 50, start, 34, 120);
  num.text.dataset.role = 'count';
  st.svg.append(p.frog);
  let said = start;
  draggable(st, ctx, p, n => num.set(n), n => { if (n !== said) { said = n; speak(spokenNum(n)); } });
  say('Drag the frog. Or tap a lily pad.');
}

/** A trick card: where the frog starts, how far it goes, the size of one hop and what to say. */
type Card = [name: string, a: number, b: number, unit: number, note: string];

/** The trick cards are pictures: tap one and the frog acts it out. */
function trickCards(st: Stage2D, ctx: ToyContext, say: Say, list: Card[], ask: string) {
  const p = pond(st, 0);
  st.hohoAt(30, 298, 0.42);
  const out = st.el('g');
  st.svg.append(p.frog);
  let run = 0;
  const cards: Piece[] = list.map(([name, a, b, unit, note], i) => {
    const w = 380 / list.length, o = st.g(10 + w * i + w / 2, 78), k = cut(st, o, 'mi-bob');
    const sumText = `${a} ${b < 0 ? '−' : '+'} ${Math.abs(b)}`;
    box(st, -w / 2 + 5, -28, w - 10, 56, '#fffdf7', k);
    word(st, 0, -4, name, 16, k);
    word(st, 0, 20, sumText, 18, k, '#d8423a');
    o.dataset.role = 'trick';
    o.dataset.trick = name;
    return boxTap(st, o, w - 10, 56, name, async () => {
      const mine = ++run;
      const alive = () => mine === run && st.alive();
      cards.forEach(c => c.setAttribute('aria-pressed', String(c === o)));
      out.replaceChildren();
      p.to(a, ctx);
      await st.wait(400);
      for (let s = unit; s <= Math.abs(b); s += unit) {
        if (!alive()) return;
        p.to(a + Math.sign(b) * s, ctx);
        await st.wait(450);
      }
      if (!alive()) return;
      box(st, 105, 263, 190, 34, '#fffdf7', out);
      word(st, 200, 287, `${sumText} = ${a + b}`, 20, out, '#d8423a').dataset.role = 'trick-sum';
      say(note);
    });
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

/** Three random rivers, each fish with a different number. */
function rivers(): [number, number][] {
  const all: [number, number][] = [];
  while (all.length < 3) {
    const gap = 10 * between(1, 3) + between(1, 9), a = between(11, 99 - gap);
    if (all.every(r => r[1] !== a + gap)) all.push([a, a + gap]);
  }
  return all;
}

/** Grade 2: tap a fish, the bridge grows and the cat counts it. */
function bridgeTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  const all = rivers();
  meadow(st, BLUE_SKY);
  const layer = st.el('g'), extra = st.el('g');
  river(st, layer, ...all[0], false);
  st.hohoAt(30, 298, 0.42);
  let run = 0;
  const fish: Piece[] = all.map(([from, to], i) => {
    const o = st.g(104 + i * 96, 256), k = cut(st, o, 'mi-bob');
    st.el('path', { d: 'M26 0 L42 -16 V16Z', fill: '#ff8a3c', stroke: INK, 'stroke-width': 2.5 }, k);
    st.el('ellipse', { rx: 34, ry: 23, fill: '#ff8a3c', stroke: INK, 'stroke-width': 2.5 }, k);
    st.el('circle', { cx: -20, cy: -6, r: 3.5, fill: INK }, k);
    word(st, 4, 8, to, 22, k);
    o.dataset.role = 'fish';
    return boxTap(st, o, 82, 52, `Fish at ${to}`, async () => {
      const mine = ++run;
      const alive = () => mine === run && st.alive();
      fish.forEach((f, j) => f.setAttribute('aria-pressed', String(i === j)));
      extra.replaceChildren();
      const r = river(st, layer, from, to, true), planks: number[] = [];
      for (const v of planksFor(to - from)) {
        await st.wait(550);
        if (!alive()) return;
        planks.push(v);
        r.set(planks, true);
        ctx.sfx.tick();
      }
      await st.wait(400);
      if (!alive()) return;
      const whole = await countUp(st, ctx, r, planks, to - from, alive);
      if (!whole) return;
      extra.append(whole);
      r.cross();
      say(`From ${from} to ${to} is ${to - from}. Tens first, then ones.`);
    });
  });
  say('Tap a fish. Watch the bridge grow!');
}

/** Grade 3: tap a cloud, the rocket jumps and the sum is shown. */
function rocketTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  const first = between(120, 880);
  let n = first;
  const s = space(st, first, first + between(12, 48));
  clouds(st, (v, cloud) => {
    const before = n;
    n += v;
    s.place(n);
    ctx.sfx.tick();
    squash(st, cloud);
    s.trail.textContent = `${before} ${sign(v)} ${Math.abs(v)} = ${n}`;
    say(spokenNum(n));
  });
  st.hohoAt(28, 298, 0.36);
  say('Tap a cloud. Watch the number change!');
}

const TOPICS: Record<number, Topic[]> = {
  1: [['Hop', hopTopic], ['Tricks', tricksTopic], ['Big hops', bigHopsTopic]],
  2: [['Bridge', bridgeTopic]],
  3: [['Rocket', rocketTopic]],
};

export function sceneExplore(el: HTMLElement, ctx: ToyContext): View {
  const topics = TOPICS[ctx.stage] ?? TOPICS[1];
  const out = h('p', { class: 'flex-1 text-center font-display font-bold text-lg min-h-14', role: 'say' });
  out.setAttribute('aria-live', 'polite');
  const hear = button('🔊', () => { void ctx.speech.speak(out.textContent ?? '').catch(() => {}); }, 'bg-white border-2 border-slate-300 text-xl rounded-full', 'speak');
  hear.setAttribute('aria-label', 'Hear it again');
  const holder = h('div');
  let st: Stage2D | undefined;
  const tabs = topics.length > 1 ? topics.map(([name], i) => button(name, () => show(i), PLAIN, 'scene-topic')) : [];
  function show(topic: number) {
    st?.destroy();
    const page = st = createStage();
    let ready = false; // the first line is shown, not spoken
    const speak: Say = text => { if (page.alive() && ctx.autoRead) void ctx.speech.speak(text).catch(() => {}); };
    const say: Say = text => { if (!page.alive()) return; out.textContent = text; if (ready) speak(text); };
    holder.replaceChildren(page.root);
    topics[topic][1](page, ctx, say, speak);
    ready = true;
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === topic)));
  }
  show(0);
  const root = h('div', { class: 'flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' },
    ...(tabs.length ? [h('div', { class: 'grid grid-flow-col auto-cols-fr gap-2' }, ...tabs)] : []),
    holder, h('div', { class: 'flex items-center gap-2' }, out, hear));
  el.append(root);
  return { destroy: () => { st?.destroy(); root.remove(); } };
}

// ---------- Challenge ----------
// The scene never gives the answer away: a wrong try only gets a puzzled Hoho.
interface Game {
  answer(): number;
  hasAnswer?(): boolean;
  /** What happens in the scene on Check. Resolves when the child has seen it. */
  react(ok: boolean): Promise<void> | void;
}

function frogGame(st: Stage2D, q: NumberLineQuestion, ctx: ToyContext, say: Say, pip: () => Hoho): Game {
  const p = pond(st, q.a);
  tag(st, 200, 50, `${q.a} ${q.op} ${q.b}`, 30, 190);
  st.svg.append(p.frog);
  draggable(st, ctx, p);
  say('Drag the frog to the answer.');
  return {
    answer: () => p.get(),
    react(ok) {
      if (ok) return st.win(200, 110, pip());
      shake(st, p.body);
      sad(st, pip());
    },
  };
}

function bridgeGame(st: Stage2D, q: NumberLineQuestion, ctx: ToyContext, say: Say, pip: () => Hoho): Game {
  const gap = q.b, to = q.a + gap;
  meadow(st, BLUE_SKY);
  const r = river(st, st.el('g'), q.a, to, true);
  let planks: number[] = [], busy = false, done = false;
  let tidy = () => {}; // clears what the last Check left on the page
  const trail = word(st, 200, 56, '', 20);
  trail.dataset.role = 'trail';
  const draw = () => {
    r.set(planks, false, () => { if (busy || done) return; planks.pop(); ctx.sfx.tick(); draw(); });
    trail.textContent = planks.map(v => `+${v}`).join(' ');
  };
  for (const [v, x, w] of [[10, 128, 108], [1, 272, 46]]) {
    const o = st.g(x, 256), k = cut(st, o);
    for (const dy of [8, 0, -8]) st.el('rect', { x: -w / 2, y: dy - 7, width: w, height: 13, rx: 4, fill: v === 10 ? '#e8a24a' : '#ffcf3f', stroke: INK, 'stroke-width': 1.8 }, k);
    word(st, 0, -20, `+${v}`, 19, o);
    o.dataset.role = `plank-${v}`;
    boxTap(st, o, Math.max(w + 8, 64), 56, `Add a plank of ${v}`, () => {
      if (busy || done) return;
      if (sum(planks) + v > gap + 10) return say('The bridge is very long now. Tap the last plank to take it away.');
      planks.push(v);
      ctx.sfx.tick();
      draw();
    });
  }
  draw();
  say('Tap the wood to build the bridge.');
  return {
    answer: () => sum(planks),
    hasAnswer: () => planks.length > 0,
    async react(ok) {
      tidy();
      busy = true;
      trail.textContent = '';
      say('Let us count the bridge.');
      const whole = await countUp(st, ctx, r, planks, gap, st.alive);
      if (!whole) return;
      if (ok) {
        done = true;
        r.cross();
        st.win(200, 110, pip());
        return say(`The bridge is ${gap} long.`);
      }
      shake(st, r.deck);
      sad(st, pip());
      say(sum(planks) < gap ? 'The bridge does not reach the fish yet.' : 'Too long. Tap the last plank to take it away.');
      const clear = () => {
        if (tidy !== clear || !st.alive()) return;
        tidy = () => {};
        whole.remove();
        r.home();
        draw();
        busy = false;
      };
      tidy = clear;
      void st.wait(1800).then(clear);
    },
  };
}

function rocketGame(st: Stage2D, q: NumberLineQuestion, ctx: ToyContext, say: Say, pip: () => Hoho): Game {
  const from = q.a, to = q.answer;
  const s = space(st, from, to);
  let plan: number[] = [], busy = false, done = false;
  let tidy = () => {}; // clears what the last Check left on the page
  const total = () => from + sum(plan);
  // the rocket flies with every jump, but shows no sum until Check
  const draw = () => {
    s.place(total(), plan.length ? '?' : from);
    s.trail.textContent = plan.map(fmtJump).join('  ');
  };
  const sky = clouds(st, (v, cloud) => {
    if (busy || done) return;
    if (plan.length >= MAX_JUMPS) return say('That is a lot of jumps. Tap the rocket to undo one.');
    plan.push(v);
    ctx.sfx.tick();
    squash(st, cloud);
    draw();
  });
  // the rocket itself undoes the last jump
  s.rocket.style.pointerEvents = '';
  st.el('rect', { x: -30, y: -36, width: 60, height: 66, fill: 'transparent' }, s.rocket);
  tap(s.rocket, 'Undo the last jump', () => { if (busy || done || !plan.length) return; plan.pop(); ctx.sfx.tick(); draw(); });
  st.svg.append(s.rocket);
  say('Tap the clouds to fly. Tap the rocket to undo.');
  return {
    answer: total,
    hasAnswer: () => plan.length > 0,
    /** Flies the trip again, one jump at a time, each step left on a card. */
    async react(ok) {
      tidy();
      busy = true;
      const before = s.trail.textContent, steps = st.el('g');
      sky.forEach(o => { o.style.display = 'none'; });
      let n = from;
      s.place(n);
      s.trail.textContent = `Start at ${from}`;
      say('Watch your jumps.');
      await st.wait(700);
      for (const [i, v] of plan.entries()) {
        if (!st.alive()) return;
        const prev = n;
        n += v;
        s.place(n);
        s.trail.textContent = `${prev} ${sign(v)} ${Math.abs(v)} = ${n}`;
        const card = st.g(98 + (i % 6) * 54, 240 + Math.floor(i / 6) * 40, steps);
        const c = box(st, -25, -18, 50, 36, v > 0 ? '#c9ecf7' : '#ffd9a8', card, 9);
        word(st, 0, -4, fmtJump(v), 13, card);
        word(st, 0, 13, n, 17, card, '#d8423a');
        popUp(st, c);
        ctx.sfx.tick();
        await st.wait(750);
      }
      if (!st.alive()) return;
      if (ok) {
        done = true;
        s.place(n, n, true);
        const line = `${from} ${plan.map(v => `${sign(v)} ${Math.abs(v)}`).join(' ')} = ${n}`;
        s.trail.textContent = line;
        s.trail.setAttribute('font-size', String(Math.min(20, 720 / line.length)));
        st.win(200, 110, pip());
        return say(`You landed on ${to}.`);
      }
      shake(st, s.body);
      sad(st, pip());
      say(`You are at ${n}. That is ${n < to ? 'before' : 'past'} the planet.`);
      const clear = () => {
        if (tidy !== clear || !st.alive()) return;
        tidy = () => {};
        steps.remove();
        sky.forEach(o => { o.style.display = ''; });
        s.trail.textContent = before;
        busy = false;
      };
      tidy = clear;
      void st.wait(1800).then(clear);
    },
  };
}

function buildGame(el: HTMLElement, q: NumberLineQuestion, ctx: ToyContext) {
  const st = createStage();
  const out = h('p', { class: 'text-center font-display font-bold text-lg min-h-14', role: 'say' });
  out.setAttribute('aria-live', 'polite');
  const say: Say = text => { out.textContent = text; }; // Challenge never speaks on its own
  let hoho: Hoho;
  const maker = q.kind === 'bridge' ? bridgeGame : q.kind === 'rocket' ? rocketGame : frogGame;
  const game = maker(st, q, ctx, say, () => hoho);
  hoho = q.kind === 'rocket' ? st.hohoAt(28, 298, 0.36) : st.hohoAt(30, 298, 0.42); // in front of the scenery
  const root = h('div', { class: 'flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, st.root, out);
  el.append(root);
  return { game, st, root, hoho: hoho!, destroy: () => { st.destroy(); root.remove(); } };
}

export function gameChallenge(el: HTMLElement, q: NumberLineQuestion, ctx: ToyContext): ChallengeView<number> {
  let page = buildGame(el, q, ctx);
  let seen: Promise<void> | void;
  return {
    // Check calls this: the scene then acts out what the child built.
    getAnswer: () => {
      const a = page.game.answer();
      if (page.game.hasAnswer?.() !== false) seen = page.game.react(a === q.answer);
      return a;
    },
    settle: () => seen,
    ...(q.kind === 'bridge' || q.kind === 'rocket' ? { hasAnswer: () => page.game.hasAnswer!() } : {}),
    reset: () => { page.destroy(); seen = undefined; page = buildGame(el, q, ctx); },
    destroy: () => page.destroy(),
  };
}

// ---------- "Show me" ----------
export async function gameDemonstrate(el: HTMLElement, q: NumberLineQuestion, ctx: ToyContext, how: string): Promise<View> {
  const st = createStage();
  const isBridge = q.kind === 'bridge', isRocket = q.kind === 'rocket';
  let step: (v: number) => number; // moves the picture and returns the number reached
  let finish = () => {};
  if (isBridge) {
    meadow(st, BLUE_SKY);
    const r = river(st, st.el('g'), q.a, q.a + q.b, true), planks: number[] = [];
    step = v => { planks.push(v); r.set(planks, true); return q.a + sum(planks); };
    finish = r.cross;
  } else if (isRocket) {
    const s = space(st, q.a, q.answer);
    let n = q.a;
    step = v => { n += v; s.place(n); s.trail.textContent += `${s.trail.textContent ? '  ' : ''}${fmtJump(v)}`; return n; };
    finish = () => s.place(q.answer, q.answer, true);
  } else {
    const p = pond(st, q.a);
    st.svg.append(p.frog);
    step = n => { p.to(n, ctx); return n; };
  }
  st.root.style.pointerEvents = 'none'; // pictures are buttons, so the page stops listening
  const note = h('p', { class: 'text-center font-display text-lg font-bold text-emerald-700 w-full', role: 'demo-result', text: how });
  note.style.visibility = 'hidden';
  const root = h('div', { class: 'flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, st.root, note);
  el.append(root);
  const view: View = { destroy: () => { st.destroy(); root.remove(); } };
  const nar = narrator(ctx, () => root.isConnected); // removed (self or any ancestor) mid-way: stop cleanly
  nar.speak(`Start at ${spokenNum(q.a)}.`);
  for (const v of isBridge ? planksFor(q.b) : isRocket ? jumpsFor(q) : hopPath(q)) {
    if (!await nar.beat()) return view;
    const reached = step(v);
    if (isBridge || isRocket) ctx.sfx.tick();
    nar.speak(spokenNum(reached));
  }
  if (!await nar.beat()) return view;
  finish();
  note.style.visibility = 'visible';
  highlight(note);
  nar.speak(isBridge ? `The bridge is ${q.b} long.` : `You land on ${spokenNum(q.answer)}.`);
  await nar.beat();
  return view;
}
