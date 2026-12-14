import type { ChallengeView, ToyContext, ToyEngine, View } from '../../../core/types';
import type { ShareGroupQuestion } from '../../../packs/math/shareGroup';
import { button, h } from '../../../ui/dom';
import { learnCard } from '../learnCard';

export type { ShareGroupQuestion };

const LEARN: Record<number, string[]> = {
  2: [
    'Sharing: split a pile into equal groups. 12 shared between 3 gives 4 in each group.',
    'Grouping: put a pile into groups of one size, then count the groups. 12 in groups of 4 makes 3 groups.',
    'Both ways use the same sign: 12 ÷ 3 = 4 and 12 ÷ 4 = 3.',
  ],
  3: [
    'Sharing gives the size of each group. Grouping gives the number of groups. Both are division.',
    'Multiplication and division are partners. 4 × 6 = 24, so 24 ÷ 6 = 4 and 24 ÷ 4 = 6.',
    'To divide a bigger number, ask: what times the divider makes it? For 84 ÷ 4, split 84 into 80 and 4. 80 ÷ 4 = 20 and 4 ÷ 4 = 1, so 21.',
  ],
};

const MAX_DIGITS = 3;
const MAX_GROUPS = 6;
const MAX_EACH = 10;
type Way = 'share' | 'group';

const say = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };

/** Boxes with big blue blocks inside, one box per group. */
function groupBoxes(groups: number, each: number): HTMLElement {
  const boxes = Array.from({ length: groups }, () => h('div', {
    class: 'bg-sky-50 border-4 border-sky-200 rounded-2xl p-2 grid grid-cols-5 gap-1 content-start min-w-0', role: 'group-box',
  }, ...Array.from({ length: each }, () => h('span', { class: 'block aspect-square rounded-md bg-ocean', role: 'block' }))));
  return h('div', { class: 'grid grid-cols-2 sm:grid-cols-3 gap-2 w-full min-w-0' }, ...boxes);
}

function explore(el: HTMLElement, ctx: ToyContext): View {
  let groups = 3;
  let each = 4;
  let way: Way = 'share';

  const sentence = h('div', { class: 'font-display text-xl sm:text-2xl font-bold text-slate-800 leading-snug', role: 'sentence' });
  sentence.setAttribute('aria-live', 'polite');
  const equation = h('div', { class: 'font-display text-4xl sm:text-5xl font-bold text-coral leading-tight', role: 'equation' });
  const family = h('div', { class: 'font-display text-lg font-bold text-ocean', role: 'family' });
  const boxes = h('div', { class: 'w-full min-w-0' });
  const valueEls: Record<string, HTMLElement> = {};

  const spoken = () => (way === 'share'
    ? `${groups * each} shared into ${groups} groups is ${each} in each group`
    : `${groups * each} in groups of ${each} makes ${groups} groups`);
  const update = () => {
    const total = groups * each;
    sentence.textContent = way === 'share'
      ? `${total} shared into ${groups} equal groups: ${each} in each group.`
      : `${total} put in groups of ${each}: ${groups} groups.`;
    equation.textContent = way === 'share' ? `${total} ÷ ${groups} = ${each}` : `${total} ÷ ${each} = ${groups}`;
    family.textContent = `${groups} × ${each} = ${total}`;
    boxes.replaceChildren(groupBoxes(groups, each));
    valueEls.groups.textContent = String(groups);
    valueEls.each.textContent = String(each);
    for (const w of ['share', 'group'] as Way[]) wayBtns[w].setAttribute('aria-pressed', String(w === way));
    for (const w of ['share', 'group'] as Way[]) wayBtns[w].classList.toggle('ring-4', w === way);
  };
  const change = (which: 'groups' | 'each', delta: number) => {
    const max = which === 'groups' ? MAX_GROUPS : MAX_EACH, cur = which === 'groups' ? groups : each;
    const next = Math.min(max, Math.max(1, cur + delta));
    if (next === cur) return;
    if (which === 'groups') groups = next; else each = next;
    ctx.sfx.tick();
    update();
    if (ctx.autoRead) say(ctx, spoken());
  };
  const stepper = (which: 'groups' | 'each', label: string) => {
    const value = h('span', { class: 'font-display text-3xl font-bold text-slate-800 min-w-9 text-center', role: `${which}-value` });
    valueEls[which] = value;
    const style = 'bg-sky-100 text-sky-900 border-2 border-sky-200 text-2xl !px-0';
    const down = button('−', () => change(which, -1), style, `${which}-down`);
    const up = button('+', () => change(which, 1), style, `${which}-up`);
    down.setAttribute('aria-label', `Fewer ${label}`);
    up.setAttribute('aria-label', `More ${label}`);
    return h('div', { class: 'flex flex-col items-center gap-1 min-w-0' },
      h('span', { class: 'text-xs font-extrabold uppercase tracking-wider text-slate-400', text: label }),
      h('div', { class: 'flex items-center gap-1' }, down, value, up));
  };
  const wayBtn = (w: Way, label: string) => button(label, () => { way = w; ctx.sfx.tick(); update(); if (ctx.autoRead) say(ctx, spoken()); },
    'bg-amber-toy text-white text-lg ring-amber-300', `way-${w}`);
  const wayBtns = { share: wayBtn('share', '🤝 Sharing'), group: wayBtn('group', '📦 Grouping') };
  const speakBtn = button('🔊', () => say(ctx, spoken()), 'bg-amber-toy text-white text-2xl', 'speak');
  speakBtn.setAttribute('aria-label', 'Say the division');

  const controls = h('div', { class: 'bg-white rounded-3xl p-3 border-4 border-sky-100 toy-card flex flex-col gap-3' },
    h('div', { class: 'grid grid-cols-2 gap-2' }, wayBtns.share, wayBtns.group),
    h('div', { class: 'grid grid-cols-2 gap-2' }, stepper('groups', 'Groups'), stepper('each', 'In each')));
  const card = h('div', { class: 'bg-white rounded-3xl p-4 border-4 border-emerald-100 toy-card text-center flex flex-col items-center gap-2' },
    h('div', { class: 'flex items-center justify-center gap-4' }, equation, speakBtn), sentence, family);
  const root = h('div', { class: 'flex flex-col gap-4 w-full min-w-0 max-w-[640px] mx-auto' }, controls, boxes, card,
    LEARN[ctx.stage] ? learnCard(LEARN[ctx.stage]) : null);
  el.append(root);
  update();
  return { destroy: () => root.remove() };
}

