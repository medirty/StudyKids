import type { ToyContext, ToyEngine, View } from '../../../core/types';
import type { timeTripPack, TimeQuestion } from '../../../packs/math/timeTrip';
import { packOf } from '../../../core/contentPack';
import { h } from '../../../ui/dom';
import { grade1Challenge, grade1Explore, grade1Show } from './grade1';
import { GRADE2_TOPICS } from './grade2';
import { grade2Scene } from './grade2Challenge';
import { GRADE3_TOPICS } from './grade3';
import { grade3Scene } from './grade3Challenge';

export type { TimeQuestion };

const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));
const say = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };
const ordinal = (n: number) => `${n}${n % 100 > 10 && n % 100 < 14 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[n % 10] ?? 'th'}`;

const TOPICS = { 2: GRADE2_TOPICS, 3: GRADE3_TOPICS } as const;
const SCENES = { 2: grade2Scene, 3: grade3Scene } as const;

/** Grades 1-3 play in mode main (grade1.ts, grade2.ts, grade3.ts). */
function explore(el: HTMLElement, ctx: ToyContext): View {
  return grade1Explore(el, ctx, ctx.stage === 1 ? undefined : TOPICS[ctx.stage as 2 | 3]);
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
    return grade1Challenge(el, q, ctx, ctx.stage === 1 ? undefined : SCENES[ctx.stage as 2 | 3]);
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
    const { box, view } = grade1Show(el, q, ctx, ctx.stage === 1 ? undefined : SCENES[ctx.stage as 2 | 3]);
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
