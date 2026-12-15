import type { ChallengeView, Stage, ToyContext, ToyEngine, View } from '../../../core/types';
import type { MirrorQuestion, mirrorMovePack } from '../../../packs/math/mirrorMove';
import { packOf } from '../../../core/contentPack';
import { SHAPE_NAMES, SOLIDS, cellName, inSentence, hasSymmetry, mirrorDistance, reflectCell, turnCells, type Axis, type Cell } from './shared';
import { createChoiceCards } from '../../../ui/kit/choiceCards';
import { button, h } from '../../../ui/dom';
import { learnCard } from '../learnCard';
import { cellsPicture, foldPicture, mirrorGrid, petalsPicture, pictureFor, symPicture } from './draw';

export type { MirrorQuestion };

const LEARN: Record<Stage, string[]> = {
  1: [
    'Turning a shape does not change it. A turned arrow is still an arrow.',
    'Example: an L turned on its side is still an L.',
    'To check, turn the first shape in your mind. Does it fit the second?',
  ],
  2: [
    'A line of symmetry is a fold line. Both halves match exactly, like a butterfly.',
    'A line can go up and down or across. A shape can have both, one or none.',
    'Example: a heart has one line, up and down. Fold it and the halves match.',
    'A mirror makes a reflection on the other side, the same distance away.',
    'Turn a flower all the way round. Count how many times it looks the same.',
  ],
  3: [
    'A mirror line can be vertical (up and down) or horizontal (across).',
    'Vertical mirror: the dot stays in its row. 2 squares left lands 2 squares right.',
    'Horizontal mirror: the dot stays in its column. 1 square above lands 1 square below.',
    'A reflection is the same distance from the mirror as the dot, on the other side.',
    'Careful: the distance to the mirror must be the same.',
  ],
} as Record<Stage, string[]>;

const say = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };
const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));

const CARD = 'bg-white rounded-3xl p-3 border-4 toy-card flex flex-col gap-2 min-w-0 items-center';
const TITLE = 'text-xs font-extrabold uppercase tracking-wider text-slate-400';
const CHIP = 'bg-white border-2 border-slate-300 text-slate-700 !px-3 !min-h-10 text-sm';
const CHIP_ON = 'bg-sky-100 border-2 border-sky-400 text-sky-900 !px-3 !min-h-10 text-sm';
const OUT = 'font-display text-base font-bold text-ocean text-center min-h-8';
const AXIS_WORD: Record<Axis, string> = { vertical: 'up and down', horizontal: 'across' };

const SYM_SHAPES = [
  ['..#..', '.###.', '#####'], ['#####', '..#..', '..#..'], ['..#..', '..#..', '#####', '..#..', '..#..'],
  ['#..', '#..', '###'], ['#.#', '###', '#.#'], ['#.#.#', '#####'],
];

