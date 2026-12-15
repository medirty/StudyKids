import type { ChallengeView, ToyContext, ToyEngine, View } from '../../../core/types';
import { samplePatternQuestions, type PatternQuestion } from '../../../packs/math/patterns';
import { scaled } from '../../../core/demoSpeed';
import { createChoiceCards } from '../../../ui/kit/choiceCards';
import { button, h } from '../../../ui/dom';
import { highlight, pop } from '../../../ui/motion';
import { learnCard } from '../learnCard';

export type { PatternQuestion };

const LEARN: Record<number, string[]> = {
  1: [
    'Odd or even? Make pairs. If one is left over, the number is odd. If every one has a partner, it is even.',
    'Example: 7 shoes make 3 pairs and 1 is left over. So 7 is odd. 8 shoes make 4 pairs. So 8 is even.',
    'Odd and even numbers take turns. 1 is odd, 2 is even, 3 is odd, 4 is even. Even numbers are every other number.',
    'A pattern repeats. Find the part that repeats, then say what comes next. Example: 🍎 🍌 🍎 🍌 🍎 ? The part that repeats is 🍎 🍌. Next is 🍌.',
    'Why is 7 odd? Because one shoe has no partner.',
    'Careful: Mia made 3 pairs from 6 shoes. She said 6 is odd. Is every step right? Which step is not? The last one. Fix it: nothing is left over, so 6 is even.',
    'Try it: tap a number and watch the pairs. Then tap Show me.',
  ],
  2: [
    'Even numbers end in 0, 2, 4, 6 or 8. Odd numbers end in 1, 3, 5, 7 or 9. So 46 is even and 73 is odd.',
    'A number pattern jumps by the same amount each time. The rule tells the jump, like "add 5" or "take away 2".',
    'Example: 20, 30, 40, ? Step 1: 30 − 20 = 10, so the rule is add 10. Step 2: 40 + 10 = 50. Next is 50.',
    'Counting back works the same way. 20, 18, 16, ? The rule is take away 2. Next is 14. A missing number works too: 10, ?, 30, 40. The jump is 10, so the gap is 20.',
    'Why do we look at two numbers next to each other? Because the jump is the step between neighbours.',
    'Careful: Sam looked at 15 and 20 and said "add 10". Is every step right? Which step is not? 15 + 10 is 25, not 20. Fix it: 20 − 15 = 5, so the rule is add 5.',
    'Try it: change the start and the jump, then watch the numbers. Then tap Show me.',
  ],
  3: [
    'Even numbers end in 0, 2, 4, 6 or 8. Only the last digit counts. 348 is even and 573 is odd.',
    'A rule can go up or down. 3, 7, 11 adds 4 each time. 20, 17, 14 takes away 3. Missing number: 30, 42, ?, 66. The jump is 12, so the gap is 54.',
    'Growing blocks: each pattern adds the same number of blocks. Example: 3, 5, 7 blocks. Each adds 2, so the next has 9.',
    'A picture can stand for a number we do not know. Example: ⭐ + 7 = 19. Undo the adding: 19 − 7 = 12. So ⭐ is 12. Check: 12 + 7 = 19. Yes.',
    'Why do we undo the adding? Because taking away puts us back at the start.',
    'Careful: Ben saw ⭐ + 8 = 20. He said ⭐ is 28. Is every step right? Which step is not? He added 8. Fix it: undo the adding. 20 − 8 = 12.',
    'Try it: change the start and the jump, then watch the numbers. Then tap Show me.',
  ],
};

const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));
const say = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };

const DEMO_STEP_MS = 450; // quick pace via scaled()
const SPEECH_WAIT_MS = 2500; // never hang on a speech engine that does not report the end
const spoken = (text: string) => text.replace(/−/g, ' minus ').replace(/\+/g, ' plus ').replace(/=/g, ' equals ');

