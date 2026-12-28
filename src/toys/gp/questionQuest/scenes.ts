// Question Quest as pop-up book scenes (approved mockup phase2-questionquest-popup.html). The picture is
// the button and the voice reads the words. Explore words live in the pack, drawings in art.ts.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { Explore1, Explore2, Explore3, ExploreAll, QuestAnswer, QuestQuestion } from '../../../packs/gp/questionQuest';
import { L, friend, ART } from '../../math/measureIt/art';
import type { Stage2D } from '../../math/measureIt/stage';
import {
  art, bubble, challenge, finisher, forever, hop, HOP, pic, popUp, press, only, scenePages, shake, word,
  type Art, type Page, type Play, type Scene,
} from '../whoseView/scenes';
import { C, CLOUD, DOOR, DROP, FISH, HEART, INK, line, POOL, SPROUT, SUN } from '../whoseView/art';
import { BASKET, BEE, BREAD, card, COW, DUCK, MILK, MOON, SNOW, TICK, TOPIC_ART, TREE } from './art';

/** Sentences lose their mark on the cards and balloons, so reading them never gives the answer away. */
const bare = (text: string) => text.replace(/[?.]$/, '');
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
const BUDDIES = ['Cat', 'Turtle', 'Elephant', 'Panda'];
const buddy = (name: string, mood = 'calm', k = 0.32) => friend(name, mood, k);
const read = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };
/** When the line is read aloud, wait long enough (by its length) for the voice to finish it. */
const heard = (st: Stage2D, ctx: ToyContext, text: string) =>
  ctx.autoRead ? new Promise<void>(r => setTimeout(r, 1500 + text.length * 85)) : st.wait(1500);

// ---------- small moving pictures ----------
const swim = (st: Stage2D, e: Art) => forever(st, e.b, [{ translate: '-8px 0' }, { translate: '8px -3px' }], 900, { direction: 'alternate' });
const beat = (st: Stage2D, e: Art) => forever(st, e.b, [{ scale: '.8' }, { scale: '1.15' }], 600, { direction: 'alternate' });
const rise = (st: Stage2D, e: Art, ms = 1400) => forever(st, e.b, [{ translate: '0 8px', opacity: 0 }, { opacity: 1 }, { translate: '0 -14px', opacity: 0 }], ms);
const fall = (st: Stage2D, e: Art, ms = 1300, delay = 0) => forever(st, e.b, [{ translate: '0 -10px', opacity: 0 }, { opacity: 1 }, { translate: '0 14px', opacity: 0 }], ms, { delay });
const rock = (st: Stage2D, e: Art, d = 8, ms = 500) => forever(st, e.b, [{ rotate: `${-d}deg` }, { rotate: `${d}deg` }], ms, { direction: 'alternate' });
const flake = (st: Stage2D, c: Element, x: number, y: number, delay = 0) => fall(st, art(st, c, line('M-6 0 H6 M0 -6 V6 M-4 -4 L4 4 M-4 4 L4 -4', '#4fb3ea', 2), x, y), 1300, delay);
const zz = (st: Stage2D, c: Element, x: number, y: number) => rise(st, art(st, c, `<text font-size="20" fill="${INK}">z z</text>`, x, y));
const cat = (st: Stage2D, c: Element, x: number, y: number, k = 0.3) => art(st, c, buddy('Cat', 'calm', k), x, y);
const elephant = (st: Stage2D, c: Element, x: number, y: number, k: number) => art(st, c, buddy('Elephant', 'calm', k), x, y);

