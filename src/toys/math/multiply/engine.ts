import type { ChallengeView, ToyContext, ToyEngine, View } from '../../../core/types';
import type { MultiplyQuestion, multiplyPack } from '../../../packs/math/multiply';
import { packOf } from '../../../core/contentPack';
import { isArray } from './kinds';
import { button, h } from '../../../ui/dom';
import { skipCount } from './skipCount';
import { scaled } from '../../../core/demoSpeed';
import { highlight } from '../../../ui/motion';
import { bakeryChallenge, bakeryExplore, chocolateChallenge, chocolateExplore } from './games';

export { skipCount };
export type { MultiplyQuestion };

const MAX_DIGITS = 3;
const MAX_DOT_PX = 36;
const DEMO_ROW_MS = 900; // quick pace via scaled()
const SPEECH_WAIT_MS = 3500; // never hang on a speech engine that does not report the end
const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));

function say(ctx: ToyContext, text: string): void {
  void ctx.speech.speak(text).catch(() => {});
}

const spokenize = (text: string) => text.replace(/×/g, ' times ').replace(/\+/g, ' plus ').replace(/=/g, ' equals ');

/** Speech is awaited so the next step never cuts the current words off. */
function narrator(ctx: ToyContext, alive: () => boolean) {
  let talking: Promise<unknown> = Promise.resolve();
  return {
    speak(text: string) {
      if (!ctx.autoRead) return;
      talking = Promise.race([ctx.speech.speak(spokenize(text)).catch(() => {}), sleep(SPEECH_WAIT_MS)]);
    },
    async beat() { await Promise.all([sleep(scaled(DEMO_ROW_MS)), talking]); return alive(); },
  };
}

interface DotGrid {
  root: HTMLElement;
  addRow(row: number): void;
}

/** Rows of dots in a CSS grid whose width is capped so a 10 x 10 array always fits (dots shrink with the column). */
function createDotGrid(cols: number, split = 0): DotGrid {
  const root = h('div', {
    class: 'grid gap-1 mx-auto',
    role: 'dot-grid',
    style: { gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, width: `min(100%, ${cols * MAX_DOT_PX}px)` },
  });
  return {
    root,
    addRow(row) {
      const rowColour = row % 2 === 0 ? 'bg-coral' : 'bg-ocean';
      for (let c = 0; c < cols; c++) {
        // With a split, the left part and the right part get their own colours so the two sums can be seen.
        const colour = split > 0 ? (c < split ? 'bg-coral' : 'bg-ocean') : rowColour;
        root.append(h('span', { class: `block aspect-square rounded-full ${colour}`, role: 'dot', attrs: { 'data-row': String(row) } }));
      }
    },
  };
}

function dotArray(rows: number, cols: number, split = 0): HTMLElement {
  const g = createDotGrid(cols, split);
  for (let r = 0; r < rows; r++) g.addRow(r);
  return g.root;
}

const equation = (a: number, b: number) => `${a} × ${b} = ${a * b}`;
const spokenProduct = (a: number, b: number) => `${a} times ${b} is ${a * b}`;

