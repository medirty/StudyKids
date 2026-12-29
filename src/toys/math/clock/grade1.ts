// Grade 1 in mode main: the clock room takes the shape of the screen. Every drawing is made again from
// what the child did, so turning the device keeps it.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { ClockQuestion } from '../../../packs/math/clock';
import { button, h } from '../../../ui/dom';
import { box } from '../count20/scenes';
import { fitted } from '../measureIt/grade1';
import { createStage, type Stage2D } from '../measureIt/stage';
import { guide, scene } from '../patterns/grade1';
import { clock, dayCut, dragHands, popUp, sector, shake, SKY, thing, word, type DayKey } from './scenes';
import { sameTime } from './time';

type Page = Parameters<Parameters<typeof fitted>[1]>[0];

/** dragHands works in page units; `scene` moves and scales its layer. */
function onPage(layer: Element, x: number, y: number, r: number): [number, number, number] {
  const [tx, ty, s] = (layer.getAttribute('transform')!.match(/-?[\d.]+(e-?\d+)?/g) ?? []).map(Number);
  return [tx + s * x, ty + s * y, s * r];
}

// ---------- Explore ----------
/** Tap a part of the day, the clock turns to it. */
function dayTopic(st: Stage2D, ctx: ToyContext, out: HTMLElement, half: boolean) {
  const list: [DayKey, number, string][] = [['wake', 7, 'Wake up'], ['lunch', 12, 'Lunch'], ['play', half ? 3 : 4, 'Play'], ['bed', 8, 'Bed']];
  let chosen: number | null = null, job = 0;
  out.textContent = half ? 'Tap a picture. Watch the long hand go half way.' : 'Tap a picture. Watch the clock turn.';

  function draw(p: Page, move: boolean) {
    st.svg.querySelectorAll(':scope > :not(defs)').forEach(e => e.remove());
    const layer = scene(st, p, chosen === null ? '#fdeccd' : SKY[list[chosen][0]], 320, 250);
    const [cx, cy, r] = p.tall ? [194, 190, 112] : [150, 134, 120];
    const sign = st.g(p.tall ? 194 : 450, p.tall ? 36 : 32, layer);
    box(st, -125, -22, 250, 44, '#fffdf7', sign);
    const label = word(st, 0, 8, 'Tap a picture', 23, sign);
    const c = clock(st, cx, cy, r, layer);
    const wedge = st.el('path', { d: '', fill: '#bbf7d0' }, c.under);
    const picture = st.g(p.tall ? 342 : 308, p.tall ? 96 : 140, layer);

    list.forEach(([k], i) => {
      const [x, y, w, ht] = p.tall ? [53 + i * 94, 388, 84, 84] : [398 + (i % 2) * 108, 108 + Math.floor(i / 2) * 98, 100, 90];
      thing(st, x, y, w, ht, list[i][2], () => {
        chosen = i;
        ctx.sfx.tick();
        draw(p, true);
      }, o => {
        box(st, -w / 2, -ht / 2, w, ht, '#fffdf7', o);
        dayCut(st, k, o, 1.05);
      }, layer).setAttribute('aria-pressed', String(chosen === i));
    });
    guide(st, p);
    if (chosen === null) return;

    const [key, hour, name] = list[chosen];
    const time = (hour % 12) * 60 + (half ? 30 : 0);
    const art = dayCut(st, key, picture, 1.2);
    const whole = sector(0, 180, r * 0.87);
    const arrive = () => {
      label.textContent = half ? `half past ${hour}` : `${hour} o'clock`;
      if (half) return wedge.setAttribute('d', whole);
      popUp(st, st.el('circle', { cx, cy: cy - r * 0.7, r: r * 0.15, fill: 'none', stroke: '#62c24c', 'stroke-width': 5 }, layer));
    };
    if (!move) { c.set(time); return void arrive(); }
    const me = ++job;
    popUp(st, art);
    label.textContent = '...';
    c.set(time - (half ? 30 : 60));
    void c.to(time, 1600, now => {
      if (half) wedge.setAttribute('d', now % 60 ? sector(0, (now % 60) * 6, r * 0.87) : '');
    }).then(() => {
      if (me !== job || !c.o.isConnected) return; // another tap, or the page was drawn again
      arrive();
      const text = half ? `${name}. Half past ${hour}. The long hand went half way round.` : `${name}. ${hour} o'clock. The long hand is on 12.`;
      out.textContent = text;
      if (ctx.autoRead) void ctx.speech.speak(text).catch(() => {});
    });
  }
  fitted(st, p => draw(p, false));
}

