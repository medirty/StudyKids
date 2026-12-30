// Source Sleuth as pop-up book scenes (approved mockup phase2-sourcesleuth-popup.html). The picture is
// the button and the voice reads the words. Explore words live in the pack, drawings in art.ts.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { Explore3, ExploreAll, SleuthAnswer, SleuthQuestion } from '../../../packs/gp/sourceSleuth';
import type { Stage2D } from '../../math/measureIt/stage';
import {
  art, bubble, challenge, finisher, forever, hop, HOP, pic, popUp, press, only, scenePages, shake, word,
  type Art, type Page, type Play, type Scene, type Topic,
} from '../whoseView/scenes';
import { C, CLOUD, DROP, HEART, LEAFY, line, P, POT } from '../whoseView/art';
import { card } from '../questionQuest/art';
import { wrap } from '../questionQuest/scenes';
import {
  BAKER, BREAD, DOC, FACT_ART, FISH_ART, FRIEND, GARDENER, PLANET,
  PROOF_ART, RAINBOW, SNOW, SWIM, TOPIC_PICTURE,
  VOLCANO, WARM_EGG, YES, type Pictured,
} from './art';

const read = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };

/** A paper card with a picture and a short label; the card itself is the button. */
export function tile(st: Stage2D, x: number, y: number, w: number, ht: number, [label, markup]: Pictured, name: string, role: string, fn: () => void, fill = '#fffdf7', k = 1, parent?: Element) {
  return pic(st, x, y, w, ht, name, role, fn, b => {
    art(st, b, card(w - 6, ht - 6, fill));
    art(st, b, markup, 0, -10, k);
    word(st, b, 0, ht / 2 - 12, label, 14);
  }, parent);
}
/** A mark that drops onto the page. */
export function stamp(st: Stage2D, parent: Element, markup: string, x: number, y: number, k = 1) {
  const s = art(st, parent, markup, x, y, k);
  st.play(s.b, [{ scale: '2.6', opacity: 0 }, { scale: '1', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.3,1.8,.5,1)', fill: 'backwards' });
  return s;
}
const rise = (st: Stage2D, e: Art, ms: number) => forever(st, e.b, [{ translate: '0 8px', opacity: 0 }, { opacity: 1 }, { translate: '0 -14px', opacity: 0 }], ms);
const fall = (st: Stage2D, e: Art, delay = 0) => forever(st, e.b, [{ translate: '0 -10px', opacity: 0 }, { opacity: 1 }, { translate: '0 14px', opacity: 0 }], 800, { delay });
const beat = (st: Stage2D, e: Art) => forever(st, e.b, [{ scale: '.8' }, { scale: '1.15' }], 600, { direction: 'alternate' });
const rock = (st: Stage2D, e: Art, d: number, ms: number) => forever(st, e.b, [{ rotate: `${-d}deg` }, { rotate: `${d}deg` }], ms, { direction: 'alternate' });

// ---------- grade 1 Explore drawings: a page of the book, or a person at work (grade1.ts) ----------
export const PAGES: Record<string, (st: Stage2D, c: Element) => void> = {
  volcano(st, c) {
    art(st, c, VOLCANO, 0, 8, 1.2);
    [-16, 0, 16].forEach((x, i) => rise(st, art(st, c, DROP.replace('#4fb3ea', '#ff8a3c'), x, -42), 800 + i * 200));
  },
  rainbow(st, c) {
    st.play(art(st, c, RAINBOW, 0, 0, 1.3).b, [{ scale: '0' }, { scale: '1' }], { duration: 900 });
    [-66, 66].forEach(x => art(st, c, CLOUD, x, 32, 0.7));
  },
  planets(st, c) {
    rock(st, art(st, c, PLANET, 0, 0, 1.6), 12, 1400);
    [[-80, -30], [76, 24], [60, -40]].forEach(([x, y], i) => beat(st, art(st, c, C(0, 0, 4 + i, '#ffe27a'), x, y)));
  },
};
export const PEOPLE: Record<string, { figure: string; work: (st: Stage2D, c: Element) => void }> = {
  doctor: { figure: DOC, work(st, c) { art(st, c, DOC, -50, 44, 1.7); beat(st, art(st, c, HEART, 40, -4, 2.4)); } },
  baker: {
    figure: BAKER,
    work(st, c) {
      art(st, c, BAKER, -60, 44, 1.6);
      st.play(art(st, c, BREAD, 44, 10, 1.8).b, [{ scale: '1 .35', translate: '0 16px' }, { scale: '1 1', translate: '0 0' }], { duration: 1800, fill: 'backwards' });
      rise(st, art(st, c, line('M0 8 q-8 -8 0 -16 t0 -16', '#c9a864', 4), 44, -40), 1400);
    },
  },
  gardener: {
    figure: GARDENER,
    work(st, c) {
      art(st, c, GARDENER, -60, 44, 1.6);
      art(st, c, POT, 44, 22, 1.5);
      st.play(art(st, c, LEAFY(true), 44, 22, 1.5).b, [{ scale: '.1' }, { scale: '1' }], { duration: 1600, fill: 'backwards' });
      [0, 1, 2].forEach(i => fall(st, art(st, c, DROP, 20 + i * 10, -46, 0.6), i * 200));
    },
  },
};

// ---------- grade 3 Explore, page 1: lay the website on the book, what both say lights up ----------
const SLOT = [[-36, -48], [36, -48], [-36, 44], [36, 44]];

function twoPages(page: Page, set: Explore3['sources']) {
  const { st, ctx, say, later } = page;
  const tell = finisher(page, 200, 250);
  st.svg.style.touchAction = 'none';
  let t = 0, done = false, drag: number | null = null, moved = false, title: SVGElement;
  type Item = { a: Art; both: boolean; slot: number };
  const put = (parent: Element, list: [string, number, boolean][]): Item[] =>
    list.map(([markup, slot, both]) => ({ a: art(st, parent, markup, SLOT[slot][0], SLOT[slot][1] + 14), both, slot }));
  const sheet = (parent: Element, fill: string, name: string) => {
    const paper = art(st, parent, card(172, 236, fill, 18));
    return { paper, name: word(st, parent, 0, -96, name, 19) };
  };
  const book = st.g(105, 250);
  sheet(book, '#fff1d8', set.book);
  const mine = put(book, [[SWIM, 0, true], [WARM_EGG, 1, true], [FISH_ART, 3, false]]);
  let paper: Art, theirs: Item[] = [];
  const web: Art = pic(st, 295, 250, 172, 236, set.slide, 'website', () => {
    if (moved) return;
    ctx.sfx.tick();
    settle(t < 0.5);
  }, b => {
    ({ paper, name: title } = sheet(b, '#d8efff', set.site));
    theirs = put(b, [[SWIM, 0, true], [WARM_EGG, 1, true], [SNOW, 2, false]]);
  });
  web.removeAttribute('aria-pressed');
  web.style.cursor = 'grab';
  let halos: Art[] = [];
  const at = () => 295 - 190 * t;
  function lay(x: number) {
    t = Math.max(0, Math.min(1, (295 - x) / 190));
    st.place(web, at(), 250);
    paper.style.opacity = String(1 - 0.75 * t);
    title.style.opacity = String(1 - t);
    [...mine, ...theirs].forEach(i => { if (!i.both) i.a.style.opacity = String(1 - 0.6 * t); });
    if (t < 1) { halos.forEach(h => h.remove()); halos = []; done = false; }
  }
  function join() {
    if (done || t < 1) return;
    done = true;
    mine.filter(i => i.both).forEach(i => {
      const [x, y] = SLOT[i.slot];
      const halo = art(st, book, '<circle r="34" fill="#ffe27a"/>', x, y + 14);
      book.insertBefore(halo, mine[0].a);
      halos.push(halo);
      beat(st, halo);
      st.play(i.a.b, HOP, { duration: 420, iterations: 2 });
    });
    tell(set.done.short, set.done.long, true);
  }
  function settle(together: boolean) {
    const from = at(), end = together ? 105 : 295;
    lay(end);
    st.play(web, [{ transform: `translate(${from}px,250px)` }, { transform: `translate(${end}px,250px)` }], { duration: 500, easing: 'ease-out' });
    if (together) later(520, join);
    else say(set.apart.short, set.apart.long);
  }
  /** Where on the page a finger is. */
  const fingerX = (e: PointerEvent) => {
    const m = st.svg.getScreenCTM?.();
    return m ? new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()).x : null;
  };
  web.addEventListener('pointerdown', e => {
    const x = fingerX(e as PointerEvent);
    if (x === null) return;
    drag = x - at();
    moved = false;
    web.setPointerCapture?.((e as PointerEvent).pointerId);
  });
  web.addEventListener('pointermove', e => {
    if (drag === null) return;
    const x = fingerX(e as PointerEvent)! - drag;
    if (Math.abs(x - at()) > 2) moved = true;
    lay(x);
  });
  const drop = () => {
    if (drag === null) return;
    drag = null;
    if (moved) settle(t > 0.5);
  };
  web.addEventListener('pointerup', drop);
  web.addEventListener('pointercancel', drop);
  say(set.intro.short, set.intro.long);
}

// ---------- grade 3 Explore, page 2: photos stay the same, talk changes ----------
function proofDays(page: Page, set: Explore3['proof']) {
  const { st, ctx, say, later } = page;
  const tell = finisher(page, 200, 230);
  let day = 0, said = 0, won = false;
  art(st, st.svg, card(372, 96, '#c98b52', 14), 200, 100);
  word(st, st.svg, 200, 68, set.board, 15);
  const photos = st.g(0, 0), pots = st.g(0, 0), talk = st.g(0, 0);
  const plant = (c: Element, x: number, y: number, k: number, grown: number) => {
    art(st, c, POT, x, y, k);
    if (grown) return art(st, c, LEAFY(true), x, y, k * (0.2 + grown * 0.16));
    art(st, c, C(0, 0, 3, '#8a5a34'), x, y - 3, k);
    return null;
  };
  const check = () => {
    if (!won && day === 5 && said > 1) { won = true; later(1800, () => tell(set.done.short, set.done.long, true)); }
  };
  const draw = () => {
    pots.replaceChildren();
    const leaves = plant(pots, 110, 268, 2, day);
    if (leaves) st.play(leaves.b, [{ scale: '.75' }, { scale: '1' }], { duration: 600, easing: 'cubic-bezier(.3,1.8,.5,1)' });
    plant(pots, 230, 268, 2, 0);
    word(st, pots, 110, 330, set.water, 16);
    word(st, pots, 230, 330, set.dry, 16);
  };
  const can: Art = pic(st, 100, 400, 120, 90, set.nextName, 'can', () => {
    if (day === 5) return;
    const today = ++day;
    ctx.sfx.tick();
    st.play(can.b, [{ rotate: '0deg' }, { rotate: '28deg' }, { rotate: '0deg' }], { duration: 600 });
    [0, 1, 2].forEach(i => {
      const d = art(st, st.svg, DROP, 100 + i * 10, 150, 0.7);
      d.classList.add('mi-ghost');
      st.play(d.b, [{ translate: '0 0' }, { translate: '0 80px' }], { duration: 600, delay: i * 100, fill: 'both' });
      later(650, () => d.remove());
    });
    later(600, () => {
      draw();
      const x = -4 + today * 68;
      popUp(st, art(st, photos, card(58, 56, '#fffdf7', 6), x, 104).b);
      plant(photos, x, 108, 0.55, today);
      word(st, photos, x, 142, `${set.day} ${today}`, 12);
    });
    say(`${set.day} ${day}`, day < 5 ? set.passed : set.grown);
    check();
  }, b => {
    art(st, b, P('M-28 -16 H18 V24 H-28Z', '#4fb3ea') + line('M-20 -16 Q-6 -40 10 -16', '#3a2a24', 5) + line('M18 -2 L40 -24', '#4fb3ea', 9), 0, 0, 1.1);
    word(st, b, 0, 42, set.next, 15);
  });
  can.removeAttribute('aria-pressed');
  const buddy: Art = pic(st, 320, 400, 100, 110, set.friendName, 'friend', () => {
    const line_ = set.says[said++ % set.says.length];
    ctx.sfx.tick();
    shake(st, buddy.b);
    talk.replaceChildren();
    bubble(st, 322, 200, 136, 80, c => wrap(st, c, 0, 4, line_, 17, 13), 0, talk);
    say(set.friendSays, line_);
    check();
  }, b => { art(st, b, FRIEND, 0, 30, 1.2); word(st, b, 0, 50, set.friend, 15); });
  buddy.removeAttribute('aria-pressed');
  draw();
  say(set.intro.short, set.intro.long);
}

export function sceneExplore(el: HTMLElement, ctx: ToyContext, set: ExploreAll): View {
  const topics: Topic[] = [[set[3].sources.tab, '#c9ecf7', '#cfe3a4', 500, p => twoPages(p, set[3].sources)], [set[3].proof.tab, '#c9ecf7', '#cfe3a4', 500, p => proofDays(p, set[3].proof)]];
  return scenePages(el, ctx, topics);
}

// ---------- Challenge ----------
type Kind<K> = SleuthQuestion & { kind: K };
type Answer = ChallengeView<SleuthAnswer>;

/** A tapped picture is heard at once: the voice reads what a young child cannot yet. */
function listen(s: Scene, short: string, long: string) {
  s.say(short, long);
  read(s.ctx, long);
}

/** Grade 3: the fact seen in both sources, or the best proof. */
function proofPick(el: HTMLElement, q: Kind<'twoSources' | 'proof'>, ctx: ToyContext): Answer {
  const both = q.kind === 'twoSources', pictures = both ? FACT_ART : PROOF_ART;
  return challenge<SleuthAnswer>(el, a => a === q.target, ctx, '#f7efd6', '#cfe3a4', 500, q.prompt, s => {
    const { st, pip, busy } = s;
    if (both) {
      q.lines.forEach((text, n) => {
        const name = n ? 'Website' : 'Book';
        const facts = Object.keys(FACT_ART).filter(f => text.includes(f)).sort((a, b) => text.indexOf(a) - text.indexOf(b));
        const o = pic(st, n ? 295 : 105, 128, 176, 232, name, 'source', () => {
          if (!busy()) listen(s, name, `${name} says: ${facts.join(' ')}`);
        }, b => {
          art(st, b, card(172, 228, n ? '#d8efff' : '#fff1d8'));
          word(st, b, 0, -90, name, 19);
          facts.forEach((f, k) => art(st, b, FACT_ART[f][1], 0, -36 + k * 96, 1.1));
        });
        o.removeAttribute('aria-pressed');
        popUp(st, o.b, n * 200);
      });
    } else {
      popUp(st, art(st, st.svg, FRIEND, 90, 196, 1.7).b);
      bubble(st, 268, 100, 190, 128, c => { art(st, c, TOPIC_PICTURE[q.topic], 0, 4, 1.2); }, 200);
      wrap(st, st.svg, 200, 236, `Mia: ${q.topic}`, 17, 34);
    }
    let got: number | null = null;
    const els: Art[] = q.options.map((text, i) => tile(st, 72 + i * 128, 346, 122, 150, pictures[text], text, 'choice', () => {
      if (busy()) return;
      got = i;
      s.ctx.sfx.tick();
      only(els, i);
      listen(s, both ? 'In both?' : 'Best proof?', text);
    }));
    s.say(both ? 'Which is in both?' : 'Which proof is best?', both ? `${q.prompt} Tap the book and the website to listen.` : q.prompt);
    const clear = () => { if (got !== null) press(els[got], false); got = null; };
    return {
      has: () => got !== null,
      answer: () => q.options[got!],
      async act(correct, tries) {
        const chosen = els[got!];
        if (correct) { stamp(st, chosen, YES, 42, -58); hop(st, chosen.b); st.win(200, 260, pip); return; }
        pip.mood('hmm');
        shake(st, chosen.b);
        if (tries >= 2) return;
        await st.wait(1600);
        clear();
        pip.mood('calm');
      },
      reset: clear,
    } satisfies Play<SleuthAnswer>;
  });
}

/** Grade 3 (grades 1 and 2 are in grade1.ts and grade2.ts). */
export function sceneChallenge(el: HTMLElement, q: SleuthQuestion, ctx: ToyContext): Answer {
  return proofPick(el, q as Kind<'twoSources' | 'proof'>, ctx);
}
