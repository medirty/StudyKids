// Grade 1 in mode main: the pop-up page takes the shape of the screen. Every drawing is made again from
// what the child did, so turning the device keeps it.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { Explore1, SleuthAnswer, SleuthQuestion } from '../../../packs/gp/sourceSleuth';
import { button, h } from '../../../ui/dom';
import { fitted } from '../../math/measureIt/grade1';
import { createStage, type Piece, type Stage2D } from '../../math/measureIt/stage';
import { art, hop, HOP, pic, popUp, press, shake, word, type Art } from '../whoseView/scenes';
import { card } from '../questionQuest/art';
import { BOOK, HELPER, KID_ME, QUESTION_ART, SHELF } from './art';
import { PAGES, PEOPLE, tile } from './scenes';

type Page = Parameters<Parameters<typeof fitted>[1]>[0];

const read = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };

/** The sky and floor reach the edges of the screen. Hoho stands behind, so he never covers a picture. */
function room(st: Stage2D, p: Page, sky: string) {
  const y = p.H - 80;
  st.el('rect', { ...p.all, fill: sky });
  st.el('path', { d: `M-900 ${y} H-10 Q100 ${y - 12} 200 ${y} T410 ${y - 4} H${p.W + 900} V${p.H + 900} H-900Z`, fill: '#cfe3a4' });
  st.el('rect', { ...p.all, fill: '#fffaf0', opacity: 0.45 });
  return st.hohoAt(34, p.H - 6, p.tall ? 0.45 : 0.55);
}

/** One layer of lw x lh in the middle of the page, as large as it fits. */
function layerOf(st: Stage2D, p: Page, lw: number, lh: number, edge: number) {
  const s = Math.min((p.W - 8) / lw, (p.H - 2 * edge) / lh);
  const tx = (p.W - lw * s) / 2, ty = (p.H - lh * s) / 2;
  return { layer: st.el('g', { transform: `translate(${tx} ${ty}) scale(${s})` }), at: (x: number, y: number): [number, number] => [tx + x * s, ty + y * s] };
}

/** The words under the picture, with the speaker that says them again. */
function sayRow(ctx: ToyContext, role: string, story: string, name: string) {
  const out = h('p', { class: 'text-center font-display font-bold text-lg', role });
  out.setAttribute('aria-live', 'polite');
  let spoken = story;
  const speak = () => read(ctx, spoken);
  const hear = button('🔊', speak, 'bg-white border-2 border-slate-300 text-xl rounded-full shrink-0', 'speak');
  hear.setAttribute('aria-label', name);
  const row = h('div', { class: 'flex items-center justify-center gap-2' }, out, hear);
  const show = (short: string, long = short) => { out.textContent = short; spoken = long || story; };
  return { row, show, speak };
}

