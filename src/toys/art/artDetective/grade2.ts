// Grade 2 in mode main: the same pop-up pictures, laid out to the shape of the screen. Every drawing is
// made again from what the child did, so turning the device keeps it.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { ArtAnswer, ArtQuestion, Explore2, Spot } from '../../../packs/art/artDetective';
import { h } from '../../../ui/dom';
import { fitted } from '../../math/measureIt/grade1';
import { createStage, type Stage2D } from '../../math/measureIt/stage';
import { guide } from '../../math/patterns/grade1';
import { backdrop, popPages, type Topic } from '../../gp/causeChain/grade1';
import { action } from '../../gp/causeChain/scenes';
import { YES } from '../../gp/sourceSleuth/art';
import { stamp, tile } from '../../gp/sourceSleuth/scenes';
import { art, hop, only, pic, popUp, press, shake, word, type Art } from '../../gp/whoseView/scenes';
import {
  at, C, card, FIG, framed, HAMMER, LENS, line, MOON, P, PBRUSH, PENCIL, shape, STAMPED, STATUE, THING, txt,
} from './art';
import { INK, paper, TITLE, trace } from './scenes';

// ---------- Explore 1: three magic glasses over one painting, then change one thing ----------
const SEA = 'M-140 62 q17 -18 35 0 t35 0 t35 0 t35 0 t35 0 t35 0 t35 0 t35 0';

function glasses(set: Explore2['glasses']): () => Topic {
  return () => {
    let night = false, mode = -1, run = 0, changed = false, cheered = false;
    const seen = new Set<number>();
    const DRAW = {
      colours: C(-4, -4, 23, '#ffcf3f') + line('M12 12 L32 34', '#8a5a34', 10) + C(-10, -10, 7, '#e8413a') + C(2, 2, 7, '#4fb3ea'),
      lines: LENS + line('M-20 -4 q7 -12 16 0 t16 0', INK, 4),
      shapes: LENS + at(-4, -4, 1, P('M0 -12 L12 8 H-12Z', '#e8413a')),
    };
    return {
      name: set.tab, hello: set.intro.short, intro: set.intro.long, sky: '#fff1d8', floor: 320,
      // Upright: the glasses in a row under the painting; wide: in a column beside it.
      box: tall => (tall ? [30, 62, 340, 418] : [30, 56, 456, 256]),
      draw(play) {
        const { st, p, layer } = play();
        const top = st.g(0, 0, layer);
        /** The painting as the child left it; `fresh` plays the moment it happens. */
        function paint(fresh: boolean) {
          const mine = ++run;
          const soon = (ms: number, fn: () => void) => {
            if (!fresh) return fn();
            void st.wait(ms).then(() => { if (st.alive() && mine === run) fn(); });
          };
          top.replaceChildren();
          const c = (hex: string) => (mode > 0 ? '#d5d0c4' : hex);
          art(st, top, framed(336, 240, night ? '#27345c' : c('#bfe3ff')), 200, 184);
          paper(st, top, P('M-90 40 Q-20 -60 50 40Z', c('#62a653')), 130, 224);
          paper(st, top, line(SEA, c('#2f7de1'), 8), 200, 224);
          paper(st, top, P('M0 -40 L32 16 H0Z', c('#e8413a')) + P('M-24 24 H36 L24 40 H-12Z', c('#c98b52')), 268, 226);
          const sun = action(pic(st, 292, 116, 84, 84, set.moon, 'sun', () => {
            const { ctx, hoho } = play();
            night = !night;
            changed = true;
            ctx.sfx.tick();
            paint(true);
            hoho.mood('happy');
            tell(night ? set.night : set.day);
          }, b => art(st, b, night ? MOON : C(0, 0, 24, c('#ffcf3f')), 0, 0, 1.1), top));
          sun.dataset.role = 'sun';
          const tick = () => { if (fresh) play().ctx.sfx.tick(); };
          if (mode === 0) {
            ([[292, 116, night ? 'white' : 'yellow', '#ffcf3f'], [128, 200, 'green', '#62c24c'], [290, 208, 'red', '#e8413a'], [196, 286, 'blue', '#4fb3ea']] as const)
              .forEach(([x, y, name, fill], i) => soon(i * 500, () => { paper(st, top, C(0, 0, 28, fill) + txt(name, 15, 0, 5), x, y).classList.add('mi-ghost'); tick(); }));
          }
          if (mode === 1) {
            const sea = art(st, top, line(SEA, INK, 8), 200, 224);
            const hill = art(st, top, line('M-90 40 Q-20 -60 50 40', INK, 6), 130, 224);
            if (fresh) { trace(st, sea, 1400); trace(st, hill, 900, 900); }
            soon(1500, () => { word(st, top, 200, 292, 'wavy line', 20); word(st, top, 130, 156, 'curved line', 20); });
          }
          if (mode === 2) {
            ([[C(0, 0, 24, '#ffcf3f'), 292, 116, 330, 84, 'circle'], [P('M0 -28 L22 20 H-22Z', '#e8413a'), 280, 200, 330, 268, 'triangle'], [P('M-26 -12 H26 L14 8 H-14Z', '#c98b52'), 270, 256, 116, 110, '4 sides']] as const)
              .forEach(([m, x, y, tx, ty, name], i) => soon(i * 600, () => {
                const label = () => { if (mine === run) word(st, top, tx, ty + 46, name, 18); };
                if (!fresh) { paper(st, top, m, tx, ty, 1.2); label(); return; }
                void st.go(paper(st, top, m, x, y, 1.2), tx, ty, { ms: 700 }).then(label);
                tick();
              }));
          }
        }
        /** Says the line, and cheers the first time everything was tried. */
        function tell(told: { short: string; long: string }) {
          const { ctx, say, hoho } = play();
          const all = changed && seen.size === set.ways.length;
          if (all && !cheered) { cheered = true; st.win(play().p.W / 2, play().p.H * 0.3, hoho); ctx.sfx.success(); ctx.celebrate(); }
          say(told.short, all ? `${told.long} ${set.done.long}` : told.long);
        }
        const els: Art[] = set.ways.map((way, i) => tile(st, p.tall ? 92 + i * 108 : 436, p.tall ? 424 : 100 + i * 84, 96, p.tall ? 108 : 82,
          [way.name, DRAW[way.id]], way.name, 'glass', () => {
            const { ctx, hoho } = play();
            mode = i;
            only(els, i);
            ctx.sfx.tick();
            paint(true);
            seen.add(i);
            hoho.mood('calm');
            tell(way);
          }, '#fffdf7', p.tall ? 0.9 : 0.65, layer));
        if (mode >= 0) only(els, mode);
        paint(false);
      },
    };
  };
}

