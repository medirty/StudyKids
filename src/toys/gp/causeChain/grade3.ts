// Grade 3 in mode main: the same pictures, laid out to the shape of the screen. Every drawing is made
// again from what the child did, so turning the device keeps it.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { ChainAnswer, ChainQuestion, Explore3 } from '../../../packs/gp/causeChain';
import { h } from '../../../ui/dom';
import { L } from '../../math/measureIt/art';
import { fitted } from '../../math/measureIt/grade1';
import { createStage } from '../../math/measureIt/stage';
import { guide } from '../../math/patterns/grade1';
import { card } from '../questionQuest/art';
import { tile } from '../sourceSleuth/scenes';
import { art, hop, only, pic, press, shake, word, type Art } from '../whoseView/scenes';
import {
  AIR, at, BAGS, BIKE, BIN, DROP, EARTH, FIG, FISH, HOUSE, line, NOCARS, P, SCENE_ART, STEP_ART, TAPW, TURTLE,
} from './art';
import { backdrop, popPages, type Topic } from './grade1';
import { action, paper, read } from './scenes';

/** "🐟 Fish in the river die" → "Fish in the river die". */
const words = (text: string) => text.slice(text.indexOf(' ') + 1);

// ---------- Explore 1: drop a stone, the ripples reach further ----------
const DROPS: Record<string, string> = {
  bike: BIKE, bag: BAGS, more: BIKE, cars: NOCARS, air: AIR, earth: EARTH,
  own: BAGS, litter: BIN, sea: at(0, 0, 1.2, FISH), turtle: TURTLE,
};

function ripples(set: Explore3['ripples']): () => Topic {
  return () => {
    let cur: number | null = null, n = 0, run = 0, finished = false;
    return {
      name: set.tab, hello: set.intro.short, intro: set.intro.long, sky: '#fff1d8', floor: 380,
      box: tall => (tall ? [8, 24, 384, 456] : [12, 28, 548, 328]),
      draw(play) {
        const { st, p, layer } = play();
        const water = st.g(0, 0, layer), rings = st.g(0, 0, layer), marks = st.g(0, 0, layer);
        const AT = [[200, 108], [88, 234], [322, 188], [296, 328]];
        art(st, water, `<ellipse rx="188" ry="164" fill="#d8efff" ${L}/><ellipse rx="112" ry="100" fill="#dff3d0" ${L}/>`, 200, 192);
        word(st, water, 200, 118, set.near, 17);
        word(st, water, 200, 60, set.far, 17);
        const ring = (i: number) => art(st, rings, `<ellipse rx="${50 + i * 42}" ry="${42 + i * 37}" fill="none" stroke="${i < 2 ? '#047857' : '#2f6fd0'}" stroke-width="4"/>`, 200, 212);
        function mark(i: number, fresh: boolean) {
          const step = set.drops[cur!].steps[i], [x, y] = AT[i], put = fresh ? paper : art;
          put(st, marks, card(92, 88, '#fffdf7', 20), x, y);
          put(st, marks, DROPS[step.id], x, y - 10, 0.85);
          word(st, marks, x, y + 34, step.name, 13);
        }
        function clear() {
          rings.replaceChildren();
          marks.replaceChildren();
          n = 0;
          run++;
        }
        for (let i = 0; i < n; i++) { ring(i); mark(i, false); }
        action(pic(st, 200, 212, 110, 96, set.tap, 'water', () => {
          const { ctx, say } = play();
          if (cur === null) return say(set.first, set.first);
          if (n === 4) { clear(); return say(set.again.short, set.again.long); }
          const i = n++, step = set.drops[cur].steps[i], mine = run;
          ctx.sfx.tick();
          st.play(ring(i).b, [{ scale: '.1' }, { scale: '1' }], { duration: 800, easing: 'ease-out' });
          void st.wait(500).then(() => { if (st.alive() && mine === run) mark(i, true); });
          say(step.short, step.long);
          if (n < 4) return;
          void st.wait(3500).then(() => {
            if (!st.alive() || mine !== run) return;
            const now = play();
            if (!finished) {
              finished = true;
              st.win(now.p.W / 2, now.p.H * 0.35, now.hoho);
              ctx.sfx.success();
              ctx.celebrate();
            }
            now.say(set.done.short, set.done.long);
          });
        }, b => {
          art(st, b, `<ellipse rx="46" ry="34" fill="#4fb3ea" ${L}/>`, 0, 4);
          art(st, b, `<ellipse rx="17" ry="12" fill="#8f9fbc" ${L}/>`, 0, -6);
          word(st, b, 0, 30, set.tap, 14);
        }, layer));
        const els: Art[] = set.drops.map((drop, i) => {
          const [x, y] = p.tall ? [116 + i * 168, 426] : [482, 130 + i * 128];
          return tile(st, x, y, 156, 100, [drop.name, DROPS[drop.start]], drop.name, 'drop', () => {
            const { ctx, say } = play();
            cur = i;
            only(els, i);
            ctx.sfx.tick();
            clear();
            say(drop.short, drop.long);
          }, '#fffdf7', 0.9, layer);
        });
        if (cur !== null) only(els, cur);
      },
    };
  };
}

