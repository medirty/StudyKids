import type { ChallengeView, ToyContext, ToyEngine, View } from '../../../core/types';
import type { Count20Question, count20Pack } from '../../../packs/math/count20';
import { packOf } from '../../../core/contentPack';
import { numberWords } from './shared';
import { scaled } from '../../../core/demoSpeed';
import { button, h } from '../../../ui/dom';
import { createChoiceCards } from '../../../ui/kit/choiceCards';
import { dropIn, highlight, pop } from '../../../ui/motion';
import { learnCard } from '../learnCard';

export type { Count20Question };

const FRAME_SIZE = 10;
const DEMO_STEP_MS = 550; // quick pace via scaled()
const SPEECH_WAIT_MS = 2500; // never hang on a speech engine that does not report the end
const FLASH_MS = 1500;

const LEARN: Record<1 | 2 | 3, string[]> = {
  1: [
    'Touch each apple once and say one number. The last number is how many.',
    'Example: 6 apples. Say 1, 2, 3, 4, 5, 6. There are 6.',
    '14 is fourteen. 0 means none.',
    'Careful: do not count an apple twice or skip one.',
    'Groups are faster. 5 and 3 more: 5, 6, 7, 8.',
    'Full jar? Count a group of 5, then say "about".',
  ],
  2: [
    'Count in tens. One row is 10. 4 rows: 10, 20, 30, 40.',
    'Example: 4 rows and 3 more. 10, 20, 30, 40, then 41, 42, 43.',
    '47 is forty-seven. Tens first, then ones.',
    'Careful: 4 tens is 40, not 4.',
    'Each band in the jar is 10. 4 bands is about 40.',
  ],
  3: [
    '345 is 3 hundreds, 4 tens and 5 ones. Read from the left.',
    'Example: 507 is 5 hundreds, 0 tens, 7 ones. The 0 keeps the 5 in the hundreds place.',
    'Careful: 507 is not 57.',
    'Each band in the big jar is 100. 4 bands is about 400.',
    'Try it: tap the blocks and watch the number change.',
  ],
};

const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));
const plural = (n: number) => `${n} apple${n === 1 ? '' : 's'}`;

interface Board {
  root: HTMLElement;
  count(): number;
  fillTo(n: number): void;
  clear(): void;
  setCell(i: number, on: boolean): void;
  setRow(r: number, on: boolean): void;
  cellEl(i: number): HTMLElement;
}

/**
 * Tappable cells. Small board: two ten-frames (20 cells). Big board (grades 2): ten rows of ten,
 * each row with a button that fills or clears the whole row. onToggle fires only for taps made by the child.
 */
function createBoard(onToggle: (count: number) => void, interactive: boolean, big = false): Board {
  const total = big ? 100 : FRAME_SIZE * 2;
  const frameCount = total / FRAME_SIZE;
  const state: boolean[] = new Array(total).fill(false);
  const nodes: HTMLButtonElement[] = [];
  const count = () => state.filter(Boolean).length;

  const paint = (i: number) => {
    const c = nodes[i];
    c.dataset.filled = String(state[i]);
    c.textContent = state[i] ? '🍎' : '';
    c.setAttribute('aria-label', state[i] ? `Apple ${i + 1}, tap to take away` : `Empty spot ${i + 1}, tap to add an apple`);
    const size = big ? 'min-h-0 text-xs sm:text-xl rounded-md border' : 'min-h-12 text-2xl sm:text-3xl rounded-xl border-2';
    c.className = `w-full aspect-square ${size} flex items-center justify-center select-none ${
      state[i] ? 'bg-red-50 border-coral' : 'bg-white border-slate-300 border-dashed'} ${interactive ? 'cursor-pointer toy-btn' : ''}`;
  };
  const setCell = (i: number, on: boolean) => { state[i] = on; paint(i); };
  const setRow = (r: number, on: boolean) => { for (let k = 0; k < FRAME_SIZE; k++) setCell(r * FRAME_SIZE + k, on); };

  const frames = Array.from({ length: frameCount }, (_, f) => {
    const grid = h('div', { class: `grid ${big ? 'grid-cols-10 gap-0.5 flex-1 min-w-0' : 'grid-cols-5 gap-1.5 sm:gap-2'}` });
    for (let k = 0; k < FRAME_SIZE; k++) {
      const i = f * FRAME_SIZE + k;
      const c = h('button', { attrs: { 'data-index': String(i) }, role: 'cell' });
      c.type = 'button';
      if (interactive) {
        c.addEventListener('click', () => { setCell(i, !state[i]); onToggle(count()); });
      } else {
        c.tabIndex = -1;
      }
      nodes.push(c);
      paint(i);
      grid.append(c);
    }
    if (!big) return h('div', { class: 'bg-amber-50 rounded-2xl border-4 border-amber-200 p-2 sm:p-3 min-w-0' }, grid);
    const rowBtn = button('+10', () => {
      const full = state.slice(f * FRAME_SIZE, (f + 1) * FRAME_SIZE).every(Boolean);
      setRow(f, !full);
      onToggle(count());
    }, 'bg-amber-100 text-amber-900 border-2 border-amber-200 text-sm !min-h-12 !min-w-12 !px-2 !py-1', 'fill-row');
    rowBtn.dataset.row = String(f);
    rowBtn.setAttribute('aria-label', `Fill or clear row ${f + 1}`);
    if (!interactive) { rowBtn.disabled = true; rowBtn.tabIndex = -1; }
    return h('div', { class: 'flex items-center gap-1.5 min-w-0' }, grid, rowBtn);
  });
  const root = big
    ? h('div', { class: 'bg-amber-50 rounded-2xl border-4 border-amber-200 p-2 flex flex-col gap-1 w-full min-w-0' }, ...frames)
    : h('div', { class: 'grid grid-cols-1 sm:grid-cols-2 gap-3 w-full min-w-0' }, ...frames);

  return {
    root,
    count,
    fillTo(n) { for (let i = 0; i < total; i++) setCell(i, i < n); },
    clear() { for (let i = 0; i < total; i++) setCell(i, false); },
    setCell,
    setRow,
    cellEl: i => nodes[i],
  };
}