// ---------- Explore 2: pick a tool, the artist makes one kind of art ----------
type ToolId = Explore2['tools']['kinds'][number]['id'];
const TOOL: Record<ToolId, string> = {
  brush: PBRUSH, hammer: HAMMER, stamp: P('M-8 -28 H8 V-4 H20 V16 H-20 V-4 H-8Z', '#c98b52'), pencil: PENCIL,
};
const STROKES: [string, string][] = [['M-60 36 Q-20 -6 20 36', '#62a653'], ['M-62 46 q15 -10 30 0 t30 0 t30 0 t30 0', '#4fb3ea'], ['M24 -26 q18 -12 24 4 q-6 18 -22 8 q-10 -10 8 -12', '#ffcf3f']];
const SKETCHED = 'M-60 40 Q-50 -10 -20 -20 Q10 -50 30 -18 Q62 -10 60 40 M-62 40 H62 M-14 40 V12 H10 V40';

/** What each tool makes; `fresh` plays the making, otherwise the finished work is drawn. */
function make(st: Stage2D, top: Element, id: ToolId, fresh: boolean, soon: (ms: number, fn: () => void) => void, tick: () => void) {
  if (id === 'brush') {
    paper(st, top, framed(170, 140, '#fffdf7'), 256, 190);
    STROKES.forEach(([d, c], i) => soon(i * 600, () => { const s = paper(st, top, line(d, c, 14), 256, 190); if (fresh) { trace(st, s, 500); tick(); } }));
  } else if (id === 'hammer') {
    const carved = (walk: boolean) => {
      paper(st, top, STATUE, 256, 206, 3);
      if (!walk) { paper(st, top, FIG.kid('happy'), 340, 286, 0.9); return; }
      st.burst(256, 190, ['#c9d3da', '#9aa4ad']);
      soon(600, () => { void st.go(paper(st, top, FIG.kid('happy'), 176, 286, 0.9), 340, 286, { s: 0.9, ms: 1800, ease: 'ease-in-out' }); });
    };
    if (!fresh) return carved(false);
    const stone = paper(st, top, P('M-40 60 V-44 H40 V60Z', '#9aa4ad'), 256, 200);
    [0, 500, 1000].forEach(d => soon(d, () => { shake(st, stone.b); tick(); }));
    soon(1500, () => { stone.remove(); carved(true); });
  } else if (id === 'stamp') {
    paper(st, top, card(190, 140), 256, 190);
    [[206, 170], [300, 164], [252, 214], [210, 230], [304, 224]].forEach(([x, y], i) => soon(i * 450, () => {
      if (!fresh) return void art(st, top, STAMPED, x, y, 0.7);
      stamp(st, top, STAMPED, x, y, 0.7);
      tick();
    }));
  } else {
    paper(st, top, card(190, 150), 256, 190);
    const sketch = paper(st, top, line(SKETCHED, INK, 3), 256, 188);
    if (!fresh) { paper(st, top, PENCIL, 250, 210, 1.2); return; }
    trace(st, sketch, 2000);
    const pen = paper(st, top, PENCIL, 200, 200, 1.2);
    [[220, 160], [286, 150], [310, 220], [250, 210]].forEach(([x, y], i) => soon(i * 450, () => { void st.go(pen, x, y, { r: 35, s: 1.2, ms: 420 }); }));
  }
}

