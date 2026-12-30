// Grade 3 Challenge in mode main. The pictures in the scene are the buttons, and every drawing is
// made again from what the child did, so turning the device keeps the answer.
// The scene never gives the answer away: a wrong try only gets a puzzled Hoho.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { QuizQuestion } from '../../../packs/math/shapes';
import { h } from '../../../ui/dom';
import { fitted } from '../measureIt/grade1';
import { createStage, type Piece, type Stage2D } from '../measureIt/stage';
import { guide, hop, type Page } from '../patterns/grade1';
import { FACE_PRINTS, cornersOf, type ShapeId, type ShapeView } from './data';
import { scene } from './grade2';
import { pulled, pullShape } from './grade3';
import { boxBtn, flatCut, paper, solidBtn, word } from './scenes';

const INK = '#3a2a24', WHITE = '#fffdf7', GOLD = '#ffcf3f', PLUM = '#9b85e0';
const shake = (st: Stage2D, e: Element) => st.play(e, [{ translate: '0 0' }, { translate: '-7px 0' }, { translate: '7px 0' }, { translate: '0 0' }], { duration: 300, iterations: 2 });
type ViewOf<T extends ShapeView['type']> = Extract<ShapeView, { type: T }>;

/** What the child did is kept here, outside the drawing. */
interface State { chosen: string | null; pull: number; moved: boolean; solved: boolean; wrong: boolean }
interface Round { st: Stage2D; p: Page; q: QuizQuestion; ctx: ToyContext; s: State }
/** What the drawing on screen can do. */
interface Drawn {
  /** Sets the right answer, for "Show me". */
  solve(): void;
  /** What happens in the scene on Check, besides Hoho. */
  react(ok: boolean): void;
}
type Maker = (r: Round) => Drawn;

/** Pictures that are the answer buttons: tap one, then Check. */
function picks({ st, ctx, q, s }: Round, add: (key: string, i: number, pick: () => void) => Piece): Drawn {
  const made = new Map<string, Piece>();
  q.options.forEach((key, i) => {
    const e = add(key, i, () => {
      s.chosen = key;
      made.forEach((x, k) => x.setAttribute('aria-pressed', String(k === key)));
      ctx.sfx.tick();
    });
    e.dataset.role = 'game-pick';
    e.setAttribute('aria-pressed', String(s.chosen === key));
    made.set(key, e);
  });
  return {
    solve: () => made.get(q.target)?.dispatchEvent(new Event('click')),
    react(ok) {
      const e = made.get(s.chosen ?? '');
      if (e) (ok ? hop : shake)(st, e);
    },
  };
}

/** The prints of a solid, and four solids without names. */
const prints: Maker = r => {
  const { st, p, q } = r;
  const faces = FACE_PRINTS[(q.view as ViewOf<'prints'>).id]!;
  const layer = scene(st, p, '#c9ecf7', 420, 244, 590);
  if (p.tall) paper(st, 194, 66, 384, 100, WHITE, layer);
  else paper(st, 112, 135, 214, 160, WHITE, layer);
  faces.forEach((f, i) => {
    const inRow = p.tall ? faces.length : Math.min(3, faces.length), rows = Math.ceil(faces.length / inRow);
    const line = Math.floor(i / inRow), count = Math.min(inRow, faces.length - line * inRow);
    const x = (p.tall ? 194 : 112) + (i % inRow - (count - 1) / 2) * 62;
    const y = (p.tall ? 66 : 135) + (line - (rows - 1) / 2) * 66;
    const o = flatCut(st, f, f === 'rectangle' ? 20 : 24, st.g(x, y, layer), '#7a6ad8');
    o.classList.add('mi-pop');
    st.play(o, [{ scale: '1 0' }, { scale: '1 1' }], { duration: 620, delay: i * 120, easing: 'cubic-bezier(.3,1.7,.5,1)', fill: 'backwards' });
  });
  return picks(r, (id, i, pick) => {
    const [x, y] = p.tall ? [102 + (i % 2) * 184, 206 + Math.floor(i / 2) * 150] : [330 + (i % 2) * 150, 72 + Math.floor(i / 2) * 132];
    return solidBtn(st, x, y, id as ShapeId, p.tall ? 1.2 : 1, `Solid ${i + 1}`, pick, layer);
  });
};