function say(ctx: ToyContext, text: string): void {
  void ctx.speech.speak(text).catch(() => {});
}

const bigNumber = (cls: string) => h('div', { class: `font-display font-bold text-coral leading-none ${cls}`, role: 'count', text: '0' });
const jarDots = (n: number, apple: boolean) => (apple ? '🍎' : '●').repeat(n);

/** A glass jar holding n items as one line of wrapped text (cheap even for 1000). */
function jar(n: number, opts: { apple?: boolean; small?: boolean; label?: string }): HTMLElement {
  const dots = h('div', {
    class: `${opts.small ? 'text-[7px] leading-[8px]' : opts.apple ? 'text-xl leading-6' : 'text-[9px] leading-[10px]'} break-all text-coral text-center`,
    role: 'jar-dots', text: jarDots(n, !!opts.apple),
  });
  dots.dataset.count = String(n);
  return h('div', { class: 'flex flex-col items-center gap-1 min-w-0' },
    h('div', { class: 'w-full bg-sky-50 border-4 border-sky-200 rounded-3xl p-2 min-h-16 flex items-center justify-center overflow-hidden' }, dots),
    opts.label ? h('p', { class: 'text-xs font-bold text-slate-500', text: opts.label }) : null);
}

/**
 * Jar of stacked bands (10 bands). Grade 3: each band is one small jar of 100 (10 bands = 1000).
 * Grade 2: each band is one ten (10 bands = 100). The child counts bands instead of dots.
 * The last band may be only part full.
 */
function bandJar(n: number, opts: { small?: boolean; label?: string; unit?: number }): HTMLElement {
  const unit = opts.unit ?? 100;
  const bandH = 22;
  const total = opts.small ? 1 : 10;
  const bands = h('div', { class: 'w-full flex flex-col-reverse gap-px', role: 'jar-dots' });
  bands.dataset.count = String(n);
  for (let i = 0; i < total; i++) {
    const part = Math.max(0, Math.min(1, (n - i * unit) / unit));
    const fill = h('div', { class: i % 2 ? 'bg-coral' : 'bg-orange-400', attrs: { style: `width:${Math.round(part * 100)}%;height:100%` } });
    bands.append(h('div', { class: 'w-full bg-white/70 rounded-sm overflow-hidden', attrs: { style: `height:${bandH}px`, 'data-band': part >= 1 ? 'full' : part > 0 ? 'part' : 'empty' } }, fill));
  }
  return h('div', { class: 'flex flex-col items-center gap-1 min-w-0' },
    h('div', { class: 'w-full bg-sky-50 border-4 border-sky-200 rounded-3xl p-2 flex items-end overflow-hidden' }, bands),
    opts.label ? h('p', { class: 'text-xs font-bold text-slate-500 text-center', text: opts.label }) : null);
}

/** Dot spots of a flash: 5 columns, 2 rows (ten-frame) or 4 rows (scattered). */
function dotGrid(cells: number[], rows: number): HTMLElement {
  const grid = h('div', { class: 'grid grid-cols-5 gap-2 w-full max-w-[260px] mx-auto', role: 'dots' });
  for (let i = 0; i < rows * 5; i++) {
    grid.append(h('div', { class: 'aspect-square rounded-full flex items-center justify-center text-2xl', attrs: { 'data-on': String(cells.includes(i)) }, text: cells.includes(i) ? '🔵' : '' }));
  }
  return grid;
}