function artTools(set: Explore2['tools']): () => Topic {
  return () => {
    let chosen = -1, run = 0, cheered = false;
    const seen = new Set<number>();
    return {
      name: set.tab, hello: set.intro.short, intro: set.intro.long, sky: '#f7e4f0', floor: 320,
      // Upright: the tools in a row under the artist; wide: two by two beside.
      box: tall => (tall ? [22, 72, 368, 404] : [34, 74, 548, 256]),
      draw(play) {
        const { st, p, layer } = play();
        const top = st.g(0, 0, layer);
        function paint(fresh: boolean) {
          const mine = ++run;
          top.replaceChildren();
          paper(st, top, FIG.kid('happy'), 76, 296, 1.7);
          if (chosen < 0) return;
          const kind = set.kinds[chosen];
          make(st, top, kind.id, fresh, (ms, fn) => {
            if (!fresh) return fn();
            void st.wait(ms).then(() => { if (st.alive() && mine === run) fn(); });
          }, () => play().ctx.sfx.tick());
          word(st, top, 256, 100, kind.name, 22);
        }
        const els: Art[] = set.kinds.map((kind, i) => tile(st, p.tall ? 68 + i * 88 : 444 + (i % 2) * 90, p.tall ? 420 : 144 + (i >> 1) * 112, 86, 108,
          [kind.name, TOOL[kind.id]], kind.name, 'tool', () => {
            const { ctx, say, hoho, p: now } = play();
            chosen = i;
            only(els, i);
            paint(true);
            hoho.mood('happy');
            ctx.sfx.tick();
            seen.add(i);
            const all = seen.size === set.kinds.length;
            if (all && !cheered) { cheered = true; st.win(now.W / 2, now.H * 0.3, hoho); ctx.sfx.success(); ctx.celebrate(); }
            say(kind.short, all ? `${kind.long} ${set.done.long}` : kind.long);
          }, '#fffdf7', 0.85, layer));
        if (chosen >= 0) only(els, chosen);
        paint(false);
      },
    };
  };
}

export function grade2Explore(el: HTMLElement, ctx: ToyContext, set: Explore2): View {
  return popPages(el, ctx, [set.glasses.tab, set.tools.tab], [glasses(set.glasses), artTools(set.tools)]);
}

