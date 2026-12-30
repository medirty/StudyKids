// Grade 2 Explore in mode main: the same two ideas as before, laid out to the shape of the screen.
// Every drawing is made again from what the child did, so turning the device keeps it.
import type { ToyContext, View } from '../../../core/types';
import { button, h } from '../../../ui/dom';
import { L } from '../measureIt/art';
import { fitted, type Page } from '../measureIt/grade1';
import { tap } from '../measureIt/rest';
import { createStage, type Stage2D } from '../measureIt/stage';
import { BLUE_SKY, PALE_GREEN, type Hoho } from '../mirrorMove/page';
import { COLOUR_HEX, SPIN_COLOURS, type SpinColour } from './shared';
import { INK, ball, hop, knob, shake, wheel, word } from './scenes';

/**
 * The meadow reaches the edges of the screen; one layer of 388x420 (upright) or 520x270 (wide)
 * sits on it as large as it fits. The bottom (upright) or the left side (wide) is kept for Hoho.
 */
export function field(st: Stage2D, p: Page, sky: string) {
  const { W, H, tall } = p;
  const ground = H - (tall ? 90 : 60);
  const hills = (y: number, up: number) => `M-400 ${y} ` + Array.from({ length: Math.ceil((W + 800) / 200) }, () => `q100 ${-up} 200 0`).join(' ') + ` V${H + 900} H-400Z`;
  st.el('rect', { ...p.all, fill: sky });
  st.piece(`<path d="${hills(ground - 24, 64)}" fill="#b5e39a" ${L}/>`, 80);
  st.piece(`<path d="${hills(ground + 6, 18)}" fill="#86c763" ${L}/>`, 0);
  st.el('rect', { ...p.all, fill: '#fffaf0', opacity: 0.45 });
  const [lw, lh] = tall ? [388, 420] : [520, 270];
  const left = tall ? 6 : 84, right = tall ? 6 : 8, bottom = H - (tall ? 72 : 6);
  const s = Math.min((W - left - right) / lw, (bottom - 8) / lh);
  return st.el('g', { transform: `translate(${Math.max(left, (W - lw * s) / 2)} ${8 + (bottom - 8 - lh * s) * 0.4}) scale(${s})` });
}
export const guide = (st: Stage2D, p: Page) => st.hohoAt(p.tall ? 50 : 44, p.H - 8, 0.62);

