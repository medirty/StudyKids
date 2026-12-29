// Grade 1 in mode main (approved mockup phase2-mode-main-placevalue.html): every scene is laid out to
// the shape of the screen and the pictures in it are the buttons. Every drawing is made again from
// what the child did, so turning the device keeps it.
import type { ToyContext } from '../../../core/types';
import type { PlaceValueQuestion, PlaceValueResponse, QuizQuestion } from '../../../packs/math/placeValue';
import type { PlaceValueAnswer } from './columns';
import { isQuiz } from './shared';
import { numberToWords } from './words';
import { button, h } from '../../../ui/dom';
import { place, scene } from '../count20/grade1';
import { box, boxTap, counter, cut, dragOn, slider, word } from '../count20/scenes';
import { fitted, guide, park } from '../measureIt/grade1';
import { createStage, type Piece, type Stage2D } from '../measureIt/stage';

const INK = '#3a2a24';
const PALS = ['🐕', '🐈', '🐢', '🐼', '🐘'];
const ORD = ['1st', '2nd', '3rd', '4th', '5th'];
const ORD_NAMES = ['first', 'second', 'third', 'fourth', 'fifth'];
const mix = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);

type Say = (text: string) => void;

// ---------- paper things ----------
function stick(st: Stage2D, x: number, y: number, parent: Element) {
  const o = st.g(x, y, parent);
  st.el('rect', { x: -5, y: -34, width: 10, height: 68, rx: 5, fill: '#ffcf3f', stroke: INK, 'stroke-width': 1.6 }, o);
  return o;
}
/** Ten sticks tied with a red band. */
function bundle(st: Stage2D, x: number, y: number, parent: Element, s: number) {
  const o = st.g(x, y, parent), k = st.el('g', { transform: `scale(${s})` }, o);
  o.dataset.role = 'bundle';
  for (let i = 0; i < 10; i++) st.el('rect', { x: -20 + i * 4, y: -28 + (i % 3) * 2, width: 6, height: 54, rx: 3, fill: '#ffcf3f', stroke: INK, 'stroke-width': 1.2 }, k);
  st.el('rect', { x: -24, y: -4, width: 50, height: 11, rx: 5, fill: '#d8423a', stroke: INK, 'stroke-width': 2 }, k);
  return o;
}
function duck(st: Stage2D, x: number, y: number, label: number) {
  const o = st.g(x, y), b = cut(st, o, 'mi-bob');
  st.el('ellipse', { cx: 0, cy: 8, rx: 34, ry: 23, fill: '#ffd766', stroke: INK, 'stroke-width': 2.5 }, b);
  st.el('circle', { cx: 14, cy: -18, r: 19, fill: '#ffd766', stroke: INK, 'stroke-width': 2.5 }, b);
  st.el('path', { d: 'M30 -20 l17 5 -17 8Z', fill: '#ff8a3c', stroke: INK, 'stroke-width': 2 }, b);
  st.el('circle', { cx: 18, cy: -23, r: 3.5, fill: INK }, b);
  word(st, -6, 17, label, 21, b);
  return o;
}
/** Five friends waiting at the pond, the first one next to the flag. */
function queueLine(st: Stage2D, pals: string[], onTap: (i: number) => void) {
  st.el('path', { d: 'M316 30 q30 -14 40 0 v106 h-40Z', fill: '#4fb3ea', stroke: INK, 'stroke-width': 2.5 });
  word(st, 336, 26, '🏁', 30);
  return pals.map((pal, i) => {
    const o = st.g(276 - i * 62, 108);
    st.thing(pal, 50, st.el('g', { class: 'mi-bob' }, o));
    boxTap(st, st.g(0, -26, o), 58, 92, `Friend ${i + 1} from the flag`, () => onTap(i));
    return o;
  });
}
const chosenRing = (st: Stage2D, i: number) => st.el('ellipse', { cx: 276 - i * 62, cy: 112, rx: 31, ry: 10, fill: '#f59e0b', opacity: 0.85 });

// ---------- Explore ----------
/** Tap the pile: the tenth straw ties them all into one ten. */
function tieTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  let n = 0, fresh = false;
  const repaint = fitted(st, p => {
    park(st, p);
    guide(st, p);
    const { tall } = p;
    place(st, p, 350, tall ? 330 : 220, () => {
      counter(st, 175, 30).set(n);
      const sy = tall ? 130 : 115, ones = n >= 10 ? n - 10 : n;
      if (n >= 10) {
        const b = bundle(st, 45, sy, st.svg, 1.4);
        if (fresh && n === 10) st.play(b.firstElementChild!, [{ scale: '1 0' }, { scale: '1 1' }], { duration: 620, easing: 'cubic-bezier(.3,1.7,.5,1)' });
        word(st, 45, sy + 64, '1 ten', 18);
      }
      for (let i = 0; i < ones; i++) {
        const s = stick(st, n >= 10 ? 112 + i * 24 : 40 + i * 34, sy, st.svg);
        s.dataset.role = 'stick';
        if (fresh && i === ones - 1) st.play(s.firstElementChild!, [{ translate: '0 -40px' }, { translate: '0 0', offset: 0.75 }, { translate: '0 -6px' }, { translate: '0 0' }], { duration: 420, easing: 'ease-in' });
      }
      const feed = st.g(tall ? 175 : 290, tall ? 270 : 185), b = cut(st, feed, 'mi-bob');
      for (let i = 0; i < 4; i++) stick(st, -24 + i * 16, -10, b);
      box(st, -46, 6, 92, 34, '#c98a4b', b, 8);
      boxTap(st, feed, 110, 96, 'Add one straw', () => {
        if (n >= 20) return say('Twenty. That is two tens.');
        n++;
        fresh = true;
        ctx.sfx.tick();
        say(n === 10 ? 'Ten straws. Tie them. One ten!' : n > 10 ? `${numberToWords(n)}. One ten and ${numberToWords(n - 10)}.` : `${numberToWords(n)}.`);
        repaint();
      });
    });
    fresh = false;
  });
  say('Tap the pile. Put straws on the table.');
}

