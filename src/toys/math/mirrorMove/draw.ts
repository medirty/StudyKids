import type { MirrorView } from '../../../packs/math/mirrorMove';
import { GRID, type Axis, type Cell } from './shared';

const NS = 'http://www.w3.org/2000/svg';
const svgEl = (tag: string, attrs: Record<string, string | number>, parent?: Element): SVGElement => {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  parent?.append(e);
  return e;
};

const BLUE = '#3B82F6', AMBER = '#F59E0B', ROSE = '#F43F5E', INK = '#475569';

/** A shape made of squares, centred in a 4 by 4 box so every shape gets the same room. */
export function cellsPicture(cells: Cell[], label: string, colour = BLUE): SVGElement {
  const U = 22;
  const rows = Math.max(...cells.map(([r]) => r)) + 1, cols = Math.max(...cells.map(([, c]) => c)) + 1;
  const s = svgEl('svg', { viewBox: `0 0 ${4 * U} ${4 * U}`, class: 'w-full max-w-[110px]', role: 'img', 'aria-label': label });
  const ox = ((4 - cols) * U) / 2, oy = ((4 - rows) * U) / 2;
  for (const [r, c] of cells) svgEl('rect', { x: ox + c * U + 1, y: oy + r * U + 1, width: U - 2, height: U - 2, rx: 4, fill: colour }, s);
  return s;
}

/** A pattern of squares ('#' is filled). The dashed line, if any, runs through the middle. */
export function symPicture(rows: string[], line?: Axis): SVGElement {
  const U = 26, P = 16;
  const w = rows[0].length * U, hgt = rows.length * U;
  const s = svgEl('svg', { viewBox: `0 0 ${w + 2 * P} ${hgt + 2 * P}`, class: 'w-full max-w-[180px]', role: 'img', 'aria-label': line ? `A shape with a dashed ${line} line` : 'A shape' });
  rows.forEach((row, r) => [...row].forEach((ch, c) => {
    if (ch === '#') svgEl('rect', { x: P + c * U + 1, y: P + r * U + 1, width: U - 2, height: U - 2, rx: 4, fill: BLUE }, s);
  }));
  if (line === 'vertical') svgEl('line', { x1: P + w / 2, y1: 4, x2: P + w / 2, y2: hgt + 2 * P - 4, stroke: ROSE, 'stroke-width': 3, 'stroke-dasharray': '6 5', 'stroke-linecap': 'round' }, s);
  if (line === 'horizontal') svgEl('line', { x1: 4, y1: P + hgt / 2, x2: w + 2 * P - 4, y2: P + hgt / 2, stroke: ROSE, 'stroke-width': 3, 'stroke-dasharray': '6 5', 'stroke-linecap': 'round' }, s);
  return s;
}

let clipId = 0;
/**
 * Like symPicture, but one half can fold over the dashed line. `play()` folds it (the folded half turns orange and
 * see-through, so you can see if it lands on the other half). `reset()` opens it again.
 */
export function foldPicture(rows: string[], line: Axis): { svg: SVGElement; play: () => void; reset: () => void } {
  const U = 26, P = 16;
  const w = rows[0].length * U, hgt = rows.length * U;
  const W = w + 2 * P, H = hgt + 2 * P;
  const vertical = line === 'vertical';
  const L = vertical ? P + w / 2 : P + hgt / 2;
  const s = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, class: 'w-full max-w-[180px]', role: 'img', 'aria-label': `A shape with a dashed ${line} line` });
  const id = `fold-clip-${clipId++}`;
  const defs = svgEl('defs', {}, s);
  const mkClip = (suffix: string, far: boolean) => {
    const cp = svgEl('clipPath', { id: `${id}-${suffix}` }, defs);
    const start = far ? L : 0, len = far ? (vertical ? W : H) - L : L;
    svgEl('rect', vertical ? { x: start, y: 0, width: len, height: H } : { x: 0, y: start, width: W, height: len }, cp);
    return `url(#${id}-${suffix})`;
  };
  const drawShape = (parent: Element) => rows.forEach((row, r) => [...row].forEach((ch, c) => {
    if (ch === '#') svgEl('rect', { x: P + c * U + 1, y: P + r * U + 1, width: U - 2, height: U - 2, rx: 4 }, parent);
  }));
  const base = svgEl('g', { fill: BLUE, 'clip-path': mkClip('near', false) }, s);
  drawShape(base);
  const flap = svgEl('g', {}, s);
  flap.style.transformOrigin = vertical ? `${L}px 0px` : `0px ${L}px`;
  const flapInner = svgEl('g', { fill: BLUE, 'clip-path': mkClip('far', true) }, flap);
  drawShape(flapInner);
  svgEl('line', vertical
    ? { x1: L, y1: 4, x2: L, y2: H - 4, stroke: ROSE, 'stroke-width': 3, 'stroke-dasharray': '6 5', 'stroke-linecap': 'round' }
    : { x1: 4, y1: L, x2: W - 4, y2: L, stroke: ROSE, 'stroke-width': 3, 'stroke-dasharray': '6 5', 'stroke-linecap': 'round' }, s);
  const play = () => {
    flapInner.setAttribute('fill', AMBER);
    flapInner.setAttribute('fill-opacity', '0.75');
    flap.style.transition = 'transform 0.9s ease-in-out';
    flap.style.transform = vertical ? 'scaleX(-1)' : 'scaleY(-1)';
  };
  const reset = () => {
    flapInner.setAttribute('fill', BLUE);
    flapInner.removeAttribute('fill-opacity');
    flap.style.transition = 'none';
    flap.style.transform = 'none';
  };
  return { svg: s, play, reset };
}

