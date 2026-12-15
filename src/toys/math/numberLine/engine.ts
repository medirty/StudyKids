import type { ChallengeView, Stage, ToyContext, ToyEngine, View } from '../../../core/types';
import { numberLinePack, sampleNumberLineQuestions, type NumberLineQuestion } from '../../../packs/math/numberLine';
import { scaled } from '../../../core/demoSpeed';
import { button, h } from '../../../ui/dom';
import { highlight, pop } from '../../../ui/motion';
import { learnCard } from '../learnCard';
import { EXPLORE_SCALE, TICKS, fmt, hopPath, lineHi, lineScale, round, spokenNum, type LineScale } from './scale';
import { TRICKS, trickAnswer, trickSum, type Trick } from './tricks';

export type { NumberLineQuestion };

const LAST = TICKS - 1; // ticks 0..20
const ROW_BREAK = 10; // row 1 holds ticks 0..10, row 2 holds ticks 11..20
const DEMO_STEP_MS = 450; // quick pace via scaled()
const SPEECH_WAIT_MS = 2500; // never hang on a speech engine that does not report the end
const HOPS = [-5, -1, 1, 5] as const;

const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));
const hopLabel = (d: number) => `${d < 0 ? '−' : '+'}${fmt(Math.abs(d))}`;

/** Good to know, grades 1 to 3 (grades 4 to 6 come later). */
const LEARN: Partial<Record<Stage, string[]>> = {
  1: [
    'A number line shows numbers in order. Plus hops forward. Take away hops back.',
    'Example: 2 + 5. Start at 2 and hop forward 5 times: 3, 4, 5, 6, 7. You land on 7.',
    'Count in 2s: every hop is 2. You say 2, 4, 6, 8. Count in 10s: every hop is 10.',
    'A double adds the same number twice. 4 + 4 is 8. To make 10, start at 10 and hop back.',
    'Why does take away hop back? Because the number gets smaller.',
    'Careful: Mia did 8 − 3 and hopped forward to 11. Is every step right? No. Take away hops back. Fix it: hop back 3 from 8 and land on 5.',
    'Try it: tap a frog trick and watch the frog hop.',
  ],
  2: [
    'Plus hops forward and take away hops back. Big hops make a trip faster.',
    'Hop in ones: 61 + 3. Hop 3 times: 62, 63, 64. Only the ones digit changes.',
    'Hop in tens: 23 + 30 is 3 hops of 10: 33, 43, 53. Only the tens digit changes.',
    'Count in 2s, 5s and 10s: every hop is the same size. In 5s you say 5, 10, 15, 20.',
    'Taking away undoes adding. 23 + 5 = 28, so 28 − 5 = 23. To make 100, start at 100 and hop back.',
    'Careful: Sam did 28 − 5 and hopped forward to 33. Is every step right? No. Take away hops back. Fix it: hop back 5 from 28 and land on 23.',
    'Try it: tap a frog trick and watch the frog hop.',
  ],
  3: [
    'Plus hops forward and take away hops back. Hops of 10 or 100 are fast.',
    'Example: 168 + 5. Hop 2 to reach 170. Then hop 3 more. You land on 173.',
    'Crossing a ten changes the tens digit. Crossing a hundred changes the hundreds digit.',
    'Swap it: 4 + 152 is the same as 152 + 4. Start at the big number.',
    'Count in 4s or 100s: every hop is the same size. To make 1000, start at 1000 and hop back.',
    'Careful: Ben did 278 + 5. He hopped 2 to 280 and stopped. Is every step right? Which step is not? He forgot 3 more hops. Fix it: 280 + 3 = 283.',
    'Try it: tap a frog trick and watch the frog hop.',
  ],
};

function say(ctx: ToyContext, n: number): void {
  void ctx.speech.speak(spokenNum(n)).catch(() => {});
}

/** Speech is awaited so the next hop never cuts the current words off. */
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

/** The frog hops along the line one stop at a time, each number said aloud, then the way it works is told. */
async function demonstrate(el: HTMLElement, q: NumberLineQuestion, ctx: ToyContext): Promise<View> {
  const line = createLine(q.a, lineScale(q));
  const countEl = h('div', { class: 'font-display text-5xl font-bold text-coral leading-none', role: 'count', text: fmt(q.a) });
  const note = h('p', { class: 'text-center font-display text-lg font-bold text-emerald-700 w-full max-w-[420px]', role: 'demo-result', text: numberLinePack.explain(q, q.answer).how });
  note.style.visibility = 'hidden';
  const root = h('div', { class: 'flex flex-col items-center gap-3 w-full min-w-0 max-w-[640px] mx-auto' },
    h('div', { class: 'bg-white rounded-2xl px-5 py-2 border-4 border-sky-100 toy-card' }, countEl), line.root, note);
  el.append(root);
  const view: View = { destroy: () => root.remove() };
  const nar = narrator(ctx, () => root.isConnected); // removed (self or any ancestor) mid-way: stop cleanly
  nar.speak(`Start at ${spokenNum(q.a)}.`);
  for (const n of hopPath(q)) {
    if (!await nar.beat()) return view;
    line.setPosition(n);
    countEl.textContent = fmt(n);
    pop(countEl);
    ctx.sfx.tick();
    nar.speak(spokenNum(n));
  }
  if (!await nar.beat()) return view;
  note.style.visibility = 'visible';
  highlight(note);
  nar.speak(`You land on ${spokenNum(q.answer)}.`);
  await nar.beat();
  return view;
}

