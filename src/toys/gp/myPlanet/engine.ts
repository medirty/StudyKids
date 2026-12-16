import type { ChallengeView, ToyContext, ToyEngine, View } from '../../../core/types';
import type { myPlanetPack, PlanetAnswer, PlanetQuestion } from '../../../packs/gp/myPlanet';
import { packOf } from '../../../core/contentPack';
import { createChoiceCards } from '../../../ui/kit/choiceCards';
import { createDragSort } from '../../../ui/kit/dragSort';
import { tickCards } from '../sourceSleuth/engine';
import { h } from '../../../ui/dom';

export type { PlanetQuestion, PlanetAnswer };

type Pack = typeof myPlanetPack;
const say = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };
const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));
const WRAP = 'flex flex-col items-center gap-3 w-full min-w-0 max-w-[640px] mx-auto';
const BOX = 'font-display text-xl font-bold text-center bg-sand/40 rounded-2xl px-4 py-3';
const CHIP = 'toy-btn font-display font-bold rounded-2xl min-h-14 w-full px-4 py-2 bg-white border-4 border-sand text-lg cursor-pointer';
function pop(el: HTMLElement) { el.classList.remove('kit-pop'); void el.offsetWidth; el.classList.add('kit-pop'); }
const title = (t: string) => h('div', { class: 'font-display text-2xl font-bold text-ocean', text: t });
const verdictBox = (text: string, tall = 'min-h-14') => h('p', { class: `text-center text-lg font-bold ${tall} w-full`, role: 'verdict', attrs: { 'aria-live': 'polite' }, text });
const nextBtn = (text = 'Next ➡️') => h('button', { class: 'toy-btn font-display font-bold rounded-2xl min-h-14 px-6 bg-mint text-white text-lg cursor-pointer hidden', role: 'next', text, attrs: { type: 'button' } });

/** Grade 1: a scene, three feeling faces. Tap the face that fits, then the lesson appears. */
function exploreFaces(set: Pack['explore'][1], ctx: ToyContext): HTMLElement {
  let round = 0;
  const out = verdictBox(set.intro, 'min-h-16');
  const stage = h('div', { class: 'flex flex-col gap-3 w-full' });
  const next = nextBtn();
  const draw = () => {
    const r = set.rounds[round];
    next.classList.add('hidden');
    out.textContent = set.intro;
    const faces = set.faces.map(f => {
      const b = h('button', { class: `${CHIP} text-5xl`, role: 'line', text: f.label, attrs: { type: 'button', 'aria-label': f.id } });
      b.addEventListener('click', () => {
        if (stage.dataset.done) return;
        pop(b);
        if (f.id === r.face) {
          stage.dataset.done = '1';
          b.classList.replace('border-sand', 'border-mint');
          ctx.sfx.tick();
          out.textContent = `💡 ${r.learned}`;
          if (ctx.autoRead) say(ctx, r.learned);
          if (round === set.rounds.length - 1) { ctx.sfx.success(); ctx.celebrate(); } else next.classList.remove('hidden');
        } else {
          out.textContent = '🤔 Hmm, think about how it feels. Try another face.';
        }
      });
      return b;
    });
    delete stage.dataset.done;
    stage.replaceChildren(
      h('div', { class: 'text-6xl text-center', text: r.emoji, attrs: { 'aria-hidden': 'true' } }),
      h('p', { class: BOX, role: 'scene', text: r.scene }),
      h('div', { class: 'grid grid-cols-3 gap-2 w-full' }, ...faces));
  };
  next.addEventListener('click', () => { round++; draw(); });
  draw();
  return h('div', { class: WRAP }, title(set.title), stage, out, next);
}

