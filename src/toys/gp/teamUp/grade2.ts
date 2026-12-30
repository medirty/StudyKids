// Grade 2 in mode main: the same pop-up pictures, laid out to the shape of the screen. Every drawing is
// made again from what the child did, so turning the device keeps it.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { Explore2, TeamAnswer, TeamQuestion } from '../../../packs/gp/teamUp';
import { h } from '../../../ui/dom';
import { fitted } from '../../math/measureIt/grade1';
import { createStage, type Stage2D } from '../../math/measureIt/stage';
import { guide } from '../../math/patterns/grade1';
import { action, planetPages, speak, type Topic } from '../myPlanet/grade1';
import { card } from '../questionQuest/art';
import { tile } from '../sourceSleuth/scenes';
import { art, bubble, hop, only, pic, popUp, press, shake, word, type Art } from '../whoseView/scenes';
import {
  at, BIN_ART, block, DUCK, EAR, FIG, HEART, P, SCENES, SCRIBBLE, SORT_ART, SPEECH, txt, BUS,
} from './art';
import { paper } from './scenes';

type Page = Parameters<Parameters<typeof fitted>[1]>[0];
/** A box of the drawing (in its own units) that must be on screen, and where the floor runs through it. */
interface Frame { x: number; y: number; w: number; h: number; floor: number }

/** The free part of the page: Hoho keeps the bottom of an upright page, the left edge of a wide one. */
function space(p: Page) {
  return p.tall ? { x0: 6, x1: p.W - 6, y0: 40, y1: p.H - 62 } : { x0: 84, x1: p.W - 8, y0: 30, y1: p.H - 6 };
}
export const scaleOf = (p: Page, f: Frame) => {
  const a = space(p);
  return Math.min((a.x1 - a.x0) / f.w, (a.y1 - a.y0) / f.h);
};
/** Sky and floor fill the screen; the frame sits on them as large as it fits. */
export function room(st: Stage2D, p: Page, sky: string, ground: string, f: Frame): SVGElement {
  const a = space(p), s = scaleOf(p, f);
  const tx = Math.min(Math.max(a.x0, (p.W - f.w * s) / 2), a.x1 - f.w * s);
  const ty = a.y0 + (a.y1 - a.y0 - f.h * s) * 0.4, top = ty + (f.floor - f.y) * s;
  st.el('rect', { ...p.all, fill: sky });
  st.el('path', { d: `M-900 ${top} H-10 Q${p.W / 4} ${top - 12} ${p.W / 2} ${top} T${p.W + 10} ${top - 4} H${p.W + 900} V${p.H + 900} H-900Z`, fill: ground });
  st.el('rect', { ...p.all, fill: '#fffaf0', opacity: 0.45 });
  return st.el('g', { transform: `translate(${tx - f.x * s} ${ty - f.y * s}) scale(${s})` });
}

