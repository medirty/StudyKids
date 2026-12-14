import type { ChallengeView, ToyContext, ToyEngine, View } from '../../../core/types';
import { isQuiz, type FractionQuestion, type FractionResponse, type PizzaQuestion, type QuizQuestion } from '../../../packs/math/fractions';
import { button, h } from '../../../ui/dom';
import { DENOMINATORS, fractionWords } from './words';
import { learnCard } from '../learnCard';

export { fractionWords };
export type { FractionQuestion, FractionResponse, PizzaQuestion, QuizQuestion };

const DEMO_STEP_MS = 500;

// Explore only offers the cuts that Challenge asks about at that grade.
const DENS_FOR: Record<number, number[]> = { 1: [2], 2: [2, 4], 3: DENOMINATORS, 4: DENOMINATORS, 5: DENOMINATORS, 6: DENOMINATORS };
const LEARN: Record<number, string[]> = {
  1: [
    'Equal parts are all the same size. Cut a pizza into 2 equal parts and each part is a half: 1/2.',
    'Two halves make one whole.',
    'Half of 8 is 4. Share 8 into 2 equal groups and one group is a half.',
  ],
  2: [
    'Cut into 4 equal parts and each part is a quarter: 1/4. Four quarters make one whole. Two quarters make a half.',
    'Half of 8 is 4. A quarter of 8 is 2. Three quarters of 8 is 6.',
    'Same amount, different cuts: 1/2 = 2/4, and 2/2 = 1 whole.',
    'In order: 1/4 is smaller than 1/2, then 3/4, then 1 whole.',
  ],
  3: [
    'The bottom number is how many equal parts make the whole. The top number is how many parts we take.',
    'A group can be split too. If 3 of 5 marbles are red, then 3/5 of the marbles are red.',
    'Share 1 cake between 4 friends and each gets 1/4. 1/4 of 12 is 3, because 12 ÷ 4 = 3.',
    'Same amount: 1/2 = 2/4 = 5/10. Try it: cut into 2 and colour 1, then cut into 4 and colour 2. The coloured part covers the same space, so 2/4 = 1/2.',
    'A bigger bottom number means smaller parts, so 1/8 is smaller than 1/4.',
    'Same bottom number: add or take away the tops only. 2/5 + 1/5 = 3/5.',
    'Half of a big pizza is more than half of a small pizza.',
  ],
  4: [
    'More parts means smaller parts. Cut into 8 and each slice is smaller than when you cut into 4.',
    'One slice is a unit fraction, like 1/5. Colour 3 slices and you have 3 × 1/5 = 3/5.',
    'Share 3 pizzas between 4 friends and each gets 3/4. Sharing is dividing: 3 ÷ 4 = 3/4.',
    'Same amount, different cuts: 1/2 = 2/4 = 3/6. Colour a fraction and see "same as" under it. A missing top number: 2/3 = ?/6, because 3 × 2 = 6, so 2 × 2 = 4.',
    'Same bottom number: add or take away the tops only. 3/8 + 2/8 = 5/8 and 1 − 3/4 = 1/4, because 4/4 − 3/4 = 1/4.',
    'To put fractions in order, make the bottom numbers the same, or look at the size of the slices.',
  ],
  5: [
    'Tap "Add a second pizza" to go past one whole. 7/4 is 7 slices of quarters: one whole pizza and 3/4 more, so 7/4 = 1 3/4.',
    'Improper fraction (top bigger than bottom) to mixed number: how many whole pizzas fit in? 11/4: 4 + 4 = 8, 3 left, so 2 3/4. Mixed number to improper: 2 3/4 = 2 × 4 + 3 = 11/4.',
    'Dividing is a fraction: 3 ÷ 4 = 3/4. The number you divide goes on top, the number you divide by goes on the bottom.',
    'A fraction of a number: 3/4 of 12. Find one part, 12 ÷ 4 = 3. Then take 3 parts: 3 × 3 = 9.',
    'Different bottom numbers? Make them the same first. 1/2 + 1/4: 1/2 = 2/4, so 2/4 + 1/4 = 3/4.',
    '1/4 × 3 = 3/4: multiply the top. 1/4 ÷ 3 = 1/12: each quarter is cut into 3 smaller parts.',
  ],
  6: [
    'Simplest form: divide the top and bottom by the same number. Colour 6 of 8 slices: the "simplest" line shows 6/8 = 3/4, because both ÷ 2.',
    'Add a second pizza to see improper fractions. 9 ÷ 4 = 9/4, which is 2 whole pizzas and 1/4 more.',
    'Add or take away with different bottom numbers: 1/2 + 2/5. Use 10 as the bottom: 5/10 + 4/10 = 9/10. Then check if it can be simpler.',
    'Multiply a fraction by a number: multiply the top. 2/5 × 3 = 6/5 = 1 1/5.',
    'Divide a fraction by a number: multiply the bottom. 3/4 ÷ 3 = 3/12 = 1/4 in simplest form. 1 ÷ 3 = 1/3.',
    'A fraction of a number: 5/6 of 18. 18 ÷ 6 = 3, then 3 × 5 = 15.',
  ],
};
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const SVG_NS = 'http://www.w3.org/2000/svg';

