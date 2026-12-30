// Grade 3 in mode main: the same pop-up pictures, laid out to the shape of the screen. Every drawing is
// made again from what the child did, so turning the device keeps it.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { ArtAnswer, ArtQuestion, Explore3 } from '../../../packs/art/artDetective';
import { h } from '../../../ui/dom';
import { fitted } from '../../math/measureIt/grade1';
import { createStage } from '../../math/measureIt/stage';
import { guide } from '../../math/patterns/grade1';
import { backdrop, popPages, type Play, type Topic } from '../../gp/causeChain/grade1';
import { action } from '../../gp/causeChain/scenes';
import { NO } from '../../gp/myPlanet/art';
import { stamp, tile } from '../../gp/sourceSleuth/scenes';
import { art, forever, hop, only, pic, press, shake, word, type Art } from '../../gp/whoseView/scenes';
import {
  at, BISON, BUFFALO, BULB, C, card, CLOUD, COMPARE_ART, CRAYON, CROWN, FIG, framed, HANDS, HEART, HOUSE,
  line, P, PAINTED, PLANET, RAINBOW, ROCKET, SORT_ART, STAR, STORY_ART, SUN, TABLET, THING, TREE, txt,
} from './art';
import { INK, paper, read, TITLE, trace } from './scenes';

// ---------- Explore 1: the time machine ----------
function timeMachine(set: Explore3['time'], slider: HTMLInputElement): () => Topic {
  return () => {
    let shown = 0, finished = false;
    const seen = new Set<number>([0]);
    slider.value = '0';
    return {
      name: set.tab, hello: set.stops[0].short, intro: set.stops[0].long, sky: '#d9b48a', floor: 340,
      box: () => [6, 30, 388, 362],
      draw(play) {
        const { st, layer } = play();
        // The sky of the whole screen changes with the time.
        const sky = st.svg.querySelector(':scope > rect')!;
        st.svg.querySelector(':scope > path')!.setAttribute('fill', '#e3c79a');
        st.svg.querySelectorAll(':scope > rect')[1].setAttribute('opacity', '.2');
        const era = st.g(0, 0, layer);
        const ERA: Record<Explore3['time']['stops'][number]['id'], { sky: string; draw: () => void }> = {
          cave: { sky: '#d9b48a', draw: () => {
            art(st, era, P('M-190 130 V-40 Q-150 -150 0 -140 Q160 -150 190 -40 V130Z', '#c9a864'), 200, 210);
            paper(st, era, BUFFALO, 238, 170, 2.4);
            paper(st, era, HANDS, 110, 190, 1.6, 200);
            paper(st, era, FIG.kid('happy'), 86, 348, 1.4, 100);
            const fire = paper(st, era, P('M-16 8 H16 V16 H-16Z', '#8a5a34') + P('M0 -26 Q18 -2 8 8 H-8 Q-18 -2 0 -26Z', '#ff8a3c'), 320, 328, 1.3);
            forever(st, fire.b, [{ scale: '.85' }, { scale: '1.12' }], 500, { direction: 'alternate' });
          } },
          oil: { sky: '#f3dbe8', draw: () => {
            art(st, era, framed(200, 210, '#6b5648'), 236, 182);
            paper(st, era, FIG.mayor('happy'), 236, 262, 2);
            paper(st, era, CROWN, 236, 98, 2, 300);
            paper(st, era, FIG.washer('calm'), 74, 348, 1.4, 100);
            const candle = paper(st, era, P('M-5 0 H5 V34 H-5Z', '#fffdf7') + P('M0 -20 q9 11 0 18 q-9 -7 0 -18Z', '#ffcf3f'), 346, 292, 1.4);
            forever(st, candle.b, [{ scale: '.9' }, { scale: '1.08' }], 400, { direction: 'alternate' });
          } },
          screen: { sky: '#d9f0fb', draw: () => {
            art(st, era, P('M-120 -90 H120 V80 H-120Z', '#3a2a24') + P('M-108 -78 H108 V68 H-108Z', '#27345c'), 236, 174);
            forever(st, paper(st, era, ROCKET, 236, 200, 2).b, [{ translate: '0 20px' }, { translate: '0 -24px' }], 1400, { direction: 'alternate' });
            paper(st, era, PLANET, 300, 130, 0.9, 300);
            paper(st, era, FIG.girl('happy'), 86, 348, 1.5, 100);
            paper(st, era, TABLET, 150, 318, 1, 200);
          } },
        };
        const all = () => seen.size === set.stops.length;
        const long = () => (all() ? `${set.stops[shown].long} ${set.done.long}` : set.stops[shown].long);
        function paint() {
          const stop = set.stops[shown];
          era.replaceChildren();
          sky.setAttribute('fill', ERA[stop.id].sky);
          word(st, era, 200, 60, stop.short, 26);
          ERA[stop.id].draw();
        }
        slider.hidden = false;
        slider.oninput = () => {
          const { ctx, say, hoho, p } = play();
          shown = Number(slider.value);
          seen.add(shown);
          ctx.sfx.tick();
          paint();
          hoho.mood('happy');
          if (all() && !finished) { finished = true; st.win(p.W / 2, p.H * 0.35, hoho); ctx.sfx.success(); ctx.celebrate(); }
          say(set.stops[shown].short, long());
        };
        paint();
        // Tap the picture to hear it again.
        action(pic(st, 200, 220, 300, 260, set.tab, 'era', () => read(play().ctx, long()), () => {}, layer));
      },
    };
  };
}

