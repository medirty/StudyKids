import type { ChallengeView, ToyContext, ToyEngine, View } from '../../../core/types';
import type { sourceSleuthPack, SleuthAnswer, SleuthQuestion } from '../../../packs/gp/sourceSleuth';
import { packOf } from '../../../core/contentPack';
import { createChoiceCards } from '../../../ui/kit/choiceCards';
import { createDragSort } from '../../../ui/kit/dragSort';
import { h } from '../../../ui/dom';

export type { SleuthQuestion, SleuthAnswer };

type Pack = typeof sourceSleuthPack;
const say = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };
const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));
const WRAP = 'flex flex-col items-center gap-3 w-full min-w-0 max-w-[640px] mx-auto';
const BTN = 'toy-btn font-display font-bold rounded-2xl min-h-14 w-full px-4 py-2 bg-white border-4 border-sand text-lg text-left cursor-pointer';
const strip = (t: string) => t.replace(/^\S+\s/, '');

function pop(el: HTMLElement) { el.classList.remove('kit-pop'); void el.offsetWidth; el.classList.add('kit-pop'); }
const title = (t: string) => h('div', { class: 'font-display text-2xl font-bold text-ocean', text: t });
const verdictBox = (text: string, tall = 'min-h-14') => h('p', { class: `text-center text-lg font-bold ${tall} w-full`, role: 'verdict', attrs: { 'aria-live': 'polite' }, text });

/** Grade 1: a question, three helpers. Tap them until you find the one that can really answer. */
function exploreHelpers(set: Pack['explore'][1], ctx: ToyContext): HTMLElement {
  let round = 0;
  const out = verdictBox(set.intro);
  const stage = h('div', { class: 'flex flex-col gap-3 w-full' });
  const next = h('button', { class: 'toy-btn font-display font-bold rounded-2xl min-h-14 px-6 bg-mint text-white text-lg cursor-pointer hidden', role: 'next', text: 'Next ➡️', attrs: { type: 'button' } });
  const draw = () => {
    const r = set.rounds[round];
    next.classList.add('hidden');
    out.textContent = set.intro;
    stage.replaceChildren(
      h('div', { class: 'text-6xl text-center', text: r.emoji, attrs: { 'aria-hidden': 'true' } }),
      h('p', { class: 'font-display text-xl font-bold text-center bg-sand/40 rounded-2xl px-4 py-3', role: 'ask', text: r.ask }),
      ...r.helpers.map(hp => {
        const b = h('button', { class: BTN, role: 'line', text: hp.label, attrs: { type: 'button' } });
        b.addEventListener('click', () => {
          out.textContent = hp.verdict;
          pop(b);
          b.classList.add(hp.good ? 'border-mint' : 'border-amber-toy');
          ctx.sfx.tick();
          if (ctx.autoRead) say(ctx, strip(hp.verdict));
          if (!hp.good) return;
          if (round === set.rounds.length - 1) { ctx.sfx.success(); ctx.celebrate(); } else next.classList.remove('hidden');
        });
        return b;
      }));
  };
  next.addEventListener('click', () => { round++; draw(); });
  draw();
  return h('div', { class: WRAP }, title(set.title), stage, out, next);
}

/** Grade 2: each source hides three clues. Tap a clue to check it; three ticks means we can trust it. */
function exploreClues(set: Pack['explore'][2], ctx: ToyContext): HTMLElement {
  const out = verdictBox(set.intro);
  const done = new Set<number>();
  const rows = set.sources.map((s, i) => {
    const open = new Set<number>();
    const row = h('div', { class: 'font-display font-bold rounded-2xl w-full px-4 py-3 bg-white border-4 border-sand text-lg flex flex-col gap-2', role: 'line' }, h('span', { text: s.text }));
    const chips = h('div', { class: 'flex flex-wrap gap-2', role: 'clues' });
    for (const [k, c] of set.clues.entries()) {
      const chip = h('button', { class: 'toy-btn text-base rounded-full px-3 py-2 min-h-12 bg-sky-100 border-2 border-sky-200 cursor-pointer', role: 'clue', text: `🔍 ${c}`, attrs: { type: 'button' } });
      chip.addEventListener('click', () => {
        if (open.has(k)) return;
        open.add(k);
        chip.textContent = `${s.clues[k] ? '✅' : '❌'} ${c}`;
        chip.className = `text-base rounded-full px-3 py-2 min-h-12 ${s.clues[k] ? 'bg-emerald-100' : 'bg-amber-100'}`;
        pop(chip);
        ctx.sfx.tick();
        if (open.size < set.clues.length) { out.textContent = s.clues[k] ? '👍 Good sign. Check the other clues.' : '🤔 A clue is missing. Check the rest.'; return; }
        const good = s.clues.every(Boolean);
        out.textContent = good ? '✅ Three ticks! A trusted source.' : '🤔 Be careful. Some clues are missing.';
        row.classList.replace('border-sand', good ? 'border-mint' : 'border-amber-toy');
        if (ctx.autoRead) say(ctx, `${strip(s.text)}. ${strip(out.textContent)}`);
        done.add(i);
        if (done.size === set.sources.length) { ctx.sfx.success(); ctx.celebrate(); }
      });
      chips.append(chip);
    }
    row.append(chips);
    return row;
  });
  return h('div', { class: WRAP }, title(set.title), ...rows, out);
}