// ---------- Challenge: tap one thing inside the painting ----------
type Tap = Extract<ArtQuestion, { spots: Spot[] }>;
const CHANGE: Record<string, [title: string, sky: string]> = {
  nightsky: ['A night picture', '#27345c'], undersea: ['Under the sea', '#bfe3ff'], snowday: ['A snowy day', '#dbeefa'],
  jungle: ['In the jungle', '#dff3d8'], space: ['Out in space', '#27345c'],
};
const spotArt = (s: Spot) => (s.colour ? shape(s.draw, s.colour) : THING[s.draw]);
/** What the child did is kept outside the drawing, so turning the device keeps it. */
interface Game { got: number | null; busy: boolean; solved: boolean }
const start = (): Game => ({ got: null, busy: false, solved: false });

function board(el: HTMLElement, q: Tap, ctx: ToyContext, game: Game) {
  const st = createStage();
  const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root));
  el.append(root);
  const [head, sky] = q.kind === 'change' ? CHANGE[q.topic] : [TITLE[q.kind], q.kind === 'form' ? '#f7e4f0' : '#fffdf7'];
  let width = 400, height = 300, hoho!: ReturnType<typeof guide>, els: Art[] = [];
  const paint = () => els.forEach((e, i) => press(e, game.got === i));
  const cheer = () => { stamp(st, els[game.got!], YES, 44, -40); hop(st, els[game.got!].b); };
  fitted(st, p => {
    ({ W: width, H: height } = p);
    const layer = backdrop(st, p, '#fff1d8', p.tall ? 390 : 320, p.tall ? [12, 14, 376, 382] : [16, 14, 568, 316], 8);
    word(st, layer, p.tall ? 200 : 300, 34, head, 20);
    art(st, layer, p.tall ? framed(372, 340, sky) : framed(560, 272, sky), p.tall ? 200 : 300, p.tall ? 224 : 190);
    els = q.spots.map((spot, i) => {
      const [x, y] = p.tall ? [[112, 146], [286, 136], [118, 304], [290, 294]][i] : [[96, 140], [232, 236], [368, 136], [504, 236]][i];
      const o = pic(st, x, y, 116, 108, spot.name, 'spot', () => {
        if (game.busy) return;
        game.got = i;
        ctx.sfx.tick();
        paint();
      }, b => art(st, b, spotArt(spot), 0, 0, 1.6), layer);
      popUp(st, o.b, i * 100);
      return o;
    });
    paint();
    hoho = guide(st, p);
    if (game.solved) cheer();
  });
  return {
    /** Acts the answer out. A first wrong try leaves the picture ready for a second one. */
    async react(ok: boolean, tries: number) {
      game.busy = true;
      if (ok) { game.solved = true; cheer(); st.win(width / 2, height * 0.35, hoho); return; }
      hoho.mood('hmm');
      shake(st, els[game.got!].b);
      if (tries >= 2) return;
      await st.wait(1600);
      if (!st.alive()) return;
      game.got = null;
      paint();
      hoho.mood('calm');
      game.busy = false;
    },
    destroy: () => { st.destroy(); root.remove(); },
  };
}

// The scene never gives the answer away: a wrong try only gets a gentle shake and a puzzled Hoho.
export function grade2Challenge(el: HTMLElement, q: Tap, ctx: ToyContext): ChallengeView<ArtAnswer> {
  let game = start(), view = board(el, q, ctx, game), tries = 0;
  let acting: Promise<void> | undefined;
  return {
    // Check calls this: the scene then shows what the child's answer does.
    getAnswer: () => {
      if (game.got === null) return null;
      const answer = q.spots[game.got].id;
      const ok = answer === q.target;
      if (!ok) tries++;
      acting = view.react(ok, tries);
      return answer;
    },
    hasAnswer: () => game.got !== null,
    // Mode main: the verdict waits until the scene has reacted.
    settle: () => acting,
    reset: () => { view.destroy(); acting = undefined; game = start(); view = board(el, q, ctx, game); },
    destroy: () => view.destroy(),
  };
}
