// Grade 2 in mode main: the same pictures, laid out to the shape of the screen. Every drawing is made
// again from what the child did, so turning the device keeps it.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { ChainAnswer, ChainQuestion, Explore2 } from '../../../packs/gp/causeChain';
import { h } from '../../../ui/dom';
import { fitted } from '../../math/measureIt/grade1';
import { createStage } from '../../math/measureIt/stage';
import { guide } from '../../math/patterns/grade1';
import { card } from '../questionQuest/art';
import { stamp, tile } from '../sourceSleuth/scenes';
import { YES } from '../sourceSleuth/art';
import { art, hop, only, pic, popUp, press, shake, word, type Art } from '../whoseView/scenes';
import {
  at, BEEFLOWER, BIRD, C, CLOUD, DROP, DUCK, EFFECT_ART, FIG, FLOWER, ICE, line, P, PUDDLE, ROAD, SCENE_ART, SPROUT, SUN,
  TREE, WEIGH_ART, type Pictured,
} from './art';
import { backdrop, popPages, type Topic } from './grade1';
import { action, beat, paper, read, swim } from './scenes';

// ---------- Explore 1: start something, then tap the newest thing to see what it makes ----------
const STEPS: Record<string, string> = {
  rain: CLOUD + at(-14, 22, 0.7, DROP) + at(12, 24, 0.7, DROP),
  drink: at(0, 6, 1.2, SPROUT) + at(22, -18, 0.7, DROP),
  flower: at(0, 2, 1.1, FLOWER),
  bee: BEEFLOWER,
  hot: SUN,
  melt: at(-4, 0, 1.1, ICE),
  puddle: PUDDLE + at(-8, -16, 0.8, DROP),
  duck: at(0, 16, 1, PUDDLE) + at(0, -4, 0.9, DUCK),
};

/** A tall screen shows the chain as a square, a wide one as a single row. */
function chainGrow(set: Explore2['chain']): () => Topic {
  return () => {
    let start = -1, n = 0, run = 0;
    return {
      name: set.tab, hello: set.intro.short, intro: set.intro.long, sky: '#c9ecf7', floor: 380,
      box: tall => (tall ? [12, 60, 376, 412] : [0, 30, 670, 270]),
      draw(play) {
        const { st, p, layer } = play();
        const SPOT = p.tall ? [[108, 132], [294, 132], [294, 300], [108, 300]] : [0, 1, 2, 3].map(i => [80 + i * 170, 100]);
        const ARROWS = p.tall ? [[201, 132, 0], [294, 216, 90], [201, 300, 180]] : [0, 1, 2].map(i => [165 + i * 170, 100, 0]);
        const stage = st.g(0, 0, layer);
        let next: Element | null = null;
        function show(i: number, fresh: boolean) {
          const step = set.paths[start].steps[i], [x, y] = SPOT[i];
          if (i) {
            const [ax, ay, turn] = ARROWS[i - 1];
            art(st, stage, P('M-12 -7 H2 V-15 L18 0 L2 15 V7 H-12Z', '#ffcf3f'), ax, ay, p.tall ? 1 : 0.8).b.setAttribute('transform', `rotate(${turn})`);
          }
          next?.remove();
          next = null;
          const o: Art = action(tile(st, x, y, 150, 134, [step.name, STEPS[step.id]], step.name, 'step', () => {
            const { ctx, say } = play();
            if (i === n - 1 && n < set.paths[start].steps.length) return add();
            ctx.sfx.tick();
            hop(st, o.b);
            say(step.short, step.long);
          }, '#fffdf7', 1.15, stage));
          if (fresh) popUp(st, o.b);
          if (i === n - 1 && n < set.paths[start].steps.length) {
            const ring = art(st, o.b, C(0, 0, 9, '#047857') + line('M-3 -4 L3 0 L-3 4', '#fffdf7'), 58, -50);
            beat(st, ring);
            next = ring;
          }
        }
        function add() {
          const { ctx, say } = play();
          const i = n++, step = set.paths[start].steps[i], mine = run;
          show(i, true);
          ctx.sfx.tick();
          say(step.short, step.long);
          if (n < set.paths[start].steps.length) return;
          void st.wait(2400).then(() => {
            if (!st.alive() || mine !== run) return;
            const now = play();
            st.win(now.p.W / 2, now.p.H * 0.35, now.hoho);
            ctx.sfx.success();
            ctx.celebrate();
            now.say(set.done.short, set.done.long);
          });
        }
        const starts: Art[] = set.paths.map((path, i) => {
          const [x, y] = p.tall ? [i ? 294 : 108, 420] : [i ? 420 : 250, 248];
          return tile(st, x, y, 150, 96, [path.name, path.id === 'sun' ? SUN : CLOUD], path.name, 'start', () => {
            start = i;
            n = 0;
            run++;
            next = null;
            stage.replaceChildren();
            only(starts, i);
            add();
          }, '#fffdf7', 0.95, layer);
        });
        if (start >= 0) {
          only(starts, start);
          for (let i = 0; i < n; i++) show(i, false);
        }
      },
    };
  };
}