/** Speech is awaited so the next step never cuts the current words off. */
function narrator(ctx: ToyContext, alive: () => boolean) {
  let talking: Promise<unknown> = Promise.resolve();
  return {
    speak(text: string) {
      if (!ctx.autoRead) return;
      talking = Promise.race([ctx.speech.speak(spoken(text)).catch(() => {}), sleep(SPEECH_WAIT_MS)]);
    },
    async beat() { await Promise.all([sleep(scaled(DEMO_STEP_MS)), talking]); return alive(); },
  };
}

const NUMBERS_SHOWN: Record<number, number> = { 1: 20, 2: 30, 3: 40 };
const PICTURE_UNITS: Record<number, string[]> = { 1: ['AB', 'AAB', 'ABC'], 2: ['AB', 'AAB', 'ABC', 'ABB', 'AABB'] };
const PICTURE_EMOJI: Record<string, string> = { A: '🍎', B: '🍌', C: '🍇' };
const SEQ_STEPS: Record<number, number[]> = { 2: [2, 5, 10], 3: [2, 3, 4, 5, 6, 7, 8, 9, 10] };
const SEQ_TERMS = 6;
const SEQ_START_MAX = 100;
const GROW_STEPS = [1, 2, 3, 4];

const CARD = 'bg-white rounded-3xl p-3 border-4 toy-card flex flex-col gap-2 min-w-0';
const TITLE = 'text-xs font-extrabold uppercase tracking-wider text-slate-400';
const SOFT = 'bg-sky-100 text-sky-900 border-2 border-sky-200 text-2xl !px-0';

function stripTile(text: string, role: string): HTMLElement {
  const unknownTile = text === '?';
  const cls = `rounded-2xl border-4 ${unknownTile ? 'border-dashed border-amber-toy bg-amber-50 text-amber-900' : 'border-slate-200 bg-white'} ` +
    'min-h-14 min-w-14 px-2 py-1 flex items-center justify-center text-center font-display font-bold';
  if (text.startsWith('●')) {
    // Growing pattern: big round blocks, 5 per row, easy to count on a small screen.
    const n = [...text].length;
    const grid = h('div', { class: 'grid grid-cols-5 gap-1', attrs: { 'aria-label': `${n} blocks` } },
      ...Array.from({ length: n }, () => h('span', { class: 'block w-5 h-5 rounded-md bg-ocean', role: 'grow-block' })));
    return h('div', { class: cls, role }, grid);
  }
  return h('div', { class: `${cls} text-3xl`, role, text });
}

function stripRow(items: string[], role: string, rowRole?: string): HTMLElement {
  return h('div', { class: 'flex flex-wrap justify-center items-center gap-2', role: rowRole },
    ...items.map(t => stripTile(t, role)));
}

/** A − value + control: the buttons carry the roles `${role}-down` and `${role}-up`. */
function adjuster(label: string, role: string, valueText: () => string, onDown: () => void, onUp: () => void): { el: HTMLElement; paint(): void } {
  const value = h('span', { class: 'font-display text-2xl font-bold text-slate-800 min-w-14 text-center', role: `${role}-value` });
  const down = button('−', onDown, SOFT, `${role}-down`);
  const up = button('+', onUp, SOFT, `${role}-up`);
  down.setAttribute('aria-label', `Less ${label}`);
  up.setAttribute('aria-label', `More ${label}`);
  return {
    el: h('div', { class: 'flex flex-col items-center gap-1 min-w-0' },
      h('span', { class: TITLE, text: label }), h('div', { class: 'flex items-center gap-1' }, down, value, up)),
    paint: () => { value.textContent = valueText(); },
  };
}

