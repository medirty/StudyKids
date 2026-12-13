import type { ChallengeView, Stage, ToyContext, ToyEngine, View } from '../../../core/types';
import { isQuiz, type BuildQuestion, type PlaceValueQuestion, type PlaceValueResponse, type QuizQuestion } from '../../../packs/math/placeValue';
import { button, h } from '../../../ui/dom';
import { learnCard } from '../learnCard';
import { bigNumberToWords, decimalToWords, numberToWords } from './words';
import {
  COLS_FOR, COL_NAME, COL_SINGULAR, DEFAULT_COLS, DP_FOR, countText, digitsOf, showNumber, valueOf,
  type Col, type PlaceValueAnswer,
} from './columns';

export type { PlaceValueQuestion, PlaceValueAnswer, BuildQuestion, QuizQuestion };

const DEMO_STEP_MS = 450;

const say = (ctx: ToyContext, text: string): void => { void ctx.speech.speak(text).catch(() => {}); };
const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const wordsFor = (value: number, dp: number) =>
  dp > 0 ? decimalToWords(value, dp) : value > 1000 ? bigNumberToWords(value) : numberToWords(value);

const GRID = 'rgba(255,255,255,0.75)';
const lines = (dir: 'to right' | 'to bottom', step: number) =>
  `repeating-linear-gradient(${dir}, ${GRID} 0 1px, transparent 1px ${step}px)`;

type Skin = 'big' | 'flat' | 'rod' | 'cube' | 'dot';
const SKIN: Record<Col, Skin> = { th: 'big', h: 'flat', t: 'rod', o: 'cube', tn: 'rod', hu: 'cube', ts: 'dot' };
const skinOf = (col: Col, dp: number): Skin => (dp > 0 ? ({ o: 'flat', tn: 'rod', hu: 'cube', ts: 'dot' } as Record<string, Skin>)[col] ?? SKIN[col] : SKIN[col]);

/** One block: a big block is 1000 cells, a flat is a 10x10 grid, a rod is 10 cells in a line, a cube is one cell. */
function makeBlock(col: Col, dp: number): HTMLElement {
  const skin = skinOf(col, dp);
  const b = h('div', { role: 'pv-block', attrs: { 'data-col': col, 'aria-hidden': 'true' } });
  if (skin === 'big') {
    b.className = 'rounded-sm border border-violet-500 bg-violet-300';
    Object.assign(b.style, { width: '28px', height: '28px', backgroundImage: `${lines('to right', 5.6)}, ${lines('to bottom', 5.6)}` });
  } else if (skin === 'flat') {
    b.className = 'rounded-sm border border-ocean bg-sky-300';
    Object.assign(b.style, { width: '28px', height: '28px', backgroundImage: `${lines('to right', 2.8)}, ${lines('to bottom', 2.8)}` });
  } else if (skin === 'rod') {
    b.className = 'rounded-sm border border-amber-toy bg-amber-300';
    Object.assign(b.style, { width: '9px', height: '64px', backgroundImage: lines('to bottom', 6.4) });
  } else if (skin === 'cube') {
    b.className = 'rounded-sm border border-mint bg-emerald-300';
    Object.assign(b.style, { width: '16px', height: '16px' });
  } else {
    b.className = 'rounded-sm border border-pink-500 bg-pink-300';
    Object.assign(b.style, { width: '10px', height: '10px' });
  }
  return b;
}
const areaClass = (skin: Skin, cols: number) =>
  skin === 'rod' ? 'flex flex-wrap items-end justify-center gap-0.5'
    : `grid ${(skin === 'big' || skin === 'flat') && cols === 4 ? 'grid-cols-2' : 'grid-cols-3'} gap-1 content-end justify-center`;
const GRID_COLS: Record<number, string> = { 2: 'grid-cols-2', 3: 'grid-cols-3', 4: 'grid-cols-4' };

const legendFor = (stage: Stage): string => ({
  1: 'A rod is 10, a cube is 1. Tap + to add blocks.',
  2: 'A rod is 10, a cube is 1. Tap + to add blocks.',
  3: 'A flat is 100, a rod is 10, a cube is 1. Tap + to add blocks.',
  4: 'A big block is 1000, a flat is 100, a rod is 10, a cube is 1. Tap + to add blocks.',
  5: 'A flat is 1, a rod is 0.1, a cube is 0.01. Tap + to add blocks.',
  6: 'A flat is 1, a rod is 0.1, a cube is 0.01, a dot is 0.001. Tap + to add blocks.',
})[stage];

