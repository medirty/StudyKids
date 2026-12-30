// Grade 3 Explore in mode main: pull one corner of a shape, and print the flat faces of a solid.
// Every drawing is made again from what the child did, so turning the device keeps it.
import { at, slider } from '../count20/scenes';
import type { Stage2D } from '../measureIt/stage';
import type { Topic } from '../patterns/grade1';
import { FACE_PRINTS, SHAPES, THREE_D, type ShapeId } from './data';
import { scene } from './grade2';
import { flatBtn, flatCut, paper, solidBtn, solidCut, word } from './scenes';

const INK = '#3a2a24', WHITE = '#fffdf7', RED = '#d8423a', BLUE = '#4fb3ea', CORAL = '#ff8a6b';
type Pt = [number, number];
const STEP = 12;

/** A regular shape of n sides; `pull` moves its first corner out (+) or in (-). */
export function pulled(n: number, pull: number): Pt[] {
  const p: Pt[] = Array.from({ length: n }, (_, i) => {
    const a = -Math.PI / 2 + (n === 4 ? Math.PI / 4 : 0) + i * 2 * Math.PI / n;
    return [+(92 * Math.cos(a)).toFixed(1), +(92 * Math.sin(a)).toFixed(1)];
  });
  p[0] = [p[0][0] + (n === 4 ? pull : 0), p[0][1] - pull];
  return p;
}

/**
 * A shape on the page whose first corner the child drags (or moves with the arrow keys), in steps.
 * `changed` runs only when the corner lands on a new step.
 */
export function pullShape(st: Stage2D, parent: Element, x: number, y: number, k: number, opts: {
  n: () => number; pull: () => number; min: number; max: number; fill: () => string; lengths?: boolean; changed: (pull: number) => void;
}) {
  const o = st.g(x, y, parent);
  st.place(o, x, y, 0, k);
  const body = st.el('g', {}, o), handle = st.g(0, 0, o);
  handle.dataset.role = 'corner';
  st.el('circle', { class: 'mi-ring', r: 27 }, handle);
  const knob = st.paper(st.el('g', { class: 'mi-bob' }, handle));
  st.el('circle', { r: 19, fill: RED, stroke: INK, 'stroke-width': 3 }, knob);
  st.el('circle', { r: 7, fill: WHITE }, knob);
  st.el('circle', { r: 34, fill: 'transparent' }, handle);
  const paint = () => {
    const n = opts.n(), p = pulled(n, opts.pull());
    body.replaceChildren();
    st.el('path', { d: 'M' + p.map(q => q.join(' ')).join('L') + 'Z', fill: opts.fill(), stroke: INK, 'stroke-width': 3 }, st.paper(st.el('g', {}, body)));
    if (opts.lengths) p.forEach((a, i) => {
      const b = p[(i + 1) % n], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      paper(st, mx, my, 36, 26, WHITE, body, 8);
      word(st, mx, my + 6, Math.round(Math.hypot(a[0] - b[0], a[1] - b[1]) / 10), 16, body);
    });
    st.place(handle, p[0][0], p[0][1]);
  };
  const to = (v: number) => {
    v = Math.max(opts.min, Math.min(opts.max, Math.round(v / STEP) * STEP));
    if (v === opts.pull()) return;
    opts.changed(v);
    paint();
  };
  slider(handle, 'Move one corner. Use the arrow keys.', d => to(opts.pull() + d * STEP));
  let on = false;
  const move = (ev: PointerEvent) => {
    const q = on ? at(st, ev) : null, m = (o as Element as SVGGraphicsElement).getScreenCTM?.(), root = st.svg.getScreenCTM?.();
    if (!q || !m || !root) return;
    const local = q.matrixTransform(root).matrixTransform(m.inverse()), base = pulled(opts.n(), 0)[0];
    const up = base[1] - local.y;
    to(opts.n() === 4 ? (local.x - base[0] + up) / 2 : up);
  };
  st.svg.style.touchAction = 'none'; // a drag must not scroll the page
  st.svg.onpointerdown = ev => { on = handle.contains(ev.target as Node); move(ev); };
  st.svg.onpointermove = move;
  st.svg.onpointerup = st.svg.onpointerleave = () => { on = false; };
  paint();
  return { paint };
}

