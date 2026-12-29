// Patterns & Sequences as pop-up book scenes for grades 1-3 (approved mockup phase2-patterns-popup.html).
// Grades 1-2 play in mode main (grade1.ts, grade2.ts, grade2Challenge.ts); the pages here are grade 3.
// Explore makes up its own examples. Challenge draws the question from the content pack.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { PatternQuestion } from '../../../packs/math/patterns';
import { button, h } from '../../../ui/dom';
import { highlight } from '../../../ui/motion';
import { chooser, tap } from '../measureIt/rest';
import { createStage, type Piece, type Stage2D } from '../measureIt/stage';
import { sad, type Hoho } from '../mirrorMove/page';
import { box, cut, word } from '../count20/scenes';
import { narrator } from '../numberLine/scenes';
import { stepper, table } from '../fractions/scenes';
import { grade1Challenge, grade1Explore, grade1Scene } from './grade1';
import { GRADE2_TOPICS } from './grade2';
import { GRADE2_SCENES } from './grade2Challenge';

const INK = '#3a2a24';
const PLAIN = 'bg-white border-2 border-slate-300 text-slate-700 text-lg min-h-14 !px-2';
type Say = (text: string) => void;

const rnd = (n: number) => Math.floor(Math.random() * n);
const spoken = (t: string) => t.replace(/−/g, ' minus ').replace(/\+/g, ' plus ').replace(/=/g, ' equals ');

// ---------- paper pieces ----------
const shake = (st: Stage2D, e: Element) => st.play(e, [{ translate: '0 0' }, { translate: '-7px 0' }, { translate: '7px 0' }, { translate: '0 0' }], { duration: 320 });
const guide = (st: Stage2D) => st.hohoAt(30, 298, 0.36);

/** Cut-paper picture for every symbol the question pack uses: [path, colour]. */
const SHAPES: Record<string, [string, string]> = {
  '🍎': ['M0 -11 C6 -18 18 -12 16 2 C14 15 4 17 0 13 C-4 17 -14 15 -16 2 C-18 -12 -6 -18 0 -11Z M0 -11 L4 -19', '#e8413a'],
  '🍌': ['M-16 -12 C-12 10 6 18 18 6 C14 20 -14 24 -20 -8Z', '#ffd93b'],
  '🍇': ['M-8 -9a7 7 0 1 0 .1 0Z M8 -9a7 7 0 1 0 .1 0Z M0 3a7 7 0 1 0 .1 0Z M-9 0a6 6 0 1 0 .1 0Z M9 0a6 6 0 1 0 .1 0Z', '#8a63c9'],
  '🍓': ['M0 18 C-22 6 -20 -12 -8 -12 L-10 -18 L0 -13 L10 -18 L8 -12 C20 -12 22 6 0 18Z', '#f0635a'],
  '⭐': ['M0 -18 L5 -6 L18 -5 L8 4 L11 17 L0 10 L-11 17 L-8 4 L-18 -5 L-5 -6Z', '#ffcf3f'],
  '🌙': ['M6 -18 C-22 -16 -22 18 6 18 C12 18 16 16 18 12 C-4 14 -8 -10 12 -16 C10 -18 8 -18 6 -18Z', '#f9a23c'],
  '🔺': ['M0 -17 L18 15 H-18Z', '#d8423a'],
  '🔵': ['M0 -16a16 16 0 1 0 .1 0Z', '#5aaef0'],
  '🐟': ['M-19 0 C-10 -16 8 -14 12 0 C8 14 -10 16 -19 0Z M12 0 L20 -11 V11Z', '#ff8a3c'],
  '🌸': ['M0 -5 C-8 -22 8 -22 0 -5 C16 -16 22 1 5 0 C22 9 8 22 2 5 C0 24 -16 16 -3 3 C-22 8 -20 -10 -5 -2 C-18 -14 -4 -20 0 -5Z', '#ff9ac1'],
  '■': ['M-14 -14 H14 V14 H-14Z', '#047857'],
};
export function fruit(st: Stage2D, x: number, y: number, k: string, parent: Element = st.svg, size = 1) {
  const o = st.g(x, y, parent), c = cut(st, o);
  const [d, fill] = SHAPES[k] ?? SHAPES['■'];
  st.el('path', { d, fill, stroke: INK, 'stroke-width': 2, 'stroke-linejoin': 'round', transform: `scale(${size})` }, c);
  return o;
}
const dot = (st: Stage2D, x: number, y: number, fill: string, parent: Element, r = 8) => st.el('circle', { cx: x, cy: y, r, fill, stroke: INK, 'stroke-width': 1.8 }, parent);
/** A picture button with its own finger area. */
function thing(st: Stage2D, x: number, y: number, w: number, ht: number, label: string, fn: () => void, draw: (o: Piece) => void) {
  const o = st.g(x, y);
  o.classList.add('fp-card');
  st.el('rect', { class: 'mi-ring', x: -w / 2, y: -ht / 2, width: w, height: ht, rx: 16 }, o);
  draw(o);
  st.el('rect', { x: -w / 2, y: -ht / 2, width: w, height: ht, fill: 'transparent' }, o);
  return tap(o, label, fn);
}
function paperCard(st: Stage2D, o: Element, w: number, ht: number, fill = '#fffdf7') {
  return box(st, -w / 2, -ht / 2, w, ht, fill, o);
}
/** A tower of small blocks standing on `base`, 4 to a row. */
function blocks(st: Stage2D, x: number, base: number, n: number, parent: Element) {
  for (let i = 0; i < n; i++) {
    const e = st.el('rect', { x: x - 32 + (i % 4) * 16, y: base - Math.floor(i / 4) * 16, width: 14, height: 14, rx: 3, fill: '#5aaef0', stroke: INK, 'stroke-width': 1.5 }, parent);
    e.dataset.role = 'block';
  }
}

