// Grade 3 Challenge in mode main. The pictures in the scene are the buttons, and every drawing is
// made again from what the child did, so turning the device keeps the answer.
import type { ChallengeView, ToyContext } from '../../../core/types';
import type { PatternQuestion } from '../../../packs/math/patterns';
import { h } from '../../../ui/dom';
import { box, word } from '../count20/scenes';
import { fitted } from '../measureIt/grade1';
import { createStage, type Piece } from '../measureIt/stage';
import { answers, card, grid, guide, hop, INK, row, scene, type Page, type Round } from './grade1';
import { press } from './grade2';
import { bigStepper, blocks } from './grade3';
import { fruit } from './scenes';

/** What a scene gives back: the piece that reacts to Check, and how "Show me" puts the answer in. */
interface Drawn { picked(): Element; solve(): void }

/** What the child built, kept outside the drawing so turning the device keeps it. */
interface Made { v: number; n: number; way: string | null }
const memo = new WeakMap<object, Made>();
function made(r: Round): Made {
  let m = memo.get(r.game);
  if (!m) memo.set(r.game, m = { v: 0, n: 1, way: null });
  return m;
}

const hint = (r: Round, layer: Element, x: number, y: number, text: string) => word(r.st, x, y, text, 22, layer);
const tap = (e: Element) => e.dispatchEvent(new Event('click'));
const pickCards = (r: Round, all: Piece[]): Drawn => ({
  picked: () => all[r.q.options.indexOf(r.game.chosen!)],
  solve: () => tap(all[r.q.options.indexOf(r.q.target)]),
});

