import type { ChallengeView, Stage, ToyContext, ToyEngine, View } from '../../../core/types';
import type { AngleQuestion, anglesPack } from '../../../packs/math/angles';
import { packOf } from '../../../core/contentPack';
import { DIRS } from './shared';
import { createChoiceCards } from '../../../ui/kit/choiceCards';
import { button, h } from '../../../ui/dom';
import { learnCard } from '../learnCard';
import { anglePicture, arrowGroup, pictureFor, rightAngleCorner } from './draw';

export type { AngleQuestion };

const LEARN: Partial<Record<Stage, string[]>> = {
  2: [
    'A whole turn goes all the way round. A half turn is half the way. A quarter turn is a quarter.',
    '2 quarter turns = 1 half turn. 4 quarter turns = 1 whole turn.',
    'Clockwise goes the way clock hands go. Anticlockwise goes the other way.',
    'Example: face up. A quarter turn clockwise: face right. Another: face down. That is a half turn.',
  ],
  3: [
    'A right angle is a square corner, like a book. It is a quarter turn.',
    'Smaller than a right angle is narrower. Bigger is wider.',
    'Fit a paper corner in the angle. It fits exactly if it is a right angle.',
    'A half turn is 2 right angles. A whole turn is 4.',
  ],
};

const say = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };
const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));

const CARD = 'bg-white rounded-3xl p-3 border-4 toy-card flex flex-col gap-2 min-w-0 items-center';
const TITLE = 'text-xs font-extrabold uppercase tracking-wider text-slate-400';
const CHIP = 'bg-white border-2 border-slate-300 text-slate-700 !px-3 !min-h-10 text-sm';
const OUT = 'font-display text-base font-bold text-ocean text-center min-h-8';
const STEP = 'bg-sky-100 text-sky-900 border-2 border-sky-200 text-lg !px-3 !min-h-10';
const SVGNS = 'http://www.w3.org/2000/svg';

const dirName = (deg: number) => DIRS[(((deg % 360) + 360) % 360) / 90];

function explore(el: HTMLElement, ctx: ToyContext): View {
  const speak = (t: string) => { if (ctx.autoRead) say(ctx, t); };
  const outEl = (role: string, text = '') => { const o = h('div', { class: OUT, role, text }); o.setAttribute('aria-live', 'polite'); return o; };

  // Card 1: spin the arrow by quarter, half and whole turns.
  let total = 0; // degrees, clockwise is positive
  const svg = document.createElementNS(SVGNS, 'svg');
  svg.setAttribute('viewBox', '0 0 200 200');
  svg.setAttribute('class', 'w-full max-w-[200px]');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', 'A big arrow to turn');
  const ring = document.createElementNS(SVGNS, 'circle');
  for (const [k, v] of Object.entries({ cx: '100', cy: '100', r: '92', fill: '#F8FAFC', stroke: '#E2E8F0', 'stroke-width': '3' })) ring.setAttribute(k, v);
  const spin = arrowGroup(0, '#3B82F6');
  spin.style.transformOrigin = '100px 100px';
  spin.style.transition = 'transform 0.45s ease';
  svg.append(ring, spin);
  const turnOut = outEl('turn-verdict', 'Tap a button to turn the arrow. It points up now.');
  const turn = (delta: number, text: string) => {
    total += delta;
    spin.style.transform = `rotate(${total}deg)`;
    turnOut.textContent = `${text} The arrow points ${dirName(total)}.`;
    ctx.sfx.tick();
    speak(turnOut.textContent);
  };
  const turnCard = h('div', { class: `${CARD} border-sky-100` }, h('div', { class: TITLE, text: 'Turn the arrow' }), svg,
    h('div', { class: 'flex flex-wrap justify-center gap-2' },
      button('¼ turn clockwise', () => turn(90, 'A quarter turn clockwise.'), CHIP, 'turn-quarter-cw'),
      button('¼ turn anticlockwise', () => turn(-90, 'A quarter turn anticlockwise.'), CHIP, 'turn-quarter-ccw')),
    h('div', { class: 'flex flex-wrap justify-center gap-2' },
      button('½ turn', () => turn(180, 'A half turn is 2 quarter turns.'), CHIP, 'turn-half'),
      button('Whole turn', () => turn(360, 'A whole turn is 4 quarter turns. It ends where it began.'), CHIP, 'turn-whole'),
      button('Start again', () => { total = 0; spin.style.transition = 'none'; spin.style.transform = 'rotate(0deg)'; void spin.getBoundingClientRect(); spin.style.transition = 'transform 0.45s ease'; turnOut.textContent = 'The arrow points up now.'; ctx.sfx.tick(); }, CHIP, 'turn-reset')),
    turnOut);

  const cards: HTMLElement[] = [turnCard];

  // Card 2 (grade 3): open an angle and compare it with a right angle.
  if (ctx.stage === 3) {
    let deg = 60;
    const box = h('div', { class: 'flex items-center justify-center gap-2 w-full' });
    const out = outEl('angle-verdict');
    const word = () => (deg < 90 ? 'smaller than a right angle' : deg === 90 ? 'a right angle' : 'bigger than a right angle');
    const paint = (announce: boolean) => {
      box.replaceChildren(
        h('div', { class: 'flex flex-col items-center flex-1 min-w-0' }, anglePicture(deg, 45), h('div', { class: TITLE, text: 'Your angle' })),
        h('div', { class: 'flex flex-col items-center flex-1 min-w-0' }, rightAngleCorner(), h('div', { class: TITLE, text: 'Right angle' })));
      out.textContent = deg === 90 ? 'It is a right angle! The same as a quarter turn and the corner of a square.' : `Your angle is ${word()}.`;
      if (announce) speak(out.textContent);
    };
    const set = (d: number) => { deg = Math.min(165, Math.max(15, deg + d)); paint(true); ctx.sfx.tick(); };
    paint(false);
    cards.push(h('div', { class: `${CARD} border-emerald-100` }, h('div', { class: TITLE, text: 'Compare with a right angle' }),
      h('p', { class: 'text-sm font-bold text-slate-600 text-center', text: 'Open and close the angle. Find when it is a right angle.' }), box,
      h('div', { class: 'flex items-center gap-2' }, button('Close it', () => set(-15), STEP, 'angle-down'), button('Open it', () => set(15), STEP, 'angle-up')), out));
  }

  const root = h('div', { class: 'flex flex-col gap-4 w-full min-w-0 max-w-[640px] mx-auto' }, ...cards, learnCard(LEARN[ctx.stage] ?? LEARN[2]!, showMeCard(ctx)));
  el.append(root);
  return { destroy: () => root.remove() };
}