// ---------- Explore ----------
interface Page { st: Stage2D; ctx: ToyContext; say: Say; pip: Hoho; tools: HTMLElement }
type Topic = [string, (p: Page) => void];
const cheer = (p: Page) => { p.pip.mood('happy'); p.pip.jump(); };

/** Grade 3, odd and even with big numbers: only the last digit decides. */
function digitTopic({ st, ctx, say }: Page) {
  table(st, '#e3f1da');
  const d = [1 + rnd(9), rnd(10), rnd(10)];
  const area = st.el('g'), caption = word(st, 200, 272, '', 20);
  const draw = () => {
    area.replaceChildren();
    const one = d[2];
    for (let i = 0; i < one; i++) {
      dot(st, 96 + Math.floor(i / 2) * 50, 182 + (i % 2) * 26, i === one - 1 && one % 2 ? '#f0635a' : '#5aaef0', cut(st, area), 11);
    }
    caption.textContent = `${d.join('')} is ${one % 2 ? 'odd' : 'even'}`;
  };
  d.forEach((_, i) => {
    const o = st.g(120 + i * 80, 104), c = cut(st, o);
    st.el('rect', { x: -32, y: -40, width: 64, height: 80, rx: 14, fill: i === 2 ? '#ffd766' : '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, c);
    const n = word(st, 0, 14, d[i], 40, o);
    tap(o, `${['Hundreds', 'Tens', 'Ones'][i]} digit`, () => {
      d[i] = (d[i] + 1) % 10 || (i ? 0 : 1);
      n.textContent = String(d[i]);
      ctx.sfx.tick();
      draw();
      say(`${caption.textContent}.${i === 2 ? '' : ' The last digit did not change.'}`);
    });
  });
  draw();
  say('Tap a digit. Which one changes odd or even?');
}
/** Grade 3, number patterns: a lift that counts up or down. */
function liftTopic({ st, ctx, say }: Page) {
  table(st, '#cdeafb');
  let step = 3, down = false, terms = [40 + rnd(20)];
  const area = st.el('g');
  const draw = () => {
    area.replaceChildren();
    box(st, 120, 54, 160, 200, '#c9d3da', area);
    const shown = terms.slice(-5);
    shown.forEach((v, i) => {
      const y = 218 - i * 38;
      box(st, 130, y, 140, 32, i === shown.length - 1 ? '#ffd766' : '#fffdf7', area, 6);
      word(st, 200, y + 23, v, 20, area).dataset.role = 'term';
    });
    word(st, 340, 132, down ? 'take away' : 'add', 16, area);
    word(st, 340, 156, step, 26, area);
  };
  const restart = () => { terms = [terms[terms.length - 1]]; ctx.sfx.tick(); draw(); };
  thing(st, 60, 110, 88, 56, 'Up or down', () => { down = !down; restart(); say(down ? 'Going down.' : 'Going up.'); },
    o => { paperCard(st, o, 80, 48); word(st, 0, 7, 'Up / Down', 15, o); });
  stepper(st, 340, 190, 'Jump', x => { step = Math.max(2, Math.min(10, step + x)); restart(); }, 30);
  thing(st, 200, 274, 140, 44, 'Ride', () => {
    const v = terms[terms.length - 1] + (down ? -step : step);
    if (v < 0) return say('The lift is at the bottom. Go up.');
    terms.push(v);
    ctx.sfx.tick();
    draw();
    say(String(v));
  }, o => { paperCard(st, o, 128, 36, '#047857'); word(st, 0, 6, 'Ride', 18, o, '#fffdf7'); });
  draw();
  say('Ride the lift. Watch the jump.');
}
/** Grade 3, unknown numbers: a star box hides one. */
function starTopic(p: Page) {
  const { st, ctx, say } = p;
  table(st);
  const secret = 4 + rnd(7), add = 2 + rnd(6), total = secret + add;
  let taken = 0;
  const area = st.el('g'), sum = word(st, 200, 232, '', 24), answer = word(st, 200, 262, '', 20);
  const draw = () => {
    area.replaceChildren();
    box(st, 30, 80, 96, 96, '#ffd766', area);
    fruit(st, 78, 128, '⭐', area, 1.6);
    word(st, 150, 136, '+', 30, area);
    for (let i = 0; i < add; i++) dot(st, 184 + (i % 3) * 26, 104 + Math.floor(i / 3) * 26, i < add - taken ? '#5aaef0' : 'none', area, 10);
    word(st, 276, 136, '=', 30, area);
    for (let i = 0; i < total - taken; i++) dot(st, 306 + (i % 4) * 24, 86 + Math.floor(i / 4) * 24, '#6D5BD0', area, 9);
    sum.textContent = `⭐ + ${add} = ${total}`;
    answer.textContent = taken === add ? `⭐ = ${total} − ${add} = ${secret}` : '';
  };
  thing(st, 200, 206, 230, 40, 'Take 1 from both sides', () => {
    if (taken >= add) return;
    taken++;
    ctx.sfx.tick();
    draw();
    say(taken < add ? 'Take one from both sides.' : `The star is ${secret}.`);
    if (taken === add) cheer(p);
  }, o => { paperCard(st, o, 224, 34); word(st, 0, 6, 'Take 1 from both sides', 16, o); });
  draw();
  say('What is inside the star box?');
}
/** Grade 3, growing patterns: every tower adds the same number of blocks. */
function towerTopic({ st, ctx, say }: Page) {
  table(st, '#e3f1da');
  let step = 2, n = 1;
  const area = st.el('g'), caption = word(st, 200, 62, '', 19);
  const draw = () => {
    area.replaceChildren();
    for (let i = 0; i < n; i++) { blocks(st, 52 + i * 76, 212, 2 + i * step, area); word(st, 52 + i * 76, 246, 2 + i * step, 18, area); }
    caption.textContent = n > 1 ? `Each one adds ${step}.` : '';
  };
  const ch = chooser(ctx, k => { step = Number(k); n = 1; draw(); });
  [1, 2, 3, 4].forEach((v, i) => ch.add(String(v), pick => thing(st, 112 + i * 58, 276, 56, 44, `Add ${v}`, pick, o => { paperCard(st, o, 48, 36); word(st, 0, 6, `+${v}`, 18, o); })));
  thing(st, 352, 276, 80, 44, 'Build', () => {
    if (n >= 5) return say('Each tower grows by the same amount.');
    n++;
    draw();
    ctx.sfx.tick();
    say(String(2 + (n - 1) * step));
  }, o => { paperCard(st, o, 72, 36, '#ffd766'); word(st, 0, 6, 'Build', 17, o); });
  draw();
  say('Pick how many to add. Then tap Build.');
}

const TOPICS: Topic[] = [['Last digit', digitTopic], ['Lift', liftTopic], ['Star box', starTopic], ['Towers', towerTopic]];

export function sceneExplore(el: HTMLElement, ctx: ToyContext): View {
  if (ctx.stage === 1) return grade1Explore(el, ctx);
  if (ctx.stage === 2) return grade1Explore(el, ctx, GRADE2_TOPICS);
  const topics = TOPICS;
  let topic = 0;
  const out = h('p', { class: 'flex-1 text-center font-display font-bold text-lg min-h-14', role: 'say' });
  out.setAttribute('aria-live', 'polite');
  const hear = button('🔊', () => { void ctx.speech.speak(spoken(out.textContent ?? '')).catch(() => {}); }, 'bg-white border-2 border-slate-300 text-xl rounded-full', 'speak');
  hear.setAttribute('aria-label', 'Hear it again');
  const holder = h('div'), tools = h('div');
  let st: Stage2D | undefined;
  const tabs = topics.map(([name], i) => button(name, () => { topic = i; show(); }, PLAIN, 'scene-topic'));
  function show() {
    st?.destroy();
    const page = st = createStage();
    let ready = false; // the first line is shown, not spoken
    const say: Say = text => {
      if (!page.alive()) return;
      out.textContent = text;
      if (ready && ctx.autoRead) void ctx.speech.speak(spoken(text)).catch(() => {});
    };
    holder.replaceChildren(page.root);
    tools.replaceChildren();
    const pip = guide(page);
    topics[topic][1]({ st: page, ctx, say, pip, tools });
    page.svg.append(pip); // Hoho stands in front of the scenery the topic drew
    ready = true;
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === topic)));
  }
  show();
  const root = h('div', { class: 'flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' },
    h('div', { class: 'grid grid-flow-col auto-cols-fr gap-2' }, ...tabs),
    holder, tools, h('div', { class: 'flex items-center gap-2' }, out, hear));
  el.append(root);
  return { destroy: () => { st?.destroy(); root.remove(); } };
}

