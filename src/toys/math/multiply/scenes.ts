// Times Tables as pop-up book scenes: grade 2 bakery, grade 3 chocolate (approved mockup phase2-multiply-popup.html).
// Grade 2 plays in mode main (grade2.ts, grade2Challenge.ts); the pages here are grade 3.
// Explore makes up its own examples. Challenge draws the question from the content pack.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { MultiplyQuestion } from '../../../packs/math/multiply';
import { button, h } from '../../../ui/dom';
import { L } from '../measureIt/art';
import { tap } from '../measureIt/rest';
import { createStage, type Piece, type Stage2D } from '../measureIt/stage';
import { sad, type Hoho } from '../mirrorMove/page';
import { box, cut, word } from '../count20/scenes';
import { isArray } from './kinds';
import { grade2Explore } from './grade2';

export { bakeryChallenge } from './grade2Challenge';

export const INK = '#3a2a24';
const CHOC = '#8a5a34';
const PLAIN = 'bg-white border-2 border-slate-300 text-slate-700 text-lg min-h-14 !px-2';
const TRAY = 10; // rows of a bar
type Say = (text: string) => void;

export const spoken = (t: string) => t.replace(/×/g, ' times ').replace(/−/g, ' minus ').replace(/\+/g, ' plus ').replace(/=/g, ' equals ');

// ---------- paper pieces ----------
function page(st: Stage2D, sky = '#fdeccd') {
  st.svg.setAttribute('viewBox', '0 0 400 400');
  st.el('rect', { width: 400, height: 400, fill: sky });
  st.piece(`<path d="M-10 64 Q40 28 90 64 T190 64 T290 64 T410 64 V-10 H-10Z" fill="#f0a08a" ${L}/>`, 80);
  st.piece(`<path d="M-10 374 H410 V410 H-10Z" fill="#c98a4b" ${L}/>`, 0);
  st.el('rect', { width: 400, height: 400, fill: '#fffaf0', opacity: 0.45 });
}
export const shake = (st: Stage2D, e: Element) => st.play(e, [{ translate: '0 0' }, { translate: '-7px 0' }, { translate: '7px 0' }, { translate: '0 0' }], { duration: 320 });
export const paper = (st: Stage2D, x: number, y: number, w: number, ht: number, fill = '#fffdf7', parent: Element = st.svg, rx = 12) =>
  box(st, x - w / 2, y - ht / 2, w, ht, fill, parent, rx);
/** A picture button with its own finger area. */
export function thing(st: Stage2D, x: number, y: number, w: number, ht: number, label: string, role: string, fn: () => void, draw?: (o: Piece) => void, parent: Element = st.svg) {
  const o = st.g(x, y, parent);
  o.classList.add('fp-card');
  st.el('rect', { class: 'mi-ring', x: -w / 2, y: -ht / 2, width: w, height: ht, rx: 16 }, o);
  draw?.(o);
  st.el('rect', { x: -w / 2, y: -ht / 2, width: w, height: ht, fill: 'transparent' }, o);
  o.dataset.role = role;
  return tap(o, label, fn) as Piece;
}
/** A chocolate bar drawn around (x, y); `split` > 0 leaves a gap after that column. */
function bar(st: Stage2D, parent: Element, x: number, y: number, r: number, c: number, q: number, split = 0) {
  const o = st.g(x, y, parent), gap = split ? q * 0.8 : 0, w = c * q + gap, ht = r * q, sheet = cut(st, o);
  const part = (x0: number, n: number) => {
    st.el('rect', { x: x0 - 2, y: -ht / 2 - 2, width: n * q + 4, height: ht + 4, rx: 4, fill: '#6f4426', stroke: INK, 'stroke-width': 1.5 }, sheet);
    for (let row = 0; row < r; row++) {
      for (let col = 0; col < n; col++) {
        const s = st.el('rect', { x: x0 + col * q + 1.5, y: -ht / 2 + row * q + 1.5, width: q - 3, height: q - 3, rx: 3, fill: '#a8703f', stroke: '#4d2e18' }, sheet);
        s.dataset.role = 'square';
      }
    }
  };
  if (split) { part(-w / 2, split); part(-w / 2 + split * q + gap, c - split); } else part(-w / 2, c);
  o.style.pointerEvents = 'none';
  o.dataset.role = 'bar';
  return o;
}
/** The bar really turns a quarter, then lies the other way. */
const spin = (st: Stage2D, o: Element) =>
  st.play(o.firstElementChild!, [{ rotate: '-90deg' }, { rotate: '0deg' }], { duration: 700, easing: 'cubic-bezier(.3,1.4,.5,1)' });
