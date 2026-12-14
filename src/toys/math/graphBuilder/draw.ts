import { h } from '../../../ui/dom';
import type { Cat, ChartStyle, GraphView, SetsData, SetsStyle } from '../../../packs/math/graphBuilder';

const NS = 'http://www.w3.org/2000/svg';
const svgEl = (tag: string, attrs: Record<string, string | number>, parent?: Element): SVGElement => {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  parent?.append(e);
  return e;
};

const COLOURS = ['bg-sky-400', 'bg-amber-400', 'bg-emerald-400', 'bg-rose-400'];
const RAW_GRID = 'flex flex-wrap justify-center gap-1 bg-white rounded-2xl border-4 border-slate-100 p-2 w-full';
const LABEL = 'text-xs font-extrabold text-slate-600 text-center leading-tight';

const catName = (c: Cat) => h('div', { class: LABEL }, h('div', { class: 'text-xl', text: c.emoji }), c.label);

/** Block graph: one column of boxes for each kind. Every column has the same width. */
function blocks(cats: Cat[], max: number): HTMLElement {
  return h('div', { class: 'grid gap-2 items-end w-full', style: { gridTemplateColumns: `repeat(${cats.length}, minmax(0, 1fr))` } },
    ...cats.map((c, i) => h('div', { class: 'flex flex-col items-center gap-1 min-w-0' },
      h('div', { class: 'flex flex-col-reverse gap-[3px] w-full items-center justify-start', style: { minHeight: `${max * 22}px` } },
        ...Array.from({ length: c.n }, () => h('div', { class: `${COLOURS[i % 4]} rounded-md w-[70%] max-w-[44px] h-[19px]` }))),
      catName(c))));
}

/** Pictogram: one picture for each vote, in a row. */
function picto(cats: Cat[]): HTMLElement {
  return h('div', { class: 'flex flex-col gap-1 w-full' },
    ...cats.map(c => h('div', { class: 'grid items-center gap-2 bg-white rounded-xl border-2 border-slate-100 px-2 py-1', style: { gridTemplateColumns: '84px minmax(0, 1fr)' } },
      h('div', { class: 'text-xs font-extrabold text-slate-600 leading-tight', text: `${c.emoji} ${c.label}` }),
      h('div', { class: 'flex flex-wrap gap-[2px] text-xl min-h-8 items-center', text: c.emoji.repeat(c.n) }))));
}

/** Frequency table with the numbers written out. */
function table(cats: Cat[]): HTMLElement {
  return h('div', { class: 'w-full flex flex-col gap-1' },
    h('div', { class: 'grid grid-cols-2 gap-1 text-xs font-extrabold uppercase tracking-wider text-slate-400 text-center' }, h('div', { text: 'Kind' }), h('div', { text: 'How many' })),
    ...cats.map(c => h('div', { class: 'grid grid-cols-2 gap-1' },
      h('div', { class: 'bg-white border-2 border-slate-100 rounded-xl px-2 py-1 text-sm font-bold text-slate-700 text-center', text: `${c.emoji} ${c.label}` }),
      h('div', { class: 'bg-white border-2 border-slate-100 rounded-xl px-2 py-1 font-display text-lg font-bold text-ocean text-center', text: String(c.n) }))));
}

/** Tally marks: four lines and a line across make five. */
function tallyMarks(n: number): HTMLElement {
  const bar = () => h('div', { class: 'w-[3px] h-6 bg-slate-600 rounded' });
  const wrap = h('div', { class: 'flex flex-wrap items-center gap-2', role: 'tally' });
  for (let left = n; left > 0; left -= 5) {
    const g = Math.min(5, left);
    const grp = h('div', { class: 'relative flex gap-[5px] items-center' }, ...Array.from({ length: Math.min(g, 4) }, bar));
    if (g === 5) grp.append(h('div', { class: 'absolute left-[-2px] right-[-2px] top-1/2 h-[3px] bg-slate-600 rounded', style: { transform: 'rotate(-30deg)' } }));
    wrap.append(grp);
  }
  return wrap;
}
function tally(cats: Cat[]): HTMLElement {
  return h('div', { class: 'w-full flex flex-col gap-1' },
    ...cats.map(c => h('div', { class: 'grid items-center gap-2 bg-white rounded-xl border-2 border-slate-100 px-2 py-1', style: { gridTemplateColumns: '84px minmax(0, 1fr)' } },
      h('div', { class: 'text-xs font-extrabold text-slate-600 leading-tight', text: `${c.emoji} ${c.label}` }), tallyMarks(c.n))));
}

/** Bar chart: bars go across, and the numbers underneath are the scale. */
function bars(cats: Cat[], max: number): HTMLElement {
  const ticks = Array.from({ length: max + 1 }, (_, i) => i);
  return h('div', { class: 'w-full flex flex-col gap-1' },
    ...cats.map((c, i) => h('div', { class: 'grid items-center gap-2', style: { gridTemplateColumns: '84px minmax(0, 1fr)' } },
      h('div', { class: 'text-xs font-extrabold text-slate-600 leading-tight', text: `${c.emoji} ${c.label}` }),
      h('div', { class: 'h-7 border-l-2 border-slate-400 bg-slate-50 relative' },
        h('div', { class: `${COLOURS[i % 4]} h-full rounded-r-md`, style: { width: `${(c.n / max) * 100}%` } })))),
    h('div', { class: 'grid gap-2', style: { gridTemplateColumns: '84px minmax(0, 1fr)' } }, h('div'),
      h('div', { class: 'flex justify-between text-[11px] font-bold text-slate-500 border-t-2 border-slate-400 pt-0.5' }, ...ticks.map(t => h('span', { text: String(t) })))));
}

