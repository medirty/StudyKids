import type { ChallengeView, Stage, ToyContext, ToyEngine, View } from '../../../core/types';
import type { ChanceQuestion, chanceSpinnerPack } from '../../../packs/math/chanceSpinner';
import { packOf } from '../../../core/contentPack';
import { REGULAR_ROWS, RANDOM_ROWS, SPIN_COLOURS, chanceWord, type SpinColour } from './shared';
import { createChoiceCards } from '../../../ui/kit/choiceCards';
import { button, h } from '../../../ui/dom';
import { learnCard } from '../learnCard';
import { diePicture, dieFace, pictureFor, spinnerPicture, spinsPicture, sequencePicture } from './draw';

export type { ChanceQuestion };

const LEARN: Record<number, string[]> = {
  2: [
    'A spinner lands on one colour each time. Only colours on the wheel can come up.',
    'Spin many times. Count each colour. The biggest count came up the most.',
    'Example: 10 spins. Red 6, blue 4. Red came up the most.',
    'A regular pattern repeats, so you know what is next. A random pattern has no rule.',
  ],
  3: [
    'Will is sure. Will not is impossible. Might could happen, but is not sure.',
    'Example: a red and blue wheel. Green will not happen. Red might happen.',
    'Spin many times. Find the most, the least and how many more.',
    'Altogether: 6 + 4 + 2 = 12 spins.',
  ],
};

const say = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };
const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));

const CARD = 'bg-white rounded-3xl p-3 border-4 toy-card flex flex-col gap-2 min-w-0 items-center';
const TITLE = 'text-xs font-extrabold uppercase tracking-wider text-slate-400';
const CHIP = 'bg-white border-2 border-slate-300 text-slate-700 !px-3 !min-h-10 text-sm';
const CHIP_ON = 'bg-sky-100 border-2 border-sky-400 text-sky-900 !px-3 !min-h-10 text-sm';
const OUT = 'font-display text-base font-bold text-ocean text-center min-h-8';

