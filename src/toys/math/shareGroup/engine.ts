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
  const basic = h('div', { class: 'flex flex-col gap-4 w-full min-w-0' }, controls, boxes, card);
  const host = h('div', { class: 'w-full min-w-0' }, basic);
  let tabs: HTMLElement | null = null;
  if (ctx.stage === 3) {
    const panels: Record<string, () => HTMLElement> = { basic: () => basic, family: () => familyPanel(ctx), big: () => bigPanel(ctx) };
    const modeBtns: Record<string, HTMLButtonElement> = {};
    const show = (m: string) => {
      host.replaceChildren(panels[m]());
      for (const k of Object.keys(modeBtns)) modeBtns[k].classList.toggle('ring-4', k === m);
    };
    const tab = (m: string, label: string) => {
      modeBtns[m] = button(label, () => { ctx.sfx.tick(); show(m); }, 'bg-amber-toy text-white text-base ring-amber-300 !px-2', `mode-${m}`);
      return modeBtns[m];
    };
    tabs = h('div', { class: 'grid grid-cols-3 gap-2' }, tab('basic', '🤝 Share'), tab('family', '👪 Facts'), tab('big', '💯 Big'));
    modeBtns.basic.classList.add('ring-4');
  }
  const root = h('div', { class: 'flex flex-col gap-4 w-full min-w-0 max-w-[640px] mx-auto' }, tabs, host,
    LEARN[ctx.stage] ? learnCard(LEARN[ctx.stage]) : null);
  el.append(root);
  update();
  return { destroy: () => root.remove() };
}

/** Small − value + stepper for the grade 3 panels. */
function miniStepper(label: string, role: string, get: () => number, set: (n: number) => void, min: number, max: () => number): { el: HTMLElement; paint: () => void } {
  const value = h('span', { class: 'font-display text-3xl font-bold text-slate-800 min-w-9 text-center', role: `${role}-value` });
  const style = 'bg-sky-100 text-sky-900 border-2 border-sky-200 text-2xl !px-0';
  const step = (d: number) => () => { set(Math.min(max(), Math.max(min, get() + d))); };
  const down = button('−', step(-1), style, `${role}-down`);
  const up = button('+', step(1), style, `${role}-up`);
  down.setAttribute('aria-label', `Fewer ${label}`);
  up.setAttribute('aria-label', `More ${label}`);
  return {
    paint: () => { value.textContent = String(get()); },
    el: h('div', { class: 'flex flex-col items-center gap-1 min-w-0' },
      h('span', { class: 'text-xs font-extrabold uppercase tracking-wider text-slate-400', text: label }),
      h('div', { class: 'flex items-center gap-1' }, down, value, up)),
  };
}

/** Grade 3 Explore: one multiplication fact gives four facts (3Ni.05). */
function familyPanel(ctx: ToyContext): HTMLElement {
  let a = 4, b = 6;
  const array = h('div', { class: 'grid gap-1 w-full max-w-[420px] mx-auto bg-sky-50 border-4 border-sky-200 rounded-2xl p-2' });
  const mul = h('div', { class: 'font-display text-3xl font-bold text-coral leading-snug', role: 'fam-mul' });
  const div = h('div', { class: 'font-display text-3xl font-bold text-ocean leading-snug', role: 'fam-div' });
  const hint = h('div', { class: 'text-sm font-bold text-slate-500', text: 'Press the button: division undoes multiplication.' });
  let shown = false;
  const paint = () => {
    const t = a * b;
    array.style.gridTemplateColumns = `repeat(${b}, minmax(0, 1fr))`;
    array.replaceChildren(...Array.from({ length: t }, () => h('span', { class: 'block aspect-square rounded-md bg-ocean', role: 'fam-block' })));
    mul.replaceChildren(h('div', { text: `${a} × ${b} = ${t}` }), h('div', { text: `${b} × ${a} = ${t}` }));
    div.replaceChildren(...(shown ? [h('div', { text: `${t} ÷ ${b} = ${a}` }), h('div', { text: `${t} ÷ ${a} = ${b}` })] : []));
    hint.style.display = shown ? 'none' : '';
    sa.paint(); sb.paint();
  };
  const sa = miniStepper('Rows', 'fam-a', () => a, n => { a = n; ctx.sfx.tick(); paint(); }, 2, () => 10);
  const sb = miniStepper('In each row', 'fam-b', () => b, n => { b = n; ctx.sfx.tick(); paint(); }, 2, () => 10);
  const undo = button('↩️ Undo it with ÷', () => { shown = true; ctx.sfx.tick(); paint(); }, 'bg-amber-toy text-white text-lg ring-amber-300', 'fam-undo');
  const root = h('div', { class: 'flex flex-col gap-4 w-full min-w-0' },
    h('div', { class: 'bg-white rounded-3xl p-3 border-4 border-sky-100 toy-card grid grid-cols-2 gap-2' }, sa.el, sb.el),
    array,
    h('div', { class: 'bg-white rounded-3xl p-4 border-4 border-emerald-100 toy-card text-center flex flex-col items-center gap-2' }, mul, undo, hint, div));
  paint();
  return root;
}

/** Grade 3 Explore: divide up to 100 by 2 to 5, splitting into tens and ones (3Ni.09). */
function bigPanel(ctx: ToyContext): HTMLElement {
  let d = 4, q = 21;
  const maxQ = () => Math.floor(100 / d);
  const eq = h('div', { class: 'font-display text-4xl sm:text-5xl font-bold text-coral leading-tight', role: 'big-equation' });
  const split = h('div', { class: 'font-display text-xl font-bold text-ocean leading-snug', role: 'big-split' });
  const rods = h('div', { class: 'flex flex-wrap items-end gap-2 bg-sky-50 border-4 border-sky-200 rounded-2xl p-3 min-h-16' });
  const paint = () => {
    const total = d * q, tens = Math.floor(q / 10), ones = q % 10;
    eq.textContent = `${total} ÷ ${d} = ${q}`;
    const lines = tens > 0
      ? [`${d * tens * 10} ÷ ${d} = ${tens * 10}`, ...(ones > 0 ? [`${d * ones} ÷ ${d} = ${ones}`] : []), `${tens * 10} + ${ones} = ${q}`]
      : [`${total} ÷ ${d} = ${q}`];
    split.replaceChildren(...lines.map(t => h('div', { text: t })));
    rods.replaceChildren(
      ...Array.from({ length: Math.floor(total / 10) }, () => h('span', { class: 'block w-4 h-14 rounded-md bg-ocean', role: 'ten-rod' })),
      ...Array.from({ length: total % 10 }, () => h('span', { class: 'block w-4 h-4 rounded-md bg-coral', role: 'one-block' })));
    sd.paint(); sq.paint();
  };
  const sd = miniStepper('Divide by', 'big-d', () => d, n => { d = n; q = Math.min(q, maxQ()); ctx.sfx.tick(); paint(); }, 2, () => 5);
  const sq = miniStepper('Answer', 'big-q', () => q, n => { q = n; ctx.sfx.tick(); paint(); }, 5, maxQ);
  const root = h('div', { class: 'flex flex-col gap-4 w-full min-w-0' },
    h('div', { class: 'bg-white rounded-3xl p-3 border-4 border-sky-100 toy-card grid grid-cols-2 gap-2' }, sd.el, sq.el),
    rods,
    h('div', { class: 'bg-white rounded-3xl p-4 border-4 border-emerald-100 toy-card text-center flex flex-col items-center gap-2' }, eq, split));
  paint();
  return root;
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
