import type { ToyContext, ToyEngine, View } from '../../../core/types';
import type { shareGroupPack, ShareGroupQuestion } from '../../../packs/math/shareGroup';
import { packOf } from '../../../core/contentPack';
import { h } from '../../../ui/dom';
import { scaled } from '../../../core/demoSpeed';
import { highlight } from '../../../ui/motion';
import { sceneChallenge, sceneExplore } from './scenes';

export type { ShareGroupQuestion };

const DEMO_BEAT_MS = 900; // quick pace via scaled()
const SPEECH_WAIT_MS = 3500; // never hang on a speech engine that does not report the end
const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));
const spokenize = (text: string) => text.replace(/÷/g, ' divided by ').replace(/×/g, ' times ').replace(/\+/g, ' plus ').replace(/=/g, ' equals ');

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

const block = (cls: string) => h('span', { class: `block aspect-square rounded-md ${cls}`, role: 'block' });

/** Plays the correct answer: dealing out, making groups, or showing the fact family. Same steps as the Challenge reveal. */
async function demonstrate(el: HTMLElement, q: ShareGroupQuestion, ctx: ToyContext): Promise<View> {
  const note = h('p', { class: 'text-center font-display text-lg font-bold text-emerald-700 w-full max-w-[420px]', role: 'demo-result' });
  note.style.visibility = 'hidden';
  const reveal = (text: string) => { note.textContent = text; note.style.visibility = 'visible'; highlight(note); };
  const status = h('div', { class: 'font-display text-3xl font-bold text-slate-800 leading-tight min-h-10 text-center', role: 'equation' });
  const stage = h('div', { class: 'bg-white rounded-3xl border-4 border-amber-100 toy-card p-3 sm:p-4 w-full min-w-0' });
  const root = h('div', { class: 'flex flex-col items-center gap-3 w-full min-w-0 max-w-[640px] mx-auto' }, stage, status, note);
  el.append(root);
  const view: View = { destroy: () => root.remove() };
  const nar = narrator(ctx, () => root.isConnected);
  const { total, parts, answer } = q;
  const finish = async () => {
    if (!await nar.beat()) return;
    const how = packOf<typeof shareGroupPack>(ctx).explain(q, answer).how;
    reveal(how);
    nar.speak(how);
    await nar.beat();
  };

  if (q.kind === 'share') {
    const boxes = Array.from({ length: parts }, () => h('div', { class: 'bg-sky-50 border-4 border-sky-200 rounded-2xl p-2 grid grid-cols-5 gap-1 content-start min-w-0', role: 'group-box' }));
    stage.append(h('div', { class: 'grid grid-cols-2 sm:grid-cols-3 gap-2 w-full min-w-0' }, ...boxes));
    nar.speak(`${total} shared into ${parts} groups. Deal one to each group.`);
    for (let r = 1; r <= answer; r++) {
      if (!await nar.beat()) return view;
      for (const b of boxes) b.append(block('bg-ocean'));
      status.textContent = `${r} each`;
      ctx.sfx.tick();
      nar.speak(`${r} each`);
    }
    await finish();
  } else if (q.kind === 'group') {
    const grid = h('div', { class: 'grid grid-cols-2 sm:grid-cols-3 gap-2 w-full min-w-0' });
    stage.append(grid);
    nar.speak(`${total} in groups of ${parts}. Make one group at a time.`);
    for (let g = 1; g <= answer; g++) {
      if (!await nar.beat()) return view;
      grid.append(h('div', { class: 'bg-sky-50 border-4 border-sky-200 rounded-2xl p-2 grid grid-cols-5 gap-1 content-start min-w-0', role: 'group-box' },
        ...Array.from({ length: parts }, () => block('bg-ocean'))));
      status.textContent = g === 1 ? '1 group' : `${g} groups`;
      ctx.sfx.tick();
      nar.speak(g === 1 ? '1 group' : `${g} groups`);
    }
    await finish();
  } else if (q.kind === 'family') {
    const rows = total / parts;
    const array = h('div', { class: 'grid gap-1 w-full max-w-[420px] mx-auto bg-sky-50 border-4 border-sky-200 rounded-2xl p-2' });
    array.style.gridTemplateColumns = `repeat(${parts}, minmax(0, 1fr))`;
    stage.append(array);
    nar.speak(`${rows} rows of ${parts}.`);
    for (let r = 0; r < rows; r++) {
      if (!await nar.beat()) return view;
      array.append(...Array.from({ length: parts }, () => block('bg-ocean')));
      status.textContent = `${r + 1} × ${parts} = ${(r + 1) * parts}`;
      ctx.sfx.tick();
    }
    status.textContent = `${rows} × ${parts} = ${total}`;
    await finish();
  } else {
    const rods = h('div', { class: 'flex flex-wrap items-end gap-2 min-h-16' },
      ...Array.from({ length: Math.floor(total / 10) }, () => h('span', { class: 'block w-4 h-14 rounded-md bg-ocean', role: 'ten-rod' })),
      ...Array.from({ length: total % 10 }, () => h('span', { class: 'block w-4 h-4 rounded-md bg-coral', role: 'one-block' })));
    stage.append(rods);
    status.textContent = `${total} ÷ ${parts} = ?`;
    nar.speak(q.tip);
    await finish();
    status.textContent = `${total} ÷ ${parts} = ${answer}`;
  }
  return view;
}


export const shareGroupEngine: ToyEngine<ShareGroupQuestion, number | null> = {
  meta: {
    id: 'shareGroup', subject: 'math', strand: 'number', stages: [2, 3], title: 'Share & Group', icon: '🍪',
    objective: 'See division as sharing into equal groups and as grouping, link it to multiplication, and divide numbers up to 100 by 2 to 5.',
  },
  explore: sceneExplore, // pop-up scenes, approved mockup phase2-sharegroup-popup.html
  renderChallenge: sceneChallenge,
  describeAnswer: (_q, answer) => (answer === null ? 'nothing yet' : String(answer)),
  demonstrate,
};
