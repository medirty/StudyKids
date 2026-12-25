import type { ChallengeView, ToyContext, ToyEngine, View } from '../../../core/types';
import type { moodBoardPack, MoodBoardAnswer, MoodBoardQuestion } from '../../../packs/art/moodBoard';
import { packOf } from '../../../core/contentPack';
import { createDragSort } from '../../../ui/kit/dragSort';
import { createTiles } from '../../../ui/kit/tiles';
import { h } from '../../../ui/dom';

export type { MoodBoardQuestion, MoodBoardAnswer };

type Pack = typeof moodBoardPack;
// Voices read 🔴 as "red circle", so the voice gets the colour name only.
const COLOURS: Record<string, string> = { '🔴': 'red', '🟠': 'orange', '🟡': 'yellow', '🔵': 'blue', '🟢': 'green', '🟣': 'purple' };
const spoken = (text: string) => text.replace(/ ?([🔴🟠🟡🔵🟢🟣]+) ?/gu, (_, run: string) => `, ${[...run].map(c => COLOURS[c]).join(', ')}, `);
const say = (ctx: ToyContext, text: string) => { void ctx.speech.speak(spoken(text)).catch(() => {}); };
const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));
const WRAP = 'flex flex-col items-center gap-3 w-full min-w-0 max-w-[640px] mx-auto';
const CHIP = 'toy-btn font-display font-bold rounded-2xl min-h-14 w-full px-2 py-2 bg-white border-4 border-sand text-lg cursor-pointer';
const ROW = 'flex flex-wrap justify-center items-center gap-2 w-full min-h-20 rounded-3xl bg-white border-4 border-sand p-3';
const title = (t: string) => h('div', { class: 'font-display text-2xl font-bold text-ocean', text: t });
const verdictBox = (text: string) => h('p', { class: 'text-center text-lg font-bold min-h-14 w-full', role: 'verdict', attrs: { 'aria-live': 'polite' }, text });
const chip = (text: string, role: string) => h('button', { class: CHIP, role, text, attrs: { type: 'button', 'aria-pressed': 'false' } });
const press = (b: HTMLElement, on: boolean) => {
  b.setAttribute('aria-pressed', String(on));
  b.classList.toggle('border-mint', on);
  b.classList.toggle('border-sand', !on);
};

/** Says the fact, and finishes once. */
function teller(out: HTMLElement, done: string, ctx: ToyContext) {
  let finished = false;
  return (fact: string, complete: boolean) => {
    out.textContent = fact;
    if (ctx.autoRead) say(ctx, fact);
    if (complete && !finished) { finished = true; out.textContent += ` ${done}`; ctx.sfx.success(); ctx.celebrate(); }
  };
}

/** Grade 1: choose a subject and a feeling, the picture shows both. */
function explorePicture(set: Pack['explore'][1], ctx: ToyContext): HTMLElement {
  const out = verdictBox(set.intro);
  const tell = teller(out, set.done, ctx);
  const paper = h('div', { class: `${ROW} min-h-32 text-5xl`, role: 'paper' });
  const subjects = new Set<number>();
  const feelings = new Set<number>();
  let subject = -1;
  let feeling = -1;
  const draw = () => {
    paper.textContent = subject < 0 ? '' : set.subjects[subject].things;
    paper.style.background = feeling < 0 ? '' : set.feelings[feeling].paper;
    if (subject >= 0) subjects.add(subject);
    if (feeling >= 0) feelings.add(feeling);
    const fact = feeling >= 0 ? set.feelings[feeling].fact : `A ${set.subjects[subject].name.toLowerCase()} picture. How should it feel?`;
    tell(fact, subjects.size >= 2 && feelings.size === set.feelings.length);
  };
  const sBtns = set.subjects.map((s, i) => {
    const b = chip(`${s.emoji} ${s.name}`, 'line');
    b.addEventListener('click', () => { ctx.sfx.tick(); subject = i; sBtns.forEach((x, k) => press(x, k === i)); draw(); });
    return b;
  });
  const fBtns = set.feelings.map((f, i) => {
    const b = chip(`${f.emoji} ${f.name}`, 'tick');
    b.addEventListener('click', () => { ctx.sfx.tick(); feeling = i; fBtns.forEach((x, k) => press(x, k === i)); draw(); });
    return b;
  });
  return h('div', { class: WRAP }, title(set.title), h('div', { class: 'grid grid-cols-2 gap-2 w-full' }, ...sBtns),
    paper, h('div', { class: 'grid grid-cols-2 gap-2 w-full' }, ...fBtns), out);
}