// ---------- Explore 2: a star and an idea; the painting really changes ----------
function kindWords(set: Explore3['words'], slider: HTMLInputElement): () => Topic {
  return () => {
    let star: number | null = null, idea: 'sky' | 'line' | null = null, run = 0, finished = false;
    let heard = set.intro.long;
    return {
      name: set.tab, hello: set.intro.short, intro: set.intro.long, sky: '#c9ecf7', floor: 300,
      box: tall => (tall ? [12, 56, 376, 484] : [12, 56, 708, 250]),
      draw(play) {
        const { st, p, layer } = play();
        slider.hidden = true;
        const top = st.g(0, 0, layer);
        function paint(fresh: boolean) {
          const mine = ++run;
          const soon = (ms: number, fn: () => void) => {
            if (!fresh) return fn();
            void st.wait(ms).then(() => { if (st.alive() && mine === run) fn(); });
          };
          const put: typeof paper = fresh ? paper : art;
          top.replaceChildren();
          art(st, top, framed(240, 190, '#fffdf7'), 240, 160);
          if (idea === 'sky') {
            put(st, top, P('M-106 -79 H106 V20 H-106Z', '#bfe3ff'), 240, 160);
            put(st, top, SUN, 310, 114, 0.9, 300);
            put(st, top, CLOUD, 190, 110, 0.8, 500);
          }
          put(st, top, HOUSE, 226, 200, 2.2);
          put(st, top, TREE, 304, 196, 1.5);
          if (idea === 'line') {
            const drawn = put(st, top, line('M-90 26 H90 M-38 26 V-8 L0 -46 L38 -8 V26 M38 26 h24', INK, 9), 226, 202);
            if (fresh) trace(st, drawn, 1200);
          }
          if (star !== null) {
            (star ? [[226, 160], [304, 160]] : [[226, 130], [304, 150]]).forEach(([x, y], i) => soon(i * 250, () => { (fresh ? stamp : art)(st, top, STAR, x, y); }));
          }
          put(st, top, FIG.boy(star !== null && idea !== null ? 'happy' : 'calm'), 62, 286, 1.7);
          if (star !== null && idea !== null) soon(700, () => { put(st, top, HEART, 66, 150, 1.4); });
        }
        function tell(short: string, long: string) {
          heard = long;
          play().say(short, long);
        }
        function chosen(long: string, short: string) {
          paint(true);
          if (star === null) return tell(set.needStar.short, `${long} ${set.needStar.long}`);
          if (idea === null) return tell(set.needIdea.short, `${long} ${set.needIdea.long}`);
          tell(short, long);
          void st.wait(1300).then(() => {
            if (!st.alive()) return;
            const now: Play = play();
            if (!finished) { finished = true; st.win(now.p.W / 2, now.p.H * 0.3, now.hoho); now.ctx.sfx.success(); now.ctx.celebrate(); }
            tell(set.done.short, set.done.long);
          });
        }
        const STARS = { colours: RAINBOW, shapes: at(-12, 4, 1, C(0, 0, 13, '#e8413a')) + P('M14 -16 L30 14 H-2Z', '#4fb3ea') };
        // Upright: stars then ideas under the painting; wide: beside it.
        const spot = (i: number, row: number): [number, number] => (p.tall ? [108 + i * 184, 372 + row * 112] : [452 + i * 178, 122 + row * 118]);
        const stars: Art[] = set.stars.map((s, i) => tile(st, ...spot(i, 0), 168, 104, [s.name, at(-32, 0, 1, STAR) + at(20, 0, 0.8, STARS[s.id])], s.name, 'star', () => {
          star = i;
          only(stars, i);
          play().ctx.sfx.tick();
          chosen(s.long, s.short);
        }, '#fffdf7', 1, layer));
        const ideas: Art[] = set.ideas.map((w, i) => tile(st, ...spot(i, 1), 168, 104, [w.name, at(-32, 0, 0.8, BULB) + at(22, 0, 0.7, w.id === 'sky' ? SUN : CRAYON)], w.name, 'wish', () => {
          idea = w.id;
          only(ideas, i);
          play().ctx.sfx.tick();
          chosen(w.long, w.short);
        }, '#f6e3bd', 1, layer));
        if (star !== null) only(stars, star);
        if (idea !== null) only(ideas, set.ideas.findIndex(w => w.id === idea));
        paint(false);
        // Tap the painting to hear the words again.
        action(pic(st, 240, 160, 240, 190, set.tab, 'painting', () => read(play().ctx, heard), () => {}, layer));
      },
    };
  };
}

