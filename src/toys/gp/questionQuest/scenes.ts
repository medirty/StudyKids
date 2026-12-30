// Question Quest as pop-up book scenes (approved mockup phase2-questionquest-popup.html). The picture is
// the button and the voice reads the words. Explore words live in the pack, drawings in art.ts.
// Grade 3 is played here; grade 1 (grade1.ts) and grade 2 (grade2.ts) share these drawings.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { Explore3, ExploreAll, QuestAnswer, QuestQuestion } from '../../../packs/gp/questionQuest';
import { L, friend, ART } from '../../math/measureIt/art';
import type { Stage2D } from '../../math/measureIt/stage';
import {
  art, bubble, challenge, finisher, forever, hop, HOP, pic, popUp, press, only, scenePages, shake, word,
  type Art, type Page, type Play, type Scene } from '../whoseView/scenes';
import { C, DOOR, DROP, FISH, HEART, INK, line, POOL, SUN } from '../whoseView/art';
import { BASKET, BEE, BREAD, card, MILK, MOON, SNOW, TICK, TOPIC_ART, TREE } from './art';

/** Sentences lose their mark on the cards and balloons, so reading them never gives the answer away. */
export const bare = (text: string) => text.replace(/[?.]$/, '');
/** Short lines of text on a paper card. */
export function wrap(st: Stage2D, parent: Element, x: number, y: number, text: string, size = 17, max = 16) {
  const rows = [''];
  for (const w of text.split(' ')) {
    const last = rows[rows.length - 1];
    if (last && `${last} ${w}`.length > max) rows.push(w);
    else rows[rows.length - 1] = last ? `${last} ${w}` : w;
  }
  rows.forEach((r, i) => word(st, parent, x, y + (i - (rows.length - 1) / 2) * (size + 3), r, size));
}
export const BUDDIES = ['Cat', 'Turtle', 'Elephant', 'Panda'];
export const buddy = (name: string, mood = 'calm', k = 0.32) => friend(name, mood, k);
export const read = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };
/** When the line is read aloud, wait long enough (by its length) for the voice to finish it. */
export const heard = (st: Stage2D, ctx: ToyContext, text: string) =>
  ctx.autoRead ? new Promise<void>(r => setTimeout(r, 1500 + text.length * 85)) : st.wait(1500);

// ---------- small moving pictures ----------
export const swim = (st: Stage2D, e: Art) => forever(st, e.b, [{ translate: '-8px 0' }, { translate: '8px -3px' }], 900, { direction: 'alternate' });
const beat = (st: Stage2D, e: Art) => forever(st, e.b, [{ scale: '.8' }, { scale: '1.15' }], 600, { direction: 'alternate' });
const rise = (st: Stage2D, e: Art, ms = 1400) => forever(st, e.b, [{ translate: '0 8px', opacity: 0 }, { opacity: 1 }, { translate: '0 -14px', opacity: 0 }], ms);
export const fall = (st: Stage2D, e: Art, ms = 1300, delay = 0) => forever(st, e.b, [{ translate: '0 -10px', opacity: 0 }, { opacity: 1 }, { translate: '0 14px', opacity: 0 }], ms, { delay });
export const rock = (st: Stage2D, e: Art, d = 8, ms = 500) => forever(st, e.b, [{ rotate: `${-d}deg` }, { rotate: `${d}deg` }], ms, { direction: 'alternate' });
const zz = (st: Stage2D, c: Element, x: number, y: number) => rise(st, art(st, c, `<text font-size="20" fill="${INK}">z z</text>`, x, y));
const cat = (st: Stage2D, c: Element, x: number, y: number, k = 0.3) => art(st, c, buddy('Cat', 'calm', k), x, y);
const elephant = (st: Stage2D, c: Element, x: number, y: number, k: number) => art(st, c, buddy('Elephant', 'calm', k), x, y);