// ---------- Explore: open the book, or watch a person work ----------
export function grade1Explore(el: HTMLElement, ctx: ToyContext, set: Explore1): View {
  const st = createStage();
  const words = sayRow(ctx, 'verdict', '', 'Hear it again');
  words.row.dataset.role = 'scene-say';
  let shown: { page?: string; person?: string } | null = null;
  const seen = new Set<string>();
  let n = 0, cheered = false;
  const say = (short: string, long: string) => {
    if (!st.alive()) return;
    words.show(short, long);
    if (ctx.autoRead) words.speak();
  };

  const holder = h('div', { class: 'mi-page' }, st.root);
  const explore = h('div', { class: 'mi-explore flex flex-col gap-2 w-full min-w-0' }, holder, words.row);
  const root = h('div', { class: 'mi-root w-full min-w-0 max-w-[640px] mx-auto' }, explore);
  el.append(root);

  fitted(st, p => {
    const hoho = room(st, p, '#c9ecf7');
    const { layer, at } = p.tall ? layerOf(st, p, 400, 412, 30) : layerOf(st, p, 575, 252, 30);
    // the card's middle is at (200,152) inside this group
    const stage: Piece = st.g(p.tall ? 0 : -30, p.tall ? -28 : -26, layer);
    const spots: [number, number][] = p.tall ? [[62, 346], [154, 346], [246, 346], [338, 346]] : [[405, 64], [520, 64], [405, 188], [520, 188]];

    const paint = () => {
      stage.replaceChildren();
      if (!shown) return void popUp(st, art(st, stage, KID_ME, 200, 196, 1.8).b);
      popUp(st, art(st, stage, card(330, 224, shown.page ? '#d8efff' : '#fff1d8', 26), 200, 152).b);
      const c = art(st, stage, '', 200, 150).b;
      if (shown.page) PAGES[shown.page](st, c); else PEOPLE[shown.person!].work(st, c);
    };
    const found = (key: string) => {
      seen.add(key);
      if (cheered || seen.size < set.people.length + 1) return;
      void st.wait(2600).then(() => {
        if (cheered || !st.alive()) return;
        cheered = true;
        st.win(...at(p.tall ? 200 : 170, p.tall ? 124 : 126), hoho);
        ctx.sfx.success();
        ctx.celebrate();
        say(set.done.short, set.done.long);
      });
    };

    const book: Art = pic(st, ...spots[0], 104, 120, set.open, 'book', () => {
      const page = set.pages[n++ % set.pages.length];
      ctx.sfx.tick();
      st.play(book.b, [{ rotate: '-8deg' }, { rotate: '8deg' }, { rotate: '0deg' }], { duration: 350 });
      shown = { page: page.id };
      paint();
      say(page.short, page.long);
      found('book');
    }, b => { art(st, b, BOOK, 0, -6, 1.6); word(st, b, 0, 54, set.book, 16); }, layer);
    book.removeAttribute('aria-pressed');
    set.people.forEach((person, i) => {
      const o: Art = pic(st, ...spots[i + 1], 86, 120, person.name, 'line', () => {
        ctx.sfx.tick();
        st.play(o.b, HOP, { duration: 400 });
        shown = { person: person.id };
        paint();
        say(person.name, person.long);
        found(person.id);
      }, b => { art(st, b, PEOPLE[person.id].figure, 0, 34, 1.15); word(st, b, 0, 54, person.name, 16); }, layer);
      o.removeAttribute('aria-pressed');
    });
    paint();
  });
  say(set.intro.short, set.intro.long);
  return { destroy: () => { st.destroy(); root.remove(); } };
}

// ---------- Challenge: each question goes to the shelf (look it up) or to a person (ask) ----------
type Where = SleuthQuestion & { kind: 'where' };