function explore(el: HTMLElement, ctx: ToyContext): View {
  const stage = ctx.stage;

  // Odd and even: tap a number to see its pairs, or light every other number.
  let selected: number | null = null;
  let lit: 'even' | 'odd' | null = null;
  const total = NUMBERS_SHOWN[stage] ?? 20;
  const verdictEl = h('div', { class: 'font-display text-xl font-bold text-coral min-h-8', role: 'verdict', text: 'Tap a number!' });
  verdictEl.setAttribute('aria-live', 'polite');
  const pairsEl = h('div', { class: 'flex flex-wrap justify-center gap-2 min-h-8', role: 'pairs' });
  const tiles = Array.from({ length: total }, (_, i) => {
    const n = i + 1;
    const t = h('button', {
      class: 'toy-btn rounded-xl border-4 border-slate-200 bg-white font-display text-lg font-bold text-slate-700 min-h-12 min-w-12 cursor-pointer select-none',
      role: 'num', text: String(n), attrs: { type: 'button', 'data-lit': 'false' },
    });
    t.addEventListener('click', () => pickNumber(n));
    return t;
  });
  const paintTiles = () => {
    tiles.forEach((t, i) => {
      const n = i + 1;
      const on = lit !== null && (lit === 'even') === (n % 2 === 0);
      t.dataset.lit = String(on);
      t.classList.toggle('bg-amber-100', on);
      t.classList.toggle('border-amber-toy', on);
      t.classList.toggle('border-ocean', n === selected && !on);
      t.classList.toggle('border-slate-200', !on && n !== selected);
    });
  };
  const pickNumber = (n: number) => {
    selected = n;
    const odd = n % 2 === 1;
    verdictEl.textContent = odd ? `${n} is odd: one is left over.` : `${n} is even: every one has a partner.`;
    pairsEl.replaceChildren(...Array.from({ length: Math.ceil(n / 2) }, (_, p) => {
      const single = odd && p === Math.ceil(n / 2) - 1;
      return h('span', { class: `inline-flex gap-1 rounded-full px-1 ${single ? 'bg-rose-100' : 'bg-sky-100'}` },
        h('span', { class: 'block w-4 h-4 rounded-full bg-ocean', role: 'pair-dot' }),
        single ? null : h('span', { class: 'block w-4 h-4 rounded-full bg-ocean', role: 'pair-dot' }));
    }));
    ctx.sfx.tick();
    paintTiles();
    if (ctx.autoRead) say(ctx, verdictEl.textContent!);
  };
  const light = (which: 'even' | 'odd') => {
    lit = lit === which ? null : which;
    ctx.sfx.tick();
    paintTiles();
    if (ctx.autoRead && lit) say(ctx, `${lit === 'even' ? 'Even' : 'Odd'} numbers.`);
  };
  const parityCard = h('div', { class: `${CARD} border-sky-100` },
    h('div', { class: TITLE, text: 'Odd and even' }),
    h('div', { class: 'grid grid-cols-5 sm:grid-cols-10 gap-2' }, ...tiles),
    h('div', { class: 'flex gap-2 justify-center' },
      button('Show even', () => light('even'), 'bg-white border-2 border-slate-300 text-slate-700', 'show-even'),
      button('Show odd', () => light('odd'), 'bg-white border-2 border-slate-300 text-slate-700', 'show-odd')),
    verdictEl, pairsEl);

  const cards: (HTMLElement | null)[] = [parityCard];

  // Picture patterns (grades 1-2): pick a unit and see it repeat.
  const units = PICTURE_UNITS[stage];
  if (units) {
    let unit = units[0];
    const stripBox = h('div', { class: 'min-w-0' });
    const unitBtns = units.map(u => button(u, () => { unit = u; paintUnit(); ctx.sfx.tick(); if (ctx.autoRead) say(ctx, 'Look. This part repeats.'); },
      'bg-white border-2 border-slate-300 text-slate-700', 'unit'));
    const paintUnit = () => {
      const cells = [...unit].map(c => PICTURE_EMOJI[c]);
      const shown = Array.from({ length: Math.min(cells.length * 3, 9) }, (_, i) => cells[i % cells.length]);
      stripBox.replaceChildren(stripRow(shown, 'picture-item', 'picture-strip'),
        h('p', { class: 'text-sm font-bold text-slate-600 text-center', text: `This part repeats: ${cells.join(' ')}` }));
      unitBtns.forEach((b, i) => { b.classList.toggle('border-ocean', units[i] === unit); b.classList.toggle('bg-sky-50', units[i] === unit); });
    };
    cards.push(h('div', { class: `${CARD} border-emerald-100` },
      h('div', { class: TITLE, text: 'Picture patterns' }),
      h('div', { class: 'flex flex-wrap gap-2 justify-center' }, ...unitBtns), stripBox));
    paintUnit();
  }

  // Number patterns (grades 2-3): start, jump and direction.
  const steps = SEQ_STEPS[stage];
  if (steps) {
    let start = 0, stepIdx = 0, down = false;
    const termsEl = h('div', { class: 'font-display text-2xl font-bold text-slate-800 text-center break-words', role: 'seq-terms' });
    const ruleEl = h('div', { class: 'font-display text-xl font-bold text-ocean text-center', role: 'seq-rule' });
    ruleEl.setAttribute('aria-live', 'polite');
    const startAdj = adjuster('Start', 'start', () => String(start), () => change(() => { start = Math.max(down ? 5 * steps[stepIdx] : 0, start - 1); }), () => change(() => { start = Math.min(SEQ_START_MAX, start + 1); }));
    const stepAdj = adjuster('Jump', 'step', () => String(steps[stepIdx]), () => change(() => { stepIdx = Math.max(0, stepIdx - 1); }), () => change(() => { stepIdx = Math.min(steps.length - 1, stepIdx + 1); }));
    const dirBtn = stage >= 3 ? button('⬆️ Going up', () => change(() => { down = !down; }), 'bg-white border-2 border-slate-300 text-slate-700', 'direction') : null;
    const paintSeq = () => {
      const step = steps[stepIdx];
      if (down) start = Math.max(start, 5 * step);
      const d = down ? -step : step;
      const terms = Array.from({ length: SEQ_TERMS }, (_, i) => start + i * d);
      termsEl.textContent = terms.join(', ');
      ruleEl.textContent = `Rule: ${down ? 'take away' : 'add'} ${step}`;
      startAdj.paint(); stepAdj.paint();
      if (dirBtn) dirBtn.textContent = down ? '⬇️ Going down' : '⬆️ Going up';
      return terms;
    };
    const change = (fn: () => void) => {
      fn();
      const terms = paintSeq();
      ctx.sfx.tick();
      if (ctx.autoRead) say(ctx, `${terms.join(', ')}. ${ruleEl.textContent}`);
    };
    cards.push(h('div', { class: `${CARD} border-amber-100` },
      h('div', { class: TITLE, text: 'Number patterns' }),
      h('div', { class: 'flex flex-wrap justify-center gap-4' }, startAdj.el, stepAdj.el), dirBtn, termsEl, ruleEl));
    paintSeq();
  }

  // Growing blocks (grade 3): each pattern adds the same number of blocks.
  if (stage >= 3) {
    let idx = 1;
    const stripBox = h('div', { class: 'min-w-0' });
    const adj = adjuster('Blocks added', 'dots-step', () => String(GROW_STEPS[idx]),
      () => { idx = Math.max(0, idx - 1); paintGrow(); ctx.sfx.tick(); }, () => { idx = Math.min(GROW_STEPS.length - 1, idx + 1); paintGrow(); ctx.sfx.tick(); });
    const paintGrow = () => {
      const step = GROW_STEPS[idx];
      const counts = [0, 1, 2, 3].map(i => 2 + i * step);
      stripBox.replaceChildren(stripRow(counts.map(c => '●'.repeat(c)), 'grow-item', 'grow-strip'),
        h('p', { class: 'text-sm font-bold text-slate-600 text-center', text: `${counts.join(', ')} blocks. Each pattern adds ${step}.` }));
      adj.paint();
    };
    cards.push(h('div', { class: `${CARD} border-rose-100` },
      h('div', { class: TITLE, text: 'Growing blocks' }), h('div', { class: 'flex justify-center' }, adj.el), stripBox));
    paintGrow();
  }

  const root = h('div', { class: 'flex flex-col gap-4 w-full min-w-0 max-w-[640px] mx-auto' }, ...cards, LEARN[stage] ? learnCard(LEARN[stage], showMeCard(ctx)) : null);
  el.append(root);
  return { destroy: () => root.remove() };
}