/** Grade 2: tap a friend to see what they taught, then link it to my life by choosing the chip that fits. */
function exploreFriends(set: Pack['explore'][2], ctx: ToyContext): HTMLElement {
  const out = verdictBox(set.intro, 'min-h-16');
  const detail = h('div', { class: 'flex flex-col gap-2 w-full min-h-28', role: 'cards' });
  const done = new Set<number>();
  const show = (i: number) => {
    const f = set.friends[i];
    const chips = (i % 2 === 0 ? [f.fits, f.other] : [f.other, f.fits]).map(text => {
      const b = h('button', { class: CHIP, role: 'tick', text, attrs: { type: 'button' } });
      b.addEventListener('click', () => {
        if (done.has(i)) return;
        pop(b);
        if (text === f.fits) {
          done.add(i);
          b.classList.replace('border-sand', 'border-mint');
          ctx.sfx.tick();
          out.textContent = '🌟 Yes! You linked it to your own life.';
          if (ctx.autoRead) say(ctx, f.fits);
          if (done.size === set.friends.length) { ctx.sfx.success(); ctx.celebrate(); }
        } else {
          out.textContent = '🤔 Hmm, which one really helps in your life?';
        }
      });
      return b;
    });
    detail.replaceChildren(h('p', { class: BOX, role: 'scene', text: f.taught }), h('p', { class: 'text-center font-bold', text: f.ask }), ...chips);
    out.textContent = 'What did you learn? Pick the way to use it.';
    pop(detail);
    ctx.sfx.tick();
    if (ctx.autoRead) say(ctx, f.taught);
  };
  const friends = set.friends.map((f, i) => {
    const b = h('button', { class: CHIP, role: 'line', text: f.who, attrs: { type: 'button' } });
    b.addEventListener('click', () => show(i));
    return b;
  });
  return h('div', { class: WRAP }, title(set.title), h('div', { class: 'grid grid-cols-3 gap-2 w-full' }, ...friends), detail, out);
}

/** Grade 3: pick a topic, see the view before, tap to see it after learning, then choose one action. */
function exploreChange(set: Pack['explore'][3], ctx: ToyContext): HTMLElement {
  const out = verdictBox(set.intro, 'min-h-16');
  const detail = h('div', { class: 'flex flex-col gap-2 w-full min-h-28', role: 'cards' });
  const seen = new Set<number>();
  const start = (i: number) => {
    const t = set.topics[i];
    const after = h('button', { class: 'toy-btn font-display font-bold rounded-2xl min-h-14 w-full px-4 bg-mint text-white text-lg cursor-pointer', role: 'next', text: '🔄 After learning', attrs: { type: 'button' } });
    detail.replaceChildren(h('p', { class: BOX, role: 'link', text: t.before }), after);
    out.textContent = 'Now learn something new. Tap the button.';
    pop(detail);
    after.addEventListener('click', () => {
      after.remove();
      detail.append(h('p', { class: `${BOX} bg-emerald-50 border-4 border-mint`, role: 'link', text: t.after }),
        ...t.actions.map(a => {
          const b = h('button', { class: CHIP, role: 'tick', text: `🌍 ${a}`, attrs: { type: 'button' } });
          b.addEventListener('click', () => {
            b.classList.replace('border-sand', 'border-mint');
            pop(b);
            ctx.sfx.tick();
            out.textContent = `🌟 Great action: ${a}`;
            if (ctx.autoRead) say(ctx, a);
            seen.add(i);
            if (seen.size === set.topics.length) { ctx.sfx.success(); ctx.celebrate(); }
          });
          return b;
        }));
      out.textContent = 'My view changed! Choose one action to care for my world.';
      ctx.sfx.tick();
      if (ctx.autoRead) say(ctx, t.after);
    });
  };
  const chips = set.topics.map((t, i) => {
    const b = h('button', { class: CHIP, role: 'line', text: t.topic, attrs: { type: 'button' } });
    b.addEventListener('click', () => start(i));
    return b;
  });
  return h('div', { class: WRAP }, title(set.title), h('div', { class: 'grid grid-cols-3 gap-2 w-full' }, ...chips), detail, out);
}

function explore(el: HTMLElement, ctx: ToyContext): View {
  const ex = packOf<Pack>(ctx).explore;
  const root = ctx.stage === 1 ? exploreFaces(ex[1], ctx) : ctx.stage === 2 ? exploreFriends(ex[2], ctx) : exploreChange(ex[3], ctx);
  el.append(root);
  return { destroy: () => root.remove() };
}