/** Jar slider: grade 3 (unit 100) and grade 2 (unit 10, shown under the hundred board, which already shows the number). */
function exploreJar(el: HTMLElement, ctx: ToyContext, unit = 100): View {
  const g2 = unit === 10;
  const countEl = bigNumber('text-6xl');
  countEl.setAttribute('aria-live', 'polite');
  const holder = h('div', { class: 'w-full min-w-0' });
  const jarsEl = h('div', { class: 'bg-white rounded-2xl border-4 border-sky-100 p-3 text-center', role: 'jars' });
  jarsEl.setAttribute('aria-live', 'polite');
  const show = (n: number) => {
    holder.replaceChildren(bandJar(n, { label: 'Your jar' }));
    countEl.textContent = String(n);
    const small = Math.round(n / unit);
    const what = g2 ? 'band' : 'small jar';
    jarsEl.replaceChildren(
      h('div', { class: 'text-3xl leading-tight break-words', text: small === 0 ? '—' : (g2 ? '🟧' : '🫙').repeat(small) }),
      h('p', { class: 'text-sm font-bold text-slate-600', text: small === 0 ? `Less than one ${what}.` : `About ${small} ${what}${small === 1 ? '' : 's'} of ${unit}. So about ${small * unit}.` }));
  };
  const slider = h('input', { attrs: { type: 'range', min: '0', max: g2 ? '100' : '1000', step: g2 ? '1' : '10', value: '0', 'aria-label': 'How many in the jar' }, class: 'w-full accent-coral h-10', role: 'slider' });
  slider.addEventListener('input', () => { show(Number(slider.value)); ctx.sfx.tick(); });
  // Grade 2 says the same estimate the screen shows and the Challenge asks for (bands, nearest ten), not the raw number.
  const spoken = () => {
    if (!g2) return String(slider.value);
    const bands = Math.round(Number(slider.value) / unit);
    return bands === 0 ? 'Less than one band.' : `${bands} band${bands === 1 ? '' : 's'}. About ${bands * unit}.`;
  };
  slider.addEventListener('change', () => { if (ctx.autoRead) say(ctx, spoken()); });
  const speakBtn = button('🔊', () => say(ctx, spoken()), 'bg-amber-toy text-white text-2xl', 'speak');
  speakBtn.setAttribute('aria-label', 'Say the number');
  show(0);
  const root = h('div', { class: 'flex flex-col gap-4 w-full min-w-0 max-w-[640px] mx-auto' },
    g2 ? h('h3', { class: 'text-center font-display font-bold text-slate-700', text: '🫙 Guess how many in the jar' })
      : h('div', { class: 'bg-white rounded-3xl p-4 border-4 border-sky-100 toy-card flex items-center justify-center gap-5' }, countEl, speakBtn),
    h('div', { class: 'grid grid-cols-3 gap-3 items-end' },
      h('div', { class: 'col-span-1 min-w-0' }, bandJar(unit, { small: true, unit, label: g2 ? 'One band = 10' : 'Small jar = 100 (one band)' })),
      h('div', { class: 'col-span-2 min-w-0' }, holder)),
    slider, jarsEl,
    h('p', { class: 'text-center text-sm font-bold text-slate-500', text: g2
      ? 'Slide to fill your jar. Each band is 10. Count the bands: 4 bands is about 40!'
      : 'Slide to fill your jar. Each band is one small jar of 100. Count the bands: 4 bands is about 400!' }));
  el.append(root);
  return { destroy: () => root.remove() };
}

const LOOK_SEQUENCE = [3, 5, 7, 4, 8, 6, 9, 2, 10];

/** What to say after a flash of n dots. Scattered dots (grade 2): two groups. Ten-frame (grade 1): a row of 5. */
function lookTip(n: number, scattered: boolean): string {
  const a = Math.ceil(n / 2);
  return scattered
    ? n <= 3 ? `There were ${n}. A small group: you can see it in one look.` : `There were ${n}. Spot two groups, like ${a} and ${n - a}, and add them.`
    : n > 5 ? `There were ${n}. A row of 5 and ${n - 5} more.` : `There were ${n}. Spot the group in one look.`;
}

/** Quick look card: dots show for a moment, then the child hears how many and a way to see it fast.
 *  Grade 1 shows ten-frame order (2 rows). Grade 2 shows scattered dots (4 rows), like the Challenge. */
function quickLookCard(ctx: ToyContext, scattered: boolean): { card: HTMLElement; destroy: () => void } {
  const box = h('div', { class: 'bg-white rounded-2xl border-4 border-sky-100 min-h-24 p-3 flex items-center justify-center w-full', role: 'look-box' });
  box.dataset.hidden = 'true';
  box.replaceChildren(h('p', { class: 'font-display font-bold text-slate-500 text-lg', text: '👀 Tap Quick look!' }));
  const answer = h('p', { class: 'text-center font-bold text-slate-600 min-h-6', role: 'look-answer', text: '' });
  answer.setAttribute('aria-live', 'polite');
  let timer: ReturnType<typeof setTimeout> | undefined;
  let turn = 0;
  const look = () => {
    ctx.sfx.tick();
    clearTimeout(timer);
    const n = LOOK_SEQUENCE[turn++ % LOOK_SEQUENCE.length];
    const cells = scattered
      ? Array.from({ length: 20 }, (_, i) => i).sort(() => Math.random() - 0.5).slice(0, n)
      : Array.from({ length: n }, (_, i) => i);
    box.dataset.hidden = 'false';
    box.replaceChildren(dotGrid(cells, scattered ? 4 : 2));
    answer.textContent = '';
    timer = setTimeout(() => {
      box.dataset.hidden = 'true';
      box.replaceChildren(h('p', { class: 'font-display font-bold text-slate-500 text-lg', text: '🙈 The dots are hiding!' }));
      const text = lookTip(n, scattered);
      answer.textContent = text;
      if (ctx.autoRead) say(ctx, text);
    }, FLASH_MS);
  };
  const lookBtn = button('👀 Quick look', look, 'bg-sky-500 text-white', 'quick-look');
  const card = h('div', { class: 'bg-white rounded-3xl p-4 border-4 border-sky-100 toy-card flex flex-col items-center gap-3' },
    h('h3', { class: 'font-display font-bold text-slate-700', text: '👀 How many dots did you see?' }), box, answer, lookBtn);
  return { card, destroy: () => clearTimeout(timer) };
}

