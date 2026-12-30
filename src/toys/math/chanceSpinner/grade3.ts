// Grade 3 Explore in mode main: will or might, roll a die, spin and count. Laid out to the shape of
// the screen; every drawing is made again from what the child did, so turning the device keeps it.
import type { ToyContext, View } from '../../../core/types';
import { button, h } from '../../../ui/dom';
import { fitted, type Page } from '../measureIt/grade1';
import { createStage, type Stage2D } from '../measureIt/stage';
import { BLUE_SKY, PALE_GREEN } from '../mirrorMove/page';
import { field, guide, sheet } from './grade2';
import { INK, LADDER, ball, die, fly, jar, knob, ladder, rnd, roundTap, wheel, word } from './scenes';
import { chanceWord, type SpinColour } from './shared';

type Say = (text: string) => void;
interface Play { st: Stage2D; say: Say; ctx: ToyContext; tools: HTMLElement }
/** Sets up one topic and returns how to draw it on a page; what the child did lives in between. */
type Topic = [string, (play: Play) => { hello: string; draw: (p: Page) => void }];

const ladderTopic: Topic = ['Will or might', ({ st, say, ctx, tools }) => {
  let k = 2, turn = 0, busy = false;
  const parts = () => [0, 1, 2, 3].map((i): SpinColour => (i < k ? 'Red' : 'Yellow'));
  let slide = () => {};
  const input = h('input', { class: 'w-full h-14 accent-emerald-700', attrs: { type: 'range', min: '0', max: '4', value: '2', 'aria-label': 'How many red parts' } }) as HTMLInputElement;
  input.addEventListener('input', () => {
    k = Number(input.value);
    slide();
    ctx.sfx.tick();
    const v = chanceWord(parts(), 'Red');
    say(v === 'will' ? 'All red. It will land on red. It is sure.' : v === 'will not' ? 'No red at all. It will not land on red.' : `${k} of 4 parts are red. It might land on red.`);
  });
  tools.append(input);
  return {
    hello: 'Slide to paint the wheel red. Watch the red ball climb.',
    draw(p) {
      const layer = field(st, p, BLUE_SKY);
      const w = p.tall ? wheel(st, 98, 150, 86, parts(), layer, turn) : wheel(st, 135, 118, 96, parts(), layer, turn);
      const rungs = st.el('g', { transform: p.tall ? 'translate(310 0) scale(1.45)' : 'translate(385 -24) scale(1.1)' }, layer);
      ladder(st, rungs);
      const flag = ball(st, -68, LADDER[chanceWord(parts(), 'Red')], 'Red', 15, rungs);
      slide = () => {
        parts().forEach((c, i) => w.paint(i, c));
        void st.go(flag, -68, LADDER[chanceWord(parts(), 'Red')]);
      };
      knob(st, p.tall ? 98 : 262, p.tall ? 336 : 216, async () => {
        if (busy) return;
        busy = true;
        input.disabled = true;
        ctx.sfx.tick();
        void w.spin();
        turn = w.turn();
        const c = w.landed();
        await st.wait(1500);
        input.disabled = false;
        busy = false;
        if (st.alive()) say(`It landed on ${c}.`);
      }, layer);
    },
  };
}];