function explore(el: HTMLElement, ctx: ToyContext): View {
  // Grades 2 and 3 are their own games; grade 4 keeps the dot array with tools.
  if (ctx.stage === 2) return bakeryExplore(el, ctx);
  if (ctx.stage === 3) return chocolateExplore(el, ctx);
  let rows = 3;
  let cols = 4;
  let splitAt = 0; // 0 = no split; otherwise the first `splitAt` columns are one part (grade 3 and up)
  let third = 0; // 0 = no third number; otherwise rows x cols x third (grade 4)
  const canSwap = ctx.stage >= 3;
  const canSplit = ctx.stage >= 3;
  const canChain = ctx.stage >= 4;

  const equationEl = h('div', { class: 'font-display text-4xl sm:text-5xl font-bold text-slate-800 leading-tight', role: 'equation' });
  equationEl.setAttribute('aria-live', 'polite');
  const skipEl = h('div', { class: 'font-display text-xl sm:text-2xl font-bold text-ocean break-words', role: 'skip' });
  const dotsBox = h('div', { class: 'bg-white rounded-3xl border-4 border-amber-100 toy-card p-3 sm:p-4 w-full min-w-0' });
  const speakBtn = button('🔊', () => say(ctx, spokenProduct(rows, cols)), 'bg-amber-toy text-white text-2xl', 'speak');
  speakBtn.setAttribute('aria-label', 'Say the multiplication');

  const update = () => {
    equationEl.textContent = equation(rows, cols);
    skipEl.textContent = skipCount(rows, cols).join(', ');
    if (splitAt >= cols) splitAt = 0;
    dotsBox.replaceChildren(dotArray(rows, cols, splitAt));
    if (swapEl) swapEl.textContent = `Turn it: ${rows} × ${cols} = ${cols} × ${rows}. Both make ${rows * cols}.`;
    if (splitEl) {
      splitEl.textContent = splitAt > 0
        ? `${rows} × ${cols} = ${rows} × ${splitAt} + ${rows} × ${cols - splitAt} = ${rows * splitAt} + ${rows * (cols - splitAt)} = ${rows * cols}`
        : 'Tap Split to cut the dots into two easier parts.';
      splitBtn!.textContent = splitAt > 0 ? '✂️ Join' : '✂️ Split';
      splitBtn!.disabled = cols < 2;
    }
    if (chainEl) {
      chainEl.textContent = third > 0
        ? `${rows} × ${cols} × ${third} = ${rows * cols} × ${third} = ${rows * cols * third}`
        : 'Tap × 3rd number to multiply three numbers.';
      chainBtn!.textContent = third > 0 ? '− Remove 3rd number' : '× 3rd number';
    }
    for (const [k, v] of Object.entries({ rows, cols })) valueEls[k]!.textContent = String(v);
  };
  const change = (which: 'rows' | 'cols', delta: number) => {
    const cur = which === 'rows' ? rows : cols;
    const next = Math.min(10, Math.max(1, cur + delta));
    if (next === cur) return;
    if (which === 'rows') rows = next; else cols = next;
    ctx.sfx.tick();
    update();
    if (ctx.autoRead) say(ctx, spokenProduct(rows, cols));
  };

  let swapEl: HTMLElement | null = null;
  let splitEl: HTMLElement | null = null;
  let splitBtn: HTMLButtonElement | null = null;
  let chainEl: HTMLElement | null = null;
  let chainBtn: HTMLButtonElement | null = null;
  const toolCard = (...kids: (HTMLElement | null)[]) =>
    h('div', { class: 'bg-white rounded-3xl p-3 border-4 border-violet-100 toy-card flex flex-col items-center gap-2 text-center' }, ...kids);
  const tools: HTMLElement[] = [];
  if (canSwap) {
    swapEl = h('p', { class: 'text-sm font-bold text-slate-700', role: 'swap-line' });
    tools.push(toolCard(
      button('🔄 Swap', () => { [rows, cols] = [cols, rows]; splitAt = 0; ctx.sfx.tick(); update(); }, 'bg-violet-100 text-violet-900 border-2 border-violet-200 text-base', 'swap'),
      swapEl));
  }
  if (canSplit) {
    splitEl = h('p', { class: 'text-sm font-bold text-slate-700 break-words', role: 'split-line' });
    splitBtn = button('✂️ Split', () => { splitAt = splitAt > 0 ? 0 : Math.max(1, Math.ceil(cols / 2)); ctx.sfx.tick(); update(); }, 'bg-violet-100 text-violet-900 border-2 border-violet-200 text-base', 'split');
    const moveSplit = (d: number) => {
      if (splitAt === 0) return;
      splitAt = Math.min(cols - 1, Math.max(1, splitAt + d)); ctx.sfx.tick(); update();
    };
    tools.push(toolCard(
      h('div', { class: 'flex items-center gap-2' },
        button('◀', () => moveSplit(-1), 'bg-sky-100 text-sky-900 border-2 border-sky-200', 'split-left'),
        splitBtn,
        button('▶', () => moveSplit(1), 'bg-sky-100 text-sky-900 border-2 border-sky-200', 'split-right')),
      splitEl));
  }
  if (canChain) {
    chainEl = h('p', { class: 'text-sm font-bold text-slate-700', role: 'chain-line' });
    chainBtn = button('× 3rd number', () => { third = third > 0 ? 0 : 2; ctx.sfx.tick(); update(); }, 'bg-violet-100 text-violet-900 border-2 border-violet-200 text-base', 'chain');
    const moveThird = (d: number) => { if (third > 0) { third = Math.min(10, Math.max(1, third + d)); ctx.sfx.tick(); update(); } };
    tools.push(toolCard(
      h('div', { class: 'flex items-center gap-2' },
        button('−', () => moveThird(-1), 'bg-sky-100 text-sky-900 border-2 border-sky-200', 'third-down'),
        chainBtn,
        button('+', () => moveThird(1), 'bg-sky-100 text-sky-900 border-2 border-sky-200', 'third-up')),
      chainEl));
  }

  const valueEls: Record<string, HTMLElement> = {};
  const stepper = (which: 'rows' | 'cols', label: string) => {
    const value = h('span', { class: 'font-display text-3xl font-bold text-slate-800 min-w-9 text-center', role: `${which}-value` });
    valueEls[which] = value;
    const down = button('−', () => change(which, -1), 'bg-sky-100 text-sky-900 border-2 border-sky-200 text-2xl !px-0', `${which}-down`);
    const up = button('+', () => change(which, 1), 'bg-sky-100 text-sky-900 border-2 border-sky-200 text-2xl !px-0', `${which}-up`);
    down.setAttribute('aria-label', `Fewer ${label}`);
    up.setAttribute('aria-label', `More ${label}`);
    return h('div', { class: 'flex flex-col items-center gap-1 min-w-0' },
      h('span', { class: 'text-xs font-extrabold uppercase tracking-wider text-slate-400', text: label }),
      h('div', { class: 'flex items-center gap-1' }, down, value, up));
  };

  const steppers = h('div', { class: 'bg-white rounded-3xl p-3 border-4 border-sky-100 toy-card grid grid-cols-2 gap-2' },
    stepper('rows', 'Rows (groups)'), stepper('cols', 'Columns (in each)'));
  const sayCard = h('div', { class: 'bg-white rounded-3xl p-4 border-4 border-emerald-100 toy-card text-center flex flex-col items-center gap-2' },
    h('div', { class: 'flex items-center justify-center gap-4' }, equationEl, speakBtn),
    h('div', { class: 'text-xs font-extrabold uppercase tracking-wider text-slate-400', text: 'Counting in steps' }), skipEl);

  const root = h('div', { class: 'flex flex-col gap-4 w-full min-w-0 max-w-[640px] mx-auto' }, steppers, dotsBox, sayCard, ...tools);
  el.append(root);
  update();
  return { destroy: () => root.remove() };
}