// ---------- Challenge ----------
interface Game {
  answer(): string | null;
  /** Puts the right answer into the picture, for "Show me". */
  solve(): void;
}
interface Play { st: Stage2D; ctx: ToyContext; q: PatternQuestion; say: Say; locked: () => boolean }

/** A picture or a paper card that is the answer. */
function choice({ st, locked }: Play, ch: ReturnType<typeof chooser>, key: string, x: number, y: number, w: number, ht: number, draw: (o: Piece) => void) {
  return ch.add(key, pick => {
    const o = thing(st, x, y, w, ht, key, () => { if (!locked()) pick(); }, draw) as Piece;
    o.dataset.role = 'choice';
    return o;
  });
}
function textChoice(p: Play, ch: ReturnType<typeof chooser>, key: string, x: number, y: number, w = 76, ht = 56, size = 22) {
  return choice(p, ch, key, x, y, w, ht, o => { paperCard(p.st, o, w - 10, ht - 10); word(p.st, 0, size / 3, key, size, o); });
}
const cardGame = (st: Stage2D, ch: ReturnType<typeof chooser>, target: string): Game => ({
  answer: () => ch.get(),
  solve: () => st.svg.querySelector(`[aria-label="${target}"]`)?.dispatchEvent(new Event('click')),
});
const rowX = (i: number, n: number, gap: number) => 200 + (i - (n - 1) / 2) * gap;