/** A green arrow above every column line: tap it to break the bar there. */
function breakArrows(st: Stage2D, parent: Element, y: number, r: number, c: number, q: number, fn: (col: number) => void) {
  for (let i = 1; i < c; i++) {
    const o = thing(st, 200 - (c * q) / 2 + i * q, y, q, r * q + 44, `Break after column ${i}`, 'break', () => fn(i),
      t => st.el('path', { d: `M-7 ${-(r * q) / 2 - 18} L0 ${-(r * q) / 2 - 7} L7 ${-(r * q) / 2 - 18}Z`, fill: '#047857', stroke: INK, 'stroke-width': 1.5 }, t), parent);
    o.dataset.col = String(i);
  }
}

// ---------- Explore ----------
interface Page { st: Stage2D; ctx: ToyContext; say: Say }
type Topic = [string, (p: Page) => void];

/** Grade 3: one more row means count on. */
function rowsTopic({ st, ctx, say }: Page) {
  page(st, '#e3f1da');
  let r = 3;
  const c = 7, q = 26, top = 56, area = st.el('g'), sum = word(st, 216, 358, '', 24);
  sum.dataset.role = 'sum';
  const change = (d: number) => {
    r += d;
    ctx.sfx.tick();
    draw();
    say(`${d > 0 ? `One more row. Count on ${c}.` : `One row less. Count back ${c}.`} ${r} × ${c} = ${r * c}`);
  };
  const draw = () => {
    area.replaceChildren();
    bar(st, area, 200, top + (r * q) / 2, r, c, q);
    if (r > 1) thing(st, 200, top + (r - 0.5) * q, c * q + 8, q, 'Take a row', 'row-less', () => change(-1), undefined, area);
    if (r < TRAY) thing(st, 200, top + r * q + q / 2 + 5, c * q, q, 'Add a row', 'row-more', () => change(1), o => {
      st.el('rect', { x: -(c * q) / 2, y: -q / 2 + 1, width: c * q, height: q - 2, rx: 6, fill: '#fffdf7', stroke: INK, 'stroke-width': 1.5, 'stroke-dasharray': '6 5' }, o);
      word(st, 0, 6, '+ row', 15, o);
    }, area);
    sum.textContent = `${r} × ${c} = ${r * c}`;
  };
  draw();
  say('Tap the dotted row to add one. Tap the last row to take it away.');
}
/** Grade 3: turning the bar keeps every piece. */
function turnTopic({ st, ctx, say }: Page) {
  page(st, '#cdeafb');
  let r = 3, c = 7, turned = false;
  const q = 26, area = st.el('g'), sum = word(st, 216, 358, '', 24);
  sum.dataset.role = 'sum';
  const draw = () => {
    area.replaceChildren();
    const o = bar(st, area, 200, 188, r, c, q);
    if (turned) spin(st, o);
    thing(st, 200, 188, c * q + 16, r * q + 16, 'Turn the chocolate', 'turn', () => {
      [r, c] = [c, r];
      turned = true;
      ctx.sfx.tick();
      draw();
      say(`Turned! ${r} × ${c} = ${r * c}. The same pieces as ${c} × ${r}.`);
    }, undefined, area);
    sum.textContent = `${r} × ${c} = ${r * c}`;
  };
  draw();
  say('Tap the chocolate to turn it. Is it still the same?');
}
/** Grade 3: two small parts make the whole bar. */
function breakTopic({ st, ctx, say }: Page) {
  page(st);
  const r = 4, c = 8, q = 30;
  let split = 0;
  const area = st.el('g'), sum = word(st, 216, 336, '', 22), sum2 = word(st, 216, 366, '', 22);
  sum.dataset.role = 'sum';
  sum2.dataset.role = 'sum-total';
  const draw = () => {
    area.replaceChildren();
    bar(st, area, 200, 190, r, c, q, split);
    if (split) thing(st, 200, 190, c * q + q, r * q + 10, 'Join it', 'join', () => { split = 0; ctx.sfx.tick(); draw(); say('Whole again.'); }, undefined, area);
    else breakArrows(st, area, 190, r, c, q, i => {
      split = i;
      ctx.sfx.tick();
      draw();
      say(`Two small parts make the whole bar. ${r} × ${i} + ${r} × ${c - i} = ${r * c}`);
    });
    sum.textContent = split ? `${r} × ${split} + ${r} × ${c - split}` : `${r} × ${c} = ${r * c}`;
    sum2.textContent = split ? `= ${r * split} + ${r * (c - split)} = ${r * c}` : '';
  };
  draw();
  say('Tap a green arrow to break the bar there.');
}