function explore(el: HTMLElement, ctx: ToyContext): View {
  const speak = (t: string) => { if (ctx.autoRead) say(ctx, t); };
  const outEl = (role: string, text = '') => { const o = h('div', { class: OUT, role, text }); o.setAttribute('aria-live', 'polite'); return o; };
  const cards: HTMLElement[] = [];

  if (ctx.stage === 1) {
    // Turn a shape: it stays the same shape.
    let name = SHAPE_NAMES[0], turns = 0;
    const pics = h('div', { class: 'flex items-end justify-center gap-4 w-full' });
    const out = outEl('turn-verdict');
    const chips = h('div', { class: 'flex flex-wrap justify-center gap-2' });
    const paint = (announce: boolean) => {
      pics.replaceChildren(
        h('div', { class: 'flex flex-col items-center flex-1 min-w-0' }, cellsPicture(SOLIDS[name], `The ${name}`), h('div', { class: TITLE, text: 'First' })),
        h('div', { class: 'flex flex-col items-center flex-1 min-w-0' }, cellsPicture(turnCells(SOLIDS[name], turns), `The ${name}, turned`, '#F59E0B'), h('div', { class: TITLE, text: 'Turned' })));
      chips.replaceChildren(...SHAPE_NAMES.map(n => button(n, () => { name = n; turns = 0; paint(true); ctx.sfx.tick(); }, n === name ? CHIP_ON : CHIP, `shape-${n}`)));
      out.textContent = turns % 4 === 0 ? `This is the ${inSentence(name)}. Tap Turn it to turn it round.` : `It is turned round, but it is still the ${inSentence(name)}. Turning does not change a shape.`;
      if (announce) speak(out.textContent);
    };
    paint(false);
    cards.push(h('div', { class: `${CARD} border-sky-100` }, h('div', { class: TITLE, text: 'Turn a shape' }), pics, chips,
      button('Turn it', () => { turns = (turns + 1) % 4; paint(true); ctx.sfx.tick(); }, CHIP, 'turn-it'), out));
  } else {
    // Fold a shape: is the line a line of symmetry?
    // Grade 2 folds the 4 plain shapes. Grade 3 also gets the trickier ones and sees both lines at once.
    const shapes = ctx.stage === 3 ? SYM_SHAPES : SYM_SHAPES.slice(0, 4);
    let shape = 0, line: Axis | null = null, foldAgain: (() => void) | null = null;
    const pic = h('div', { class: 'flex justify-center w-full min-h-[120px]' });
    const out = outEl('sym-verdict', 'Pick a line to test. Does the shape match when it is folded?');
    const bothEl = h('p', { class: 'text-sm font-bold text-slate-600 text-center', role: 'sym-both' });
    const lineBtns = h('div', { class: 'flex flex-wrap justify-center gap-2' });
    const paintSym = (announce: boolean) => {
      const rows = shapes[shape];
      if (ctx.stage === 3) {
        const mark = (a: Axis) => (hasSymmetry(rows, a) ? 'yes' : 'no');
        bothEl.textContent = `Both lines: up and down ${mark('vertical')}, across ${mark('horizontal')}.`;
      }
      if (line) {
        const f = foldPicture(rows, line);
        pic.replaceChildren(f.svg);
        foldAgain = () => { f.reset(); void f.svg.getBoundingClientRect(); f.play(); };
        setTimeout(() => { if (f.svg.isConnected) f.play(); }, 350);
      } else {
        pic.replaceChildren(symPicture(rows));
        foldAgain = null;
      }
      lineBtns.replaceChildren(
        button('Up and down line', () => { line = 'vertical'; paintSym(true); ctx.sfx.tick(); }, line === 'vertical' ? CHIP_ON : CHIP, 'sym-vertical'),
        button('Across line', () => { line = 'horizontal'; paintSym(true); ctx.sfx.tick(); }, line === 'horizontal' ? CHIP_ON : CHIP, 'sym-horizontal'));
      if (line) {
        const yes = hasSymmetry(rows, line);
        out.textContent = yes ? `Fold it along the ${AXIS_WORD[line]} line. Both halves match, so it is a line of symmetry.` : `Fold it along the ${AXIS_WORD[line]} line. The halves do not match, so it is not a line of symmetry.`;
        if (announce) speak(out.textContent);
      }
    };
    paintSym(false);
    cards.push(h('div', { class: `${CARD} border-emerald-100` }, h('div', { class: TITLE, text: 'Fold it' }), pic, lineBtns,
      button('Fold it again', () => { if (foldAgain) { foldAgain(); ctx.sfx.tick(); } }, CHIP, 'sym-fold'),
      ctx.stage === 3 ? bothEl : null,
      button('Next shape', () => { shape = (shape + 1) % shapes.length; line = null; out.textContent = 'Pick a line to test. Does the shape match when it is folded?'; paintSym(false); ctx.sfx.tick(); }, CHIP, 'sym-next'), out));

    // Mirror: tap a square and see its reflection.
    let axis: Axis = 'vertical', dot: Cell | null = null;
    const grid = h('div', { class: 'flex justify-center w-full' });
    const mOut = outEl('mirror-verdict', 'Tap a square. The mirror makes a reflection of it.');
    const axisBtns = h('div', { class: 'flex flex-wrap justify-center gap-2' });
    const paintMirror = (announce: boolean) => {
      const ghost = dot ? reflectCell(dot, axis) : null;
      grid.replaceChildren(mirrorGrid(axis, dot, ghost, cell => { dot = cell; paintMirror(true); ctx.sfx.tick(); }));
      if (ctx.stage === 3) {
        axisBtns.replaceChildren(
          button('Mirror up and down', () => { axis = 'vertical'; paintMirror(!!dot); ctx.sfx.tick(); }, axis === 'vertical' ? CHIP_ON : CHIP, 'mirror-vertical'),
          button('Mirror across', () => { axis = 'horizontal'; paintMirror(!!dot); ctx.sfx.tick(); }, axis === 'horizontal' ? CHIP_ON : CHIP, 'mirror-horizontal'));
      }
      if (dot && ghost) {
        const d = mirrorDistance(dot, axis);
        const stays = ctx.stage === 3 ? (axis === 'vertical' ? ' It stays in the same row.' : ' It stays in the same column.') : '';
        mOut.textContent = `${cellName(dot)} is ${d} square${d === 1 ? '' : 's'} from the mirror. Its reflection is ${d} square${d === 1 ? '' : 's'} on the other side: ${cellName(ghost)}.${stays}`;
        if (announce) speak(mOut.textContent);
      } else mOut.textContent = 'Tap a square. The mirror makes a reflection of it.';
    };
    paintMirror(false);
    const mirrorCard = h('div', { class: `${CARD} border-rose-100` }, h('div', { class: TITLE, text: 'Mirror' }), grid, ctx.stage === 3 ? axisBtns : null, mOut);

    if (ctx.stage === 2) {
      // Turn a flower: how many times does it look the same?
      let n = 3, k = 0;
      const flower = h('div', { class: 'flex justify-center w-full' });
      const fOut = outEl('petal-verdict');
      const chips = h('div', { class: 'flex flex-wrap justify-center gap-2' });
      let spin: SVGElement | null = null;
      const paintFlower = () => {
        const p = petalsPicture(n, 0, true);
        spin = p.spin;
        flower.replaceChildren(p.svg);
        chips.replaceChildren(...[2, 3, 4, 5, 6].map(x => button(`${x} petals`, () => { n = x; k = 0; paintFlower(); ctx.sfx.tick(); }, x === n ? CHIP_ON : CHIP, `petals-${x}`)));
        fOut.textContent = `The flower has ${n} petals. Tap Turn to the next match and follow the orange petal.`;
      };
      paintFlower();
      const next = () => {
        k += 1;
        if (k > n) { k = 1; if (spin) { spin.style.transition = 'none'; spin.style.transform = 'rotate(0deg)'; void spin.getBoundingClientRect(); } }
        if (spin) { spin.style.transition = 'transform 0.5s ease'; spin.style.transform = `rotate(${(k * 360) / n}deg)`; }
        fOut.textContent = k === n ? `A whole turn! It looked the same ${n} times.` : `It looks the same again. That is ${k} time${k === 1 ? '' : 's'}.`;
        ctx.sfx.tick();
        speak(fOut.textContent);
      };
      cards.push(h('div', { class: `${CARD} border-amber-100` }, h('div', { class: TITLE, text: 'Turn and repeat' }), flower, chips,
        button('Turn to the next match', next, CHIP, 'petal-next'), fOut));
    }
    cards.push(mirrorCard);
  }

  const root = h('div', { class: 'flex flex-col gap-4 w-full min-w-0 max-w-[640px] mx-auto' }, ...cards, learnCard(LEARN[ctx.stage] ?? LEARN[2], showMeCard(ctx)));
  el.append(root);
  return { destroy: () => root.remove() };
}

