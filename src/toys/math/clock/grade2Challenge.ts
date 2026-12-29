// Grade 2 Challenge in mode main: pick a hand, then tap a number on the big clock. The hands the child
// set are kept outside the drawing, so turning the device keeps the answer.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { ClockQuestion } from '../../../packs/math/clock';
import { h } from '../../../ui/dom';
import { fitted } from '../measureIt/grade1';
import { tap } from '../measureIt/rest';
import { createStage } from '../measureIt/stage';
import { guide, scene, type Page } from '../patterns/grade1';
import { clock, HOUR, LONG, paper, pt, shake, thing, WHITE } from './scenes';
import { sameTime } from './time';

interface State { hour: number; minute: number; which: 'short' | 'long' }
const start = (): State => ({ hour: 12, minute: 0, which: 'long' });
const total = (s: State) => (s.hour % 12) * 60 + s.minute;

/** The clock and the two hands to pick. Used by Challenge and by "Show me". */
function room(el: HTMLElement, ctx: ToyContext, state: State) {
  const st = createStage();
  const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root));
  el.append(root);
  let face!: ReturnType<typeof clock>, hoho!: ReturnType<typeof guide>, page!: Page;
  fitted(st, p => {
    page = p;
    const layer = scene(st, p, '#fdeccd', 420, 244);
    const [cx, cy, r] = p.tall ? [194, 184, 176] : [230, 134, 134];
    const c = face = clock(st, cx, cy, r, layer);
    c.set(total(state));

    for (let i = 1; i <= 12; i++) {
      const [a, b] = pt(i * 30, r * 0.7), o = st.g(cx + a, cy + b, layer);
      st.el('circle', { class: 'mi-ring', r: r * 0.16 }, o);
      st.el('circle', { r: r * 0.17, fill: 'transparent' }, o);
      tap(o, String(i), () => {
        const long = state.which === 'long';
        if (long) state.minute = (i % 12) * 5; else state.hour = i;
        ctx.sfx.tick();
        void c.to(total(state), 500, undefined, true);
        const ping = st.el('circle', { cx: cx + a, cy: cy + b, r: r * 0.15, fill: 'none', stroke: long ? LONG : HOUR, 'stroke-width': 5, opacity: 0 }, layer);
        ping.style.pointerEvents = 'none';
        st.play(ping, [{ opacity: 1 }, { opacity: 0 }], { duration: 500 });
        void st.wait(550).then(() => ping.remove());
      });
    }

    const picks = ([['short', HOUR, 56, 20], ['long', LONG, 116, 13]] as const).map(([k, col, len, w], i) => {
      const [x, y] = p.tall ? [104 + i * 180, 414] : [485, 80 + i * 108];
      let back!: Element;
      const e = thing(st, x, y, 164, 80, `${k} hand`, () => { state.which = k; ctx.sfx.tick(); mark(); }, o => {
        back = paper(st, 0, 0, 160, 76, WHITE, o, 28).firstElementChild!;
        st.el('rect', { x: -len / 2, y: -w / 2, width: len, height: w, rx: w / 2, fill: col, stroke: '#3a2a24', 'stroke-width': 2 }, st.paper(st.el('g', {}, o)));
      }, layer);
      return { k, e, back };
    });
    const mark = () => picks.forEach(({ k, e, back }) => {
      e.setAttribute('aria-pressed', String(state.which === k));
      back.setAttribute('fill', state.which === k ? '#bbf7d0' : WHITE);
    });
    mark();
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
export function grade2Challenge(el: HTMLElement, q: ClockQuestion, ctx: ToyContext): ChallengeView<number> {
  let state = start();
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
      acting = react(sameTime(q.target, total(state)));
      return total(state);
    },
    // Mode main: the verdict waits until the scene has reacted.
    settle: () => acting,
    reset: () => { view.destroy(); acting = undefined; state = start(); view = room(el, ctx, state); },
    destroy: () => view.destroy(),
  };
}

/** "Show me": the hands sweep to the right time. */
export function grade2Show(el: HTMLElement, q: ClockQuestion, ctx: ToyContext): { box: Element; view: View; done: Promise<void> } {
  const state = start();
  const made = room(el, ctx, state);
  made.st.root.style.pointerEvents = 'none';
  state.hour = Math.floor(q.target / 60) || 12; // a redraw shows the answer at once
  state.minute = q.target % 60;
  return { box: made.root, view: { destroy: made.destroy }, done: made.face.to(q.target, 1500) };
}