const say = (ctx: ToyContext, text: string): void => { void ctx.speech.speak(text).catch(() => {}); };
const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));

const CX = 100, CY = 100, R = 94;
const point = (deg: number) => {
  const a = (deg - 90) * Math.PI / 180;
  return `${(CX + R * Math.cos(a)).toFixed(2)} ${(CY + R * Math.sin(a)).toFixed(2)}`;
};
const sectorPath = (i: number, den: number) => {
  const step = 360 / den;
  return `M ${CX} ${CY} L ${point(i * step)} A ${R} ${R} 0 0 1 ${point((i + 1) * step)} Z`;
};

interface Pizza {
  root: HTMLElement;
  count(): number;
  setSlice(i: number, on: boolean): void;
  clear(): void;
}

/** A pizza cut into `den` equal sectors. onToggle fires only for taps made by the child. */
function createPizza(den: number, onToggle: ((count: number) => void) | null): Pizza {
  const state: boolean[] = new Array(den).fill(false);
  const nodes: SVGPathElement[] = [];
  const count = () => state.filter(Boolean).length;

  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 200 200');
  svg.setAttribute('class', 'w-full h-full block');
  svg.setAttribute('role', 'group');
  svg.setAttribute('aria-label', `A pizza cut into ${den} equal slices`);

  const crust = document.createElementNS(SVG_NS, 'circle');
  crust.setAttribute('cx', String(CX)); crust.setAttribute('cy', String(CY)); crust.setAttribute('r', '99');
  crust.setAttribute('fill', '#E8B866');
  svg.append(crust);

  const paint = (i: number) => {
    const p = nodes[i];
    p.dataset.on = String(state[i]);
    p.setAttribute('fill', state[i] ? '#FF6B6B' : '#FFE9A8');
    p.setAttribute('aria-label', `Slice ${i + 1} of ${den}, ${state[i] ? 'coloured, tap to uncolour' : 'tap to colour'}`);
    p.setAttribute('aria-pressed', String(state[i]));
  };
  const setSlice = (i: number, on: boolean) => { state[i] = on; paint(i); };
  const toggle = (i: number) => { setSlice(i, !state[i]); onToggle?.(count()); };

  for (let i = 0; i < den; i++) {
    const p = document.createElementNS(SVG_NS, 'path');
    p.setAttribute('d', sectorPath(i, den));
    p.setAttribute('stroke', '#FFFDF7');
    p.setAttribute('stroke-width', '3');
    p.setAttribute('stroke-linejoin', 'round');
    p.dataset.role = 'slice';
    p.dataset.index = String(i);
    nodes.push(p);
    if (onToggle) {
      p.setAttribute('role', 'button');
      p.setAttribute('tabindex', '0');
      p.style.cursor = 'pointer';
      p.style.outline = 'none'; // the default box outline is ugly on a wedge; show a keyboard-only ring instead
      const ring = (on: boolean) => { p.setAttribute('stroke', on ? '#3B82F6' : '#FFFDF7'); };
      p.addEventListener('focus', () => { try { ring(p.matches(':focus-visible')); } catch { /* old engine */ } });
      p.addEventListener('blur', () => ring(false));
      p.addEventListener('click', () => toggle(i));
      p.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(i); }
      });
    }
    paint(i);
    svg.append(p);
  }

  const root = h('div', { class: 'w-full max-w-[320px] aspect-square mx-auto select-none', attrs: { style: 'touch-action: manipulation' } }, svg as unknown as Node);
  return {
    root,
    count,
    setSlice,
    clear() { for (let i = 0; i < den; i++) setSlice(i, false); },
  };
}

const WORD_NUMS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];