export function grade3Explore(el: HTMLElement, ctx: ToyContext, set: Explore3): View {
  const slider = h('input', { class: 'w-full h-11 px-4 accent-emerald-700', role: 'slider', attrs: { type: 'range', min: '0', max: String(set.time.stops.length - 1), step: '1', value: '0', 'aria-label': 'Time machine' } });
  const view = popPages(el, ctx, [set.time.tab, set.words.tab], [timeMachine(set.time, slider), kindWords(set.words, slider)]);
  el.querySelector('.mi-tools')!.append(slider);
  return view;
}

// ---------- Challenge: drag (or tap, then tap) each picture into one of two boxes ----------
type Sort = Extract<ArtQuestion, { cards: unknown }>;
/** What the child did is kept outside the drawing, so turning the device keeps it. */
interface Game { where: (number | null)[]; held: number | null; said: string; busy: boolean; solved: boolean }
const fresh = (q: Sort): Game => ({ where: q.cards.map(() => null), held: null, said: 'Sort the pictures.', busy: false, solved: false });

function board(el: HTMLElement, q: Sort, ctx: ToyContext, game: Game) {
  const st = createStage();
  const out = h('p', { class: 'text-center font-display font-bold text-lg min-h-7 portrait:min-h-14', role: 'say', text: game.said });
  out.setAttribute('aria-live', 'polite');
  const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root), out);
  el.append(root);
  const ICONS: Record<string, [string, string]> = {
    compare: [txt('1', 46, 0, 16), txt('2', 46, 0, 16)], kind: [HEART, NO], time: [BISON, TABLET], story: [FIG.girl('calm'), THING['☀️']],
  };
  let width = 400, height = 300, hoho!: ReturnType<typeof guide>, els: Art[] = [];
  let lay: (move: boolean) => void = () => {};
  const paint = () => els.forEach((e, i) => press(e, game.held === i));
  const cheer = () => els.forEach((e, i) => hop(st, e.b, i * 90));

  fitted(st, p => {
    ({ W: width, H: height } = p);
    const layer = backdrop(st, p, '#f7e4f0', p.tall ? 420 : 300, p.tall ? [8, 14, 384, 456] : [0, 14, 610, 326], p.tall ? 8 : 6);
    word(st, layer, p.tall ? 200 : 105, 34, TITLE[q.kind], 20);
    // The picture: tap it to hear the question.
    const hear = (x: number, y: number, w: number, ht: number) =>
      action(pic(st, x, y, w, ht, TITLE[q.kind], 'story', () => read(ctx, q.prompt), () => {}, layer));
    if (q.kind === 'compare') {
      COMPARE_ART[q.topic].forEach((m, i) => {
        const [x, y] = p.tall ? [106 + i * 188, 252] : [105, 112 + i * 140];
        paper(st, layer, m, x, y, 1, i * 150);
        word(st, layer, x, y + 72, `Painting ${i + 1}`, 15);
        hear(x, y, 170, 112);
      });
    } else {
      // Drawn around (200, 252), then moved beside the cards on a wide screen.
      const k = { story: 0.68, kind: 0.85, time: 0.82 }[q.kind];
      const scene = st.g(0, 0, layer);
      if (!p.tall) scene.setAttribute('transform', `translate(105 200) scale(${k}) translate(${q.kind === 'story' ? -200 : -185} -252)`);
      if (q.kind === 'story') {
        art(st, scene, framed(290, 140), 200, 252);
        paper(st, scene, STORY_ART[q.topic], 200, 250);
      } else if (q.kind === 'kind') {
        paper(st, scene, FIG.kid('calm'), 120, 310, 1.6);
        paper(st, scene, PAINTED, 240, 262, 2, 150);
      } else {
        paper(st, scene, FIG.kid('calm'), 90, 310, 1.6);
        paper(st, scene, framed(110, 90) + txt('?', 40, 0, 14), 226, 256, 1.2, 150);
      }
      if (p.tall) hear(200, 252, 290, 140); else hear(105, 200, 196, 130);
    }

    const binX = p.tall ? [106, 294] : [310, 504], binY = p.tall ? 396 : 250;
    const home = (i: number): [number, number] => (p.tall ? [55 + i * 97, 116] : [263 + i * 97, 96]);
    q.bins.forEach((bin, k) => {
      action(pic(st, binX[k], binY, 180, 140, q.kind === 'compare' ? `Painting ${k + 1}` : bin.label, 'bin',
        () => { if (game.held !== null && !game.busy) put(game.held, k); }, b => {
          art(st, b, P('M-88 -52 L-68 -66 H-10 L2 -52 H88 V64 H-88Z', k ? '#fff1d8' : '#e5f6ea'));
          art(st, b, ICONS[q.kind][k], -56, -28, 0.55);
          word(st, b, 22, -24, q.kind === 'compare' ? `Painting ${k + 1}` : bin.label, 17);
        }, layer));
    });

    /** Where on the page a finger is, when the browser can tell. */
    const spot = (ev: MouseEvent) => {
      const m = (layer as SVGGraphicsElement).getScreenCTM?.();
      return m && ev.clientX ? new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse()) : null;
    };
    els = q.cards.map((c, i) => {
      let from: DOMPoint | null = null, dragged = false;
      const [short, draw] = SORT_ART[c.text];
      const o: Art = pic(st, ...home(i), 94, 108, c.text, 'card', () => {
        if (dragged) { dragged = false; return; } // the click that ends a drag
        if (game.busy) return;
        tellCard(c.text);
        if (game.where[i] !== null) return back(i);
        game.held = i;
        ctx.sfx.tick();
        paint();
      }, b => {
        art(st, b, card(88, 104, '#fffdf7', 14));
        art(st, b, draw, 0, -12, 0.8);
        word(st, b, 0, 42, short, 12);
      }, layer);
      o.style.touchAction = 'none';
      o.addEventListener('pointerdown', ev => { if (game.busy) return; dragged = false; from = spot(ev); o.setPointerCapture?.(ev.pointerId); });
      o.addEventListener('pointermove', ev => {
        const pt = from && spot(ev);
        if (!from || !pt) return;
        if (Math.hypot(pt.x - from.x, pt.y - from.y) > 8) dragged = true;
        if (dragged) st.place(o, pt.x, pt.y, -3);
      });
      const release = (ev: PointerEvent) => {
        if (!from) return;
        from = null;
        if (!dragged) return;
        const to = spot(ev);
        const mid = (binX[0] + binX[1]) / 2;
        if (to && to.y > binY - 80 && to.x > binX[0] - 94) { tellCard(c.text); put(i, to.x < mid ? 0 : 1); } else back(i);
      };
      o.addEventListener('pointerup', release);
      o.addEventListener('pointercancel', release);
      return o;
    });

    lay = move => {
      const to = (e: Art, x: number, y: number, s: number) => {
        if (move) void st.go(e, x, y, { s, ms: 350 });
        else st.place(e, x, y, 0, s);
      };
      game.where.forEach((v, i) => { if (v === null) to(els[i], ...home(i), 1); });
      binX.forEach((x, k) => game.where.flatMap((v, i) => (v === k ? [i] : [])).forEach((i, n, all) => {
        layer.append(els[i]);
        to(els[i], x + (n - (all.length - 1) / 2) * (170 / Math.max(all.length, 2)), binY + 22, 0.6);
      }));
    };
    paint();
    lay(false);
    hoho = guide(st, p);
    if (game.solved) cheer();
  });

  function tellCard(text: string) {
    game.said = out.textContent = text;
    read(ctx, text);
  }
  function put(i: number, k: number) { game.where[i] = k; game.held = null; paint(); ctx.sfx.tick(); lay(true); }
  function back(i: number) { game.where[i] = null; game.held = null; paint(); lay(true); }

  return {
    /** Acts the answer out. A first wrong try leaves the picture ready for a second one. */
    async react(ok: boolean, tries: number) {
      game.busy = true;
      game.held = null;
      paint();
      if (ok) { game.solved = true; cheer(); st.win(width / 2, height * 0.35, hoho); return; }
      hoho.mood('hmm');
      const wrong = q.cards.flatMap((c, i) => (game.where[i] !== null && q.bins[game.where[i]!].id !== c.bin ? [i] : []));
      wrong.forEach(i => shake(st, els[i].b));
      if (tries >= 2) return;
      await st.wait(1400);
      if (!st.alive()) return;
      wrong.forEach(back);
      hoho.mood('calm');
      game.busy = false;
    },
    destroy: () => { st.destroy(); root.remove(); },
  };
}

// The scene never gives the answer away: a wrong try only gets a gentle shake and a puzzled Hoho.
export function grade3Challenge(el: HTMLElement, q: Sort, ctx: ToyContext): ChallengeView<ArtAnswer> {
  let game = fresh(q), view = board(el, q, ctx, game), tries = 0;
  let acting: Promise<void> | undefined;
  const full = () => game.where.every(v => v !== null);
  return {
    // Check calls this: the scene then shows what the child's answer does.
    getAnswer: () => {
      if (!full()) return null;
      const answer = Object.fromEntries(q.cards.map((c, i) => [c.id, q.bins[game.where[i]!].id]));
      const ok = q.cards.every(c => answer[c.id] === c.bin);
      if (!ok) tries++;
      acting = view.react(ok, tries);
      return answer;
    },
    hasAnswer: full,
    // Mode main: the verdict waits until the scene has reacted.
    settle: () => acting,
    reset: () => { view.destroy(); acting = undefined; game = fresh(q); view = board(el, q, ctx, game); },
    destroy: () => view.destroy(),
  };
}