// ---------- Explore 1: pick who listens, then pick a voice and watch the face ----------
function whoListens(set: Explore2['listen']): Topic {
  let who: number | null = null, voice: number | null = null, run = 0;
  const VOICE = { playful: SPEECH(txt('Beep!', 18, 0, 2)), polite: SPEECH(at(0, -6, 0.9, HEART)) };
  return {
    tab: set.tab, hello: set.intro.short, intro: set.intro.long,
    draw({ st, p, say, ctx, later }) {
      // Upright: the picture above two rows of pictures. Wide: the pictures stand beside it, if that is larger.
      const upright = { x: 4, y: 34, w: 392, h: 500, floor: 268 }, beside = { x: 4, y: 36, w: 666, h: 280, floor: 268 };
      const wide = !p.tall && scaleOf(p, beside) > scaleOf(p, upright);
      const layer = room(st, p, '#f7e4f0', '#e3c79a', wide ? beside : upright);
      const top = st.g(0, 0, layer);
      let pip!: ReturnType<typeof guide>;
      /** The page as the child left it; `fresh` plays the moment it happens. */
      function paint(fresh: boolean) {
        const mine = ++run;
        top.replaceChildren();
        const reaction = who !== null && voice !== null ? set.reactions[who][voice] : null;
        paper(st, top, FIG.kid('happy'), 84, 262, 1.8);
        if (who !== null) {
          const id = set.who[who].id;
          paper(st, top, FIG[id](reaction?.mood === 'hmm' ? 'calm' : 'happy'), 316, 262, id === 'teacher' ? 2.1 : 1.4);
        }
        if (voice !== null) {
          const playful = voice === 0;
          bubble(st, 130, 82, 150, 80, c => { paper(st, c, BUS, 0, 0, playful ? 1.25 : 0.9); }, 0, top);
        }
        if (reaction) {
          bubble(st, 300, 82, 130, 66, c => { word(st, c, 0, 8, reaction.short, 22); }, fresh ? 600 : 0, top);
          const heart = () => { if (mine === run) paper(st, top, HEART, 240, 176, 1.1); };
          if (reaction.mood === 'happy') { if (fresh) later(900, heart); else heart(); }
        }
      }
      function tell() {
        paint(true);
        if (who === null) return say(set.needWho.short, set.needWho.long);
        if (voice === null) return say(set.needVoice.short, set.needVoice.long);
        const reaction = set.reactions[who][voice];
        pip.mood(reaction.mood === 'happy' ? 'happy' : 'calm');
        say(reaction.short, `${set.voices[voice].words} ${reaction.long}`);
      }
      const listeners: Art[] = set.who.map((l, i) => tile(st, ...(wide ? [468 + i * 132, 112] : [130 + i * 140, 354]) as [number, number], 124, 116,
        [l.name, at(0, 28, 0.7, FIG[l.id]('happy'))], l.name, 'listener', () => {
          who = i;
          ctx.sfx.tick();
          only(listeners, i);
          tell();
        }, '#fffdf7', 1, layer));
      const voices: Art[] = set.voices.map((v, i) => tile(st, ...(wide ? [468 + i * 132, 238] : [130 + i * 140, 480]) as [number, number], 124, 100,
        [v.name, VOICE[v.id]], v.name, 'voice', () => {
          voice = i;
          ctx.sfx.tick();
          only(voices, i);
          tell();
        }, '#f6e3bd', 1, layer));
      if (who !== null) only(listeners, who);
      if (voice !== null) only(voices, voice);
      paint(false);
      pip = guide(st, p);
      if (who !== null && voice !== null) pip.mood(set.reactions[who][voice].mood === 'happy' ? 'happy' : 'calm');
      return pip;
    },
  };
}

// ---------- Explore 2: everyone talks, or one talks and the others listen ----------
const COLOURS = ['#e8413a', '#ffcf3f', '#62c24c', '#4fb3ea'];
const WAY_ART = { all: at(-10, -6, 1, SCRIBBLE()) + at(12, 10, 0.7, SCRIBBLE()), turns: at(-20, 0, 0.8, EAR) + at(14, -4, 0.6, SPEECH('')) };