/** Explore "Show me": plays the Challenge reveal on a fresh sample, then says how to work it out. */
function showMeCard(ctx: ToyContext): HTMLElement {
  const stageBox = h('div', { class: 'w-full min-w-0 flex flex-col items-center gap-2', role: 'showme-stage' });
  let view: View | null = null;
  let run = 0;
  let turn = 0;
  let samples = packOf<typeof mirrorMovePack>(ctx).generateQuestions(ctx.stage, 4, Math.random);
  const play = () => {
    ctx.sfx.tick();
    const mine = ++run;
    view?.destroy(); view = null;
    stageBox.replaceChildren();
    if (turn > 0 && turn % samples.length === 0) samples = packOf<typeof mirrorMovePack>(ctx).generateQuestions(ctx.stage, 4, Math.random);
    const q = samples[turn++ % samples.length];
    stageBox.append(h('p', { class: 'font-display text-lg font-bold text-slate-700 text-center', text: q.prompt }));
    void mirrorMoveEngine.demonstrate!(stageBox, q, ctx).then(v => {
      if (mine !== run) { v.destroy(); return; }
      view = v;
      const how = packOf<typeof mirrorMovePack>(ctx).explain(q, q.target).how;
      stageBox.append(h('p', { class: 'text-center font-display text-base font-bold text-emerald-700', role: 'demo-result', text: how }));
      if (ctx.autoRead) say(ctx, how);
    });
  };
  return h('div', { class: 'bg-white rounded-3xl p-3 border-4 border-emerald-100 toy-card flex flex-col items-center gap-2 w-full', role: 'showme-card' },
    h('span', { class: TITLE, text: 'Watch how it works' }),
    button('▶️ Show me', play, 'bg-emerald-100 text-emerald-900 border-2 border-emerald-200 text-base', 'showme'),
    stageBox);
}

