// Grade 3 Challenge in mode main. The pictures in the scene are the buttons, and every drawing is
// made again from what the child did, so turning the device keeps the answer.
// The scene never gives the answer away: a wrong try only gets a puzzled Hoho.
import type { ChallengeView, ToyContext } from '../../../core/types';
import type { AngleQuestion, AngleView } from '../../../packs/math/angles';
import { isRight } from './shared';
import { h } from '../../../ui/dom';
import { boxTap, cut, word } from '../count20/scenes';
import { fit } from '../count20/grade2';
import { fitted, guide } from '../measureIt/grade1';
import { createStage, type Piece, type Stage2D } from '../measureIt/stage';
import { BLUE_SKY, PALE_GREEN, sad } from '../mirrorMove/page';
import { hop, lawn, roundTap, type Page } from './grade2';
import { corner, croc, drag, paper, shake, thing, type Croc } from './grade3';
import { MOUTH_WORDS, THINGS } from './shared';

const INK = '#3a2a24';
type ViewOf<T extends AngleView['type']> = Extract<AngleView, { type: T }>;

/** What the child did is kept here, outside the drawing. */
interface State {
  chosen: string | null;
  /** The mouth the child opens, and whether they moved it. */
  deg: number; moved: boolean;
  /** Things tapped, by their number in THINGS. */
  on: Set<number>;
  /** The square corner lies over the mouth. */
  out: boolean;
  solved: boolean; wrong: boolean;
}
interface Round { st: Stage2D; p: Page; q: AngleQuestion; ctx: ToyContext; s: State }
/** What the drawing on screen can do. */
interface Drawn {
  /** Sets the right answer, for "Show me". */
  solve(): void;
  /** What happens in the scene on Check, besides Hoho. */
  react(ok: boolean): void;
}
type Maker = (r: Round) => Drawn;

