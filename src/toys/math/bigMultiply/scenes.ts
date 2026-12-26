// Big Multiply as pop-up book scenes: the crayon workshop (approved mockup phase2-bigmultiply-popup.html).
// Explore makes up its own examples. Challenge draws the question from the content pack.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { BigMultiplyQuestion } from '../../../packs/math/bigMultiply';
import { button, h } from '../../../ui/dom';
import { createStage, type Stage2D } from '../measureIt/stage';
import { cut, word } from '../count20/scenes';
import { challenge, deco, fly, page, paper, thing } from '../shareGroup/scenes';

const INK = '#3a2a24';
const PLAIN = 'bg-white border-2 border-slate-300 text-slate-700 text-lg min-h-14 !px-2';
const HUE = ['#e8413a', '#ff8a3c', '#ffcf3f', '#62c24c', '#4fb3ea', '#7a6ad8'];
type Say = (text: string) => void;
type Answer = ChallengeView<number | null>;

const spoken = (t: string) => t.replace(/×/g, ' times ').replace(/\+/g, ' plus ').replace(/=/g, ' equals ');
const range = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
const shuffle = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);
const split = (n: number) => [n - (n % 10), n % 10] as const;

// ---------- paper pieces ----------
function crayon(st: Stage2D, x: number, y: number, fill: string, parent: Element, ht = 32) {
  const o = deco(st, x, y, 'one', parent);
  st.el('path', { d: `M${-4} ${ht / 2} V${-ht / 2 + 8} L0 ${-ht / 2} L4 ${-ht / 2 + 8} V${ht / 2}Z`, fill, stroke: INK, 'stroke-width': 1.2, 'stroke-linejoin': 'round' }, o);
  st.el('rect', { x: -4, y: -1, width: 8, height: 8, fill: '#fffdf7', stroke: INK, 'stroke-width': 1 }, o);
  return o;
}
/** A wrapped bundle of ten: the tips poke out of the band. */
function bundle(st: Stage2D, x: number, y: number, parent: Element) {
  const o = deco(st, x, y, 'ten', parent), c = cut(st, o);
  for (let i = 0; i < 10; i++) {
    const px = -13.5 + (i % 5) * 6 + (i > 4 ? 3 : 0), top = i > 4 ? -12 : -18;
    st.el('path', { d: `M${px} 0 V${top + 5} L${px + 3} ${top} L${px + 6} ${top + 5} V0Z`, fill: HUE[i % 6], stroke: INK, 'stroke-width': 1 }, c);
  }
  st.el('rect', { x: -17, y: -5, width: 37, height: 22, rx: 4, fill: '#fffdf7', stroke: INK, 'stroke-width': 2 }, c);
  word(st, 1, 11, '10', 14, c);
  return o;
}
/** One opened box as a tray: bundles on the left, loose crayons on the right. `apart` tears the two sides. */
function tray(st: Stage2D, x: number, y: number, n: number, parent: Element, apart = false) {
  const [t, ones] = split(n), o = st.g(0, 0, parent);
  o.dataset.role = 'tray';
  if (apart) {
    paper(st, x - 92, y, 176, 44, '#f6b45e', o);
    paper(st, x + 100, y, 160, 44, '#f6b45e', o);
  } else paper(st, x, y, 348, 44, '#f6b45e', o);
  const left = apart ? x - 178 : x - 150, right = apart ? x + 52 : x + 28;
  for (let i = 0; i < t / 10; i++) bundle(st, left + 28 + i * 41, y + 2, o);
  for (let i = 0; i < ones; i++) crayon(st, right + i * (apart ? 11.5 : 13), y, HUE[i % 6], o);
  return o;
}
/** Where row `i` of `k` trays sits. */
const rowY = (i: number, k: number) => 206 + (i - (k - 1) / 2) * 48;
/** Closed boxes side by side, each labelled with how many it holds. */
function shutBoxes(st: Stage2D, n: number, k: number, y: number, parent: Element) {
  const w = 360 / k, bw = Math.min(w - 12, 86);
  for (let i = 0; i < k; i++) {
    const o = deco(st, 20 + w * (i + 0.5), y, 'box', parent), c = cut(st, o, 'mi-bob');
    st.el('rect', { x: -bw / 2, y: -22, width: bw, height: 52, rx: 8, fill: '#f6b45e', stroke: INK, 'stroke-width': 2.5 }, c);
    st.el('rect', { x: -bw / 2 - 3, y: -32, width: bw + 6, height: 14, rx: 5, fill: '#d8423a', stroke: INK, 'stroke-width': 2.5 }, c);
    st.el('rect', { x: -18, y: -10, width: 36, height: 30, rx: 6, fill: '#fffdf7', stroke: INK, 'stroke-width': 1.5 }, c);
    word(st, 0, 12, n, 19, c);
  }
}
const sign = (st: Stage2D, x: number, y: number, w: number, label: string, text: string, size: number, role: string, fn: () => void, parent: Element) =>
  thing(st, x, y, w, 52, label, role, fn, o => { paper(st, 0, 0, w - 8, 44, '#fffdf7', o); word(st, 0, 7, text, size, o); }, parent);