function renderBody(el: HTMLElement, q: MirrorQuestion, fold?: { play?: () => void }): { root: HTMLElement; box: HTMLElement } {
  const box = h('div', { class: 'w-full min-w-0' });
  const pics = pictureFor(q.view, { a: 'The first shape', b: 'The second shape' });
  if (fold && q.view.type === 'sym' && q.view.line) {
    const f = foldPicture(q.view.rows, q.view.line);
    pics[0] = f.svg;
    fold.play = f.play;
  }
  const caps = q.view.type === 'pair' ? ['First', 'Second'] : [];
  const pic = h('div', { class: 'flex items-end justify-center gap-4 w-full', role: 'mirror-picture' },
    ...pics.map((p, i) => h('div', { class: 'flex flex-col items-center flex-1 min-w-0' }, p, caps[i] ? h('div', { class: TITLE, text: caps[i] }) : null)));
  const root = h('div', { class: 'flex flex-col items-center gap-4 w-full min-w-0 max-w-[640px] mx-auto' }, pic, box);
  el.append(root);
  return { root, box };
}

function renderChallenge(el: HTMLElement, q: MirrorQuestion, ctx: ToyContext): ChallengeView<string | null> {
  const { root, box } = renderBody(el, q);
  const cards = createChoiceCards(box, { options: q.options.map(o => ({ id: o, label: o })), onSelect: () => ctx.sfx.tick() });
  return { getAnswer: () => cards.selected(), reset: () => cards.reset(), destroy: () => root.remove() };
}

export const mirrorMoveEngine: ToyEngine<MirrorQuestion, string | null> = {
  meta: {
    id: 'mirrorMove', subject: 'math', strand: 'geometry', stages: [1, 2, 3], title: 'Mirror & Move', icon: '🪞',
    objective: 'Spot turned shapes, find lines of symmetry, count repeats in a turn and reflect a point in a mirror line.',
  },
  explore,
  renderChallenge,
  describeAnswer: (_q, answer) => (answer === null ? 'nothing yet' : answer),
  async demonstrate(el, q, ctx) {
    const fold: { play?: () => void } = {};
    const { root, box } = renderBody(el, q, fold);
    const cards = createChoiceCards(box, { options: q.options.map(o => ({ id: o, label: o })) });
    cards.setLocked(true);
    const view: View = { destroy: () => root.remove() };
    await sleep(400);
    if (!root.isConnected) return view;
    fold.play?.();
    cards.highlight(q.target, 'correct');
    ctx.sfx.tick();
    if (ctx.autoRead) say(ctx, `This one: ${q.target}.`);
    await sleep(800);
    return view;
  },
};
