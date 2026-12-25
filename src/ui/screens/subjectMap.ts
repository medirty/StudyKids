import type { Stage, ToyEngine, View } from '../../core/types';
import type { Speech } from '../../core/types';
import { DEMO_SUBJECTS, SUBJECTS } from '../../content/subjects';
import { h } from '../dom';
import { speakButton } from '../speakButton';

export interface SubjectMapProps {
  stage: Stage;
  toys: ToyEngine<any, any>[]; // eslint-disable-line @typescript-eslint/no-explicit-any
  speech: Speech;
  hrefFor(subject: string): string;
  onOpen(subject: string): void;
}

export function renderSubjectMap(el: HTMLElement, props: SubjectMapProps): View {
  const open = h('div', { class: 'grid grid-cols-1 md:grid-cols-3 gap-4 w-full' });
  const soon = h('div', { class: 'grid grid-cols-2 md:grid-cols-5 gap-2 w-full' });
  const isOpen = new Set<string>();
  for (const demo of DEMO_SUBJECTS) {
    if (!props.toys.some(t => t.meta.subject === demo.id && t.meta.stages.includes(props.stage))) continue;
    isOpen.add(demo.id);
    const s = SUBJECTS.find(x => x.id === demo.id)!;
    const card = h('a', {
      class: 'toy-btn toy-card rounded-3xl p-5 pr-20 flex flex-col justify-center gap-1 text-white min-h-28 h-full no-underline cursor-pointer',
      style: { backgroundColor: demo.color },
      role: 'subject',
      attrs: { href: props.hrefFor(s.id) },
    },
      h('span', { class: 'font-display font-semibold text-2xl leading-tight', text: s.title }),
      h('span', { class: 'text-base', text: demo.blurbs[props.stage] ?? '' }));
    card.addEventListener('click', e => { e.preventDefault(); props.onOpen(s.id); });
    open.append(h('div', { class: 'relative' }, card,
      speakButton(s.title, props.speech, 'absolute top-1/2 -translate-y-1/2 right-4 !w-12 !h-12')));
  }
  for (const s of SUBJECTS) {
    if (isOpen.has(s.id)) continue;
    soon.append(h('div', {
      class: 'rounded-2xl px-3 flex items-center gap-2 min-h-14 h-full text-slate-600 border-2 border-dashed border-slate-400',
      style: { backgroundColor: '#F5EFE0' },
      role: 'subject-locked',
      attrs: { 'aria-disabled': 'true' },
    },
      h('span', { text: '🔒', attrs: { 'aria-hidden': 'true' } }),
      h('span', { class: 'font-bold leading-tight', text: s.title })));
  }

  const wrap = h('section', { class: 'flex flex-col items-center gap-4 w-full' },
    h('h1', { class: 'font-display font-bold text-3xl text-slate-700 text-center', text: `Grade ${props.stage}`, role: 'grade-title' }),
    open,
    h('h2', { class: 'font-display font-semibold text-lg text-slate-700 self-start mt-3', text: 'Coming soon' }),
    soon);
  el.append(wrap);
  return { destroy: () => wrap.remove() };
}