const dieTopic: Topic = ['Roll the die', ({ st, say, ctx }) => {
  const seen = new Set<number>();
  let shown = 3, last: number | undefined, busy = false;
  let face: (v: number) => void = () => {}, mark = () => {};
  return {
    hello: 'Tap the die to roll it. Which numbers can come up?',
    draw(p) {
      const layer = field(st, p, PALE_GREEN);
      const mid = p.tall ? 194 : 260, k = p.tall ? 2.1 : 1.6;
      const d = die(st, mid, p.tall ? 140 : 90, shown, k, layer);
      face = d.face;
      const marks = st.el('g', {}, layer);
      mark = () => {
        marks.replaceChildren();
        const step = p.tall ? 53 : 66, w = p.tall ? 46 : 54, y = p.tall ? 340 : 216;
        for (let v = 1; v <= 7; v++) {
          const x = mid + (v - 4) * step;
          st.el('rect', { x: x - w / 2, y: y - 34, width: w, height: 68, rx: 11, fill: v === 7 ? '#e2e8f0' : v === last ? '#ffd766' : seen.has(v) ? '#d9f0c8' : '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, marks);
          word(st, x, y + 11, v, 30, marks, v === 7 ? '#94a3b8' : INK);
        }
      };
      mark();
      roundTap(st, d.o, 44 * k, 'Roll the die', async () => {
        if (busy) return;
        busy = true;
        st.play(d.body, [{ rotate: '0deg', translate: '0 0' }, { rotate: '360deg', translate: '0 -34px' }, { rotate: '720deg', translate: '0 0' }], { duration: 800 });
        for (let n = 0; n < 7; n++) {
          shown = 1 + rnd(6);
          face(shown);
          ctx.sfx.tick();
          await st.wait(110);
          if (!st.alive()) return;
        }
        seen.add(shown);
        last = shown;
        mark();
        busy = false;
        say(`${shown}! You might roll ${shown}. You will not roll 7: no face has 7.`);
      });
    },
  };
}];

const jarsTopic: Topic = ['Spin and count', ({ st, say, ctx }) => {
  const cols: SpinColour[] = ['Red', 'Blue', 'Green'], n = [0, 0, 0];
  let turn = 0, busy = false, count = () => {};
  let drop: (i: number) => Promise<void> = async () => {};
  return {
    hello: 'Spin again and again. Watch the jars fill up.',
    draw(p) {
      const layer = field(st, p, BLUE_SKY);
      const [cx, cy] = p.tall ? [116, 112] : [105, 112];
      const w = wheel(st, cx, cy, 90, ['Red', 'Blue', 'Red', 'Green'], layer, turn);
      const jarX = (i: number) => (p.tall ? 72 + i * 122 : 262 + i * 96);
      const jarY = p.tall ? 384 : 238, k = p.tall ? 1.3 : 1.15;
      const area = st.el('g', {}, layer);
      count = () => {
        area.replaceChildren();
        cols.forEach((c, i) => st.place(jar(st, c, n[i], area), jarX(i), jarY, 0, k));
        const t = n[0] + n[1] + n[2], x = p.tall ? 222 : 326;
        sheet(st, area, x, 14, 162, 76);
        word(st, x + 81, 42, 'spins', 17, area);
        word(st, x + 81, 76, t ? `${n.join(' + ')} = ${t}` : '0', 24, area);
      };
      drop = i => fly(st, cols[i], [cx, cy - 45], [jarX(i), jarY - 66 * k]);
      knob(st, p.tall ? 304 : 248, p.tall ? 176 : 92, async () => {
        if (busy) return;
        if (n.some(v => v >= 15)) { n.fill(0); count(); }
        busy = true;
        ctx.sfx.tick();
        void w.spin();
        turn = w.turn();
        const c = w.landed(), i = cols.indexOf(c);
        await st.wait(1500);
        if (!st.alive()) return;
        void drop(i);
        await st.wait(600);
        if (!st.alive()) return;
        n[i]++;
        count();
        busy = false;
        say(`${c}! ${cols.map((x, j) => `${x} ${n[j]}`).join(', ')}.`);
      }, layer);
      count();
    },
  };
}];

const TOPICS = [ladderTopic, dieTopic, jarsTopic];

export function grade3Explore(el: HTMLElement, ctx: ToyContext): View {
  const out = h('p', { class: 'text-center font-display font-bold text-lg', role: 'scene-say' });
  out.setAttribute('aria-live', 'polite');
  const holder = h('div', { class: 'mi-page' }), tools = h('div', { class: 'mi-tools' });
  let st: Stage2D | undefined;
  const tabs = TOPICS.map(([name], i) => button(name, () => { ctx.sfx.tick(); show(i); },
    'bg-white border-2 border-slate-300 text-slate-700 text-lg min-h-14 !px-2', 'scene-topic'));
  function show(topic: number) {
    st?.destroy();
    const page = st = createStage();
    holder.replaceChildren(page.root);
    tools.replaceChildren();
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === topic)));
    const say: Say = text => {
      if (!page.alive()) return;
      out.textContent = text;
      if (ctx.autoRead) void ctx.speech.speak(text).catch(() => {});
    };
    const { hello, draw } = TOPICS[topic][1]({ st: page, say, ctx, tools });
    say(hello);
    fitted(page, p => { draw(p); guide(page, p); });
  }
  const explore = h('div', { class: 'mi-explore flex flex-col gap-2 w-full min-w-0' }, h('div', { class: 'mi-tabs grid grid-cols-3 gap-2' }, ...tabs), holder, out, tools);
  const root = h('div', { class: 'mi-root w-full min-w-0 max-w-[640px] mx-auto' }, explore);
  el.append(root);
  show(0);
  return { destroy: () => { st?.destroy(); root.remove(); } };
}