/** Switch on the odd or the even lamp. */
function lampScene(r: Round): Drawn {
  const { st, p, q, game } = r;
  const layer = scene(st, p, '#cdeafb', 390, 244);
  box(st, p.tall ? 84 : 200, p.tall ? 20 : 8, p.tall ? 220 : 200, p.tall ? 112 : 80, '#fffdf7', layer);
  word(st, p.tall ? 194 : 300, p.tall ? 104 : 70, q.num!, p.tall ? 80 : 60, layer);
  hint(r, layer, p.tall ? 194 : 300, p.tall ? 166 : 112, 'Switch on a lamp.');
  const w = p.tall ? 172 : 200, ht = p.tall ? 196 : 132;
  const bulbs: Record<string, SVGElement> = {};
  const light = (k: string) => { for (const key in bulbs) bulbs[key].setAttribute('fill', key === k ? '#ffcf3f' : '#ffe9a8'); };
  const spots = q.options.map(o => [(p.tall ? [100, 288] : [180, 420])[o === 'odd' ? 0 : 1], p.tall ? 290 : 196]);
  const all = answers(r, spots, w, ht, layer, (g, o) => {
    card(st, g, w, ht);
    bulbs[o] = st.el('circle', { cy: -ht * 0.17, r: ht * 0.24, fill: '#ffe9a8', stroke: INK, 'stroke-width': 2.5 }, g);
    box(st, -18, ht * 0.08, 36, ht * 0.12, '#c9d3da', g, 4);
    word(st, 0, ht * 0.4, o, 30, g);
  }, light);
  light(game.chosen ?? '');
  return pickCards(r, all);
}
/** Big number cards. */
function numberScene(r: Round): Drawn {
  const { st, p, q } = r;
  const layer = scene(st, p, '#fdeccd', 130, 80);
  hint(r, layer, p.tall ? 194 : 300, p.tall ? 60 : 36, 'Tap a number.');
  const w = p.tall ? 176 : 138, ht = p.tall ? 128 : 136;
  return pickCards(r, answers(r, p.tall ? grid([100, 288], [210, 356]) : row(q, 300, 147, 160), w, ht, layer, (g, o) => card(st, g, w, ht, o, 56)));
}
/** A number built with minus and plus on tens and ones. */
function builder(r: Round, layer: Element): Drawn {
  const { st, p, q, game, ctx } = r;
  const m = made(r);
  const sign = st.g(p.tall ? 194 : 300, p.tall ? 250 : 156, layer);
  box(st, -70, -38, 140, 76, '#fffdf7', sign);
  const out = word(st, 0, 18, m.v, 52, sign);
  out.dataset.role = 'built';
  const set = (n: number) => {
    m.v = n;
    out.textContent = String(n);
    game.chosen = n ? String(n) : null;
  };
  const add = (d: number) => {
    if (game.busy) return;
    set(Math.max(0, Math.min(999, m.v + d)));
    ctx.sfx.tick();
  };
  const xs = p.tall ? [100, 288] : [120, 480], y = p.tall ? 350 : 188;
  bigStepper(st, xs[0], y, 'Ten', d => add(d * 10), 46, layer);
  bigStepper(st, xs[1], y, 'One', add, 46, layer);
  word(st, xs[0], y + 60, 'tens', 24, layer);
  word(st, xs[1], y + 60, 'ones', 24, layer);
  return { picked: () => sign, solve: () => set(Number(q.target)) };
}
function unknownScene(r: Round): Drawn {
  const { st, p, q } = r;
  const layer = scene(st, p, '#fdeccd', 196, 108);
  const [, sym, rest] = q.prompt.match(/^(\S+) ([+−] \d+ = \d+)\./)!;
  const mid = p.tall ? 194 : 300, y = p.tall ? 80 : 44;
  box(st, mid - 170, y - 42, 340, 84, '#fffdf7', layer);
  fruit(st, mid - 116, y, sym, layer, 1.5);
  word(st, mid + 30, y + 14, rest, 42, layer);
  hint(r, layer, mid, p.tall ? 164 : 108, 'Build the hidden number.');
  return builder(r, layer);
}
function floorScene(r: Round): Drawn {
  const { st, p, q } = r;
  const layer = scene(st, p, '#cdeafb', 196, 108);
  const step = p.tall ? 77 : 116, w = p.tall ? 72 : 104, y = p.tall ? 80 : 44;
  q.seq!.forEach((v, i) => {
    const x = (p.tall ? 194 : 300) + (i - (q.seq!.length - 1) / 2) * step, hole = i === q.hole;
    box(st, x - w / 2, y - 34, w, 68, hole ? '#fffdf7' : '#ffd766', layer);
    word(st, x, y + 11, hole ? '?' : v, 30, layer);
  });
  hint(r, layer, p.tall ? 194 : 300, p.tall ? 164 : 108, 'Build the missing number.');
  return builder(r, layer);
}
function ruleScene(r: Round): Drawn {
  const { st, p, q, game, ctx } = r;
  const layer = scene(st, p, '#fdeccd', 146, 90);
  const m = made(r);
  q.seq!.forEach((v, i) => {
    const x = p.tall ? 53 + i * 94 : 90 + i * 140, y = p.tall ? 70 : 42;
    box(st, x - (p.tall ? 42 : 55), y - 32, p.tall ? 84 : 110, 64, '#fffdf7', layer);
    word(st, x, y + 10, v, 30, layer);
  });
  hint(r, layer, p.tall ? 194 : 300, p.tall ? 134 : 100, 'Make the rule.');
  const choose = () => { game.chosen = m.way ? `${m.way} ${m.n}` : null; };
  const w = p.tall ? 176 : 200, ht = p.tall ? 90 : 70;
  const ways: Piece[] = ['add', 'take away'].map((k, i) => {
    const o = press(st, layer, (p.tall ? [100, 288] : [180, 420])[i], p.tall ? 222 : 150, w, ht, k, () => {
      if (game.busy) return;
      m.way = k;
      ways.forEach((e, j) => e.setAttribute('aria-pressed', String(i === j)));
      choose();
      ctx.sfx.tick();
    }, g => { card(st, g, w, ht, k, 30); });
    o.dataset.role = 'choice';
    o.setAttribute('aria-pressed', String(m.way === k));
    return o;
  });
  const sign = st.g(p.tall ? 194 : 300, p.tall ? 350 : 232, layer);
  box(st, -38, -34, 76, 68, '#fffdf7', sign);
  const out = word(st, 0, 15, m.n, 42, sign);
  const set = (n: number) => { m.n = n; out.textContent = String(n); choose(); };
  bigStepper(st, p.tall ? 194 : 300, p.tall ? 350 : 232, 'Rule number', d => {
    if (game.busy) return;
    set(Math.max(1, Math.min(10, m.n + d)));
    ctx.sfx.tick();
  }, 86, layer);
  return {
    picked: () => sign,
    solve: () => {
      const [, k, num] = q.target.match(/^(.*) (\d+)$/)!;
      tap(ways[k === 'add' ? 0 : 1]);
      set(Number(num));
    },
  };
}
function towerScene(r: Round): Drawn {
  const { st, p, q, game, ctx } = r;
  const layer = scene(st, p, '#e3f1da', 232, 152);
  const m = made(r);
  const x = (i: number) => p.tall ? 48 + i * 97 : 82 + i * 145;
  const base = p.tall ? 230 : 150, cols = p.tall ? 3 : 4;
  q.strip!.slice(0, -1).forEach((s, i) => {
    blocks(st, x(i), base, [...s].length, layer, cols, 24);
    word(st, x(i), base + 30, `Pattern ${i + 1}`, 18, layer);
  });
  word(st, x(3), base + 30, 'Pattern 4', 18, layer);
  const sign = st.g(x(3), base, layer);
  const paint = () => {
    sign.replaceChildren();
    blocks(st, 0, 0, m.v, sign, cols, 24);
    if (!m.v) word(st, 0, -12, '?', 42, sign);
  };
  const set = (n: number) => { m.v = n; game.chosen = n ? String(n) : null; paint(); };
  bigStepper(st, p.tall ? 194 : 430, p.tall ? 350 : 232, 'Block', d => {
    if (game.busy) return;
    set(Math.max(0, Math.min(20, m.v + d)));
    ctx.sfx.tick();
  }, 60, layer);
  hint(r, layer, p.tall ? 194 : 190, p.tall ? 430 : 240, 'Build pattern 4.');
  paint();
  return { picked: () => sign, solve: () => set(Number(q.target)) };
}