export function grade1Explore(el: HTMLElement, ctx: ToyContext): View {
  const out = h('p', { class: 'text-center font-display font-bold text-lg', role: 'scene-say' });
  out.setAttribute('aria-live', 'polite');
  const holder = h('div', { class: 'mi-page' });
  let st: Stage2D | undefined;
  const tabs = ["O'clock", 'Half past'].map((name, i) => button(name, () => { ctx.sfx.tick(); show(i); },
    'bg-white border-2 border-slate-300 text-slate-700 text-lg min-h-14 !px-2', 'scene-topic'));
  function show(topic: number) {
    st?.destroy();
    const made = st = createStage();
    holder.replaceChildren(made.root);
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === topic)));
    dayTopic(made, ctx, out, topic === 1);
  }
  const tabRow = h('div', { class: 'mi-tabs grid gap-2' }, ...tabs);
  tabRow.style.gridTemplateColumns = 'repeat(2, minmax(0, 1fr))';
  const explore = h('div', { class: 'mi-explore flex flex-col gap-2 w-full min-w-0' }, tabRow, holder, out, h('div', { class: 'mi-tools' }));
  const root = h('div', { class: 'mi-root w-full min-w-0 max-w-[640px] mx-auto' }, explore);
  el.append(root);
  show(0);
  return { destroy: () => { st?.destroy(); root.remove(); } };
}

// ---------- Challenge ----------
/** One big clock. Used by Challenge and by "Show me". `state.t` outlives the drawing. */
function room(el: HTMLElement, ctx: ToyContext, state: { t: number }) {
  const st = createStage();
  const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root));
  el.append(root);
  let face!: ReturnType<typeof clock>, hoho!: ReturnType<typeof guide>, page!: Page;
  fitted(st, p => {
    page = p;
    const layer = scene(st, p, '#c9ecf7', 380, 250);
    const [cx, cy, r] = p.tall ? [194, 238, 180] : [300, 134, 128];
    face = clock(st, cx, cy, r, layer);
    face.set(state.t);
    dragHands(st, face, ...onPage(layer, cx, cy, r), 30, ctx, v => { state.t = v; });
    thing(st, p.tall ? 70 : 64, p.tall ? 26 : 22, 124, 40, 'Start again', () => {
      ctx.sfx.tick();
      state.t = 0;
      void face.to(0, 300, undefined, true);
    }, o => { box(st, -62, -20, 124, 40, '#fffdf7', o); word(st, 0, 6, '↻ Start again', 16, o); }, layer);
    hoho = guide(st, p);
  });
  return {
    st, root,
    get face() { return face; },
    get hoho() { return hoho; },
    get page() { return page; },
    destroy: () => { st.destroy(); root.remove(); },
  };
}

// The scene never gives the answer away: a wrong try only shakes the clock and puzzles Hoho.
export function grade1Challenge(el: HTMLElement, q: ClockQuestion, ctx: ToyContext): ChallengeView<number> {
  let state = { t: 0 };
  let view = room(el, ctx, state);
  let acting: Promise<void> | undefined;
  const react = async (ok: boolean) => {
    view.st.root.style.pointerEvents = 'none';
    if (ok) return view.st.win(view.page.W / 2, view.page.H * 0.35, view.hoho);
    shake(view.st, view.face.face);
    view.hoho.mood('hmm');
    await view.st.wait(1000);
    view.st.root.style.pointerEvents = '';
  };
  return {
    // Check calls this: the scene then shows what the child's answer does.
    getAnswer: () => {
      acting = react(sameTime(q.target, state.t));
      return state.t;
    },
    // Mode main: the verdict waits until the scene has reacted.
    settle: () => acting,
    reset: () => { view.destroy(); acting = undefined; state = { t: 0 }; view = room(el, ctx, state); },
    destroy: () => view.destroy(),
  };
}

/** "Show me": the hands sweep to the right time. */
export function grade1Show(el: HTMLElement, q: ClockQuestion, ctx: ToyContext): { box: Element; view: View; done: Promise<void> } {
  const state = { t: 0 };
  const made = room(el, ctx, state);
  made.st.root.style.pointerEvents = 'none';
  state.t = q.target; // a redraw shows the answer at once
  return { box: made.root, view: { destroy: made.destroy }, done: made.face.to(q.target, 1500) };
}