// ---------- Explore ----------
interface Page { st: Stage2D; ctx: ToyContext; say: Say }

/** Every box holds the same: add boxes and watch the sum grow. */
function boxesTopic({ st, ctx, say }: Page) {
  page(st, '#e3f1da');
  let n = range(11, 19), k = 1;
  const area = st.el('g');
  const max = () => Math.min(5, Math.floor(99 / n));
  const draw = (fresh = false) => {
    area.replaceChildren();
    paper(st, 200, 62, 384, 40, '#fffdf7', area);
    word(st, 200, 68, k === 1 ? `1 box of ${n}` : `${k} × ${n} = ${Array(k).fill(n).join(' + ')}`, k === 1 ? 22 : 19, area).dataset.role = 'sum';
    for (let i = 0; i < k; i++) {
      const t = tray(st, 200, rowY(i, max()), n, area);
      if (fresh && i === k - 1) fly(st, t, 0, 200, 460);
    }
    sign(st, 150, 358, 110, k < max() ? 'Add a box' : 'Back to one box', k < max() ? '+ box' : '1 box', 20, 'add-box', () => {
      ctx.sfx.tick();
      if (k >= max()) { k = 1; draw(); return; }
      k++;
      draw(true);
      say(`${k} boxes of ${n}.`);
    }, area);
    sign(st, 300, 358, 150, 'New number', 'New number', 18, 'new-number', () => {
      do n = range(11, 24); while (n % 10 === 0);
      k = 1;
      ctx.sfx.tick();
      draw();
      say(`A box holds ${n} crayons.`);
    }, area);
  };
  draw();
  say(`A box holds ${n} crayons. Add more boxes!`);
}

/** A two-digit number that stays under 100 when multiplied by `k`, never a round ten. */
function sumOf(maxK: number) {
  const k = range(2, maxK);
  let n: number;
  do n = range(11, Math.floor(99 / k)); while (n % 10 === 0);
  return [n, k] as const;
}

/** Tear the tens from the ones, count each side, then join them. */
function splitTopic({ st, ctx, say }: Page) {
  page(st, '#cdeafb');
  let [n, k] = sumOf(4), step = 0;
  const area = st.el('g');
  const draw = () => {
    area.replaceChildren();
    const [t, o1] = split(n);
    paper(st, 200, 62, 384, 40, '#fffdf7', area);
    word(st, 200, 70, [`${n} × ${k}`, `${t} × ${k}  and  ${o1} × ${k}`, `${t * k}  and  ${o1 * k}`, `${t * k} + ${o1 * k} = ${n * k}`][step], 24, area).dataset.role = 'sum';
    const labels = ['Pull the tens and ones apart', 'Count each side', 'Put them together', 'Try another number'];
    thing(st, 200, 206, 384, k * 48 + 12, labels[step], 'split-boxes', () => {
      ctx.sfx.tick();
      if (step === 3) { [n, k] = sumOf(4); step = 0; } else step++;
      draw();
      const [tens, ones] = split(n);
      say([`${k} boxes of ${n}. Tap the boxes.`, 'Tens on one side, ones on the other.', `${tens} times ${k} is ${tens * k}. ${ones} times ${k} is ${ones * k}.`, `${tens * k} plus ${ones * k} is ${n * k}.`][step]);
    }, o => {
      for (let i = 0; i < k; i++) tray(st, 0, rowY(i, k) - 206, n, o, step === 1 || step === 2).style.pointerEvents = 'none';
    }, area);
    if (step > 1) {
      for (const [x, v] of [[130, t * k], [300, o1 * k]]) {
        paper(st, x, 352, 110, 44, '#fffdf7', area);
        word(st, x, 361, v, 26, area);
      }
    }
  };
  draw();
  say(`${k} boxes of ${n}. Tap the boxes.`);
}