/** Tap a duck: its number grows into a tower. */
function towerTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  const ducks = mix(Array.from({ length: 18 }, (_, i) => i + 3)).slice(0, 3), seen = new Set<number>();
  let fresh: number | undefined;
  const repaint = fitted(st, p => {
    park(st, p);
    guide(st, p);
    place(st, p, 340, 260, () => {
      ducks.forEach((n, i) => {
        const x = 60 + i * 110;
        if (seen.has(n)) for (let k = 0; k < n; k++) {
          const c = st.g(x + (k < 10 ? -10 : 10), 176 - (k % 10) * 17);
          const r = st.el('rect', { x: -9, y: -8, width: 18, height: 15, rx: 3, fill: k < 10 ? '#62c24c' : '#ffcf3f', stroke: INK, 'stroke-width': 1.3 }, c);
          if (fresh === n) st.play(r, [{ scale: '0' }, { scale: '1' }], { duration: 260, delay: k * 45, fill: 'backwards' });
        }
        boxTap(st, duck(st, x, 220, n), 96, 76, `Duck ${n}`, () => {
          if (seen.has(n)) return say(`${numberToWords(n)}.`);
          seen.add(n);
          fresh = n;
          ctx.sfx.tick();
          const v = [...seen];
          say(v.length < 3 ? `${numberToWords(n)}.` : `The tallest is ${Math.max(...v)}. The shortest is ${Math.min(...v)}.`);
          repaint();
        });
      });
    });
    fresh = undefined;
  });
  say('Tap each duck. Whose tower is tallest?');
}

/** Places in a line. */
function lineTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  const pals = mix(PALS);
  let pick: number | null = null;
  const repaint = fitted(st, p => {
    park(st, p);
    guide(st, p);
    place(st, p, 350, 160, () => {
      if (pick !== null) chosenRing(st, pick);
      queueLine(st, pals, i => {
        pick = i;
        ctx.sfx.tick();
        say(`${ORD_NAMES[i]}. ${i ? `${i} friend${i === 1 ? '' : 's'} in front.` : 'Nobody in front.'}`);
        repaint();
      }).forEach((o, i) => o.setAttribute('data-picked', String(pick === i)));
      if (pick !== null) {
        box(st, 246 - pick * 62, -16, 60, 38);
        word(st, 276 - pick * 62, 11, ORD[pick], 20, st.svg, '#d8423a');
      }
    });
  });
  say('Tap a friend. Which place is it?');
}

const TOPICS = [['Tie a ten', tieTopic], ['Tallest', towerTopic], ['The queue', lineTopic]] as const;

export function grade1Explore(ctx: ToyContext, speak: Say): { el: HTMLElement; destroy(): void } {
  const out = h('p', { class: 'text-center font-display font-bold text-lg', role: 'scene-say' });
  out.setAttribute('aria-live', 'polite');
  const holder = h('div', { class: 'mi-page' });
  let st: Stage2D | undefined;
  const tabs = TOPICS.map(([name], i) => button(name, () => show(i), 'bg-white border-2 border-slate-300 text-slate-700 text-lg min-h-14 !px-2', 'scene-topic'));
  function show(topic: number) {
    st?.destroy();
    const page = st = createStage();
    let ready = false; // the first line is shown, not spoken
    const say: Say = text => { if (!page.alive()) return; out.textContent = text; if (ready) speak(text); };
    holder.replaceChildren(page.root);
    TOPICS[topic][1](page, ctx, say);
    ready = true;
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === topic)));
  }
  const el = h('div', { class: 'mi-explore flex flex-col gap-2 w-full min-w-0' }, h('div', { class: 'mi-tabs grid grid-cols-3 gap-2' }, ...tabs), holder, out, h('div', { class: 'mi-tools' }));
  show(0);
  return { el, destroy: () => st?.destroy() };
}

// ---------- Challenge ----------
// The scene never gives the answer away: a wrong try only gets a puzzled Hoho.
export interface PlayGame {
  /** null while the child has not finished choosing. */
  answer(): PlaceValueResponse;
  /** Puts an answer on the page at once, for "Show me". */
  choose(answer: PlaceValueResponse): void;
  /** Draws the scene and keeps it fitted to the screen; call once the scene is on the page. */
  start(): void;
  /** Check calls this: Hoho shows how it went. */
  react(ok: boolean): void;
}

