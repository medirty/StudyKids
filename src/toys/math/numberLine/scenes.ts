// Number Line Hops as pop-up book scenes for grades 1-3 (approved mockup phase2-numberline-popup.html).
// Grade 1: the frog pond (grade1.ts). Grade 2: the cat builds a bridge to a fish (grade2.ts).
// Grade 3: a rocket trip to a planet (grade3.ts). All three are in mode main; "Show me" is below.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { NumberLineQuestion } from '../../../packs/math/numberLine';
import { scaled } from '../../../core/demoSpeed';
import { h } from '../../../ui/dom';
import { highlight } from '../../../ui/motion';
import { createStage, type Piece, type Stage2D } from '../measureIt/stage';
import { BLUE_SKY, meadow } from '../mirrorMove/page';
import { box, cut, word } from '../count20/scenes';
import { grade1Challenge, grade1Explore } from './grade1';
import { SMALL, grade2Explore, river } from './grade2';
import { grade2Challenge } from './grade2Challenge';
import { SMALL as SPACE, grade3Explore, space } from './grade3';
import { grade3Challenge } from './grade3Challenge';
import { fmtJump, hopPath, jumpsFor, planksFor, spokenNum } from './scale';

const INK = '#3a2a24';
const DEMO_STEP_MS = 450; // quick pace via scaled()
const SPEECH_WAIT_MS = 2500; // never hang on a speech engine that does not report the end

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

const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
const move = (st: Stage2D, o: Piece, x: number, y: number, ms = 450) => void st.go(o, x, y, { ms });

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

export function sceneExplore(el: HTMLElement, ctx: ToyContext): View {
  if (ctx.stage === 1) return grade1Explore(el, ctx);
  if (ctx.stage === 2) return grade2Explore(el, ctx);
  return grade3Explore(el, ctx);
}

export function gameChallenge(el: HTMLElement, q: NumberLineQuestion, ctx: ToyContext): ChallengeView<number> {
  if (ctx.stage === 1) return grade1Challenge(el, q, ctx);
  if (ctx.stage === 2) return grade2Challenge(el, q, ctx);
  return grade3Challenge(el, q, ctx);
}

// ---------- "Show me" ----------
export async function gameDemonstrate(el: HTMLElement, q: NumberLineQuestion, ctx: ToyContext, how: string): Promise<View> {
  const st = createStage();
  const isBridge = q.kind === 'bridge', isRocket = q.kind === 'rocket';
  let step: (v: number) => number; // moves the picture and returns the number reached
  let finish = () => {};
  if (isBridge) {
    meadow(st, BLUE_SKY);
    const r = river(st, st.el('g'), SMALL, q.a, q.a + q.b, true), planks: number[] = [];
    step = v => { planks.push(v); r.set(planks, true); return q.a + sum(planks); };
    finish = r.cross;
  } else if (isRocket) {
    const s = space(st, SPACE, q.a, q.answer);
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
  const root = h('div', { class: 'flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root), note);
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