function renderChallenge(el: HTMLElement, q: MultiplyQuestion, ctx: ToyContext): ChallengeView<number | null> {
  if (ctx.stage === 2) return bakeryChallenge(el, q, ctx);
  if (ctx.stage === 3) return chocolateChallenge(el, q, ctx);
  let digits = '';
  let showDots = false;

  const answerEl = h('div', { class: 'font-display text-5xl font-bold text-coral leading-none min-w-24 text-center', role: 'answer' });
  const dotsBox = h('div', { class: 'w-full min-w-0' });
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

  const dotsToggle = button('🔍 Show dots', () => {
    if (!isArray(q)) return;
    showDots = !showDots;
    dotsBox.replaceChildren(...(showDots ? [h('div', { class: 'bg-white rounded-2xl border-4 border-amber-100 p-3' }, dotArray(q.a, q.b))] : []));
    dotsToggle.textContent = showDots ? '🙈 Hide dots' : '🔍 Show dots';
    dotsToggle.setAttribute('aria-pressed', String(showDots));
  }, 'bg-white border-2 border-slate-300 text-slate-600 text-sm', 'dots-toggle');
  dotsToggle.setAttribute('aria-pressed', 'false');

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
    h('div', { class: 'bg-white rounded-2xl px-6 py-2 border-4 border-sky-100 toy-card' }, answerEl),
    pad, ...(isArray(q) ? [dotsToggle, dotsBox] : []));
  el.append(root);
  paint();

  return {
    getAnswer: () => (digits === '' ? null : Number(digits)),
    reset: () => { digits = ''; paint(); },
    destroy: () => { document.removeEventListener('keydown', onKey); root.remove(); },
  };
}