/** Pull a corner and watch the side lengths. */
const regular: Topic<{ n: number; pull: number }> = {
  name: 'Regular', hello: 'Drag the red dot to pull a corner.', start: () => ({ n: 4, pull: 0 }),
  draw({ st, p, say, ctx }, s) {
    const layer = scene(st, p, '#e3f1da', 372, 232, 570);
    const [cx, cy, k] = p.tall ? [194, 226, 1] : [200, 174, 0.9];
    paper(st, cx, p.tall ? 32 : 20, 240, 44, WHITE, layer);
    const label = word(st, cx, p.tall ? 40 : 28, '', 26, layer);
    const told = () => { label.textContent = s.pull ? 'irregular' : 'regular'; };
    const shape = pullShape(st, layer, cx, cy, k, {
      n: () => s.n, pull: () => s.pull, min: 0, max: 48, fill: () => (s.pull ? CORAL : BLUE), lengths: true,
      changed: v => {
        const was = s.pull;
        s.pull = v;
        ctx.sfx.tick();
        told();
        if (!was !== !v) say(v ? 'The sides are not all equal. Irregular.' : 'All sides are equal. Regular.');
      },
    });
    const picks = (['triangle', 'square', 'pentagon', 'hexagon'] as const).map((id, i) => {
      const [x, y] = p.tall ? [53 + i * 94, 422] : [440 + (i % 2) * 88, 100 + Math.floor(i / 2) * 96];
      const e = flatBtn(st, x, y, id, 30, id, () => {
        const was = s.pull;
        s.n = i + 3;
        s.pull = 0;
        picks.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
        ctx.sfx.tick();
        told();
        shape.paint();
        if (was) say('All sides are equal. Regular.');
      }, layer);
      e.setAttribute('data-shape', id);
      e.setAttribute('aria-pressed', String(s.n === i + 3));
      return e;
    });
    told();
  },
};

/** Print the flat faces of a solid. */
const faces: Topic<{ id: ShapeId }> = {
  name: 'Faces', hello: 'Tap a solid. See its flat faces.', start: () => ({ id: 'cube' }),
  draw({ st, p, say, ctx }, s) {
    const layer = scene(st, p, '#c9ecf7', 372, 232, 590);
    const [cx, top, cardY] = p.tall ? [194, 126, 226] : [200, 122, 226];
    const area = st.el('g', {}, layer);
    const paint = (fresh: boolean) => {
      area.replaceChildren();
      paper(st, cx, p.tall ? 30 : 20, 260, 44, WHITE, area);
      word(st, cx, p.tall ? 38 : 28, SHAPES[s.id].name, 26, area);
      const solid = solidCut(st, s.id, 1.2, st.g(cx, top, area));
      paper(st, cx, cardY, 384, 76, WHITE, area);
      const prints = FACE_PRINTS[s.id]!;
      prints.forEach((f, i) => {
        const x = cx + (i - (prints.length - 1) / 2) * 62, o = st.g(x, cardY, area);
        const print = flatCut(st, f, f === 'rectangle' ? 20 : 24, o);
        if (fresh) st.play(print, [{ translate: `${cx - x}px ${top - cardY}px` }, { translate: '0px 0px' }], { duration: 500, delay: i * 220, easing: 'ease-out', fill: 'backwards' });
      });
      if (!prints.length) word(st, cx, cardY + 8, 'no flat faces', 24, area);
      if (fresh) st.play(solid, [{ scale: '1 0.6' }, { scale: '1 1' }], { duration: 400, easing: 'ease-out' });
    };
    const picks = THREE_D.map((id, i) => {
      const [x, y] = p.tall ? [70 + (i % 3) * 124, 316 + Math.floor(i / 3) * 92] : [455 + (i % 2) * 90, 48 + Math.floor(i / 2) * 88];
      const e = solidBtn(st, x, y, id, 0.64, SHAPES[id].name, () => {
        s.id = id;
        picks.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
        ctx.sfx.tick();
        paint(true);
        const n = FACE_PRINTS[id]!.length;
        say(n ? `A ${id} has ${n} flat ${n === 1 ? 'face' : 'faces'}.` : 'A sphere has no flat faces.');
      }, layer, 80);
      e.setAttribute('data-shape', id);
      e.setAttribute('aria-pressed', String(id === s.id));
      return e;
    });
    paint(false);
  },
};

export const GRADE3_TOPICS = [regular, faces] as unknown as Topic<object>[];