function bridge(set: Explore2['bridge']): Topic {
  let chosen: number | null = null, run = 0, finished = false, built = false;
  return {
    tab: set.tab, hello: set.intro.short, intro: set.intro.long,
    draw({ st, p, say, ctx, later }) {
      const upright = { x: 0, y: 30, w: 400, h: 455, floor: 300 }, beside = { x: 0, y: 40, w: 544, h: 324, floor: 300 };
      const wide = !p.tall && scaleOf(p, beside) > scaleOf(p, upright);
      const layer = room(st, p, '#c9ecf7', '#cfe3a4', wide ? beside : upright);
      const top = st.g(0, 0, layer);
      let pip!: ReturnType<typeof guide>;
      const talking = (i: number) => {
        const k = i % 3;
        return bubble(st, [86, 314, 120][k], k === 2 ? 130 : 200, 100, 70, c => { paper(st, c, block(COLOURS[i]), 0, 0, 0.8); }, 0, top);
      };
      const fallen = (i: number): [number, number, number] => [140 + i * 60, 340, [-50, 30, 70][i]];
      /** The river as the child left it; `fresh` plays the talking. */
      function paint(fresh: boolean) {
        const mine = ++run;
        const way = chosen === null ? null : set.ways[chosen].id;
        top.replaceChildren();
        art(st, top, P('M-200 0 H-96 V60 H-200Z M96 0 H200 V60 H96Z', '#9a6038') + P('M-96 34 q24 -12 48 0 t48 0 t48 0 t48 0 V60 H-96Z', '#4fb3ea'), 200, 300);
        (['girl', 'boy', 'baby'] as const).forEach((who, i) => paper(st, top, FIG[who](way === 'all' ? 'sad' : 'happy'), [30, 362, 80][i], 298, i === 2 ? 0.9 : 1.1, i * 80));
        if (way === 'all') {
          [[86, 90], [200, 62], [314, 90]].forEach(([x, y], i) => bubble(st, x, y, 130, 76, c => { paper(st, c, SCRIBBLE(), 0, 0, 1.1); }, i * 120, top));
          COLOURS.slice(0, 3).forEach((colour, i) => {
            const [x, y, r] = fallen(i);
            if (!fresh) return st.place(paper(st, top, block(colour), 0, 0), x, y, r);
            later(500 + i * 200, () => {
              if (mine !== run) return;
              const piece = paper(st, top, block(colour), 130 + i * 70, 286);
              later(500, () => { if (mine === run) void st.go(piece, x, y, { r, ms: 500, ease: 'ease-in' }); });
            });
          });
        }
        if (way !== 'turns') return;
        if (!fresh) {
          COLOURS.forEach((colour, i) => paper(st, top, block(colour), 130 + i * 47, 292));
          talking(3);
          paper(st, top, DUCK, 200, 252, 1.1);
          return;
        }
        built = false;
        let talk: Element | undefined;
        COLOURS.forEach((colour, i) => later(i * 900, () => {
          if (mine !== run) return;
          paper(st, top, block(colour), 130 + i * 47, 292);
          ctx.sfx.tick();
          talk?.remove();
          talk = talking(i);
        }));
        later(3900, () => {
          if (mine !== run) return;
          built = true;
          paper(st, top, DUCK, 200, 252, 1.1);
          if (!finished) { finished = true; st.win(p.W / 2, p.H * 0.3, pip); ctx.sfx.success(); ctx.celebrate(); }
          say(set.done.short, set.done.long);
        });
      }
      const els: Art[] = set.ways.map((way, i) => tile(st, ...(wide ? [478, 130 + i * 130] : [130 + i * 140, 426]) as [number, number], 128, 108,
        [way.name, WAY_ART[way.id]], way.name, 'way', () => {
          chosen = i;
          only(els, i);
          ctx.sfx.tick();
          paint(true);
          pip.mood(way.id === 'turns' ? 'happy' : 'hmm');
          say(way.short, way.long);
        }, '#fffdf7', 1, layer));
      if (chosen !== null) only(els, chosen);
      // Turned while the bridge was still being built: build it again, so the duck still crosses.
      paint(chosen !== null && set.ways[chosen].id === 'turns' && !built);
      pip = guide(st, p);
      if (chosen !== null) pip.mood(set.ways[chosen].id === 'turns' ? 'happy' : 'hmm');
      return pip;
    },
  };
}

export function grade2Explore(el: HTMLElement, ctx: ToyContext, set: Explore2): View {
  return planetPages(el, ctx, [set.listen.tab, set.bridge.tab], [() => whoListens(set.listen), () => bridge(set.bridge)]);
}

// ---------- Challenge: drag (or tap, then tap) each picture into one of two boxes ----------
type SortQuestion = Extract<TeamQuestion, { items: unknown }>;

