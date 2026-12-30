// Grade 3 in mode main: the same pop-up pictures, laid out to the shape of the screen. Every drawing is
// made again from what the child did, so turning the device keeps it.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { Explore3, SleuthAnswer, SleuthQuestion } from '../../../packs/gp/sourceSleuth';
import { h } from '../../../ui/dom';
import { playExplore, type PlayTopic } from '../../math/count20/grade1';
import { fitted } from '../../math/measureIt/grade1';
import { createStage, type Stage2D } from '../../math/measureIt/stage';
import { guide } from '../../math/patterns/grade1';
import { room, speak } from '../myPlanet/grade1';
import { card } from '../questionQuest/art';
import { wrap } from '../questionQuest/scenes';
import { C, DROP, LEAFY, line, P, POT } from '../whoseView/art';
import { art, bubble, forever, hop, HOP, pic, popUp, press, only, shake, word, type Art } from '../whoseView/scenes';
import { FACT_ART, FISH_ART, FRIEND, PROOF_ART, SNOW, SWIM, TOPIC_PICTURE, WARM_EGG, YES } from './art';
import { stamp, tile } from './scenes';

type Say = (short: string, long?: string) => void;
const later = (st: Stage2D, ms: number, fn: () => void) => { void st.wait(ms).then(() => { if (st.alive()) fn(); }); };

// ---------- Explore, page 1: lay the website on the book, what both say lights up ----------
const SLOT = [[-36, -48], [36, -48], [-36, 44], [36, 44]];

function twoPages(st: Stage2D, ctx: ToyContext, say: Say, set: Explore3['sources']) {
  // What the child did is kept outside the drawing, so turning the device keeps it.
  let together = false, cheered = false;
  // Set by each drawing.
  let cheer: () => void = () => {};
  st.svg.style.touchAction = 'none';

  fitted(st, p => {
    const layer = room(st, p, '#c9ecf7', '#cfe3a4', { x: 12, y: 126, w: 376, h: 248, floor: 344 });
    let t = together ? 1 : 0, done = false, drag: number | null = null, moved = false, title: SVGElement;
    type Item = { a: Art; both: boolean; slot: number };
    const put = (parent: Element, list: [string, number, boolean][]): Item[] =>
      list.map(([markup, slot, both]) => ({ a: art(st, parent, markup, SLOT[slot][0], SLOT[slot][1] + 14), both, slot }));
    const sheet = (parent: Element, fill: string, name: string) => {
      const paper = art(st, parent, card(172, 236, fill, 18));
      return { paper, name: word(st, parent, 0, -96, name, 19) };
    };
    const book = st.g(105, 250, layer);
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
    }, layer);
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
      if (t < 1) { halos.forEach(o => o.remove()); halos = []; done = false; }
    }
    /** What both say lights up. */
    function glow() {
      if (done || t < 1) return false;
      done = true;
      mine.filter(i => i.both).forEach(i => {
        const [x, y] = SLOT[i.slot];
        const halo = art(st, book, '<circle r="34" fill="#ffe27a"/>', x, y + 14);
        book.insertBefore(halo, mine[0].a);
        halos.push(halo);
        forever(st, halo.b, [{ scale: '.8' }, { scale: '1.15' }], 600, { direction: 'alternate' });
        st.play(i.a.b, HOP, { duration: 420, iterations: 2 });
      });
      return true;
    }
    function settle(on: boolean) {
      together = on;
      const from = at(), end = on ? 105 : 295;
      lay(end);
      st.play(web, [{ transform: `translate(${from}px,250px)` }, { transform: `translate(${end}px,250px)` }], { duration: 500, easing: 'ease-out' });
      if (on) later(st, 520, () => { if (together) cheer(); });
      else say(set.apart.short, set.apart.long);
    }
    /** Where on the page a finger is. */
    const fingerX = (e: PointerEvent) => {
      const m = (layer as SVGGraphicsElement).getScreenCTM?.();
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
    const pip = guide(st, p);
    cheer = () => {
      if (!glow()) return;
      if (!cheered) { cheered = true; st.win(p.W / 2, p.H * 0.35, pip); ctx.sfx.success(); ctx.celebrate(); }
      say(set.done.short, set.done.long);
    };
    if (together) { lay(105); glow(); }
  });
  say(set.intro.short, set.intro.long);
}

// ---------- Explore, page 2: photos stay the same, talk changes ----------
// Upright: the board above the pots, the can and the friend below. Wide: they stand beside the pots.
const UPRIGHT = {
  frame: { x: 12, y: 48, w: 378, h: 408, floor: 340 },
  board: [200, 100], pots: [110, 230], potY: 268, can: [100, 400], buddy: [320, 400], talk: [322, 200],
} as const;
const WIDE = {
  frame: { x: 0, y: 2, w: 582, h: 288, floor: 238 },
  board: [230, 52], pots: [180, 300], potY: 222, can: [62, 214], buddy: [512, 216], talk: [510, 100],
} as const;