/** Count the bundles of ten, then read the same fact in ones. */
function tensTopic({ st, ctx, say }: Page) {
  page(st);
  let d = 2, k = 2;
  const seen = new Set<number>();
  const area = st.el('g');
  const fresh = () => { k = range(2, 4); d = range(2, Math.min(4, Math.floor(9 / k))); seen.clear(); };
  const draw = () => {
    area.replaceChildren();
    const done = seen.size === d * k;
    paper(st, 200, 62, 384, 40, '#fffdf7', area);
    word(st, 200, 69, done ? `${d} × ${k} = ${d * k}, so ${d * 10} × ${k} = ${d * k * 10}` : `${d * 10} × ${k}`, 22, area).dataset.role = 'sum';
    for (let i = 0; i < k; i++) {
      const y = 132 + i * 56;
      paper(st, 200, y, d * 66 + 24, 50, '#f6b45e', area);
      for (let j = 0; j < d; j++) {
        const key = i * d + j;
        thing(st, 200 + (j - (d - 1) / 2) * 66, y, 62, 50, 'Count this bundle', 'count-bundle', () => {
          if (seen.has(key)) return;
          seen.add(key);
          ctx.sfx.tick();
          draw();
          say(seen.size === d * k ? `${seen.size} tens is ${seen.size * 10}.` : `${seen.size} ${seen.size === 1 ? 'ten' : 'tens'}`);
        }, o => {
          bundle(st, 0, 3, o);
          if (seen.has(key)) {
            st.el('circle', { cx: 19, cy: -14, r: 10, fill: '#047857', stroke: INK, 'stroke-width': 1.5 }, o);
            st.el('path', { d: 'M14 -14 l4 4 l7 -8', fill: 'none', stroke: '#fffdf7', 'stroke-width': 3 }, o);
          }
        }, area);
      }
    }
    if (done) sign(st, 230, 358, 150, 'New number', 'New number', 18, 'new-number', () => {
      fresh();
      ctx.sfx.tick();
      draw();
      say('Tap each bundle to count the tens.');
    }, area);
  };
  fresh();
  draw();
  say('Tap each bundle to count the tens.');
}

const TOPICS: [string, (p: Page) => void][] = [['Boxes', boxesTopic], ['Split', splitTopic], ['Tens', tensTopic]];

export function sceneExplore(el: HTMLElement, ctx: ToyContext): View {
  let topic = 0;
  const out = h('p', { class: 'flex-1 text-center font-display font-bold text-lg min-h-14', role: 'say' });
  out.setAttribute('aria-live', 'polite');
  const hear = button('🔊', () => { void ctx.speech.speak(spoken(out.textContent ?? '')).catch(() => {}); }, 'bg-white border-2 border-slate-300 text-xl rounded-full', 'speak');
  hear.setAttribute('aria-label', 'Hear it again');
  const holder = h('div');
  let st: Stage2D | undefined;
  const tabs = TOPICS.map(([name], i) => button(name, () => { topic = i; show(); }, PLAIN, 'scene-topic'));
  function show() {
    st?.destroy();
    const sheet = st = createStage();
    let ready = false; // the first line is shown, not spoken
    const say: Say = text => {
      if (!sheet.alive()) return;
      out.textContent = text;
      if (ready && ctx.autoRead) void ctx.speech.speak(spoken(text)).catch(() => {});
    };
    holder.replaceChildren(sheet.root);
    TOPICS[topic][1]({ st: sheet, ctx, say });
    sheet.hohoAt(34, 396, 0.4); // added last, so Hoho stands in front of the scenery
    ready = true;
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === topic)));
  }
  show();
  const root = h('div', { class: 'flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' },
    h('div', { class: 'grid grid-flow-col auto-cols-fr gap-2' }, ...tabs), holder, h('div', { class: 'flex items-center gap-2' }, out, hear));
  el.append(root);
  return { destroy: () => { st?.destroy(); root.remove(); } };
}

