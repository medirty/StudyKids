// Grade 2 Challenge in mode main. The pictures in the scene are the buttons, and every drawing is
// made again from what the child did, so turning the device keeps the answer.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { AngleQuestion, AngleView } from '../../../packs/math/angles';
import { PLACES, isRight } from './shared';
import { h } from '../../../ui/dom';
import { boxTap, cut, word } from '../count20/scenes';
import { fit } from '../count20/grade2';
import { fitted, guide } from '../measureIt/grade1';
import { tap } from '../measureIt/rest';
import { createStage, type Piece, type Stage2D } from '../measureIt/stage';
import { BLUE_SKY, PALE_GREEN } from '../mirrorMove/page';
import { SPOTS, lawn, pond, trailIn, turnBy, turtle, waySign, wedge, type Page } from './grade2';

const INK = '#3a2a24';
type ViewOf<T extends AngleView['type']> = Extract<AngleView, { type: T }>;
const shake = (st: Stage2D, e: Element) => st.play(e, [{ translate: '0 0' }, { translate: '-7px 0' }, { translate: '7px 0' }, { translate: '0 0' }], { duration: 300, iterations: 2 });
const hop = (st: Stage2D, e: Element) => st.play(e, [{ translate: '0 0' }, { translate: '0 -14px' }, { translate: '0 0' }], { duration: 360 });

/** What the child did is kept here, outside the drawing. */
interface State { chosen: string | null; turns: number; solved: boolean; wrong: boolean }
interface Round {
  st: Stage2D; p: Page; q: AngleQuestion; ctx: ToyContext; s: State;
  /** Marks a picture as one of the answers. */
  pick(key: string, o: Piece, make: (fn: () => void) => Piece): void;
}
/** Draws the scene; may return what else happens when the answer is right. */
type Maker = (r: Round) => (() => void) | void;

/** A pond where the turtle shows its turn, and shows it again when tapped. */
function replay({ st, ctx, q }: Round, x: number, y: number) {
  const { start, delta } = q.view as ViewOf<'turn'>;
  const c = pond(st, x, y, 110), ghost = turtle(st, x, y, start), trail = trailIn(st, c);
  ghost.o.style.opacity = '.3';
  const t = turtle(st, x, y, start);
  const play = async () => {
    t.job++;
    t.face(start);
    trail.setAttribute('d', '');
    const job = t.job;
    await st.wait(350);
    if (st.alive() && job === t.job) await turnBy(st, ctx, t, delta, trail, 1300);
  };
  t.o.prepend(st.el('circle', { class: 'mi-ring', r: 69 }, t.o));
  st.el('circle', { r: 68, fill: 'transparent' }, t.o);
  tap(t.o, 'Watch the turn again', () => void play());
  void play();
  return () => void play();
}