/** Grade 2: one button walks through the plan, then tries the same idea in new ways. */
function explorePlan(set: Pack['explore'][2], ctx: ToyContext): HTMLElement {
  const out = verdictBox(set.intro);
  const tell = teller(out, set.done, ctx);
  const board = h('div', { class: 'grid grid-cols-2 gap-2 w-full min-h-52 content-start', role: 'cards' });
  let step = 0;
  const next = h('button', { class: 'toy-btn font-display font-bold rounded-2xl min-h-14 w-full px-4 bg-mint text-white text-lg cursor-pointer', role: 'next', text: set.button, attrs: { type: 'button' } });
  next.addEventListener('click', () => {
    if (step >= set.steps.length) return;
    const s = set.steps[step++];
    ctx.sfx.tick();
    board.append(h('div', { class: 'kit-pop flex items-center justify-center min-h-16 rounded-2xl bg-white border-4 border-sand font-display font-bold text-lg', text: s.card }));
    tell(s.fact, step === set.steps.length);
  });
  return h('div', { class: WRAP }, title(set.title), board, next, out);
}

/** Grade 3: combine an animal and a machine, then improve the sketch. */
function exploreDesign(set: Pack['explore'][3], ctx: ToyContext): HTMLElement {
  const out = verdictBox(set.intro);
  const tell = teller(out, set.done, ctx);
  const art = h('div', { class: 'leading-none', attrs: { 'aria-hidden': 'true' } });
  const paper = h('div', { class: `${ROW} min-h-40`, role: 'paper' }, art);
  const picked: (string | null)[] = [null, null];
  const on = set.fixes.map(() => false);
  const draw = () => {
    const [animal, machine] = picked.map(p => p?.split(' ')[0] ?? '');
    art.textContent = animal + machine;
    art.className = `leading-none ${on[0] ? 'text-7xl' : 'text-3xl'}`;
    art.style.filter = on[1] ? '' : 'grayscale(1)';
    paper.style.background = on[2] ? '#bfe3ff' : '';
  };
  const complete = () => picked.every(Boolean) && on.every(Boolean);
  const group = (items: string[], slot: number, role: string) => {
    const btns: HTMLElement[] = items.map((text, i) => {
      const b = chip(text, role);
      b.addEventListener('click', () => {
        ctx.sfx.tick(); picked[slot] = text; btns.forEach((x, k) => press(x, k === i)); draw();
        const [a, m] = picked.map(p => p?.split(' ')[1].toLowerCase());
        tell(a && m ? `A new design: the ${a} ${m}. Now make the sketch better.` : 'Now pick the other part.', complete());
      });
      return b;
    });
    return h('div', { class: 'grid grid-cols-3 gap-2 w-full' }, ...btns);
  };
  const fixes = set.fixes.map((f, i) => {
    const b = chip(f.name, 'fix');
    b.addEventListener('click', () => {
      ctx.sfx.tick(); on[i] = !on[i]; press(b, on[i]); draw();
      tell(on[i] ? f.fact : 'Tap again to compare.', complete());
    });
    return b;
  });
  draw();
  return h('div', { class: WRAP }, title(set.title), group(set.animals, 0, 'line'), group(set.machines, 1, 'tick'),
    paper, h('div', { class: 'grid grid-cols-3 gap-2 w-full' }, ...fixes), out);
}

function explore(el: HTMLElement, ctx: ToyContext): View {
  const ex = packOf<Pack>(ctx).explore;
  const root = ctx.stage === 1 ? explorePicture(ex[1], ctx) : ctx.stage === 2 ? explorePlan(ex[2], ctx) : exploreDesign(ex[3], ctx);
  el.append(root);
  return { destroy: () => root.remove() };
}

function frame(el: HTMLElement, q: MoodBoardQuestion): { root: HTMLElement; box: HTMLElement } {
  const box = h('div', { class: 'w-full min-w-0' });
  const root = h('div', { class: `${WRAP} gap-4` }, h('div', { class: 'text-6xl', text: q.emoji, attrs: { 'aria-hidden': 'true' } }), box);
  el.append(root);
  return { root, box };
}

/** Picture-only cards. Nothing on a card names its bin. */
function sorter(box: HTMLElement, q: MoodBoardQuestion & { kind: 'feel' | 'subject' }, tick: () => void) {
  const sort = createDragSort(box, {
    items: q.cards.map(c => ({ id: c.id, label: c.emoji })),
    bins: q.bins,
    onDrop: () => {},
    tick,
  });
  box.querySelectorAll<HTMLElement>('[data-role="sort-item"] span').forEach(s => s.classList.add('text-4xl'));
  return sort;
}