/** Grade 1 only: practise what the Challenge asks. Quick look (flash dots) and guess the jar (about 5, 10, 15, 20). */
function exploreGrade1Extras(el: HTMLElement, ctx: ToyContext): View {
  const look = quickLookCard(ctx, false);
  const lookCard = look.card;

  // Guess the jar: slide to fill an apple jar. Count a small group, then guess about 5, 10, 15 or 20.
  const holder = h('div', { class: 'w-full max-w-[420px] mx-auto min-w-0' });
  const jarsEl = h('p', { class: 'text-center text-sm font-bold text-slate-600', role: 'jars' });
  jarsEl.setAttribute('aria-live', 'polite');
  const show = (n: number) => {
    holder.replaceChildren(jar(n, { apple: true }));
    const near = Math.round(n / 5) * 5;
    jarsEl.textContent = near === 0 ? 'Almost empty!' : `About ${near} apples. You do not need to count each one.`;
  };
  const slider = h('input', { attrs: { type: 'range', min: '0', max: '20', step: '1', value: '0', 'aria-label': 'How many apples in the jar' }, class: 'w-full accent-coral h-10', role: 'slider' });
  slider.addEventListener('input', () => { show(Number(slider.value)); ctx.sfx.tick(); });
  show(0);
  const jarCard = h('div', { class: 'bg-white rounded-3xl p-4 border-4 border-sky-100 toy-card flex flex-col gap-3' },
    h('h3', { class: 'text-center font-display font-bold text-slate-700', text: '🫙 About how many apples?' }), holder, slider, jarsEl,
    h('p', { class: 'text-center text-sm font-bold text-slate-500', text: 'Count a small group, like 5. Then see how many groups fit.' }));

  const root = h('div', { class: 'flex flex-col gap-4 w-full min-w-0 max-w-[640px] mx-auto' }, lookCard, jarCard);
  el.append(root);
  return { destroy: () => { look.destroy(); root.remove(); } };
}

/** Explore "Show me": plays the same animation as the Challenge reveal, on a fresh sample. */
function showMeCard(ctx: ToyContext): HTMLElement {
  const stageBox = h('div', { class: 'w-full min-w-0', role: 'showme-stage' });
  let view: View | null = null;
  let run = 0;
  // Each press shows the next kind of question that the Challenge asks at this grade.
  const kinds: (Count20Question['kind'] | 'places')[] = ctx.stage === 3 ? ['places', 'build', 'estimate'] : ['make', 'flash', 'estimate'];
  let turn = 0;
  const play = () => {
    ctx.sfx.tick();
    const mine = ++run;
    view?.destroy(); view = null;
    stageBox.replaceChildren();
    const kind = kinds[turn++ % kinds.length];
    void (kind === 'places' ? demoPlaces(stageBox, ctx) : demonstrate(stageBox, packOf<typeof count20Pack>(ctx).sampleOne(kind, ctx.stage), ctx)).then(v => {
      if (mine !== run) v.destroy(); else view = v;
    });
  };
  return h('div', { class: 'bg-white rounded-3xl p-3 border-4 border-emerald-100 toy-card flex flex-col items-center gap-2 w-full', role: 'showme-card' },
    h('span', { class: 'text-xs font-extrabold uppercase tracking-wider text-slate-400', text: 'Watch how it works' }),
    h('div', { class: 'flex flex-wrap justify-center gap-2' },
      button('▶️ Show me', play, 'bg-emerald-100 text-emerald-900 border-2 border-emerald-200 text-base', 'showme')),
    stageBox);
}

/** Explore: the hands-on part, then "Good to know" with the animated lesson inside it. */
function explore(el: HTMLElement, ctx: ToyContext): View {
  const body = exploreBody(el, ctx);
  const learn = h('div', { class: 'w-full max-w-[640px] mx-auto' }, learnCard(LEARN[(ctx.stage >= 3 ? 3 : ctx.stage) as 1 | 2 | 3], showMeCard(ctx)));
  el.append(learn);
  return { destroy: () => { body.destroy(); learn.remove(); } };
}

