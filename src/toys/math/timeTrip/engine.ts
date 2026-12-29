import type { ToyContext, ToyEngine, View } from '../../../core/types';
import type { timeTripPack, TimeQuestion } from '../../../packs/math/timeTrip';
import { packOf } from '../../../core/contentPack';
import { h } from '../../../ui/dom';
import { grade1Challenge, grade1Explore, grade1Show } from './grade1';
import { GRADE2_TOPICS } from './grade2';
import { grade2Scene } from './grade2Challenge';
import { gameChallenge, gameShow, sceneExplore } from './scenes';

export type { TimeQuestion };

const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));
const say = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };
const ordinal = (n: number) => `${n}${n % 100 > 10 && n % 100 < 14 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[n % 10] ?? 'th'}`;

/** Grades 1-2 play in mode main (grade1.ts, grade2.ts), grade 3 on pop-up pages (scenes.ts). */
function explore(el: HTMLElement, ctx: ToyContext): View {
  if (ctx.stage === 1) return grade1Explore(el, ctx);
  if (ctx.stage === 2) return grade1Explore(el, ctx, GRADE2_TOPICS);
  const scene = sceneExplore(ctx, t => { if (ctx.autoRead) say(ctx, t); });
  const root = h('div', { class: 'flex flex-col gap-4 w-full min-w-0 max-w-[640px] mx-auto' }, scene.el);
  el.append(root);
  return { destroy: () => { scene.destroy(); root.remove(); } };
}

const form = (q: TimeQuestion) => q.form ?? 'cards';
const cellTime = (q: TimeQuestion, key: string) => { const [r, c] = key.split(',').map(Number); return q.table![r][c]; };

export const timeTripEngine: ToyEngine<TimeQuestion, string | null> = {
  meta: {
    id: 'timeTrip', subject: 'math', strand: 'geometry', stages: [1, 2, 3], title: 'Time Trip', icon: '📅',
    objective: {
      1: 'Use the language of time (before, after, quicker, longer) and say the days of the week and the months in order.',
      2: 'Put units of time in order, know how many make the next unit, and read a calendar.',
      3: 'Choose the best unit of time, tell a time from a length of time, find an end time, and read a timetable.',
    },
  },
  explore,
  renderChallenge: (el, q, ctx) => {
    if (ctx.stage === 1) return grade1Challenge(el, q, ctx);
    if (ctx.stage === 2) return grade1Challenge(el, q, ctx, grade2Scene);
    return gameChallenge(el, q, ctx);
  },
  describeAnswer: (q, answer) => {
    if (answer === null) return 'nothing yet';
    switch (form(q)) {
      case 'cell': return cellTime(q, answer);
      case 'order': return answer.split('|').join(', ');
      case 'sort': return 'cards sorted';
      default: return answer;
    }
  },
  async demonstrate(el, q, ctx) {
    const f = form(q);
    const { box, view } = ctx.stage === 3 ? gameShow(el, q, ctx) : grade1Show(el, q, ctx, ctx.stage === 2 ? grade2Scene : undefined);
    const line = f === 'order' ? q.target.split('|').join('  ➡️  ')
      : f === 'date' ? `The ${ordinal(Number(q.target))}`
      : f === 'cell' ? cellTime(q, q.target)
      : f === 'dial' ? `End time: ${q.target}` : '';
    if (line) box.append(h('p', { class: 'font-display text-xl font-bold text-center text-emerald-700', role: 'demo-answer', text: line }));
    await sleep(400);
    if (!box.isConnected) return view; // removed mid-way: stay silent
    ctx.sfx.tick();
    if (ctx.autoRead) say(ctx, f === 'cards' ? `This one: ${q.target}.` : q.note);
    await sleep(800);
    return view;
  },
};
