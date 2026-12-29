// Grade 2 Challenge in mode main. The pictures in the scene are the buttons, and every drawing is
// made again from what the child did, so turning the device keeps the answer.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { QuizQuestion } from '../../../packs/math/shapes';
import { h } from '../../../ui/dom';
import { fitted } from '../measureIt/grade1';
import { createStage, type Piece, type Stage2D } from '../measureIt/stage';
import { guide, hop, type Page } from '../patterns/grade1';
import type { ShapeId } from './data';
import { scene } from './grade2';
import { FLAT, flatCut, flatD, paper, shaped, solidBtn, thingCut, word, type Flat } from './scenes';

const WHITE = '#fffdf7', RED = '#d8423a', BLUE = '#4fb3ea';
const shake = (st: Stage2D, e: Element) => st.play(e, [{ translate: '0 0' }, { translate: '-7px 0' }, { translate: '7px 0' }, { translate: '0 0' }], { duration: 300, iterations: 2 });

type Add = (key: string, make: (pick: () => void) => Piece) => void;
/** Draws one question; what it returns shows the scene's answer to a right pick. */
type Maker = (st: Stage2D, p: Page, q: QuizQuestion, add: Add) => ((move: boolean) => void) | void;

/** A shape and the numbers 1 to 10. A right pick pops a dot on every corner. */
const corners: Maker = (st, p, q, add) => {
  const id = (q.view as { id: Flat }).id;
  const layer = scene(st, p, '#e3f1da', 302, 236, 500);
  const [cx, cy, r] = p.tall ? [194, 158, 132] : [82, 140, 76];
  flatCut(st, id, r, st.g(cx, cy, layer));
  q.options.forEach((n, i) => {
    const [x, y] = p.tall ? [40 + (i % 5) * 77, 340 + Math.floor(i / 5) * 84] : [199 + (i % 5) * 68, 96 + Math.floor(i / 5) * 90];
    add(n, pick => shaped(st, x, y, flatD('circle', 28), n, pick, b => {
      flatCut(st, 'circle', 28, b, WHITE);
      word(st, 0, 10, n, 29, b);
    }, layer, 68));
  });
  return move => FLAT[id].p!(r).forEach(([x, y], i) => {
    const dot = flatCut(st, 'circle', 15, st.g(cx + x, cy + y, layer), RED);
    if (move) st.play(dot, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: i * 150, fill: 'backwards' });
  });
};

/** Four white spots on and around the pond. */
const spot: Maker = (st, p, _q, add) => {
  const layer = scene(st, p, '#c9ecf7', 420, 244, 460);
  const [cx, cy, r] = p.tall ? [194, 200, 154] : [214, 138, 118];
  flatCut(st, 'circle', r, st.g(cx, cy, layer), BLUE);
  const edge = r * 0.707;
  const spots = {
    centre: [cx, cy], boundary: [cx + edge, cy - edge], water: [cx - r * 0.48, cy + r * 0.4],
    outside: p.tall ? [334, 408] : [424, 232],
  };
  Object.entries(spots).forEach(([key, [x, y]], i) =>
    add(key, pick => shaped(st, x, y, flatD('circle', 23), `Spot ${i + 1}`, pick, b => flatCut(st, 'circle', 22, b, WHITE), layer, 70)));
};

/** A real thing on a card, and four named solids. */
const thing: Maker = (st, p, q, add) => {
  const id = (q.view as { id: ShapeId }).id;
  const layer = scene(st, p, '#fdeccd', 172, 232, 470);
  const [x, y, w, ht, k] = p.tall ? [194, 82, 190, 150, 1.9] : [86, 134, 170, 176, 2.3];
  paper(st, x, y, w, ht, WHITE, layer);
  thingCut(st, id, st.g(x, y, layer), k);
  q.options.forEach((name, i) => {
    const [sx, sy] = p.tall ? [102 + (i % 2) * 184, 244 + Math.floor(i / 2) * 148] : [262 + (i % 2) * 150, 64 + Math.floor(i / 2) * 128];
    add(name, pick => {
      const e = solidBtn(st, sx, sy, name as ShapeId, p.tall ? 1.1 : 0.9, name, pick, layer);
      word(st, 0, p.tall ? 68 : 57, name, 24, e);
      return e;
    });
  });
};

const SCENES: Partial<Record<string, Maker>> = { corners, spot, thing };

function grade2Scene(el: HTMLElement, q: QuizQuestion, ctx: ToyContext) {
  const st = createStage();
  const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root));
  el.append(root);
  // What the child chose is kept outside the drawing, so turning the device keeps it.
  let chosen: string | null = null, busy = false, won = false;
  let page!: Page, hoho!: ReturnType<typeof guide>;
  let cheer: ReturnType<Maker>;
  const made = new Map<string, Piece>();
  const add: Add = (key, make) => {
    const e = make(() => {
      if (busy) return;
      chosen = key;
      made.forEach((x, k) => x.setAttribute('aria-pressed', String(k === key)));
      ctx.sfx.tick();
    });
    e.dataset.role = 'game-pick';
    e.setAttribute('aria-pressed', String(chosen === key));
    made.set(key, e);
  };
  fitted(st, p => {
    page = p;
    made.clear();
    cheer = SCENES[q.view!.type]!(st, p, q, add);
    hoho = guide(st, p);
    if (won) cheer?.(false);
  });
  return {
    st, root,
    answer: () => chosen,
    /** Sets the answer, for "Show me". */
    choose: (key: string) => { made.get(key)?.dispatchEvent(new Event('click')); },
    async react(ok: boolean) {
      busy = true;
      const e = made.get(chosen!);
      if (ok) {
        won = true;
        if (e) hop(st, e);
        cheer?.(true);
        return st.win(page.W / 2, page.H * 0.3, hoho);
      }
      if (e) shake(st, e);
      hoho.mood('hmm');
      await st.wait(1200);
      busy = false;
    },
    destroy: () => { st.destroy(); root.remove(); },
  };
}

// The scene never gives the answer away: a wrong try only gets a puzzled Hoho.
export function grade2Challenge(el: HTMLElement, q: QuizQuestion, ctx: ToyContext): ChallengeView<string | null> {
  let view = grade2Scene(el, q, ctx);
  let acting: Promise<void> | undefined;
  return {
    // Check calls this: the scene then shows what the child's answer does.
    getAnswer: () => {
      const a = view.answer();
      if (a !== null) acting = view.react(a === q.target);
      return a;
    },
    hasAnswer: () => view.answer() !== null,
    // Mode main: the verdict waits until the scene has reacted.
    settle: () => acting,
    reset: () => { view.destroy(); acting = undefined; view = grade2Scene(el, q, ctx); },
    destroy: () => view.destroy(),
  };
}

export function grade2Show(el: HTMLElement, q: QuizQuestion, ctx: ToyContext): View {
  const view = grade2Scene(el, q, ctx);
  view.choose(q.target);
  void view.react(true);
  view.st.root.style.pointerEvents = 'none'; // pictures are buttons, so the page stops listening
  return { destroy: view.destroy };
}