// ---------- Challenge ----------
/** After a right answer the boxes open. */
function openUp(st: Stage2D, area: Element, n: number, k: number) {
  area.replaceChildren();
  for (let i = 0; i < k; i++) fly(st, tray(st, 200, rowY(i, k), n, area), 0, -80, 460, i * 90);
}

/** Plain multiplication: pick a tens number and a ones number (0 to 100). */
function flagsChallenge(el: HTMLElement, q: BigMultiplyQuestion, ctx: ToyContext): Answer {
  const { number: n, times: k, answer: want } = q;
  return challenge(el, ctx, '#e3f1da', `${n} × ${k} = ?`, 26, ({ st, say, react }) => {
    let tens: number | null = null, ones: number | null = null;
    const area = st.el('g');
    const value = () => (tens ?? 0) * 10 + (ones ?? 0);
    const draw = () => {
      area.replaceChildren();
      shutBoxes(st, n, k, 124, area);
      paper(st, 230, 183, 200, 36, '#fffdf7', area);
      word(st, 230, 192, `${tens === null ? '?0' : tens * 10} + ${ones ?? '?'}`, 24, area);
      const rows = [['Tens', 222, 11, (v: number) => v * 10, () => tens, (v: number) => { tens = v; }], ['Ones', 306, 10, (v: number) => v, () => ones, (v: number) => { ones = v; }]] as const;
      for (const [name, y0, count, show, get, set] of rows) {
        word(st, 32, y0 + 8, name, 15, area);
        for (let v = 0; v < count; v++) {
          const on = get() === v;
          thing(st, 90 + (v % 6) * 55, y0 + Math.floor(v / 6) * 40, 52, 38, `${name}: ${show(v)}`, `${name.toLowerCase()}-pick`, () => { set(v); ctx.sfx.tick(); draw(); },
            o => { paper(st, 0, 0, 48, 34, on ? '#bbf7d0' : '#cdeafb', o, 10); word(st, 0, 7, show(v), 18, o); }, area, 10).setAttribute('aria-pressed', String(on));
        }
      }
    };
    draw();
    say(`${k} boxes of ${n}. Tap the tens, then the ones.`);
    return {
      has: () => tens !== null && ones !== null,
      answer: () => {
        const v = value();
        if (v === want) openUp(st, area, n, k);
        react(v === want, `Yes! ${n} × ${k} = ${v}`, `Split ${n} into tens and ones. Multiply each by ${k}, then add.`);
        return v;
      },
      reset: () => { tens = ones = null; draw(); },
    };
  });
}

