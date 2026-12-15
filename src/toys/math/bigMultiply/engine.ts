import type { ChallengeView, ToyContext, ToyEngine, View } from '../../../core/types';
import type { bigMultiplyPack, BigMultiplyQuestion } from '../../../packs/math/bigMultiply';
import { packOf } from '../../../core/contentPack';
import { button, h } from '../../../ui/dom';
import { learnCard } from '../learnCard';
import { scaled } from '../../../core/demoSpeed';
import { highlight } from '../../../ui/motion';

export type { BigMultiplyQuestion };

const LEARN = [
  'Split big numbers. 23 is 20 and 3.',
  'Multiply each part: 20 × 4 = 80. 3 × 4 = 12.',
  'Add: 80 + 12 = 92. So 23 × 4 = 92.',
  'Tricky ones: 9 × 4 is 9 + 9 + 9 + 9 = 36.',
  'Try it: tap Show me and watch a sum.',
];

const MAX_DIGITS = 3;
const MAX_PRODUCT = 100;

const say = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };

/** Small − value + stepper. */
function stepper(label: string, role: string, get: () => number, set: (n: number) => void, min: number, max: () => number): { el: HTMLElement; paint: () => void } {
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

/** Explore: split the number into tens and ones, multiply each part, add (3Ni.08). */
function explore(el: HTMLElement, ctx: ToyContext): View {
  let number = 23, times = 4;
  const maxNumber = () => Math.floor(MAX_PRODUCT / times);
  const eq = h('div', { class: 'font-display text-4xl sm:text-5xl font-bold text-coral leading-tight', role: 'equation' });
  eq.setAttribute('aria-live', 'polite');
  const split = h('div', { class: 'font-display text-xl font-bold leading-snug flex flex-col gap-1 text-left', role: 'split' });
  const rods = h('div', { class: 'flex flex-col gap-2 bg-sky-50 border-4 border-sky-200 rounded-2xl p-3 w-full min-w-0' });
  const legend = h('div', { class: 'flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm font-bold text-slate-600' },
    h('span', { class: 'flex items-center gap-1' }, h('span', { class: 'block w-3 h-8 rounded-md bg-ocean' }), 'blue stick = 1 ten (10)'),
    h('span', { class: 'flex items-center gap-1' }, h('span', { class: 'block w-3 h-3 rounded-sm bg-coral' }), 'red square = 1 one (1)'));
  const spoken = () => {
    const t = number - (number % 10), o = number % 10;
    return `${number} times ${times}. ${t} times ${times} is ${t * times}. ${o} times ${times} is ${o * times}. Together, ${number * times}`;
  };
  const paint = () => {
    const total = number * times, tens = number - (number % 10), ones = number % 10;
    eq.textContent = `${number} × ${times} = ${total}`;
    const sum = (n: number) => Array.from({ length: times }, () => n).join(' + ');
    split.replaceChildren(
      h('div', { class: 'text-slate-500 text-base', text: `${number} = ${tens / 10} ${tens / 10 === 1 ? 'ten' : 'tens'}${ones > 0 ? ` + ${ones} ${ones === 1 ? 'one' : 'ones'}` : ''}` }),
      h('div', { class: 'text-ocean', text: `${tens} × ${times} = ${tens * times}` }),
      ...(ones > 0 ? [h('div', { class: 'text-coral', text: `${ones} × ${times} = ${ones * times}` }),
        h('div', { class: 'text-coral/80 text-base', text: `(${sum(ones)} = ${ones * times})` })] : []),
      h('div', { class: 'text-emerald-700', text: `${tens * times} + ${ones * times} = ${total}` }));
    rods.replaceChildren(...Array.from({ length: times }, (_, i) => h('div', { class: 'flex items-end gap-2 flex-wrap' },
      h('span', { class: 'text-xs font-extrabold text-slate-400 w-14 shrink-0', text: `Group ${i + 1}` }),
      h('div', { class: 'flex items-end gap-1' },
        ...Array.from({ length: tens / 10 }, () => h('span', { class: 'block w-3 h-10 rounded-md bg-ocean', role: 'ten-rod' }))),
      h('div', { class: 'flex flex-wrap items-end gap-1 max-w-[120px]' },
        ...Array.from({ length: ones }, () => h('span', { class: 'block w-3 h-3 rounded-sm bg-coral', role: 'one-block' }))))));
    sn.paint(); st.paint();
  };
  const changed = () => { ctx.sfx.tick(); paint(); if (ctx.autoRead) say(ctx, spoken()); };
  const sn = stepper('Number', 'number', () => number, n => { number = n; changed(); }, 11, maxNumber);
  const st = stepper('Times', 'times', () => times, n => { times = n; number = Math.min(number, maxNumber()); changed(); }, 2, () => 5);
  const speakBtn = button('🔊', () => say(ctx, spoken()), 'bg-amber-toy text-white text-2xl', 'speak');
  speakBtn.setAttribute('aria-label', 'Say the multiplication');
  const root = h('div', { class: 'flex flex-col gap-4 w-full min-w-0 max-w-[640px] mx-auto' },
    h('div', { class: 'bg-white rounded-3xl p-3 border-4 border-sky-100 toy-card grid grid-cols-2 gap-2' }, sn.el, st.el),
    legend,
    rods,
    h('div', { class: 'bg-white rounded-3xl p-4 border-4 border-emerald-100 toy-card text-center flex flex-col items-center gap-2' },
      h('div', { class: 'flex items-center justify-center gap-4' }, eq, speakBtn), split),
    learnCard(LEARN, showMeCard(ctx)));
  el.append(root);
  paint();
  return { destroy: () => root.remove() };
}

function renderChallenge(el: HTMLElement, _q: BigMultiplyQuestion, ctx: ToyContext): ChallengeView<number | null> {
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

const DEMO_BEAT_MS = 900; // quick pace via scaled()
const SPEECH_WAIT_MS = 3500; // never hang on a speech engine that does not report the end
const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));
const spokenize = (text: string) => text.replace(/×/g, ' times ').replace(/\+/g, ' plus ').replace(/=/g, ' equals ');