/** A flower of `n` petals. `mark` makes the first petal orange so a turn is easy to follow. The returned group is what turns. */
export function petalsPicture(n: number, rot: number, mark = false): { svg: SVGElement; spin: SVGElement } {
  const s = svgEl('svg', { viewBox: '0 0 200 200', class: 'w-full max-w-[200px]', role: 'img', 'aria-label': `A flower with ${n} petals` });
  const spin = svgEl('g', {}, s);
  spin.style.transformOrigin = '100px 100px';
  for (let i = 0; i < n; i++) {
    svgEl('ellipse', { cx: 100, cy: 52, rx: 17, ry: 38, fill: mark && i === 0 ? AMBER : BLUE, transform: `rotate(${rot + (i * 360) / n} 100 100)` }, spin);
  }
  svgEl('circle', { cx: 100, cy: 100, r: 12, fill: INK }, s);
  return { svg: s, spin };
}

const M = 22, U = 32;
/**
 * The mirror grid: letters across the top, numbers down the side, a dashed mirror line in the middle and a dot.
 * `ghost` marks the reflection. When `onPick` is given, every square can be tapped.
 */
export function mirrorGrid(axis: Axis, dot: Cell | null, ghost: Cell | null, onPick?: (cell: Cell) => void): SVGElement {
  const size = M + GRID * U + 4;
  const s = svgEl('svg', { viewBox: `0 0 ${size} ${size}`, class: 'w-full max-w-[240px]', role: 'img', 'aria-label': `A grid with a ${axis === 'vertical' ? 'mirror line going up and down' : 'mirror line going across'}` });
  for (let i = 0; i < GRID; i++) {
    const t = (x: number, y: number, text: string) => { const e = svgEl('text', { x, y, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: '#94A3B8' }, s); e.textContent = text; };
    t(M + i * U + U / 2, 15, 'ABCDEF'[i]);
    t(10, M + i * U + U / 2 + 5, String(i + 1));
  }
  for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) {
    const sq = svgEl('rect', { x: M + c * U, y: M + r * U, width: U, height: U, fill: '#F8FAFC', stroke: '#CBD5E1', 'stroke-width': 1.5 }, s);
    if (onPick) {
      const name = `${'ABCDEF'[c]}${r + 1}`;
      sq.dataset.role = 'mirror-cell';
      sq.dataset.cell = name;
      sq.setAttribute('tabindex', '0');
      sq.setAttribute('aria-label', `Square ${name}`);
      sq.style.cursor = 'pointer';
      sq.addEventListener('click', () => onPick([r, c]));
      sq.addEventListener('keydown', e => { if ((e as KeyboardEvent).key === 'Enter' || (e as KeyboardEvent).key === ' ') { e.preventDefault(); onPick([r, c]); } });
    }
  }
  const mid = (GRID * U) / 2;
  if (axis === 'vertical') svgEl('line', { x1: M + mid, y1: M - 4, x2: M + mid, y2: M + GRID * U + 4, stroke: ROSE, 'stroke-width': 3.5, 'stroke-dasharray': '7 5', 'stroke-linecap': 'round', 'pointer-events': 'none' }, s);
  else svgEl('line', { x1: M - 4, y1: M + mid, x2: M + GRID * U + 4, y2: M + mid, stroke: ROSE, 'stroke-width': 3.5, 'stroke-dasharray': '7 5', 'stroke-linecap': 'round', 'pointer-events': 'none' }, s);
  const centre = ([r, c]: Cell): [number, number] => [M + c * U + U / 2, M + r * U + U / 2];
  if (ghost) { const [x, y] = centre(ghost); svgEl('circle', { cx: x, cy: y, r: 11, fill: 'none', stroke: AMBER, 'stroke-width': 4, 'stroke-dasharray': '4 3', 'pointer-events': 'none' }, s); }
  if (dot) { const [x, y] = centre(dot); svgEl('circle', { cx: x, cy: y, r: 11, fill: ROSE, 'pointer-events': 'none' }, s); }
  return s;
}

export function pictureFor(v: MirrorView, labels: { a: string; b: string }): SVGElement[] {
  switch (v.type) {
    case 'pair': return [cellsPicture(v.a, labels.a), cellsPicture(v.b, labels.b, AMBER)];
    case 'single': return [cellsPicture(v.cells, 'A shape that has been turned')];
    case 'sym': return [symPicture(v.rows, v.line)];
    case 'petals': return [petalsPicture(v.n, v.rot).svg];
    case 'mirror': return [mirrorGrid(v.axis, v.dot, null)];
  }
}
