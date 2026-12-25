// Grade 2 "build the bridge" and grade 3 "rocket to the planet" (Number Line Hops).
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { NumberLineQuestion } from '../../../packs/math/numberLine';
import { scaled } from '../../../core/demoSpeed';
import { button, h } from '../../../ui/dom';
import { highlight } from '../../../ui/motion';
import { JUMPS, MAX_JUMPS, fmtJump, jumpsFor, planksFor, spokenNum } from './scale';

const DEMO_STEP_MS = 450; // quick pace via scaled()
const EXPLORE_STEP_MS = 600;
const SPEECH_WAIT_MS = 2500; // never hang on a speech engine that does not report the end
const RIVERS: [number, number][] = [[34, 57], [25, 48], [52, 86]];
const TRIP: [number, number] = [358, 397];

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
const chip = (text: string) => h('span', { class: 'font-display font-bold rounded-lg px-2.5 py-0.5 bg-sand', text });
const trailBox = () => h('div', { class: 'flex flex-wrap justify-center items-center gap-1.5 min-h-9', role: 'trail' });
const sayBox = () => {
  const p = h('p', { class: 'text-center font-display font-bold text-lg min-h-14', role: 'say' });
  p.setAttribute('aria-live', 'polite');
  return p;
};
const card = (...children: HTMLElement[]) =>
  h('div', { class: 'flex flex-col gap-3 w-full min-w-0 max-w-[640px] mx-auto' }, ...children);
const askLine = (text: string) => h('p', { class: 'text-center font-display font-bold text-xl', text });
const PLAIN = 'bg-white border-2 border-slate-300 text-slate-700 text-lg min-h-12';

// ---- bridge ----
function createBridge(from: number, to: number, showTo: boolean) {
  const gap = to - from;
  const bankTo = h('b', { text: showTo ? String(to) : '?' });
  const cat = h('div', { class: 'nl-who nl-cat', text: '🐱' });
  const deck = h('div', { class: 'nl-deck' });
  const root = h('div', { class: 'nl-river', role: 'river' },
    h('div', { class: 'nl-bank nl-left' }, h('b', { text: String(from) })),
    h('div', { class: 'nl-bank nl-right' }, bankTo),
    cat, h('div', { class: 'nl-who nl-fish', text: '🐟' }), deck);
  return {
    root,
    /** `labels` writes the number reached under each ten and under the last plank (never in Challenge). */
    set(planks: number[], labels: boolean) {
      let at = from;
      deck.replaceChildren(...planks.map((v, i) => {
        at += v;
        const p = h('div', { class: `nl-plank${v === 10 ? ' nl-ten' : ''}`, role: 'plank' });
        p.style.width = `${(v / gap) * 100}%`;
        if (labels && (v === 10 || i === planks.length - 1)) p.append(h('span', { text: String(at) }));
        return p;
      }));
    },
    cross(yes: boolean) { cat.style.left = yes ? '83%' : '0'; },
    showTo() { bankTo.textContent = String(to); },
  };
}

export function bridgeExplore(el: HTMLElement, ctx: ToyContext): View {
  let run = 0;
  const riverBox = h('div');
  const trail = trailBox();
  const say = sayBox();
  const fish = RIVERS.map(([, to], i) => button(`Fish at ${to}`, () => { void show(i); }, PLAIN, 'fish'));
  const reset = (i: number) => {
    run++;
    const [from, to] = RIVERS[i];
    const bridge = createBridge(from, to, false);
    riverBox.replaceChildren(bridge.root);
    trail.replaceChildren();
    say.textContent = `Start at ${from}. Tens first, then ones.`;
    fish.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
    return bridge;
  };
  const show = async (i: number) => {
    const bridge = reset(i);
    const mine = run;
    const [from, to] = RIVERS[i];
    bridge.showTo();
    const planks: number[] = [];
    for (const v of planksFor(to - from)) {
      await sleep(scaled(EXPLORE_STEP_MS));
      if (mine !== run || !riverBox.isConnected) return;
      planks.push(v);
      bridge.set(planks, true);
      trail.append(chip(`+${v}`));
      ctx.sfx.tick();
    }
    bridge.cross(true);
    say.textContent = `From ${from} to ${to} is ${to - from}.`;
    if (ctx.autoRead) void ctx.speech.speak(say.textContent).catch(() => {});
  };
  reset(0);
  const root = card(askLine('Tap a fish. Watch the bridge grow!'), riverBox, trail,
    h('div', { class: 'grid grid-cols-3 gap-2' }, ...fish), say);
  el.append(root);
  return { destroy: () => { run++; root.remove(); } };
}