// ---------- grade 1 Explore: the cat talks in pictures, the voice says the line ----------
interface Mark { say(st: Stage2D, c: Element): void; after(p: Page, c: Element, me: Art): void }
export const MARKS: Record<string, Mark> = {
  eat: {
    say(st, c) {
      cat(st, c, -70, 26);
      swim(st, art(st, c, FISH, 20, 0, 1.3));
      beat(st, art(st, c, C(0, 0, 4, '#8a5a34') + C(14, 0, 4, '#8a5a34') + C(28, 0, 4, '#8a5a34'), 62, 4));
    },
    after({ st, ctx, later }, c) {
      const f = art(st, c, FISH, 318, 190, 1.5);
      void st.go(f, 150, 222, { ms: 1100 });
      later(1100, () => { f.remove(); ctx.sfx.tick(); });
    },
  },
  milk: {
    say(st, c) {
      cat(st, c, -70, 26);
      beat(st, art(st, c, HEART, 0, 0, 1.4));
      art(st, c, MILK, 62, 0, 1.1);
    },
    after({ st }, c, me) {
      art(st, c, MILK, 190, 232, 1.3);
      st.play(me.b, [{ rotate: '0deg' }, { rotate: '16deg' }, { rotate: '0deg' }], { duration: 700, iterations: 3 });
      [0, 1, 2].forEach(i => rise(st, art(st, c, HEART, 96 + i * 24, 140, 0.6), 1200 + i * 250));
    },
  },
  sleep: {
    say(st, c) {
      cat(st, c, -70, 26);
      zz(st, c, -32, 0);
      rock(st, art(st, c, DOOR, 48, 2, 0.9), 5, 700);
    },
    after({ st, later }, c, me) {
      art(st, c, BASKET, 190, 238, 1.6);
      c.append(me);
      void st.go(me, 190, 238, { ms: 900 });
      later(900, () => zz(st, c, 216, 170));
    },
  },
  climb: {
    say(st, c) {
      const k = cat(st, c, -20, 26);
      art(st, c, TREE, 30, 2, 1.1);
      forever(st, k.b, [{ translate: '0 0' }, { translate: '26px -22px' }], 900, { direction: 'alternate' });
    },
    after({ st, later }, c, me) {
      art(st, c, TREE, 240, 200, 2.6);
      c.append(me);
      void st.go(me, 222, 190, { ms: 1100 });
      later(1100, () => hop(st, me.b));
    },
  },
};

// ---------- grade 3 Explore: the answer is one bead, or a whole string of pictures ----------
const water = (st: Stage2D, c: Element) => { fall(st, art(st, c, DROP, -8, 0, 1.4), 900); elephant(st, c, -70, 28, 0.3); };
const smallElephant = buddy('Elephant', 'happy', 0.22);
/** Per starter word: the pictures of the reply, then the little film shown with the question. */
const FILMS: Record<string, [beads: string[], film: (st: Stage2D, c: Element) => void]> = {
  What: [[DROP, POOL, DROP], water],
  Why: [[SUN, smallElephant, SNOW], (st, c) => { art(st, c, SUN, 54, 0, 0.8); rock(st, elephant(st, c, -20, 28, 0.3), 10, 220); }],
  How: [[`<g transform="translate(0 22) scale(.85)">${ART['🍎']}</g>`, smallElephant, DROP], (st, c) => {
    elephant(st, c, -40, 28, 0.3);
    art(st, c, ART['🍎'], 28, 26, 0.7);
    [0, 1, 2].forEach(i => rise(st, art(st, c, DROP, 56 + i * 14, 4, 0.5), 900 + i * 200));
  }],
  Do: [[TICK], (st, c) => { [-54, 0, 54].forEach((x, i) => forever(st, elephant(st, c, x, 28, 0.25).b, HOP, 700, { delay: i * 200 })); }],
  Are: [[TICK], (st, c) => { beat(st, elephant(st, c, -30, 30, 0.34)); art(st, c, buddy('Turtle', 'calm', 0.14), 48, 28); }],
  Can: [[TICK], (st, c) => { swim(st, elephant(st, c, 0, 24, 0.3)); art(st, c, line('M-60 22 q15 -10 30 0 t30 0 t30 0 t30 0', '#4fb3ea', 5)); }],
};