const joinNames = (names: string[]) => (names.length <= 2 ? names.join(' and ') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`);

interface SpinnerChoice { name: string; sectors: SpinColour[] }
const CHOICES: Record<number, SpinnerChoice[]> = {
  2: [
    { name: 'Red and Blue', sectors: ['Red', 'Blue', 'Red', 'Blue'] },
    { name: 'Green and Yellow', sectors: ['Green', 'Yellow', 'Green', 'Yellow'] },
    { name: 'Blue and Green', sectors: ['Blue', 'Green', 'Blue', 'Green'] },
  ],
  3: [
    { name: 'Four colours', sectors: ['Red', 'Blue', 'Green', 'Yellow'] },
    { name: 'All red', sectors: ['Red', 'Red', 'Red', 'Red'] },
    { name: 'Blue and green', sectors: ['Blue', 'Green', 'Blue', 'Green'] },
  ],
};

/** What Explore says about the spinner itself, in the same words the Challenge uses. */
function describeSpinner(sectors: SpinColour[], stage: Stage): string {
  const present = SPIN_COLOURS.filter(c => sectors.includes(c));
  const absent = SPIN_COLOURS.filter(c => !sectors.includes(c));
  if (stage === 2) {
    return `This spinner has ${joinNames(present)}. It can land on ${present.join(' or ')}.${absent.length ? ` It cannot land on ${joinNames(absent)}.` : ''}`;
  }
  return SPIN_COLOURS.map(c => `It ${chanceWord(sectors, c)} land on ${c}.`).join(' ');
}

/** What Explore says about the spins so far. These are the things the Challenge questions ask. */
function describeSpins(results: SpinColour[], stage: Stage): string {
  if (!results.length) return 'Tap Spin. Then count the colours.';
  const colours = SPIN_COLOURS.filter(c => results.includes(c));
  const n = (c: SpinColour) => results.filter(r => r === c).length;
  const hi = Math.max(...colours.map(n)), lo = Math.min(...colours.map(n));
  const top = colours.filter(c => n(c) === hi), low = colours.filter(c => n(c) === lo);
  const parts = [colours.map(c => `${c} ${n(c)}`).join(', ') + '.'];
  if (hi === lo) parts.push('They are all the same so far.');
  else {
    parts.push(`${joinNames(top)} came up the most.`);
    if (stage === 3) parts.push(`${joinNames(low)} came up the least.`);
    parts.push(`${joinNames(top)} came up ${hi - lo} more than ${joinNames(low)}.`);
  }
  if (stage === 3) parts.push(`${colours.map(n).join(' + ')} = ${results.length} spins altogether.`);
  return parts.join(' ');
}

function explore(el: HTMLElement, ctx: ToyContext): View {
  const speak = (t: string) => { if (ctx.autoRead) say(ctx, t); };
  const outEl = (role: string, text = '') => { const o = h('div', { class: OUT, role, text }); o.setAttribute('aria-live', 'polite'); return o; };
  const cards: HTMLElement[] = [];
  const stage: Stage = ctx.stage === 3 ? 3 : 2;

  // Card 1: spin and count.
  const choices = CHOICES[stage];
  let choiceIx = 0;
  let results: SpinColour[] = [];
  const chips = h('div', { class: 'flex flex-wrap justify-center gap-2' });
  const wheelBox = h('div', { class: 'w-full' });
  const resultsBox = h('div', { class: 'w-full' });
  const spinInfo = outEl('spinner-verdict');
  const out = outEl('spin-verdict');
  let wheel = spinnerPicture(choices[0].sectors);
  const showResults = () => {
    resultsBox.replaceChildren(results.length ? spinsPicture(results) : h('div', { class: 'text-sm font-bold text-slate-400 text-center', text: 'No spins yet.' }));
    out.textContent = describeSpins(results, stage);
  };
  const paintChoice = () => {
    wheel = spinnerPicture(choices[choiceIx].sectors);
    wheelBox.replaceChildren(wheel.el);
    spinInfo.textContent = describeSpinner(choices[choiceIx].sectors, stage);
    chips.replaceChildren(...choices.map((c, i) => button(c.name, () => { choiceIx = i; results = []; paintChoice(); showResults(); speak(spinInfo.textContent ?? ''); ctx.sfx.tick(); }, i === choiceIx ? CHIP_ON : CHIP, `spinner-${i}`)));
  };
  const spin = (times: number) => {
    const sectors = choices[choiceIx].sectors;
    let last = 0;
    for (let k = 0; k < times; k++) {
      last = Math.floor(Math.random() * sectors.length);
      results.push(sectors[last]);
    }
    wheel.spinTo(last);
    showResults();
    speak(out.textContent ?? '');
    ctx.sfx.tick();
  };
  paintChoice();
  showResults();
  cards.push(h('div', { class: `${CARD} border-sky-100` }, h('div', { class: TITLE, text: 'Spin it' }), chips, wheelBox, spinInfo,
    h('div', { class: 'flex flex-wrap justify-center gap-2' },
      button('Spin', () => spin(1), CHIP_ON, 'spin-one'), button('Spin 10 times', () => spin(10), CHIP, 'spin-ten'),
      button('Start again', () => { results = []; showResults(); ctx.sfx.tick(); }, CHIP, 'spin-clear')),
    resultsBox, out));

  if (stage === 2) {
    // Card 2: regular or random?
    const ROWS = [REGULAR_ROWS[0], RANDOM_ROWS[0], REGULAR_ROWS[1], RANDOM_ROWS[1], REGULAR_ROWS[2], RANDOM_ROWS[2]];
    let rowIx = 0;
    const rowBox = h('div', { class: 'w-full' });
    const rOut = outEl('pattern-verdict');
    const paintRow = (msg: string) => { rowBox.replaceChildren(sequencePicture(ROWS[rowIx])); rOut.textContent = msg; };
    const answer = (guess: 'Regular' | 'Random') => {
      const isReg = rowIx % 2 === 0;
      const right = (guess === 'Regular') === isReg;
      rOut.textContent = right
        ? (isReg ? 'Yes! It repeats the same way each time, so it is regular. You can tell what comes next.' : 'Yes! There is no rule that repeats, so it is random. You cannot tell what comes next.')
        : (isReg ? 'Look again. Does a part repeat? Can you tell what comes next?' : 'Look again. Is there a part that repeats? If you cannot tell what comes next, it is random.');
      speak(rOut.textContent); ctx.sfx.tick();
    };
    paintRow('Regular or random? Look for a part that repeats.');
    cards.push(h('div', { class: `${CARD} border-emerald-100` }, h('div', { class: TITLE, text: 'Regular or random?' }), rowBox,
      h('div', { class: 'flex flex-wrap justify-center gap-2' }, button('Regular', () => answer('Regular'), CHIP, 'pattern-regular'), button('Random', () => answer('Random'), CHIP, 'pattern-random')),
      button('Next pattern', () => { rowIx = (rowIx + 1) % ROWS.length; paintRow('Regular or random? Look for a part that repeats.'); ctx.sfx.tick(); }, CHIP, 'pattern-next'), rOut));
  } else {
    // Card 2 (grade 3): roll a die. Will, will not, might.
    const dieBox = h('div', { class: 'w-full' }, diePicture());
    const dOut = outEl('die-verdict', 'Roll the die. What could you roll?');
    const facts = h('div', { class: 'text-sm font-bold text-slate-600 text-center flex flex-col gap-1', role: 'die-facts' },
      h('div', { text: 'You will roll a number from 1 to 6.' }), h('div', { text: 'You will not roll a 7.' }), h('div', { text: 'You might roll a 4.' }), h('div', { text: 'You might roll an even number: 2, 4 or 6.' }));
    cards.push(h('div', { class: `${CARD} border-amber-100` }, h('div', { class: TITLE, text: 'Roll the die' }), dieBox, facts,
      button('Roll', () => {
        const n = 1 + Math.floor(Math.random() * 6);
        dieBox.replaceChildren(h('div', { class: 'text-7xl leading-none text-center py-2', role: 'die-picture', text: dieFace(n) }));
        dOut.textContent = `You rolled ${n}. You might roll any number from 1 to 6, but you will not roll a 7.`;
        speak(dOut.textContent); ctx.sfx.tick();
      }, CHIP_ON, 'die-roll'), dOut));
  }

  const root = h('div', { class: 'flex flex-col gap-4 w-full min-w-0 max-w-[640px] mx-auto' }, ...cards, learnCard(LEARN[stage], showMeCard(ctx)));
  el.append(root);
  return { destroy: () => root.remove() };
}

/** Explore "Show me": plays the Challenge reveal on a fresh sample, then says how to work it out. */
function showMeCard(ctx: ToyContext): HTMLElement {
  const stageBox = h('div', { class: 'w-full min-w-0 flex flex-col items-center gap-2', role: 'showme-stage' });
  let view: View | null = null;
  let run = 0;
  let turn = 0;
  let samples = packOf<typeof chanceSpinnerPack>(ctx).generateQuestions(ctx.stage, 4, Math.random);
  const play = () => {
    ctx.sfx.tick();
    const mine = ++run;
    view?.destroy(); view = null;
    stageBox.replaceChildren();
    if (turn > 0 && turn % samples.length === 0) samples = packOf<typeof chanceSpinnerPack>(ctx).generateQuestions(ctx.stage, 4, Math.random);
    const q = samples[turn++ % samples.length];
    stageBox.append(h('p', { class: 'font-display text-lg font-bold text-slate-700 text-center', text: q.prompt }));
    void chanceSpinnerEngine.demonstrate!(stageBox, q, ctx).then(v => {
      if (mine !== run) { v.destroy(); return; }
      view = v;
      const how = packOf<typeof chanceSpinnerPack>(ctx).explain(q, q.target).how;
      stageBox.append(h('p', { class: 'text-center font-display text-base font-bold text-emerald-700', role: 'demo-result', text: how }));
      if (ctx.autoRead) say(ctx, how);
    });
  };
  return h('div', { class: 'bg-white rounded-3xl p-3 border-4 border-emerald-100 toy-card flex flex-col items-center gap-2 w-full', role: 'showme-card' },
    h('span', { class: TITLE, text: 'Watch how it works' }),
    button('▶️ Show me', play, 'bg-emerald-100 text-emerald-900 border-2 border-emerald-200 text-base', 'showme'),
    stageBox);
}

function renderBody(el: HTMLElement, q: ChanceQuestion): { root: HTMLElement; box: HTMLElement } {
  const box = h('div', { class: 'w-full min-w-0' });
  const pic = h('div', { class: 'w-full flex justify-center', role: 'chance-picture' }, pictureFor(q.view));
  const root = h('div', { class: 'flex flex-col items-center gap-4 w-full min-w-0 max-w-[640px] mx-auto' }, pic, box);
  el.append(root);
  return { root, box };
}

function renderChallenge(el: HTMLElement, q: ChanceQuestion, ctx: ToyContext): ChallengeView<string | null> {
  const { root, box } = renderBody(el, q);
  const cards = createChoiceCards(box, { options: q.options.map(o => ({ id: o, label: o })), onSelect: () => ctx.sfx.tick() });
  return { getAnswer: () => cards.selected(), reset: () => cards.reset(), destroy: () => root.remove() };
}

export const chanceSpinnerEngine: ToyEngine<ChanceQuestion, string | null> = {
  meta: {
    id: 'chanceSpinner', subject: 'math', strand: 'statistics', stages: [2, 3], title: 'Chance Spinner', icon: '🎡',
    objective: 'Spin, count and talk about chance: regular and random patterns, what can happen, and the words will, will not and might.',
  },
  explore,
  renderChallenge,
  describeAnswer: (_q, answer) => (answer === null ? 'nothing yet' : answer),
  async demonstrate(el, q, ctx) {
    const { root, box } = renderBody(el, q);
    const cards = createChoiceCards(box, { options: q.options.map(o => ({ id: o, label: o })) });
    cards.setLocked(true);
    const view: View = { destroy: () => root.remove() };
    await sleep(400);
    if (!root.isConnected) return view;
    cards.highlight(q.target, 'correct');
    ctx.sfx.tick();
    if (ctx.autoRead) say(ctx, `This one: ${q.target}.`);
    await sleep(800);
    return view;
  },
};
