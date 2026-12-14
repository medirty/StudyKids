import type { AngleView } from '../../../packs/math/angles';

const NS = 'http://www.w3.org/2000/svg';
const svgEl = (tag: string, attrs: Record<string, string | number>, parent?: Element): SVGElement => {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  parent?.append(e);
  return e;
};

const C = 100;
/** A point `r` away from the centre, at `deg` clockwise from up. */
const at = (deg: number, r: number): [number, number] => {
  const a = (deg * Math.PI) / 180;
  return [Math.round((C + r * Math.sin(a)) * 10) / 10, Math.round((C - r * Math.cos(a)) * 10) / 10];
};
const pt = ([x, y]: [number, number]) => `${x} ${y}`;

const GREY = '#94A3B8', BLUE = '#3B82F6', AMBER = '#F59E0B', INK = '#475569';

/** An arrow from the centre that points `deg` clockwise from up. */
export function arrowGroup(deg: number, colour: string, len = 72): SVGElement {
  const g = svgEl('g', {});
  const tip = at(deg, len), base = at(deg, len - 16);
  const side = (s: number): [number, number] => { const a = ((deg + 90 * s) * Math.PI) / 180; return [base[0] + 8 * Math.sin(a), base[1] - 8 * Math.cos(a)]; };
  svgEl('line', { x1: C, y1: C, x2: base[0], y2: base[1], stroke: colour, 'stroke-width': 7, 'stroke-linecap': 'round' }, g);
  svgEl('polygon', { points: `${pt(tip)} ${pt(side(1))} ${pt(side(-1))}`, fill: colour, stroke: colour, 'stroke-width': 2, 'stroke-linejoin': 'round' }, g);
  return g;
}

/** An arc around the centre from `from` to `from + delta` degrees. A whole turn is drawn as two halves. */
function arcPath(from: number, delta: number, r: number): string {
  if (Math.abs(delta) >= 360) {
    const sweep = delta > 0 ? 1 : 0;
    return `M ${pt(at(from, r))} A ${r} ${r} 0 1 ${sweep} ${pt(at(from + 180, r))} A ${r} ${r} 0 1 ${sweep} ${pt(at(from + 359.9, r))}`;
  }
  return `M ${pt(at(from, r))} A ${r} ${r} 0 ${Math.abs(delta) > 180 ? 1 : 0} ${delta > 0 ? 1 : 0} ${pt(at(from + delta, r))}`;
}

function svgRoot(label: string): SVGElement {
  return svgEl('svg', { viewBox: '0 0 200 200', class: 'w-full max-w-[220px]', role: 'img', 'aria-label': label });
}

/** An arrow that starts at the grey arrow and turns to the blue one, with a curved arrow showing the way. */
export function turnPicture(start: number, delta: number): SVGElement {
  const label = delta === 0 ? 'An arrow' : `An arrow turns ${Math.abs(delta) === 90 ? 'a quarter' : Math.abs(delta) === 180 ? 'half' : 'all the way'} ${delta > 0 ? 'clockwise' : 'anticlockwise'}`;
  const s = svgRoot(label);
  svgEl('circle', { cx: C, cy: C, r: 92, fill: '#F8FAFC', stroke: '#E2E8F0', 'stroke-width': 3 }, s);
  if (delta !== 0) {
    svgEl('path', { d: arcPath(start, delta, 44), fill: 'none', stroke: AMBER, 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-dasharray': '2 9' }, s);
    // Arrow head at the end of the arc, pointing the way the turn goes.
    const end = start + delta, dir = delta > 0 ? 1 : -1;
    const from = at(end, 44), t = ((end + 90 * dir) * Math.PI) / 180, n = t + Math.PI / 2;
    const corner = (k: number): [number, number] => [from[0] + 6 * k * Math.sin(n), from[1] - 6 * k * Math.cos(n)];
    const head: [number, number] = [from[0] + 11 * Math.sin(t), from[1] - 11 * Math.cos(t)];
    svgEl('polygon', { points: `${pt(corner(1))} ${pt(corner(-1))} ${pt(head)}`, fill: AMBER }, s);
    s.append(arrowGroup(start, GREY));
    s.append(arrowGroup(end, BLUE));
  } else s.append(arrowGroup(start, BLUE));
  svgEl('circle', { cx: C, cy: C, r: 7, fill: INK }, s);
  return s;
}

/** Two lines meeting at a corner. The small curve marks the opening. */
export function anglePicture(deg: number, rot: number, opts: { right?: boolean } = {}): SVGElement {
  const s = svgRoot(opts.right ? 'A right angle' : 'An angle');
  const a = rot, b = rot + deg, len = opts.right ? 62 : 78;
  const g = svgEl('g', {}, s);
  const wedge = `M ${C} ${C} L ${pt(at(a, 30))} A 30 30 0 ${deg > 180 ? 1 : 0} 1 ${pt(at(b, 30))} Z`;
  svgEl('path', { d: wedge, fill: '#FEF3C7', stroke: 'none' }, g);
  svgEl('line', { x1: C, y1: C, x2: at(a, len)[0], y2: at(a, len)[1], stroke: BLUE, 'stroke-width': 6, 'stroke-linecap': 'round' }, g);
  svgEl('line', { x1: C, y1: C, x2: at(b, len)[0], y2: at(b, len)[1], stroke: BLUE, 'stroke-width': 6, 'stroke-linecap': 'round' }, g);
  svgEl('circle', { cx: C, cy: C, r: 5, fill: INK }, g);
  if (opts.right) {
    const p = at(a, 22), q = at(b, 22), r = [p[0] + q[0] - C, p[1] + q[1] - C];
    svgEl('polyline', { points: `${pt(p)} ${r[0]} ${r[1]} ${pt(q)}`, fill: 'none', stroke: AMBER, 'stroke-width': 3 }, g);
  }
  return s;
}

/** The corner of a square, as a reference to compare against. */
export function rightAngleCorner(): SVGElement {
  return anglePicture(90, 0, { right: true });
}

export function pictureFor(v: AngleView): SVGElement {
  return v.type === 'turn' ? turnPicture(v.start, v.delta) : anglePicture(v.deg, v.rot);
}