/** Where everything stands: upright with room to spare (two by two), one row of cards, or cards beside the boxes. */
function layout(p: Page) {
  const row = {
    frame: { x: 0, y: 0, w: 390, h: 350, floor: 214 }, title: [195, 40], k: 1, binY: 278, binX: [101, 289], leftEdge: -900,
    home: (i: number): [number, number] => [50 + i * 97, 144],
  };
  if (p.tall) return (p.H - 102) / 510 <= 0.85 ? row : {
    frame: { x: 0, y: 0, w: 390, h: 510, floor: 380 }, title: [195, 40], k: 1.25, binY: 440, binX: [101, 289], leftEdge: -900,
    home: (i: number): [number, number] => [112 + (i % 2) * 166, 152 + (i >> 1) * 140],
  };
  const beside = {
    frame: { x: 0, y: 0, w: 600, h: 300, floor: 236 }, title: [300, 36], k: 1, binY: 196, binX: [312, 500], leftEdge: 214,
    home: (i: number): [number, number] => [60 + (i % 2) * 100, 132 + (i >> 1) * 112],
  };
  return scaleOf(p, beside.frame) > scaleOf(p, row.frame) ? beside : row;
}

/** What the child did is kept outside the drawing, so turning the device keeps it. */
interface Game { where: (number | null)[]; held: number | null; busy: boolean; tries: number }