function explore(el: HTMLElement, ctx: ToyContext): View {
  const dens = DENS_FOR[ctx.stage];
  let den = dens.includes(4) && ctx.stage > 1 ? 4 : dens[0];
  const canAddPizza = ctx.stage >= 5; // grades 5 and 6 go past one whole
  let pizzas = 1;
  let list: Pizza[] = [];
  // Several pizzas act as one: the count is the total number of coloured slices.
  const pizza = {
    count: () => list.reduce((t, p) => t + p.count(), 0),
    clear: () => list.forEach(p => p.clear()),
  };
  const stage = h('div', { class: 'w-full' });
  const extraEl = h('div', { class: 'text-center text-sm font-bold text-slate-500 min-h-5', role: 'extra' });
  const fractionEl = h('div', { class: 'font-display text-5xl font-bold text-coral leading-none', role: 'fraction' });
  fractionEl.setAttribute('aria-live', 'polite');
  const wordsEl = h('div', { class: 'font-display text-xl font-bold text-slate-600 min-h-7 text-center', role: 'words' });

  const words = () => {
    const n = pizza.count();
    if (n === 0) return '';
    if (n === den) return 'one whole pizza';
    if (n < den) return fractionWords(n, den);
    const w = Math.floor(n / den), r = n % den;
    return r === 0 ? `${WORD_NUMS[w]} whole pizzas` : `${WORD_NUMS[w]} whole pizza${w > 1 ? 's' : ''} and ${fractionWords(r, den)}`;
  };
  const extra = () => {
    const n = pizza.count();
    if (n === 0) return '';
    const g = gcd(n, den);
    if (ctx.stage === 4) return `Each slice is 1/${den}. ${n} × 1/${den} = ${n}/${den}.`;
    if (ctx.stage === 5) {
      if (n > den) return `${n}/${den} = ${Math.floor(n / den)}${n % den ? ` ${n % den}/${den}` : ''}${n % den ? ' (mixed number)' : ''}`;
      return `${n} ÷ ${den} = ${n}/${den}`;
    }
    if (ctx.stage === 6) {
      const head = n > den ? 'More than one whole, so an improper fraction. ' : '';
      return `${head}${g > 1 && n !== den ? `Simplest form: ${n}/${den} = ${n / g}/${den / g} (both ÷ ${g})` : n === den ? '' : 'Already in simplest form.'}`;
    }
    return '';
  };
  const refresh = () => {
    fractionEl.textContent = `${pizza.count()}/${den}`;
    const n = pizza.count();
    const g = gcd(n, den);
    const same = ctx.stage >= 2 && ctx.stage < 6 && n > 0 && n < den && g > 1 ? ` (same as ${n / g}/${den / g})` : '';
    wordsEl.textContent = n === 0 ? 'Tap slices to colour them' : words() + same;
    extraEl.textContent = extra();
  };
  const build = (d: number) => {
    den = d;
    list = Array.from({ length: pizzas }, () => createPizza(den, () => {
      refresh();
      ctx.sfx.tick();
      if (ctx.autoRead && pizza.count() > 0) say(ctx, words());
    }));
    stage.replaceChildren(h('div', { class: `grid ${pizzas > 1 ? 'grid-cols-2' : 'grid-cols-1'} gap-2` }, ...list.map(p => p.root)));
    refresh();
    for (const b of choosers) {
      const on = Number(b.dataset.parts) === den;
      b.dataset.selected = String(on);
      b.setAttribute('aria-pressed', String(on));
      b.className = `${b.className.replace(/ (bg-ocean text-white|bg-white text-slate-700)/g, '')} ${on ? 'bg-ocean text-white' : 'bg-white text-slate-700'}`;
    }
  };

  const choosers = dens.map(d => {
    const b = button(String(d), () => { build(d); ctx.sfx.tick(); }, 'border-2 border-slate-300 text-lg', 'parts');
    b.dataset.parts = String(d);
    b.setAttribute('aria-label', `Cut into ${d} equal parts`);
    return b;
  });
  const speakBtn = button('🔊', () => { if (pizza.count() > 0) say(ctx, words()); }, 'bg-amber-toy text-white text-2xl', 'speak');
  speakBtn.setAttribute('aria-label', 'Say the fraction');
  const addBtn = canAddPizza ? button('➕ Add a second pizza', () => {
    pizzas = pizzas === 1 ? 2 : 1;
    addBtn!.textContent = pizzas === 1 ? '➕ Add a second pizza' : '➖ Back to one pizza';
    build(den); ctx.sfx.tick();
  }, 'bg-white border-2 border-slate-300 text-slate-600 text-sm', 'add-pizza') : null;
  const clearBtn = button('🧺 Start again', () => { pizza.clear(); refresh(); ctx.sfx.tick(); }, 'bg-white border-2 border-slate-300 text-slate-600 text-sm', 'clear');

  const root = h('div', { class: 'flex flex-col gap-3 w-full min-w-0 max-w-[640px] mx-auto' },
    h('p', { class: 'text-center text-sm font-bold text-slate-500', text: 'How many equal parts?' }),
    h('div', { class: `grid ${dens.length > 4 ? 'grid-cols-4' : dens.length === 1 ? 'grid-cols-1' : 'grid-cols-2'} gap-1.5` }, ...choosers),
    stage,
    h('div', { class: 'bg-white rounded-3xl p-3 border-4 border-sky-100 toy-card flex items-center justify-center gap-4' },
      fractionEl, speakBtn),
    wordsEl,
    extraEl,
    h('div', { class: 'flex justify-center gap-2 flex-wrap' }, ...(addBtn ? [addBtn] : []), clearBtn),
    LEARN[ctx.stage] ? learnCard(LEARN[ctx.stage]) : null);
  el.append(root);
  build(den);
  return { destroy: () => root.remove() };
}

