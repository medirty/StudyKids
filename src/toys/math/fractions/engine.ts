import type { ChallengeView, ToyContext, ToyEngine, View } from '../../../core/types';
import { isQuiz, type FractionQuestion, type FractionResponse, type PizzaQuestion, type QuizQuestion } from '../../../packs/math/fractions';
import { button, h } from '../../../ui/dom';
import { DENOMINATORS, fractionWords } from './words';

export { fractionWords };
export type { FractionQuestion, FractionResponse, PizzaQuestion, QuizQuestion };

const DEMO_STEP_MS = 500;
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

function explore(el: HTMLElement, ctx: ToyContext): View {
  let den = 4;
  let pizza: Pizza;
  const stage = h('div', { class: 'w-full' });
  const fractionEl = h('div', { class: 'font-display text-5xl font-bold text-coral leading-none', role: 'fraction' });
  fractionEl.setAttribute('aria-live', 'polite');
  const wordsEl = h('div', { class: 'font-display text-xl font-bold text-slate-600 min-h-7 text-center', role: 'words' });

  const words = () => {
    const n = pizza.count();
    if (n === 0) return '';
    return n === den ? 'one whole pizza' : fractionWords(n, den);
  };
  const refresh = () => {
    fractionEl.textContent = `${pizza.count()}/${den}`;
    wordsEl.textContent = pizza.count() === 0 ? 'Tap slices to colour them' : words();
  };
  const build = (d: number) => {
    den = d;
    pizza = createPizza(den, () => {
      refresh();
      ctx.sfx.tick();
      if (ctx.autoRead && pizza.count() > 0) say(ctx, words());
    });
    stage.replaceChildren(pizza.root);
    refresh();
    for (const b of choosers) {
      const on = Number(b.dataset.parts) === den;
      b.dataset.selected = String(on);
      b.setAttribute('aria-pressed', String(on));
      b.className = `${b.className.replace(/ (bg-ocean text-white|bg-white text-slate-700)/g, '')} ${on ? 'bg-ocean text-white' : 'bg-white text-slate-700'}`;
    }
  };

  const choosers = DENOMINATORS.map(d => {
    const b = button(String(d), () => { build(d); ctx.sfx.tick(); }, 'border-2 border-slate-300 text-lg', 'parts');
    b.dataset.parts = String(d);
    b.setAttribute('aria-label', `Cut into ${d} equal parts`);
    return b;
  });
  const speakBtn = button('🔊', () => { if (pizza.count() > 0) say(ctx, words()); }, 'bg-amber-toy text-white text-2xl', 'speak');
  speakBtn.setAttribute('aria-label', 'Say the fraction');
  const clearBtn = button('🧺 Start again', () => { pizza.clear(); refresh(); ctx.sfx.tick(); }, 'bg-white border-2 border-slate-300 text-slate-600 text-sm', 'clear');

  const root = h('div', { class: 'flex flex-col gap-3 w-full min-w-0 max-w-[640px] mx-auto' },
    h('p', { class: 'text-center text-sm font-bold text-slate-500', text: 'How many equal parts?' }),
    h('div', { class: 'grid grid-cols-4 gap-1.5' }, ...choosers),
    stage,
    h('div', { class: 'bg-white rounded-3xl p-3 border-4 border-sky-100 toy-card flex items-center justify-center gap-4' },
      fractionEl, speakBtn),
    wordsEl,
    h('div', { class: 'flex justify-center' }, clearBtn));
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