/** Grade 3: switch on the odd or the even lamp. */
function lampGame(p: Play): Game {
  const { st, q, ctx } = p;
  table(st, '#cdeafb');
  box(st, 130, 66, 140, 70);
  word(st, 200, 116, q.num!, 44);
  const bulbs: Record<string, SVGElement> = {};
  const ch = chooser(ctx, k => { for (const key in bulbs) bulbs[key].setAttribute('fill', key === k ? '#ffcf3f' : '#ffe9a8'); });
  ([['odd', 140], ['even', 290]] as const).forEach(([k, x]) => choice(p, ch, k, x, 210, 120, 100, o => {
    bulbs[k] = st.el('circle', { cy: -14, r: 28, fill: '#ffe9a8', stroke: INK, 'stroke-width': 2.5 }, cut(st, o));
    box(st, -12, 12, 24, 14, '#c9d3da', o, 4);
    word(st, 0, 46, k, 20, o);
  }));
  p.say('Switch on a lamp.');
  return cardGame(st, ch, q.target);
}
/** Grade 3: big number cards. */
function bigCardGame(p: Play): Game {
  const { st, q, ctx } = p;
  table(st);
  const ch = chooser(ctx);
  q.options.forEach((o, i) => textChoice(p, ch, o, rowX(i, q.options.length, 92), 160 + (i % 2) * 40, 84, 70, 25));
  p.say('Tap a number.');
  return cardGame(st, ch, q.target);
}
/** A number built with minus and plus on tens and ones. */
function builder({ st, ctx, locked }: Play, y: number): Game & { set(v: number): void } {
  let v = 0;
  const out = word(st, 200, y + 8, '0', 30);
  out.dataset.role = 'built';
  const set = (n: number) => { v = n; out.textContent = String(v); };
  const add = (d: number) => {
    if (locked()) return;
    set(Math.max(0, Math.min(999, v + d)));
    ctx.sfx.tick();
  };
  stepper(st, 112, y, 'Ten', d => add(d * 10), 34);
  stepper(st, 300, y, 'One', add, 34);
  word(st, 112, y + 42, 'tens', 15);
  word(st, 300, y + 42, 'ones', 15);
  return { set, answer: () => (v ? String(v) : null), solve: () => {} };
}
function unknownGame(p: Play): Game {
  const { st, q } = p;
  table(st);
  const [, sym, rest] = q.prompt.match(/^(\S+) ([+−] \d+ = \d+)\./)!;
  box(st, 60, 80, 280, 66);
  fruit(st, 106, 113, sym);
  word(st, 218, 124, rest, 32);
  const b = builder(p, 200);
  p.say('Build the hidden number.');
  return { answer: b.answer, solve: () => b.set(Number(q.target)) };
}
function floorGame(p: Play): Game {
  const { st, q } = p;
  table(st, '#cdeafb');
  q.seq!.forEach((v, i) => {
    const x = rowX(i, q.seq!.length, 76), hole = i === q.hole;
    box(st, x - 34, 72, 68, 48, hole ? '#fffdf7' : '#ffd766');
    word(st, x, 104, hole ? '?' : v, 23);
  });
  const b = builder(p, 194);
  p.say('Build the missing number.');
  return { answer: b.answer, solve: () => b.set(Number(q.target)) };
}
function ruleGame(p: Play): Game {
  const { st, q, ctx, locked } = p;
  table(st);
  q.seq!.forEach((v, i) => { box(st, 20 + i * 94, 66, 78, 46); word(st, 59 + i * 94, 97, v, 23); });
  let way: string | null = null, n = 1;
  const ch = chooser(ctx, k => { way = k; });
  (['add', 'take away'] as const).forEach((k, i) => textChoice(p, ch, k, 120 + i * 160, 156, 140, 54, 20));
  const out = word(st, 200, 234, '1', 34);
  const show = () => { out.textContent = String(n); };
  stepper(st, 200, 224, 'Rule number', d => {
    if (locked()) return;
    n = Math.max(1, Math.min(10, n + d));
    ctx.sfx.tick();
    show();
  }, 70);
  p.say('Make the rule.');
  return {
    answer: () => (way ? `${way} ${n}` : null),
    solve: () => {
      const [, k, num] = q.target.match(/^(.*) (\d+)$/)!;
      st.svg.querySelector(`[aria-label="${k}"]`)?.dispatchEvent(new Event('click'));
      n = Number(num);
      show();
    },
  };
}
function towerGame(p: Play): Game {
  const { st, q, ctx, locked } = p;
  table(st, '#e3f1da');
  q.strip!.slice(0, -1).forEach((s, i) => {
    blocks(st, 56 + i * 90, 178, [...s].length, st.svg);
    word(st, 56 + i * 90, 214, `Pattern ${i + 1}`, 14);
  });
  word(st, 326, 214, 'Pattern 4', 14);
  let k = 0;
  const area = st.el('g');
  const draw = () => { area.replaceChildren(); blocks(st, 326, 178, k, area); if (!k) word(st, 326, 186, '?', 26, area); };
  draw();
  stepper(st, 326, 260, 'Block', d => {
    if (locked()) return;
    k = Math.max(0, Math.min(20, k + d));
    ctx.sfx.tick();
    draw();
  }, 38);
  p.say('Build pattern 4.');
  return { answer: () => (k ? String(k) : null), solve: () => { k = Number(q.target); draw(); } };
}

