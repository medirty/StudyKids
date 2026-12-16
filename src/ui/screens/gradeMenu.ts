import type { Stage, View } from '../../core/types';
import { VISIBLE_GRADES } from '../../core/grades';
import { h } from '../dom';

export interface GradeMenuProps {
  openGrades: Stage[];
  onPick(grade: Stage): void;
}

// One friendly colour per grade (white text on each stays readable at large sizes).
const GRADE_COLORS: Record<Stage, string> = {
  1: '#F59E0B', 2: '#FF6B6B', 3: '#10B981', 4: '#3B82F6', 5: '#8B5CF6', 6: '#EC4899',
};

export function renderGradeMenu(el: HTMLElement, props: GradeMenuProps): View {
  const grid = h('div', { class: 'grid grid-cols-1 sm:grid-cols-3 gap-4 w-full max-w-xs sm:max-w-none mx-auto' });
  for (const g of VISIBLE_GRADES) {
    const open = props.openGrades.includes(g);
    const color = GRADE_COLORS[g];
    const inner = [
      h('span', { class: 'font-display font-bold text-4xl leading-none whitespace-nowrap', text: `Grade ${g}` }),
    ];
    let card: HTMLElement;
    if (open) {
      card = h('a', {
        class: 'toy-btn toy-card rounded-3xl px-3 pb-5 pt-5 flex flex-col items-center justify-center gap-2 text-white min-h-44 h-full no-underline cursor-pointer',
        style: { backgroundColor: color },
        role: 'grade-card',
        attrs: { href: `#/k/${g}`, 'data-grade': String(g) },
      }, ...inner);
      card.addEventListener('click', e => { e.preventDefault(); props.onPick(g); });
    } else {
      card = h('div', {
        class: 'rounded-3xl px-3 pb-5 pt-5 flex flex-col items-center justify-center gap-2 text-slate-500 min-h-44 h-full opacity-60 border-4 border-dashed',
        style: { borderColor: color, backgroundColor: '#F5EFE0' },
        role: 'grade-card',
        attrs: { 'aria-disabled': 'true', 'data-grade': String(g) },
      }, ...inner, h('span', { class: 'font-display font-semibold text-sm', text: '🔒 Soon' }));
    }
    grid.append(h('div', { class: 'min-w-0' }, card));
  }
  const wrap = h('section', { class: 'flex flex-col items-center justify-center gap-5 w-full min-h-[calc(100vh-10rem)]' },
    h('h1', { class: 'font-display font-bold text-3xl sm:text-4xl text-slate-700 text-center', text: 'Choose your grade' }),
    grid);
  el.append(wrap);
  return { destroy: () => wrap.remove() };
}