const LEARN: Partial<Record<Stage, string[]>> = {
  1: [
    'Teen numbers: 14 is 1 ten and 4 ones.',
    'Compare with < > =. The sign opens to the bigger number: 12 > 8, 8 < 12, 9 = 9.',
    'To put numbers in order, start from the smallest: 5, 9, 14.',
    'Ordinal numbers give the place in a line: 1st first, 2nd second, 3rd third, 4th fourth, up to 10th tenth.',
  ],
  2: [
    'The value of a digit depends on its place. In 47, the 4 is worth 40 and the 7 is worth 7.',
    'Swap 1 ten for 10 ones: 47 = 4 tens and 7 ones = 3 tens and 17 ones.',
    'Compare with < > =. Look at the tens first. Then look at the ones.',
    'To round to the nearest 10: 34 goes down to 30. 36 goes up to 40. Halfway (35) goes up.',
    'Ordinals go on past ten: 11th eleventh, 12th twelfth, up to 20th twentieth.',
  ],
  3: [
    'The value of a digit depends on its place. In 358, the 3 is worth 300, the 5 is worth 50 and the 8 is worth 8.',
    'Swap 1 hundred for 10 tens: 585 = 5 hundreds, 8 tens and 5 ones = 4 hundreds, 18 tens and 5 ones.',
    'Count the tens: 970 is 97 tens, because every hundred is 10 tens (9 hundreds = 90 tens, and 7 tens more makes 97). So 979 = 97 tens and 9 ones.',
    'Compare with < > =. Look at the hundreds first, then the tens, then the ones.',
    'Rounding: 347 to the nearest 10 is 350. To the nearest 100 it is 300. Halfway rounds up.',
  ],
};

interface Board {
  root: HTMLElement;
  get(): PlaceValueAnswer;
  setCol(col: Col, n: number): void;
  clear(): void;
}

/** One column of blocks per place. With onChange the +/- buttons are shown; onChange fires only for the child's taps. */
function createBoard(cols: Col[], dp: number, onChange: (() => void) | null): Board {
  const state: PlaceValueAnswer = {};
  for (const c of cols) state[c] = 0;
  const areas = {} as Record<Col, HTMLElement>;
  const digits = {} as Record<Col, HTMLElement>;
  const pluses = {} as Record<Col, HTMLButtonElement>;
  const minuses = {} as Record<Col, HTMLButtonElement>;

  const paint = (col: Col) => {
    const n = state[col] ?? 0;
    areas[col].replaceChildren(...Array.from({ length: n }, () => makeBlock(col, dp)));
    digits[col].textContent = String(n);
    areas[col].setAttribute('aria-label', countText(col, n));
    if (onChange) {
      pluses[col].disabled = n >= 9;
      minuses[col].disabled = n <= 0;
    }
  };
  const setCol = (col: Col, n: number) => { state[col] = Math.max(0, Math.min(9, n)); paint(col); };

  const columns = cols.map(col => {
    areas[col] = h('div', { class: `${areaClass(skinOf(col, dp), cols.length)} min-h-24 w-full`, role: 'pv-area', attrs: { 'data-col': col, role: 'img' } });
    digits[col] = h('div', { class: 'font-display text-4xl font-bold text-slate-700 leading-none', role: 'pv-digit', attrs: { 'data-col': col } });
    const card = h('div', { class: 'bg-white rounded-2xl border-4 border-slate-200 p-1.5 flex flex-col items-center gap-1.5 min-w-0' },
      h('div', { class: 'font-display text-xs min-[420px]:text-sm font-bold text-slate-500 max-w-full truncate', text: cap(COL_NAME[col]) }),
      areas[col], digits[col]);
    if (onChange) {
      const step = (d: number) => { setCol(col, (state[col] ?? 0) + d); onChange(); };
      pluses[col] = button('+', () => step(1), 'bg-mint text-white text-2xl w-full', 'pv-plus');
      minuses[col] = button('−', () => step(-1), 'bg-white border-2 border-slate-300 text-slate-600 text-2xl w-full', 'pv-minus');
      for (const [b, label] of [[pluses[col], 'Add a'], [minuses[col], 'Take away a']] as const) {
        b.dataset.col = col;
        b.setAttribute('aria-label', `${label} ${COL_SINGULAR[col]}`);
        b.className += ' disabled:opacity-40 disabled:cursor-default';
      }
      card.append(pluses[col], minuses[col]);
    }
    paint(col);
    return card;
  });

  return {
    root: h('div', { class: `grid ${GRID_COLS[cols.length]} gap-2 w-full min-w-0` }, ...columns),
    get: () => ({ ...state }),
    setCol,
    clear() { for (const c of cols) setCol(c, 0); },
  };
}