/** A sheet of paper inside the layer. */
export function sheet(st: Stage2D, parent: Element, x: number, y: number, w: number, ht: number) {
  st.el('rect', { x, y, width: w, height: ht, rx: 12, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, st.paper(st.el('g', {}, parent)));
}

type Say = (text: string) => void;
interface Play { st: Stage2D; p: Page; say: Say; ctx: ToyContext; pip: () => Hoho }
interface Topic<S> { name: string; hello: string; start: () => S; draw: (play: Play, s: S) => void }

const paint: Topic<{ parts: SpinColour[]; turn: number; busy: boolean }> = {
  name: 'Paint the wheel', hello: 'Tap a part to paint it. Tap the green button to spin.',
  start: () => ({ parts: ['Red', 'Blue', 'Red', 'Blue'], turn: 0, busy: false }),
  draw({ st, p, say, ctx, pip }, s) {
    const layer = field(st, p, BLUE_SKY);
    const w = p.tall ? wheel(st, 194, 138, 120, s.parts, layer, s.turn) : wheel(st, 170, 122, 104, s.parts, layer, s.turn);
    const list = st.el('g', {}, layer);
    const show = () => {
      list.replaceChildren();
      if (p.tall) sheet(st, list, 8, 318, 372, 96);
      else sheet(st, list, 396, 14, 116, 242);
      word(st, p.tall ? 194 : 454, p.tall ? 342 : 44, 'can land', 18, list);
      SPIN_COLOURS.forEach((c, i) => {
        const on = s.parts.includes(c), x = p.tall ? 52 + i * 92 : 432, y = p.tall ? 378 : 84 + i * 46;
        const b = ball(st, x, y, c, 17, list);
        if (!on) b.style.opacity = '.2';
        word(st, x + 38, y + 8, on ? '✔' : '✖', 22, list, on ? '#047857' : '#94a3b8');
      });
    };
    w.els.forEach((e, i) => tap(e.p, `Paint part ${i + 1}`, () => {
      if (s.busy) return;
      s.parts[i] = SPIN_COLOURS[(SPIN_COLOURS.indexOf(s.parts[i]) + 1) % 4];
      w.paint(i, s.parts[i]);
      ctx.sfx.tick();
      show();
      const on = SPIN_COLOURS.filter(c => s.parts.includes(c)), off = SPIN_COLOURS.filter(c => !s.parts.includes(c));
      say(`It can land on ${on.join(' or ')}.${off.length ? ` It cannot land on ${off.join(' or ')}.` : ''}`);
    }));
    knob(st, p.tall ? 326 : 318, p.tall ? 268 : 212, async () => {
      if (s.busy) return;
      s.busy = true;
      ctx.sfx.tick();
      void w.spin();
      s.turn = w.turn();
      const c = w.landed();
      await st.wait(1500);
      s.busy = false;
      if (!st.alive()) return;
      pip().jump();
      say(`${c}! ${c} is on the wheel, so it can happen.`);
    }, layer);
    show();
  },
};

const machine: Topic<{ kind: string; row: SpinColour[]; busy: boolean }> = {
  name: 'Drum or bag', hello: 'Tap the drum, then the bag. Watch the balls.',
  start: () => ({ kind: '', row: [], busy: false }),
  draw({ st, p, say, ctx }, s) {
    const layer = field(st, p, PALE_GREEN);
    const ballX = (i: number) => p.tall ? 33 + i * 46 : 71 + i * 54;
    const ballY = p.tall ? 90 : 46;
    if (p.tall) sheet(st, layer, 6, 52, 376, 76);
    else sheet(st, layer, 40, 10, 440, 72);
    const drumAt = p.tall ? [100, 272] : [150, 172], bagAt = p.tall ? [288, 272] : [370, 172];
    const k = p.tall ? 1.55 : 1.3;
    const area = st.el('g', {}, layer);
    const draw = (from?: number[]) => {
      area.replaceChildren();
      s.row.forEach((c, i) => {
        const o = ball(st, ballX(i), ballY, c, p.tall ? 20 : 22, area);
        o.dataset.role = 'row-ball';
        if (from && i === s.row.length - 1) {
          st.place(o, from[0], from[1]);
          void st.go(o, ballX(i), ballY, { ms: 600, ease: 'cubic-bezier(.4,-.4,.6,1)' });
        }
      });
      if (s.kind === 'bag' && s.row.length < 8) word(st, ballX(s.row.length), ballY + 10, '?', 30, area);
    };
    const add = async (kind: 'drum' | 'bag', at: number[]) => {
      if (s.busy) return;
      s.busy = true;
      if (s.kind !== kind) { s.kind = kind; s.row = []; }
      if (s.row.length >= 8) s.row = [];
      s.row.push(kind === 'drum' ? (s.row.length % 2 ? 'Blue' : 'Red') : (Math.random() < 0.5 ? 'Blue' : 'Red'));
      draw([at[0], at[1] - 40]);
      ctx.sfx.tick();
      await st.wait(600);
      s.busy = false;
      if (st.alive() && s.row.length >= 4) say(kind === 'drum' ? 'It repeats, so it is regular. You know what comes next.' : 'No rule repeats. It is random: you cannot know what comes next.');
    };
    /** A big drawing with a see-through area over it; the inner group is the one that moves. */
    const thing = (at: number[], label: string, cls: string, paintIt: (b: Element) => void, onTap: (b: Element) => void) => {
      const o = st.g(at[0], at[1], layer);
      const inner = st.el('g', {}, st.el('g', { transform: `scale(${k})` }, o));
      const b = st.paper(st.el('g', cls ? { class: cls } : {}, inner));
      paintIt(b);
      st.el('rect', { x: -56 * k, y: -60 * k, width: 112 * k, height: 116 * k, fill: 'transparent' }, o);
      tap(o, label, () => onTap(inner));
    };
    thing(drumAt, 'Pattern drum', '', b => {
      st.el('path', { d: 'M-46 -34 V30 Q0 52 46 30 V-34Z', fill: '#6D5BD0', stroke: INK, 'stroke-width': 2.5 }, b);
      st.el('ellipse', { cy: -34, rx: 46, ry: 15, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, b);
      (['Red', 'Blue', 'Red', 'Blue'] as const).forEach((c, i) => st.el('circle', { cx: -30 + i * 20, cy: 8, r: 9, fill: COLOUR_HEX[c], stroke: '#fffdf7', 'stroke-width': 2 }, b));
    }, b => { hop(st, b); void add('drum', drumAt); });
    thing(bagAt, 'Lucky bag', 'mi-bob', b => {
      st.el('path', { d: 'M-22 -34 Q-60 20 -38 38 Q0 52 38 38 Q60 20 22 -34Z', fill: '#f6a24e', stroke: INK, 'stroke-width': 2.5 }, b);
      st.el('path', { d: 'M-24 -48 L-18 -32 H18 L24 -48 L8 -40 L0 -52 L-8 -40Z', fill: '#f6a24e', stroke: INK, 'stroke-width': 2.5 }, b);
      word(st, 0, 22, '?', 40, b, '#fffdf7');
    }, b => { shake(st, b); void add('bag', bagAt); });
    word(st, drumAt[0], p.tall ? 390 : 262, 'Drum', 24, layer);
    word(st, bagAt[0], p.tall ? 390 : 262, 'Lucky bag', 24, layer);
    draw();
  },
};

const TOPICS = [paint, machine] as unknown as Topic<object>[];

export function grade2Explore(el: HTMLElement, ctx: ToyContext): View {
  const out = h('p', { class: 'text-center font-display font-bold text-lg', role: 'scene-say' });
  out.setAttribute('aria-live', 'polite');
  const holder = h('div', { class: 'mi-page' });
  let topic = 0;
  let st: Stage2D | undefined;
  const tabs = TOPICS.map((t, i) => button(t.name, () => { topic = i; ctx.sfx.tick(); show(); },
    'bg-white border-2 border-slate-300 text-slate-700 text-lg min-h-14 !px-2', 'scene-topic'));
  function show() {
    st?.destroy();
    const page = st = createStage();
    holder.replaceChildren(page.root);
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === topic)));
    const t = TOPICS[topic], state = t.start();
    const say: Say = text => {
      if (!page.alive()) return;
      out.textContent = text;
      if (ctx.autoRead) void ctx.speech.speak(text).catch(() => {});
    };
    out.textContent = t.hello;
    if (ctx.autoRead) void ctx.speech.speak(t.hello).catch(() => {});
    let pip: Hoho;
    fitted(page, p => { t.draw({ st: page, p, say, ctx, pip: () => pip }, state); pip = guide(page, p); });
  }
  const tabRow = h('div', { class: 'mi-tabs grid gap-2' }, ...tabs);
  tabRow.style.gridTemplateColumns = 'repeat(2, minmax(0, 1fr))';
  const explore = h('div', { class: 'mi-explore flex flex-col gap-2 w-full min-w-0' }, tabRow, holder, out, h('div', { class: 'mi-tools' }));
  const root = h('div', { class: 'mi-root w-full min-w-0 max-w-[640px] mx-auto' }, explore);
  el.append(root);
  show();
  return { destroy: () => { st?.destroy(); root.remove(); } };
}