/** Explore "Show me": plays the same hops as the Challenge reveal, on a fresh sample for this grade. */
function showMeCard(ctx: ToyContext): HTMLElement {
  const stageBox = h('div', { class: 'w-full min-w-0 flex flex-col items-center gap-2', role: 'showme-stage' });
  let view: View | null = null;
  let run = 0;
  let turn = 0;
  let samples = sampleNumberLineQuestions(ctx.stage);
  const play = () => {
    ctx.sfx.tick();
    const mine = ++run;
    view?.destroy(); view = null;
    stageBox.replaceChildren();
    if (turn > 0 && turn % samples.length === 0) samples = sampleNumberLineQuestions(ctx.stage);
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

interface Line {
  root: HTMLElement;
  position(): number;
  setPosition(n: number): void;
}

/** A 21-tick number line in two rows with one frog that sits on the current number. Grade 1: 0 to 20. */
function createLine(start: number, scale: LineScale): Line {
  const { lo, tick } = scale;
  const hi = lineHi(scale);
  let pos = start;
  const frog = h('div', { class: 'frog-hop text-2xl sm:text-3xl leading-none select-none', role: 'frog', text: '🐸' });
  frog.setAttribute('aria-hidden', 'true');
  const slots: HTMLElement[] = [];

  const makeRow = (from: number, to: number) => {
    const row = h('div', { class: 'flex w-full min-w-0 gap-0.5' });
    for (let i = from; i <= to; i++) {
      const value = round(lo + i * tick);
      const label = fmt(value);
      const size = label.length >= 5 ? 'text-[9px] sm:text-xs' : label.length === 4 ? 'text-[10px] sm:text-sm' : 'text-xs sm:text-sm';
      const slot = h('div', { class: 'h-8 sm:h-10 flex items-end justify-center' });
      slots[i] = slot;
      const mark = h('div', {
        class: `flex-1 min-w-0 flex flex-col items-center rounded-lg pt-1 ${i % 5 === 0 ? 'bg-sky-50' : ''}`,
        role: 'tick', attrs: { 'data-n': label },
      }, slot,
        h('div', { class: 'w-0.5 h-2 bg-slate-400' }),
        h('div', { class: `font-display ${size} font-bold ${i % 5 === 0 ? 'text-ocean' : 'text-slate-500'}`, text: label }));
      row.append(mark);
    }
    return row;
  };
  const root = h('div', { class: 'bg-white rounded-3xl p-2 sm:p-3 border-4 border-sky-100 toy-card flex flex-col gap-2 w-full min-w-0' },
    makeRow(0, ROW_BREAK), makeRow(ROW_BREAK + 1, LAST));

  const setPosition = (n: number) => {
    const i = Math.max(0, Math.min(LAST, Math.round((n - lo) / tick)));
    pos = Math.min(hi, round(lo + i * tick));
    slots[i].append(frog);
    frog.dataset.position = fmt(pos);
    // restart the little hop animation
    frog.classList.remove('frog-hop');
    void frog.offsetWidth;
    frog.classList.add('frog-hop');
  };
  setPosition(start);
  return { root, position: () => pos, setPosition };
}

function hopButtons(unit: number, onHop: (delta: number) => void): HTMLElement {
  const btns = HOPS.map(m => {
    const d = round(m * unit);
    const b = button(hopLabel(d), () => onHop(d),
      `text-2xl ${d > 0 ? 'bg-mint text-white' : 'bg-amber-toy text-white'} flex-1 min-h-14`, 'hop');
    b.dataset.delta = String(d);
    b.setAttribute('aria-label', d > 0 ? `Hop forward ${fmt(d)}` : `Hop back ${fmt(-d)}`);
    return b;
  });
  return h('div', { class: 'flex gap-2 w-full min-w-0' }, ...btns);
}

function explore(el: HTMLElement, ctx: ToyContext): View {
  const scale = lineScale(EXPLORE_SCALE[ctx.stage]);
  const line = createLine(0, scale);
  const countEl = h('div', { class: 'font-display text-7xl font-bold text-coral leading-none', role: 'count', text: '0' });
  countEl.setAttribute('aria-live', 'polite');
  const speakBtn = button('🔊', () => say(ctx, line.position()), 'bg-amber-toy text-white text-2xl', 'speak');
  speakBtn.setAttribute('aria-label', 'Say the number');
  const hop = (d: number) => {
    line.setPosition(line.position() + d);
    countEl.textContent = fmt(line.position());
    ctx.sfx.tick();
    if (ctx.autoRead) say(ctx, line.position());
  };
  // Frog tricks: worked examples that match the questions in Challenge for this grade.
  const trickBox = h('div', { class: 'bg-white rounded-3xl p-3 border-4 border-sky-100 toy-card flex flex-col gap-2 min-h-16', role: 'trick-demo' },
    h('p', { class: 'text-center text-sm font-bold text-slate-500', text: 'Tap a trick to watch the frog.' }));
  let run = 0;
  const showTrick = async (t: Trick) => {
    const mine = ++run;
    const tl = createLine(t.a, lineScale(t));
    trickBox.replaceChildren(
      h('div', { class: 'font-display text-xl font-bold text-coral text-center', role: 'trick-sum', text: trickSum(t) }),
      tl.root,
      h('p', { class: 'text-sm font-bold text-slate-700 text-center', role: 'trick-note', text: t.note }));
    ctx.sfx.tick();
    for (const n of hopPath({ ...t, op: t.op })) {
      await sleep(DEMO_STEP_MS);
      if (mine !== run || !trickBox.isConnected) return;
      tl.setPosition(n);
      ctx.sfx.tick();
    }
    if (ctx.autoRead && mine === run) say(ctx, trickAnswer(t));
  };
  const trickBtns = TRICKS[ctx.stage].map(t => {
    const b = button(t.label, () => { void showTrick(t); }, 'bg-white border-2 border-slate-300 text-slate-700 text-sm min-h-11', 'trick');
    b.dataset.trick = t.label;
    return b;
  });
  const root = h('div', { class: 'flex flex-col gap-4 w-full min-w-0 max-w-[640px] mx-auto' },
    h('div', { class: 'bg-white rounded-3xl p-3 border-4 border-sky-100 toy-card flex items-center justify-center gap-5' }, countEl, speakBtn),
    line.root,
    hopButtons(scale.unit, hop),
    h('p', { class: 'text-center text-sm font-bold text-slate-500', text: 'Tap a button to make the frog hop!' }),
    h('h3', { class: 'font-display text-base font-bold text-slate-600 text-center', text: '🐸 Frog tricks' }),
    h('div', { class: 'grid grid-cols-2 min-[420px]:grid-cols-3 gap-2' }, ...trickBtns),
    trickBox,
    LEARN[ctx.stage] ? learnCard(LEARN[ctx.stage]!, showMeCard(ctx)) : null);
  el.append(root);
  // With auto-read on, the starting number is spoken too.
  if (ctx.autoRead) say(ctx, 0);
  return { destroy: () => { run++; root.remove(); } };
}

function renderChallenge(el: HTMLElement, q: NumberLineQuestion, ctx: ToyContext): ChallengeView<number> {
  const scale = lineScale(q);
  const line = createLine(q.a, scale);
  const countEl = h('div', { class: 'font-display text-5xl font-bold text-coral leading-none', role: 'count', text: fmt(q.a) });
  const hop = (d: number) => {
    line.setPosition(line.position() + d);
    countEl.textContent = fmt(line.position());
    ctx.sfx.tick();
  };
  const root = h('div', { class: 'flex flex-col items-center gap-3 w-full min-w-0 max-w-[640px] mx-auto' },
    h('div', { class: 'bg-white rounded-2xl px-5 py-2 border-4 border-sky-100 toy-card' }, countEl),
    line.root, hopButtons(scale.unit, hop));
  el.append(root);
  return {
    getAnswer: () => line.position(),
    reset: () => { line.setPosition(q.a); countEl.textContent = fmt(q.a); },
    destroy: () => root.remove(),
  };
}

export const numberLineEngine: ToyEngine<NumberLineQuestion, number> = {
  meta: {
    id: 'numberLine', subject: 'math', strand: 'number', stages: [1, 2, 3, 4, 5, 6], title: 'Number Line Hops', icon: '🐸',
    objective: {
      1: 'Add and subtract small numbers by hopping forwards and backwards along a number line up to 20.',
      2: 'Count in 2s, 5s and 10s and add or subtract 2-digit numbers by hopping along a number line up to 100.',
      3: 'Hop in steps up to 100 and add or subtract 3-digit numbers, including across a ten or a hundred.',
      4: 'Hop in thousands, cross zero on the number line and estimate sums by rounding first.',
      5: 'Add and subtract with negative numbers and estimate with thousands on a number line.',
      6: 'Hop in decimal steps, cross zero and estimate with big numbers on a number line.',
    },
  },
  explore,
  renderChallenge,
  describeAnswer: (_q, answer) => fmt(answer),
  demonstrate,
};