const sizeGame: Maker = r => {
  const { st, p } = r;
  let again = () => {};
  const build = (at: [number, number], cards: [number, number][]) => () => {
    again = replay(r, ...at);
    ([[90, 'quarter'], [180, 'half'], [360, 'whole']] as const).forEach(([v, name], i) => {
      const o = st.g(...cards[i]), b = cut(st, o);
      st.el('rect', { x: -50, y: -56, width: 100, height: 112, rx: 14, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, b);
      const g = st.g(0, -12, b);
      st.el('circle', { r: 32, fill: v === 360 ? '#ffd766' : '#e2e8f0', stroke: INK, 'stroke-width': 2 }, g);
      if (v !== 360) st.el('path', { d: wedge(0, v, 32), fill: '#ffd766', stroke: INK, 'stroke-width': 2 }, g);
      word(st, 0, 45, name, 20, b);
      r.pick(`${name} turn`, o, fn => boxTap(st, o, 100, 112, `${name} turn`, fn));
    });
  };
  lawn(st, p, BLUE_SKY);
  fit(st, p,
    [340, 436, build([170, 116], [[60, 300], [170, 300], [280, 300]])], // empty strip below the cards for Hoho
    [580, 240, build([120, 120], [[306, 120], [414, 120], [522, 120]])]);
  return () => again();
};

const wayGame: Maker = r => {
  const { st, p } = r;
  let again = () => {};
  const build = (at: [number, number], signs: [number, number][], k: number) => () => {
    again = replay(r, ...at);
    ([['clockwise', 1], ['anticlockwise', -1]] as const).forEach(([way, dir], i) => {
      const o = waySign(st, way, dir, ...signs[i]);
      st.place(o, ...signs[i], 0, k);
      r.pick(way, o, fn => boxTap(st, o, 140, 76, way, fn));
    });
  };
  lawn(st, p, PALE_GREEN);
  fit(st, p,
    [340, 340, build([170, 116], [[85, 286], [255, 286]], 1.15)],
    [580, 240, build([290, 120], [[80, 120], [500, 120]], 1.1)]);
  return () => again();
};

const pointGame: Maker = r => {
  const { st, p, q, ctx, s } = r;
  const { start, delta } = q.view as ViewOf<'point'>;
  lawn(st, p, BLUE_SKY);
  let turn = () => {};
  fit(st, p, [360, 360, () => {
    const c = pond(st, 180, 180, 92), trail = trailIn(st, c), t = turtle(st, 180, 180, s.solved ? start + delta : start);
    if (s.solved) trail.setAttribute('d', wedge(start, delta, 70));
    turn = () => { t.face(start); void turnBy(st, ctx, t, delta, trail, 1200); };
    SPOTS.forEach(([ch, dx, dy], i) => {
      const o = st.g(180 + dx * 138, 202 + dy * 132);
      st.el('circle', { class: 'mi-ring', r: 40, cy: -18 }, o);
      st.thing(ch, 52, st.el('g', { class: 'mi-bob' }, o));
      st.el('rect', { x: -40, y: -60, width: 80, height: 80, fill: 'transparent' }, o);
      r.pick(PLACES[i], o, fn => tap(o, PLACES[i], fn) as Piece);
    });
  }]);
  return () => turn();
};

const makeGame: Maker = ({ st, p, ctx, s }) => {
  lawn(st, p, PALE_GREEN);
  fit(st, p, [300, 300, () => {
    pond(st, 150, 150, 138);
    const t = turtle(st, 150, 150, s.turns * 90);
    st.place(t.o, 150, 150, 0, 1.4);
    t.o.prepend(st.el('circle', { class: 'mi-ring', r: 67 }, t.o));
    st.el('circle', { r: 66, fill: 'transparent' }, t.o);
    let busy = false;
    tap(t.o, 'Make a quarter turn', async () => {
      if (busy) return;
      busy = true;
      s.turns++;
      await turnBy(st, ctx, t, 90, null, 500);
      busy = false;
    });
    t.o.dataset.role = 'game-add';
  }]);
};

const GAMES: Partial<Record<AngleQuestion['kind'], Maker>> = { turnSize: sizeGame, turnWay: wayGame, turnPoint: pointGame, makeTurn: makeGame };
export const isGrade2 = (q: AngleQuestion) => q.kind in GAMES;

function build(el: HTMLElement, q: AngleQuestion, ctx: ToyContext) {
  const st = createStage();
  const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root));
  el.append(root);
  const s: State = { chosen: null, turns: 0, solved: false, wrong: false };
  let all = new Map<string, Piece>(), pip!: ReturnType<typeof guide>, mid: [number, number] = [200, 110];
  let onRight: (() => void) | void;
  fitted(st, p => {
    all = new Map();
    const pick: Round['pick'] = (key, o, make) => {
      const e = make(() => {
        s.chosen = key;
        all.forEach((x, k) => x.setAttribute('aria-pressed', String(k === key)));
        ctx.sfx.tick();
      });
      o.classList.add('fp-card');
      e.dataset.role = 'game-pick';
      e.setAttribute('aria-pressed', String(s.chosen === key));
      all.set(key, e);
    };
    onRight = GAMES[q.kind]!({ st, p, q, ctx, s, pick });
    pip = guide(st, p);
    if (s.solved) pip.mood('happy'); else if (s.wrong) pip.mood('hmm');
    mid = [p.W / 2, p.H * 0.35];
  });
  const answer = () => (q.kind === 'makeTurn' ? (s.turns ? String(s.turns) : null) : s.chosen);
  return {
    answer,
    react(ok: boolean) {
      s.solved = ok;
      s.wrong = !ok;
      const e = all.get(s.chosen ?? '');
      if (!ok) { pip.mood('hmm'); if (e) shake(st, e); return; }
      if (e) hop(st, e);
      st.win(...mid, pip);
      onRight?.();
    },
    /** Sets the right answer, for "Show me". */
    solve() {
      if (q.kind === 'makeTurn') {
        s.turns = Number(q.target);
        const t = root.querySelector<SVGElement>('[data-role="game-add"] > g');
        if (t) t.style.transform = `rotate(${s.turns * 90}deg)`;
      } else all.get(q.target)?.dispatchEvent(new Event('click'));
    },
    destroy: () => { st.destroy(); root.remove(); },
  };
}

export function grade2Challenge(el: HTMLElement, q: AngleQuestion, ctx: ToyContext): ChallengeView<string | null> {
  let page = build(el, q, ctx);
  return {
    // Check calls this: the scene then shows what the child's answer does.
    getAnswer: () => {
      const a = page.answer();
      if (a !== null) page.react(isRight(q, a));
      return a;
    },
    hasAnswer: () => page.answer() !== null,
    reset: () => { page.destroy(); page = build(el, q, ctx); },
    destroy: () => page.destroy(),
  };
}

export function grade2Show(el: HTMLElement, q: AngleQuestion, ctx: ToyContext): View {
  const page = build(el, q, ctx);
  page.solve();
  page.react(true);
  return { destroy: page.destroy };
}