// ---------- Explore 2: a longer pipe reaches more homes ----------
function pipes(set: Explore3['pipe']): () => Topic {
  /** Houses drawn, per row, size. */
  const HOUSES = [[5, 5, 1], [20, 5, 0.62], [63, 9, 0.38]];
  return () => {
    let level = 0;
    return {
      name: set.tab, hello: set.intro.short, intro: set.intro.long, sky: '#c9ecf7', floor: 350,
      box: tall => (tall ? [10, 18, 380, 454] : [12, 20, 588, 304]),
      draw(play) {
        const { st, p, layer, hoho } = play();
        const view = st.g(0, 0, layer);
        const counter = (text: string) => { art(st, view, card(150, 38, '#fffdf7', 12), 280, 48); word(st, view, 280, 55, text, 20); };
        function paint() {
          view.replaceChildren();
          art(st, view, card(376, 304, '#eaf6dc', 24), 200, 172);
          paper(st, view, TAPW, 48, 92, 1.4);
          if (!level) {
            counter(set.none.count);
            [[130, 210], [250, 260], [300, 180]].forEach(([x, y]) => paper(st, view, FIG.kid('sad'), x, y));
            return;
          }
          const [total, per, k] = HOUSES[level - 1], gap = 280 / per, rows = Math.ceil(total / per), rowH = Math.min(46, 196 / rows);
          art(st, view, line(`M62 90 H92 V${134 + (rows - 1) * rowH}`, '#4fb3ea', 10));
          for (let i = 0; i < total; i++) {
            const col = i % per, row = Math.floor(i / per), x = 106 + gap * (col + 0.5), y = 128 + row * rowH;
            if (level < 3 || i < 12) paper(st, view, HOUSE, x, y, k, i * (level === 3 ? 6 : 30));
            else art(st, view, HOUSE, x, y, k);
            if (col === 0) art(st, view, DROP, 106 + gap * 0.5 - 22 * k - 6, y, 0.5);
          }
          counter(set.levels[level - 1].short);
        }
        const [bx, by] = p.tall ? [200, 418] : [500, 172];
        action(pic(st, bx, by, 200, 104, set.add, 'pipe', () => {
          const now = play();
          level = (level + 1) % 4;
          now.ctx.sfx.tick();
          paint();
          const told = level ? set.levels[level - 1] : set.none;
          now.say(told.short, told.long);
          if (level === 3) { st.burst(now.p.W / 2, now.p.H * 0.35); now.hoho.mood('happy'); }
          else if (!level) now.hoho.mood('calm');
        }, b => {
          art(st, b, card(196, 100, '#fffdf7'));
          art(st, b, line('M-44 0 H20', '#4fb3ea', 12) + P('M22 -16 L46 0 L22 16Z', '#4fb3ea'), 0, -10);
          word(st, b, 0, 38, set.add, 14);
        }, layer));
        paint();
        if (level === 3) hoho.mood('happy');
      },
    };
  };
}

export function grade3Explore(el: HTMLElement, ctx: ToyContext, set: Explore3): View {
  // 14: these pictures leave their lower left corner empty, so Hoho needs no extra room.
  return popPages(el, ctx, [set.ripples.tab, set.pipe.tab], [ripples(set.ripples), pipes(set.pipe)], 14);
}

// ---------- Challenge: tap the pictures in order into the chain. Tap a placed one to take it back ----------
type Order = ChainQuestion & { kind: 'chain' | 'rank' };
/** What the child did is kept outside the drawing, so turning the device keeps it. */
interface Game { placed: number[]; said: string; busy: boolean; solved: boolean }
const fresh = (): Game => ({ placed: [], said: 'Tap in order.', busy: false, solved: false });