function body(el: HTMLElement, q: PlanetQuestion): { root: HTMLElement; box: HTMLElement } {
  const box = h('div', { class: 'w-full min-w-0' });
  const lines = q.lines.map(l => h('p', { class: 'font-display text-lg font-bold bg-sand/40 rounded-2xl px-4 py-2 w-full text-center', text: l }));
  const root = h('div', { class: `${WRAP} gap-4` },
    h('div', { class: 'text-6xl', text: q.emoji, attrs: { 'aria-hidden': 'true' } }), ...lines, box);
  el.append(root);
  return { root, box };
}

function renderChallenge(el: HTMLElement, q: PlanetQuestion, ctx: ToyContext): ChallengeView<PlanetAnswer> {
  const { root, box } = body(el, q);
  if ('items' in q) {
    const sorter = createDragSort(box, { items: q.items, bins: q.bins, onDrop: () => ctx.sfx.tick(), tick: () => ctx.sfx.tick() });
    return { getAnswer: () => sorter.placed(), hasAnswer: () => Object.keys(sorter.placed()).length === q.items.length, reset: () => sorter.reset(), destroy: () => root.remove() };
  }
  if ('targets' in q) {
    const ticks = tickCards(box, q.options, () => ctx.sfx.tick());
    return { getAnswer: () => ticks.value(), hasAnswer: () => ticks.value().length > 0, reset: () => ticks.reset(), destroy: () => root.remove() };
  }
  const cards = createChoiceCards(box, { options: q.options.map(o => ({ id: o, label: o })), onSelect: () => ctx.sfx.tick() });
  return { getAnswer: () => cards.selected(), reset: () => cards.reset(), destroy: () => root.remove() };
}

export const myPlanetEngine: ToyEngine<PlanetQuestion, PlanetAnswer> = {
  meta: {
    id: 'myPlanet', subject: 'gp', stages: [1, 2, 3], title: 'My Planet', icon: '🌏',
    objective: {
      1: 'Say what I learned and how I felt, and what I would do differently.',
      2: 'Name what I learned from others and link it to my own life.',
      3: 'Say how my view changed and choose one action to care for my world.',
    },
  },
  explore,
  renderChallenge,
  describeAnswer: (q, answer) => {
    if (answer === null) return 'nothing yet';
    if (typeof answer === 'string') return answer;
    if (Array.isArray(answer)) return answer.length ? answer.join(' and ') : 'nothing yet';
    const n = Object.keys(answer).length;
    return n ? `${n} of ${'items' in q ? q.items.length : 0} cards sorted` : 'nothing yet';
  },
  async demonstrate(el, q, ctx) {
    const { root, box } = body(el, q);
    const view: View = { destroy: () => root.remove() };
    await sleep(400);
    if (!root.isConnected) return view;
    if ('items' in q) {
      box.append(h('div', { class: 'grid grid-cols-2 gap-3 w-full' }, ...q.bins.map(b =>
        h('div', { class: 'flex flex-col gap-2 rounded-2xl border-4 border-mint bg-emerald-50 p-2', role: 'demo-bin' },
          h('div', { class: 'font-display font-bold text-center text-base', text: `${b.emoji} ${b.label}` }),
          ...q.items.filter(i => q.correct[i.id] === b.id).map(i => h('div', { class: 'bg-white rounded-xl p-2 text-center font-display font-bold text-base', text: i.label }))))));
      ctx.sfx.tick();
      if (ctx.autoRead) say(ctx, q.note);
    } else if ('targets' in q) {
      const ticks = tickCards(box, q.options, () => {});
      for (const b of ticks.btns) b.disabled = true;
      for (const t of q.targets) ticks.on.add(t);
      ticks.paint();
      ctx.sfx.tick();
      if (ctx.autoRead) say(ctx, `These two: ${q.targets.join(' and ')}`);
    } else {
      const cards = createChoiceCards(box, { options: q.options.map(o => ({ id: o, label: o })) });
      cards.setLocked(true);
      cards.highlight(q.target, 'correct');
      ctx.sfx.tick();
      if (ctx.autoRead) say(ctx, `This one: ${q.target}`);
    }
    await sleep(800);
    return view;
  },
};
