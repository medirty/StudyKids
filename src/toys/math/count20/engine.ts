import type { ToyContext, ToyEngine, View } from '../../../core/types';
import type { Count20Question } from '../../../packs/math/count20';
import { numberWords } from './shared';
import { scaled } from '../../../core/demoSpeed';
import { h } from '../../../ui/dom';
import { highlight, pop } from '../../../ui/motion';
import { buildGame, estimateUnit, gameChallenge, sceneExplore } from './scenes';

export type { Count20Question };

const DEMO_STEP_MS = 550; // quick pace via scaled()
const SPEECH_WAIT_MS = 2500; // never hang on a speech engine that does not report the end

const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));
const plural = (n: number) => `${n} apple${n === 1 ? '' : 's'}`;
const say = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };

/** What to say after a flash of n dots. Scattered dots (grade 2): two groups. Ten-frame (grade 1): a row of 5. */
function lookTip(n: number, scattered: boolean): string {
  const a = Math.ceil(n / 2);
  return scattered
    ? n <= 3 ? `There were ${n}. A small group: you can see it in one look.` : `There were ${n}. Spot two groups, like ${a} and ${n - a}, and add them.`
    : n > 5 ? `There were ${n}. A row of 5 and ${n - 5} more.` : `There were ${n}. Spot the group in one look.`;
}

function explore(el: HTMLElement, ctx: ToyContext): View {
  const scene = sceneExplore(ctx, t => { if (ctx.autoRead) say(ctx, t); });
  const root = h('div', { class: 'mi-root flex flex-col gap-4 w-full min-w-0 max-w-[640px] mx-auto' }, scene.el);
  el.append(root);
  return { destroy: () => { scene.destroy(); root.remove(); } };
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
  renderChallenge: gameChallenge,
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

/** Wrong answer: show the right answer happening in the scene, with words. Counting questions add one piece at a time while the number is said. */
async function demonstrate(el: HTMLElement, q: Count20Question, ctx: ToyContext): Promise<View> {
  const page = buildGame(el, q, ctx, true);
  // Pictures in the scene are buttons, so the whole page stops listening.
  page.st.root.style.pointerEvents = 'none';
  const note = h('p', { class: 'text-center font-display text-lg font-bold text-emerald-700 w-full min-h-7', role: 'demo-result' });
  page.root.append(note);
  const view: View = { destroy: page.destroy };
  const nar = narrator(ctx, () => note.isConnected); // removed (self or any ancestor) mid-way: stop cleanly

  if (q.kind !== 'make') {
    page.game.choose(q.kind === 'estimate' ? q.answer : q.target);
    const unit = q.kind === 'estimate' ? estimateUnit(q, ctx.stage) : 0;
    note.textContent = q.kind === 'flash' ? lookTip(q.target, ctx.stage !== 1)
      : q.kind === 'estimate' ? (unit ? `Count the bands: ${q.answer / unit} of ${unit}. So about ${q.answer}.` : `Count a small group, then see how many groups fit. About ${q.answer}.`)
      : hundreds(q.target);
    if (!await nar.beat()) return view;
    nar.speak(q.kind === 'build' ? `${q.target}. ${hundreds(q.target).split(' = ')[0].replace(/\+/g, 'and')}` : note.textContent);
    ctx.sfx.tick();
    pop(note);
    await nar.beat();
    return view;
  }

  if (q.target === 0) {
    note.textContent = 'Zero means none at all.';
    nar.speak('Zero. None at all.');
    await nar.beat();
    return view;
  }
  const steps = page.game.steps?.(q.target) ?? [];
  const tens = q.target > 20 ? Math.floor(q.target / 10) : 0; // whole wagons first, counting in tens
  if (tens) { note.textContent = 'Count in tens: one full wagon is 10.'; nar.speak(note.textContent); }
  for (let i = 0; i < steps.length; i++) {
    if (tens && i === tens) { note.textContent = `Now ${q.target % 10} more, one at a time.`; nar.speak(note.textContent); }
    if (!await nar.beat()) return view;
    nar.speak(String(steps[i]()));
  }
  note.textContent = `${numberWords(q.target)}: ${q.target} apples.`;
  highlight(note);
  nar.speak(`${q.target} apples.`); // the shown line starts with the same number in words
  await nar.beat();
  return view;
}