export const multiplyEngine: ToyEngine<MultiplyQuestion, number | null> = {
  meta: {
    id: 'multiply', subject: 'math', strand: 'number', stages: [2, 3, 4], title: 'Times Tables', icon: '✖️',
    objective: 'See multiplication as repeated addition and arrays, learn the times tables, swap and split factors, and multiply three numbers.',
  },
  explore,
  renderChallenge,
  describeAnswer: (_q, answer) => (answer === null ? 'nothing yet' : String(answer)),
  demonstrate,
};

async function demonstrate(el: HTMLElement, q: MultiplyQuestion, ctx: ToyContext): Promise<View> {
  const note = h('p', { class: 'text-center font-display text-lg font-bold text-emerald-700 w-full max-w-[420px]', role: 'demo-result' });
  note.style.visibility = 'hidden';
  const reveal = (text: string) => { note.textContent = text; note.style.visibility = 'visible'; highlight(note); };
  if (!isArray(q)) {
    const root = h('div', { class: 'flex flex-col items-center gap-3 w-full min-w-0 max-w-[640px] mx-auto' },
      h('div', { class: 'bg-white rounded-3xl border-4 border-amber-100 toy-card p-4 w-full text-lg font-bold text-slate-800 text-center', role: 'equation', text: q.tip }), note);
    el.append(root);
    const view: View = { destroy: () => root.remove() };
    const nar = narrator(ctx, () => root.isConnected);
    nar.speak(q.tip);
    if (!await nar.beat()) return view;
    reveal(q.note);
    nar.speak(q.note);
    await nar.beat();
    return view;
  }
  const grid = createDotGrid(q.b);
  const equationEl = h('div', { class: 'font-display text-4xl font-bold text-slate-800 leading-tight min-h-12 text-center', role: 'equation' });
  const root = h('div', { class: 'flex flex-col items-center gap-3 w-full min-w-0 max-w-[640px] mx-auto' },
    h('div', { class: 'bg-white rounded-3xl border-4 border-amber-100 toy-card p-3 sm:p-4 w-full min-w-0' }, grid.root), equationEl, note);
  el.append(root);
  const view: View = { destroy: () => root.remove() };
  const nar = narrator(ctx, () => root.isConnected);
  const counts = skipCount(q.a, q.b);
  nar.speak(`${q.a} rows of ${q.b}. Let us count.`);
  for (let r = 0; r < q.a; r++) {
    if (!await nar.beat()) return view; // removed (self or any ancestor) mid-way: stop cleanly
    grid.addRow(r);
    equationEl.textContent = counts.slice(0, r + 1).join(', ');
    ctx.sfx.tick();
    nar.speak(String(counts[r]));
  }
  if (!await nar.beat()) return view;
  equationEl.textContent = equation(q.a, q.b);
  reveal(`${q.a} groups of ${q.b} make ${q.a * q.b}.`);
  nar.speak(spokenProduct(q.a, q.b));
  await nar.beat();
  return view;
}