function renderBody(el: HTMLElement, q: PatternQuestion): { root: HTMLElement; box: HTMLElement } {
  const box = h('div', { class: 'w-full min-w-0' });
  const root = h('div', { class: 'flex flex-col items-center gap-4 w-full min-w-0 max-w-[640px] mx-auto' },
    q.strip ? stripRow(q.strip, 'strip-item', 'strip') : null, box);
  el.append(root);
  return { root, box };
}

interface Step { run(): void; say?: string }

/** What the demo builds for each kind of question: pairs for odd/even, tiles that light up in turn, or terms with the jump between them. `fill` shows the answer in the "?" tile. */
function demoSteps(root: HTMLElement, box: HTMLElement, q: PatternQuestion): { steps: Step[]; fill?: () => void } {
  const reveal = (e: HTMLElement) => { e.style.visibility = 'visible'; pop(e); };
  if (q.num !== undefined) {
    const n = q.num;
    const pairs = Array.from({ length: Math.ceil(n / 2) }, (_, p) => {
      const single = n % 2 === 1 && p === Math.ceil(n / 2) - 1;
      const e = h('span', { class: `inline-flex gap-1 rounded-full px-1 ${single ? 'bg-rose-100' : 'bg-sky-100'}`, role: 'demo-pair' },
        h('span', { class: 'block w-4 h-4 rounded-full bg-ocean' }),
        single ? null : h('span', { class: 'block w-4 h-4 rounded-full bg-ocean' }));
      e.style.visibility = 'hidden';
      return e;
    });
    root.insertBefore(h('div', { class: 'flex flex-wrap justify-center gap-2', role: 'demo-pairs' }, ...pairs), box);
    return { steps: pairs.map((e, i) => ({ run: () => reveal(e), say: i === 0 ? 'Make pairs.' : undefined })) };
  }
  if (q.seq) {
    const sign = q.down ? '−' : '+';
    const row = h('div', { class: 'flex flex-wrap justify-center items-center gap-1', role: 'demo-terms' });
    const steps: Step[] = [];
    let holeTile: HTMLElement | null = null;
    q.seq.forEach((t, i) => {
      const isHole = i === q.hole;
      const tile = stripTile(isHole ? '?' : String(t), 'demo-term');
      tile.style.visibility = 'hidden';
      if (isHole) holeTile = tile;
      const badge = i > 0 ? h('span', { class: 'font-display text-sm font-bold text-ocean', role: 'demo-jump', text: `${sign}${q.jump}` }) : null;
      if (badge) { badge.style.visibility = 'hidden'; row.append(badge); }
      row.append(tile);
      steps.push({ run: () => { if (badge) reveal(badge); reveal(tile); }, say: isHole ? 'What comes here?' : String(t) });
    });
    root.insertBefore(row, box);
    return { steps, fill: () => { if (holeTile) { const f = stripTile(q.target, 'demo-term'); holeTile.replaceWith(f); pop(f); } } };
  }
  const tiles = [...root.querySelectorAll<HTMLElement>('[data-role="strip-item"]')];
  if (tiles.length) {
    const last = tiles[tiles.length - 1];
    return {
      steps: tiles.slice(0, -1).map((e, i) => ({ run: () => pop(e), say: i === 0 && q.kind === 'picture' ? 'Find the part that repeats.' : undefined })),
      fill: () => {
        const f = stripTile(q.kind === 'spatial' ? '●'.repeat(Number(q.target)) : q.target, 'strip-item');
        last.replaceWith(f); pop(f);
      },
    };
  }
  return { steps: [] };
}