export function bridgeChallenge(el: HTMLElement, q: NumberLineQuestion, ctx: ToyContext): ChallengeView<number> {
  const bridge = createBridge(q.a, q.a + q.b, true);
  const trail = trailBox();
  const say = sayBox();
  let planks: number[] = [];
  const draw = () => {
    bridge.cross(false);
    bridge.set(planks, false);
    trail.replaceChildren(...planks.map(v => chip(`+${v}`)));
    say.textContent = '';
  };
  const add = (v: number) => () => {
    if (sum(planks) + v > q.b + 10) { say.textContent = 'The bridge is very long now. Tap Undo.'; return; }
    planks.push(v);
    ctx.sfx.tick();
    draw();
  };
  const root = card(bridge.root, trail,
    h('div', { class: 'grid grid-cols-2 gap-2' },
      button('+ Plank 10', add(10), PLAIN, 'plank-10'),
      button('+ Plank 1', add(1), PLAIN, 'plank-1')),
    button('Undo', () => { planks.pop(); draw(); }, PLAIN, 'undo'),
    say);
  el.append(root);
  return {
    // Check calls this: the cat only crosses a bridge that is long enough.
    getAnswer: () => { const length = sum(planks); bridge.cross(length === q.b); return length; },
    hasAnswer: () => planks.length > 0,
    reset: () => { planks = []; draw(); },
    destroy: () => root.remove(),
  };
}

// ---- rocket ----
function createSpace(from: number, to: number) {
  const lo = Math.min(from, to);
  const hi = Math.max(from, to);
  const pad = (hi - lo) * 0.2;
  const at = (n: number) => Math.max(0, Math.min(1, (n - lo + pad) / (hi - lo + 2 * pad)));
  const onSky = (n: number) => `${8 + 84 * at(n)}%`; // the axis is inset 8% on both sides
  const mark = (n: number) => {
    const m = h('div', { class: 'nl-mark', text: String(n) });
    m.style.left = `${at(n) * 100}%`;
    return m;
  };
  const planet = h('div', { class: 'nl-planet', text: '🪐' });
  planet.style.left = onSky(to);
  const num = h('b', { role: 'rocket-number' });
  const icon = h('i', { text: '🚀' });
  const rocket = h('div', { class: 'nl-rocket' }, num, icon);
  const root = h('div', { class: 'nl-space', role: 'space' },
    h('div', { class: 'nl-axis' }, mark(from), mark(to)), planet, rocket);
  const place = (n: number, back = false, landed = false) => {
    rocket.style.left = onSky(n);
    rocket.style.bottom = landed ? '104px' : '62px';
    rocket.classList.toggle('nl-back', back);
    num.textContent = String(n);
  };
  // a small shake: the jump is loaded, the rocket has not left yet
  const nudge = () => {
    icon.classList.remove('nl-ready');
    void icon.offsetWidth; // restart the animation
    icon.classList.add('nl-ready');
  };
  place(from);
  return { root, place, nudge };
}

const jumpGrid = (onJump: (v: number) => void) =>
  h('div', { class: 'grid grid-cols-5 gap-1.5' }, ...JUMPS.map(v => {
    const b = button(fmtJump(v), () => onJump(v),
      `bg-white border-2 text-slate-700 text-lg min-h-12 !px-0 ${v > 0 ? 'border-blue-400' : 'border-amber-500'}`, 'jump');
    b.dataset.jump = String(v);
    return b;
  }));