function renderPizza(el: HTMLElement, q: PizzaQuestion, ctx: ToyContext): ChallengeView<FractionResponse> {
  const countEl = h('div', { class: 'font-display text-4xl font-bold text-coral leading-none', role: 'count', text: `0/${q.den}` });
  const pizza = createPizza(q.den, n => { countEl.textContent = `${n}/${q.den}`; ctx.sfx.tick(); });
  const root = h('div', { class: 'flex flex-col items-center gap-3 w-full min-w-0 max-w-[640px] mx-auto' },
    pizza.root,
    h('div', { class: 'bg-white rounded-2xl px-5 py-2 border-4 border-sky-100 toy-card' }, countEl));
  el.append(root);
  return {
    getAnswer: () => pizza.count(),
    reset: () => { pizza.clear(); countEl.textContent = `0/${q.den}`; },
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

function renderQuiz(el: HTMLElement, q: QuizQuestion, ctx: ToyContext): ChallengeView<FractionResponse> {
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

export const fractionsEngine: ToyEngine<FractionQuestion, FractionResponse> = {
  meta: {
    id: 'fractions', subject: 'math', strand: 'number', stages: [1, 2, 3, 4, 5, 6], title: 'Fraction Pizza', icon: '🍕',
    objective: {
      1: 'Cut shapes into equal parts, find halves and half of a number, and see that two halves make a whole.',
      2: 'Understand halves and quarters, find a half, a quarter and three quarters of a number, and compare them.',
      3: 'Understand fractions of a whole and of a group, find equal fractions, and add, take away and compare fractions.',
      4: 'See that more parts means smaller parts, find equal fractions and unit fractions of numbers, and add, take away and compare fractions.',
      5: 'Share into fractions, find fractions of numbers, use mixed numbers, and add and take away fractions with different bottom numbers.',
      6: 'Use improper fractions, write fractions in simplest form, and add, take away, multiply and divide fractions.',
    },
  },
  explore,
  renderChallenge: (el, q, ctx) => (isQuiz(q) ? renderQuiz(el, q, ctx) : renderPizza(el, q, ctx)),
  describeAnswer(q, answer) {
    if (isQuiz(q)) return typeof answer === 'string' ? answer : 'nothing yet';
    return `${answer} out of ${q.den} slices coloured`;
  },
  demonstrate: (el, q, ctx) => (isQuiz(q) ? demonstrateQuiz(el, q, ctx) : demonstratePizza(el, q, ctx)),
};

async function demonstratePizza(el: HTMLElement, q: PizzaQuestion, ctx: ToyContext): Promise<View> {
  const countEl = h('div', { class: 'font-display text-4xl font-bold text-coral leading-none', role: 'count', text: `0/${q.den}` });
  const pizza = createPizza(q.den, null);
  const root = h('div', { class: 'flex flex-col items-center gap-3 w-full min-w-0 max-w-[640px] mx-auto' },
    pizza.root,
    h('div', { class: 'bg-white rounded-2xl px-5 py-2 border-4 border-sky-100 toy-card' }, countEl));
  el.append(root);
  const view: View = { destroy: () => root.remove() };
  for (let i = 0; i < q.num; i++) {
    await sleep(DEMO_STEP_MS);
    if (!root.isConnected) return view; // removed (self or any ancestor) mid-way: stop cleanly
    pizza.setSlice(i, true);
    countEl.textContent = `${i + 1}/${q.den}`;
    ctx.sfx.tick();
    if (ctx.autoRead) say(ctx, fractionWords(i + 1, q.den)); // "one quarter", "two quarters", ...
  }
  return view;
}