function exploreBody(el: HTMLElement, ctx: ToyContext): View {
  if (ctx.stage === 3) {
    const jarView = exploreJar(el, ctx);
    const buildView = exploreBuild(el, ctx);
    return { destroy: () => { jarView.destroy(); buildView.destroy(); } };
  }
  const big = ctx.stage === 2;
  const countEl = bigNumber('text-7xl sm:text-8xl');
  countEl.setAttribute('aria-live', 'polite');
  const wordEl = h('p', { class: 'font-display font-bold text-slate-500 text-xl text-center min-h-7', role: 'number-word', text: numberWords(0) });
  const speakBtn = button('🔊', () => say(ctx, String(board.count())), 'bg-amber-toy text-white text-2xl', 'speak');
  speakBtn.setAttribute('aria-label', 'Say the number');

  const board = createBoard(n => {
    countEl.textContent = String(n);
    wordEl.textContent = numberWords(n);
    ctx.sfx.tick();
    if (ctx.autoRead) say(ctx, String(n));
  }, true, big);

  const clearBtn = button('🧺 Start again', () => { board.clear(); countEl.textContent = '0'; wordEl.textContent = numberWords(0); ctx.sfx.tick(); }, 'bg-white border-2 border-slate-300 text-slate-600 text-sm', 'clear');
  const numberCard = h('div', { class: 'bg-white rounded-3xl p-4 border-4 border-sky-100 toy-card flex items-center justify-center gap-5' },
    h('div', { class: 'flex flex-col items-center' }, countEl, wordEl), speakBtn);
  const hint = h('p', { class: 'text-center text-sm font-bold text-slate-500', text: big
    ? 'Tap a spot to add an apple. Tap +10 to fill a whole row.' : 'Tap a spot to add an apple. Tap an apple to take it away.' });

  const root = h('div', { class: 'flex flex-col gap-4 w-full min-w-0 max-w-[640px] mx-auto' },
    numberCard, board.root, hint, h('div', { class: 'flex justify-center' }, clearBtn));
  el.append(root);
  if (big) {
    const look = quickLookCard(ctx, true);
    el.append(h('div', { class: 'w-full max-w-[640px] mx-auto' }, look.card));
    const jarView = exploreJar(el, ctx, 10);
    return { destroy: () => { root.remove(); look.card.parentElement?.remove(); look.destroy(); jarView.destroy(); } };
  }
  const extras = exploreGrade1Extras(el, ctx);
  return { destroy: () => { root.remove(); extras.destroy(); } };
}

type Q<K extends Count20Question['kind']> = Extract<Count20Question, { kind: K }>;

const PLACES = [
  { name: 'Hundreds', icon: '🫙', value: 100 },
  { name: 'Tens', icon: '🟧', value: 10 },
  { name: 'Ones', icon: '🍎', value: 1 },
] as const;

interface Builder { root: HTMLElement; value(): number; set(hundreds: number, tens: number, ones: number): void; setPlace(place: number, n: number): void }

/** Grade 3 builder: three columns (hundreds, tens, ones) with - and + buttons. onChange fires only for taps made by the child. */
function createBuilder(onChange: (value: number) => void, interactive: boolean): Builder {
  const digits = [0, 0, 0];
  const value = () => digits[0] * 100 + digits[1] * 10 + digits[2];
  const parts = PLACES.map((p, i) => {
    const num = h('div', { class: 'font-display font-bold text-coral text-4xl leading-none', role: 'digit', text: '0' });
    num.dataset.place = p.name.toLowerCase();
    const icons = h('div', { class: 'text-xl leading-6 break-all text-center min-h-6' });
    const paint = () => { num.textContent = String(digits[i]); icons.textContent = p.icon.repeat(digits[i]); };
    const step = (d: number) => {
      const n = digits[i] + d;
      if (n < 0 || n > 9) return;
      digits[i] = n; paint(); onChange(value());
    };
    const minus = button('−', () => step(-1), 'bg-white border-2 border-slate-300 text-slate-600 text-2xl !min-h-12 !min-w-12 !px-2', 'minus');
    const plus = button('+', () => step(1), 'bg-amber-100 border-2 border-amber-200 text-amber-900 text-2xl !min-h-12 !min-w-12 !px-2', 'plus');
    minus.dataset.place = plus.dataset.place = p.name.toLowerCase();
    minus.setAttribute('aria-label', `One less ${p.name.toLowerCase()}`);
    plus.setAttribute('aria-label', `One more ${p.name.toLowerCase()}`);
    if (!interactive) { minus.disabled = plus.disabled = true; minus.tabIndex = plus.tabIndex = -1; }
    const col = h('div', { class: 'bg-white rounded-2xl border-4 border-sky-100 p-2 flex flex-col items-center gap-2 min-w-0' },
      h('p', { class: 'text-xs sm:text-sm font-bold text-slate-500 whitespace-nowrap', text: p.name }), num, icons,
      h('div', { class: 'flex flex-col-reverse sm:flex-row gap-2' }, minus, plus));
    return { col, paint };
  });
  const root = h('div', { class: 'grid grid-cols-3 gap-2 w-full min-w-0', role: 'builder' }, ...parts.map(x => x.col));
  const setPlace = (place: number, n: number) => { digits[place] = n; parts[place].paint(); };
  return { root, value, setPlace, set(a, b, c) { setPlace(0, a); setPlace(1, b); setPlace(2, c); } };
}