export function grade2Challenge(el: HTMLElement, q: SortQuestion, ctx: ToyContext): ChallengeView<TeamAnswer> {
  const { items, bins, correct, lines, prompt } = q;
  const story = `${lines[0]} ${prompt}`;
  const game: Game = { where: items.map(() => null), held: null, busy: false, tries: 0 };
  const st = createStage();
  const out = h('p', { class: 'text-center font-display font-bold text-lg min-h-7', role: 'say', text: 'Sort the pictures.' });
  out.setAttribute('aria-live', 'polite');
  const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root), out);
  el.append(root);

  // Set by each drawing.
  let back: (i: number) => void = () => {};
  let cards: Art[] = [];
  let pip!: ReturnType<typeof guide>;
  let page!: Page;

  fitted(st, p => {
    page = p;
    const L = layout(p);
    const layer = room(st, p, '#f7e4f0', '#cfe3a4', L.frame);
    const [title, markup] = SCENES[lines[0]];
    // Tap the sign to hear the story.
    action(pic(st, L.title[0], L.title[1], 260, 66, story, 'story', () => { out.textContent = lines[0]; void ctx.speech.speak(story).catch(() => {}); }, b => {
      art(st, b, card(260, 66, '#fffdf7', 22));
      popUp(st, art(st, b, markup, -100, 2, 0.8).b);
      word(st, b, 12, 6, title, 17);
      word(st, b, 108, 8, '🔊', 18);
    }, layer));
    /** Where on the picture a finger is, when the browser can tell. */
    const spot = (ev: MouseEvent) => {
      const m = (layer as SVGGraphicsElement).getScreenCTM?.();
      return m && ev.clientX ? new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse()) : null;
    };
    const paint = () => cards.forEach((e, i) => press(e, i === game.held));
    /** The spot of a card that is in a box. */
    const inBin = (i: number): [number, number] => {
      const k = game.where[i]!, all = game.where.flatMap((v, j) => (v === k ? [j] : []));
      return [L.binX[k] + (all.indexOf(i) - (all.length - 1) / 2) * (170 / Math.max(all.length, 2)), L.binY + 22];
    };
    const lay = () => game.where.forEach((k, i) => {
      if (k === null) return;
      layer.append(cards[i]);
      void st.go(cards[i], ...inBin(i), { s: 0.68, ms: 350 });
    });
    const put = (i: number, k: number) => { game.where[i] = k; game.held = null; paint(); ctx.sfx.tick(); lay(); };
    back = i => { game.where[i] = null; game.held = null; paint(); void st.go(cards[i], ...L.home(i), { s: L.k, ms: 350 }); lay(); };
    bins.forEach((bin, k) => {
      action(pic(st, L.binX[k], L.binY, 180, 140, bin.label, 'bin', () => { if (game.held !== null && !game.busy) put(game.held, k); }, b => {
        art(st, b, P('M-88 -52 L-68 -66 H-10 L2 -52 H88 V64 H-88Z', k ? '#fff1d8' : '#e5f6ea'));
        art(st, b, BIN_ART[bin.id], -56, -28, 0.55);
        word(st, b, 24, -24, bin.label, 15);
      }, layer));
    });
    cards = items.map((item, i) => {
      let from: DOMPoint | null = null, dragged = false;
      const [short, draw] = SORT_ART[item.label];
      const o: Art = pic(st, ...L.home(i), 94, 108, item.label, 'card', () => {
        if (dragged) { dragged = false; return; } // the click that ends a drag
        if (game.busy) return;
        out.textContent = item.label;
        speak(ctx, item.label); // the voice reads what a young child cannot yet
        if (game.where[i] !== null) return back(i);
        game.held = i;
        ctx.sfx.tick();
        paint();
      }, b => {
        art(st, b, card(88, 104, '#fffdf7', 14));
        art(st, b, draw, 0, -12, 0.8);
        word(st, b, 0, 42, short, 12);
      }, layer);
      st.place(o, ...L.home(i), 0, L.k);
      o.style.touchAction = 'none';
      o.addEventListener('pointerdown', ev => { if (game.busy) return; dragged = false; from = spot(ev); o.setPointerCapture?.(ev.pointerId); });
      o.addEventListener('pointermove', ev => {
        const to = from && spot(ev);
        if (!from || !to) return;
        if (Math.hypot(to.x - from.x, to.y - from.y) > 8) dragged = true;
        if (dragged) st.place(o, to.x, to.y, -3, L.k);
      });
      const release = (ev: PointerEvent) => {
        if (!from) return;
        from = null;
        if (!dragged) return;
        const to = spot(ev);
        if (to && to.y > L.binY - 80 && to.x > L.leftEdge) put(i, to.x < (L.binX[0] + L.binX[1]) / 2 ? 0 : 1); else back(i);
      };
      o.addEventListener('pointerup', release);
      o.addEventListener('pointercancel', release);
      return o;
    });
    game.where.forEach((k, i) => { if (k !== null) { layer.append(cards[i]); st.place(cards[i], ...inBin(i), 0, 0.68); } });
    paint();
    pip = guide(st, p);
  });

  const has = () => game.where.every(v => v !== null);
  let acting: Promise<void> | undefined;
  /** Check: the right pictures hop; the others shake and, after a first try, go back. */
  async function react() {
    game.busy = true;
    const wrong = items.flatMap((c, i) => (bins[game.where[i]!].id !== correct[c.id] ? [i] : []));
    if (!wrong.length) {
      cards.forEach((e, i) => hop(st, e.b, i * 90));
      st.win(page.W / 2, page.H * 0.35, pip);
      return;
    }
    game.tries++;
    pip.mood('hmm');
    wrong.forEach(i => shake(st, cards[i].b));
    if (game.tries >= 2) return;
    await st.wait(1400);
    if (!st.alive()) return;
    wrong.forEach(i => back(i));
    pip.mood('calm');
    game.busy = false;
  }
  return {
    // Check calls this: the scene then shows what the child's answer does.
    getAnswer: () => {
      if (!has()) return null;
      const answer = Object.fromEntries(items.map((c, i) => [c.id, bins[game.where[i]!].id]));
      acting = react();
      return answer;
    },
    hasAnswer: has,
    // Mode main: the verdict waits until the scene has reacted.
    settle: () => acting,
    reset: () => { items.forEach((_, i) => back(i)); game.busy = false; game.tries = 0; acting = undefined; out.textContent = 'Sort the pictures.'; pip.mood('calm'); },
    destroy: () => { st.destroy(); root.remove(); },
  };
}
