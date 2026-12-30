// Grade 2 Explore in mode main: the same two ideas as before, laid out to the shape of the screen.
// What the child did is kept outside the drawing, so turning the device keeps it.
import type { ToyContext, View } from '../../../core/types';
import { button, h } from '../../../ui/dom';
import { fitted } from '../measureIt/grade1';
import { createStage, type Stage2D } from '../measureIt/stage';
import { BLUE_SKY, PALE_GREEN } from '../mirrorMove/page';
import { guide, scene } from '../patterns/grade1';
import { onPage } from './grade1';
import { clock, dragHands, HOUR, INK, LONG, paper, popUp, pt, thing, WHITE, word } from './scenes';
import { hourMinute } from './time';

type Say = (text: string) => void;
interface Play { st: Stage2D; ctx: ToyContext; say: Say }

/** Drag the long hand, a flower opens every five minutes. */
function flowers({ st, ctx, say }: Play) {
  let time = 0, touched = false;
  fitted(st, p => {
    const layer = scene(st, p, PALE_GREEN, 420, 244);
    const [cx, cy, r] = p.tall ? [194, 264, 134] : [180, 134, 96];
    const [lx, ly] = p.tall ? [194, 34] : [455, 130];
    const sign = paper(st, lx, ly, p.tall ? 372 : 270, 56, WHITE, layer);
    const label = word(st, lx, ly + 8, '', 23, sign);
    const petals = st.el('g', {}, layer), k = r / 100;
    let shown = Math.floor((time % 60) / 5);
    const paint = () => {
      const n = Math.floor((time % 60) / 5);
      petals.replaceChildren();
      for (let i = 1; i <= n; i++) {
        const [a, b] = pt(i * 30, 1.22 * r), flower = st.paper(st.el('g', {}, st.g(cx + a, cy + b, petals)));
        const head = st.el('g', { transform: `scale(${k})` }, flower);
        for (let j = 0; j < 5; j++) { const [dx, dy] = pt(j * 72, 11); st.el('circle', { cx: dx, cy: dy, r: 8, fill: i % 2 ? '#ff8a6b' : '#9b85e0' }, head); }
        st.el('circle', { r: 12, fill: WHITE, stroke: INK, 'stroke-width': 1.5 }, head);
        word(st, 0, 5, i * 5, 13, head);
        if (i > shown) popUp(st, flower);
      }
      shown = n;
      label.textContent = n ? `${n} ${n === 1 ? 'five' : 'fives'} = ${n * 5} minutes` : touched ? '0 minutes' : 'Drag the long hand';
    };
    const c = clock(st, cx, cy, r, layer);
    c.set(time);
    paint();
    dragHands(st, c, ...onPage(layer, cx, cy, r), 5, ctx, v => { time = v; touched = true; paint(); }, v => say(`${v % 60} minutes.`));
    guide(st, p);
  });
}

/** The two windows of a digital clock are the buttons. */
function windows({ st, ctx, say }: Play) {
  let time = 3 * 60 + 10;
  fitted(st, p => {
    const layer = scene(st, p, BLUE_SKY, 420, 244);
    const [cx, cy, r] = p.tall ? [194, 204, 136] : [160, 134, 128];
    const [dx, dy] = p.tall ? [194, 405] : [455, 164];
    const sx = p.tall ? 194 : 455, sy = p.tall ? 32 : 48;
    word(st, sx, sy + 8, 'Two clocks, one time', 23, paper(st, sx, sy, p.tall ? 372 : 270, 52, WHITE, layer));
    const c = clock(st, cx, cy, r, layer), ui = st.el('g', {}, layer);
    c.set(time);
    const paint = () => {
      ui.replaceChildren();
      paper(st, dx, dy, 280, 110, INK, ui, 18);
      const { hour12, minute } = hourMinute(time);
      ([['hours', dx - 74, String(hour12), HOUR], ['minutes', dx + 74, String(minute).padStart(2, '0'), LONG]] as const).forEach(([kind, x, text, col]) =>
        thing(st, x, dy, 112, 88, kind, () => {
          time = (time + (kind === 'hours' ? 60 : 5)) % 720;
          ctx.sfx.tick();
          paint();
          void c.to(time, 700);
          st.play(kind === 'hours' ? c.short : c.long, [{ opacity: 1 }, { opacity: 0.25 }, { opacity: 1 }], { duration: 350, iterations: 2 });
          const now = hourMinute(time);
          say(kind === 'hours' ? `${now.hour12}. The first number is the short hand.` : `${now.minute} minutes. The second number is the long hand.`);
        }, o => { paper(st, 0, 0, 108, 84, WHITE, o); word(st, 0, 17, text, 50, o, col); }, ui));
      word(st, dx, dy + 14, ':', 44, ui, WHITE);
    };
    paint();
    guide(st, p);
  });
}

const TOPICS: [string, string, (play: Play) => void][] = [
  ['Fives', 'Drag the long hand round. Count in fives.', flowers],
  ['Digital', 'Tap a number. Watch its hand move.', windows],
];

export function grade2Explore(el: HTMLElement, ctx: ToyContext): View {
  const out = h('p', { class: 'text-center font-display font-bold text-lg', role: 'scene-say' });
  out.setAttribute('aria-live', 'polite');
  const holder = h('div', { class: 'mi-page' });
  let st: Stage2D | undefined;
  const tabs = TOPICS.map(([name], i) => button(name, () => { ctx.sfx.tick(); show(i); },
    'bg-white border-2 border-slate-300 text-slate-700 text-lg min-h-14 !px-2', 'scene-topic'));
  function show(topic: number) {
    st?.destroy();
    const made = st = createStage();
    holder.replaceChildren(made.root);
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === topic)));
    const [, hello, draw] = TOPICS[topic];
    out.textContent = hello;
    if (ctx.autoRead) void ctx.speech.speak(hello).catch(() => {});
    draw({ st: made, ctx, say: text => {
      if (!made.alive()) return;
      out.textContent = text;
      if (ctx.autoRead) void ctx.speech.speak(text).catch(() => {});
    } });
  }
  const tabRow = h('div', { class: 'mi-tabs grid gap-2' }, ...tabs);
  tabRow.style.gridTemplateColumns = 'repeat(2, minmax(0, 1fr))';
  const explore = h('div', { class: 'mi-explore flex flex-col gap-2 w-full min-w-0' }, tabRow, holder, out, h('div', { class: 'mi-tools' }));
  const root = h('div', { class: 'mi-root w-full min-w-0 max-w-[640px] mx-auto' }, explore);
  el.append(root);
  show(0);
  return { destroy: () => { st?.destroy(); root.remove(); } };
}
