// Grade 3 Explore in mode main: past on the green side and to on the purple side, then the hour cut
// into four slices. What the child did is kept outside the drawing, so turning the device keeps it.
import type { ToyContext, View } from '../../../core/types';
import { button, h } from '../../../ui/dom';
import { fitted } from '../measureIt/grade1';
import { createStage, type Stage2D } from '../measureIt/stage';
import { PALE_GREEN } from '../mirrorMove/page';
import { guide, scene } from '../patterns/grade1';
import { onPage } from './grade1';
import { clock, dragHands, GOLD, INK, paper, sector, thing, WHITE, word } from './scenes';
import { digitalTime, hourMinute, spokenDigital, spokenTime } from './time';

/** Shows a line under the picture and reads it; `voice` when digits must be said as words. */
type Say = (text: string, voice?: string) => void;
interface Play { st: Stage2D; ctx: ToyContext; say: Say }

const phrase = (t: number) => spokenTime(t).phrase;

/** Drag the long hand through the green "past" half and the purple "to" half. */
function pastTo({ st, ctx, say }: Play) {
  let time = 3 * 60;
  fitted(st, p => {
    const layer = scene(st, p, PALE_GREEN, 420, 244);
    const [cx, cy, r] = p.tall ? [194, 256, 160] : [230, 134, 130];
    const [lx, ly] = p.tall ? [194, 32] : [492, 134];
    const label = word(st, lx, ly + 8, phrase(time), p.tall ? 23 : 21, paper(st, lx, ly, p.tall ? 372 : 212, 56, WHITE, layer));
    const c = clock(st, cx, cy, r, layer);
    st.el('path', { d: sector(0, 180, r * 0.873), fill: '#d9f5d0' }, c.under);
    st.el('path', { d: sector(180, 359.9, r * 0.873), fill: '#e9e2fb' }, c.under);
    const [to, past] = p.tall ? [[34, 98], [354, 98]] : [[64, 40], [400, 40]];
    word(st, to[0], to[1], 'to', 32, layer, '#6b4fc4');
    word(st, past[0], past[1], 'past', 32, layer, '#047857');
    c.set(time);
    dragHands(st, c, ...onPage(layer, cx, cy, r), 5, ctx, v => { time = v; label.textContent = phrase(v); }, v => {
      const m = v % 60;
      say(phrase(v) + (m > 30 ? '. Count the minutes to the next hour.' : m ? '. Count the minutes after the hour.' : '.'));
    });
    guide(st, p);
  });
}

const SLICES = [['quarter past 3', 15], ['half past 3', 30], ['quarter to 4', 45], ["4 o'clock", 60]] as const;

/** The hour cut into four slices: the slices are the buttons. */
function quarters({ st, ctx, say }: Play) {
  let chosen: number | null = null;
  fitted(st, p => {
    const layer = scene(st, p, '#fdeccd', 420, 244);
    const [cx, cy, r] = p.tall ? [194, 178, 116] : [170, 134, 128];
    const [lx, ly] = p.tall ? [194, 30] : [445, 34];
    const [bx, by] = p.tall ? [194, 324] : [445, 96];
    const label = word(st, lx, ly + 8, '', 23, paper(st, lx, ly, p.tall ? 372 : 260, 52, WHITE, layer));
    const c = clock(st, cx, cy, r, layer);
    const slice = st.el('path', { d: '', fill: '#ffd766' }, c.under);
    paper(st, bx, by, 150, 56, INK, layer, 14);
    const digits = word(st, bx, by + 12, '', 34, layer, WHITE);
    const paint = (move: boolean) => {
      const m = chosen === null ? 0 : SLICES[chosen][1], time = 3 * 60 + m;
      const fill = (now: number) => slice.setAttribute('d', sector(0, (now - 180) * 6, r * 0.875));
      digits.textContent = digitalTime(time);
      label.textContent = chosen === null ? 'Tap a slice' : SLICES[chosen][0];
      if (!move) { c.set(time); return fill(time); }
      c.set(3 * 60);
      fill(3 * 60);
      void c.to(time, 1100, fill);
    };
    SLICES.forEach(([name, m], i) => {
      const [x, y, w, ht] = p.tall ? [53 + i * 94, 400, 86, 82] : [391 + (i % 2) * 108, 160 + Math.floor(i / 2) * 74, 100, 68];
      thing(st, x, y, w, ht, name, () => {
        chosen = i;
        ctx.sfx.tick();
        paint(true);
        const { hour12, minute } = hourMinute(3 * 60 + m);
        say(`${name}. ${i + 1} ${i ? 'quarters' : 'quarter'} of an hour.`, `${name}. ${spokenDigital(hour12, minute, false)}.`);
      }, o => {
        paper(st, 0, 0, w, ht, WHITE, o, 14);
        const q = st.paper(st.el('g', {}, o)), k = Math.min(w, ht) * 0.36;
        st.el('circle', { r: k, fill: WHITE, stroke: INK, 'stroke-width': 2 }, q);
        st.el('path', { d: sector(0, m * 6, k), fill: GOLD, stroke: INK, 'stroke-width': 2 }, q);
      }, layer);
    });
    paint(false);
    guide(st, p);
  });
}

const TOPICS: [string, string, (play: Play) => void][] = [
  ['Past and to', 'Drag the long hand. Green is past. Purple is to.', pastTo],
  ['Quarters', 'An hour has four quarters. Tap a slice.', quarters],
];

export function grade3Explore(el: HTMLElement, ctx: ToyContext): View {
  const out = h('p', { class: 'text-center font-display font-bold text-lg', role: 'scene-say' });
  out.setAttribute('aria-live', 'polite');
  const holder = h('div', { class: 'mi-page' });
  let st: Stage2D | undefined;
  const tabs = TOPICS.map(([name], i) => button(name, () => show(i),
    'bg-white border-2 border-slate-300 text-slate-700 text-lg min-h-14 !px-2', 'scene-topic'));
  function show(topic: number) {
    st?.destroy();
    const made = st = createStage();
    holder.replaceChildren(made.root);
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === topic)));
    const [, hello, draw] = TOPICS[topic];
    const say: Say = (text, voice = text) => {
      if (!made.alive()) return;
      out.textContent = text;
      if (ctx.autoRead) void ctx.speech.speak(voice).catch(() => {});
    };
    say(hello);
    draw({ st: made, ctx, say });
  }
  const tabRow = h('div', { class: 'mi-tabs grid gap-2' }, ...tabs);
  tabRow.style.gridTemplateColumns = 'repeat(2, minmax(0, 1fr))';
  const explore = h('div', { class: 'mi-explore flex flex-col gap-2 w-full min-w-0' }, tabRow, holder, out, h('div', { class: 'mi-tools' }));
  const root = h('div', { class: 'mi-root w-full min-w-0 max-w-[640px] mx-auto' }, explore);
  el.append(root);
  show(0);
  return { destroy: () => { st?.destroy(); root.remove(); } };
}