/** The tens part is given: slide the giant crayon to the ones part. */
function rulerChallenge(el: HTMLElement, q: BigMultiplyQuestion, ctx: ToyContext): Answer {
  const { number: n, times: k, answer: want } = q;
  const [t, o1] = split(n);
  return challenge(el, ctx, '#cdeafb', `${n} × ${k}:   ${t} × ${k} = ${t * k}`, 20, ({ st, say, react }) => {
    let v = 0;
    const area = st.el('g');
    const slider = h('input', { class: 'w-full h-14 accent-emerald-700', role: 'ruler' }) as HTMLInputElement;
    slider.type = 'range';
    slider.min = '0';
    slider.max = '45';
    slider.value = '0';
    slider.setAttribute('aria-label', `${o1} times ${k}`);
    const draw = () => {
      area.replaceChildren();
      shutBoxes(st, n, k, 134, area);
      paper(st, 200, 214, 230, 44, '#fffdf7', area);
      word(st, 200, 224, `${o1} × ${k} = ${v || '?'}`, 28, area);
      paper(st, 200, 304, 388, 62, '#ffd766', area);
      for (let i = 0; i <= 45; i++) {
        const x = 20 + i * 8;
        st.el('path', { d: `M${x} 273 v${i % 5 ? 9 : 16}`, stroke: INK, 'stroke-width': 1.5 }, area);
        if (i % 5 === 0) word(st, x, 308, i, 13, area);
      }
      crayon(st, 20 + v * 8, 258, '#e8413a', area, 40);
    };
    slider.addEventListener('input', () => { v = Number(slider.value); ctx.sfx.tick(); draw(); });
    st.root.after(slider);
    draw();
    say(`What is ${o1} times ${k}? Slide the crayon.`);
    return {
      has: () => v > 0,
      answer: () => {
        if (v === want) openUp(st, area, n, k);
        react(v === want, `Yes! ${t * k} + ${v} = ${n * k}`, `Count only the ones: ${k} groups of ${o1}.`);
        return v;
      },
      reset: () => { v = 0; slider.value = '0'; draw(); },
    };
  });
}

/** A story sum: glue the two parts that make the total. */
function glueChallenge(el: HTMLElement, q: BigMultiplyQuestion, ctx: ToyContext): Answer {
  const { number: n, times: k, answer: want } = q;
  const [t, o1] = split(n);
  const parts = [t * k, o1 * k];
  // Extra pieces never add up to the total with any other piece.
  const options = new Set(parts);
  for (const v of shuffle([o1 + k, t + k, t * k + 10, o1 * k + 2, (t / 10) * k, o1 * k + 10, 1, 3])) {
    if (options.size < 4 && !options.has(v) && ![...options].some(x => x + v === want)) options.add(v);
  }
  const order = shuffle([...options]);
  return challenge(el, ctx, '#fdeccd', `${k} groups of ${n}`, 20, ({ st, say, react }) => {
    let picked: number[] = [];
    const area = st.el('g');
    const draw = () => {
      area.replaceChildren();
      shutBoxes(st, n, k, 128, area);
      paper(st, 200, 206, 300, 56, '#fffdf7', area);
      word(st, 200, 216, `${picked[0] ?? '?'} + ${picked[1] ?? '?'}`, 30, area);
      order.forEach((v, i) => {
        const on = picked.includes(v);
        thing(st, 140 + (i % 2) * 150, 278 + Math.floor(i / 2) * 70, 126, 62, String(v), 'choice', () => {
          picked = on ? picked.filter(x => x !== v) : [...picked, v].slice(-2);
          ctx.sfx.tick();
          draw();
        }, o => {
          const c = cut(st, o, 'mi-bob');
          st.el('path', { d: 'M-56 -24 H-10 C-16 -38 16 -38 10 -24 H56 V24 H-56Z', fill: on ? '#bbf7d0' : '#cdeafb', stroke: INK, 'stroke-width': 2.5 }, c);
          word(st, 0, 11, v, 28, c);
        }, area).setAttribute('aria-pressed', String(on));
      });
    };
    draw();
    say('Which two parts make the total?');
    return {
      has: () => picked.length === 2,
      answer: () => {
        const v = picked[0] + picked[1];
        if (v === want) openUp(st, area, n, k);
        react(v === want, `Yes! ${parts[0]} + ${parts[1]} = ${want}`, `One piece is ${t} × ${k}. The other is ${o1} × ${k}.`);
        return v;
      },
      reset: () => { picked = []; draw(); },
    };
  });
}

export function sceneChallenge(el: HTMLElement, q: BigMultiplyQuestion, ctx: ToyContext): Answer {
  if (q.kind === 'split') return rulerChallenge(el, q, ctx);
  return q.kind === 'calc' ? flagsChallenge(el, q, ctx) : glueChallenge(el, q, ctx);
}