const TOPICS: Topic[] = [['Rows', rowsTopic], ['Turn', turnTopic], ['Break', breakTopic]];

export function sceneExplore(el: HTMLElement, ctx: ToyContext): View {
  if (ctx.stage === 2) return grade2Explore(el, ctx);
  const topics = TOPICS;
  let topic = 0;
  const out = h('p', { class: 'flex-1 text-center font-display font-bold text-lg min-h-14', role: 'say' });
  out.setAttribute('aria-live', 'polite');
  const hear = button('🔊', () => { void ctx.speech.speak(spoken(out.textContent ?? '')).catch(() => {}); }, 'bg-white border-2 border-slate-300 text-xl rounded-full', 'speak');
  hear.setAttribute('aria-label', 'Hear it again');
  const holder = h('div');
  let st: Stage2D | undefined;
  const tabs = topics.map(([name], i) => button(name, () => { topic = i; show(); }, PLAIN, 'scene-topic'));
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
    topics[topic][1]({ st: sheet, ctx, say });
    sheet.hohoAt(34, 396, 0.4); // added last, so Hoho stands in front of the scenery
    ready = true;
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === topic)));
  }
  show();
  const root = h('div', { class: 'flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' },
    h('div', { class: 'grid grid-flow-col auto-cols-fr gap-2' }, ...tabs),
    holder, h('div', { class: 'flex items-center gap-2' }, out, hear));
  el.append(root);
  return { destroy: () => { st?.destroy(); root.remove(); } };
}