/** Speech is awaited so the next step never cuts the current words off. */
function narrator(ctx: ToyContext, alive: () => boolean) {
  let talking: Promise<unknown> = Promise.resolve();
  return {
    speak(text: string) {
      if (!ctx.autoRead) return;
      talking = Promise.race([ctx.speech.speak(spokenize(text)).catch(() => {}), sleep(SPEECH_WAIT_MS)]);
    },
    async beat() { await Promise.all([sleep(scaled(DEMO_BEAT_MS)), talking]); return alive(); },
  };
}

/** Plays the correct answer: groups appear, tens are counted, ones are counted, then added. Same steps as the Challenge reveal. */
async function demonstrate(el: HTMLElement, q: BigMultiplyQuestion, ctx: ToyContext): Promise<View> {
  const { number, times } = q;
  const tens = number - (number % 10), ones = number % 10;
  const note = h('p', { class: 'text-center font-display text-lg font-bold text-emerald-700 w-full max-w-[420px]', role: 'demo-result' });
  note.style.visibility = 'hidden';
  const reveal = (text: string) => { note.textContent = text; note.style.visibility = 'visible'; highlight(note); };
  const status = h('div', { class: 'font-display text-3xl font-bold text-slate-800 leading-tight min-h-10 text-center', role: 'equation' });
  const rods = h('div', { class: 'flex flex-col gap-2 bg-sky-50 border-4 border-sky-200 rounded-2xl p-3 w-full min-w-0' });
  const stage = h('div', { class: 'bg-white rounded-3xl border-4 border-amber-100 toy-card p-3 sm:p-4 w-full min-w-0' }, rods);
  const root = h('div', { class: 'flex flex-col items-center gap-3 w-full min-w-0 max-w-[640px] mx-auto' }, stage, status, note);
  el.append(root);
  const view: View = { destroy: () => root.remove() };
  const nar = narrator(ctx, () => root.isConnected);

  nar.speak(`${times} groups of ${number}. Each group has ${tens / 10} ${tens / 10 === 1 ? 'ten' : 'tens'} and ${ones} ${ones === 1 ? 'one' : 'ones'}.`);
  const tenRods: HTMLElement[] = [];
  const oneBlocks: HTMLElement[] = [];
  for (let g = 1; g <= times; g++) {
    if (!await nar.beat()) return view;
    const t = Array.from({ length: tens / 10 }, () => h('span', { class: 'block w-3 h-10 rounded-md bg-ocean', role: 'ten-rod' }));
    const o = Array.from({ length: ones }, () => h('span', { class: 'block w-3 h-3 rounded-sm bg-coral', role: 'one-block' }));
    tenRods.push(...t); oneBlocks.push(...o);
    rods.append(h('div', { class: 'flex items-end gap-2 flex-wrap' },
      h('span', { class: 'text-xs font-extrabold text-slate-400 w-14 shrink-0', text: `Group ${g}` }),
      h('div', { class: 'flex items-end gap-1' }, ...t),
      h('div', { class: 'flex flex-wrap items-end gap-1 max-w-[120px]' }, ...o)));
    status.textContent = g === 1 ? `${number}` : `${Array.from({ length: g }, () => number).join(' + ')}`;
    ctx.sfx.tick();
  }
  if (!await nar.beat()) return view;
  status.textContent = `${tens} × ${times} = ${tens * times}`;
  tenRods.forEach(r => highlight(r));
  ctx.sfx.tick();
  nar.speak(status.textContent);
  if (!await nar.beat()) return view;
  status.textContent = `${ones} × ${times} = ${ones * times}`;
  oneBlocks.forEach(r => highlight(r));
  ctx.sfx.tick();
  nar.speak(status.textContent);
  if (!await nar.beat()) return view;
  status.textContent = `${tens * times} + ${ones * times} = ${q.number * q.times}`;
  ctx.sfx.tick();
  nar.speak(status.textContent);
  if (!await nar.beat()) return view;
  const how = packOf<typeof bigMultiplyPack>(ctx).explain(q, q.answer).how;
  reveal(how);
  nar.speak(how);
  await nar.beat();
  return view;
}