/** Open the gate until the number is made. */
function gateGame(st: Stage2D, ctx: ToyContext): PlayGame {
  let v = 0;
  let at0 = { s: 1, ox: 0, oy: 0 };
  let drawGate = () => {};
  const X = (i: number) => 110 + i * 30;
  const gateX = (n: number) => X(n) - 5; // on the edge of the cover: the paper rim is wider than the gap between two straws
  const set = (n: number) => {
    n = Math.max(0, Math.min(9, n));
    if (n === v) return;
    v = n;
    ctx.sfx.tick();
    s.calm();
    drawGate();
  };
  const s = scene(st, p => {
    let gate!: Piece, cover!: SVGElement;
    at0 = place(st, p, 390, 210, () => {
      box(st, 0, 34, 390, 150, '#fffdf7');
      bundle(st, 40, 100, st.svg, 1.5);
      word(st, 40, 170, '1 ten', 18);
      for (let i = 0; i < 9; i++) stick(st, X(i), 100, st.svg);
      cover = cut(st);
      gate = st.g(gateX(v), 100);
      box(st, -6, -58, 12, 116, '#d8423a', cut(st, gate), 6);
      word(st, 0, 80, '⇆', 30, gate);
    });
    drawGate = () => {
      cover.replaceChildren();
      if (v < 9) box(st, X(v) - 13, 56, X(8) - X(v) + 28, 90, '#c98a4b', cover, 8);
      st.place(gate, gateX(v), 100); // at once: a glide would pass over the straws
      gate.setAttribute('aria-valuenow', String(v));
    };
    drawGate();
    slider(gate, 'The gate. Arrow keys move it.', d => set(v + d));
    const local = (e: { x: number; y: number }) => ({ x: (e.x - at0.ox) / at0.s, y: (e.y - at0.oy) / at0.s });
    dragOn(st, e => { const l = local(e); return l.y > 30 && l.y < 200; }, e => set(Math.round((local(e).x - gateX(0)) / 30)));
  });
  return {
    start: s.start,
    react: s.react,
    answer: () => ({ t: 1, o: v }),
    choose: a => set((a as PlaceValueAnswer).o ?? 0),
  };
}

/** Tap a duck and it swims into line, smallest first. */
function duckGame(st: Stage2D, q: QuizQuestion, ctx: ToyContext): PlayGame {
  const ns = q.nums!;
  let line: number[] = [];
  let fresh: { i: number; from: [number, number] } | undefined;
  const home = (i: number): [number, number] => [60 + i * 110, 196];
  const spot = (k: number): [number, number] => [62 + k * 106, 82];
  const s = scene(st, p => {
    place(st, p, 340, 250, () => {
      box(st, 0, 24, 340, 100, '#4fb3ea');
      word(st, 40, 16, 'smallest', 16);
      word(st, 300, 16, 'biggest', 16);
      ns.forEach((n, i) => {
        const k = line.indexOf(i), [x, y] = k < 0 ? home(i) : spot(k);
        const o = duck(st, x, y, n);
        boxTap(st, o, 96, 76, `Duck ${n}`, () => {
          const j = line.indexOf(i);
          if (j >= 0) line.splice(j, 1); else line.push(i);
          fresh = { i, from: j >= 0 ? spot(j) : home(i) };
          ctx.sfx.tick();
          s.touched();
        });
        if (fresh?.i === i) { st.place(o, ...fresh.from); void st.go(o, x, y, { ms: 450 }); }
      });
    });
    fresh = undefined;
  });
  return {
    start: s.start,
    react: s.react,
    answer: () => (line.length < 3 ? null : line.map(i => ns[i]).join(', ')),
    choose: a => { line = String(a).split(', ').map(n => ns.indexOf(Number(n))); s.repaint(); },
  };
}

/** Tap the friend in that place. */
function queueGame(st: Stage2D, ctx: ToyContext): PlayGame {
  const pals = mix(PALS);
  let pick: number | null = null;
  const s = scene(st, p => {
    place(st, p, 350, 160, () => {
      if (pick !== null) chosenRing(st, pick);
      queueLine(st, pals, i => { pick = i; ctx.sfx.tick(); s.touched(); })
        .forEach((o, i) => o.setAttribute('data-picked', String(pick === i)));
    });
  });
  return {
    start: s.start,
    react: s.react,
    answer: () => (pick === null ? null : ORD[pick]),
    choose: a => { pick = ORD.indexOf(String(a)); s.repaint(); },
  };
}

/** Grade 1 questions are only these three: the two quizzes (see the pack) and the gate. */
export function grade1Game(st: Stage2D, q: PlaceValueQuestion, ctx: ToyContext): PlayGame {
  if (isQuiz(q)) return q.game === 'ducks' ? duckGame(st, q, ctx) : queueGame(st, ctx);
  return gateGame(st, ctx);
}