function starters(page: Page, set: Explore3) {
  const { st, ctx, say, pip, later } = page;
  const tell = finisher(page, 200, 200);
  let cur: number | null = null, locked = false;
  const tried = new Set<number>(), top = st.g(0, 0), answers = st.g(0, 0);
  const big = art(st, st.svg, buddy('Elephant', 'calm', 0.55), 200, 284);
  const signs: Art[] = set.starters.map((s, i) => pic(st, 80 + (i % 3) * 120, 320 + (i > 2 ? 66 : 0), 104, 58, s.word, 'starter', () => {
    if (locked) return;
    cur = i;
    ctx.sfx.tick();
    only(signs, i);
    top.replaceChildren();
    answers.replaceChildren();
    bubble(st, 214, 82, 300, 90, c => FILMS[s.word][1](st, c), 0, top);
    hop(st, big.b);
    say(set.guess.short, `${s.example} ${set.guess.long}`);
  }, b => {
    art(st, b, card(98, 52, '#fffdf7', 14));
    word(st, b, 0, 8, s.word, 23);
  }));
  async function guess(i: number) {
    if (locked) return;
    if (cur === null) return say(set.pickFirst);
    const s = set.starters[cur], beads = FILMS[s.word][0], el = guesses[i];
    ctx.sfx.tick();
    press(el, true);
    locked = true;
    if ((i === 1) !== s.open) {
      pip.mood('hmm');
      say(set.miss.short, set.miss.long);
      shake(st, el.b);
      await st.wait(900);
      if (!st.alive()) return;
      press(el, false);
      locked = false;
      return;
    }
    pip.mood('happy');
    answers.replaceChildren();
    st.play(big.b, [{ rotate: '-6deg' }, { rotate: '6deg' }, { rotate: '0deg' }], { duration: 500, iterations: 2 });
    const x0 = 200 - (beads.length - 1) * 48;
    if (beads.length > 1) art(st, answers, line(`M${x0} 172 H${x0 + (beads.length - 1) * 96}`, '#8a5a34', 4));
    beads.forEach((m, k) => {
      const y = m === smallElephant ? 24 : 0;
      popUp(st, art(st, answers, card(64, 58, s.open ? '#e5f6ea' : '#d8efff', 29) + `<g transform="translate(0 ${y}) scale(.9)">${m}</g>`, x0 + k * 96, 172).b, k * 450);
      later(k * 450, () => ctx.sfx.tick());
    });
    const long = `${s.reply} ${s.open ? set.manyNote : set.oneNote}`;
    say(s.open ? `${set.many}!` : `${set.one}!`, long);
    tried.add(cur);
    signs[cur].b.querySelector('rect')!.setAttribute('fill', s.open ? '#e5f6ea' : '#d8efff');
    await heard(st, ctx, long);
    if (!st.alive()) return;
    locked = false;
    press(el, false);
    if (tried.size === set.starters.length) tell(set.done.short, set.done.long, true);
  }
  const guesses: Art[] = [set.one, set.many].map((name, i) => pic(st, i ? 292 : 150, 470, 128, 92, name, 'guess', () => { void guess(i); }, b => {
    art(st, b, card(122, 86, i ? '#e5f6ea' : '#d8efff'));
    if (!i) { art(st, b, C(0, 0, 14, '#4fb3ea')); return; }
    art(st, b, line('M-42 0 H42', '#8a5a34', 4));
    [-42, -14, 14, 42].forEach(x => art(st, b, C(0, 0, 11, '#62c24c'), x, 0));
  }));
  say(set.short, set.long);
}