/** Explore "Show me": plays the same steps as the Challenge reveal, on a fresh sample. */
function showMeCard(ctx: ToyContext): HTMLElement {
  const stageBox = h('div', { class: 'w-full min-w-0 flex flex-col items-center gap-2', role: 'showme-stage' });
  let view: View | null = null;
  let run = 0;
  let turn = 0;
  let samples = packOf<typeof bigMultiplyPack>(ctx).generateQuestions(ctx.stage, 4, Math.random);
  const play = () => {
    ctx.sfx.tick();
    const mine = ++run;
    view?.destroy(); view = null;
    stageBox.replaceChildren();
    if (turn > 0 && turn % samples.length === 0) samples = packOf<typeof bigMultiplyPack>(ctx).generateQuestions(ctx.stage, 4, Math.random);
    const q = samples[turn++ % samples.length];
    stageBox.append(h('p', { class: 'font-display text-lg font-bold text-slate-700 text-center', text: q.prompt }));
    void demonstrate(stageBox, q, ctx).then(v => {
      if (mine !== run) v.destroy(); else view = v;
    });
  };
  return h('div', { class: 'bg-white rounded-3xl p-3 border-4 border-emerald-100 toy-card flex flex-col items-center gap-2 w-full', role: 'showme-card' },
    h('span', { class: 'text-xs font-extrabold uppercase tracking-wider text-slate-400', text: 'Watch how it works' }),
    button('▶️ Show me', play, 'bg-emerald-100 text-emerald-900 border-2 border-emerald-200 text-base', 'showme'),
    stageBox);
}

export const bigMultiplyEngine: ToyEngine<BigMultiplyQuestion, number | null> = {
  meta: {
    id: 'bigMultiply', subject: 'math', strand: 'number', stages: [3], title: 'Big Multiply', icon: '🧮',
    objective: 'Multiply numbers up to 100 by 2, 3, 4 or 5 by splitting them into tens and ones.',
  },
  explore,
  renderChallenge,
  describeAnswer: (_q, answer) => (answer === null ? 'nothing yet' : String(answer)),
  demonstrate,
};