/** Plays the question being solved: a soft nudge, the picture step by step, then the answer and why. Used by the Challenge reveal and by Explore "Show me". */
async function demonstrate(el: HTMLElement, q: PatternQuestion, ctx: ToyContext): Promise<View> {
  const { root, box } = renderBody(el, q);
  const cards = createChoiceCards(box, { options: q.options.map(o => ({ id: o, label: o })) });
  cards.setLocked(true);
  const note = h('p', { class: 'text-center font-display text-lg font-bold text-emerald-700 w-full max-w-[420px]', role: 'demo-result', text: q.note });
  note.style.visibility = 'hidden';
  root.append(note);
  const view: View = { destroy: () => root.remove() };
  const { steps, fill } = demoSteps(root, box, q);
  const nar = narrator(ctx, () => root.isConnected); // removed (self or any ancestor) mid-way: stop cleanly
  nar.speak(q.tip);
  for (const step of steps) {
    if (!await nar.beat()) return view;
    step.run();
    ctx.sfx.tick();
    if (step.say) nar.speak(step.say);
  }
  if (!await nar.beat()) return view;
  fill?.();
  cards.highlight(q.target, 'correct');
  ctx.sfx.tick();
  nar.speak(`The answer is ${q.target}.`);
  if (!await nar.beat()) return view;
  note.style.visibility = 'visible';
  highlight(note);
  nar.speak(q.note);
  await nar.beat();
  return view;
}