/** Explore "Show me": plays the Challenge reveal on a fresh sample, then says how to work it out. */
function showMeCard(ctx: ToyContext): HTMLElement {
  const stageBox = h('div', { class: 'w-full min-w-0 flex flex-col items-center gap-2', role: 'showme-stage' });
  let view: View | null = null;
  let run = 0;
  let turn = 0;
  let samples = packOf<typeof anglesPack>(ctx).generateQuestions(ctx.stage, 4, Math.random);
  const play = () => {
    ctx.sfx.tick();
    const mine = ++run;
    view?.destroy(); view = null;
    stageBox.replaceChildren();
    if (turn > 0 && turn % samples.length === 0) samples = packOf<typeof anglesPack>(ctx).generateQuestions(ctx.stage, 4, Math.random);
    const q = samples[turn++ % samples.length];
    stageBox.append(h('p', { class: 'font-display text-lg font-bold text-slate-700 text-center', text: q.prompt }));
    void anglesEngine.demonstrate!(stageBox, q, ctx).then(v => {
      if (mine !== run) { v.destroy(); return; }
      view = v;
      const how = packOf<typeof anglesPack>(ctx).explain(q, q.target).how;
      stageBox.append(h('p', { class: 'text-center font-display text-base font-bold text-emerald-700', role: 'demo-result', text: how }));
      if (ctx.autoRead) say(ctx, how);
    });
  };
  return h('div', { class: 'bg-white rounded-3xl p-3 border-4 border-emerald-100 toy-card flex flex-col items-center gap-2 w-full', role: 'showme-card' },
    h('span', { class: TITLE, text: 'Watch how it works' }),
    button('▶️ Show me', play, 'bg-emerald-100 text-emerald-900 border-2 border-emerald-200 text-base', 'showme'),
    stageBox);
}

function renderBody(el: HTMLElement, q: AngleQuestion): { root: HTMLElement; box: HTMLElement } {
  const box = h('div', { class: 'w-full min-w-0' });
  const pic = q.view
    ? h('div', { class: 'flex items-center justify-center gap-2 w-full', role: 'angle-picture' }, pictureFor(q.view),
      q.view.type === 'angle' ? h('div', { class: 'flex flex-col items-center' }, rightAngleCorner(), h('div', { class: TITLE, text: 'Right angle' })) : null)
    : null;
  const root = h('div', { class: 'flex flex-col items-center gap-4 w-full min-w-0 max-w-[640px] mx-auto' }, pic, box);
  el.append(root);
  return { root, box };
}

function renderChallenge(el: HTMLElement, q: AngleQuestion, ctx: ToyContext): ChallengeView<string | null> {
  const { root, box } = renderBody(el, q);
  const cards = createChoiceCards(box, { options: q.options.map(o => ({ id: o, label: o })), onSelect: () => ctx.sfx.tick() });
  return { getAnswer: () => cards.selected(), reset: () => cards.reset(), destroy: () => root.remove() };
}

export const anglesEngine: ToyEngine<AngleQuestion, string | null> = {
  meta: {
    id: 'angles', subject: 'math', strand: 'geometry', stages: [2, 3], title: 'Angles & Turns', icon: '🔄',
    objective: 'Describe turns as whole, half and quarter, clockwise and anticlockwise, and compare an angle with a right angle.',
  },
  explore,
  renderChallenge,
  describeAnswer: (_q, answer) => (answer === null ? 'nothing yet' : answer),
  async demonstrate(el, q, ctx) {
    const { root, box } = renderBody(el, q);
    const cards = createChoiceCards(box, { options: q.options.map(o => ({ id: o, label: o })) });
    cards.setLocked(true);
    const view: View = { destroy: () => root.remove() };
    await sleep(400);
    if (!root.isConnected) return view;
    cards.highlight(q.target, 'correct');
    ctx.sfx.tick();
    if (ctx.autoRead) say(ctx, `This one: ${q.target}.`);
    await sleep(800);
    return view;
  },
};