export function rocketExplore(el: HTMLElement, ctx: ToyContext): View {
  const [from, to] = TRIP;
  const space = createSpace(from, to);
  const trail = trailBox();
  const say = sayBox();
  say.textContent = 'Big jumps are 100. Small jumps are 1.';
  let n = from;
  const jumps = jumpGrid(v => {
    const before = n;
    n += v;
    space.place(n, v < 0);
    trail.append(chip(fmtJump(v)));
    if (trail.children.length > 8) trail.firstElementChild!.remove();
    say.textContent = `${before} ${v > 0 ? '+' : '−'} ${Math.abs(v)} = ${n}`;
    ctx.sfx.tick();
    if (ctx.autoRead) void ctx.speech.speak(spokenNum(n)).catch(() => {});
  });
  const root = card(askLine('Tap a jump. Watch the number change!'), space.root, trail, jumps, say);
  el.append(root);
  return { destroy: () => root.remove() };
}

export function rocketChallenge(el: HTMLElement, q: NumberLineQuestion, ctx: ToyContext): ChallengeView<number> {
  const space = createSpace(q.a, q.answer);
  const trail = trailBox();
  const say = sayBox();
  let plan: number[] = [];
  const draw = () => {
    space.place(q.a);
    trail.replaceChildren(...(plan.length ? plan.map(v => chip(fmtJump(v))) : [chip('No jumps yet')]));
    say.textContent = plan.length ? 'Jump saved! Press Check to fly.' : 'Plan your jumps. The rocket flies when you press Check.';
  };
  const jumps = jumpGrid(v => {
    if (plan.length >= MAX_JUMPS) { say.textContent = 'That is a lot of jumps. Tap Undo.'; return; }
    plan.push(v);
    ctx.sfx.tick();
    draw();
    space.nudge();
  });
  draw();
  const root = card(space.root, say, trail, jumps, button('Undo', () => { plan.pop(); draw(); }, PLAIN, 'undo'));
  el.append(root);
  return {
    // Check calls this: the rocket flies to where the plan ends.
    getAnswer: () => {
      const n = q.a + sum(plan);
      space.place(n, n < q.a, n === q.answer);
      return n;
    },
    hasAnswer: () => plan.length > 0,
    reset: () => { plan = []; draw(); },
    destroy: () => root.remove(),
  };
}

// ---- "Show me" for both games ----
export async function gameDemonstrate(el: HTMLElement, q: NumberLineQuestion, ctx: ToyContext, how: string): Promise<View> {
  const isBridge = q.kind === 'bridge';
  const bridge = isBridge ? createBridge(q.a, q.a + q.b, true) : undefined;
  const space = isBridge ? undefined : createSpace(q.a, q.answer);
  const trail = trailBox();
  const note = h('p', { class: 'text-center font-display text-lg font-bold text-emerald-700 w-full', role: 'demo-result', text: how });
  note.style.visibility = 'hidden';
  const root = card((bridge ?? space!).root, trail, note);
  el.append(root);
  const view: View = { destroy: () => root.remove() };
  const nar = narrator(ctx, () => root.isConnected);
  nar.speak(`Start at ${spokenNum(q.a)}.`);
  const planks: number[] = [];
  let n = q.a;
  for (const v of isBridge ? planksFor(q.b) : jumpsFor(q)) {
    if (!await nar.beat()) return view;
    n += v;
    if (bridge) { planks.push(v); bridge.set(planks, true); } else space!.place(n, v < 0);
    trail.append(chip(fmtJump(v)));
    ctx.sfx.tick();
    nar.speak(spokenNum(n));
  }
  if (!await nar.beat()) return view;
  bridge?.cross(true);
  space?.place(n, false, true);
  note.style.visibility = 'visible';
  highlight(note);
  nar.speak(isBridge ? `The bridge is ${q.b} long.` : `You land on ${spokenNum(q.answer)}.`);
  await nar.beat();
  return view;
}