/** Grade 3 Explore card: build a number from hundreds, tens and ones. */
function exploreBuild(el: HTMLElement, ctx: ToyContext): View {
  const countEl = bigNumber('text-6xl');
  countEl.setAttribute('aria-live', 'polite');
  const sumEl = h('p', { class: 'text-center text-sm font-bold text-slate-600', role: 'sum', text: 'Tap + to add a jar of 100, a band of 10 or an apple.' });
  const builder = createBuilder(n => {
    countEl.textContent = String(n);
    const [a, b, c] = [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10];
    sumEl.textContent = `${a} hundred${a === 1 ? '' : 's'} + ${b} ten${b === 1 ? '' : 's'} + ${c} one${c === 1 ? '' : 's'} = ${n}`;
    ctx.sfx.tick();
    if (ctx.autoRead) say(ctx, String(n));
  }, true);
  const root = h('div', { class: 'bg-white rounded-3xl p-4 border-4 border-sky-100 toy-card flex flex-col gap-3 w-full min-w-0 max-w-[640px] mx-auto' },
    h('h3', { class: 'text-center font-display font-bold text-slate-700', text: '🧱 Build a number' }),
    h('div', { class: 'flex justify-center' }, countEl), builder.root, sumEl);
  el.append(root);
  return { destroy: () => root.remove() };
}

function renderBuild(el: HTMLElement, q: Q<'build'>, ctx: ToyContext, interactive: boolean): ChallengeView<number> {
  const countEl = bigNumber('text-5xl');
  const builder = createBuilder(n => { countEl.textContent = String(n); ctx.sfx.tick(); }, interactive);
  const root = h('div', { class: 'flex flex-col items-center gap-3 w-full min-w-0 max-w-[640px] mx-auto' },
    h('div', { class: 'bg-white rounded-2xl px-5 py-2 border-4 border-sky-100 toy-card' }, countEl), builder.root);
  el.append(root);
  if (!interactive) {
    builder.set(Math.floor(q.target / 100), Math.floor(q.target / 10) % 10, q.target % 10);
    countEl.textContent = String(q.target);
  }
  return {
    getAnswer: () => builder.value(),
    reset: () => { builder.set(0, 0, 0); countEl.textContent = '0'; },
    destroy: () => root.remove(),
  };
}

function renderMake(el: HTMLElement, q: Q<'make'>, ctx: ToyContext): ChallengeView<number> {
  const countEl = bigNumber('text-5xl');
  const board = createBoard(n => { countEl.textContent = String(n); ctx.sfx.tick(); }, true, q.target > 20);
  const root = h('div', { class: 'flex flex-col items-center gap-3 w-full min-w-0 max-w-[640px] mx-auto' },
    h('div', { class: 'bg-white rounded-2xl px-5 py-2 border-4 border-sky-100 toy-card' }, countEl), board.root);
  el.append(root);
  return {
    getAnswer: () => board.count(),
    reset: () => { board.clear(); countEl.textContent = '0'; },
    destroy: () => root.remove(),
  };
}

/** Choice cards for a flash or estimate question. The answer is the chosen number, or -1 when nothing is chosen. */
function renderOptions(host: HTMLElement, q: Q<'flash'> | Q<'estimate'>, ctx: ToyContext, interactive: boolean) {
  const cards = createChoiceCards(host, { options: q.options.map(o => ({ id: String(o), label: String(o) })), onSelect: () => ctx.sfx.tick() });
  if (!interactive) { cards.setLocked(true); cards.highlight(String(q.kind === 'estimate' ? q.answer : q.target), 'correct'); }
  return cards;
}

function renderFlash(el: HTMLElement, q: Q<'flash'>, ctx: ToyContext, interactive: boolean): ChallengeView<number> {
  const rows = ctx.stage === 1 ? 2 : 4;
  const box = h('div', { class: 'bg-white rounded-2xl border-4 border-sky-100 toy-card p-3 min-h-24 flex items-center justify-center w-full max-w-[640px] mx-auto', role: 'flash-box' });
  const host = h('div', { class: 'mt-3 w-full' });
  el.append(box, host);
  let timer: ReturnType<typeof setTimeout> | undefined;
  const hide = () => { box.dataset.hidden = 'true'; box.replaceChildren(h('p', { class: 'font-display font-bold text-slate-500 text-lg', text: '🙈 The dots are hiding!' })); };
  const flash = () => {
    clearTimeout(timer);
    box.dataset.hidden = 'false';
    box.replaceChildren(dotGrid(q.cells, rows));
    if (interactive) timer = setTimeout(hide, FLASH_MS);
  };
  flash();
  const cards = renderOptions(host, q, ctx, interactive);
  return {
    getAnswer: () => Number(cards.selected() ?? -1),
    hasAnswer: () => cards.selected() != null,
    reset: () => { cards.reset(); flash(); },
    destroy: () => { clearTimeout(timer); cards.destroy(); box.remove(); host.remove(); },
  };
}