export function chartPicture(style: ChartStyle, cats: Cat[], max: number): HTMLElement {
  const body = style === 'blocks' ? blocks(cats, max) : style === 'picto' ? picto(cats) : style === 'table' ? table(cats) : style === 'tally' ? tally(cats) : bars(cats, max);
  return h('div', { class: 'w-full', role: `chart-${style}` }, body);
}

/** Loose pictures, one for each thing, to count. */
export function rawPicture(items: string[]): HTMLElement {
  return h('div', { class: RAW_GRID, role: 'raw-pictures' }, ...items.map(e => h('span', { class: 'text-2xl leading-none', text: e })));
}

export const SET_REGIONS = ['onlyA', 'both', 'onlyB', 'neither'] as const;
export type SetRegion = (typeof SET_REGIONS)[number];

/** Venn or Carroll diagram of two groups that overlap. `onPick` makes every region tappable (Explore only). */
export function setsPicture(style: SetsStyle, d: SetsData, onPick?: (r: SetRegion) => void, on?: SetRegion | null): HTMLElement {
  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
  if (style === 'carroll') {
    const cell = (r: SetRegion) => {
      const c = h(onPick ? 'button' : 'div', { class: `rounded-xl border-4 font-display text-xl font-bold text-ocean text-center py-3 ${on === r ? 'border-amber-400 bg-amber-100' : 'border-slate-200 bg-white'}`, text: String(d[r]), attrs: { 'data-region': r } });
      if (onPick) { (c as HTMLButtonElement).type = 'button'; c.addEventListener('click', () => onPick(r)); }
      return c;
    };
    const head = (t: string) => h('div', { class: 'text-xs font-extrabold text-slate-500 text-center self-center leading-tight', text: t });
    return h('div', { class: 'grid grid-cols-[84px_1fr_1fr] gap-2 w-full items-stretch', role: 'sets-carroll' },
      h('div'), head(cap(d.a)), head(`Not ${d.a}`),
      head(cap(d.b)), cell('both'), cell('onlyB'),
      head(`Not ${d.b}`), cell('onlyA'), cell('neither'));
  }
  const s = svgEl('svg', { viewBox: '0 0 300 190', class: 'w-full max-w-[360px]', role: 'img', 'aria-label': `A Venn diagram of ${d.a} and ${d.b}` });
  svgEl('rect', { x: 4, y: 4, width: 292, height: 182, rx: 14, fill: '#F8FAFC', stroke: '#CBD5E1', 'stroke-width': 3 }, s);
  svgEl('circle', { cx: 112, cy: 100, r: 66, fill: '#38BDF8', 'fill-opacity': 0.4, stroke: '#0284C7', 'stroke-width': 3 }, s);
  svgEl('circle', { cx: 188, cy: 100, r: 66, fill: '#FBBF24', 'fill-opacity': 0.4, stroke: '#D97706', 'stroke-width': 3 }, s);
  const word = (x: number, y: number, t: string) => { const e = svgEl('text', { x, y, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 800, fill: '#475569' }, s); e.textContent = t; };
  word(88, 22, cap(d.a)); word(212, 22, cap(d.b));
  const num = (r: SetRegion, x: number, y: number) => {
    const g = svgEl('g', { 'data-region': r, style: onPick ? 'cursor:pointer' : '' }, s);
    svgEl('circle', { cx: x, cy: y - 7, r: 19, fill: on === r ? '#FDE68A' : 'transparent', stroke: on === r ? '#F59E0B' : 'transparent', 'stroke-width': 3 }, g);
    const t = svgEl('text', { x, y, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 800, fill: '#0F172A' }, g);
    t.textContent = String(d[r]);
    if (onPick) g.addEventListener('click', () => onPick(r));
  };
  num('onlyA', 80, 108); num('both', 150, 108); num('onlyB', 220, 108); num('neither', 264, 172);
  return h('div', { class: 'flex justify-center w-full', role: 'sets-venn' }, s as unknown as Node);
}

export function itemPicture(emoji: string): HTMLElement {
  return h('div', { class: 'text-7xl leading-none text-center py-2', role: 'sort-item', text: emoji });
}

/** The picture for a question: chart, loose pictures, one item or a sets diagram. */
export function pictureFor(view: GraphView, max: number): HTMLElement {
  switch (view.type) {
    case 'chart': return h('div', { class: 'w-full flex flex-col gap-2' }, h('div', { class: 'text-sm font-extrabold text-slate-500 text-center', text: view.title }), chartPicture(view.style, view.cats, max));
    case 'raw': return h('div', { class: 'w-full flex flex-col gap-2' }, h('div', { class: 'text-sm font-extrabold text-slate-500 text-center', text: view.title }), rawPicture(view.items));
    case 'item': return itemPicture(view.emoji);
    case 'sets': return setsPicture(view.style, view.data);
  }
}