export function sceneExplore(el: HTMLElement, ctx: ToyContext, set: ExploreAll): View {
  return scenePages(el, ctx, [['', '#c9ecf7', '#cfe3a4', 530, p => starters(p, set[3])]]);
}

// ---------- Challenge ----------
type Kind<K> = QuestQuestion & { kind: K };
type Answer = ChallengeView<QuestAnswer>;

/** A tapped friend is heard at once: the voice reads what a young child cannot yet. */
function listen(s: Scene, short: string, long: string) {
  s.say(short, long);
  read(s.ctx, long);
}

/** Grade 3: build the question as a paper train. */
function buildQuestion(el: HTMLElement, q: Kind<'open'>, ctx: ToyContext): Answer {
  const real = bare(q.target).split(' ');
  // Three tiles a row: a long question needs a third row, so the page grows with it.
  const rows = Math.ceil(real.length / 3), top = 184 + rows * 62, height = top + rows * 62 + 28;
  const right = (a: QuestAnswer) => Array.isArray(a) && a.join(' ') === real.join(' ');
  return challenge<QuestAnswer>(el, right, ctx, '#f7efd6', '#cfe3a4', height, q.prompt, s => {
    const { st, pip, busy } = s;
    popUp(st, art(st, st.svg, TOPIC_ART[q.topic], 200, 64, 1.7).b);
    word(st, st.svg, 200, 132, q.topic, 19);
    const slot = (i: number): [number, number] => [72 + (i % 3) * 128, 170 + Math.floor(i / 3) * 62];
    const home = (i: number): [number, number] => [72 + (i % 3) * 128, top + Math.floor(i / 3) * 62];
    real.forEach((_, i) => art(st, st.svg, `<rect x="-58" y="-25" width="116" height="50" rx="12" fill="#fffdf7" opacity=".55" stroke="#8a5a34" stroke-width="2" stroke-dasharray="6 6"/>`, ...slot(i)));
    const placed: number[] = [];
    const lay = () => placed.forEach((w, n) => { void st.go(els[w], ...slot(n), { ms: 350 }); });
    const els: Art[] = q.words.map((w, i) => pic(st, ...home(i), 120, 54, w, 'tile', () => {
      if (busy()) return;
      const n = placed.indexOf(i);
      if (n >= 0) { placed.splice(n, 1); void st.go(els[i], ...home(i), { ms: 350 }); }
      else placed.push(i);
      s.ctx.sfx.tick();
      lay();
      listen(s, 'Tap the words in order.', w);
    }, b => {
      art(st, b, card(114, 48, '#fff1a8', 12));
      word(st, b, 0, 7, w, 21);
    }));
    els.forEach(e => e.removeAttribute('aria-pressed'));
    s.say('Tap the words in order.', q.prompt);
    const clear = () => { placed.splice(0).forEach(i => { void st.go(els[i], ...home(i), { ms: 350 }); }); };
    return {
      has: () => placed.length === q.words.length,
      answer: () => placed.map(i => q.words[i]),
      async act(correct, tries) {
        if (correct) {
          placed.forEach((i, n) => hop(st, els[i].b, n * 120));
          // the friend answers where the loose tiles were
          bubble(st, 200, top + 80, 340, 50, c => wrap(st, c, 0, 6, q.reply, 18, 36), 900);
          st.win(200, 200, pip);
          return;
        }
        pip.mood('hmm');
        placed.forEach(i => shake(st, els[i].b));
        if (tries >= 2) return;
        await st.wait(1600);
        clear();
        pip.mood('calm');
      },
      reset: clear,
    } satisfies Play<QuestAnswer>;
  });
}

export function sceneChallenge(el: HTMLElement, q: QuestQuestion, ctx: ToyContext): Answer {
  return buildQuestion(el, q as Kind<'open'>, ctx);
}
