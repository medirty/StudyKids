import type { Stage, SubjectId, View } from '../../core/types';
import { VISIBLE_GRADES } from '../../core/grades';
import { DEMO_SUBJECTS, SUBJECTS } from '../../content/subjects';
import { BTN, button, h } from '../dom';
import { HOHO_SVG } from '../hoho';

export interface GradeMenuProps {
  openGrades: Stage[];
  /** Grade whose preview shows first; the first open grade if omitted. */
  initial?: Stage | null;
  onPick(grade: Stage): void;
}

const stroke = (paths: string) =>
  `<svg width="30" height="30" viewBox="0 0 28 28" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
const SUBJECT_ICONS: Partial<Record<SubjectId, string>> = {
  math: stroke('<path d="M5 9h8M9 5v8M15 17h6M5 17l6 6M11 17l-6 6M15 9h6"/>'),
  gp: stroke('<circle cx="14" cy="14" r="10"/><path d="M4 14h20M14 4c-7 6-7 14 0 20M14 4c7 6 7 14 0 20"/>'),
  art: stroke('<path d="M14 4a10 10 0 100 20c3 0 1-4 3-5s7 1 7-5C24 8 20 4 14 4z"/><path d="M9 12h0M13 9h0M18 10h0"/>'),
};

function svg(markup: string): HTMLElement {
  const box = h('span', { class: 'shrink-0 flex' });
  box.innerHTML = markup; // constants from this app only
  return box;
}

/** Home page: parents see what each grade practises, then start playing. */
export function renderGradeMenu(el: HTMLElement, props: GradeMenuProps): View {
  const tabs = h('div', { class: 'grid grid-cols-3 gap-2' });
  const sheet = h('div', { class: 'bg-white border-2 border-slate-200 rounded-3xl p-3 grid auto-rows-fr gap-2', role: 'grade-preview' });
  let selected = props.initial && props.openGrades.includes(props.initial) ? props.initial : props.openGrades[0];
  const play = button('', () => props.onPick(selected), 'bg-emerald-700 text-white text-2xl min-h-16', 'play-grade');

  function paint() {
    for (const t of tabs.querySelectorAll<HTMLElement>('[data-grade]')) {
      const on = t.dataset.grade === String(selected);
      t.setAttribute('aria-pressed', String(on));
      t.classList.toggle('bg-slate-800', on);
      t.classList.toggle('text-white', on);
      t.classList.toggle('bg-white', !on);
      t.classList.toggle('text-slate-700', !on);
    }
    sheet.replaceChildren(...DEMO_SUBJECTS.map(demo => h('div', {
      class: 'flex items-center gap-3 rounded-2xl p-4 min-h-24 text-white',
      style: { backgroundColor: demo.color },
      role: 'preview-subject',
    },
      svg(SUBJECT_ICONS[demo.id] ?? ''),
      h('div', { class: 'min-w-0' },
        h('h2', { class: 'font-display font-semibold text-xl leading-tight', text: SUBJECTS.find(s => s.id === demo.id)!.title }),
        h('p', { class: 'text-base leading-snug', text: demo.blurbs[selected] ?? '' })))));
    play.textContent = `Play Grade ${selected}`;
  }

  for (const g of VISIBLE_GRADES) {
    const open = props.openGrades.includes(g);
    const tab = h('button', {
      class: `${BTN} !flex-col !gap-0 !px-2 text-lg border-2 ${open ? 'border-slate-300' : 'border-dashed border-slate-400 opacity-60 !cursor-default'}`,
      role: 'grade-card',
      attrs: { type: 'button', 'data-grade': String(g), ...(open ? {} : { 'aria-disabled': 'true' }) },
    }, h('span', { class: 'whitespace-nowrap', text: `Grade ${g}` }), !open && h('span', { class: 'text-sm', text: '🔒 Soon' }));
    if (open) tab.addEventListener('click', () => { selected = g; paint(); });
    tabs.append(tab);
  }
  paint();

  const wrap = h('section', { class: 'flex flex-col gap-4 w-full max-w-md mx-auto' },
    h('div', { class: 'flex items-center gap-3' },
      svg(HOHO_SVG),
      h('h1', { class: 'font-display font-bold text-3xl leading-tight text-slate-700', text: 'See what your child will practise' })),
    tabs, sheet, play,
    h('p', { class: 'text-center text-slate-600', text: 'Free demo. No sign-up needed.' }));
  el.append(wrap);
  return { destroy: () => wrap.remove() };
}