function renderEstimate(el: HTMLElement, q: Q<'estimate'>, ctx: ToyContext, interactive: boolean): ChallengeView<number> {
  const unit = q.unit ?? (ctx.stage === 3 ? 100 : ctx.stage === 2 ? 10 : 0);
  const banded = unit > 0;
  const jars = h('div', { class: banded ? 'grid grid-cols-3 gap-3 items-end w-full max-w-[640px] mx-auto' : 'w-full max-w-[420px] mx-auto' },
    banded ? h('div', { class: 'col-span-1 min-w-0' }, bandJar(unit, { small: true, unit, label: unit === 10 ? 'One band = 10' : 'Small jar = 100 (one band)' })) : null,
    h('div', { class: banded ? 'col-span-2 min-w-0' : 'min-w-0' }, (banded ? bandJar(q.target, { unit, label: 'Big jar: count the bands' }) : jar(q.target, { apple: ctx.stage === 1 }))));
  const host = h('div', { class: 'mt-3 w-full' });
  el.append(jars, host);
  const cards = renderOptions(host, q, ctx, interactive);
  return {
    getAnswer: () => Number(cards.selected() ?? -1),
    hasAnswer: () => cards.selected() != null,
    reset: () => cards.reset(),
    destroy: () => { cards.destroy(); jars.remove(); host.remove(); },
  };
}

function renderChallenge(el: HTMLElement, q: Count20Question, ctx: ToyContext): ChallengeView<number> {
  if (q.kind === 'flash') return renderFlash(el, q, ctx, true);
  if (q.kind === 'estimate') return renderEstimate(el, q, ctx, true);
  if (q.kind === 'build') return renderBuild(el, q, ctx, true);
  return renderMake(el, q, ctx);
}

export const count20Engine: ToyEngine<Count20Question, number> = {
  meta: {
    id: 'count20', subject: 'math', strand: 'number', stages: [1, 2, 3], title: 'Counting Jar', icon: '🍎',
    objective: {
      1: 'Count, recognise and estimate up to 20.',
      2: 'Count and estimate up to 100, and recognise small groups without counting.',
      3: 'Build numbers up to 1000 from hundreds, tens and ones, and estimate amounts using a jar of 100.',
    },
  },
  explore,
  renderChallenge,
  describeAnswer: (q, answer) => answer < 0 ? 'You have not chosen yet' : q.kind === 'make' ? plural(answer) : `You chose ${answer}`,
  demonstrate,
};

/** Speech is awaited so the next step never cuts the current words off. */
function narrator(ctx: ToyContext, alive: () => boolean) {
  let talking: Promise<unknown> = Promise.resolve();
  return {
    speak(text: string) {
      if (!ctx.autoRead) return;
      talking = Promise.race([ctx.speech.speak(text).catch(() => {}), sleep(SPEECH_WAIT_MS)]);
    },
    async beat() { await Promise.all([sleep(scaled(DEMO_STEP_MS)), talking]); return alive(); },
  };
}

const hundreds = (t: number) => { const a = Math.floor(t / 100), b = Math.floor(t / 10) % 10, c = t % 10; return `${a} hundred${a === 1 ? '' : 's'} + ${b} ten${b === 1 ? '' : 's'} + ${c} one${c === 1 ? '' : 's'} = ${t}`; };

/** Grade 3 lesson (not a Challenge question): how to tell the hundreds, tens and ones apart in a number, place by place. */
async function demoPlaces(el: HTMLElement, ctx: ToyContext): Promise<View> {
  const n = pickPlacesNumber();
  const digits = [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10];
  const names = ['hundreds', 'tens', 'ones'];
  const values = [digits[0] * 100, digits[1] * 10, digits[2]];
  const tones = ['bg-sky-100 border-sky-300 text-sky-900', 'bg-amber-100 border-amber-300 text-amber-900', 'bg-emerald-100 border-emerald-300 text-emerald-900'];
  const cols = digits.map((d, i) => h('div', { class: `flex flex-col items-center gap-1 rounded-2xl border-4 px-4 py-2 min-w-20 opacity-40 ${tones[i]}`, role: 'place-col' },
    h('span', { class: 'text-xs font-extrabold uppercase tracking-wider', text: names[i] }),
    h('span', { class: 'font-display font-extrabold text-5xl', text: String(d) }),
    h('span', { class: 'font-display font-bold text-lg min-h-7', role: 'place-value', text: '' })));
  const note = h('p', { class: 'text-center font-display text-lg font-bold text-emerald-700 w-full min-h-7', role: 'demo-result', text: `Look at ${n}. Each digit has its own place.` });
  const root = h('div', { class: 'flex flex-col items-center gap-3 w-full min-w-0 max-w-[640px] mx-auto' },
    h('div', { class: 'flex justify-center gap-2' }, ...cols), note);
  el.append(root);
  const view: View = { destroy: () => root.remove() };
  const nar = narrator(ctx, () => root.isConnected);
  nar.speak(note.textContent ?? '');
  for (let i = 0; i < 3; i++) {
    if (!await nar.beat()) return view;
    const col = cols[i];
    col.classList.remove('opacity-40');
    pop(col);
    ctx.sfx.tick();
    const value = col.querySelector('[data-role="place-value"]');
    if (value) value.textContent = `= ${values[i]}`;
    note.textContent = digits[i] === 0
      ? `The ${i === 0 ? 'first' : i === 1 ? 'middle' : 'last'} digit is ${names[i]}. It is 0, so there are no ${names[i]}.`
      : `The ${i === 0 ? 'first' : i === 1 ? 'middle' : 'last'} digit is ${names[i]}. ${digits[i]} ${names[i]} is ${values[i]}.`;
    nar.speak(note.textContent);
  }
  if (!await nar.beat()) return view;
  note.textContent = `${values.filter((_, i) => digits[i] > 0 || i === 2).join(' + ')} = ${n}`;
  highlight(note);
  nar.speak(note.textContent.replace(/\+/g, 'and').replace('=', 'makes'));
  await nar.beat();
  return view;
}

