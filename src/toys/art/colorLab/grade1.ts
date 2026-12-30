// Grade 1 in mode main: the same pop-up scenes, taking the shape of the screen. The room is drawn again
// when the screen changes shape; the pictures sit in one layer that only moves, so turning the device
// keeps what the child did.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { ColorAnswer, ColorQuestion, Explore1 } from '../../../packs/art/colorLab';
import { h } from '../../../ui/dom';
import { L } from '../../math/measureIt/art';
import { fitted } from '../../math/measureIt/grade1';
import { createStage, type Stage2D } from '../../math/measureIt/stage';
import { answering, makeColour, potsExplore, whatColour, type Page, type Say, type Scene, type Play } from './scenes';

/** The part of the 400 x 300 page that the drawings really use. */
interface Box { x: number; y: number; w: number; h: number }

/** A room that reaches the edges of the screen, the drawings in the middle of it, Hoho beside them. */
function popUpRoom(st: Stage2D, sky: string, box: Box) {
  const layer = st.el('g');
  const pip = st.hohoAt(0, 0);
  let toScreen = (x: number, y: number): [number, number] => [x, y];
  // The scene code draws on `inner` as if it were the old page: everything lands in the layer.
  const inner: Stage2D = {
    ...st,
    svg: layer as unknown as SVGSVGElement,
    el: <T extends SVGElement = SVGElement>(tag: string, attrs: Record<string, string | number> = {}, parent: Element = layer, text?: string | number) =>
      st.el<T>(tag, attrs, parent, text),
    g: (x = 0, y = 0, parent: Element = layer) => st.g(x, y, parent),
    win: (x, y, who) => st.win(...toScreen(x, y), who),
  };
  /** Call once the stage is on the page. */
  const fit = () => fitted(st, ({ W, H, tall, ground, all }) => {
    const side = tall ? 6 : 80; // wide: Hoho stands at the left; upright: under the picture
    const y0 = tall ? 34 : 8, y1 = tall ? H - 62 : H - 6;
    const k = Math.min((W - 2 * side) / box.w, (y1 - y0) / box.h);
    const tx = (W - box.w * k) / 2 - box.x * k, ty = y0 + (y1 - y0 - box.h * k) / 2 - box.y * k;
    toScreen = (x, y) => [tx + x * k, ty + y * k];
    const floor = toScreen(0, 232)[1], rail = toScreen(0, 58)[1];
    st.el('rect', { ...all, fill: sky });
    st.el('path', { d: `M-900 ${floor} H0 Q${W / 4} ${floor - 12} ${W / 2} ${floor} T${W} ${floor - 4} H${W + 900} V${H + 900} H-900Z`, fill: '#e9c891' });
    st.paper(st.el('path', { d: `M14 ${rail} H${W - 14}`, fill: 'none', stroke: '#c99150', 'stroke-width': 7, 'stroke-linecap': 'round' }));
    st.el('rect', { ...all, fill: '#fffaf0', opacity: 0.4 });
    layer.setAttribute('transform', `translate(${tx} ${ty}) scale(${k})`);
    st.svg.append(layer, pip);
    st.place(pip, tall ? 52 : W * 0.07 + 20, H - 8, 0, tall ? Math.max(0.55, Math.min(1, (H - ground - 12) / 105)) : 0.75);
  });
  return { inner, pip, fit };
}

/** One full-screen Explore picture; `build` draws on it and speaks through `say`. */
export function popExplore(el: HTMLElement, ctx: ToyContext, sky: string, box: Box, build: (page: Page) => void): View {
  const st = createStage();
  const out = h('p', { class: 'text-center font-display font-bold', role: 'verdict' });
  out.setAttribute('aria-live', 'polite');
  const say: Say = text => {
    if (!st.alive()) return;
    out.textContent = text;
    if (ctx.autoRead) void ctx.speech.speak(text).catch(() => {});
  };
  const root = h('div', { class: 'mi-root w-full min-w-0 max-w-[640px] mx-auto' },
    h('div', { class: 'mi-explore flex flex-col gap-2 w-full min-w-0' },
      h('div', { class: 'mi-page' }, st.root),
      h('div', { class: 'flex items-center gap-2 max-w-full', role: 'scene-say' }, out)));
  el.append(root);
  const { inner, pip, fit } = popUpRoom(st, sky, box);
  fit();
  build({ st: inner, ctx, say, pip });
  return { destroy: () => { st.destroy(); root.remove(); } };
}

/** One full-screen Challenge picture with a line of words under it. */
export function popChallenge(el: HTMLElement, ctx: ToyContext, sky: string, box: Box, target: string, build: (s: Scene) => Play): ChallengeView<ColorAnswer> {
  const st = createStage();
  const out = h('p', { class: 'text-center font-display font-bold text-lg min-h-14', role: 'say' });
  out.setAttribute('aria-live', 'polite');
  const say: Say = text => { if (st.alive()) out.textContent = text; }; // Challenge never speaks on its own
  const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root), out);
  el.append(root);
  const { inner, pip, fit } = popUpRoom(st, sky, box);
  fit();
  const view = answering({ st: inner, ctx, say, pip }, target, build);
  return { ...view, destroy: () => { st.destroy(); root.remove(); } };
}

export function grade1Explore(el: HTMLElement, ctx: ToyContext, set: Explore1): View {
  return popExplore(el, ctx, '#dff3d8', { x: 56, y: 10, w: 328, h: 274 }, page => potsExplore(page, set));
}

type Mix = Extract<ColorQuestion, { kind: 'mix' | 'recipe' }>;

export function grade1Challenge(el: HTMLElement, q: Mix, ctx: ToyContext): ChallengeView<ColorAnswer> {
  const two = q.kind === 'mix' && q.given.length === 2;
  return popChallenge(el, ctx, two ? '#dff3d8' : '#f7e4f0',
    two ? { x: 66, y: 40, w: 314, h: 250 } : { x: 14, y: 40, w: 380, h: 244 },
    q.target, (two ? whatColour : makeColour)(q, ctx));
}