// ---------- grade 1 Explore: the cat talks in pictures, the voice says the line ----------
interface Mark { say(st: Stage2D, c: Element): void; after(p: Page, c: Element, me: Art): void }
const MARKS: Record<string, Mark> = {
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

function askTell(page: Page, set: Explore1) {
  const { st, ctx, say, pip } = page;
  const tell = finisher(page, 200, 160);
  const scene = st.g(0, 0), strip = st.g(0, 0);
  let n = 0, locked = false, me: Art;
  const show = () => {
    const item = set.items[n];
    scene.replaceChildren();
    locked = false;
    me = art(st, scene, buddy('Cat', 'calm', 0.5), 112, 256);
    popUp(st, me.b);
    bubble(st, 214, 96, 290, 84, c => MARKS[item.id].say(st, c), 120, scene);
    els.forEach(e => press(e, false));
    say(set.short, `${item.text} ${set.long}`);
  };
  async function answer(i: number) {
    if (locked) return;
    const item = set.items[n], el = els[i];
    ctx.sfx.tick();
    press(el, true);
    locked = true;
    if ((i === 0) !== item.ask) {
      pip.mood('hmm');
      say(set.miss.short, set.miss.long);
      shake(st, el.b);
      await st.wait(900);
      if (!st.alive()) return;
      press(el, false);
      locked = false;
      return;
    }
    const mark = item.ask ? '?' : '.', reply = item.ask ? set.asked : set.told;
    pip.mood('happy');
    const stamp = art(st, scene, card(52, 52, '#ffcf3f', 26) + `<text y="${item.ask ? 12 : 4}" font-size="${item.ask ? 36 : 60}" fill="${INK}">${mark}</text>`, 368, 100);
    st.play(stamp.b, [{ scale: '3', opacity: 0 }, { scale: '1', opacity: 1 }], { duration: 450, easing: 'cubic-bezier(.3,1.8,.5,1)', fill: 'backwards' });
    if (item.ask) {
      const friendArt = art(st, scene, buddy('Panda', 'happy', 0.4), 336, 256);
      popUp(st, friendArt.b);
      hop(st, friendArt.b, 600);
    }
    MARKS[item.id].after(page, scene, me);
    say(reply.short, reply.long);
    await heard(st, ctx, reply.long);
    if (!st.alive()) return;
    popUp(st, art(st, strip, card(38, 38, '#e5f6ea', 19) + `<text y="${item.ask ? 9 : 2}" font-size="${item.ask ? 26 : 40}" fill="${INK}">${mark}</text>`, 120 + n * 46, 268, 0.8).b);
    if (++n < set.items.length) { pip.mood('calm'); show(); }
    else tell(set.done.short, set.done.long, true);
  }
  const els: Art[] = [set.ask, set.tell].map((name, i) => pic(st, i ? 300 : 160, 338, 116, 100, name, 'guess', () => { void answer(i); }, b => {
    art(st, b, card(108, 92, i ? '#fff1d8' : '#e5f6ea'));
    word(st, b, 0, i ? 10 : 20, i ? '.' : '?', i ? 90 : 60);
  }));
  show();
}

// ---------- grade 2 Explore: each balloon is a picture question, spoken when tapped ----------
const HEROES: Record<string, string> = { snow: SNOW, ducks: DUCK, cows: COW };
const BALLOONS: Record<string, (st: Stage2D, c: Element) => void> = {
  made: (st, c) => { art(st, c, CLOUD, -10, -10, 0.75); [-26, -6, 14].forEach((x, i) => flake(st, c, x, 16, i * 400)); art(st, c, SNOW, 38, 4, 0.7); },
  swim: (st, c) => { swim(st, art(st, c, DUCK, 0, -4, 0.9)); art(st, c, line('M-44 14 q11 -9 22 0 t22 0 t22 0 t22 0', '#4fb3ea', 4)); },
  eat: (st, c) => { rock(st, art(st, c, COW, -22, -2, 0.85), 9, 600); art(st, c, SPROUT, 28, 4, 1.1); },
  cold: (st, c) => { rock(st, art(st, c, SNOW, -20, 0, 0.85), 7, 120); flake(st, c, 22, -6); flake(st, c, 40, 6, 500); },
  fly: (st, c) => {
    const d = art(st, c, DUCK, -4, 0, 0.85);
    forever(st, d.b, [{ translate: '-14px 8px', rotate: '0deg' }, { translate: '14px -10px', rotate: '-14deg' }], 1100, { direction: 'alternate' });
    art(st, c, CLOUD, 34, -10, 0.35);
  },
  milk: (st, c) => { art(st, c, COW, -24, 0, 0.85); art(st, c, MILK, 28, 0, 0.9); fall(st, art(st, c, DROP, 28, -22, 0.5), 900); },
};

function balloons(page: Page, set: Explore2) {
  const { st, ctx, say, pip } = page;
  const tell = finisher(page, 200, 240);
  let active: number | null = null, found = 0;
  const count = set.topics.map(() => 0), heroes: Art[] = [];
  const tops: Art[] = set.topics.map((t, i) => pic(st, 80 + i * 120, 114, 108, 104, t.name, 'topic', () => {
    active = i;
    ctx.sfx.tick();
    only(tops, i);
    hop(st, heroes[i].b);
    say(t.name, `${set.all} ${t.name}.`);
  }, b => {
    art(st, b, card(102, 98, '#fff1d8', 49));
    heroes[i] = art(st, b, HEROES[t.id], 0, -8, 0.95);
    word(st, b, 0, 38, t.name, 17);
  }));
  const fill = ['#ffd9d4', '#fff1a8', '#e5f6ea', '#e7dcfb', '#d8efff', '#ffe3c2'];
  set.items.forEach((item, i) => {
    let done = false;
    const k = set.topics.findIndex(t => t.id === item.topic);
    const o: Art = pic(st, 108 + (i % 2) * 186, 232 + (i >> 1) * 76, 172, 70, bare(item.text), 'line', () => {
      if (done) return;
      if (active === null) { pip.mood('hmm'); return say(set.pickFirst.short, set.pickFirst.long); }
      ctx.sfx.tick();
      if (k !== active) {
        pip.mood('hmm');
        say(set.notThis, `${item.text} ${set.about} ${set.topics[k].name}.`);
        return shake(st, o.b);
      }
      done = true;
      found++;
      pip.mood('happy');
      st.play(heroes[k].b, [{ rotate: '0deg' }, { rotate: '360deg' }], { duration: 700 });
      const x = 80 + k * 120 - 18 + count[k]++ * 36;
      // the balloon floats up and turns into a heart under its picture
      void st.go(o, x, 180, { s: 0.14, ms: 900, delay: 700 }).then(() => {
        if (!st.alive()) return;
        o.remove();
        popUp(st, art(st, st.svg, HEART, x, 180, 0.9).b);
      });
      tell(set.yes, found === set.items.length ? `${item.text} ${set.done.long}` : item.text, found === set.items.length);
    }, b => {
      art(st, b, line('M0 30 q-8 8 0 14', '#8a5a34', 2) + card(166, 66, fill[i], 33));
      BALLOONS[item.id](st, art(st, b, '').b);
    });
    o.removeAttribute('aria-pressed');
    forever(st, o.b, [{ translate: '0 -3px' }, { translate: '0 3px' }], 1500 + i * 130, { direction: 'alternate' });
  });
  say(set.short, set.long);
}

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
  if (ctx.stage === 1) return scenePages(el, ctx, [['', '#c9ecf7', '#cfe3a4', 400, p => askTell(p, set[1])]]);
  if (ctx.stage === 2) return scenePages(el, ctx, [['', '#c9ecf7', '#cfe3a4', 500, p => balloons(p, set[2])]]);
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

/** Grade 1: four friends talk, tap the 2 who ask. */
function whoAsks(el: HTMLElement, q: Kind<'question'>, ctx: ToyContext): Answer {
  const right = (a: QuestAnswer) => Array.isArray(a) && a.length === q.targets.length && q.targets.every(t => a.includes(t));
  return challenge<QuestAnswer>(el, right, ctx, '#f7e4f0', '#cfe3a4', 440, q.prompt, s => {
    const { st, pip, busy } = s;
    const got: number[] = [];
    const els: Art[] = q.options.map((text, i) => pic(st, 104 + (i % 2) * 192, 82 + (i >> 1) * 156, 182, 144, bare(text), 'choice', () => {
      if (busy()) return;
      const n = got.indexOf(i);
      if (n >= 0) got.splice(n, 1);
      else { got.push(i); if (got.length > 2) got.shift(); }
      s.ctx.sfx.tick();
      els.forEach((e, j) => press(e, got.includes(j)));
      listen(s, 'Tap the 2 questions.', text);
    }, b => {
      art(st, b, card(176, 136));
      art(st, b, buddy(BUDDIES[i % BUDDIES.length], 'calm', 0.3), 0, 8);
      wrap(st, b, 0, 36, bare(text), 17, 17);
    }));
    popUp(st, art(st, st.svg, TOPIC_ART[q.topic], 230, 396, 1.1).b);
    word(st, st.svg, 310, 402, q.topic, 20);
    s.say('Tap a friend to listen.', q.prompt);
    const clear = () => { got.length = 0; els.forEach(e => press(e, false)); };
    return {
      has: () => got.length === 2,
      answer: () => got.map(i => q.options[i]),
      async act(correct, tries) {
        if (correct) { got.forEach(i => hop(st, els[i].b)); st.win(200, 220, pip); return; }
        pip.mood('hmm');
        got.filter(i => !q.targets.includes(q.options[i])).forEach(i => shake(st, els[i].b));
        if (tries >= 2) return;
        await st.wait(1600);
        clear();
        pip.mood('calm');
      },
      reset: clear,
    } satisfies Play<QuestAnswer>;
  });
}

/** Grade 2: one big picture, three friends each ask something. */
function whichFits(el: HTMLElement, q: Kind<'fits'>, ctx: ToyContext): Answer {
  return challenge<QuestAnswer>(el, a => a === q.target, ctx, '#f7efd6', '#e3c79a', 440, q.prompt, s => {
    const { st, pip, busy } = s;
    art(st, st.svg, card(150, 128, '#fff1d8', 64), 200, 76);
    popUp(st, art(st, st.svg, TOPIC_ART[q.topic], 200, 66, 1.6).b);
    word(st, st.svg, 200, 128, q.topic, 19);
    let got: number | null = null;
    const els: Art[] = q.options.map((text, i) => pic(st, 238, 188 + i * 84, 300, 76, bare(text), 'choice', () => {
      if (busy()) return;
      got = i;
      s.ctx.sfx.tick();
      only(els, i);
      listen(s, 'Which one fits?', text);
    }, b => {
      art(st, b, card(294, 70));
      art(st, b, buddy(BUDDIES[i % BUDDIES.length], 'calm', 0.27), -118, 31);
      wrap(st, b, 30, 6, bare(text), 18, 22);
    }));
    s.say('Tap a friend to listen.', q.prompt);
    const clear = () => { if (got !== null) press(els[got], false); got = null; };
    return {
      has: () => got !== null,
      answer: () => q.options[got!],
      async act(correct, tries) {
        const chosen = els[got!];
        if (correct) { hop(st, chosen.b); st.win(200, 210, pip); return; }
        pip.mood('hmm');
        shake(st, chosen.b);
        if (tries >= 2) return;
        await st.wait(1600);
        clear();
        pip.mood('calm');
      },
      reset: clear,
    } satisfies Play<QuestAnswer>;
  });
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
  if (q.kind === 'question') return whoAsks(el, q as Kind<'question'>, ctx);
  if (q.kind === 'fits') return whichFits(el, q as Kind<'fits'>, ctx);
  return buildQuestion(el, q as Kind<'open'>, ctx);
}
