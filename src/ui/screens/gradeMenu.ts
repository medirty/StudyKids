import type { Speech, Stage, SubjectId, ToyEngine, View } from '../../core/types';
import { VISIBLE_GRADES } from '../../core/grades';
import { DEMO_SUBJECTS, SUBJECTS } from '../../content/subjects';
import { BTN, h } from '../dom';
import { HOHO_SVG } from '../hoho';
import { speakButton } from '../speakButton';

export interface GradeMenuProps {
  openGrades: Stage[];
  /** Grade selected first; the first open grade if omitted. */
  initial?: Stage | null;
  toys: ToyEngine<any, any>[]; // eslint-disable-line @typescript-eslint/no-explicit-any
  speech: Speech;
  onGrade(grade: Stage): void;
  hrefFor(grade: Stage, subject: SubjectId): string;
  onOpen(grade: Stage, subject: SubjectId): void;
}

const stroke = (paths: string) =>
  `<svg width="44" height="44" viewBox="0 0 28 28" fill="none" stroke="#1E293B" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
const SUBJECT_ICONS: Partial<Record<SubjectId, string>> = {
  math: stroke('<path d="M5 9h8M9 5v8M15 17h6M5 17l6 6M11 17l-6 6M15 9h6"/>'),
  gp: stroke('<circle cx="14" cy="14" r="10"/><path d="M4 14h20M14 4c-7 6-7 14 0 20M14 4c7 6 7 14 0 20"/>'),
  art: stroke('<path d="M14 4a10 10 0 100 20c3 0 1-4 3-5s7 1 7-5C24 8 20 4 14 4z"/><path d="M9 12h0M13 9h0M18 10h0"/>'),
};

const SOON_TINTS = ['#FFE3EC', '#DDF7E3', '#FFF0B8', '#EADFFF', '#D6F4F4'];

function svg(markup: string): HTMLElement {
  const box = h('span', { class: 'shrink-0 flex' });
  box.innerHTML = markup; // constants from this app only
  return box;
}

/** Home page: pick a grade, then tap a subject to see its games. */
export function renderGradeMenu(el: HTMLElement, props: GradeMenuProps): View {
  const tabs = h('div', { class: 'grid grid-cols-3 gap-2 w-full max-w-md mx-auto' });
  const open = h('div', { class: 'grid grid-cols-1 md:grid-cols-3 auto-rows-fr gap-4' });
  const soon = h('div', { class: 'grid grid-cols-2 md:grid-cols-5 gap-2' });
  let selected = props.initial && props.openGrades.includes(props.initial) ? props.initial : props.openGrades[0];

  function subjectCard(demo: (typeof DEMO_SUBJECTS)[number], grade: Stage): HTMLElement {
    const title = SUBJECTS.find(s => s.id === demo.id)!.title;
    const card = h('a', {
      class: 'toy-btn toy-card rounded-3xl p-4 pr-20 md:px-3 md:pt-6 md:pb-20 flex md:flex-col items-center md:justify-center md:text-center gap-3 text-slate-800 min-h-28 md:min-h-64 h-full no-underline cursor-pointer',
      style: { backgroundColor: demo.color },
      role: 'subject',
      attrs: { href: props.hrefFor(grade, demo.id) },
    },
      svg(SUBJECT_ICONS[demo.id] ?? ''),
      h('span', { class: 'flex flex-col gap-1 min-w-0' },
        h('span', { class: 'font-display font-semibold text-2xl leading-tight', text: title }),
        h('span', { class: 'text-base leading-snug', text: demo.blurbs[grade] ?? '' })));
    card.addEventListener('click', e => { e.preventDefault(); props.onOpen(grade, demo.id); });
    return h('div', { class: 'relative' }, card,
      speakButton(title, props.speech, 'absolute right-4 top-1/2 -translate-y-1/2 md:right-auto md:left-1/2 md:-translate-x-1/2 md:top-auto md:bottom-4 md:translate-y-0 !w-12 !h-12'));
  }

  function paint() {
    for (const t of tabs.querySelectorAll<HTMLElement>('[data-grade]')) {
      const on = t.dataset.grade === String(selected);
      t.setAttribute('aria-pressed', String(on));
      t.classList.toggle('bg-[#7C3AED]', on);
      t.classList.toggle('border-[#7C3AED]', on);
      t.classList.toggle('border-slate-300', !on && t.getAttribute('aria-disabled') === null);
      t.classList.toggle('text-white', on);
      t.classList.toggle('bg-white', !on);
      t.classList.toggle('text-slate-700', !on);
    }
    const playable = DEMO_SUBJECTS.filter(d => props.toys.some(t => t.meta.subject === d.id && t.meta.stages.includes(selected)));
    open.replaceChildren(...playable.map(d => subjectCard(d, selected)));
    soon.replaceChildren(...SUBJECTS.filter(s => !playable.some(d => d.id === s.id)).map((s, i) => h('div', {
      class: 'rounded-2xl px-3 flex items-center md:justify-center gap-2 min-h-14 h-full text-slate-600 border-2 border-dashed border-slate-400',
      style: { backgroundColor: SOON_TINTS[i % SOON_TINTS.length] },
      role: 'subject-locked',
      attrs: { 'aria-disabled': 'true' },
    },
      h('span', { text: '🔒', attrs: { 'aria-hidden': 'true' } }),
      h('span', { class: 'font-bold leading-tight', text: s.title }))));
  }

  for (const g of VISIBLE_GRADES) {
    const isOpen = props.openGrades.includes(g);
    const tab = h('button', {
      class: `${BTN} !flex-col !gap-0 !px-2 text-lg border-2 ${isOpen ? 'border-slate-300' : 'border-dashed border-slate-400 opacity-60 !cursor-default'}`,
      role: 'grade-card',
      attrs: { type: 'button', 'data-grade': String(g), ...(isOpen ? {} : { 'aria-disabled': 'true' }) },
    }, h('span', { class: 'whitespace-nowrap', text: `Grade ${g}` }), !isOpen && h('span', { class: 'text-sm', text: '🔒 Soon' }));
    if (isOpen) tab.addEventListener('click', () => { selected = g; paint(); props.onGrade(g); });
    tabs.append(tab);
  }
  paint();

  const wrap = h('section', { class: 'flex flex-col gap-4 w-full', role: 'home-page' },
    h('div', { class: 'flex items-center justify-center gap-3' },
      svg(HOHO_SVG),
      h('h1', { class: 'font-display font-bold text-3xl md:text-4xl leading-tight text-slate-700', text: 'What do you want to play?' })),
    tabs, open,
    h('h2', { class: 'font-display font-semibold text-lg text-slate-700 mt-2 -mb-2', text: 'Coming soon' }),
    soon,
    h('p', { class: 'text-center text-slate-600', text: 'Free demo. No sign-up needed.' }));
  el.append(wrap);
  return { destroy: () => wrap.remove() };
}
