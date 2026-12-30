// Grade 3 Challenge in mode main: wind the big clock with two cranks. The time the child set is kept
// outside the drawing, so turning the device keeps the answer.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { ClockQuestion } from '../../../packs/math/clock';
import { h } from '../../../ui/dom';
import { fitted } from '../measureIt/grade1';
import { tap } from '../measureIt/rest';
import { createStage } from '../measureIt/stage';
import { guide, scene, type Page } from '../patterns/grade1';
import { clock, HOUR, INK, LONG, shake, WHITE, word } from './scenes';
import { sameTime } from './time';

/** The clock and its two cranks. Used by Challenge and by "Show me". `state.t` outlives the drawing. */
function room(el: HTMLElement, ctx: ToyContext, state: { t: number }) {
  const st = createStage();
  const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root));
  el.append(root);
  let face!: ReturnType<typeof clock>, hoho!: ReturnType<typeof guide>, page!: Page;
  fitted(st, p => {
    page = p;
    const layer = scene(st, p, '#c9ecf7', 420, 244);
    const [cx, cy, r] = p.tall ? [194, 172, 168] : [230, 134, 134];
    const c = face = clock(st, cx, cy, r, layer);
    c.set(state.t);

    ([['Short hand', HOUR, 30, 14, 60], ['Long hand', LONG, 46, 10, 5]] as const).forEach(([name, col, len, w, by], i) => {
      const [x, y] = p.tall ? [100 + i * 188, 400] : [486, 76 + i * 116];
      st.el('rect', { x: -w / 2, y: -len / 2, width: w, height: len, rx: w / 2, fill: col, stroke: INK, 'stroke-width': 2 }, st.paper(st.el('g', {}, st.g(x, y, layer))));
      ([['−', -52, -1], ['+', 52, 1]] as const).forEach(([sign, dx, dir]) => {
        const o = st.g(x + dx, y, layer);
        o.classList.add('sh-pick');
        st.el('circle', { class: 'mi-ring', r: 39 }, o);
        const b = st.paper(st.el('g', {}, o));
        st.el('circle', { r: 32, fill: '#047857', stroke: INK, 'stroke-width': 2.5 }, b);
        word(st, 0, 12, sign, 36, b, WHITE);
        st.el('circle', { r: 37, fill: 'transparent' }, o);
        tap(o, `${name} ${sign}`, () => {
          ctx.sfx.tick();
          state.t = (state.t + dir * by + 720) % 720;
          void c.to(state.t, 350, undefined, true);
        });
      });
    });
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
export function grade3Challenge(el: HTMLElement, q: ClockQuestion, ctx: ToyContext): ChallengeView<number> {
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
export function grade3Show(el: HTMLElement, q: ClockQuestion, ctx: ToyContext): { box: Element; view: View; done: Promise<void> } {
  const state = { t: 0 };
  const made = room(el, ctx, state);
  made.st.root.style.pointerEvents = 'none';
  state.t = q.target; // a redraw shows the answer at once
  return { box: made.root, view: { destroy: made.destroy }, done: made.face.to(q.target, 1500) };
}