function explore(el: HTMLElement, ctx: ToyContext): View {
  const cols = COLS_FOR[ctx.stage];
  const dp = DP_FOR[ctx.stage];
  const valueEl = h('div', { class: 'font-display text-6xl font-bold text-coral leading-none', role: 'pv-value', text: showNumber(0, dp) });
  valueEl.setAttribute('aria-live', 'polite');
  const wordsEl = h('div', { class: 'font-display text-lg font-bold text-slate-600 text-center min-h-7', role: 'pv-words', text: 'zero' });
  const words = () => wordsFor(valueOf(board.get(), cols, dp), dp);
  const refresh = () => {
    valueEl.textContent = showNumber(valueOf(board.get(), cols, dp), dp);
    wordsEl.textContent = words();
  };
  const board = createBoard(cols, dp, () => {
    refresh();
    ctx.sfx.tick();
    if (ctx.autoRead) say(ctx, words());
  });
  const speakBtn = button('🔊', () => say(ctx, words()), 'bg-amber-toy text-white text-2xl', 'speak');
  speakBtn.setAttribute('aria-label', 'Say the number');
  const clearBtn = button('🧺 Start again', () => { board.clear(); refresh(); ctx.sfx.tick(); }, 'bg-white border-2 border-slate-300 text-slate-600 text-sm', 'clear');

  const root = h('div', { class: 'flex flex-col gap-3 w-full min-w-0 max-w-[640px] mx-auto' },
    h('div', { class: 'bg-white rounded-3xl p-3 border-4 border-sky-100 toy-card flex items-center justify-center gap-4' }, valueEl, speakBtn),
    wordsEl,
    board.root,
    h('p', { class: 'text-center text-sm font-bold text-slate-500', text: legendFor(ctx.stage) }),
    h('div', { class: 'flex justify-center' }, clearBtn),
    LEARN[ctx.stage] ? learnCard(LEARN[ctx.stage]!) : null);
  el.append(root);
  return { destroy: () => root.remove() };
}

const buildOf = (q: BuildQuestion) => ({ cols: q.cols ?? DEFAULT_COLS, dp: q.dp ?? 0 });

function renderBuild(el: HTMLElement, q: BuildQuestion, ctx: ToyContext): ChallengeView<PlaceValueResponse> {
  const { cols, dp } = buildOf(q);
  const valueEl = h('div', { class: 'font-display text-5xl font-bold text-coral leading-none', role: 'pv-value', text: showNumber(0, dp) });
  const board = createBoard(cols, dp, () => { valueEl.textContent = showNumber(valueOf(board.get(), cols, dp), dp); ctx.sfx.tick(); });
  const root = h('div', { class: 'flex flex-col items-center gap-3 w-full min-w-0 max-w-[640px] mx-auto' },
    h('div', { class: 'bg-white rounded-2xl px-5 py-2 border-4 border-sky-100 toy-card' }, valueEl),
    board.root);
  el.append(root);
  return {
    getAnswer: () => board.get(),
    reset: () => { board.clear(); valueEl.textContent = showNumber(0, dp); },
    destroy: () => root.remove(),
  };
}

// ---- multiple choice ----

const setSelected = (t: HTMLElement, on: boolean) => {
  t.dataset.selected = String(on);
  t.classList.toggle('border-ocean', on);
  t.classList.toggle('bg-sky-50', on);
  t.classList.toggle('border-slate-200', !on);
  t.classList.toggle('ring-4', on);
  t.classList.toggle('ring-ocean/30', on);
};
const setHighlight = (t: HTMLElement, on: boolean) => {
  t.dataset.highlight = String(on);
  t.classList.toggle('border-amber-toy', on);
  t.classList.toggle('bg-amber-50', on);
  t.classList.toggle('border-slate-200', !on);
  t.classList.toggle('animate-pulse', on);
};

function makeChoice(text: string, onTap: ((text: string) => void) | null): HTMLButtonElement {
  const b = h('button', {
    class: 'toy-btn bg-white border-4 border-slate-200 rounded-2xl min-h-16 min-w-16 px-3 py-2 flex items-center justify-center text-center font-display text-xl font-bold text-slate-700 select-none cursor-pointer w-full',
    role: 'choice',
    attrs: { type: 'button', 'data-selected': 'false', 'data-highlight': 'false' },
    text,
  });
  if (onTap) b.addEventListener('click', () => onTap(text));
  else { b.tabIndex = -1; b.setAttribute('aria-disabled', 'true'); }
  return b;
}