/** Post the shape into the regular or the irregular box. */
const post: Maker = r => {
  const { st, p, q, s } = r;
  const { id, pull } = q.view as ViewOf<'post'>;
  const layer = scene(st, p, '#e3f1da', 372, 232, 560);
  const home: [number, number] = p.tall ? [194, 150] : [110, 145];
  const boxes: [number, number][] = p.tall ? [[100, 380], [288, 380]] : [[310, 200], [475, 200]];
  const above = (i: number): [number, number] => [boxes[i][0], boxes[i][1] - 80];
  const at = q.options.indexOf(s.chosen ?? '');
  const card = st.g(0, 0, layer);
  card.classList.add('mi-ghost');
  const shape = st.paper(st.el('g', {}, card));
  st.el('path', { d: 'M' + pulled(cornersOf(id), pull).map(c => c.join(' ')).join('L') + 'Z', fill: PLUM, stroke: INK, 'stroke-width': 3 }, shape);
  if (at < 0) st.place(card, ...home, 0, 0.9); else st.place(card, ...above(at), 0, 0.4);
  return picks(r, (label, i, pick) => boxBtn(st, ...boxes[i], 160, 110, label, () => {
    pick();
    void st.go(card, ...above(i), { s: 0.4 });
  }, o => {
    paper(st, 0, 4, 150, 94, '#f6b45e', o);
    paper(st, 0, -34, 96, 10, INK, o, 5);
    word(st, 0, 24, label, 26, o);
  }, layer));
};

/** Drag one corner until every side is equal. */
const mend: Maker = ({ st, p, q, ctx, s }) => {
  const { id, pull } = q.view as ViewOf<'mend'>;
  const layer = scene(st, p, '#fdeccd', 372, 232, 470);
  const [cx, cy, k] = p.tall ? [194, 250, 1.15] : [235, 146, 0.95];
  const shape = pullShape(st, layer, cx, cy, k, {
    n: () => cornersOf(id), pull: () => s.pull, min: -48, max: 48, fill: () => GOLD,
    changed: v => { s.pull = v; s.moved = true; ctx.sfx.tick(); },
  });
  return {
    solve() { s.pull = q.target === 'regular' ? 0 : pull; s.moved = true; shape.paint(); },
    react() {},
  };
};

const GAMES: Partial<Record<ShapeView['type'], Maker>> = { prints, post, mend };

function grade3Scene(el: HTMLElement, q: QuizQuestion, ctx: ToyContext) {
  const st = createStage();
  const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root));
  el.append(root);
  const view = q.view!;
  const s: State = { chosen: null, pull: view.type === 'mend' ? view.pull : 0, moved: false, solved: false, wrong: false };
  let drawn!: Drawn, pip!: ReturnType<typeof guide>, mid: [number, number] = [200, 110];
  fitted(st, p => {
    drawn = GAMES[view.type]!({ st, p, q, ctx, s });
    pip = guide(st, p);
    if (s.solved) pip.mood('happy'); else if (s.wrong) pip.mood('hmm');
    mid = [p.W / 2, p.H * 0.3];
  });
  return {
    st,
    answer: () => (view.type !== 'mend' ? s.chosen : s.moved ? (s.pull === 0 ? 'regular' : 'irregular') : null),
    react(ok: boolean) {
      s.solved = ok;
      s.wrong = !ok;
      drawn.react(ok);
      if (ok) st.win(...mid, pip); else pip.mood('hmm');
    },
    solve: () => drawn.solve(),
    destroy: () => { st.destroy(); root.remove(); },
  };
}

export function grade3Challenge(el: HTMLElement, q: QuizQuestion, ctx: ToyContext): ChallengeView<string | null> {
  let page = grade3Scene(el, q, ctx);
  return {
    // Check calls this: the scene then shows what the child's answer does.
    getAnswer: () => {
      const a = page.answer();
      if (a !== null) page.react(a === q.target);
      return a;
    },
    hasAnswer: () => page.answer() !== null,
    reset: () => { page.destroy(); page = grade3Scene(el, q, ctx); },
    destroy: () => page.destroy(),
  };
}

export function grade3Show(el: HTMLElement, q: QuizQuestion, ctx: ToyContext): View {
  const page = grade3Scene(el, q, ctx);
  page.solve();
  page.react(true);
  page.st.root.style.pointerEvents = 'none'; // pictures are buttons, so the page stops listening
  return { destroy: page.destroy };
}