/** Two ticks at most; a third tick swaps out the oldest one. */
function ticker(box: HTMLElement, options: string[], tick: () => void) {
  const chosen: string[] = [];
  let locked = false;
  const btns: HTMLElement[] = options.map(o => {
    const b = chip(o, 'tick');
    b.addEventListener('click', () => {
      if (locked) return;
      const at = chosen.indexOf(o);
      if (at >= 0) chosen.splice(at, 1);
      else { chosen.push(o); if (chosen.length > 2) chosen.shift(); }
      tick();
      paint();
    });
    return b;
  });
  const paint = () => btns.forEach((b, i) => press(b, chosen.includes(options[i])));
  box.append(h('div', { class: 'grid grid-cols-2 gap-2 w-full' }, ...btns));
  return {
    value: () => [...chosen],
    reset: () => { chosen.length = 0; paint(); },
    fill: (values: string[]) => { chosen.splice(0, chosen.length, ...values); paint(); locked = true; },
  };
}

function renderChallenge(el: HTMLElement, q: MoodBoardQuestion, ctx: ToyContext): ChallengeView<MoodBoardAnswer> {
  const { root, box } = frame(el, q);
  const tick = () => ctx.sfx.tick();
  if (q.kind === 'feel' || q.kind === 'subject') {
    const sort = sorter(box, q, tick);
    return { getAnswer: () => sort.placed(), hasAnswer: () => Object.keys(sort.placed()).length === q.cards.length, reset: () => sort.reset(), destroy: () => { sort.destroy(); root.remove(); } };
  }
  if (q.kind === 'plan' || q.kind === 'ways') {
    const tiles = createTiles(box, { tiles: q.tiles, slots: q.order.length, onTileTap: tick });
    return { getAnswer: () => tiles.value(), hasAnswer: () => tiles.value().length === q.order.length, reset: () => tiles.reset(), destroy: () => root.remove() };
  }
  const ticks = ticker(box, q.options, tick);
  return { getAnswer: () => ticks.value(), hasAnswer: () => ticks.value().length === q.right.length, reset: () => ticks.reset(), destroy: () => root.remove() };
}

export const moodBoardEngine: ToyEngine<MoodBoardQuestion, MoodBoardAnswer> = {
  meta: {
    id: 'moodBoard', subject: 'art', stages: [1, 2, 3], title: 'Mood Board', icon: '🖼️',
    objective: {
      1: 'Choose colours to show a feeling, and choose a subject for my own art.',
      2: 'Plan a picture before making it, and try one idea in more than one way.',
      3: 'Combine two ideas into one design, and improve a design from a sketch.',
    },
  },
  explore,
  renderChallenge,
  describeAnswer: (q, answer) => {
    if (answer === null) return 'nothing yet';
    if (Array.isArray(answer)) return answer.length ? answer.join(', ') : 'nothing yet';
    if (q.kind !== 'feel' && q.kind !== 'subject') return 'nothing yet';
    const placed = q.cards.flatMap(c => (answer[c.id] ? [`${COLOURS[c.emoji] ?? c.emoji} in ${q.bins.find(b => b.id === answer[c.id])!.label}`] : []));
    return placed.length ? placed.join(', ') : 'nothing yet';
  },
  async demonstrate(el, q, ctx) {
    const { root, box } = frame(el, q);
    const view: View = { destroy: () => root.remove() };
    await sleep(400);
    if (!root.isConnected) return view;
    if (q.kind === 'feel' || q.kind === 'subject') {
      const sort = sorter(box, q, () => {});
      for (const c of q.cards) {
        box.querySelector<HTMLElement>(`[data-role="sort-item"][data-id="${c.id}"]`)!.click();
        box.querySelector<HTMLElement>(`[data-role="sort-bin"][data-id="${c.bin}"]`)!.click();
      }
      sort.setLocked(true);
    } else if (q.kind === 'plan' || q.kind === 'ways') {
      const tiles = createTiles(box, { tiles: q.tiles, slots: q.order.length });
      tiles.fill(q.order);
      tiles.setLocked(true);
    } else {
      ticker(box, q.options, () => {}).fill(q.right);
    }
    if (ctx.autoRead) say(ctx, q.note);
    ctx.sfx.tick();
    await sleep(800);
    return view;
  },
};