/** A 3-digit number for the places lesson. Every third one has a 0 so children see what a 0 place means. */
let placesTurn = 0;
function pickPlacesNumber(): number {
  const h1 = 1 + Math.floor(Math.random() * 9), o = 1 + Math.floor(Math.random() * 9), t = 1 + Math.floor(Math.random() * 9);
  return placesTurn++ % 3 === 2 ? h1 * 100 + o : h1 * 100 + t * 10 + o;
}

/** Wrong answer: show the right answer happening, with words. Apples drop in one by one while the number is said. */
async function demonstrate(el: HTMLElement, q: Count20Question, ctx: ToyContext): Promise<View> {
  const caption = (text: string) => h('p', { class: 'text-center font-display text-lg font-bold text-emerald-700 w-full', role: 'demo-result', text });
  if (q.kind !== 'make') {
    const v = q.kind === 'flash' ? renderFlash(el, q, ctx, false) : q.kind === 'estimate' ? renderEstimate(el, q, ctx, false) : renderBuild(el, q, ctx, false);
    const unit = q.kind === 'estimate' ? q.unit ?? (ctx.stage === 3 ? 100 : ctx.stage === 2 ? 10 : 0) : 0;
    const text = q.kind === 'flash' ? lookTip(q.target, ctx.stage !== 1)
      : q.kind === 'estimate' ? (unit ? `Count the bands: ${q.answer / unit} of ${unit}. So about ${q.answer}.` : `Count a small group, then see how many groups fit. About ${q.answer}.`)
      : hundreds(q.target);
    const note = caption(text);
    el.append(note);
    const view: View = { destroy: () => { v.destroy(); note.remove(); } };
    const nar = narrator(ctx, () => note.isConnected);
    if (!await nar.beat()) return view;
    nar.speak(q.kind === 'build' ? `${q.target}. ${hundreds(q.target).split(' = ')[0].replace(/\+/g, 'and')}` : text);
    ctx.sfx.tick();
    pop(note);
    await nar.beat();
    return view;
  }
  const countEl = bigNumber('text-5xl');
  const board = createBoard(() => {}, false, q.target > 20);
  const note = caption(q.target === 0 ? 'Zero means none at all.' : '');
  const root = h('div', { class: 'flex flex-col items-center gap-3 w-full min-w-0 max-w-[640px] mx-auto' },
    h('div', { class: 'bg-white rounded-2xl px-5 py-2 border-4 border-sky-100 toy-card' }, countEl), board.root, note);
  el.append(root);
  const view: View = { destroy: () => root.remove() };
  const nar = narrator(ctx, () => root.isConnected); // removed (self or any ancestor) mid-way: stop cleanly
  const step = async (fill: () => void, n: number, grow: HTMLElement) => {
    if (!await nar.beat()) return false;
    fill();
    dropIn(grow);
    countEl.textContent = String(n);
    pop(countEl);
    ctx.sfx.tick();
    nar.speak(String(n));
    return true;
  };
  if (q.target === 0) { nar.speak('Zero. None at all.'); await nar.beat(); return view; }
  const tens = q.target > 20 ? Math.floor(q.target / 10) : 0; // whole rows first, counting in tens
  if (tens) { note.textContent = 'Count in tens: one full row is 10.'; nar.speak(note.textContent); }
  for (let r = 0; r < tens; r++) if (!await step(() => board.setRow(r, true), (r + 1) * 10, board.cellEl(r * FRAME_SIZE).parentElement ?? root)) return view;
  if (tens && q.target % 10) { note.textContent = `Now ${q.target % 10} more, one at a time.`; nar.speak(note.textContent); }
  for (let i = tens * 10; i < q.target; i++) if (!await step(() => board.setCell(i, true), i + 1, board.cellEl(i))) return view;
  note.textContent = `${numberWords(q.target)}: ${q.target} apples.`;
  highlight(countEl);
  nar.speak(note.textContent);
  await nar.beat();
  return view;
}