function makeGame(p: Play): Game {
  switch (p.q.kind) {
    case 'picture':
    case 'everyOther': throw new Error('grades 1-2 only'); // grade1.ts, grade2Challenge.ts
    case 'parity': return lampGame(p);
    case 'whichParity': return bigCardGame(p);
    case 'next':
    case 'missing': return floorGame(p);
    case 'rule': return ruleGame(p);
    case 'unknown': return unknownGame(p);
    case 'spatial': return towerGame(p);
  }
}

function buildGame(el: HTMLElement, q: PatternQuestion, ctx: ToyContext, note?: HTMLElement) {
  const st = createStage();
  const out = h('p', { class: 'text-center font-display font-bold text-lg min-h-14', role: 'say' });
  out.setAttribute('aria-live', 'polite');
  const say: Say = text => { out.textContent = text; }; // Challenge never speaks on its own
  const lock = { on: false };
  const game = makeGame({ st, ctx, q, say, locked: () => lock.on });
  const pip = guide(st);
  const root = h('div', { class: 'flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, st.root, note ?? out);
  el.append(root);
  return { st, game, say, pip, lock, root, destroy: () => { st.destroy(); root.remove(); } };
}

export function gameChallenge(el: HTMLElement, q: PatternQuestion, ctx: ToyContext): ChallengeView<string | null> {
  if (ctx.stage === 1) return grade1Challenge(el, q, ctx);
  if (ctx.stage === 2) return grade1Challenge(el, q, ctx, GRADE2_SCENES);
  let page = buildGame(el, q, ctx);
  return {
    // Check calls this: the scene then reacts to what the child chose.
    getAnswer: () => {
      const a = page.game.answer();
      if (a === null) return a;
      const { st, pip, say, lock } = page;
      lock.on = true;
      if (a === q.target) {
        st.win(200, 110, pip);
        say('Yes! Well done.');
      } else {
        shake(st, st.root);
        sad(st, pip);
        say('Look again and try once more.');
        void st.wait(1800).then(() => { if (st.alive()) lock.on = false; });
      }
      return a;
    },
    hasAnswer: () => page.game.answer() !== null,
    reset: () => { page.destroy(); page = buildGame(el, q, ctx); },
    destroy: () => page.destroy(),
  };
}

// ---------- "Show me" ----------
export async function gameDemonstrate(el: HTMLElement, q: PatternQuestion, ctx: ToyContext): Promise<View> {
  const note = h('p', { class: 'text-center font-display text-lg font-bold text-emerald-700 w-full', role: 'demo-result', text: q.note });
  note.style.visibility = 'hidden';
  const page = ctx.stage <= 2 ? grade1Scene(el, q, ctx, note, ctx.stage === 2 ? GRADE2_SCENES : undefined) : buildGame(el, q, ctx, note);
  page.st.root.style.pointerEvents = 'none'; // pictures are buttons, so the page stops listening
  const view: View = { destroy: page.destroy };
  const nar = narrator(ctx, () => page.root.isConnected); // removed (self or any ancestor) mid-way: stop cleanly
  nar.speak(spoken(q.tip));
  if (!await nar.beat()) return view;
  page.game.solve();
  ctx.sfx.tick();
  nar.speak(spoken(`The answer is ${q.target}.`));
  if (!await nar.beat()) return view;
  note.style.visibility = 'visible';
  highlight(note);
  nar.speak(spoken(q.note));
  await nar.beat();
  return view;
}