function proofDays(st: Stage2D, ctx: ToyContext, say: Say, set: Explore3['proof']) {
  let day = 0, said = 0, won = false, cheered = false;
  // Set by each drawing.
  let draw: (fresh?: boolean) => void = () => {}, chat: () => void = () => {}, cheer: () => void = () => {};
  const check = () => {
    if (!won && day === 5 && said > 1) { won = true; later(st, 1800, () => cheer()); }
  };

  fitted(st, p => {
    const at = p.tall ? UPRIGHT : WIDE;
    const layer = room(st, p, '#c9ecf7', '#cfe3a4', at.frame);
    const [bx, by] = at.board;
    art(st, layer, card(372, 96, '#c98b52', 14), bx, by);
    word(st, layer, bx, by - 32, set.board, 15);
    const photos = st.g(0, 0, layer), pots = st.g(0, 0, layer), talk = st.g(0, 0, layer);
    const plant = (c: Element, x: number, y: number, k: number, grown: number) => {
      art(st, c, POT, x, y, k);
      if (grown) return art(st, c, LEAFY(true), x, y, k * (0.2 + grown * 0.16));
      art(st, c, C(0, 0, 3, '#8a5a34'), x, y - 3, k);
      return null;
    };
    draw = fresh => {
      photos.replaceChildren();
      pots.replaceChildren();
      const leaves = plant(pots, at.pots[0], at.potY, 2, day);
      if (leaves && fresh) st.play(leaves.b, [{ scale: '.75' }, { scale: '1' }], { duration: 600, easing: 'cubic-bezier(.3,1.8,.5,1)' });
      plant(pots, at.pots[1], at.potY, 2, 0);
      word(st, pots, at.pots[0], at.potY + 62, set.water, 16);
      word(st, pots, at.pots[1], at.potY + 62, set.dry, 16);
      for (let n = 1; n <= day; n++) {
        const x = bx - 204 + n * 68;
        const photo = art(st, photos, card(58, 56, '#fffdf7', 6), x, by + 4);
        if (fresh && n === day) popUp(st, photo.b);
        plant(photos, x, by + 8, 0.55, n);
        word(st, photos, x, by + 42, `${set.day} ${n}`, 12);
      }
    };
    const can: Art = pic(st, at.can[0], at.can[1], 120, 90, set.nextName, 'can', () => {
      if (day === 5) return;
      day++;
      ctx.sfx.tick();
      st.play(can.b, [{ rotate: '0deg' }, { rotate: '28deg' }, { rotate: '0deg' }], { duration: 600 });
      [0, 1, 2].forEach(i => {
        const d = art(st, layer, DROP, at.pots[0] - 10 + i * 10, at.potY - 118, 0.7);
        d.classList.add('mi-ghost');
        st.play(d.b, [{ translate: '0 0' }, { translate: '0 80px' }], { duration: 600, delay: i * 100, fill: 'both' });
        later(st, 650, () => d.remove());
      });
      later(st, 600, () => draw(true));
      say(`${set.day} ${day}`, day < 5 ? set.passed : set.grown);
      check();
    }, b => {
      art(st, b, P('M-28 -16 H18 V24 H-28Z', '#4fb3ea') + line('M-20 -16 Q-6 -40 10 -16', '#3a2a24', 5) + line('M18 -2 L40 -24', '#4fb3ea', 9), 0, 0, 1.1);
      word(st, b, 0, 42, set.next, 15);
    }, layer);
    can.removeAttribute('aria-pressed');
    chat = () => {
      talk.replaceChildren();
      if (said) bubble(st, at.talk[0], at.talk[1], 136, 80, c => wrap(st, c, 0, 4, set.says[(said - 1) % set.says.length], 17, 13), 0, talk);
    };
    const buddy: Art = pic(st, at.buddy[0], at.buddy[1], 100, 110, set.friendName, 'friend', () => {
      const words = set.says[said++ % set.says.length];
      ctx.sfx.tick();
      shake(st, buddy.b);
      chat();
      say(set.friendSays, words);
      check();
    }, b => { art(st, b, FRIEND, 0, 30, 1.2); word(st, b, 0, 50, set.friend, 15); }, layer);
    buddy.removeAttribute('aria-pressed');
    draw();
    chat();
    const pip = guide(st, p);
    cheer = () => {
      if (!cheered) { cheered = true; st.win(p.W / 2, p.H * 0.35, pip); ctx.sfx.success(); ctx.celebrate(); }
      say(set.done.short, set.done.long);
    };
  });
  say(set.intro.short, set.intro.long);
}

export function grade3Explore(el: HTMLElement, ctx: ToyContext, set: Explore3): View {
  const topics: PlayTopic[] = [
    [set.sources.tab, (st, c, say) => twoPages(st, c, say, set.sources)],
    [set.proof.tab, (st, c, say) => proofDays(st, c, say, set.proof)],
  ];
  const page = playExplore(topics, ctx, text => speak(ctx, text));
  // Two topics share the whole tab row.
  page.el.querySelector<HTMLElement>('.mi-tabs')!.style.gridTemplateColumns = 'repeat(2, minmax(0, 1fr))';
  const root = h('div', { class: 'mi-root w-full min-w-0 max-w-[640px] mx-auto' }, page.el);
  el.append(root);
  return { destroy: () => { page.destroy(); root.remove(); } };
}