// ---------- Explore 2: what our choice does to the park ----------
function ourPark(set: Explore2['park']): () => Topic {
  return () => {
    let chosen = -1;
    return {
      name: set.tab, hello: set.intro.short, intro: set.intro.long, sky: '#c9ecf7', floor: 350,
      box: tall => (tall ? [10, 18, 380, 452] : [12, 20, 540, 282]),
      draw(play) {
        const { st, p, layer } = play();
        const view = st.g(0, 0, layer);
        function paint() {
          const id = chosen < 0 ? '' : set.choices[chosen].id;
          view.replaceChildren();
          art(st, view, card(372, 276, '#fffdf7', 24), 200, 160);
          art(st, view, card(352, 120, id === 'pave' ? '#9aa4ad' : '#b7dd8f'), 200, 226);
          if (id === 'pave') {
            beat(st, paper(st, view, SUN, 328, 66, 1.5));
            [70, 200, 330].forEach(x => art(st, view, line('M-26 0 H26', '#fffdf7', 5), x, 268));
            paper(st, view, FIG.girl('sad'), 130, 252, 1.5, 120);
            paper(st, view, FIG.boy('sad'), 256, 252, 1.5, 220);
          } else if (id === 'trees') {
            [78, 200, 322].forEach((x, i) => paper(st, view, TREE, x, 160, 2.1, i * 160));
            paper(st, view, FIG.girl('happy'), 134, 268, 1.4, 400);
            paper(st, view, FIG.boy('happy'), 266, 268, 1.4, 500);
            [[96, 86], [290, 72]].forEach(([x, y], i) => swim(st, paper(st, view, BIRD, x, y, 1, 600 + i * 150)));
          } else {
            paper(st, view, SUN, 328, 66, 1.2);
            paper(st, view, FIG.girl('calm'), 130, 252, 1.5);
            paper(st, view, FIG.boy('calm'), 256, 252, 1.5);
          }
        }
        const els: Art[] = set.choices.map((choice, i) => {
          const [x, y] = p.tall ? [i ? 294 : 108, 420] : [474, 100 + i * 124];
          return tile(st, x, y, 150, 96, [choice.name, choice.id === 'trees' ? TREE : ROAD], choice.name, 'park', () => {
            const { ctx, say, hoho } = play();
            chosen = i;
            only(els, i);
            ctx.sfx.tick();
            paint();
            hoho.mood(choice.mood);
            say(choice.short, choice.long);
          }, '#fffdf7', 1, layer);
        });
        if (chosen >= 0) only(els, chosen);
        paint();
      },
    };
  };
}

export function grade2Explore(el: HTMLElement, ctx: ToyContext, set: Explore2): View {
  return popPages(el, ctx, [set.chain.tab, set.park.tab], [chainGrow(set.chain), ourPark(set.park)]);
}

// ---------- Challenge: one picture, what happens next or the best choice with a reason ----------
type OnePick = ChainQuestion & { kind: 'effect' | 'weigh' };
/** What the child did is kept outside the drawing, so turning the device keeps it. */
interface Game { got: number | null; busy: boolean; solved: boolean }
const fresh = (): Game => ({ got: null, busy: false, solved: false });

function board(el: HTMLElement, q: OnePick, ctx: ToyContext, game: Game) {
  const st = createStage();
  const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root));
  el.append(root);
  const pictures: Record<string, Pictured> = q.kind === 'effect' ? EFFECT_ART : WEIGH_ART;
  const story = `${q.lines[0]} ${q.prompt}`;
  let width = 400, height = 300, hoho!: ReturnType<typeof guide>, els: Art[] = [];
  const paint = () => els.forEach((e, i) => press(e, game.got === i));
  const cheer = () => { stamp(st, els[game.got!], YES, 42, -58); hop(st, els[game.got!].b); };
  fitted(st, p => {
    ({ W: width, H: height } = p);
    const layer = backdrop(st, p, '#f7efd6', p.tall ? 400 : 260, p.tall ? [8, 15, 384, 392] : [18, 40, 664, 220], 8);
    // The story picture: tap it to hear the story.
    const scene = SCENE_ART[q.lines[0]];
    const [sx, sy, sw] = p.tall ? [200, 124, 330] : [155, 150, 270];
    action(pic(st, sx, sy, sw, 214, q.lines[0], 'story', () => read(ctx, story), b => {
      art(st, b, card(sw, 214, '#fffdf7', 26));
      art(st, b, scene.thing, 0, -12, 1.5);
      word(st, b, 0, 92, scene.title, 18);
    }, layer));
    els = q.options.map((text, i) => {
      const [x, y] = p.tall ? [72 + i * 128, 330] : [362 + i * 128, 150];
      return tile(st, x, y, 124, 150, pictures[text], text, 'choice', () => {
        if (game.busy) return;
        game.got = i;
        ctx.sfx.tick();
        paint();
        read(ctx, text);
      }, '#fffdf7', 1, layer);
    });
    paint();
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
export function grade2Challenge(el: HTMLElement, q: OnePick, ctx: ToyContext): ChallengeView<ChainAnswer> {
  let game = fresh(), view = board(el, q, ctx, game), tries = 0;
  let acting: Promise<void> | undefined;
  if (ctx.autoRead) read(ctx, `${q.lines[0]} ${q.prompt}`);
  return {
    // Check calls this: the scene then shows what the child's answer does.
    getAnswer: () => {
      if (game.got === null) return null;
      const answer = q.options[game.got];
      const ok = answer === q.target;
      if (!ok) tries++;
      acting = view.react(ok, tries);
      return answer;
    },
    hasAnswer: () => game.got !== null,
    // Mode main: the verdict waits until the scene has reacted.
    settle: () => acting,
    reset: () => { view.destroy(); acting = undefined; game = fresh(); view = board(el, q, ctx, game); },
    destroy: () => view.destroy(),
  };
}
