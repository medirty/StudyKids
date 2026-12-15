import { h } from '../../../ui/dom';
import type { ChanceView } from '../../../packs/math/chanceSpinner';
import { COLOUR_DOT, COLOUR_HEX, type SpinColour } from './shared';

const NS = 'http://www.w3.org/2000/svg';
const svgEl = (tag: string, attrs: Record<string, string | number>, parent?: Element): SVGElement => {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  parent?.append(e);
  return e;
};

export interface SpinnerPicture { el: HTMLElement; spinTo(index: number): void }

/** A wheel with equal coloured parts and a pointer on top. spinTo(i) turns the wheel so the pointer ends on part i. */
export function spinnerPicture(sectors: SpinColour[]): SpinnerPicture {
  const n = sectors.length;
  const s = svgEl('svg', { viewBox: '0 0 200 214', class: 'w-full max-w-[220px]', role: 'img', 'aria-label': 'A spinner with coloured parts' });
  const wheel = svgEl('g', { style: 'transform-origin:100px 114px;transition:transform 0.9s cubic-bezier(.2,.8,.2,1)' }, s) as SVGElement;
  const step = (2 * Math.PI) / n;
  const pt = (a: number, r: number): [number, number] => [100 + r * Math.sin(a), 114 - r * Math.cos(a)];
  sectors.forEach((c, i) => {
    const [x1, y1] = pt(i * step, 90), [x2, y2] = pt((i + 1) * step, 90);
    svgEl('path', { d: `M100 114 L${x1.toFixed(2)} ${y1.toFixed(2)} A90 90 0 ${step > Math.PI ? 1 : 0} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`, fill: COLOUR_HEX[c], stroke: '#fff', 'stroke-width': 4, 'data-sector': i }, wheel);
  });
  svgEl('circle', { cx: 100, cy: 114, r: 9, fill: '#fff', stroke: '#94A3B8', 'stroke-width': 3 }, wheel);
  svgEl('path', { d: 'M100 28 L89 4 L111 4 Z', fill: '#1E293B', stroke: '#fff', 'stroke-width': 2 }, s);
  let turn = 0;
  return {
    el: h('div', { class: 'flex justify-center w-full', role: 'spinner-picture' }, s as unknown as Node),
    spinTo(i) {
      const centre = ((i + 0.5) / n) * 360;
      turn = (Math.floor(turn / 360) + 4) * 360 - centre;
      wheel.style.transform = `rotate(${turn}deg)`;
    },
  };
}

const ROW = 'flex flex-wrap justify-center gap-1 bg-white rounded-2xl border-4 border-slate-100 p-2 w-full';

/** One picture for each spin, in the order they came up. */
export function spinsPicture(results: SpinColour[]): HTMLElement {
  return h('div', { class: ROW, role: 'spins-picture' }, ...results.map(c => h('span', { class: 'text-3xl leading-none', text: COLOUR_DOT[c] })));
}

/** A row of pictures (a pattern). */
export function sequencePicture(items: string[]): HTMLElement {
  return h('div', { class: ROW, role: 'sequence-picture' }, ...items.map(e => h('span', { class: 'text-3xl leading-none', text: e })));
}

/** How many times each colour came up, written as numbers. */
export function tallyPicture(counts: { colour: SpinColour; n: number }[]): HTMLElement {
  return h('div', { class: 'w-full flex flex-col gap-1', role: 'tally-picture' },
    h('div', { class: 'grid grid-cols-2 gap-1 text-xs font-extrabold uppercase tracking-wider text-slate-400 text-center' }, h('div', { text: 'Colour' }), h('div', { text: 'Times' })),
    ...counts.map(c => h('div', { class: 'grid grid-cols-2 gap-1' },
      h('div', { class: 'bg-white border-2 border-slate-100 rounded-xl px-2 py-1 text-sm font-bold text-slate-700 text-center', text: `${COLOUR_DOT[c.colour]} ${c.colour}` }),
      h('div', { class: 'bg-white border-2 border-slate-100 rounded-xl px-2 py-1 font-display text-lg font-bold text-ocean text-center', text: String(c.n) }))));
}

export const dieFace = (n: number): string => String.fromCodePoint(0x267f + n); // U+2680..2685

export function diePicture(): HTMLElement {
  return h('div', { class: 'text-7xl leading-none text-center py-2', role: 'die-picture', text: '🎲' });
}

/** The picture for a question. */
export function pictureFor(view: ChanceView): HTMLElement {
  switch (view.type) {
    case 'spinner': return spinnerPicture(view.sectors).el;
    case 'sequence': return sequencePicture(view.items);
    case 'spins': return spinsPicture(view.results);
    case 'tally': return tallyPicture(view.counts);
    case 'die': return diePicture();
  }
}