/** Explore "Show me": plays the same steps as the Challenge reveal, on a fresh sample for this grade. */
function showMeCard(ctx: ToyContext): HTMLElement {
  const stageBox = h('div', { class: 'w-full min-w-0 flex flex-col items-center gap-2', role: 'showme-stage' });
  let view: View | null = null;
  let run = 0;
  let turn = 0;
  let samples = samplePatternQuestions(ctx.stage);
  const play = () => {
    ctx.sfx.tick();
    const mine = ++run;
    view?.destroy(); view = null;
    stageBox.replaceChildren();
    if (turn > 0 && turn % samples.length === 0) samples = samplePatternQuestions(ctx.stage);
    const q = samples[turn++ % samples.length];
    stageBox.append(h('p', { class: 'font-display text-lg font-bold text-slate-700 text-center', text: q.prompt }));
    void demonstrate(stageBox, q, ctx).then(v => {
      if (mine !== run) v.destroy(); else view = v;
    });
  };
  return h('div', { class: 'bg-white rounded-3xl p-3 border-4 border-emerald-100 toy-card flex flex-col items-center gap-2 w-full', role: 'showme-card' },
    h('span', { class: TITLE, text: 'Watch how it works' }),
    button('▶️ Show me', play, 'bg-emerald-100 text-emerald-900 border-2 border-emerald-200 text-base', 'showme'),
    stageBox);
}

function renderChallenge(el: HTMLElement, q: PatternQuestion, ctx: ToyContext): ChallengeView<string | null> {
  const { root, box } = renderBody(el, q);
  const cards = createChoiceCards(box, { options: q.options.map(o => ({ id: o, label: o })), onSelect: () => ctx.sfx.tick() });
  return { getAnswer: () => cards.selected(), reset: () => cards.reset(), destroy: () => root.remove() };
}

export const patternsEngine: ToyEngine<PatternQuestion, string | null> = {
  meta: {
    id: 'patterns', subject: 'math', strand: 'number', stages: [1, 2, 3], title: 'Patterns & Sequences', icon: '🔢',
    objective: {
      1: 'Tell odd from even numbers by making pairs, and say what comes next in a repeating picture pattern.',
      2: 'Know odd and even numbers, and extend and describe number patterns that count on or back in 2s, 5s and 10s.',
      3: 'Sort even and odd numbers, use a picture for an unknown number, and find the rule of a pattern that grows or shrinks by the same amount.',
    },
  },
  explore,
  renderChallenge,
  describeAnswer: (_q, answer) => (answer === null ? 'nothing yet' : answer),
  demonstrate,
};