function sceneFor(q: PatternQuestion): (r: Round) => Drawn {
  switch (q.kind) {
    case 'picture':
    case 'everyOther': throw new Error('grades 1-2 only'); // grade1.ts, grade2Challenge.ts
    case 'parity': return lampScene;
    case 'whichParity': return numberScene;
    case 'next':
    case 'missing': return floorScene;
    case 'rule': return ruleScene;
    case 'unknown': return unknownScene;
    case 'spatial': return towerScene;
  }
}

/** One question's picture. Used by Challenge and by "Show me", which puts its note under it. */
export function grade3Scene(el: HTMLElement, q: PatternQuestion, ctx: ToyContext, note?: HTMLElement) {
  const st = createStage();
  const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root), note ?? null);
  el.append(root);
  const state: Round['game'] = { chosen: null, busy: false };
  const draw = sceneFor(q);
  let page!: Page, drawn!: Drawn, hoho!: ReturnType<typeof guide>;
  fitted(st, p => { page = p; drawn = draw({ st, p, q, game: state, ctx }); hoho = guide(st, p); });
  return {
    st, root, state,
    game: { solve: () => drawn.solve() },
    async react(ok: boolean) {
      state.busy = true;
      const picked = drawn.picked() as Piece;
      // `translate` sits on top of the piece's own place, so it stays where it is.
      if (ok) { hop(st, picked, 18); return st.win(page.W / 2, page.H * 0.35, hoho); }
      st.play(picked, [{ translate: '0 0' }, { translate: '-7px 0' }, { translate: '7px 0' }, { translate: '0 0' }], { duration: 320 });
      hoho.mood('hmm');
      await st.wait(1200);
      state.busy = false;
    },
    destroy: () => { st.destroy(); root.remove(); },
  };
}

// The scene never says which one is right: the question stands above it.
export function grade3Challenge(el: HTMLElement, q: PatternQuestion, ctx: ToyContext): ChallengeView<string | null> {
  let view = grade3Scene(el, q, ctx);
  let acting: Promise<void> | undefined;
  return {
    // Check calls this: the scene then acts out what the child chose.
    getAnswer: () => {
      const a = view.state.chosen;
      if (a !== null) acting = view.react(a === q.target);
      return a;
    },
    hasAnswer: () => view.state.chosen !== null,
    // Mode main: the verdict waits until the scene has reacted.
    settle: () => acting,
    reset: () => { view.destroy(); acting = undefined; view = grade3Scene(el, q, ctx); },
    destroy: () => view.destroy(),
  };
}