export function grade1Challenge(el: HTMLElement, q: Where, ctx: ToyContext): ChallengeView<SleuthAnswer> {
  const st = createStage();
  const words = sayRow(ctx, 'say', q.prompt, 'Hear the story');
  const say = (short: string, long = short) => { if (st.alive()) words.show(short, long); }; // Challenge never speaks on its own
  const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root), words.row);
  el.append(root);

  // What the child did is kept outside the drawing, so turning the device keeps it.
  const placed: Record<string, string> = {};
  let picked: number | null = null, busy = false, tries = 0, acting: Promise<void> | undefined;
  let els: Art[] = [], lay = () => {}, winner = () => {}, mood = (_: 'hmm' | 'calm') => {};

  fitted(st, p => {
    const hoho = room(st, p, '#f7e4f0');
    const { layer, at } = p.tall ? layerOf(st, p, 380, 545, 4) : layerOf(st, p, 705, 300, 4);
    const binX = p.tall ? [97, 283] : [450, 620], binY = p.tall ? 345 : 105;
    const home = (i: number): [number, number] => p.tall
      ? [97 + (i % 2) * 186, 60 + (i >> 1) * 122]
      : [86 + (i % 2) * 176, 88 + (i >> 1) * 124];
    q.bins.forEach((bin, k) => {
      const o = pic(st, binX[k], binY, 160, 184, bin.label, 'bin', () => {
        if (busy) return;
        if (picked === null) return say('Tap a picture first.');
        placed[q.items[picked].id] = bin.id;
        picked = null;
        ctx.sfx.tick();
        lay();
        say(Object.keys(placed).length === q.items.length ? 'Now check!' : bin.label);
      }, b => {
        art(st, b, card(156, 180, k ? '#fff1d8' : '#e5f6ea'));
        art(st, b, k ? `<g transform="translate(0 50) scale(1.9)">${HELPER}</g>` : SHELF, 0, -8);
        word(st, b, 0, 80, bin.label, 18);
      }, layer);
      o.removeAttribute('aria-pressed');
    });
    const spots: ([number, number] | null)[] = q.items.map(() => null);
    const cards: Art[] = q.items.map((item, i) => tile(st, ...home(i), 166, 114, QUESTION_ART[item.label], item.label, 'card', () => {
      if (busy) return;
      ctx.sfx.tick();
      if (placed[item.id]) { delete placed[item.id]; picked = null; lay(); } else picked = picked === i ? null : i;
      cards.forEach((e, j) => press(e, picked === j));
      say(QUESTION_ART[item.label][0], item.label);
      read(ctx, item.label); // a tapped picture is heard at once
    }, '#fffdf7', 1, layer));
    els = cards;
    /** Where each card belongs now: at home, or small under its bin. */
    const settle = (ms: number) => {
      const inBin: Record<string, number> = {};
      cards.forEach((e, i) => {
        press(e, picked === i);
        const bin = placed[q.items[i].id];
        const k = q.bins.findIndex(b => b.id === bin), count = bin ? inBin[bin] = (inBin[bin] ?? -1) + 1 : 0;
        const [x, y] = bin ? [binX[k] - 36 + (count % 2) * 72, binY + 123 + (count >> 1) * 46] : home(i);
        const s = bin ? 0.42 : 1;
        const was = spots[i];
        spots[i] = [x, y];
        if (!ms || !was) st.place(e, x, y, 0, s);
        else if (was[0] !== x || was[1] !== y) void st.go(e, x, y, { s, ms });
      });
    };
    lay = () => settle(450);
    winner = () => st.win(...at(p.tall ? 190 : 350, p.tall ? 230 : 130), hoho);
    mood = m => hoho.mood(m);
    settle(0);
  });
  say('Where is the answer?', 'Tap a picture, then tap the shelf to look it up, or the person to ask someone.');

  const right = () => q.items.every(i => placed[i.id] === q.correct[i.id]);
  const has = () => Object.keys(placed).length === q.items.length;
  async function act(correct: boolean) {
    if (correct) { els.forEach((e, i) => hop(st, e.b, i * 110)); winner(); return; }
    mood('hmm');
    const wrong = q.items.map((_, i) => i).filter(i => placed[q.items[i].id] !== q.correct[q.items[i].id]);
    wrong.forEach(i => shake(st, els[i].b));
    if (tries >= 2) return;
    await st.wait(1700);
    wrong.forEach(i => delete placed[q.items[i].id]);
    lay();
    mood('calm');
  }
  return {
    getAnswer: () => {
      if (!has()) return null;
      const answer = { ...placed }, correct = right();
      if (!correct) tries++;
      busy = true;
      mood('calm');
      // A first wrong try leaves a second one: unlock once the scene has finished.
      acting = act(correct).then(() => { if (!correct && tries < 2) busy = false; });
      return answer;
    },
    hasAnswer: has,
    // Mode main: the verdict waits until the scene has reacted.
    settle: () => acting,
    reset: () => {
      q.items.forEach(i => delete placed[i.id]);
      picked = null;
      lay();
      say('');
      mood('calm');
      busy = false;
    },
    destroy: () => { st.destroy(); root.remove(); },
  };
}