const compareGame: Maker = ({ st, p, q, ctx, s }) => {
  const { deg, rot } = q.view as ViewOf<'mouth'>;
  lawn(st, p, BLUE_SKY);
  const cards = new Map<string, Piece>();
  let lay = () => {};
  const build = (hinge: [number, number], park: [number, number], at: [number, number][]) => () => {
    croc(st, ...hinge, rot, deg, 112);
    const tool = st.g(...park); // drawn after the crocodile: the square corner lies over the mouth
    corner(st, tool, 34);
    if (s.out) st.place(tool, ...hinge, -rot, 1.4);
    lay = () => { s.out = true; void st.go(tool, ...hinge, { r: -rot, s: 1.4 }); };
    roundTap(st, tool, 34, 'Try the square corner', () => {
      if (!s.out) return lay();
      s.out = false;
      void st.go(tool, ...park);
    });
    ([['smaller', 'smaller', 45], ['right', 'right angle', 90], ['bigger', 'bigger', 135]] as const).forEach(([key, name, a], i) => {
      const o = st.g(...at[i]), b = cut(st, o);
      st.el('rect', { x: -48, y: -44, width: 96, height: 88, rx: 14, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, b);
      const e = a * Math.PI / 180, cx = a > 90 ? 6 : -16;
      st.el('path', { d: `M${cx + 34} 10 H${cx} L${cx + 34 * Math.cos(e)} ${10 - 34 * Math.sin(e)}`, fill: 'none', stroke: '#047857', 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, b);
      word(st, 0, 35, name, 16, b);
      o.classList.add('fp-card');
      boxTap(st, o, 96, 88, name, () => {
        s.chosen = key;
        cards.forEach((x, k) => x.setAttribute('aria-pressed', String(k === key)));
        ctx.sfx.tick();
      });
      o.dataset.role = 'game-pick';
      o.setAttribute('aria-pressed', String(s.chosen === key));
      cards.set(key, o);
    });
  };
  fit(st, p,
    [320, 310, build([158, 176], [272, 44], [[56, 262], [160, 262], [264, 262]])],
    [600, 200, build([142, 164], [268, 40], [[340, 110], [444, 110], [548, 110]])]);
  return {
    solve: () => cards.get(q.target)?.dispatchEvent(new Event('click')),
    react(ok) {
      const e = cards.get(s.chosen ?? '');
      if (!ok) { if (e) shake(st, e); return; }
      if (e) hop(st, e);
      lay();
    },
  };
};

const openGame: Maker = ({ st, p, q, ctx, s }) => {
  const { want } = q.view as ViewOf<'open'>;
  lawn(st, p, PALE_GREEN);
  let c!: Croc, hinge: [number, number] = [0, 0];
  const build = (mouth: [number, number], label: [number, number]) => () => {
    hinge = mouth;
    c = croc(st, ...mouth, 0, s.deg);
    paper(st, ...label, 270, 46);
    word(st, label[0] + 135, label[1] + 30, want === 'right' ? 'exactly a right angle' : MOUTH_WORDS[want], 18);
    drag(st, ctx, c, () => [spot.ox + hinge[0] * spot.s, spot.oy + hinge[1] * spot.s], v => { s.deg = v; s.moved = true; });
  };
  const spot = fit(st, p,
    [290, 256, build([145, 230], [10, 6])],
    [560, 190, build([415, 164], [6, 60])]);
  return {
    solve() { s.deg = Number(q.target); s.moved = true; c.set(s.deg); },
    react() {},
  };
};

const cornersGame: Maker = ({ st, p, q, ctx, s }) => {
  const { order } = q.view as ViewOf<'corners'>;
  lawn(st, p, BLUE_SKY);
  const els: Piece[] = [];
  const build = (cols: number) => () => {
    paper(st, 4, 4, cols * 108 + 8, Math.ceil(6 / cols) * 104 + 8);
    order.forEach((i, k) => {
      const o = thing(st, k, cols, i, () => {
        if (!s.on.delete(i)) s.on.add(i);
        o.setAttribute('aria-pressed', String(s.on.has(i)));
        ctx.sfx.tick();
      });
      o.setAttribute('aria-pressed', String(s.on.has(i)));
      o.dataset.role = 'game-pick';
      els[i] = o;
    });
  };
  fit(st, p, [340, 224, build(3)], [232, 328, build(2)]);
  return {
    solve: () => q.target.split(', ').forEach(name => els[THINGS.findIndex(t => t.name === name)].dispatchEvent(new Event('click'))),
    react(ok) { if (ok) s.on.forEach(i => hop(st, els[i])); },
  };
};

const GAMES: Partial<Record<AngleQuestion['kind'], Maker>> = { compare: compareGame, openMouth: openGame, corners: cornersGame };

export function buildGrade3(el: HTMLElement, q: AngleQuestion, ctx: ToyContext) {
  const st = createStage();
  const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root));
  el.append(root);
  const s: State = { chosen: null, deg: q.view.type === 'open' ? q.view.start : 0, moved: false, on: new Set(), out: false, solved: false, wrong: false };
  let drawn!: Drawn, pip!: ReturnType<typeof guide>, mid: [number, number] = [200, 110];
  fitted(st, p => {
    drawn = GAMES[q.kind]!({ st, p, q, ctx, s });
    pip = guide(st, p);
    if (s.solved) pip.mood('happy'); else if (s.wrong) pip.mood('hmm');
    mid = [p.W / 2, p.H * 0.35];
  });
  const answer = () => {
    if (q.kind === 'openMouth') return s.moved ? String(s.deg) : null;
    if (q.kind === 'corners') return s.on.size ? THINGS.filter((_, i) => s.on.has(i)).map(t => t.name).join(', ') : null;
    return s.chosen;
  };
  return {
    answer,
    react(ok: boolean) {
      s.solved = ok;
      s.wrong = !ok;
      drawn.react(ok);
      if (ok) st.win(...mid, pip); else sad(st, pip);
    },
    solve: () => drawn.solve(),
    destroy: () => { st.destroy(); root.remove(); },
  };
}

export function grade3Challenge(el: HTMLElement, q: AngleQuestion, ctx: ToyContext): ChallengeView<string | null> {
  let page = buildGrade3(el, q, ctx);
  return {
    // Check calls this: the scene then shows what the child's answer does.
    getAnswer: () => {
      const a = page.answer();
      if (a !== null) page.react(isRight(q, a));
      return a;
    },
    hasAnswer: () => page.answer() !== null,
    reset: () => { page.destroy(); page = buildGrade3(el, q, ctx); },
    destroy: () => page.destroy(),
  };
}