function choiceGrid(q: QuizQuestion, onTap: ((text: string) => void) | null) {
  const grid = h('div', { class: 'grid grid-cols-1 min-[420px]:grid-cols-2 gap-3 w-full max-w-[420px]' });
  const byText = new Map<string, HTMLButtonElement>();
  for (const o of q.options) { const b = makeChoice(o, onTap); byText.set(o, b); grid.append(b); }
  return { grid, byText };
}

function renderQuiz(el: HTMLElement, q: QuizQuestion, ctx: ToyContext): ChallengeView<PlaceValueResponse> {
  let selected: string | null = null;
  const { grid, byText } = choiceGrid(q, text => {
    selected = text;
    for (const [k, t] of byText) setSelected(t, k === text);
    ctx.sfx.tick();
  });
  const root = h('div', { class: 'flex flex-col items-center gap-3 w-full min-w-0 mx-auto' }, grid);
  el.append(root);
  return {
    getAnswer: () => selected,
    reset: () => { selected = null; for (const t of byText.values()) setSelected(t, false); },
    destroy: () => root.remove(),
  };
}

async function demonstrateQuiz(el: HTMLElement, q: QuizQuestion, ctx: ToyContext): Promise<View> {
  const { grid, byText } = choiceGrid(q, null);
  const root = h('div', { class: 'flex flex-col items-center gap-3 w-full min-w-0 mx-auto' }, grid);
  el.append(root);
  const view: View = { destroy: () => root.remove() };
  await sleep(DEMO_STEP_MS);
  if (!root.isConnected) return view;
  setHighlight(byText.get(q.target)!, true);
  ctx.sfx.tick();
  if (ctx.autoRead) say(ctx, `This one: ${q.target}.`);
  await sleep(DEMO_STEP_MS * 3);
  return view;
}

async function demonstrateBuild(el: HTMLElement, q: BuildQuestion, ctx: ToyContext): Promise<View> {
  const { cols, dp } = buildOf(q);
  const valueEl = h('div', { class: 'font-display text-5xl font-bold text-coral leading-none', role: 'pv-value', text: showNumber(0, dp) });
  const board = createBoard(cols, dp, null);
  const root = h('div', { class: 'flex flex-col items-center gap-3 w-full min-w-0 max-w-[640px] mx-auto' },
    h('div', { class: 'bg-white rounded-2xl px-5 py-2 border-4 border-sky-100 toy-card' }, valueEl),
    board.root);
  el.append(root);
  const view: View = { destroy: () => root.remove() };
  const want = digitsOf(q.target, cols, dp);
  const shown: PlaceValueAnswer = {};
  for (const col of cols) {
    for (let i = 1; i <= (want[col] ?? 0); i++) {
      await sleep(DEMO_STEP_MS);
      if (!root.isConnected) return view; // removed (self or any ancestor) mid-way: stop cleanly
      board.setCol(col, i);
      shown[col] = i;
      const running = valueOf(shown, cols, dp);
      valueEl.textContent = showNumber(running, dp);
      ctx.sfx.tick();
      if (ctx.autoRead) say(ctx, wordsFor(running, dp));
    }
  }
  return view;
}

export const placeValueEngine: ToyEngine<PlaceValueQuestion, PlaceValueResponse> = {
  meta: {
    id: 'placeValue', subject: 'math', strand: 'number', stages: [1, 2, 3, 4, 5, 6], title: 'Place Value Blocks', icon: '🧱',
    objective: {
      1: 'Build teen numbers from a ten and ones, compare and order numbers to 20 and use ordinal numbers.',
      2: 'Understand tens and ones, regroup, compare, order and round 2-digit numbers to the nearest 10.',
      3: 'Understand hundreds, tens and ones in numbers up to 1000, and compare, multiply by 10 and round them.',
      4: 'Work with thousands and negative numbers, multiply and divide by 10 and 100, and round big numbers.',
      5: 'Understand tenths and hundredths, and multiply and divide by 10, 100 and 1000.',
      6: 'Understand thousandths, shift digits when multiplying and dividing, and round decimals.',
    },
  },
  explore,
  renderChallenge: (el, q, ctx) => (isQuiz(q) ? renderQuiz(el, q, ctx) : renderBuild(el, q, ctx)),
  describeAnswer(q, answer) {
    if (isQuiz(q)) return typeof answer === 'string' ? answer : 'nothing yet';
    const { cols, dp } = buildOf(q);
    return showNumber(valueOf((answer ?? {}) as PlaceValueAnswer, cols, dp), dp);
  },
  demonstrate: (el, q, ctx) => (isQuiz(q) ? demonstrateQuiz(el, q, ctx) : demonstrateBuild(el, q, ctx)),
};
