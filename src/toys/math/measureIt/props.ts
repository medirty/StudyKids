// Props used by more than one Measure It scene: the seesaw, the fish tank and the ruler.
import type { Piece, Stage2D } from './stage';

export type Thing = [string, string, number];

export function seesaw(st: Stage2D) {
  st.paper(st.el('path', { d: 'M200 196 L170 252 H230 Z', fill: '#1f5566' }));
  const beam = st.g(200, 196);
  st.paper(st.el('rect', { x: -140, y: -7, width: 280, height: 14, rx: 7, fill: '#8a5a34' }, beam));
  const left = st.g(-105, -12, beam), right = st.g(105, -12, beam);
  return {
    left, right,
    put(side: Piece, t?: [string, string, number]) {
      side.replaceChildren();
      if (!t) return;
      const i = st.g(0, 0, side);
      st.place(i, 0, -190);
      st.thing(t[0], 52, i);
      void st.go(i, 0, 0, { ms: 450, ease: 'cubic-bezier(.5,0,.9,.6)' }).then(() => st.play(i.firstElementChild!, [{ scale: '1.35 .65' }, { scale: '1 1' }], { duration: 260 }));
    },
    /** 1: the right side is down. -1: the left side is down. */
    tilt(d: number) { void st.go(beam, 200, 196, { r: d * 15, ms: 900, ease: 'cubic-bezier(.3,2,.4,1)' }); },
  };
}

/** A tank with a fish that floats on the water. */
export function tank(st: Stage2D, x: number, y: number, height: number, max: number) {
  const stream = st.el('rect', { x: x + 34, y: y - 46, width: 8, height: 0, fill: '#38BDF8', rx: 4 });
  st.el('rect', { x, y, width: 76, height, fill: '#fff', rx: 10 });
  const water = st.el('rect', { x: x + 4, y: y + height - 3, width: 68, height: 0, fill: '#38BDF8', rx: 6, class: 'mi-water' });
  const fish = st.g(x + 38, y + height - 8), body = st.el('g', {}, fish);
  st.thing('🐠', 26, body);
  st.loop(body, [{ translate: '-16px 0' }, { translate: '16px 0' }], 1300);
  st.el('path', { d: `M${x} ${y - 4}V${y + height}H${x + 76}V${y - 4}`, fill: 'none', stroke: '#475569', 'stroke-width': 5, 'stroke-linejoin': 'round' });
  let now = 0;
  return (level: number) => {
    const up = level > now;
    now = level;
    const wh = (height - 6) * level / max;
    water.setAttribute('y', String(y + height - 3 - wh));
    water.setAttribute('height', String(wh));
    void st.go(fish, x + 38, y + height - 8 - Math.max(0, wh - 18), { ms: 600 });
    if (up) st.play(stream, [{ height: '0px' }, { height: `${height + 40 - wh}px`, offset: 0.4 }, { height: `${height + 40 - wh}px`, offset: 0.7 }, { height: '0px' }], { duration: 600 });
  };
}

export const X0 = 40, CM = 26, cmx = (n: number) => X0 + n * CM;
export function ruler(st: Stage2D, y: number) {
  st.paper(st.el('rect', { x: X0 - 14, y, width: 12 * CM + 28, height: 34, rx: 6, fill: '#ecd49a' }));
  return Array.from({ length: 13 }, (_, i) => {
    st.el('line', { x1: cmx(i), x2: cmx(i), y1: y, y2: y + 12, stroke: '#78350F', 'stroke-width': 2 });
    return st.el('text', { x: cmx(i), y: y + 29, 'font-size': 15, fill: '#78350F' }, st.svg, i);
  });
}

/** `count` blocks in a row: a caterpillar (with a face) or a train (with wheels). */
export function line(st: Stage2D, x: number, y: number, count: number, color: string, kind: 'worm' | 'train') {
  const w = st.g(x, y);
  for (let i = 0; i < count; i++) {
    const seg = st.g(i * 30, 0, w);
    st.paper(seg);
    if (kind === 'worm') {
      st.el('circle', { r: 17, fill: color }, seg);
      st.el('text', { y: 6, 'font-size': 16, fill: '#fff' }, seg, i + 1);
    } else {
      st.el('rect', { x: -14, y: -18, width: 28, height: 30, rx: 8, fill: color }, seg);
      for (const cx of [-7, 7]) st.el('circle', { cx, cy: 16, r: 6, fill: '#334155' }, seg);
    }
  }
  if (kind === 'worm') {
    const head = st.g(count * 30 + 4, -4, w);
    st.paper(head);
    st.el('circle', { r: 21, fill: color }, head);
    for (const cx of [-7, 7]) { st.el('circle', { cx, cy: -5, r: 6, fill: '#fff' }, head); st.el('circle', { cx: cx + 2, cy: -5, r: 3, fill: '#3a2a24' }, head); }
    st.el('path', { d: 'M-7 7 Q0 15 7 7', fill: 'none', stroke: '#3a2a24', 'stroke-width': 3 }, head);
  }
  return w;
}