// ---------- Challenge ----------
function challengePage(el: HTMLElement) {
  const st = createStage();
  const out = h('p', { class: 'text-center font-display font-bold text-lg min-h-14', role: 'say' });
  out.setAttribute('aria-live', 'polite');
  const say: Say = text => { out.textContent = text; }; // Challenge never speaks on its own
  const root = h('div', { class: 'flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, st.root, out);
  el.append(root);
  return { st, say, destroy: () => { st.destroy(); root.remove(); } };
}
const ticket = (st: Stage2D, text: string, size = 22) => { paper(st, 226, 30, 300, 40); word(st, 226, 37, text, size); };
/** Check calls this: the scene then reacts to the number the child chose. */
function react(st: Stage2D, pip: Hoho, say: Say, correct: boolean, yes: string, no: string, what: Element) {
  if (correct) { st.win(200, 170, pip); say(yes); return; }
  shake(st, what);
  sad(st, pip);
  say(no);
}

/** Grade 3, number lock: the chest opens when Check finds the right number on the wheels. */
export function chocolateChallenge(el: HTMLElement, q: MultiplyQuestion, ctx: ToyContext): ChallengeView<number | null> {
  const { st, say, destroy } = challengePage(el);
  page(st, '#cdeafb');
  const pip = st.hohoAt(34, 396, 0.4);
  // "Count on" questions have no bar: the numbers stand on crates instead.
  const sizes = isArray(q) ? [q.a, q.b] : q.prompt.match(/^(\d+) × (\d+) =/)?.slice(1).map(Number);
  if (sizes) {
    ticket(st, q.prompt);
    let [r, c] = sizes, split = 0, turned = false;
    const area = st.el('g');
    const draw = () => {
      area.replaceChildren();
      const size = Math.min(22, 150 / Math.max(r, c + 1));
      const o = bar(st, area, 200, 150, r, c, size, split);
      if (turned) { spin(st, o); turned = false; }
      thing(st, 360, 150, 56, 56, 'Turn it', 'turn', () => { [r, c] = [c, r]; split = 0; turned = true; ctx.sfx.tick(); draw(); }, t => {
        paper(st, 0, 0, 50, 50, '#fffdf7', t, 25);
        word(st, 0, 11, '↻', 30, t);
      }, area);
      if (split) thing(st, 200, 150, c * size + size, r * size + 8, 'Join it', 'join', () => { split = 0; ctx.sfx.tick(); draw(); }, undefined, area);
      else breakArrows(st, area, 150, r, c, size, i => { split = i; ctx.sfx.tick(); draw(); });
    };
    draw();
  } else {
    const nums = q.prompt.match(/\d+/g)!; // step, then the three numbers shown
    ticket(st, `Count on in ${nums[0]}s`);
    [...nums.slice(1), '?'].forEach((v, i) => {
      st.piece(`<rect x="${34 + i * 88}" y="112" width="68" height="56" rx="10" fill="${i < 3 ? '#f6b45e' : '#fffdf7'}" ${L}/>`, i * 120);
      word(st, 68 + i * 88, 148, v, 23);
    });
  }

  const chest = st.g(92, 312);
  chest.dataset.role = 'chest';
  const lid = (open = false) => {
    chest.replaceChildren();
    chest.dataset.open = String(open);
    paper(st, 0, 12, 78, 46, CHOC, chest, 8);
    paper(st, 0, open ? -30 : -18, 82, 18, '#a8703f', chest, 8);
    if (!open) paper(st, 0, -4, 18, 22, '#ffd766', chest, 5);
    else [-24, 0, 24].forEach((x, i) => {
      const s = paper(st, x, -12, 20, 20, CHOC, chest, 4);
      st.play(s, [{ translate: '0 24px', opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 420, delay: i * 90, fill: 'backwards' });
    });
  };
  lid();

  const digits = [0, 0, 0];
  let touched = false;
  const outputs = ['hundreds', 'tens', 'ones'].map((name, i) => {
    const x = 184 + i * 76;
    paper(st, x, 312, 62, 46);
    const out = word(st, x, 323, '0', 32);
    out.dataset.role = 'digit';
    ([['up', '▲', 262, 1], ['down', '▼', 362, -1]] as const).forEach(([way, sign, y, step]) => thing(st, x, y, 66, 44, `${name} ${way}`, `${name}-${way}`, () => {
      digits[i] = (digits[i] + step + 10) % 10;
      out.textContent = String(digits[i]);
      touched = true;
      lid();
      ctx.sfx.tick();
      st.play(out, [{ translate: `0 ${step * 16}px`, opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 200 });
    }, o => { paper(st, 0, 0, 52, 34, '#047857', o, 10); word(st, 0, 7, sign, 18, o, '#fffdf7'); }));
    return out;
  });
  say('Turn the wheels to your answer. For 8, show 008.');

  const clue = q.kind === 'swap' ? 'Swap the numbers. The answer stays the same.'
    : q.kind === 'split' ? 'How many columns are left in the other part?'
    : q.kind === 'multiples' ? 'Find how much each crate grows.' : 'Count the rows one by one.';
  return {
    getAnswer: () => {
      if (!touched) return null;
      const n = Number(digits.join(''));
      lid(n === q.answer);
      react(st, pip, say, n === q.answer, 'Yes! The box is open.', clue, chest);
      return n;
    },
    hasAnswer: () => touched,
    reset: () => {
      digits.fill(0);
      touched = false;
      outputs.forEach(o => { o.textContent = '0'; });
      lid();
      pip.mood('calm');
    },
    destroy,
  };
}