/** Grade 3: tap a book fact, then a website fact. Matching facts are seen twice, so they are safer. */
function exploreMatch(set: Pack['explore'][3], ctx: ToyContext): HTMLElement {
  const out = verdictBox(set.intro, 'min-h-16');
  const shared = new Set(set.book.filter(f => set.site.includes(f)));
  const found = new Set<string>();
  let bookPick: HTMLElement | null = null;
  let sitePick: HTMLElement | null = null;
  const clear = () => { for (const b of [bookPick, sitePick]) b?.classList.remove('border-ocean'); bookPick = sitePick = null; };
  const col = (label: string, facts: string[], side: 'book' | 'site') => h('div', { class: 'flex flex-col gap-2 flex-1 min-w-0' },
    h('div', { class: 'font-display font-bold text-center', text: label }),
    ...facts.map(f => {
      const b = h('button', { class: 'toy-btn font-display font-bold rounded-2xl min-h-16 w-full px-3 py-2 bg-white border-4 border-sand text-base cursor-pointer', role: 'line', text: f, attrs: { type: 'button' } });
      b.addEventListener('click', () => {
        if (found.has(f)) return;
        const prev = side === 'book' ? bookPick : sitePick;
        prev?.classList.remove('border-ocean');
        b.classList.add('border-ocean');
        if (side === 'book') bookPick = b; else sitePick = b;
        ctx.sfx.tick();
        if (!bookPick || !sitePick) return;
        if (bookPick.textContent === sitePick.textContent) {
          const fact = bookPick.textContent ?? '';
          for (const x of [bookPick, sitePick]) { x.classList.remove('border-ocean'); x.classList.add('border-mint', 'bg-emerald-50'); pop(x); }
          found.add(fact);
          out.textContent = '✅ In both! When two sources agree, the fact is safer.';
          if (ctx.autoRead) say(ctx, strip(out.textContent));
          bookPick = sitePick = null;
          if (found.size === shared.size) { ctx.sfx.success(); ctx.celebrate(); }
        } else {
          out.textContent = '🤔 Different facts. Try another pair.';
          if (ctx.autoRead) say(ctx, strip(out.textContent));
          clear();
        }
      });
      return b;
    }));
  return h('div', { class: WRAP }, title(set.title),
    h('div', { class: 'flex gap-3 w-full' }, col('📘 Book', set.book, 'book'), col('💻 Website', set.site, 'site')), out);
}

function explore(el: HTMLElement, ctx: ToyContext): View {
  const ex = packOf<Pack>(ctx).explore;
  const root = ctx.stage === 1 ? exploreHelpers(ex[1], ctx) : ctx.stage === 2 ? exploreClues(ex[2], ctx) : exploreMatch(ex[3], ctx);
  el.append(root);
  return { destroy: () => root.remove() };
}

function frame(el: HTMLElement, q: SleuthQuestion): { root: HTMLElement; box: HTMLElement } {
  const box = h('div', { class: 'w-full min-w-0' });
  const lines = q.kind === 'twoSources' || q.kind === 'proof'
    ? q.lines.map(l => h('p', { class: 'font-display text-lg font-bold bg-sand/40 rounded-2xl px-4 py-2 w-full text-center', text: l })) : [];
  const root = h('div', { class: `${WRAP} gap-4` }, h('div', { class: 'text-6xl', text: q.emoji, attrs: { 'aria-hidden': 'true' } }), ...lines, box);
  el.append(root);
  return { root, box };
}