function renderChallenge(el: HTMLElement, _q: ShareGroupQuestion, ctx: ToyContext): ChallengeView<number | null> {
  let digits = '';
  const answerEl = h('div', { class: 'font-display text-5xl font-bold text-coral leading-none min-w-24 text-center', role: 'answer' });
  const paint = () => {
    answerEl.textContent = digits === '' ? '?' : digits;
    answerEl.classList.toggle('text-slate-300', digits === '');
  };
  const press = (k: string) => {
    if (k === 'back') digits = digits.slice(0, -1);
    else if (digits.length < MAX_DIGITS) digits = digits === '0' ? k : digits + k;
    ctx.sfx.tick();
    paint();
  };
  const padKey = (k: string, label: string, extra = '') => {
    const b = button(label, () => press(k), `bg-sky-100 text-sky-900 border-2 border-sky-200 text-2xl w-full ${extra}`, 'pad-key');
    b.dataset.key = k;
    if (k === 'back') b.setAttribute('aria-label', 'Delete last digit');
    return b;
  };
  const pad = h('div', { class: 'grid grid-cols-3 gap-2 w-full max-w-[280px]' },
    ...['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(k => padKey(k, k)),
    padKey('0', '0', 'col-span-2'), padKey('back', '⌫'));
  const onKey = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^[0-9]$/.test(e.key)) press(e.key);
    else if (e.key === 'Backspace') press('back');
  };
  document.addEventListener('keydown', onKey);

  const root = h('div', { class: 'flex flex-col items-center gap-3 w-full min-w-0 max-w-[640px] mx-auto' },
    h('div', { class: 'bg-white rounded-2xl px-6 py-2 border-4 border-sky-100 toy-card' }, answerEl), pad);
  el.append(root);
  paint();
  return {
    getAnswer: () => (digits === '' ? null : Number(digits)),
    reset: () => { digits = ''; paint(); },
    destroy: () => { document.removeEventListener('keydown', onKey); root.remove(); },
  };
}

export const shareGroupEngine: ToyEngine<ShareGroupQuestion, number | null> = {
  meta: {
    id: 'shareGroup', subject: 'math', strand: 'number', stages: [2, 3], title: 'Share & Group', icon: '🍪',
    objective: 'See division as sharing into equal groups and as grouping, link it to multiplication, and divide numbers up to 100 by 2 to 5.',
  },
  explore,
  renderChallenge,
  describeAnswer: (_q, answer) => (answer === null ? 'nothing yet' : String(answer)),
};
