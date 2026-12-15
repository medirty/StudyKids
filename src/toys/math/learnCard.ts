import { h } from '../../ui/dom';

/** A short "Good to know" card for Explore. It teaches the ideas that Challenge asks about at that grade. */
export function learnCard(lines: string[], visual?: HTMLElement): HTMLElement {
  return h('div', { class: 'bg-amber-50 rounded-2xl border-4 border-amber-200 p-3 flex flex-col gap-1', role: 'learn' },
    h('h3', { class: 'font-display text-base font-bold text-amber-900', text: 'Good to know' }),
    visual ?? null,
    ...lines.map(t => h('p', { class: 'text-sm font-bold text-slate-700', text: t })));
}