// ---------- Challenge: the fact seen in both sources, or the best proof ----------
type Pick = SleuthQuestion & { kind: 'twoSources' | 'proof' };

export function grade3Challenge(el: HTMLElement, q: Pick, ctx: ToyContext): ChallengeView<SleuthAnswer> {
  const both = q.kind === 'twoSources', pictures = both ? FACT_ART : PROOF_ART;
  // What the child did is kept outside the drawing, so turning the device keeps it.
  let got: number | null = null, busy = false, solved = false, tries = 0, acting: Promise<void> | undefined;
  const st = createStage();
  const out = h('p', { class: 'text-center font-display font-bold text-lg min-h-7', role: 'say', text: both ? 'Which is in both?' : 'Which proof is best?' });
  out.setAttribute('aria-live', 'polite');
  const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root), out);
  el.append(root);
  /** A tapped picture is heard at once: the voice reads what a young child cannot yet. */
  const listen = (short: string, long: string) => {
    out.textContent = short;
    void ctx.speech.speak(long).catch(() => {});
  };

  // Set by each drawing.
  let els: Art[] = [];
  let pip!: ReturnType<typeof guide>;
  let width = 400, height = 300;
  const paint = () => { if (got === null) els.forEach(e => press(e, false)); else only(els, got); };
  const cheer = () => { stamp(st, els[got!], YES, 42, -58); hop(st, els[got!].b); };

  fitted(st, p => {
    ({ W: width, H: height } = p);
    // Upright: the sources or Mia above the cards. Wide: the same, drawn closer together.
    const layer = room(st, p, '#f7efd6', '#cfe3a4', p.tall
      ? { x: 8, y: 8, w: 384, h: 416, floor: 340 }
      : { x: 8, y: 0, w: 384, h: 302, floor: 258 });
    if (both) {
      q.lines.forEach((text, n) => {
        const name = n ? 'Website' : 'Book';
        const facts = Object.keys(FACT_ART).filter(f => text.includes(f)).sort((a, b) => text.indexOf(a) - text.indexOf(b));
        const o = pic(st, n ? 295 : 105, p.tall ? 128 : 74, p.tall ? 176 : 120, p.tall ? 232 : 148, name, 'source', () => {
          if (!busy) listen(name, `${name} says: ${facts.join(' ')}`);
        }, b => {
          const g = st.el('g', { transform: `scale(${p.tall ? 1 : 0.62})` }, b);
          art(st, g, card(172, 228, n ? '#d8efff' : '#fff1d8'));
          word(st, g, 0, -90, name, p.tall ? 19 : 24);
          facts.forEach((f, k) => art(st, g, FACT_ART[f][1], 0, -36 + k * 96, 1.1));
        }, layer);
        o.removeAttribute('aria-pressed');
        popUp(st, o.b, n * 200);
      });
    } else {
      popUp(st, art(st, layer, FRIEND, p.tall ? 90 : 52, p.tall ? 196 : 112, p.tall ? 1.7 : 1.2).b);
      bubble(st, p.tall ? 268 : 196, p.tall ? 100 : 68, p.tall ? 190 : 170, p.tall ? 128 : 116, c => { art(st, c, TOPIC_PICTURE[q.topic], 0, 4, p.tall ? 1.2 : 1.05); }, 200, layer);
      wrap(st, layer, p.tall ? 200 : 338, p.tall ? 236 : 72, `Mia: ${q.topic}`, 17, p.tall ? 34 : 12);
    }
    els = q.options.map((text, i) => tile(st, 72 + i * 128, p.tall ? 346 : 226, 122, 150, pictures[text], text, 'choice', () => {
      if (busy) return;
      got = i;
      ctx.sfx.tick();
      paint();
      listen(both ? 'In both?' : 'Best proof?', text);
    }, '#fffdf7', 1, layer));
    paint();
    pip = guide(st, p);
    if (solved) cheer();
  });

  /** Check: the right card gets a tick; another shakes and, after a first try, the choice is cleared. */
  async function react(correct: boolean) {
    busy = true;
    pip.mood('calm');
    if (correct) {
      solved = true;
      cheer();
      st.win(width / 2, height * 0.35, pip);
      return;
    }
    tries++;
    pip.mood('hmm');
    shake(st, els[got!].b);
    if (tries >= 2) return;
    await st.wait(1600);
    if (!st.alive()) return;
    got = null;
    paint();
    pip.mood('calm');
    busy = false;
  }
  return {
    // Check calls this: the scene then shows what the child's answer does.
    getAnswer: () => {
      if (got === null) return null;
      const answer = q.options[got];
      acting = react(answer === q.target);
      return answer;
    },
    hasAnswer: () => got !== null,
    // Mode main: the verdict waits until the scene has reacted.
    settle: () => acting,
    reset: () => { got = null; busy = false; solved = false; tries = 0; acting = undefined; out.textContent = ''; paint(); pip.mood('calm'); },
    destroy: () => { st.destroy(); root.remove(); },
  };
}
