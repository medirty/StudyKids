import type { ToyContext, ToyEngine, View } from '../../../core/types';
import type { bigMultiplyPack, BigMultiplyQuestion } from '../../../packs/math/bigMultiply';
import { packOf } from '../../../core/contentPack';
import { h } from '../../../ui/dom';
import { scaled } from '../../../core/demoSpeed';
import { highlight } from '../../../ui/motion';
import { grade3Explore } from './grade3';
import { grade3Challenge } from './grade3Challenge';

export type { BigMultiplyQuestion };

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


export const bigMultiplyEngine: ToyEngine<BigMultiplyQuestion, number | null> = {
  meta: {
    id: 'bigMultiply', subject: 'math', strand: 'number', stages: [3], title: 'Big Multiply', icon: '🧮',
    objective: 'Multiply numbers up to 100 by 2, 3, 4 or 5 by splitting them into tens and ones.',
  },
  explore: grade3Explore, // pop-up scenes in mode main, approved mockup phase2-bigmultiply-popup.html
  renderChallenge: grade3Challenge,
  describeAnswer: (_q, answer) => (answer === null ? 'nothing yet' : String(answer)),
  demonstrate,
};