/** Grade 2: tick every source you trust. Each tap toggles; nothing shows which are right. */
export function tickCards(box: HTMLElement, options: string[], onTick: () => void) {
  const on = new Set<string>();
  const btns = options.map(o => {
    const b = h('button', { class: 'toy-btn font-display font-bold rounded-2xl min-h-14 w-full px-4 py-2 bg-white border-4 border-sand text-lg text-left cursor-pointer', role: 'tick', text: o, attrs: { type: 'button', 'aria-pressed': 'false' } });
    b.addEventListener('click', () => {
      if (on.has(o)) on.delete(o); else on.add(o);
      paint(); onTick();
    });
    return b;
  });
  const paint = () => btns.forEach((b, i) => {
    const sel = on.has(options[i]);
    b.setAttribute('aria-pressed', String(sel));
    b.textContent = `${sel ? '☑️' : '⬜'} ${options[i]}`;
    b.classList.toggle('border-ocean', sel);
    b.classList.toggle('border-sand', !sel);
  });
  paint();
  box.append(h('div', { class: 'flex flex-col gap-3 w-full' }, ...btns));
  return { value: () => options.filter(o => on.has(o)), reset: () => { on.clear(); paint(); }, btns, paint, on };
}

function renderChallenge(el: HTMLElement, q: SleuthQuestion, ctx: ToyContext): ChallengeView<SleuthAnswer> {
  const { root, box } = frame(el, q);
  if (q.kind === 'where') {
    const sorter = createDragSort(box, { items: q.items, bins: q.bins, onDrop: () => ctx.sfx.tick(), tick: () => ctx.sfx.tick() });
    return { getAnswer: () => sorter.placed(), hasAnswer: () => Object.keys(sorter.placed()).length === q.items.length, reset: () => sorter.reset(), destroy: () => root.remove() };
  }
  if (q.kind === 'trust') {
    const ticks = tickCards(box, q.options, () => ctx.sfx.tick());
    return { getAnswer: () => ticks.value(), hasAnswer: () => ticks.value().length > 0, reset: () => ticks.reset(), destroy: () => root.remove() };
  }
  const cards = createChoiceCards(box, { options: q.options.map(o => ({ id: o, label: o })), onSelect: () => ctx.sfx.tick() });
  return { getAnswer: () => cards.selected(), reset: () => cards.reset(), destroy: () => root.remove() };
}

export const sourceSleuthEngine: ToyEngine<SleuthQuestion, SleuthAnswer> = {
  meta: {
    id: 'sourceSleuth', subject: 'gp', stages: [1, 2, 3], title: 'Source Sleuth', icon: '🔎',
    objective: {
      1: 'Say where to find an answer: a book, a person or the internet.',
      2: 'Tell a trusted source from a doubtful one.',
      3: 'Collect facts from two sources and judge which gives better proof.',
    },
  },
  explore,
  renderChallenge,
  describeAnswer: (q, answer) => {
    if (answer === null) return 'nothing yet';
    if (typeof answer === 'string') return answer;
    if (Array.isArray(answer)) return answer.length ? answer.join(' and ') : 'nothing yet';
    const n = Object.keys(answer).length;
    return n ? `${n} of ${q.kind === 'where' ? q.items.length : 0} cards sorted` : 'nothing yet';
  },
  async demonstrate(el, q, ctx) {
    const { root, box } = frame(el, q);
    const view: View = { destroy: () => root.remove() };
    await sleep(400);
    if (!root.isConnected) return view;
    if (q.kind === 'where') {
      box.append(h('div', { class: 'grid grid-cols-2 gap-3 w-full' }, ...q.bins.map(b =>
        h('div', { class: 'flex flex-col gap-2 rounded-2xl border-4 border-mint bg-emerald-50 p-2', role: 'demo-bin' },
          h('div', { class: 'font-display font-bold text-center text-base', text: `${b.emoji} ${b.label}` }),
          ...q.items.filter(i => q.correct[i.id] === b.id).map(i => h('div', { class: 'bg-white rounded-xl p-2 text-center font-display font-bold text-base', text: i.label }))))));
      ctx.sfx.tick();
      if (ctx.autoRead) say(ctx, q.note);
    } else if (q.kind === 'trust') {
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