/** One question's picture. Used by Challenge and by "Show me". */
function board(el: HTMLElement, q: Order, ctx: ToyContext, game: Game) {
  const st = createStage();
  const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root));
  el.append(root);
  const n = q.tiles.length, scene = SCENE_ART[q.lines[0]];
  const slotX = (i: number) => 200 + (i - (n - 1) / 2) * 98;
  let width = 400, height = 300, hoho!: ReturnType<typeof guide>, els: Art[] = [];
  let homes: [number, number][] = [], small = 1, said: SVGElement;
  function lay(move: boolean) {
    els.forEach((e, i) => {
      const k = game.placed.indexOf(i);
      const [x, y, s] = k >= 0 ? [slotX(k), 188, small] : [...homes[i], 1];
      press(e, false);
      if (move) void st.go(e, x, y, { s, ms: k >= 0 ? 500 : 400 });
      else st.place(e, x, y, 0, s);
    });
    said.textContent = game.said;
  }
  const cheer = () => game.placed.forEach((i, k) => hop(st, els[i].b, k * 180));
  fitted(st, p => {
    ({ W: width, H: height } = p);
    // A wide screen has the cards in one row, with room on the left for Hoho.
    const layer = backdrop(st, p, '#f7efd6', 400, p.tall ? [8, 10, 384, n === 3 ? 402 : 478] : [-155, 10, 620, 382], 8, 14);
    // The story picture: tap it to hear the story.
    action(pic(st, 200, 66, 264, 108, q.lines[0], 'story', () => read(ctx, `${q.lines[0]} ${q.prompt}`), b => {
      art(st, b, card(264, 108, '#fffdf7', 24));
      art(st, b, scene.thing, 0, -8);
      word(st, b, 0, 42, scene.title, 17);
    }, layer));
    art(st, layer, line(`M${slotX(0)} 188 H${slotX(n - 1)}`, '#8a5a34', 5));
    for (let i = 0; i < n; i++) {
      art(st, layer, '<rect x="-44" y="-52" width="88" height="104" rx="18" fill="#efe6d2" stroke="#8a5a34" stroke-width="2.5" stroke-dasharray="7 7"/>', slotX(i), 188);
      word(st, layer, slotX(i), 196, i + 1, 28);
    }
    word(st, layer, slotX(0), 260, q.kind === 'rank' ? 'fewest' : 'first', 16);
    word(st, layer, slotX(n - 1), 260, q.kind === 'rank' ? 'most' : 'last', 16);
    said = word(st, layer, 200, 260, game.said, 16);
    const stacked = p.tall && n === 4;
    const w = n === 3 ? 118 : stacked ? 168 : 128;
    small = n === 3 ? 0.74 : 87 / w;
    homes = q.tiles.map((_, i): [number, number] => {
      if (stacked) return [108 + (i % 2) * 186, 322 + (i >> 1) * 112];
      return [200 + (i - (n - 1) / 2) * (n === 3 ? 128 : 134), p.tall ? 356 : 336];
    });
    els = q.tiles.map((text, i) => tile(st, ...homes[i], w, 104, STEP_ART[words(text)], words(text), 'card', () => {
      if (game.busy) return;
      const k = game.placed.indexOf(i);
      if (k >= 0) game.placed.splice(k, 1); else game.placed.push(i);
      ctx.sfx.tick();
      game.said = STEP_ART[words(text)][0];
      lay(true);
      read(ctx, words(text));
    }, '#fffdf7', 1, layer));
    lay(false);
    hoho = guide(st, p);
    if (game.solved) cheer();
  });
  return {
    st, root,
    /** Acts the answer out. A first wrong try leaves the picture ready for a second one. */
    async react(ok: boolean, tries: number) {
      game.busy = true;
      if (ok) { game.solved = true; cheer(); st.win(width / 2, height * 0.35, hoho); return; }
      hoho.mood('hmm');
      game.placed.filter((i, k) => q.tiles[i] !== q.order[k]).forEach(i => shake(st, els[i].b));
      if (tries >= 2) return;
      await st.wait(1700);
      if (!st.alive()) return;
      game.placed = [];
      lay(true);
      hoho.mood('calm');
      game.busy = false;
    },
    destroy: () => { st.destroy(); root.remove(); },
  };
}

// The scene never gives the answer away: a wrong try only gets a gentle shake and a puzzled Hoho.
export function grade3Challenge(el: HTMLElement, q: Order, ctx: ToyContext): ChallengeView<ChainAnswer> {
  let game = fresh(), view = board(el, q, ctx, game), tries = 0;
  let acting: Promise<void> | undefined;
  const full = () => game.placed.length === q.order.length;
  return {
    // Check calls this: the scene then shows what the child's answer does.
    getAnswer: () => {
      if (!full()) return null;
      const answer = game.placed.map(i => q.tiles[i]);
      const ok = q.order.every((t, i) => answer[i] === t);
      if (!ok) tries++;
      acting = view.react(ok, tries);
      return answer;
    },
    hasAnswer: full,
    // Mode main: the verdict waits until the scene has reacted.
    settle: () => acting,
    reset: () => { view.destroy(); acting = undefined; game = fresh(); view = board(el, q, ctx, game); },
    destroy: () => view.destroy(),
  };
}

/** "Show me": the pictures already in their places. */
export function grade3Show(el: HTMLElement, q: Order, ctx: ToyContext): { box: HTMLElement; view: View } {
  const game = fresh();
  game.placed = q.order.map(t => q.tiles.indexOf(t));
  const view = board(el, q, ctx, game);
  view.st.root.style.pointerEvents = 'none';
  void view.react(true, 0);
  return { box: view.root, view: { destroy: view.destroy } };
}
